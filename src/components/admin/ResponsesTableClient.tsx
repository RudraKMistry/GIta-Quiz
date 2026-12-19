"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SubmissionIntegrityReport } from "@/types/dossier";
import type { DetailedAnswerLogItem } from "@/lib/answer-logs";
import { ApertureReveal } from "@/components/admin/ApertureReveal";
import { DossierDrawer } from "@/components/admin/DossierDrawer";
import {
  Search,
  Download,
  FileJson,
  ChevronLeft,
  ChevronRight,
  Eye,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  X,
  User,
} from "lucide-react";

export interface SerializedResponseRow {
  id: string;
  respondentRef: string | null;
  campaignSlug: string;
  campaignTitle: string;
  attemptNumber: number;
  completionSec: number;
  createdAt: string;
  country: string | null;
  region: string | null;
  userAgent: string | null;
  integrity: SubmissionIntegrityReport | null;
  archetypeTitle: string | null;
  primaryMetricValue: string | number | null;
  answerLogs: DetailedAnswerLogItem[];
  profile: {
    id: string;
    fullName: string;
    email: string;
    status: string;
    tosVersion: string;
    tosAgreedAt: string;
  } | null;
  consent: {
    tcVersion: string;
    tcChecksum: string;
    ipHash: string;
    agreedAt: string;
    userAgent: string;
  } | null;
}

function IntegrityPill({ integrity }: { integrity: SubmissionIntegrityReport | null }) {
  if (!integrity) {
    return (
      <span className="atelier-mono text-[10px] px-2 py-0.5 rounded bg-[#EFF3F6] text-[#475569]">
        UNCHECKED
      </span>
    );
  }
  if (integrity.status === "FLAGGED") {
    return (
      <span className="atelier-badge-alert inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] atelier-mono font-medium">
        <XCircle className="h-3 w-3" />
        FLAGGED
      </span>
    );
  }
  if (integrity.status === "CAUTION") {
    return (
      <span className="atelier-badge-warn inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] atelier-mono font-medium">
        <AlertTriangle className="h-3 w-3" />
        CAUTION
      </span>
    );
  }
  return (
    <span className="atelier-badge-ok inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] atelier-mono font-medium">
      <CheckCircle2 className="h-3 w-3" />
      VERIFIED
    </span>
  );
}

