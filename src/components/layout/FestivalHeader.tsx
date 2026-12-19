import React from "react";
import Link from "next/link";
import iyfLogo from "@/assets/iyf-logo.png";
import vkLogo from "@/assets/vk-logo.png";

interface FestivalHeaderProps {
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

export function FestivalHeader({
  subtitle = "Gita Jayanti Online Quiz",
  rightSlot,
}: FestivalHeaderProps) {
  return (
    <header className="max-w-6xl w-full mx-auto px-3 sm:px-6 pt-3 sm:pt-5 pb-2 sm:pb-3">
      <div className="vibe-header rounded-2xl px-3 sm:px-7 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
        {/* Top-Left Official Club Logo: Ignited Youth Forum */}
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0 group shrink-0">
          <img
            src={iyfLogo.src}
            alt="Ignited Youth Forum VGEC Logo"
            className="h-11 w-11 sm:h-16 sm:w-16 rounded-full object-contain bg-white border-2 border-[#E2A134] shrink-0 shadow-sm transition-transform group-hover:scale-[1.03]"
          />
          <div className="hidden md:block leading-tight min-w-0">
            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-primary">
              Ignited Youth Forum
            </span>
            <span className="block text-xs font-semibold text-charcoal-500">
              VGEC · Be and Make
            </span>
          </div>
        </Link>

        {/* Center Ceremonial Title */}
        <div className="text-center px-1 min-w-0 flex-1">
          <span className="hidden sm:block text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
            Ignited Youth Forum Presents
          </span>
          <span className="block text-lg sm:text-3xl font-serif font-extrabold text-charcoal-900 leading-tight whitespace-nowrap">
            गीता जयंती - 2026
          </span>
          <span className="block text-[10px] sm:text-xs font-semibold text-charcoal-500 leading-tight mt-0.5">
            {subtitle}
          </span>
        </div>

        {/* Top-Right Official Logo: Vivekananda Kendra (+ optional control) */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0">
          {rightSlot && <div className="hidden lg:block">{rightSlot}</div>}
          <div className="hidden md:block text-right leading-tight min-w-0">
            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-primary">
              Vivekananda Kendra
            </span>
            <span className="block text-xs font-semibold text-charcoal-500">
              Karnavati Vibhag
            </span>
          </div>
          <div className="h-11 w-11 sm:h-16 sm:w-16 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-[#E2A134] bg-[#FDECC8] shrink-0 shadow-sm p-0.5">
            <img
              src={vkLogo.src}
              alt="Vivekananda Kendra Logo"
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
