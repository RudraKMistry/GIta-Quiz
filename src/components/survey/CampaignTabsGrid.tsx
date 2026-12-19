"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LatestResultButton } from "@/components/survey/LatestResultButton";
import { DashboardTour } from "@/components/survey/DashboardTour";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Clock,
  Sparkles,
} from "lucide-react";

export interface CampaignSummaryItem {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category?: string;
  testType?: string;
  estimatedMinutes: number;
  questionCount: number;
  responseCount: number;
}

export type QuizTabKey = "self-discovery" | "fun" | "all";

interface CampaignTabsGridProps {
  campaigns: CampaignSummaryItem[];
  initialTab?: QuizTabKey;
  profileToken?: string | null;
  tourAutoStart?: boolean;
}

export function CampaignTabsGrid({
  campaigns,
  profileToken,
  tourAutoStart = true,
}: CampaignTabsGridProps) {
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [hasSavedLatestInDom, setHasSavedLatestInDom] = useState(false);

  React.useEffect(() => {
    if (tourStep !== 0) return;
    setHasSavedLatestInDom(
      document.querySelector('[data-tour-target="latest-result-btn"]') !== null
    );
  }, [tourStep]);

  const primaryCampaign = campaigns[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold text-charcoal-900 font-sans">
              Featured Quiz — 20 December 2026
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-charcoal-600">
            One dedicated Shrimad Bhagavad Gita assessment. Complete it to unlock your instant scorecard and verse citations.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-soft/70 border border-primary/25 text-xs font-mono font-semibold text-terracotta self-start sm:self-auto">
          <Calendar className="h-3.5 w-3.5" />
          <span>20 Dec 2026 Event</span>
        </div>
      </div>

      {!primaryCampaign ? (
        <div className="rounded-tactile border border-border bg-surface p-12 text-center shadow-warm-sm space-y-2">
          <p className="text-base font-medium text-charcoal-900">
            The quiz is being prepared for 20 December.
          </p>
          <p className="text-xs text-charcoal-500">
            Please check back shortly or contact the event coordinator.
          </p>
        </div>
      ) : (
        <div className="rounded-tactile border border-border bg-surface p-6 sm:p-8 shadow-warm-lg hover:border-primary/60 transition-all duration-200 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-amber-100 text-amber-900 border-amber-300">
                <BookOpen className="h-3.5 w-3.5" />
                Shrimad Bhagavad Gita
              </span>

              <span className="text-xs font-mono text-charcoal-500 font-medium flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                ~{primaryCampaign.estimatedMinutes} min • {primaryCampaign.questionCount} questions
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl sm:text-3xl font-bold text-charcoal-900 font-sans leading-snug">
                {primaryCampaign.title}
              </h3>
              {primaryCampaign.description && (
                <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed max-w-3xl">
                  {primaryCampaign.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border bg-amber-500/10 text-amber-900 border-amber-300 text-xs font-mono font-medium">
                <Sparkles className="h-3.5 w-3.5" />
                Instant Accuracy Ring &amp; Verse-by-Verse Review
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border bg-canvas-subtle border-border text-xs font-mono text-charcoal-700">
                <BarChart3 className="h-3.5 w-3.5 text-primary" />
                {primaryCampaign.responseCount} submissions recorded
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-border/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <LatestResultButton slug={primaryCampaign.slug} />

              {tourStep === 0 && !hasSavedLatestInDom && (
                <span
                  data-tour-target="latest-result-preview"
                  aria-hidden="true"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-dashed border-primary/70 bg-primary-soft/50 text-charcoal-900 text-xs sm:text-sm font-semibold shadow-warm-xs"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-primary" />
                  <span>Latest Result</span>
                </span>
              )}
            </div>

            <Link
              href={`/s/${primaryCampaign.slug}`}
              data-tour-target="start-quiz-first"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-primary-hover active:bg-primary-active text-white text-sm font-semibold shadow-warm-md hover:shadow-warm-lg transition-all"
            >
              <span>Start Gita Quiz</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      <DashboardTour
        profileToken={profileToken}
        autoStart={tourAutoStart}
        onStepChange={setTourStep}
      />
    </div>
  );
}
