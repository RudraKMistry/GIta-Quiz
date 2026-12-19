import React from "react";
import {
  Award,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import { IYF_GROUP_LINK } from "@/lib/certificate";

interface KendraVargCardProps {
  /** True only when VGEC participant scored >= 70%. When false, omits all certificate mentions. */
  showCertificateRequirement: boolean;
  accuracyPct?: number;
  correctCount?: number;
  totalQuestions?: number;
  participantCollege?: string;
}

/**
 * Shared Ignited Youth Forum (VGEC) Kendra Varg card rendered on /thank-you and /test
 * for all VGEC participants. Certificate requirements appear strictly for >= 70% scorers.
 */
export function KendraVargCard({
  showCertificateRequirement,
  accuracyPct,
  correctCount,
  totalQuestions,
  participantCollege,
}: KendraVargCardProps) {
  return (
    <div className="rounded-2xl border-2 border-[#E2A134] bg-terracotta-soft p-4 sm:p-6 space-y-4 shadow-sm">
      {showCertificateRequirement && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-extrabold text-sm sm:text-lg">
            <Award className="h-5 w-5 shrink-0" />
            <span>
              Physical Certificate will be provided — Compulsory Attendance Required.
            </span>
          </div>
          <div className="rounded-xl bg-primary text-white px-4 py-3 text-xs sm:text-sm font-bold leading-relaxed shadow-sm">
            COMPULSORY: To collect your physical certificate, you must compulsorily be present in the Kendra Varg on Thursday, 24 December 2026 (9:00 AM – 10:15 AM at M-Block, VGEC).
          </div>
          {typeof accuracyPct === "number" && (
            <p className="text-xs text-charcoal-500">
              Qualified with {accuracyPct}% ({correctCount}/{totalQuestions})
              {participantCollege ? ` · ${participantCollege}` : ""}
            </p>
          )}
        </div>
      )}

      {/* Kendra Varg Invitation Card (Shown to all VGEC members) */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-3 text-xs sm:text-sm text-charcoal-700">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
          <span className="font-bold text-primary uppercase tracking-wider text-xs">
            🔥 Ignited Youth Forum, VGEC · ✨ Kendra Varg
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-primary-soft border border-primary/25 font-bold text-primary text-[11px]">
            {showCertificateRequirement
              ? "Compulsory for Certificate"
              : "You're Warmly Invited"}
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
              <span className="block text-[10px] uppercase font-bold text-charcoal-500">
                {showCertificateRequirement ? "Date & Day (Compulsory)" : "Date & Day"}
              </span>
              <span className="font-bold text-charcoal-900">Thu, 24 Dec 2026</span>
            </div>
          </div>
          <div className="rounded-lg bg-terracotta-soft/70 border border-border px-3 py-2 flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary shrink-0" />
            <div>
              <span className="block text-[10px] uppercase font-bold text-charcoal-500">
                Time
              </span>
              <span className="font-bold text-charcoal-900">9:00 AM – 10:15 AM</span>
            </div>
          </div>
          <div className="rounded-lg bg-terracotta-soft/70 border border-border px-3 py-2 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary shrink-0" />
            <div>
              <span className="block text-[10px] uppercase font-bold text-charcoal-500">
                Location
              </span>
              <span className="font-bold text-charcoal-900">M-Block, VGEC</span>
            </div>
          </div>
        </div>

        {showCertificateRequirement && (
          <p className="rounded-lg border border-primary/25 bg-primary-soft/60 px-3 py-2 text-xs font-semibold text-primary">
            Please note: Presence in the Kendra Varg on 24 December 2026 is compulsory—certificates will be distributed strictly to students who attend in person.
          </p>
        )}

        <div className="pt-2 border-t border-border flex flex-wrap gap-x-4 gap-y-1 text-xs text-charcoal-900">
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-primary" />
            <strong>Soham Jambukiya:</strong> 97377 24323
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-primary" />
            <strong>Yash Vadodariya:</strong> 90237 72261
          </span>
        </div>

        <div className="rounded-lg bg-terracotta-soft/60 border border-border px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-charcoal-900">
            <Users className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>For further details, join this group:</span>
          </span>
          <a
            href={IYF_GROUP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-uthsav px-4 py-1.5 text-xs font-bold"
          >
            <span>Join WhatsApp Group</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <p className="text-xs font-serif italic text-primary pt-1">
          ✨ Join us where young minds grow stronger, wiser, and evolve into inspiring leaders.
        </p>
      </div>
    </div>
  );
}
