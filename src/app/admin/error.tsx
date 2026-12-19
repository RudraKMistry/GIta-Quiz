"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#DCE3EA] border-t-4 border-t-[#0F6E6A] rounded-lg p-6 sm:p-8 shadow-sm space-y-5 text-center">
        <div className="mx-auto h-12 w-12 rounded-full bg-[#FEF5E4] border border-[#D97706]/30 flex items-center justify-center text-[#D97706]">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <div className="space-y-1.5">
          <h1 className="font-serif text-xl font-bold text-[#0F172A]">
            Could Not Load Admin Dashboard
          </h1>
          <p className="text-xs text-[#475569] leading-relaxed">
            This usually means <code className="font-mono">DATABASE_URL</code> or{" "}
            <code className="font-mono">ADMIN_SECRET</code> is missing or has wrapping quotes on the server.
          </p>
          {error?.digest && (
            <p className="font-mono text-[11px] text-[#64748B]">
              Digest: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={reset}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#0F6E6A] hover:bg-[#0B5552] text-white text-xs font-semibold transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try Again
          </button>
          <Link
            href="/admin/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-[#CBD5E1] bg-white hover:bg-[#F7F8FA] text-[#0F172A] text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}
