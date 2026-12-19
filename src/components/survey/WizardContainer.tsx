"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SurveySchemaDefinition, PsychometricResult } from "@/types/survey";
import { validateStepAnswers } from "@/lib/schema";
import { calculatePsychometrics } from "@/lib/scoring";
import { QuestionRenderer } from "./QuestionRenderer";
import { ProgressBar } from "../ui/ProgressBar";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { CompletionScreen } from "./CompletionScreen";
import { TraitReportScreen } from "./TraitReportScreen";
import { ClosedSorryView } from "../quiz/ClosedSorryView";
import {
  UserProfile,
  isStayingSignedIn,
  loadStoredProfile,
  saveStoredProfile,
} from "@/lib/profile";
import { loadLatestResult, saveLatestResult } from "@/lib/latest-result";
import {
  isQuizCompletedOnDevice,
  markQuizCompletedOnDevice,
} from "@/lib/device-lock";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

interface WizardContainerProps {
  campaignSlug: string;
  schema: SurveySchemaDefinition;
  initialProfile?: UserProfile | null;
  redirectToThankYou?: boolean;
  initialRemainingSec?: number;
  previewMode?: string;
  onComplete?: (answers: Record<string, unknown>, durationSec: number) => void;
}

interface SubmissionReceipt {
  referenceId: string;
  shareToken?: string;
  consentedAt: string;
  tcChecksum: string;
}

interface SubmitApiResponse {
  error?: string;
  code?: string;
  referenceId?: string;
  shareToken?: string;
  consentedAt?: string;
  tcChecksum?: string;
}

function profilesDiffer(a: UserProfile | null, b: UserProfile): boolean {
  if (!a) return true;
  return (
    a.profileToken !== b.profileToken ||
    a.firstName !== b.firstName ||
    a.middleName !== b.middleName ||
    a.lastName !== b.lastName ||
    a.fullName !== b.fullName ||
    a.email !== b.email ||
    a.birthDate !== b.birthDate ||
    a.gender !== b.gender ||
    a.notes !== b.notes ||
    a.tosAccepted !== b.tosAccepted ||
    a.tosVersion !== b.tosVersion
  );
}

