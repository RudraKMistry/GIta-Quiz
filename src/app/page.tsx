import React from "react";
import { Calendar, CheckCircle2, Compass, Layers } from "lucide-react";
import { getAuthenticatedRespondent } from "@/lib/respondent-auth";
import { ParticipantEntryForm } from "@/components/entry/ParticipantEntryForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const existing = await getAuthenticatedRespondent();

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-charcoal-900">
      {/* Top Architectural Masthead + 3-Step Flow Indicator */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-lg bg-primary text-white flex items-center justify-center font-mono text-xs font-extrabold tracking-tight">
              GD
            </span>
            <div className="leading-tight">
              <span className="block text-base font-serif font-bold tracking-tight text-charcoal-900">
                GitaDarshan
              </span>
              <span className="block text-[11px] font-mono text-charcoal-500">
                20 DEC 2026 • MAHAOTSAV QUIZ
              </span>
            </div>
          </div>

          {/* 3-Page Breadcrumb */}
          <nav aria-label="Quiz progress" className="hidden md:flex items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary-soft text-primary font-bold border border-primary/25">
              <span>01</span>
              <span>Participant Info</span>
            </span>
            <span className="text-charcoal-300">/</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-charcoal-500">
              <span>02</span>
              <span>Quiz</span>
            </span>
            <span className="text-charcoal-300">/</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-charcoal-500">
              <span>03</span>
              <span>Thank You</span>
            </span>
          </nav>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-terracotta-soft border border-terracotta/25 text-xs font-mono font-semibold text-charcoal-900">
            <Calendar className="h-3.5 w-3.5 text-terracotta" />
            <span>20 Dec 2026</span>
          </span>
        </div>
      </header>

      {/* Main 12-Column Editorial Split Stage */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Editorial Anchor Column (5 Cols) */}
          <section className="lg:col-span-5 space-y-6 lg:pt-2">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-primary">
                <span className="h-2 w-2 rounded-full bg-terracotta" />
                <span>Official Campus &amp; Community Event</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-serif font-bold tracking-tight text-charcoal-900 leading-[1.15]">
                Shrimad Bhagavad Gita Mahotsav Quiz
              </h1>

              <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed">
                Test your clarity on Kurukshetra&apos;s timeless dialogue across Karma Yoga,
                Bhakti, and Jnana. Register your details beside this to start immediately.
              </p>
            </div>

            {/* Crisp 1px-Divided Event Specifications */}
            <div className="border-y border-border divide-y divide-border bg-surface/60">
              <div className="py-3.5 px-1 flex items-center justify-between gap-4 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-2 text-charcoal-500 font-medium">
                  <Calendar className="h-4 w-4 text-primary" />
                  Event Date
                </span>
                <span className="font-mono font-bold text-charcoal-900">
                  Sunday, 20 Dec 2026
                </span>
              </div>
              <div className="py-3.5 px-1 flex items-center justify-between gap-4 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-2 text-charcoal-500 font-medium">
                  <Layers className="h-4 w-4 text-primary" />
                  Structure
                </span>
                <span className="font-mono font-bold text-charcoal-900">
                  20 Questions · Single Page
                </span>
              </div>
              <div className="py-3.5 px-1 flex items-center justify-between gap-4 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-2 text-charcoal-500 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Completion
                </span>
                <span className="font-mono font-bold text-charcoal-900">
                  Instant Receipt &amp; Citations
                </span>
              </div>
            </div>

            {/* Editorial Gita Quote Callout */}
            <blockquote className="border-l-4 border-primary pl-4 py-1 space-y-1.5">
              <p className="font-serif italic text-base text-charcoal-900">
                &ldquo;Yogah karmasu kaushalam&rdquo;
              </p>
              <p className="text-xs text-charcoal-500 leading-relaxed flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-terracotta shrink-0" />
                <span>Bhagavad Gita 2.50 — Excellence and poise in action is Yoga.</span>
              </p>
            </blockquote>
          </section>

          {/* Right Crisp Architectural Form Column (7 Cols) */}
          <section className="lg:col-span-7">
            <ParticipantEntryForm
              initialValues={
                existing
                  ? {
                      name: existing.fullName,
                      number: existing.phoneNumber,
                      email: existing.email,
                      address: existing.address,
                      college: existing.college,
                      sem: existing.semester,
                      branch: existing.branch,
                    }
                  : undefined
              }
            />
          </section>
        </div>
      </main>
    </div>
  );
}
