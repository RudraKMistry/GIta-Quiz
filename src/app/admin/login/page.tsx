"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [secret, setSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secret.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Wrong passcode. Please try again.");
      }

      router.push("/admin");
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not sign in. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A] flex flex-col justify-center items-center px-4 py-16">
      <div className="w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F6E6A] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Quiz Home
        </Link>

        <div className="bg-white border border-[#DCE3EA] border-t-4 border-t-[#0F6E6A] rounded-lg shadow-sm p-8 sm:p-9 space-y-6">
          <div className="space-y-3 text-center">
            <div className="mx-auto h-11 w-11 rounded-lg bg-[#0F6E6A] text-white flex items-center justify-center font-mono text-sm font-extrabold tracking-tight">
              GQ
            </div>
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#0F6E6A] font-bold">
              Gita Quiz • Admin
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Admin Sign In
            </h1>
            <p className="text-xs text-[#475569] leading-relaxed max-w-xs mx-auto">
              Enter your administrative passcode to view participant information, marks, and export to Excel.
            </p>
          </div>

          <hr className="border-[#DCE3EA]" />

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="admin-passcode"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#475569] font-semibold"
              >
                Admin Passcode
              </label>
              <div className="relative">
                <input
                  id="admin-passcode"
                  type={showSecret ? "text" : "password"}
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Enter admin passcode..."
                  autoComplete="current-password"
                  required
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] placeholder:text-[#94A3B8] text-sm focus:outline-none focus:border-[#0F6E6A] focus:ring-2 focus:ring-[#0F6E6A]/20 font-mono transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret((prev) => !prev)}
                  aria-label={showSecret ? "Hide passcode" : "Show passcode"}
                  title={showSecret ? "Hide passcode" : "Show passcode"}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-[#64748B] hover:text-[#0F172A] transition-colors"
                >
                  {showSecret ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !secret.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#0F6E6A] hover:bg-[#0B5552] text-white text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying Passcode...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Sign In to Admin
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