export function WizardContainer({
  campaignSlug,
  schema,
  initialProfile = null,
  redirectToThankYou = true,
  initialRemainingSec = 900,
  previewMode,
  onComplete,
}: WizardContainerProps) {
  const router = useRouter();
  const steps = Array.isArray(schema?.steps) ? schema.steps : [];
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [startedAtMs, setStartedAtMs] = useState<number>(() => Date.now());
  const [stepEnterMs, setStepEnterMs] = useState<number>(() => Date.now());
  const [stepDurationsMs, setStepDurationsMs] = useState<Record<string, number>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Authoritative 15-minute / 4:00 PM IST timer state
  const [secondsLeft, setSecondsLeft] = useState<number>(initialRemainingSec);
  const [expiredReason, setExpiredReason] = useState<"closed" | "timeout" | null>(
    initialRemainingSec <= 0 ? "timeout" : null
  );
  const deadlineMsRef = useRef<number>(Date.now() + initialRemainingSec * 1000);
  const answersRef = useRef<Record<string, unknown>>(answers);
  answersRef.current = answers;

  // Submission States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [requiresAuthRedirect, setRequiresAuthRedirect] = useState(false);
  const [submissionReceipt, setSubmissionReceipt] = useState<SubmissionReceipt | null>(null);
  const [psychometricResult, setPsychometricResult] = useState<PsychometricResult | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(initialProfile);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

  const storageKey = `survey_draft_${campaignSlug}`;

  // Sync server-provided initialProfile into local storage and listen for updates
  useEffect(() => {
    const stored = loadStoredProfile();
    if (initialProfile) {
      if (profilesDiffer(stored, initialProfile)) {
        saveStoredProfile(initialProfile, isStayingSignedIn());
      }
      setProfile(initialProfile);
    } else {
      setProfile(stored);
    }

    const handleProfileUpdate = (e: Event) => {
      const custom = e as CustomEvent<UserProfile | null>;
      setProfile(custom.detail === null ? null : custom.detail || loadStoredProfile());
    };

    window.addEventListener("survey-profile-updated", handleProfileUpdate);
    return () => window.removeEventListener("survey-profile-updated", handleProfileUpdate);
  }, [initialProfile]);

  // Restore draft from sessionStorage (or open latest saved result if ?view=latest)
  useEffect(() => {
    let isCancelled = false;

    const hydrate = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (isQuizCompletedOnDevice() && previewMode !== "open" && params.get("view") !== "latest") {
          router.replace("/thank-you");
          return;
        }
        if (params.get("view") === "latest") {
          const initialStoredProfile = loadStoredProfile();
          const latest = loadLatestResult(campaignSlug, initialStoredProfile?.profileToken);
          const hasEnrichedAnalysis =
            typeof latest?.result?.detailedAnalysis === "string" &&
            latest.result.detailedAnalysis.includes("\n\n");
          const matchesActiveToken =
            !latest?.profileToken ||
            (initialStoredProfile?.profileToken != null &&
              latest.profileToken === initialStoredProfile.profileToken);

          if (latest && hasEnrichedAnalysis && matchesActiveToken && Boolean(latest.shareToken)) {
            if (!isCancelled) {
              setPsychometricResult(latest.result);
              setSubmissionReceipt({
                referenceId: latest.referenceId,
                shareToken: latest.shareToken,
                consentedAt: latest.consentedAt,
                tcChecksum: latest.tcChecksum,
              });
              setIsLoaded(true);
            }
            return;
          }

          try {
            const storedProfile = loadStoredProfile();
            const res = await fetch("/api/profile/latest", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(
                storedProfile?.profileToken
                  ? { profileToken: storedProfile.profileToken }
                  : {}
              ),
            });
            if (res.ok) {
              const data = (await res.json()) as {
                results?: Record<
                  string,
                  {
                    result: PsychometricResult | null;
                    referenceId: string;
                    shareToken?: string;
                    consentedAt: string;
                    tcChecksum: string;
                  }
                >;
              };
              const remoteEntry = data?.results?.[campaignSlug];
              if (remoteEntry && remoteEntry.referenceId) {
                const activeProfile = loadStoredProfile() ?? storedProfile;
                saveLatestResult(campaignSlug, {
                  result: remoteEntry.result,
                  referenceId: remoteEntry.referenceId,
                  shareToken: remoteEntry.shareToken,
                  consentedAt: remoteEntry.consentedAt,
                  tcChecksum: remoteEntry.tcChecksum,
                  profileToken: activeProfile?.profileToken,
                });
                if (!isCancelled) {
                  setPsychometricResult(remoteEntry.result);
                  setSubmissionReceipt({
                    referenceId: remoteEntry.referenceId,
                    shareToken: remoteEntry.shareToken,
                    consentedAt: remoteEntry.consentedAt,
                    tcChecksum: remoteEntry.tcChecksum,
                  });
                  setIsLoaded(true);
                }
                return;
              }
            }
          } catch {
            // Fall back gracefully to cached result or draft below
          }

          const refreshedProfile = loadStoredProfile();
          const fallbackLatest = loadLatestResult(campaignSlug, refreshedProfile?.profileToken);
          if (
            fallbackLatest &&
            (!fallbackLatest.profileToken ||
              (refreshedProfile?.profileToken != null &&
                fallbackLatest.profileToken === refreshedProfile.profileToken))
          ) {
            if (!isCancelled) {
              setPsychometricResult(fallbackLatest.result);
              setSubmissionReceipt({
                referenceId: fallbackLatest.referenceId,
                shareToken: fallbackLatest.shareToken,
                consentedAt: fallbackLatest.consentedAt,
                tcChecksum: fallbackLatest.tcChecksum,
              });
              setIsLoaded(true);
            }
            return;
          }
        }

        const saved = sessionStorage.getItem(storageKey);
        if (saved && !isCancelled) {
          const parsed = JSON.parse(saved) as {
            answers?: Record<string, unknown>;
            stepIndex?: number;
            startedAtMs?: number;
            stepEnterMs?: number;
            stepDurationsMs?: Record<string, number>;
          };
          if (parsed && typeof parsed === "object") {
            setAnswers(parsed.answers && typeof parsed.answers === "object" ? parsed.answers : {});
            if (typeof parsed.stepIndex === "number" && parsed.stepIndex >= 0 && parsed.stepIndex < steps.length) {
              setCurrentStepIndex(parsed.stepIndex);
            } else {
              setCurrentStepIndex(0);
            }
            if (typeof parsed.startedAtMs === "number" && parsed.startedAtMs > 0) {
              setStartedAtMs(parsed.startedAtMs);
            }
            setStepEnterMs(
              typeof parsed.stepEnterMs === "number" && parsed.stepEnterMs > 0
                ? parsed.stepEnterMs
                : Date.now()
            );
            if (parsed.stepDurationsMs && typeof parsed.stepDurationsMs === "object") {
              setStepDurationsMs(parsed.stepDurationsMs);
            }
          }
        }
      } catch (e) {
        console.warn("Failed to load draft from sessionStorage:", e);
        if (!isCancelled) {
          setCurrentStepIndex(0);
          setAnswers({});
        }
      } finally {
        if (!isCancelled) {
          setIsLoaded(true);
        }
      }
    };

    void hydrate();
    return () => {
      isCancelled = true;
    };
  }, [campaignSlug, storageKey, steps.length]);

  // Persist answers and silent pacing telemetry to sessionStorage whenever updated
  useEffect(() => {
    if (!isLoaded || submissionReceipt) return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          answers,
          stepIndex: currentStepIndex,
          startedAtMs,
          stepEnterMs,
          stepDurationsMs,
        })
      );
    } catch (e) {
      console.warn("Failed to write draft to sessionStorage:", e);
    }
  }, [answers, currentStepIndex, startedAtMs, stepEnterMs, stepDurationsMs, isLoaded, storageKey, submissionReceipt]);

  const currentStep = steps[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = steps.length > 0 && currentStepIndex === steps.length - 1;

  const submitSurveyRef = useRef<
    ((d?: Record<string, number>, timedOut?: boolean) => Promise<void>) | null
  >(null);

  // Synchronize 15-minute quiz timer with server cookie
  useEffect(() => {
    if (submissionReceipt) return;
    let cancelled = false;
    let windowEndMs: number | null = null;
    let serverOffsetMs = 0;

    const syncTimer = async () => {
      try {
        const query = previewMode ? `?preview=${encodeURIComponent(previewMode)}` : "";
        const res = await fetch(`/api/quiz/session${query}`, { method: "POST" });
        if (res.ok && !cancelled) {
          const data = (await res.json()) as {
            phase?: string;
            serverNowMs?: number;
            windowEndMs?: number;
            remainingSec?: number;
            quizStartedAtMs?: number | null;
          };
          if (typeof data.serverNowMs === "number") {
            serverOffsetMs = data.serverNowMs - Date.now();
          }
          if (typeof data.windowEndMs === "number") {
            windowEndMs = data.windowEndMs;
          }
          if (typeof data.remainingSec === "number") {
            deadlineMsRef.current = Date.now() + data.remainingSec * 1000;
            setSecondsLeft(data.remainingSec);
            if (data.remainingSec <= 0) {
              sessionStorage.removeItem(storageKey);
              setExpiredReason(data.phase === "closed" ? "closed" : "timeout");
            }
          }
          if (typeof data.quizStartedAtMs === "number") {
            setStartedAtMs(data.quizStartedAtMs);
          }
        }
      } catch {
        // Keep client timer active if network hiccups
      }
    };

    void syncTimer();

    const intervalId = window.setInterval(() => {
      if (cancelled) return;
      const nowClient = Date.now();
      const left = Math.max(0, Math.ceil((deadlineMsRef.current - nowClient) / 1000));
      setSecondsLeft(left);
      if (left <= 0) {
        sessionStorage.removeItem(storageKey);
        const isClosedByWindow =
          previewMode !== "open" &&
          windowEndMs !== null &&
          nowClient + serverOffsetMs >= windowEndMs;
        setExpiredReason(isClosedByWindow ? "closed" : "timeout");
      }
    }, 1000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [previewMode, submissionReceipt, storageKey]);

  const handleAnswerChange = useCallback((questionId: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setErrors((prev) => {
      if (prev[questionId]) {
        const next = { ...prev };
        delete next[questionId];
        return next;
      }
      return prev;
    });
  }, []);

  const submitSurvey = async (
    accumulatedDurationsMs?: Record<string, number>,
    timedOutSubmission: boolean = false
  ) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);
    setRequiresAuthRedirect(false);

    try {
      const latestAnswers = timedOutSubmission ? answersRef.current : answers;
      const now = Date.now();
      const completionSec = Math.max(1, Math.round((now - startedAtMs) / 1000));
      const hasClientAnswerKeys = steps.some((s) =>
        s.questions.some((q) => Boolean(q.correctOptionId))
      );
      const calculatedPsychometrics =
        schema.testType === "gita_quiz" && !hasClientAnswerKeys
          ? null
          : calculatePsychometrics(schema, latestAnswers);

      const durationsSource = accumulatedDurationsMs ?? stepDurationsMs;
      const stepDurations: Record<string, number> = {};
      for (const [stepId, ms] of Object.entries(durationsSource)) {
        if (typeof ms === "number" && Number.isFinite(ms) && ms >= 0) {
          stepDurations[stepId] = Math.min(86400, Math.round((ms / 1000) * 100) / 100);
        }
      }

      const payload = {
        campaignSlug,
        answers: latestAnswers,
        completionSec,
        timedOut: timedOutSubmission,
        previewMode,
        psychometrics: calculatedPsychometrics,
        telemetry: {
          startedAt: new Date(startedAtMs).toISOString(),
          stepDurations,
        },
      };

      const response = await fetch(`/api/surveys/${campaignSlug}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data: SubmitApiResponse = {};
      try {
        data = (await response.json()) as SubmitApiResponse;
      } catch {
        data = {};
      }

      if (!response.ok) {
        if (response.status === 409 && data.code === "ALREADY_SUBMITTED") {
          markQuizCompletedOnDevice();
          sessionStorage.removeItem(storageKey);
          router.push("/thank-you");
          return;
        }
        if (data.code === "QUIZ_TIMED_OUT") {
          sessionStorage.removeItem(storageKey);
          setExpiredReason("timeout");
          return;
        }
        if (data.code === "QUIZ_CLOSED") {
          sessionStorage.removeItem(storageKey);
          setExpiredReason("closed");
          return;
        }

        const isAuthOrConsentIssue =
          (response.status === 401 && data.code === "AUTH_REQUIRED") ||
          (response.status === 400 && data.code === "CONSENT_REQUIRED") ||
          response.status === 401 ||
          data.code === "AUTH_REQUIRED" ||
          data.code === "CONSENT_REQUIRED";

        if (isAuthOrConsentIssue) {
          setRequiresAuthRedirect(true);
        }

        setSubmitError(
          data.error ||
            "Could not save your answers. Please check your internet connection and try again."
        );
        return;
      }

      const referenceId = data.referenceId || "";
      const shareToken = data.shareToken;
      const consentedAt = data.consentedAt || new Date().toISOString();
      const tcChecksum = data.tcChecksum || "";

      // Success: Lock device, clear draft, cache latest result locally, and redirect
      markQuizCompletedOnDevice();
      sessionStorage.removeItem(storageKey);
      const activeProfileToken = profile?.profileToken ?? loadStoredProfile()?.profileToken;
      saveLatestResult(campaignSlug, {
        result: calculatedPsychometrics,
        referenceId,
        shareToken,
        consentedAt,
        tcChecksum,
        profileToken: activeProfileToken,
      });
      setPsychometricResult(calculatedPsychometrics);
      setSubmissionReceipt({
        referenceId,
        shareToken,
        consentedAt,
        tcChecksum,
      });

      if (onComplete) {
        onComplete(answers, completionSec);
      }

      if (redirectToThankYou) {
        const params = new URLSearchParams();
        if (referenceId) params.set("ref", referenceId);
        if (shareToken) params.set("token", shareToken);
        router.push(`/thank-you?${params.toString()}`);
        return;
      }
    } catch (err: unknown) {
      console.error("Submission failed:", err);
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while saving your answers.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  submitSurveyRef.current = submitSurvey;

  const handleNext = async () => {
    if (!currentStep || isSubmitting) return;

    const validation = validateStepAnswers(currentStep, answers);
    if (!validation.isValid) {
      setErrors(validation.errors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setErrors({});

    const now = Date.now();
    const elapsedMs = Math.max(0, now - stepEnterMs);
    const updatedDurationsMs = {
      ...stepDurationsMs,
      [currentStep.id]: (stepDurationsMs[currentStep.id] ?? 0) + elapsedMs,
    };
    setStepDurationsMs(updatedDurationsMs);
    setStepEnterMs(now);

    if (isLastStep) {
      await submitSurvey(updatedDurationsMs);
    } else {
      setSubmitError(null);
      setRequiresAuthRedirect(false);
      setCurrentStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrev = () => {
    if (isSubmitting) return;
    if (currentStep) {
      const now = Date.now();
      const elapsedMs = Math.max(0, now - stepEnterMs);
      setStepDurationsMs((prev) => ({
        ...prev,
        [currentStep.id]: (prev[currentStep.id] ?? 0) + elapsedMs,
      }));
      setStepEnterMs(now);
    }
    setErrors({});
    setSubmitError(null);
    setRequiresAuthRedirect(false);
    setCurrentStepIndex((prev) => Math.max(prev - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetDraft = () => {
    if (isSubmitting) return;
    setIsResetDialogOpen(true);
  };

  const fillDevAnswers = () => {
    if (isSubmitting) return;
    const filled: Record<string, unknown> = { ...answers };
    for (const step of steps) {
      for (const q of step.questions || []) {
        if (q.correctOptionId) {
          filled[q.id] = q.correctOptionId;
        } else if (q.options && q.options.length > 0) {
          filled[q.id] = q.options[0].id;
        }
      }
    }
    setAnswers(filled);
    setErrors({});
    setSubmitError(null);
  };

  const confirmResetDraft = () => {
    const now = Date.now();
    sessionStorage.removeItem(storageKey);
    setAnswers({});
    setErrors({});
    setSubmitError(null);
    setRequiresAuthRedirect(false);
    setCurrentStepIndex(0);
    setStartedAtMs(now);
    setStepEnterMs(now);
    setStepDurationsMs({});
    setSubmissionReceipt(null);
    setPsychometricResult(null);
    setIsResetDialogOpen(false);
    if (typeof window !== "undefined" && window.location.search.includes("view=latest")) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!isLoaded) {
    return (
      <div className="w-full max-w-2xl mx-auto p-12 text-center text-charcoal-500 font-mono text-sm animate-pulse">
        Loading quiz...
      </div>
    );
  }

  if (expiredReason) {
    return (
      <ClosedSorryView
        participantName={profile?.fullName}
        reason={expiredReason}
      />
    );
  }

  // Render Trait Report or Receipt when submission is completed
  if (submissionReceipt) {
    if (psychometricResult) {
      return (
        <>
          <TraitReportScreen
            result={psychometricResult}
            schema={schema}
            campaignSlug={campaignSlug}
            referenceId={submissionReceipt.referenceId}
            shareToken={submissionReceipt.shareToken}
            consentedAt={submissionReceipt.consentedAt}
            tcChecksum={submissionReceipt.tcChecksum}
          />
          <ConfirmDialog
            isOpen={isResetDialogOpen}
            title="Start this quiz over?"
            description="Your current results view will be cleared so you can take the quiz fresh from question 1."
            confirmLabel="Yes, Start Over"
            cancelLabel="Keep My Results"
            onConfirm={confirmResetDraft}
            onCancel={() => setIsResetDialogOpen(false)}
          />
        </>
      );
    }

    return (
      <CompletionScreen
        referenceId={submissionReceipt.referenceId}
        consentedAt={submissionReceipt.consentedAt}
        tcChecksum={submissionReceipt.tcChecksum}
        campaignSlug={campaignSlug}
      />
    );
  }

  if (steps.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto p-8 sm:p-12 text-center rounded-lg border border-border bg-surface shadow-warm-md text-charcoal-700 space-y-4">
        <h3 className="text-lg font-semibold text-charcoal-900 font-serif">Quiz Not Ready Yet</h3>
        <p className="text-xs text-charcoal-700">This quiz does not have any questions yet.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-white text-xs font-medium"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const currentQuestions = currentStep?.questions ?? [];
  const answeredInStep = currentQuestions.filter((q) => {
    const val = answers[q.id];
    return val !== undefined && val !== null && val !== "" && (!Array.isArray(val) || val.length > 0);
  }).length;
  const totalQuestionsAll = steps.reduce((sum, s) => sum + s.questions.length, 0);
  const questionOffset = steps
    .slice(0, currentStepIndex)
    .reduce((sum, s) => sum + s.questions.length, 0);
  const totalAnsweredAll = steps.reduce(
    (sum, s) =>
      sum +
      s.questions.filter((q) => {
        const val = answers[q.id];
        return val !== undefined && val !== null && val !== "" && (!Array.isArray(val) || val.length > 0);
      }).length,
    0
  );

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(
    secondsLeft % 60
  ).padStart(2, "0")}`;
  const isTimeLow = secondsLeft <= 180;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Live 15-Minute Countdown & 4:00 PM IST Window Ribbon */}
      <div className="vibe-card rounded-2xl px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-l-4 border-l-primary">
        <div>
          <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-primary block">
            Gita Jayanti Live Quiz · {totalQuestionsAll} Questions
          </span>
          <p className="text-[11px] sm:text-xs text-charcoal-500">
            Strictly <strong>15 minutes</strong> per participant — quiz closes at expiry or at <strong>4:00 PM IST</strong>.
          </p>
        </div>
        <div
          className={`inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full border-2 font-mono text-xs sm:text-sm font-extrabold tabular-nums self-start sm:self-auto ${
            isTimeLow
              ? "border-[#F6C453] bg-primary text-[#FFFDF7] animate-pulse"
              : "border-[#E2A134] bg-[#240D07] text-[#FFE49E]"
          }`}
        >
          <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span>{formattedTime} remaining</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-start">
      {/* Left Context & Question-Status Rail (4 Cols on Desktop) */}
      <aside className="lg:col-span-4 lg:sticky lg:top-24 vibe-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-3.5 sm:space-y-5">
        <div className="space-y-2 border-b border-border pb-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
              {steps.length > 1
                ? `Section ${currentStepIndex + 1} of ${steps.length}`
                : "All Questions"}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              {process.env.NODE_ENV !== "production" && (
                <button
                  type="button"
                  onClick={fillDevAnswers}
                  disabled={isSubmitting}
                  className="btn-brass px-2.5 py-0.5 text-[11px] font-bold disabled:opacity-50"
                >
                  Fill Answers
                </button>
              )}
              <button
                type="button"
                onClick={handleResetDraft}
                disabled={isSubmitting}
                aria-label="Clear answers and start over"
                className="inline-flex items-center gap-1 text-xs text-charcoal-500 hover:text-primary transition-colors disabled:opacity-50"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <h2 className="font-serif text-lg sm:text-xl font-bold text-charcoal-900 leading-snug">
            {currentStep?.title}
          </h2>
          {currentStep?.description && (
            <p className="text-xs text-charcoal-500 leading-relaxed">
              {currentStep.description}
            </p>
          )}
        </div>

        {steps.length > 1 ? (
          <ProgressBar
            currentStep={currentStepIndex}
            totalSteps={steps.length}
          />
        ) : (
          <div className="w-full space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-charcoal-700">
              <span className="font-mono text-[11px] uppercase text-charcoal-500">
                Completion
              </span>
              <span className="font-mono text-primary font-semibold">
                {totalQuestionsAll > 0
                  ? Math.round((totalAnsweredAll / totalQuestionsAll) * 100)
                  : 0}
                %
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-canvas-subtle border border-border overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300 ease-out"
                style={{
                  width: `${
                    totalQuestionsAll > 0
                      ? Math.round((totalAnsweredAll / totalQuestionsAll) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Current Question Status Pills */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-500">
            <span>{steps.length > 1 ? "THIS SECTION" : "QUESTION STATUS"}</span>
            <span className="font-bold text-charcoal-900">
              {answeredInStep}/{currentQuestions.length} Answered
            </span>
          </div>
          <div className="hidden sm:flex flex-wrap gap-1.5">
            {currentQuestions.map((q, idx) => {
              const val = answers[q.id];
              const isDone =
                val !== undefined &&
                val !== null &&
                val !== "" &&
                (!Array.isArray(val) || val.length > 0);
              const hasErr = Boolean(errors[q.id]);
              return (
                <span
                  key={q.id}
                  className={`h-7 min-w-[2.25rem] px-2 rounded font-mono text-xs font-bold flex items-center justify-center border ${
                    hasErr
                      ? "bg-red-50 text-red-700 border-red-300"
                      : isDone
                        ? "bg-primary text-white border-primary"
                        : "bg-canvas text-charcoal-500 border-border"
                  }`}
                >
                  Q{questionOffset + idx + 1}
                </span>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-charcoal-500">
          <span>Overall Progress</span>
          <span className="font-mono font-semibold text-charcoal-900">
            {totalAnsweredAll} / {totalQuestionsAll} items
          </span>
        </div>
      </aside>

      {/* Main Question Stage (8 Cols on Desktop) */}
      <div className="lg:col-span-8 vibe-card rounded-2xl sm:rounded-3xl overflow-hidden">
        <div className="divide-y divide-border">
          {currentQuestions.map((question, idx) => (
            <div key={question.id} className="p-4 sm:p-8 space-y-2">
              <span className="inline-block px-3.5 py-0.5 rounded-full bg-terracotta-soft border border-border font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                Question {questionOffset + idx + 1} of {totalQuestionsAll}
              </span>
              <QuestionRenderer
                question={question}
                value={answers[question.id]}
                onChange={(val) => handleAnswerChange(question.id, val)}
                error={errors[question.id]}
              />
            </div>
          ))}
        </div>

        {/* Submission / Auth Error Banner */}
        {submitError && (
          <div className="px-5 sm:px-8 pb-5">
            <div
              role="alert"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-md bg-red-50 text-red-700 text-xs sm:text-sm font-medium border border-red-200"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
              {requiresAuthRedirect && (
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-primary text-white text-xs font-semibold hover:bg-primary-hover transition-colors shrink-0"
                >
                  <span>Enter Participant Details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Crisp Footer Controls */}
        <div className="px-5 sm:px-8 py-4 bg-terracotta-soft border-t border-border flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isFirstStep || isSubmitting}
            aria-label="Go to previous step"
            className={`btn-brass px-5 py-2.5 text-sm font-semibold ${
              isFirstStep
                ? "opacity-0 pointer-events-none"
                : "disabled:opacity-50"
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={isSubmitting}
            aria-label={
              isLastStep ? "Finish and submit quiz" : "Go to next section"
            }
            className="btn-uthsav px-7 py-3 text-sm font-extrabold disabled:opacity-70 disabled:cursor-wait ml-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting Quiz...</span>
              </>
            ) : (
              <>
                <span>{isLastStep ? "❖ Submit Gita Quiz" : "Next Section"}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
      </div>

      {/* Tactile Start-Over Confirmation Modal */}
      <ConfirmDialog
        isOpen={isResetDialogOpen}
        title="Start this quiz over?"
        description="All the answers you picked so far will be cleared and you will return to question 1."
        confirmLabel="Yes, Start Over"
        cancelLabel="Keep My Answers"
        onConfirm={confirmResetDraft}
        onCancel={() => setIsResetDialogOpen(false)}
      />
    </div>
  );
}
