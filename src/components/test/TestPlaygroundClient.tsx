"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
  Loader2,
  MapPin,
  Phone,
  RotateCcw,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import {
  GITA_QUIZ_SCHEMA,
  GITA_QUIZ_SLUG,
  selectQuizSchemaForParticipant,
} from "@/lib/gita-quiz-schema";
import { isCertificateEligible, IYF_GROUP_LINK } from "@/lib/certificate";
import { calculatePsychometrics } from "@/lib/scoring";
import { QuestionRenderer } from "@/components/survey/QuestionRenderer";
import { GitaScoreChart } from "@/components/survey/GitaScoreChart";
import { FestivalHeader } from "@/components/layout/FestivalHeader";
import krishnaUpdesh from "@/assets/krishna-updesh.jpg";
import gitaGranth from "@/assets/gita-granth.jpg";

type TestPageKey = "home" | "waiting" | "quiz" | "closed" | "thankyou";

const PAGES: Array<{ key: TestPageKey; label: string; badge: string }> = [
  { key: "home", label: "01 · Homepage & Entry", badge: "/" },
  { key: "waiting", label: "02 · Waiting (<10 AM)", badge: "<10 AM" },
  { key: "quiz", label: "03 · Live Quiz (15m)", badge: "15m" },
  { key: "closed", label: "04 · Sorry (>4 PM / >15m)", badge: "Sorry" },
  { key: "thankyou", label: "05 · Thank You & Cert", badge: "/thank-you" },
];

