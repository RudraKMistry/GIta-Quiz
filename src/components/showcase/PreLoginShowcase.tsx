"use client";

import React from "react";
import { Award, BookOpen, ShieldCheck, Sparkles } from "lucide-react";
import { AuthPortalGate } from "@/components/auth/AuthPortalGate";
import { UpdateLogButton } from "@/components/ui/UpdateLogButton";
import { DEFAULT_TC_VERSION } from "@/lib/terms";

export function PreLoginShowcase() {
  const scrollToGate = () => {
    const el = document.getElementById("portal-gate");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-canvas text-charcoal-900">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 shrink-0">
            <span className="h-7 w-7 rounded-lg bg-charcoal-900 text-canvas flex items-center justify-center font-mono text-xs font-extrabold tracking-tight shadow-warm-sm">
              GD
            </span>
            <span className="text-sm font-bold tracking-tight text-charcoal-900">
              GitaDarshan
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft/70 border border-primary/25 text-[11px] font-mono font-semibold text-terracotta">
              20 Dec 2026
            </span>
            <button
              type="button"
              onClick={scrollToGate}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-warm-sm transition-colors"
            >
              <span>Join Quiz</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Quiz Editorial Hero + Registration Gate */}
      <main className="flex-1 px-4 py-10 sm:py-14 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-10">
          {/* Concise Event Hero */}
          <section className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border bg-surface text-xs font-semibold text-charcoal-700 shadow-warm-sm">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>20 December 2026 • Shrimad Bhagavad Gita Quiz</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-charcoal-900 leading-[1.12]">
              Shrimad Bhagavad Gita Mahotsav Quiz
            </h1>

            <p className="text-sm sm:text-base text-charcoal-700 max-w-xl mx-auto leading-relaxed">
              Register once or sign in below to begin the official GitaDarshan
              quiz—complete with an instant accuracy scorecard and chapter-by-chapter verse citations.
            </p>
          </section>

          {/* 3 Compact Quiz Highlights */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-tactile border border-border bg-surface p-4 shadow-warm-sm space-y-1.5">
              <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Chapter-Grounded</span>
              </div>
              <p className="text-xs text-charcoal-700 leading-relaxed">
                Focused multiple-choice questions rooted in authentic Gita shlokas across Karma, Bhakti, and Jnana.
              </p>
            </div>

            <div className="rounded-tactile border border-border bg-surface p-4 shadow-warm-sm space-y-1.5">
              <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                <Award className="h-4 w-4 shrink-0" />
                <span>Instant Scorecard</span>
              </div>
              <p className="text-xs text-charcoal-700 leading-relaxed">
                See your accuracy ring, section mastery bars, and verse explanations right after submitting.
              </p>
            </div>

            <div className="rounded-tactile border border-border bg-surface p-4 shadow-warm-sm space-y-1.5">
              <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>One-Time Registration</span>
              </div>
              <p className="text-xs text-charcoal-700 leading-relaxed">
                Accept T&amp;C v{DEFAULT_TC_VERSION} once upfront and keep your personal recovery code handy.
              </p>
            </div>
          </section>

          {/* Direct Registration / Sign In Gate */}
          <section
            id="portal-gate"
            aria-label="Register or Sign In to GitaDarshan"
            className="space-y-4 scroll-mt-20"
          >
            <AuthPortalGate embedded />

            <div className="pt-2 flex justify-center">
              <UpdateLogButton />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
