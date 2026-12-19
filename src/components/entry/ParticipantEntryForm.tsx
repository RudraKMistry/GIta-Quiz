"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { isQuizCompletedOnDevice, markQuizCompletedOnDevice } from "@/lib/device-lock";
import { saveStoredProfile, UserProfile } from "@/lib/profile";

interface ParticipantEntryFormProps {
  deviceAlreadyCompleted?: boolean;
  initialValues?: {
    name?: string;
    number?: string;
    email?: string;
    address?: string;
    college?: string;
    sem?: string;
    branch?: string;
  };
}

interface ApiResponse {
  error?: string;
  code?: string;
  alreadySubmitted?: boolean;
  profile?: UserProfile;
  details?: {
    fieldErrors?: Record<string, string[] | undefined>;
  };
}

export function ParticipantEntryForm({
  deviceAlreadyCompleted = false,
  initialValues,
}: ParticipantEntryFormProps) {
  const router = useRouter();
  const [lockedOnDevice, setLockedOnDevice] = useState(deviceAlreadyCompleted);

  useEffect(() => {
    if (deviceAlreadyCompleted || isQuizCompletedOnDevice()) {
      setLockedOnDevice(true);
    }
  }, [deviceAlreadyCompleted]);

  const [name, setName] = useState(initialValues?.name || "");
  const [number, setNumber] = useState(initialValues?.number || "");
  const [email, setEmail] = useState(initialValues?.email || "");
  const [address, setAddress] = useState(initialValues?.address || "");
  const [college, setCollege] = useState(initialValues?.college || "");
  const [sem, setSem] = useState(initialValues?.sem || "");
  const [branch, setBranch] = useState(initialValues?.branch || "");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = "Please enter your full name.";
    if (number.trim().length < 7) nextErrors.number = "Please enter a valid contact number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (address.trim().length < 3) nextErrors.address = "Please enter your address.";
    if (college.trim().length < 2) nextErrors.college = "Please enter your college name.";
    if (sem.trim().length < 1) nextErrors.sem = "Please enter your semester.";
    if (branch.trim().length < 1) nextErrors.branch = "Please enter your branch.";

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setFormError("Please complete all 7 required participant fields.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const res = await fetch("/api/participant/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          number: number.trim(),
          email: email.trim(),
          address: address.trim(),
          college: college.trim(),
          sem: sem.trim(),
          branch: branch.trim(),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as ApiResponse;

      if (!res.ok) {
        if (
          res.status === 409 &&
          (data.code === "DEVICE_ALREADY_SUBMITTED" || data.code === "ALREADY_SUBMITTED")
        ) {
          markQuizCompletedOnDevice();
          setLockedOnDevice(true);
        }
        if (data.details?.fieldErrors) {
          const mapped: Record<string, string> = {};
          for (const [key, msgs] of Object.entries(data.details.fieldErrors)) {
            if (msgs && msgs[0]) mapped[key] = msgs[0];
          }
          setFieldErrors(mapped);
        }
        throw new Error(data.error || "Could not save your details. Please try again.");
      }

      if (data.profile) {
        saveStoredProfile(data.profile, true);
      }

      if (data.alreadySubmitted) {
        markQuizCompletedOnDevice();
        router.push("/thank-you");
        return;
      }

      router.push("/quiz");
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Network error. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  const inputCls = (hasErr: boolean) =>
    `w-full px-3.5 py-2.5 rounded-xl border bg-white text-base sm:text-sm text-charcoal-900 placeholder:text-charcoal-300 focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-primary transition-colors ${
      hasErr ? "border-red-600" : "border-border"
    }`;

  if (lockedOnDevice) {
    return (
      <div className="vibe-card rounded-2xl sm:rounded-3xl overflow-hidden border-t-4 border-t-success p-6 sm:p-8 text-center space-y-4">
        <div className="mx-auto h-12 w-12 rounded-full bg-success-soft text-success flex items-center justify-center">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <span className="inline-block px-3 py-0.5 rounded-full bg-success-soft text-success text-[11px] font-bold uppercase tracking-wider">
            Submitted From This Device
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
            Quiz Already Completed
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-700 max-w-md mx-auto leading-relaxed">
            Your submission from this device has already been recorded. Only one attempt per participant and device is permitted.
          </p>
        </div>
        <div className="pt-1">
          <Link href="/thank-you" className="btn-uthsav px-7 py-3 text-sm font-extrabold">
            <span>View My Thank You Page</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="vibe-card rounded-2xl sm:rounded-3xl overflow-hidden border-t-4 border-t-primary"
    >
      <div className="px-4 sm:px-7 py-3.5 sm:py-4 border-b border-border bg-terracotta-soft flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-primary">
            Participant Entry
          </span>
          <h2 className="font-serif text-lg sm:text-xl font-bold text-charcoal-900">
            Begin Your Gita Journey
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 sm:px-3 py-1 rounded-full bg-primary-soft border border-primary/25 text-[11px] sm:text-xs font-bold text-primary">
            Single Attempt
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-7 space-y-4 sm:space-y-5">
        {formError && (
          <div
            role="alert"
            className="p-3.5 rounded-md bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs sm:text-sm text-red-700 font-medium"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 space-y-1.5">
            <label htmlFor="entry-name" className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700">
              Full Name <span className="text-terracotta">*</span>
            </label>
            <input
              id="entry-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError("name");
              }}
              placeholder="e.g., Aarav Sharma"
              className={inputCls(Boolean(fieldErrors.name))}
            />
            {fieldErrors.name && <p className="text-xs text-red-600">{fieldErrors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="entry-number" className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700">
              Number <span className="text-terracotta">*</span>
            </label>
            <input
              id="entry-number"
              type="tel"
              required
              value={number}
              onChange={(e) => {
                setNumber(e.target.value);
                clearFieldError("number");
              }}
              placeholder="e.g., 9876543210"
              className={inputCls(Boolean(fieldErrors.number))}
            />
            {fieldErrors.number && <p className="text-xs text-red-600">{fieldErrors.number}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="entry-email" className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700">
              Email <span className="text-terracotta">*</span>
            </label>
            <input
              id="entry-email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              placeholder="you@college.edu"
              className={inputCls(Boolean(fieldErrors.email))}
            />
            {fieldErrors.email && <p className="text-xs text-red-600">{fieldErrors.email}</p>}
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <label htmlFor="entry-address" className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700">
              Address <span className="text-terracotta">*</span>
            </label>
            <input
              id="entry-address"
              type="text"
              required
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                clearFieldError("address");
              }}
              placeholder="City, area, or hostel address"
              className={inputCls(Boolean(fieldErrors.address))}
            />
            {fieldErrors.address && <p className="text-xs text-red-600">{fieldErrors.address}</p>}
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <label htmlFor="entry-college" className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700">
              College <span className="text-terracotta">*</span>
            </label>
            <input
              id="entry-college"
              type="text"
              required
              value={college}
              onChange={(e) => {
                setCollege(e.target.value);
                clearFieldError("college");
              }}
              placeholder="College or university name"
              className={inputCls(Boolean(fieldErrors.college))}
            />
            {fieldErrors.college && <p className="text-xs text-red-600">{fieldErrors.college}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="entry-sem" className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700">
              Sem <span className="text-terracotta">*</span>
            </label>
            <input
              id="entry-sem"
              type="text"
              required
              value={sem}
              onChange={(e) => {
                setSem(e.target.value);
                clearFieldError("sem");
              }}
              placeholder="e.g., 5th Sem"
              className={inputCls(Boolean(fieldErrors.sem))}
            />
            {fieldErrors.sem && <p className="text-xs text-red-600">{fieldErrors.sem}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="entry-branch" className="block text-xs font-semibold uppercase tracking-wide text-charcoal-700">
              Branch <span className="text-terracotta">*</span>
            </label>
            <input
              id="entry-branch"
              type="text"
              required
              value={branch}
              onChange={(e) => {
                setBranch(e.target.value);
                clearFieldError("branch");
              }}
              placeholder="e.g., Computer Engineering"
              className={inputCls(Boolean(fieldErrors.branch))}
            />
            {fieldErrors.branch && <p className="text-xs text-red-600">{fieldErrors.branch}</p>}
          </div>
        </div>
      </div>

      <div className="px-5 sm:px-7 py-4 bg-terracotta-soft border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs text-charcoal-500">
          20 Dec 2026 · 10:00 AM – 4:00 PM IST
        </span>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-uthsav w-full sm:w-auto px-7 py-3 text-sm font-extrabold disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving Details...</span>
            </>
          ) : (
            <>
              <span>❖ Continue to Quiz</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
