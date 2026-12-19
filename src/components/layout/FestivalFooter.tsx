import React from "react";

export function FestivalFooter() {
  return (
    <footer className="max-w-6xl w-full mx-auto px-3 sm:px-6 pb-6 pt-2">
      <div className="vibe-header rounded-2xl px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-charcoal-700">
        <div className="font-semibold text-charcoal-900">
          Gita Jayanti 2026 ·{" "}
          <span className="text-primary">Ignited Youth Forum (VGEC)</span>
        </div>
        <div className="text-[11px] sm:text-xs text-charcoal-500">
          Vivekananda Kendra, Karnavati Vibhag · &ldquo;Be and Make&rdquo;
        </div>
      </div>
    </footer>
  );
}
