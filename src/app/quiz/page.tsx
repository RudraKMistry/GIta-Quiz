import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowLeft, User } from "lucide-react";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { getCachedCampaignBySlug } from "@/lib/campaigns-cache";
import { db } from "@/lib/db";
import {
  GITA_QUIZ_SLUG,
  resolveCampaignQuizSchema,
  sanitizeSchemaForClient,
  selectQuizSchemaForParticipant,
} from "@/lib/gita-quiz-schema";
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
import { getAuthenticatedRespondent, serializeClientProfile } from "@/lib/respondent-auth";
import { FestivalHeader } from "@/components/layout/FestivalHeader";
import { FestivalFooter } from "@/components/layout/FestivalFooter";
import { WaitingRoomClient } from "@/components/quiz/WaitingRoomClient";
import { ClosedSorryView } from "@/components/quiz/ClosedSorryView";
import { WizardContainer } from "@/components/survey/WizardContainer";

export const dynamic = "force-dynamic";

interface QuizPageProps {
  searchParams?: {
    preview?: string | string[];
  };
}

export default async function QuizPage({ searchParams }: QuizPageProps) {
  const authUser = await getAuthenticatedRespondent();
  if (!authUser) {
    redirect("/");
  }

  const existingSubmission = await db.response.findFirst({
    where: {
      campaign: { slug: GITA_QUIZ_SLUG },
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

  const nowMs = Date.now();
  const isAdmin = isAuthenticatedAdmin();
  const allowPreview = isQuizPreviewAllowed(isAdmin);
  const rawPreview = Array.isArray(searchParams?.preview)
    ? searchParams?.preview[0]
    : searchParams?.preview;

  const deviceCompleted = Boolean(
    verifyDeviceCompletedToken(cookies().get(DEVICE_COMPLETED_COOKIE_NAME)?.value)
  );
  if (deviceCompleted && !(allowPreview && rawPreview === "open")) {
    redirect("/thank-you");
  }

  const phase = getQuizWindowPhase(nowMs, rawPreview, allowPreview);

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
        <FestivalFooter />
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
        <FestivalFooter />
      </div>
    );
  }

  const clientProfile = serializeClientProfile(authUser);
  const campaign = await getCachedCampaignBySlug(GITA_QUIZ_SLUG);

  const baseSchema = resolveCampaignQuizSchema(
    GITA_QUIZ_SLUG,
    campaign?.schemaJson
  );
  const schema = selectQuizSchemaForParticipant(
    baseSchema,
    `${authUser.id}:${GITA_QUIZ_SLUG}`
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
        <FestivalFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <FestivalHeader
        subtitle="Live Quiz · 20 Randomized Questions · 15-Minute Limit"
        rightSlot={
          <div className="flex items-center gap-2">
            <Link href="/" className="btn-brass px-3 py-1.5 text-xs font-semibold">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Edit Details</span>
            </Link>
          </div>
        }
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pb-14 pt-2 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-charcoal-500">
          <div className="inline-flex items-center gap-1.5 font-semibold text-charcoal-700">
            <User className="h-3.5 w-3.5 text-primary" />
            <span>{authUser.fullName}</span>
            {authUser.college && (
              <span className="text-charcoal-500 font-normal">
                · {authUser.college}
              </span>
            )}
          </div>
          {allowPreview && rawPreview === "open" && (
            <span className="px-2.5 py-0.5 rounded-full bg-terracotta-soft border border-border text-[11px] font-bold text-primary">
              Preview Mode Active
            </span>
          )}
        </div>

        <WizardContainer
          campaignSlug={GITA_QUIZ_SLUG}
          schema={sanitizeSchemaForClient(schema)}
          initialProfile={clientProfile}
          redirectToThankYou={true}
          initialRemainingSec={remainingSec}
          previewMode={allowPreview ? rawPreview : undefined}
        />
      </main>
      <FestivalFooter />
    </div>
  );
}
