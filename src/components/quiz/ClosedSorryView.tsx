import React from "react";
import Link from "next/link";
import { ArrowLeft, CalendarClock, Clock, Sparkles } from "lucide-react";
import gitaGranth from "@/assets/gita-granth.jpg";

interface ClosedSorryViewProps {
  participantName?: string | null;
  reason?: "closed" | "timeout";
  allowPreview?: boolean;
}

export function ClosedSorryView({
  participantName,
  reason = "closed",
  allowPreview = false,
}: ClosedSorryViewProps) {
  const isTimeout = reason === "timeout";

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-3 sm:px-6 pb-12 pt-2 sm:pt-3">
      <div className="vibe-card rounded-2xl sm:rounded-3xl overflow-hidden text-center">
        <img
          src={gitaGranth.src}
          alt="Shrimad Bhagavad Gita resting on wooden Rehal with brass diya"
          className="w-full h-44 sm:h-60 object-cover"
        />

        <div className="p-5 sm:p-10 space-y-4 sm:space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-primary-soft border border-primary/25 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-primary">
            {isTimeout ? (
              <>
                <Clock className="h-3.5 w-3.5" />
                <span>Time Limit Exceeded · 15 Minutes</span>
              </>
            ) : (
              <>
                <CalendarClock className="h-3.5 w-3.5" />
                <span>Quiz Window Closed at 4:00 PM IST</span>
              </>
            )}
          </div>

          <h1 className="font-serif text-xl sm:text-3xl font-extrabold text-charcoal-900 leading-snug">
            {isTimeout
              ? `We're Sorry${participantName ? `, ${participantName}` : ""} — Your 15-Minute Time Limit Expired`
              : `We're Sorry${participantName ? `, ${participantName}` : ""} — The Quiz Window Has Closed`}
          </h1>

          <p className="text-xs sm:text-base text-charcoal-700 max-w-xl mx-auto leading-relaxed">
            {isTimeout ? (
              <>
                The <strong>Gita Jayanti – 2026 Online Quiz Competition</strong> allows strictly{" "}
                <strong>15 minutes</strong> per participant. Because more than 15 minutes elapsed before submission, this quiz session has closed. Thank you sincerely for connecting with{" "}
                <strong>Ignited Youth Forum (VGEC)</strong> &amp;{" "}
                <strong>Vivekananda Kendra, Karnavati Vibhag</strong>.
              </>
            ) : (
              <>
                The <strong>Gita Jayanti – 2026 Online Quiz Competition</strong> organized by{" "}
                <strong>Ignited Youth Forum (VGEC)</strong> and{" "}
                <strong>Vivekananda Kendra, Karnavati Vibhag</strong> was open on{" "}
                <strong>20 December 2026 from 10:00 AM to 4:00 PM IST</strong> and has now closed. Thank you for connecting with us.
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/" className="btn-brass px-6 py-2.5 text-xs sm:text-sm font-bold">
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Homepage</span>
            </Link>

            {allowPreview && !isTimeout && (
              <Link href="/quiz?preview=open" className="btn-uthsav px-6 py-2.5 text-xs sm:text-sm font-bold">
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