export function ResponsesTableClient({
  responses,
  campaignSlugs,
  page,
  totalPages,
  totalCount,
  allResponsesCount,
  initialSlug = "all",
  initialQuery = "",
}: {
  responses: SerializedResponseRow[];
  campaignSlugs: string[];
  page: number;
  totalPages: number;
  totalCount: number;
  allResponsesCount: number;
  initialSlug?: string;
  initialQuery?: string;
}) {
  const router = useRouter();
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [drawerProfileId, setDrawerProfileId] = useState<string | null>(null);
  const [inspectResponse, setInspectResponse] = useState<SerializedResponseRow | null>(
    null
  );

  useEffect(() => {
    setSelectedSlug(initialSlug);
  }, [initialSlug]);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  const navigateWithParams = (nextPage: number, nextSlug: string, nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextPage > 1) params.set("page", String(nextPage));
    if (nextSlug && nextSlug !== "all") params.set("slug", nextSlug);
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    const qs = params.toString();
    router.push(qs ? `/admin/responses?${qs}` : "/admin/responses");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithParams(1, selectedSlug, searchQuery);
  };

  const buildExportHref = (format: "csv" | "json") => {
    const params = new URLSearchParams();
    params.set("format", format);
    if (selectedSlug && selectedSlug !== "all") params.set("campaignSlug", selectedSlug);
    if (initialQuery.trim()) params.set("q", initialQuery.trim());
    return `/api/export?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <ApertureReveal className="atelier-card p-4 sm:p-5 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <select
            value={selectedSlug}
            onChange={(e) => {
              const nextSlug = e.target.value;
              setSelectedSlug(nextSlug);
              navigateWithParams(1, nextSlug, searchQuery);
            }}
            aria-label="Filter by quiz"
            className="px-3 py-2 rounded border border-[#DCE3EA] bg-[#F7F8FA] text-xs text-[#0F172A] sm:w-56"
          >
            <option value="all">All Quizzes ({allResponsesCount})</option>
            {campaignSlugs.map((slug) => (
              <option key={slug} value={slug}>
                /{slug}
              </option>
            ))}
          </select>

          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 flex-1 max-w-lg"
          >
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, person, quiz title, signals, or answers..."
                aria-label="Search saved answers"
                className="w-full px-3.5 py-2 pl-9 rounded border border-[#DCE3EA] bg-[#F7F8FA] text-[#0F172A] placeholder:text-[#475569] text-xs"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#475569]" />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#0F6E6A] hover:bg-[#0B5552] text-[#FFFFFF] text-xs font-medium transition-colors"
            >
              Search
            </button>
            {(initialQuery || initialSlug !== "all") && (
              <button
                type="button"
                onClick={() => navigateWithParams(1, "all", "")}
                className="px-3 py-2 rounded border border-[#DCE3EA] bg-[#FFFFFF] hover:bg-[#EFF3F6] text-xs text-[#475569]"
              >
                Reset
              </button>
            )}
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="atelier-mono text-xs text-[#475569] mr-2">
            {totalCount} matched
          </span>
          <a
            href={buildExportHref("csv")}
            download
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#0F6E6A] hover:bg-[#0B5552] text-[#FFFFFF] text-xs font-medium"
          >
            <Download className="h-3.5 w-3.5" />
            Export Filtered CSV
          </a>
          <a
            href={buildExportHref("json")}
            download
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[#DCE3EA] bg-[#FFFFFF] hover:bg-[#EFF3F6] text-[#0F172A] text-xs font-medium"
          >
            <FileJson className="h-3.5 w-3.5 text-[#0F6E6A]" />
            JSON
          </a>
        </div>
      </ApertureReveal>

      {/* Responses Table */}
      <ApertureReveal delayMs={60} className="atelier-card overflow-hidden">
        {responses.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#475569] atelier-mono">
            No responses match the current search or quiz filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#475569]">
              <thead className="bg-[#F7F8FA] border-b border-[#DCE3EA] atelier-mono uppercase text-[10px] text-[#475569]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Respondent</th>
                  <th className="px-5 py-3 font-semibold">Quiz &amp; Result</th>
                  <th className="px-5 py-3 font-semibold">Integrity &amp; Pacing</th>
                  <th className="px-5 py-3 font-semibold">Consent &amp; Client</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EA]">
                {responses.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => {
                      if (r.profile?.id) setDrawerProfileId(r.profile.id);
                      else setInspectResponse(r);
                    }}
                    className="hover:bg-[#EFF3F6]/45 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-4">
                      {r.profile ? (
                        <div className="space-y-0.5">
                          <div className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-[#0F6E6A]" />
                            <span>{r.profile.fullName}</span>
                          </div>
                          <div className="atelier-mono text-[11px] text-[#475569]">
                            {r.profile.email}
                          </div>
                          <div className="atelier-mono text-[10px] text-[#475569]">
                            Ref: {r.respondentRef || r.id.substring(0, 10)}
                          </div>
                        </div>
                      ) : (
                        <div className="atelier-mono text-[#0F172A]">
                          {r.respondentRef || r.id.substring(0, 12)}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="font-medium text-[#0F172A]">
                        {r.campaignTitle}{" "}
                        <span className="atelier-mono text-[10px] px-1.5 py-0.5 rounded bg-[#EFF3F6] text-[#0F172A]">
                          #{r.attemptNumber}
                        </span>
                      </div>
                      {r.archetypeTitle && (
                        <div className="text-[11px] text-[#0F6E6A] mt-0.5">
                          {r.archetypeTitle}
                          {r.primaryMetricValue !== null && r.primaryMetricValue !== undefined
                            ? ` (${r.primaryMetricValue})`
                            : ""}
                        </div>
                      )}
                      <div className="atelier-mono text-[10px] text-[#475569] mt-0.5">
                        {new Date(r.createdAt).toLocaleString()}
                      </div>
                    </td>

                    <td className="px-5 py-4 space-y-1">
                      <IntegrityPill integrity={r.integrity} />
                      <div className="atelier-mono text-[11px] text-[#475569]">
                        {r.completionSec}s
                        {r.integrity?.isSpeedRun && " · Speed-run"}
                        {r.integrity?.isStraightLined && " · Straight-lined"}
                        {r.integrity?.clientMismatch && " · Tamper corrected"}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {r.consent ? (
                        <div className="space-y-0.5">
                          <div className="text-[11px] text-[#059669] font-medium">
                            Agreed v{r.consent.tcVersion}
                          </div>
                          <div className="atelier-mono text-[10px] text-[#475569]">
                            {new Date(r.consent.agreedAt).toLocaleString()}
                          </div>
                        </div>
                      ) : (
                        <span className="atelier-mono text-[11px] text-[#D97706]">
                          No ConsentLog
                        </span>
                      )}
                      <div
                        className="atelier-mono text-[10px] text-[#475569] truncate max-w-[200px] mt-0.5"
                        title={r.userAgent || ""}
                      >
                        {[r.country, r.userAgent].filter(Boolean).join(" · ") || "—"}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInspectResponse(r);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#DCE3EA] bg-[#FFFFFF] hover:bg-[#EFF3F6] text-[#0F172A] text-[11px] font-medium"
                        >
                          <Eye className="h-3 w-3 text-[#0F6E6A]" />
                          Answers
                        </button>
                        {r.profile?.id && (
                          <Link
                            href={`/admin/profiles/${r.profile.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#0F172A] hover:bg-[#3A3631] text-[#FFFFFF] text-[11px] font-medium"
                          >
                            <span>Dossier</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ApertureReveal>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#475569]">
          <span className="atelier-mono">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => navigateWithParams(page - 1, selectedSlug, searchQuery)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#DCE3EA] bg-[#FFFFFF] hover:bg-[#EFF3F6] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => navigateWithParams(page + 1, selectedSlug, searchQuery)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#DCE3EA] bg-[#FFFFFF] hover:bg-[#EFF3F6] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Quick Answer Log Modal */}
      {inspectResponse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setInspectResponse(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] bg-[#F7F8FA] border border-[#DCE3EA] rounded shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="atelier-shelf border-b px-5 py-4 flex items-center justify-between">
              <div>
                <span className="atelier-mono text-[10px] uppercase text-[#0F6E6A] font-semibold">
                  Submission Answer Log · Attempt #{inspectResponse.attemptNumber}
                </span>
                <h3 className="atelier-display text-lg font-semibold text-[#0F172A]">
                  {inspectResponse.campaignTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectResponse(null)}
                className="p-1.5 rounded border border-[#DCE3EA] bg-[#FFFFFF] text-[#475569] hover:text-[#0F172A]"
                aria-label="Close answer log"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {inspectResponse.answerLogs.length === 0 ? (
                <p className="text-xs text-[#475569]">No detailed answer log recorded.</p>
              ) : (
                inspectResponse.answerLogs.map((log, i) => (
                  <div
                    key={`${log.questionId}-${i}`}
                    className="atelier-card p-3.5 text-xs space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium text-[#0F172A]">
                        {i + 1}. {log.questionTitle}
                      </span>
                      <span className="atelier-mono text-[11px] px-2 py-0.5 rounded bg-[#EFF3F6] text-[#0F172A] shrink-0">
                        {log.selectedLabel}
                      </span>
                    </div>
                    {log.hiddenSignal && (
                      <p className="text-[11px] text-[#0F6E6A]">
                        Signal: {log.hiddenSignal}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <DossierDrawer
        profileId={drawerProfileId}
        onClose={() => setDrawerProfileId(null)}
      />
    </div>
  );
}
