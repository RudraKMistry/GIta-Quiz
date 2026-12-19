"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Layers, Users, FileSpreadsheet } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  shortLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Overview", icon: BarChart3, exact: true },
  { href: "/admin/campaigns", label: "Quiz", icon: Layers },
  {
    href: "/admin/profiles",
    label: "Participants",
    shortLabel: "People",
    icon: Users,
  },
  { href: "/admin/responses", label: "Submissions", icon: FileSpreadsheet },
];

export function AdminNavLinks() {
  const pathname = usePathname() || "/admin";

  return (
    <nav aria-label="Admin sections" className="flex items-center gap-1 sm:gap-5 overflow-x-auto">
      {NAV_ITEMS.map((item) => {
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`atelier-nav-link inline-flex items-center gap-1.5 py-4 px-1.5 text-xs sm:text-[13px] whitespace-nowrap transition-colors ${
              isActive
                ? "text-[#0F172A] font-semibold"
                : "text-[#475569] hover:text-[#0F172A] font-medium"
            }`}
          >
            <Icon
              className={`h-3.5 w-3.5 shrink-0 ${
                isActive ? "text-[#0F6E6A]" : "text-[#64748B]"
              }`}
            />
            {item.shortLabel ? (
              <>
                <span className="hidden md:inline">{item.label}</span>
                <span className="md:hidden">{item.shortLabel}</span>
              </>
            ) : (
              <span>{item.label}</span>
            )}
            <span
              aria-hidden="true"
              className={`atelier-nav-indicator ${
                isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}
