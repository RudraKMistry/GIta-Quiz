import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { getCachedCampaignBySlug } from "@/lib/campaigns-cache";
import { db } from "@/lib/db";
import { WaitingRoomClient } from "@/components/quiz/WaitingRoomClient";
import { ClosedSorryView } from "@/components/quiz/ClosedSorryView";
import { FestivalHeader } from "@/components/layout/FestivalHeader";
import { FestivalFooter } from "@/components/layout/FestivalFooter";
import { WizardContainer } from "@/components/survey/WizardContainer";
import {
  computeRemainingQuizSeconds,
  DEVICE_COMPLETED_COOKIE_NAME,
  getQuizWindowPhase,
  isQuizPreviewAllowed,
  QUIZ_TIMER_COOKIE_NAME,
  QUIZ_WINDOW_START_MS,
  verifyDeviceCompletedToken,
  verifyQuizTimerToken,
} from "@/lib/quiz-timing";
import {
  GITA_QUIZ_SLUG,
  resolveCampaignQuizSchema,
  sanitizeSchemaForClient,
  selectQuizSchemaForParticipant,
} from "@/lib/gita-quiz-schema";
import { getAuthenticatedRespondent, serializeClientProfile } from "@/lib/respondent-auth";
import { ArrowLeft, AlertCircle, Archive, Compass } from "lucide-react";

interface SurveyPageProps {
  params: {
    campaignSlug: string;
  };
}

export const dynamic = "force-dynamic";

export default async function SurveyPage({ params }: SurveyPageProps) {
  const { campaignSlug } = params;

  // Require participant details from homepage (no T&C or password check)
  const authUser = await getAuthenticatedRespondent();
  if (!authUser) {
    redirect("/");
  }

  const clientProfile = serializeClientProfile(authUser);

  // Resolve slug alias (legacy demo-demographics or gita-quiz resolves to canonical Gita quiz)
  const resolvedSlug =
    campaignSlug === "demo-demographics" || campaignSlug === "gita-quiz"
      ? GITA_QUIZ_SLUG
      : campaignSlug;

  const existingSubmission = await db.response.findFirst({
    where: {
      campaign: { slug: resolvedSlug },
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
    redirect("/thank-you");
  }

  const deviceCompleted = Boolean(
    verifyDeviceCompletedToken(cookies().get(DEVICE_COMPLETED_COOKIE_NAME)?.value)
  );
  if (deviceCompleted) {
    redirect("/thank-you");
  }

  const nowMs = Date.now();
  const allowPreview = isQuizPreviewAllowed(isAuthenticatedAdmin());
  const phase = getQuizWindowPhase(nowMs, null, allowPreview);

  if (phase === "waiting") {
    return (
      <div className="min-h-screen flex flex-col">
        <FestivalHeader subtitle="Quiz Pavilion · Opens at 10:00 AM IST" />
        <WaitingRoomClient
          participantName={authUser.fullName}
          windowStartMs={QUIZ_WINDOW_START_MS}
          serverNowMs={nowMs}
          allowPreview={allowPreview}
        />
      </div>
    );
  }

  if (phase === "closed") {
    return (
      <div className="min-h-screen flex flex-col">
        <FestivalHeader subtitle="Quiz Window Closed · 4:00 PM IST" />
        <ClosedSorryView
          participantName={authUser.fullName}
          allowPreview={allowPreview}
        />
      </div>
    );
  }

  // 1. Resolve Campaign Record from Cached Storage
  const campaign = await getCachedCampaignBySlug(resolvedSlug);

  // 2. Boundary: Campaign Not Found (404 Screen)
  if (!campaign) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col justify-center items-center px-4 py-16">
        <div className="w-full max-w-lg rounded-tactile border border-border bg-surface p-8 sm:p-10 shadow-warm-xl text-center space-y-6">
          <div className="mx-auto h-14 w-14 rounded-full bg-terracotta-soft border border-terracotta/30 flex items-center justify-center text-terracotta shadow-warm-sm">
            <AlertCircle className="h-7 w-7" />
          </div>

          <div className="space-y-2">
            <span className="font-mono text-xs uppercase tracking-wider text-charcoal-500 font-semibold">
              Error 404 • Page Not Found
            </span>
            <h1 className="text-2xl font-semibold text-charcoal-900 tracking-tight font-sans">
              Quiz Not Found
            </h1>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              We could not find an active quiz at{" "}
              <code className="font-mono bg-canvas-subtle px-1.5 py-0.5 rounded border border-border text-xs text-charcoal-900">
                /s/{campaignSlug}
              </code>
              . This quiz may have ended, or the web address may have a typo.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover active:bg-primary-active text-white text-sm font-medium shadow-warm-md transition-colors"
            >
              <Compass className="h-4 w-4" />
              Back to Gita Quiz
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Boundary: Inactive / Closed Campaign Screen
  if (!campaign.isActive) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col justify-center items-center px-4 py-16">
        <div className="w-full max-w-lg rounded-tactile border border-border bg-surface p-8 sm:p-10 shadow-warm-xl text-center space-y-6">
          <div className="mx-auto h-14 w-14 rounded-full bg-primary-soft border border-primary/30 flex items-center justify-center text-primary shadow-warm-sm">
            <Archive className="h-7 w-7" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-canvas-subtle border border-border text-xs font-medium text-charcoal-700">
              <span className="h-2 w-2 rounded-full bg-charcoal-500" />
              Quiz Closed
            </div>
            <h1 className="text-2xl font-semibold text-charcoal-900 tracking-tight font-sans">
              {campaign.title}
            </h1>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              This quiz is now closed and no longer takes new answers. All past answers and privacy records are safely stored.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="btn-brass px-3.5 py-2 text-xs font-semibold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 4. Active Campaign: Resolve & Deterministically Randomize 20 of 30 Questions
  const baseSchema = resolveCampaignQuizSchema(
    resolvedSlug,
    campaign.schemaJson
  );
  const schema = selectQuizSchemaForParticipant(
    baseSchema,
    `${authUser.id}:${resolvedSlug}`
  );

  const timerCookieVal = cookies().get(QUIZ_TIMER_COOKIE_NAME)?.value;
  const timerPayload = verifyQuizTimerToken(timerCookieVal, authUser.id);
  const remainingSec = computeRemainingQuizSeconds(
    nowMs,
    timerPayload?.startedAtMs ?? null,
    phase
  );

  if (timerPayload && remainingSec <= 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <FestivalHeader subtitle="15-Minute Limit Exceeded" />
        <ClosedSorryView
          participantName={authUser.fullName}
          reason="timeout"
          allowPreview={allowPreview}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <FestivalHeader subtitle="Live Quiz · 20 Questions · 15-Minute Limit" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pb-14 pt-2">
        <WizardContainer
          campaignSlug={resolvedSlug}
          schema={sanitizeSchemaForClient(schema)}
          initialProfile={clientProfile}
          initialRemainingSec={remainingSec}
        />
      </main>
      <FestivalFooter />
    </div>
  );
}
