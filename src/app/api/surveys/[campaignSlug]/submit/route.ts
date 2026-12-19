import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildDetailedAnswerLogs } from "@/lib/answer-logs";
import { invalidateCampaignCache } from "@/lib/campaigns-cache";
import { evaluateSubmissionIntegrity } from "@/lib/integrity";
import {
  GITA_QUIZ_SCHEMA,
  GITA_QUIZ_SLUG,
  resolveCampaignQuizSchema,
  selectQuizSchemaForParticipant,
} from "@/lib/gita-quiz-schema";
import {
  DEVICE_COMPLETED_COOKIE_NAME,
  getQuizWindowPhase,
  isQuizPreviewAllowed,
  QUIZ_WINDOW_END_MS,
  readQuizStartedAtFromRequest,
  setDeviceCompletedCookie,
  SUBMISSION_GRACE_MS,
  verifyDeviceCompletedToken,
} from "@/lib/quiz-timing";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractGeoHeaders } from "@/lib/request-forensics";
import {
  getAuthenticatedRespondent,
  getClientIp,
  hashIpAddress,
  RESPONDENT_COOKIE_NAME,
  verifyRespondentSessionToken,
} from "@/lib/respondent-auth";
import { SurveySubmissionSchema } from "@/lib/schema";
import { calculatePsychometrics } from "@/lib/scoring";
import { createShareToken } from "@/lib/share-token";
import { DEFAULT_TC_VERSION, DEFAULT_TERMS_AND_CONDITIONS } from "@/lib/terms";
import { computeTermsChecksum } from "@/lib/terms-server";
import type { PsychometricResult, SurveySchemaDefinition } from "@/types/survey";

