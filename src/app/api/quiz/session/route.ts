import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { getAuthenticatedRespondent } from "@/lib/respondent-auth";
import {
  computeRemainingQuizSeconds,
  getQuizWindowPhase,
  isQuizPreviewAllowed,
  QUIZ_DURATION_SEC,
  QUIZ_WINDOW_END_MS,
  QUIZ_WINDOW_START_MS,
  readQuizStartedAtFromRequest,
  setQuizTimerCookie,
} from "@/lib/quiz-timing";

export const dynamic = "force-dynamic";

function buildSessionPayload(request: NextRequest, pid: string, assignStartIfMissing: boolean) {
  const nowMs = Date.now();
  const isAdmin = isAuthenticatedAdmin(request);
  const allowPreview = isQuizPreviewAllowed(isAdmin);
  const previewParam = request.nextUrl.searchParams.get("preview");
  const phase = getQuizWindowPhase(nowMs, previewParam, allowPreview);

  let startedAtMs = readQuizStartedAtFromRequest(request, pid);
  let shouldSetCookie = false;

  if (phase === "open" && assignStartIfMissing && startedAtMs === null) {
    startedAtMs = nowMs;
    shouldSetCookie = true;
  }

  const remainingSec = computeRemainingQuizSeconds(nowMs, startedAtMs, phase);

  return {
    shouldSetCookie,
    body: {
      serverNowMs: nowMs,
      windowStartMs: QUIZ_WINDOW_START_MS,
      windowEndMs: QUIZ_WINDOW_END_MS,
      durationSec: QUIZ_DURATION_SEC,
      phase,
      quizStartedAtMs: startedAtMs,
      remainingSec,
    },
  };
}

export async function GET(request: NextRequest) {
  const authUser = await getAuthenticatedRespondent(request);
  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { body } = buildSessionPayload(request, authUser.id, false);
  return NextResponse.json(body, { status: 200 });
}

export async function POST(request: NextRequest) {
  const authUser = await getAuthenticatedRespondent(request);
  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { shouldSetCookie, body } = buildSessionPayload(request, authUser.id, true);
  const res = NextResponse.json(body, { status: 200 });
  if (shouldSetCookie && body.quizStartedAtMs !== null) {
    setQuizTimerCookie(res, authUser.id, body.quizStartedAtMs);
  }
  return res;
}
