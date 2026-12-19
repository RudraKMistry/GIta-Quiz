import React from "react";
import Link from "next/link";
import { isAuthenticatedAdmin } from "@/lib/auth";
import "@/components/admin/admin-atelier.css";
import { LogOut, ExternalLink, FileSpreadsheet } from "lucide-react";

export const dynamic = "force-dynamic";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuth = isAuthenticatedAdmin();

  if (!isAuth) {
    return (
      <div className="atelier-admin min-h-screen flex flex-col">
        <main className="flex-1 w-full">{children}</main>
      </div>
    );
  }

  return (
    <div className="atelier-admin min-h-screen flex flex-col">
      {/* Clean Single-Bar Admin Header */}
      <header className="bg-white border-b border-[#DCE3EA] sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 shrink-0"
          >
            <span className="h-8 w-8 rounded-lg bg-[#0F6E6A] text-white flex items-center justify-center font-mono text-xs font-extrabold tracking-tight">
              GQ
            </span>
            <div className="leading-tight">
              <span className="font-serif font-bold text-[#0F172A] text-base block">
                Gita Quiz
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#475569] block">
                Admin Results
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href="/api/admin/export-excel"
              download
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0F6E6A] hover:bg-[#0B5552] text-white text-xs font-semibold transition-colors"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Export to Excel</span>
            </a>

            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-[#475569] hover:text-[#0F172A] transition-colors p-2 rounded-md border border-[#DCE3EA] bg-[#F7F8FA]"
              title="Open Public Quiz Home"
              aria-label="Open Public Quiz Home"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <form action="/api/admin/logout" method="POST">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 text-xs text-[#475569] hover:text-[#DC2626] transition-colors px-2.5 py-2 rounded-md border border-[#DCE3EA] bg-white"
                title="Sign out"
                aria-label="Sign out of Admin"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline text-xs font-medium">
                  Sign Out
                </span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