export async function POST(
  request: NextRequest,
  { params }: { params: { campaignSlug: string } }
) {
  try {
    const rawSlug = params.campaignSlug;
    const campaignSlug =
      rawSlug === "demo-demographics" || rawSlug === "gita-quiz"
        ? GITA_QUIZ_SLUG
        : rawSlug;

    // 1. Rate Limiting Protection (Per-user + IP after auth, plus generous shared-Wi-Fi IP ceiling)
    const clientIp = getClientIp(request);
    const ipCeiling = checkRateLimit(`submit_ip_${clientIp}`, 1200, 60_000);
    if (!ipCeiling.allowed) {
      return NextResponse.json(
        {
          error: "High traffic from this network right now. Please wait a moment before submitting again.",
          code: "RATE_LIMITED",
          resetMs: ipCeiling.resetMs,
        },
        { status: 429 }
      );
    }

    // 2. Require Authenticated Respondent Session (and block SUSPENDED accounts)
    const authUser = await getAuthenticatedRespondent(request);
    if (!authUser) {
      const rawToken = request.cookies.get(RESPONDENT_COOKIE_NAME)?.value;
      const tokenPayload = verifyRespondentSessionToken(rawToken);
      if (tokenPayload) {
        const suspendedCheck = await db.respondentProfile.findUnique({
          where: { id: tokenPayload.pid },
          select: { profileToken: true, status: true },
        });
        if (
          suspendedCheck &&
          suspendedCheck.profileToken === tokenPayload.pt &&
          suspendedCheck.status === "SUSPENDED"
        ) {
          return NextResponse.json(
            {
              error: "This account has been suspended by an administrator.",
              code: "ACCOUNT_SUSPENDED",
            },
            { status: 403 }
          );
        }
      }

      return NextResponse.json(
        {
          error: "Please enter your participant details on the home page before submitting the quiz.",
          code: "AUTH_REQUIRED",
        },
        { status: 401 }
      );
    }

    // 2.5 Per-participant submission throttle (10/min per account+IP)
    const userLimit = checkRateLimit(`submit_user_${authUser.id}_${clientIp}`, 10, 60_000);
    if (!userLimit.allowed) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded. Please wait a moment before submitting again.",
          code: "RATE_LIMITED",
          resetMs: userLimit.resetMs,
        },
        { status: 429 }
      );
    }

    // 3. Parse and Validate Request Body via Zod
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request payload.", code: "INVALID_JSON" },
        { status: 400 }
      );
    }

    const parseResult = SurveySubmissionSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: "Payload validation failed.",
          code: "VALIDATION_FAILED",
          details: parseResult.error.flatten(),
        },
        { status: 400 }
      );
    }

    const {
      answers,
      completionSec: rawCompletionSec,
      previewMode,
      psychometrics,
      telemetry,
    } = parseResult.data;

    // 4. Enforce 10:00 AM – 4:00 PM IST Event Window (+90s grace for auto-submit at 4:00 PM)
    const nowMs = Date.now();
    const allowPreview = isQuizPreviewAllowed(isAuthenticatedAdmin(request));
    const phase = getQuizWindowPhase(nowMs, previewMode, allowPreview);
    const inClosingGrace =
      nowMs >= QUIZ_WINDOW_END_MS && nowMs <= QUIZ_WINDOW_END_MS + SUBMISSION_GRACE_MS;

    if (phase === "waiting") {
      return NextResponse.json(
        {
          error:
            "The Gita Jayanti quiz opens at 10:00 AM IST on 20 December 2026.",
          code: "QUIZ_NOT_STARTED",
        },
        { status: 403 }
      );
    }
    if (phase === "closed" && !inClosingGrace) {
      return NextResponse.json(
        {
          error:
            "The Gita Jayanti quiz closed at 4:00 PM IST on 20 December 2026.",
          code: "QUIZ_CLOSED",
        },
        { status: 403 }
      );
    }

    const deviceDone = verifyDeviceCompletedToken(
      request.cookies.get(DEVICE_COMPLETED_COOKIE_NAME)?.value
    );
    if (deviceDone) {
      return NextResponse.json(
        {
          error:
            "A quiz submission has already been recorded from this device. Only one attempt is allowed.",
          code: "ALREADY_SUBMITTED",
        },
        { status: 409 }
      );
    }

    const cookieStartedAtMs = readQuizStartedAtFromRequest(request, authUser.id);
    if (
      cookieStartedAtMs !== null &&
      nowMs - cookieStartedAtMs > (900 + 15) * 1000
    ) {
      return NextResponse.json(
        {
          error:
            "Your 15-minute quiz time limit has expired.",
          code: "QUIZ_TIMED_OUT",
        },
        { status: 403 }
      );
    }

    const completionSec =
      cookieStartedAtMs !== null
        ? Math.max(0, Math.min(900, Math.round((nowMs - cookieStartedAtMs) / 1000)))
        : Math.min(900, rawCompletionSec);

    // 5. Find or Upsert Campaign in Database
    let campaign = await db.campaign.findUnique({
      where: { slug: campaignSlug },
    });

    if (!campaign) {
      campaign = await db.campaign.create({
        data: {
          slug: campaignSlug,
          title: GITA_QUIZ_SCHEMA.title,
          description: GITA_QUIZ_SCHEMA.description,
          isActive: true,
          tcVersion: DEFAULT_TC_VERSION,
          tcContent: DEFAULT_TERMS_AND_CONDITIONS,
          schemaJson: JSON.stringify(GITA_QUIZ_SCHEMA),
        },
      });
      invalidateCampaignCache();
    }

    if (!campaign.isActive) {
      return NextResponse.json(
        {
          error: "This survey campaign is currently closed or inactive.",
          code: "CAMPAIGN_INACTIVE",
        },
        { status: 403 }
      );
    }

    // 6. Verify & Canonicalize Terms Checksum + Server Psychometrics + Integrity + Forensics
    const campaignChecksum =
      computeTermsChecksum(campaign.tcContent) || authUser.tosChecksum;
    const userAgent =
      request.headers.get("user-agent") || authUser.tosUserAgent || "unknown";
    const ipHash = hashIpAddress(clientIp);
    const geo = extractGeoHeaders(request);
    const pseudonymousRef =
      "RESP-" + crypto.randomBytes(4).toString("hex").toUpperCase();

    const baseSchema = resolveCampaignQuizSchema(
      campaign.slug,
      campaign.schemaJson
    );
    const parsedSchema = selectQuizSchemaForParticipant(
      baseSchema,
      `${authUser.id}:${campaign.slug}`
    );
    const assignedQuestionIds = parsedSchema.steps.flatMap((s) =>
      s.questions.map((q) => q.id)
    );

    const serverPsychometrics = parsedSchema
      ? calculatePsychometrics(parsedSchema, answers)
      : null;

    const authoritativePsychometrics = parsedSchema
      ? serverPsychometrics
      : (psychometrics as PsychometricResult | null | undefined) ?? null;

    const answersPayload = authoritativePsychometrics
      ? {
          ...answers,
          _assignedQuestionIds: assignedQuestionIds,
          _psychometrics: authoritativePsychometrics,
        }
      : {
          ...answers,
          _assignedQuestionIds: assignedQuestionIds,
        };

    const integrityReport = evaluateSubmissionIntegrity({
      schema: parsedSchema,
      answers,
      completionSec,
      stepDurations: telemetry?.stepDurations ?? null,
      clientPsychometrics: (psychometrics as Partial<PsychometricResult> | null) ?? null,
      serverPsychometrics,
    });

    let startedAt: Date | null = null;
    if (telemetry?.startedAt) {
      const parsedDate = new Date(telemetry.startedAt);
      if (!Number.isNaN(parsedDate.getTime())) {
        startedAt = parsedDate;
      }
    }

    const stepDurationsJson = telemetry?.stepDurations
      ? JSON.stringify(telemetry.stepDurations)
      : null;
    const integrityFlagsJson = JSON.stringify(integrityReport);
    const detailedLogs = buildDetailedAnswerLogs(parsedSchema, answers);

    // 7. Atomic Transaction: Enforce Single Attempt + Persist Response & Consent Log
    const result = await db.$transaction(async (tx) => {
      const existingSubmission = await tx.response.findFirst({
        where: {
          campaignId: campaign.id,
          OR: [
            { profileId: authUser.id },
            ...(authUser.phoneNumber
              ? [{ profile: { phoneNumber: authUser.phoneNumber } }]
              : []),
          ],
        },
        select: { id: true },
      });

      if (existingSubmission) {
        return { alreadySubmitted: true as const };
      }

      const responseRecord = await tx.response.create({
        data: {
          campaignId: campaign.id,
          profileId: authUser.id,
          answersJson: JSON.stringify(answersPayload),
          answerLogsJson: JSON.stringify(detailedLogs),
          respondentRef: pseudonymousRef,
          completionSec,
          startedAt,
          stepDurationsJson,
          attemptNumber: 1,
          integrityFlagsJson,
          ipHash,
          country: geo.country,
          region: geo.region,
          userAgent,
        },
      });

      const consentRecord = await tx.consentLog.create({
        data: {
          campaignId: campaign.id,
          responseId: responseRecord.id,
          tcVersion: authUser.tosVersion,
          tcChecksum: campaignChecksum,
          ipHash,
          userAgent,
          agreedAt: new Date(),
        },
      });

      return {
        alreadySubmitted: false as const,
        responseId: responseRecord.id,
        consentId: consentRecord.id,
        referenceId: responseRecord.respondentRef,
        agreedAt: consentRecord.agreedAt,
        tcChecksum: consentRecord.tcChecksum,
      };
    });

    if (result.alreadySubmitted) {
      return NextResponse.json(
        {
          error: "You have already submitted this quiz. Only one attempt is allowed.",
          code: "ALREADY_SUBMITTED",
        },
        { status: 409 }
      );
    }

    // 8. Return Verified Submission Receipt + Set Same-Device Lock Cookie
    const res = NextResponse.json(
      {
        success: true,
        message: "Survey response and verifiable consent logged successfully.",
        submissionId: result.responseId,
        shareToken: createShareToken(result.responseId),
        referenceId: result.referenceId,
        consentedAt: result.agreedAt.toISOString(),
        tcChecksum: result.tcChecksum,
      },
      { status: 201 }
    );
    setDeviceCompletedCookie(res, {
      responseId: result.responseId,
      profileId: authUser.id,
      submittedAtMs: nowMs,
    });
    return res;
  } catch (error) {
    console.error("Survey submission processing error:", error);
    return NextResponse.json(
      {
        error: "An internal server error occurred while processing your submission.",
        code: "SERVER_ERROR",
      },
      { status: 500 }
    );
  }
}
