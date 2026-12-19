import React from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { BookOpen, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { getAuthenticatedRespondent } from "@/lib/respondent-auth";
import {
  DEVICE_COMPLETED_COOKIE_NAME,
  verifyDeviceCompletedToken,
} from "@/lib/quiz-timing";
import { verifyShareToken } from "@/lib/share-token";
import {
  GITA_QUIZ_SLUG,
  resolveCampaignQuizSchema,
  resolveSchemaForAnswers,
} from "@/lib/gita-quiz-schema";
import { isCertificateEligible, isVgecCollege } from "@/lib/certificate";
import { calculatePsychometrics } from "@/lib/scoring";
import { FestivalHeader } from "@/components/layout/FestivalHeader";
import { FestivalFooter } from "@/components/layout/FestivalFooter";
import { DeviceLockMarker } from "@/components/quiz/DeviceLockMarker";
import { KendraVargCard } from "@/components/quiz/KendraVargCard";
import { GitaScoreChart } from "@/components/survey/GitaScoreChart";
import krishnaUpdesh from "@/assets/krishna-updesh.jpg";
import type { PsychometricResult } from "@/types/survey";

export const dynamic = "force-dynamic";

interface ThankYouPageProps {
  searchParams?: {
    ref?: string | string[];
    token?: string | string[];
  };
}

export default async function ThankYouPage({ searchParams }: ThankYouPageProps) {
  const authUser = await getAuthenticatedRespondent();
  const rawToken = Array.isArray(searchParams?.token)
    ? searchParams?.token[0]
    : searchParams?.token;

  const verifiedResponseId = rawToken ? verifyShareToken(rawToken) : null;
  const deviceDone = verifyDeviceCompletedToken(
    cookies().get(DEVICE_COMPLETED_COOKIE_NAME)?.value
  );
  const lookupResponseId = verifiedResponseId || deviceDone?.responseId || null;

  const responseRecord = lookupResponseId
    ? await db.response.findUnique({
        where: { id: lookupResponseId },
        select: {
          id: true,
          answersJson: true,
          campaign: { select: { schemaJson: true } },
          profile: {
            select: {
              fullName: true,
              college: true,
            },
          },
        },
      })
    : authUser
      ? await db.response.findFirst({
          where: { profileId: authUser.id },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            answersJson: true,
            campaign: { select: { schemaJson: true } },
            profile: {
              select: {
                fullName: true,
                college: true,
              },
            },
          },
        })
      : null;

  let computedResult: PsychometricResult | null = null;
  if (responseRecord?.answersJson) {
    try {
      const parsedAnswers = JSON.parse(responseRecord.answersJson) as Record<string, unknown>;
      const baseSchema = resolveCampaignQuizSchema(
        GITA_QUIZ_SLUG,
        responseRecord.campaign?.schemaJson
      );
      const activeSchema = resolveSchemaForAnswers(baseSchema, parsedAnswers);
      computedResult =
        calculatePsychometrics(activeSchema, parsedAnswers) ??
        (parsedAnswers._psychometrics as PsychometricResult | undefined) ??
        null;
    } catch {
      computedResult = null;
    }
  }

  const displayName =
    responseRecord?.profile?.fullName || authUser?.fullName || "Participant";
  const participantCollege =
    responseRecord?.profile?.college || authUser?.college || "";
  const isVgecMember = isVgecCollege(participantCollege);
  const eligibleForCertificate = isCertificateEligible(
    computedResult?.quizScore?.accuracyPct,
    participantCollege
  );

  return (
    <div className="min-h-screen flex flex-col">
      <DeviceLockMarker active={Boolean(responseRecord)} />
      <FestivalHeader
        subtitle="Completion · Score Summary & Review"
        rightSlot={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-soft text-success text-xs font-bold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Completed</span>
          </span>
        }
      />

      <main className="flex-1 px-3 pb-10 sm:pb-14 pt-2 sm:pt-3 sm:px-6 max-w-3xl w-full mx-auto space-y-4 sm:space-y-6">
        {/* Hero Thank You Banner (Clean Stacked on Phone, Overlay on sm+) */}
        <section className="vibe-card rounded-2xl sm:rounded-3xl overflow-hidden">
          <div className="relative bg-[#380E07]">
            <img
              src={krishnaUpdesh.src}
              alt="Shrimad Bhagavad Gita Jayanti 2026"
              className="w-full h-40 sm:h-52 object-cover"
            />
            <div className="sm:absolute sm:inset-0 flex items-end p-4 sm:p-8 bg-gradient-to-b from-[#451108] to-[#2B0A04] sm:bg-none sm:[background:linear-gradient(180deg,rgba(25,8,4,0.18)_0%,rgba(25,8,4,0.90)_100%)]">
              <div className="text-white space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#FAD78B]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
                  <span>20 December 2026 · Response Recorded</span>
                </span>
                <h1 className="text-xl sm:text-3xl font-serif font-extrabold tracking-tight leading-snug">
                  Thank You for Your Participation, {displayName}!
                </h1>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-8 space-y-4 sm:space-y-5">
            <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed">
              With heartfelt gratitude, thank you for being part of{" "}
              <strong>Gita Jayanti 2026</strong>! May the timeless wisdom of the Shrimad Bhagavad Gita bring clarity, strength, and steady inspiration to your journey ahead.
            </p>

            {/* Kendra Varg card shown to ALL VGEC members; certificate notice strictly when >= 70% */}
            {isVgecMember && (
              <KendraVargCard
                showCertificateRequirement={
                  eligibleForCertificate && Boolean(computedResult?.quizScore)
                }
                accuracyPct={computedResult?.quizScore?.accuracyPct}
                correctCount={computedResult?.quizScore?.correctCount}
                totalQuestions={computedResult?.quizScore?.totalQuestions}
                participantCollege={participantCollege}
              />
            )}
          </div>
        </section>

        {/* Scorecard + Expandable Verse-by-Verse Answers */}
        {computedResult && (
          <div className="space-y-4">
            <GitaScoreChart
              traits={computedResult.traits}
              quizScore={computedResult.quizScore}
            />

            {computedResult.quizScore?.verseReview &&
              computedResult.quizScore.verseReview.length > 0 && (
                <details className="vibe-card rounded-3xl p-5 sm:p-6">
                  <summary className="cursor-pointer font-bold text-sm text-primary flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    <span>
                      View Verse-by-Verse Answers (
                      {computedResult.quizScore.correctCount}/
                      {computedResult.quizScore.totalQuestions} Correct)
                    </span>
                  </summary>
                  <div className="mt-4 space-y-3 border-t border-border pt-4">
                    {computedResult.quizScore.verseReview.map((item, idx) => (
                      <div
                        key={item.questionId}
                        className="rounded-2xl border border-border bg-white/80 p-3.5 text-xs space-y-1"
                      >
                        <div className="font-semibold text-charcoal-900">
                          Q{idx + 1}. {item.title}
                        </div>
                        <div className="text-charcoal-700">
                          <span className="font-semibold">Your answer:</span>{" "}
                          {item.selectedLabel}
                          {!item.isCorrect && (
                            <>
                              {" "}
                              •{" "}
                              <span className="font-semibold text-success">
                                Correct: {item.correctLabel}
                              </span>
                            </>
                          )}
                        </div>
                        {(item.verseRef || item.explanation) && (
                          <div className="text-charcoal-700">
                            {item.verseRef && (
                              <span className="font-mono font-bold text-primary mr-1.5">
                                [{item.verseRef}]
                              </span>
                            )}
                            {item.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </details>
              )}
          </div>
        )}

        <div className="text-center pt-1">
          <Link href="/" className="btn-brass px-6 py-2.5 text-xs sm:text-sm font-bold">
            Return to Gita Jayanti Homepage
          </Link>
        </div>
      </main>
      <FestivalFooter />
    </div>
  );
}
