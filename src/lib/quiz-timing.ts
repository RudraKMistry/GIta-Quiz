import crypto from "crypto";
import type { NextRequest, NextResponse } from "next/server";

/**
 * Official Event Schedule for Gita Jayanti – 2026:
 * Date: 20 December 2026
 * Window: 10:00 AM to 4:00 PM IST (+05:30)
 * Limit: 15 Minutes (900 seconds) per participant
 */
export const QUIZ_WINDOW_START_ISO = "2026-12-20T10:00:00+05:30";
export const QUIZ_WINDOW_END_ISO = "2026-12-20T16:00:00+05:30";
export const QUIZ_WINDOW_START_MS = Date.parse(QUIZ_WINDOW_START_ISO);
export const QUIZ_WINDOW_END_MS = Date.parse(QUIZ_WINDOW_END_ISO);

export const QUIZ_DURATION_SEC = 15 * 60; // 15 minutes
export const SUBMISSION_GRACE_MS = 90_000; // 90s grace for auto-submit at 4:00 PM / 15:00 expiry
export const QUIZ_TIMER_COOKIE_NAME = "gita_quiz_timer_session";
export const DEVICE_COMPLETED_COOKIE_NAME = "gita_quiz_device_done";
const THIRTY_DAYS_SECONDS = 60 * 60 * 24 * 30;

export type QuizWindowPhase = "waiting" | "open" | "closed";

export function isQuizPreviewAllowed(isAdmin: boolean): boolean {
  return process.env.NODE_ENV !== "production" || isAdmin;
}

export function getQuizWindowPhase(
  nowMs: number = Date.now(),
  previewParam?: string | null,
  allowPreview: boolean = false
): QuizWindowPhase {
  if (allowPreview && previewParam) {
    if (previewParam === "waiting" || previewParam === "open" || previewParam === "closed") {
      return previewParam;
    }
  }

  if (nowMs < QUIZ_WINDOW_START_MS) {
    return "waiting";
  }
  if (nowMs >= QUIZ_WINDOW_END_MS) {
    return "closed";
  }
  return "open";
}

export function computeRemainingQuizSeconds(
  nowMs: number,
  quizStartedAtMs: number | null,
  phase: QuizWindowPhase
): number {
  if (phase === "waiting") {
    return QUIZ_DURATION_SEC;
  }
  if (phase === "closed") {
    return 0;
  }

  const startMs = quizStartedAtMs ?? nowMs;
  const personalEndsAtMs = startMs + QUIZ_DURATION_SEC * 1000;
  // Preview open mode ignores wall-clock 4:00 PM cutoff when testing outside 20 Dec
  const effectiveEndMs =
    nowMs < QUIZ_WINDOW_START_MS || nowMs >= QUIZ_WINDOW_END_MS
      ? personalEndsAtMs
      : Math.min(personalEndsAtMs, QUIZ_WINDOW_END_MS);

  return Math.max(0, Math.ceil((effectiveEndMs - nowMs) / 1000));
}

function getTimerSecret(): string {
  return (
    process.env.RESPONDENT_SESSION_SECRET ||
    process.env.ADMIN_SECRET ||
    "dev-respondent-secret-change-in-prod"
  );
}

export interface QuizTimerCookiePayload {
  pid: string;
  startedAtMs: number;
}

export function signQuizTimerToken(payload: QuizTimerCookiePayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getTimerSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyQuizTimerToken(
  token: string | undefined | null,
  expectedPid: string
): QuizTimerCookiePayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getTimerSecret())
    .update(encoded)
    .digest("base64url");

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as QuizTimerCookiePayload;

    if (
      !parsed ||
      parsed.pid !== expectedPid ||
      typeof parsed.startedAtMs !== "number" ||
      !Number.isFinite(parsed.startedAtMs)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function readQuizStartedAtFromRequest(
  request: NextRequest,
  participantId: string
): number | null {
  const raw = request.cookies.get(QUIZ_TIMER_COOKIE_NAME)?.value;
  const verified = verifyQuizTimerToken(raw, participantId);
  return verified ? verified.startedAtMs : null;
}

export function setQuizTimerCookie(
  res: NextResponse,
  participantId: string,
  startedAtMs: number
): void {
  const token = signQuizTimerToken({ pid: participantId, startedAtMs });
  res.cookies.set({
    name: QUIZ_TIMER_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export interface DeviceCompletedCookiePayload {
  responseId: string;
  profileId: string;
  submittedAtMs: number;
}

export function signDeviceCompletedToken(
  payload: DeviceCompletedCookiePayload
): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getTimerSecret())
    .update(`device:${encoded}`)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyDeviceCompletedToken(
  token: string | undefined | null
): DeviceCompletedCookiePayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getTimerSecret())
    .update(`device:${encoded}`)
    .digest("base64url");

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as DeviceCompletedCookiePayload;
    if (!parsed || typeof parsed.responseId !== "string" || !parsed.responseId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setDeviceCompletedCookie(
  res: NextResponse,
  payload: DeviceCompletedCookiePayload
): void {
  const token = signDeviceCompletedToken(payload);
  res.cookies.set({
    name: DEVICE_COMPLETED_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: THIRTY_DAYS_SECONDS,
  });
}

