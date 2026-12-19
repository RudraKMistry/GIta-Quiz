"use client";

import React from "react";
import type { GitaQuizScoreResult, TraitScoreDefinition } from "@/types/survey";

interface GitaScoreChartProps {
  traits: TraitScoreDefinition[];
  quizScore?: GitaQuizScoreResult;
  archetypeTitle?: string;
}

export function GitaScoreChart({
  traits,
  quizScore,
  archetypeTitle,
}: GitaScoreChartProps) {
  const totalQuestions = quizScore?.totalQuestions ?? 0;
  const correctCount = quizScore?.correctCount ?? 0;
  const accuracyPct =
    quizScore?.accuracyPct ??
    (traits.length > 0
      ? Math.round(traits.reduce((acc, t) => acc + t.score, 0) / traits.length)
      : 0);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.max(0, Math.min(100, accuracyPct));
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  return (
    <div className="rounded-tactile border border-border bg-surface p-5 sm:p-7 shadow-warm-md space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
            GitaDarshan Scorecard
          </span>
          <h2 className="text-lg font-semibold text-charcoal-900">
            Accuracy &amp; Score Summary
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* SVG Accuracy Ring */}
        <div className="md:col-span-5 flex flex-col items-center justify-center rounded-tactile bg-canvas-subtle border border-border p-5 text-center space-y-3">
          <svg
            viewBox="0 0 144 144"
            className="w-36 h-36"
            role="img"
            aria-label={`Quiz accuracy ${clampedPct}%`}
          >
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#DCE3EA"
              strokeWidth="12"
            />
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#0F6E6A"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 72 72)"
            />
            <text
              x="72"
              y="68"
              textAnchor="middle"
              fontSize="26"
              fontWeight="800"
              fontFamily="monospace"
              fill="#1C1917"
            >
              {clampedPct}%
            </text>
            <text
              x="72"
              y="88"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fontFamily="monospace"
              fill="#78716C"
            >
              {totalQuestions > 0 ? `${correctCount}/${totalQuestions} CORRECT` : "ACCURACY"}
            </text>
          </svg>
        </div>

        {/* Section Mastery Bars */}
        <div className="md:col-span-7 space-y-4">
          {traits.map((trait) => (
            <div key={trait.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-charcoal-900">
                  {trait.name}
                </span>
                <span className="font-mono font-bold text-charcoal-900 shrink-0">
                  {trait.score}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-canvas-subtle border border-border/60 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${Math.max(4, trait.score)}%`,
                    backgroundColor: trait.color || "#D97706",
                  }}
                />
              </div>
              <p className="text-[11px] text-charcoal-600">{trait.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
