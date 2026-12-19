export const CURRENT_APP_VERSION = "1.0";

export interface UpdateLogRelease {
  version: string;
  date: string;
  title: string;
  items: readonly string[];
}

export const UPDATE_LOG_RELEASES: readonly UpdateLogRelease[] = [
  {
    version: "1.0",
    date: "Dec 2026",
    title: "GitaDarshan — Shrimad Bhagavad Gita Quiz Launch",
    items: [
      "Focused single-event quiz portal built for the 20 December 2026 Shrimad Bhagavad Gita Quiz.",
      "One-time participant registration & terms acceptance so every taker enters smoothly without repetitive popups.",
      "Instant accuracy ring, section mastery breakdown, and verse-by-verse Gita citations upon completion.",
      "Shareable scorecard links without leaking the live quiz answer key to other participants.",
      "Admin Atelier console with real-time participant profiles, answer logs, and CSV/JSON exports.",
    ],
  },
];
