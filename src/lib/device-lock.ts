const DEVICE_LOCK_KEY = "gita_quiz_device_submitted_v1";

export function markQuizCompletedOnDevice(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEVICE_LOCK_KEY, "1");
  } catch {
    // Ignore storage restriction in private browsing
  }
}

export function isQuizCompletedOnDevice(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DEVICE_LOCK_KEY) === "1";
  } catch {
    return false;
  }
}