export function TestPlaygroundClient() {
  const [activeTab, setActiveTab] = useState<TestPageKey>("home");

  // Participant state inside /test
  const [name, setName] = useState("Aarav Patel (Test)");
  const [number, setNumber] = useState("9876543210");
  const [email, setEmail] = useState("test.aarav@vgec.ac.in");
  const [address, setAddress] = useState("Hostel Block B, Chandkheda, Ahmedabad");
  const [college, setCollege] = useState(
    "Vishwakarma Government Engineering College (VGEC)"
  );
  const [sem, setSem] = useState("5th Sem");
  const [branch, setBranch] = useState("Computer Engineering");
  const [dbSaveState, setDbSaveState] = useState<{
    loading: boolean;
    message: string | null;
    isError: boolean;
  }>({ loading: false, message: null, isError: false });

  // Randomized 20-question seed (can be re-rolled anytime in /test)
  const [seedSuffix, setSeedSuffix] = useState("demo-1");
  const activeSchema = useMemo(
    () =>
      selectQuizSchemaForParticipant(
        GITA_QUIZ_SCHEMA,
        `${email.trim().toLowerCase()}:${seedSuffix}:${GITA_QUIZ_SLUG}`
      ),
    [email, seedSuffix]
  );
  const questions = activeSchema.steps[0]?.questions ?? [];

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [sorryMode, setSorryMode] = useState<"closed" | "timeout">("closed");
  const [waitSec, setWaitSec] = useState(12);
  const [quizSec, setQuizSec] = useState(15 * 60);

  // Ticking test countdowns on tabs 02 & 03
  useEffect(() => {
    const id = window.setInterval(() => {
      if (activeTab === "waiting") {
        setWaitSec((prev) => {
          if (prev <= 1) {
            setActiveTab("quiz");
            return 12;
          }
          return prev - 1;
        });
      }
      if (activeTab === "quiz") {
        setQuizSec((prev) => {
          if (prev <= 1) {
            setSorryMode("timeout");
            setActiveTab("closed");
            return 15 * 60;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTab]);

  const computedResult = useMemo(
    () => calculatePsychometrics(activeSchema, answers),
    [activeSchema, answers]
  );

  const eligibleForCertificate = isCertificateEligible(
    computedResult?.quizScore?.accuracyPct,
    college
  );

  const fillProfilePreset = (kind: "vgec" | "other") => {
    const tag = String(Date.now()).slice(-5);
    if (kind === "vgec") {
      setName("Aarav Patel (Test)");
      setNumber(`98765${tag}`);
      setEmail(`test.vgec.${tag}@vgec.ac.in`);
      setAddress("M-Block Campus Hostel, Chandkheda, Ahmedabad");
      setCollege("Vishwakarma Government Engineering College (VGEC)");
      setSem("5th Sem");
      setBranch("Computer Engineering");
    } else {
      setName("Riya Mehta (Test)");
      setNumber(`98250${tag}`);
      setEmail(`test.other.${tag}@college.edu`);
      setAddress("Navrangpura, Ahmedabad");
      setCollege("L.D. College of Engineering");
      setSem("3rd Sem");
      setBranch("Information Technology");
    }
    setDbSaveState({ loading: false, message: null, isError: false });
  };

  const fillQuizAnswers = (correctCountTarget: number) => {
    const filled: Record<string, string> = {};
    questions.forEach((q, idx) => {
      if (idx < correctCountTarget && q.correctOptionId) {
        filled[q.id] = q.correctOptionId;
      } else {
        const wrong = q.options?.find((o) => o.id !== q.correctOptionId);
        if (wrong) filled[q.id] = wrong.id;
      }
    });
    setAnswers(filled);
  };

  const saveRealDbEntry = async () => {
    setDbSaveState({ loading: true, message: null, isError: false });
    try {
      const res = await fetch("/api/participant/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          number,
          email,
          address,
          college,
          sem,
          branch,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        alreadySubmitted?: boolean;
      };
      if (!res.ok) {
        setDbSaveState({
          loading: false,
          message: data.error || "Could not save entry to database.",
          isError: true,
        });
        return;
      }
      setDbSaveState({
        loading: false,
        message: data.alreadySubmitted
          ? "Session set — this email already submitted (single-attempt active)."
          : "Real test participant saved in DB and session cookie set! Live routes (/quiz, /thank-you) are now active for this test user.",
        isError: false,
      });
    } catch {
      setDbSaveState({
        loading: false,
        message: "Network error reaching /api/participant/enter.",
        isError: true,
      });
    }
  };

  const waitClock = `00:00:${String(waitSec).padStart(2, "0")}`;
  const quizClock = `${String(Math.floor(quizSec / 60)).padStart(2, "0")}:${String(
    quizSec % 60
  ).padStart(2, "0")}`;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top 5-Page Test Navigation Strip */}
      <div className="sticky top-0 z-50 bg-[#240D07]/95 backdrop-blur-md text-[#FFF6E5] border-b-2 border-[#E2A134] px-3 sm:px-6 py-2.5 shadow-lg">
        <div className="max-w-6xl mx-auto space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E2A134] text-[#240D07] font-extrabold uppercase tracking-wider text-[10px]">
                <FlaskConical className="h-3 w-3" />
                <span>Test Console (/test)</span>
              </span>
              <span className="text-[#F5DFC0] hidden sm:inline">
                Switch between all 5 pages &amp; test autofills anytime before event launch
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold"
              >
                Open Live /
              </Link>
              <Link
                href="/admin"
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold"
              >
                Admin Ledger
              </Link>
            </div>
          </div>

          {/* 5 Clickable Page Sections */}
          <nav
            aria-label="Test page sections"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {PAGES.map((p) => {
              const isActive = activeTab === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setActiveTab(p.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    isActive
                      ? "bg-[#82180E] text-[#FFE7A6] border border-[#F6C453] shadow-sm"
                      : "bg-white/10 text-[#F5DFC0] hover:bg-white/20 border border-transparent"
                  }`}
                >
                  <span>{p.label}</span>
                  <span className="text-[10px] opacity-75 font-mono">{p.badge}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <FestivalHeader
        subtitle="Testing Mode · All 5 Flow Screens"
        rightSlot={
          <span className="px-3 py-1 rounded-full bg-terracotta-soft border border-border text-xs font-bold text-primary">
            /test Mode
          </span>
        }
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pb-10 sm:pb-14 pt-1 sm:pt-2 space-y-4 sm:space-y-6">
        {/* ==================== 01. HOMEPAGE & ENTRY ==================== */}
        {activeTab === "home" && (
          <div className="space-y-4 sm:space-y-6">
            <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-[#E2A134] shadow-xl bg-[#380E07]">
              <img
                src={krishnaUpdesh.src}
                alt="Lord Krishna imparting Shrimad Bhagavad Gita wisdom to Arjuna at Kurukshetra"
                className="w-full h-48 sm:h-[380px] object-cover object-center"
              />
              <div className="sm:absolute sm:inset-0 flex items-center bg-gradient-to-b from-[#451108] to-[#2B0A04] sm:bg-none sm:[background:linear-gradient(95deg,rgba(44,13,6,0.92)_0%,rgba(72,20,9,0.75)_56%,rgba(72,20,9,0.22)_100%)]">
                <div className="p-4 sm:p-10 max-w-2xl text-[#FFF7E6] space-y-2.5 sm:space-y-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6C453]/20 border border-[#F6C453]/60 text-[#FFE29A] text-[10px] sm:text-xs font-bold uppercase tracking-wider sm:tracking-widest">
                    ❖ Shrimad Bhagavad Gita Jayanti · 20 Dec 2026
                  </span>
                  <h1 className="font-serif text-xl sm:text-4xl font-extrabold leading-snug sm:leading-tight text-white">
                    Awaken Strength, Clarity &amp; Selfless Action
                  </h1>
                  <p className="text-xs sm:text-base text-[#F7E5C4] leading-relaxed">
                    &ldquo;Guided by Swami Vivekananda&apos;s call to &lsquo;Be and Make,&rsquo; Ignited Youth Forum (VGEC) organizes Gita Jayanti online quiz 2026 to help students and youth discover practical clarity, mental steadiness, fearless duty (Karma Yoga), and selfless service.&rdquo;
                  </p>
                  <span className="inline-block px-3.5 py-1.5 rounded-full bg-black/40 border border-[#F6C453]/45 text-[11px] sm:text-xs font-semibold text-[#FFE7A6]">
                    10:00 AM – 4:00 PM IST · 15 Min Limit
                  </span>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
              {/* Left Organizer Card */}
              <div className="lg:col-span-6 lg:order-1 vibe-card rounded-2xl sm:rounded-3xl overflow-hidden">
                <img
                  src={gitaGranth.src}
                  alt="Shrimad Bhagavad Gita on wooden Rehal"
                  className="w-full h-44 sm:h-52 object-cover"
                />
                <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                  <span className="px-3 py-1 rounded-full bg-terracotta-soft border border-border text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-primary">
                    About the Organizers
                  </span>
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-charcoal-900">
                    Ignited Youth Forum (VGEC) · Vivekananda Kendra Karnavati Vibhag
                  </h2>
                  <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed">
                    <strong>Ignited Youth Forum (IYF)</strong> from{" "}
                    <strong>Vishwakarma Government Engineering College (VGEC)</strong> is organizing this Gita Jayanti quiz competition as part of{" "}
                    <strong>Vivekananda Kendra, Karnavati Vibhag</strong>.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="rounded-xl px-3.5 py-2.5 sm:p-3 border border-border bg-terracotta-soft flex items-center justify-between sm:block">
                      <span className="text-[10px] font-bold uppercase text-charcoal-500 sm:block">
                        Date &amp; Window
                      </span>
                      <span className="font-bold text-charcoal-900">
                        20 Dec · 10 AM – 4 PM
                      </span>
                    </div>
                    <div className="rounded-xl px-3.5 py-2.5 sm:p-3 border border-border bg-terracotta-soft flex items-center justify-between sm:block">
                      <span className="text-[10px] font-bold uppercase text-charcoal-500 sm:block">
                        Time Limit
                      </span>
                      <span className="font-bold text-primary">15 Minutes Strict</span>
                    </div>
                    <div className="rounded-xl px-3.5 py-2.5 sm:p-3 border border-border bg-terracotta-soft flex items-center justify-between sm:block">
                      <span className="text-[10px] font-bold uppercase text-charcoal-500 sm:block">
                        Chapters (अध्याय)
                      </span>
                      <span className="font-bold text-charcoal-900">3, 4, 6, 7, 12, 17</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Interactive Entry + Test Autofill Controls */}
              <div className="lg:col-span-6 lg:order-2 vibe-card rounded-2xl sm:rounded-3xl overflow-hidden border-t-4 border-t-primary">
                <div className="px-5 py-4 border-b border-border bg-terracotta-soft flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-widest text-primary">
                      Test Participant Details
                    </span>
                    <h2 className="font-serif text-xl font-bold text-charcoal-900">
                      Fill Details &amp; Start Test
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => fillProfilePreset("vgec")}
                      className="btn-brass px-3 py-1 text-[11px] font-bold"
                    >
                      Fill VGEC User
                    </button>
                    <button
                      type="button"
                      onClick={() => fillProfilePreset("other")}
                      className="btn-brass px-3 py-1 text-[11px] font-bold"
                    >
                      Fill Non-VGEC User
                    </button>
                  </div>
                </div>

                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-charcoal-700 mb-1">
                      Full Name
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-charcoal-700 mb-1">
                      Number
                    </label>
                    <input
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-charcoal-700 mb-1">
                      Email
                    </label>
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-charcoal-700 mb-1">
                      Address
                    </label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-charcoal-700 mb-1">
                      College
                    </label>
                    <input
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-charcoal-700 mb-1">
                      Sem
                    </label>
                    <input
                      value={sem}
                      onChange={(e) => setSem(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-charcoal-700 mb-1">
                      Branch
                    </label>
                    <input
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-white"
                    />
                  </div>
                </div>

                {dbSaveState.message && (
                  <div
                    className={`mx-5 mb-4 p-3 rounded-xl text-xs font-medium border ${
                      dbSaveState.isError
                        ? "bg-red-50 border-red-200 text-red-700"
                        : "bg-success-soft border-success/30 text-success"
                    }`}
                  >
                    {dbSaveState.message}
                  </div>
                )}

                <div className="px-5 py-4 bg-terracotta-soft border-t border-border flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={saveRealDbEntry}
                    disabled={dbSaveState.loading}
                    className="btn-brass px-4 py-2 text-xs font-bold"
                  >
                    {dbSaveState.loading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Saving to DB...</span>
                      </>
                    ) : (
                      <span>Save Real Test User in DB</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("quiz")}
                    className="btn-uthsav px-6 py-2.5 text-sm font-extrabold"
                  >
                    <span>❖ Start Test Quiz →</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 02. WAITING ROOM (< 10:00 AM) ==================== */}
        {activeTab === "waiting" && (
          <div className="max-w-3xl mx-auto vibe-card rounded-3xl overflow-hidden text-center">
            <img
              src={krishnaUpdesh.src}
              alt="Kurukshetra Geeta Updesh"
              className="w-full h-56 sm:h-64 object-cover"
            />
            <div className="p-6 sm:p-10 space-y-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terracotta-soft border border-border text-xs font-bold uppercase tracking-widest text-primary">
                <Clock className="h-3.5 w-3.5" />
                <span>Waiting Room Preview · Opens at 10:00 AM IST</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-charcoal-900">
                Welcome, {name} — Quiz Starts Automatically at 10:00 AM
              </h2>
              <p className="text-sm text-charcoal-700 max-w-xl mx-auto">
                In production, participants arriving before 10:00 AM IST stay on this screen until the timer hits zero and opens the quiz automatically. (Auto-advances in {waitSec}s below.)
              </p>
              <div className="inline-block px-8 py-4 rounded-2xl border-2 border-[#E2A134] bg-[#240D07] text-[#FFE49E]">
                <span className="font-mono text-3xl sm:text-4xl font-extrabold tabular-nums">
                  {waitClock}
                </span>
                <span className="block text-[11px] uppercase tracking-widest text-[#E9CFA6] mt-1">
                  Simulated Auto-Start Countdown
                </span>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setWaitSec(12)}
                  className="btn-brass px-4 py-2 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset 12s Wait</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("quiz")}
                  className="btn-uthsav px-6 py-2.5 text-sm font-bold"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Jump to Live Quiz →</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 03. LIVE QUIZ (15m + AUTOFILL) ==================== */}
        {activeTab === "quiz" && (
          <div className="space-y-5">
            {/* Test Controls Bar */}
            <div className="vibe-card rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-primary">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-primary block">
                  Test Quiz Sandbox · {questions.length} Randomized Questions (from 30)
                </span>
                <p className="text-xs text-charcoal-500">
                  Participant: <strong>{name}</strong> · {college}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-[#E2A134] bg-[#240D07] text-[#FFE49E] font-mono text-xs font-extrabold">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{quizClock}</span>
                </span>
                <button
                  type="button"
                  onClick={() => fillQuizAnswers(16)}
                  className="btn-brass px-3 py-1.5 text-xs font-bold"
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>Fill 16/20 (80% Pass)</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillQuizAnswers(11)}
                  className="btn-brass px-3 py-1.5 text-xs font-bold"
                >
                  <span>Fill 11/20 (55% Below)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSeedSuffix(`roll-${Date.now()}`);
                    setQuizSec(15 * 60);
                  }}
                  className="btn-brass px-3 py-1.5 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Re-Randomize 20 Qs</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSorryMode("timeout");
                    setActiveTab("closed");
                  }}
                  className="btn-brass px-3 py-1.5 text-xs font-bold"
                >
                  <span>Preview &gt;15m Sorry Page</span>
                </button>
              </div>
            </div>

            <div className="vibe-card rounded-3xl overflow-hidden">
              <div className="divide-y divide-border">
                {questions.map((question, idx) => (
                  <div key={question.id} className="p-5 sm:p-7 space-y-2">
                    <span className="inline-block px-3 py-0.5 rounded-full bg-terracotta-soft border border-border font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                      Question {idx + 1} of {questions.length} ({question.id})
                    </span>
                    <QuestionRenderer
                      question={question}
                      value={answers[question.id]}
                      onChange={(val) =>
                        setAnswers((prev) => ({ ...prev, [question.id]: String(val) }))
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="px-6 py-4 bg-terracotta-soft border-t border-border flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono font-semibold text-charcoal-700">
                  Answered: {Object.keys(answers).length} / {questions.length}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("thankyou")}
                  className="btn-uthsav px-7 py-3 text-sm font-extrabold"
                >
                  <span>❖ Finish &amp; View Thank You Page →</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 04. SORRY (> 4:00 PM / > 15 MIN) ==================== */}
        {activeTab === "closed" && (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="vibe-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-primary">Sorry Screen Mode:</span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSorryMode("closed")}
                  className={
                    sorryMode === "closed"
                      ? "btn-uthsav px-3.5 py-1.5 font-bold text-xs"
                      : "btn-brass px-3.5 py-1.5 font-semibold text-xs"
                  }
                >
                  After 4:00 PM Closed
                </button>
                <button
                  type="button"
                  onClick={() => setSorryMode("timeout")}
                  className={
                    sorryMode === "timeout"
                      ? "btn-uthsav px-3.5 py-1.5 font-bold text-xs"
                      : "btn-brass px-3.5 py-1.5 font-semibold text-xs"
                  }
                >
                  Took Over 15 Minutes
                </button>
              </div>
            </div>

            <div className="vibe-card rounded-2xl sm:rounded-3xl overflow-hidden text-center">
              <img
                src={gitaGranth.src}
                alt="Shrimad Bhagavad Gita on wooden Rehal"
                className="w-full h-44 sm:h-60 object-cover"
              />
              <div className="p-5 sm:p-10 space-y-4 sm:space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-primary-soft border border-primary/25 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-primary">
                  {sorryMode === "timeout" ? (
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
                <h2 className="font-serif text-xl sm:text-3xl font-extrabold text-charcoal-900 leading-snug">
                  {sorryMode === "timeout"
                    ? `We're Sorry, ${name} — Your 15-Minute Time Limit Expired`
                    : `We're Sorry, ${name} — The Quiz Window Has Closed`}
                </h2>
                <p className="text-xs sm:text-base text-charcoal-700 max-w-xl mx-auto leading-relaxed">
                  {sorryMode === "timeout" ? (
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
                      <strong>20 December 2026 from 10:00 AM to 4:00 PM IST</strong> and has now closed.
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("home")}
                  className="btn-brass px-6 py-2.5 text-xs sm:text-sm font-bold"
                >
                  ← Back to Entry Tab
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 05. THANK YOU & CERTIFICATE ==================== */}
        {activeTab === "thankyou" && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Quick Scenario Buttons */}
            <div className="vibe-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-primary">Quick Certificate Filter Tester:</span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCollege("Vishwakarma Government Engineering College (VGEC)");
                    fillQuizAnswers(16);
                  }}
                  className="btn-brass px-3 py-1 font-bold"
                >
                  VGEC + 80% (Eligible)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCollege("Vishwakarma Government Engineering College (VGEC)");
                    fillQuizAnswers(11);
                  }}
                  className="btn-brass px-3 py-1 font-bold"
                >
                  VGEC + 55% (Hidden)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCollege("L.D. College of Engineering");
                    fillQuizAnswers(18);
                  }}
                  className="btn-brass px-3 py-1 font-bold"
                >
                  Other College + 90% (Hidden)
                </button>
              </div>
            </div>

            <section className="vibe-card rounded-3xl overflow-hidden">
              <div className="relative h-44 sm:h-52">
                <img
                  src={krishnaUpdesh.src}
                  alt="Shrimad Bhagavad Gita Jayanti 2026"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 flex items-end p-6 sm:p-8"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(25,8,4,0.18) 0%, rgba(25,8,4,0.90) 100%)",
                  }}
                >
                  <div className="text-white space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#FAD78B]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
                      <span>20 December 2026 · Test Result Preview</span>
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-serif font-extrabold tracking-tight">
                      Thank You for Your Participation, {name}!
                    </h2>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-8 space-y-4 sm:space-y-5">
                <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed">
                  With heartfelt gratitude, thank you for being part of{" "}
                  <strong>Gita Jayanti 2026</strong>! May the timeless wisdom of the Shrimad Bhagavad Gita bring clarity, strength, and steady inspiration to your journey ahead.
                </p>

                {eligibleForCertificate && computedResult?.quizScore && (
                  <div className="rounded-2xl border-2 border-[#E2A134] bg-terracotta-soft p-5 sm:p-6 space-y-4 shadow-sm">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-primary font-extrabold text-base sm:text-lg">
                        <Award className="h-5 w-5 shrink-0" />
                        <span>
                          Physical Certificate will be provided — Compulsory Attendance Required.
                        </span>
                      </div>
                      <div className="rounded-xl bg-primary text-white px-4 py-3 text-xs sm:text-sm font-bold leading-relaxed shadow-sm">
                        COMPULSORY: To collect your physical certificate, you must compulsorily be present in the Kendra Varg on Thursday, 24 December 2026 (9:00 AM – 10:15 AM at M-Block, VGEC).
                      </div>
                    </div>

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
                            <span className="block text-[10px] uppercase font-bold text-charcoal-500">
                              Date &amp; Day (Compulsory)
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
                    </div>
                  </div>
                )}
              </div>
            </section>

            {computedResult && (
              <>
                <GitaScoreChart
                  traits={computedResult.traits}
                  quizScore={computedResult.quizScore}
                />

                {computedResult.quizScore?.verseReview && (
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
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
