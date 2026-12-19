import React from "react";
import Link from "next/link";
import { Award, BookOpen, Calendar, CheckCircle2, Clock, ExternalLink, MapPin, Phone, Users } from "lucide-react";
import { db } from "@/lib/db";
import { getAuthenticatedRespondent } from "@/lib/respondent-auth";
import { verifyShareToken } from "@/lib/share-token";
import {
  GITA_QUIZ_SLUG,
  resolveCampaignQuizSchema,
  resolveSchemaForAnswers,
} from "@/lib/gita-quiz-schema";
import { isCertificateEligible, IYF_GROUP_LINK } from "@/lib/certificate";
import { calculatePsychometrics } from "@/lib/scoring";
import { FestivalHeader } from "@/components/layout/FestivalHeader";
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

  const responseRecord = verifiedResponseId
    ? await db.response.findUnique({
        where: { id: verifiedResponseId },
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
  const eligibleForCertificate = isCertificateEligible(
    computedResult?.quizScore?.accuracyPct,
    participantCollege
  );

  return (
    <div className="min-h-screen flex flex-col">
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
              Your responses have been recorded by <strong>Ignited Youth Forum (VGEC)</strong> under{" "}
              <strong>Vivekananda Kendra, Karnavati Vibhag</strong>. Thank you for taking part in{" "}
              <strong>Gita Jayanti 2026</strong> and reflecting on the timeless wisdom of the Shrimad Bhagavad Gita.
            </p>

            {/* Physical Certificate & Kendra Varg Details — Strictly VGEC + >= 70% */}
            {eligibleForCertificate && computedResult?.quizScore && (
              <div className="rounded-2xl border-2 border-[#E2A134] bg-terracotta-soft p-5 sm:p-6 space-y-4 shadow-sm">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-primary font-extrabold text-base sm:text-lg">
                    <Award className="h-5 w-5 shrink-0" />
                    <span>Physical Certificate will be provided — Compulsory Attendance Required.</span>
                  </div>
                  <div className="rounded-xl bg-primary text-white px-4 py-3 text-xs sm:text-sm font-bold leading-relaxed shadow-sm">
                    COMPULSORY: To collect your physical certificate, you must compulsorily be present in the Kendra Varg on Thursday, 24 December 2026 (9:00 AM – 10:15 AM at M-Block, VGEC).
                  </div>
                  <p className="text-xs text-charcoal-500">
                    Qualified with {computedResult.quizScore.accuracyPct}% (
                    {computedResult.quizScore.correctCount}/
                    {computedResult.quizScore.totalQuestions}) · {participantCollege}
                  </p>
                </div>

                {/* Kendra Varg Invitation Card */}
                <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-3 text-xs sm:text-sm text-charcoal-700">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
                    <span className="font-bold text-primary uppercase tracking-wider text-xs">
                      🔥 Ignited Youth Forum, VGEC · ✨ Kendra Varg
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-soft border border-primary/25 font-bold text-primary text-[11px]">
                      Compulsory for Certificate
                    </span>
                  </div>

                  <p className="leading-relaxed">
                    <strong>Kendra Varg</strong> empowers youth to build leadership, confidence, communication, and teamwork while fostering self-awareness, responsibility, innovation, and patriotism.
                  </p>
                  <p className="leading-relaxed">
                    <strong>What We Do:</strong> We play engaging games that improve physical fitness, coordination, and teamwork, followed by an insightful Group Discussion to sharpen communication skills and boost confidence.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
                    <div className="rounded-lg bg-terracotta-soft/70 border border-border px-3 py-2 flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-primary shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase font-bold text-charcoal-500">Date &amp; Day (Compulsory)</span>
                        <span className="font-bold text-charcoal-900">Thu, 24 Dec 2026</span>
                      </div>
                    </div>
                    <div className="rounded-lg bg-terracotta-soft/70 border border-border px-3 py-2 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase font-bold text-charcoal-500">Time</span>
                        <span className="font-bold text-charcoal-900">9:00 AM – 10:15 AM</span>
                      </div>
                    </div>
                    <div className="rounded-lg bg-terracotta-soft/70 border border-border px-3 py-2 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase font-bold text-charcoal-500">Location</span>
                        <span className="font-bold text-charcoal-900">M-Block, VGEC</span>
                      </div>
                    </div>
                  </div>

                  <p className="rounded-lg border border-primary/25 bg-primary-soft/60 px-3 py-2 text-xs font-semibold text-primary">
                    Please note: Presence in the Kendra Varg on 24 December 2026 is compulsory—certificates will be distributed strictly to students who attend in person.
                  </p>

                  <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-charcoal-900">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-primary" />
                        <strong>Soham Jambukiya:</strong> 97377 24323
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-primary" />
                        <strong>Yash Vadodariya:</strong> 90237 72261
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg bg-terracotta-soft/60 border border-border px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-charcoal-900">
                      <Users className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span>For further details, join this group:</span>
                    </span>
                    {IYF_GROUP_LINK ? (
                      <a
                        href={IYF_GROUP_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-uthsav px-4 py-1.5 text-xs font-bold"
                      >
                        <span>Join Group</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-surface border border-border text-charcoal-500">
                        Group link will be added shortly
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-serif italic text-primary pt-1">
                    ✨ Join us where young minds grow stronger, wiser, and evolve into inspiring leaders.
                  </p>
                </div>
              </div>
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
    </div>
  );
}
