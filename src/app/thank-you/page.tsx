import React from "react";
import Link from "next/link";
import { BookOpen, Check, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { getAuthenticatedRespondent } from "@/lib/respondent-auth";
import { verifyShareToken } from "@/lib/share-token";
import { GITA_QUIZ_SCHEMA } from "@/lib/gita-quiz-schema";
import { calculatePsychometrics } from "@/lib/scoring";
import { GitaScoreChart } from "@/components/survey/GitaScoreChart";
import type { PsychometricResult, SurveySchemaDefinition } from "@/types/survey";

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
              },
            },
          },
        })
      : null;

  let computedResult: PsychometricResult | null = null;
  if (responseRecord?.answersJson) {
    try {
      const parsedAnswers = JSON.parse(responseRecord.answersJson) as Record<string, unknown>;
      let schema = GITA_QUIZ_SCHEMA;
      if (responseRecord.campaign?.schemaJson) {
        try {
          schema = JSON.parse(responseRecord.campaign.schemaJson) as SurveySchemaDefinition;
        } catch {
          schema = GITA_QUIZ_SCHEMA;
        }
      }
      computedResult =
        calculatePsychometrics(schema, parsedAnswers) ??
        (parsedAnswers._psychometrics as PsychometricResult | undefined) ??
        null;
    } catch {
      computedResult = null;
    }
  }

  const displayName =
    responseRecord?.profile?.fullName || authUser?.fullName || "Participant";

  return (
    <div className="min-h-screen bg-canvas text-charcoal-900 flex flex-col">
      {/* Top Masthead + Completed 3-Step Breadcrumb */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-primary text-white flex items-center justify-center font-mono text-xs font-extrabold tracking-tight">
              GD
            </span>
            <span className="font-serif text-base font-bold tracking-tight text-charcoal-900">
              GitaDarshan
            </span>
          </Link>

          <nav aria-label="Quiz progress" className="hidden md:flex items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-success font-semibold">
              <Check className="h-3.5 w-3.5" />
              <span>01 Info</span>
            </span>
            <span className="text-charcoal-300">/</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-success font-semibold">
              <Check className="h-3.5 w-3.5" />
              <span>02 Quiz</span>
            </span>
            <span className="text-charcoal-300">/</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary-soft text-primary font-bold border border-primary/25">
              <span>03</span>
              <span>Thank You</span>
            </span>
          </nav>

          <span className="px-3 py-1 rounded-md bg-success-soft text-success text-xs font-mono font-bold">
            Completed
          </span>
        </div>
      </header>

      {/* Main Thank You & Scorecard */}
      <main className="flex-1 px-4 py-8 sm:py-12 sm:px-6 max-w-3xl w-full mx-auto space-y-6">
        <section className="bg-surface border border-border border-t-4 border-t-primary rounded-lg shadow-warm-md p-6 sm:p-10 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-primary">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <span>20 December 2026 • Shrimad Bhagavad Gita Mahotsav Quiz</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-charcoal-900 tracking-tight">
            Thank You, {displayName}!
          </h1>
          <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed">
            Your responses have been recorded cleanly. Thank you for participating in
            GitaDarshan and taking time to reflect on the wisdom of the Shrimad Bhagavad Gita.
          </p>
        </section>

        {computedResult && (
          <div className="space-y-4">
            <GitaScoreChart
              traits={computedResult.traits}
              quizScore={computedResult.quizScore}
            />

            {computedResult.quizScore?.verseReview &&
              computedResult.quizScore.verseReview.length > 0 && (
                <details className="rounded-lg border border-border bg-surface p-5 shadow-warm-sm">
                  <summary className="cursor-pointer font-semibold text-sm text-primary flex items-center gap-2">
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
                        className="rounded-md border border-border bg-surface-muted p-3.5 text-xs space-y-1"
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
      </main>
    </div>
  );
}
