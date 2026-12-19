"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Sparkles } from "lucide-react";
import krishnaUpdesh from "@/assets/krishna-updesh.jpg";

interface WaitingRoomClientProps {
  participantName: string;
  windowStartMs: number;
  serverNowMs: number;
  allowPreview: boolean;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function WaitingRoomClient({
  participantName,
  windowStartMs,
  serverNowMs,
  allowPreview,
}: WaitingRoomClientProps) {
  const router = useRouter();
  const mountedAtRef = useRef<number>(Date.now());
  const [remainingMs, setRemainingMs] = useState<number>(
    Math.max(0, windowStartMs - serverNowMs)
  );
  const triggeredAutoStartRef = useRef(false);

  useEffect(() => {
    const tick = () => {
      const elapsedSinceMount = Date.now() - mountedAtRef.current;
      const approxServerNow = serverNowMs + elapsedSinceMount;
      const left = Math.max(0, windowStartMs - approxServerNow);
      setRemainingMs(left);

      if (left <= 0 && !triggeredAutoStartRef.current) {
        triggeredAutoStartRef.current = true;
        router.refresh();
        window.location.href = "/quiz";
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [windowStartMs, serverNowMs, router]);

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 pb-14 pt-3">
      <div className="vibe-card rounded-3xl overflow-hidden text-center">
        <img
          src={krishnaUpdesh.src}
          alt="Kurukshetra Geeta Updesh"
          className="w-full h-56 sm:h-64 object-cover"
        />

        <div className="p-6 sm:p-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terracotta-soft border border-border text-xs font-bold uppercase tracking-widest text-primary">
            <Clock className="h-3.5 w-3.5" />
            <span>Sacred Waiting Pavilion · Starts at 10:00 AM IST</span>
          </div>

          <div className="space-y-2.5">
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-charcoal-900">
              Welcome, {participantName} — Quiz Starts Automatically at 10:00 AM
            </h1>
            <p className="text-sm sm:text-base text-charcoal-700 max-w-xl mx-auto leading-relaxed">
              Your registration is complete. Please stay on this page—as soon as the clock reaches{" "}
              <strong>10:00 AM IST on 20 December 2026</strong>, your 15-minute quiz with 20 randomized questions will open automatically.
            </p>
          </div>

          <div className="inline-block px-8 py-4 rounded-2xl border-2 border-[#E2A134] bg-[#240D07] text-[#FFE49E] shadow-lg">
            <span className="font-mono text-3xl sm:text-4xl font-extrabold tabular-nums">
              {formatCountdown(remainingMs)}
            </span>
            <span className="block text-[11px] uppercase tracking-widest text-[#E9CFA6] mt-1">
              Auto-Start Countdown (IST)
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 max-w-lg mx-auto text-xs pt-1">
            <div className="rounded-xl p-2.5 border border-border bg-terracotta-soft">
              <span className="block text-[10px] font-bold uppercase text-charcoal-500">
                Time Limit
              </span>
              <span className="font-bold text-primary">15 Minutes</span>
            </div>
            <div className="rounded-xl p-2.5 border border-border bg-terracotta-soft">
              <span className="block text-[10px] font-bold uppercase text-charcoal-500">
                Questions
              </span>
              <span className="font-bold text-charcoal-900">20 Random</span>
            </div>
            <div className="rounded-xl p-2.5 border border-border bg-terracotta-soft">
              <span className="block text-[10px] font-bold uppercase text-charcoal-500">
                Closes At
              </span>
              <span className="font-bold text-charcoal-900">4:00 PM IST</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="btn-brass px-5 py-2.5 text-sm font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Edit Participant Details</span>
            </Link>

            {allowPreview && (
              <Link
                href="/quiz?preview=open"
                className="btn-uthsav px-6 py-2.5 text-sm font-bold"
              >
                <Sparkles className="h-4 w-4" />
                <span>Preview Live Quiz Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
