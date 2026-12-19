import React from "react";
import Link from "next/link";
import { ArrowLeft, CalendarClock, Sparkles } from "lucide-react";
import gitaGranth from "@/assets/gita-granth.jpg";

interface ClosedSorryViewProps {
  participantName?: string | null;
  allowPreview?: boolean;
}

export function ClosedSorryView({
  participantName,
  allowPreview = false,
}: ClosedSorryViewProps) {
  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 pb-14 pt-3">
      <div className="vibe-card rounded-3xl overflow-hidden text-center">
        <img
          src={gitaGranth.src}
          alt="Sacred Shrimad Bhagavad Gita Granth and Diya"
          className="w-full h-56 sm:h-64 object-cover"
        />

        <div className="p-6 sm:p-10 space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-soft border border-primary/25 text-xs font-bold uppercase tracking-widest text-primary">
            <CalendarClock className="h-3.5 w-3.5" />
            <span>Quiz Window Closed at 4:00 PM IST</span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-charcoal-900">
            We&apos;re Sorry{participantName ? `, ${participantName}` : ""} — The Quiz Window Has Closed
          </h1>

          <p className="text-sm sm:text-base text-charcoal-700 max-w-xl mx-auto leading-relaxed">
            The <strong>Gita Jayanti – 2026 Online Quiz Competition</strong> organized by{" "}
            <strong>Ignited Youth Forum (VGEC)</strong> and{" "}
            <strong>Vivekananda Kendra, Karnavati Vibhag</strong> was open on{" "}
            <strong>20 December 2026 from 10:00 AM to 4:00 PM IST</strong> and has now closed. Thank you for connecting with us.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="btn-brass px-6 py-2.5 text-sm font-bold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Homepage</span>
            </Link>

            {allowPreview && (
              <Link
                href="/quiz?preview=open"
                className="btn-uthsav px-6 py-2.5 text-sm font-bold"
              >
                <Sparkles className="h-4 w-4" />
                <span>Admin/Dev Preview Quiz</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
