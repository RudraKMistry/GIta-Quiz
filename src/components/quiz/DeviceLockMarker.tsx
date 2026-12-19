"use client";

import { useEffect } from "react";
import { markQuizCompletedOnDevice } from "@/lib/device-lock";

export function DeviceLockMarker({ active }: { active: boolean }) {
  useEffect(() => {
    if (active) {
      markQuizCompletedOnDevice();
    }
  }, [active]);

  return null;
}
