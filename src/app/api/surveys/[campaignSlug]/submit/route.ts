import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { buildDetailedAnswerLogs } from "@/lib/answer-logs";
import { invalidateCampaignCache } from "@/lib/campaigns-cache";
import { evaluateSubmissionIntegrity } from "@/lib/integrity";
import { GITA_QUIZ_SCHEMA, GITA_QUIZ_SLUG } from "@/lib/gita-quiz-schema";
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
    const ipCeiling = checkRateLimit(`submit_ip_${clientIp}`, 180, 60_000);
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

    const { answers, completionSec, psychometrics, telemetry } = parseResult.data;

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

    let parsedSchema: SurveySchemaDefinition | null = null;
    try {
      parsedSchema = JSON.parse(campaign.schemaJson) as SurveySchemaDefinition;
    } catch {
      parsedSchema = null;
    }

    const serverPsychometrics = parsedSchema
      ? calculatePsychometrics(parsedSchema, answers)
      : null;

    const authoritativePsychometrics = parsedSchema
      ? serverPsychometrics
      : (psychometrics as PsychometricResult | null | undefined) ?? null;

    const answersPayload = authoritativePsychometrics
      ? { ...answers, _psychometrics: authoritativePsychometrics }
      : answers;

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

    // 8. Return Verified Submission Receipt
    return NextResponse.json(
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
