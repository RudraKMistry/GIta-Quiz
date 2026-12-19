"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import type {
  PersonDossierPayload,
  ProfileStatusType,
  DossierResponseRecord,
} from "@/types/dossier";
import { ApertureReveal } from "@/components/admin/ApertureReveal";
import { DossierPsychometricChart, StepPacingBars } from "@/components/admin/DossierCharts";
import {
  User,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Brain,
  Fingerprint,
  Clock,
  CheckCircle2,
  XCircle,
  Tag,
  Plus,
  X,
  Save,
  Loader2,
  ChevronDown,
  ChevronUp,
  Globe,
  Monitor,
  FileText,
  Layers,
} from "lucide-react";

export type DossierSectionKey =
  | "summary"
  | "psyche"
  | "signals"
  | "forensics"
  | "pacing"
  | "all";

interface DossierViewContentProps {
  dossier: PersonDossierPayload;
  activeSection: DossierSectionKey;
  onSectionChange: (section: DossierSectionKey) => void;
  onDossierUpdated?: (updated: PersonDossierPayload) => void;
  compact?: boolean;
}

const SECTIONS: { key: DossierSectionKey; num: string; label: string }[] = [
  { key: "summary", num: "01", label: "Summary" },
  { key: "psyche", num: "02", label: "Psyche & Charts" },
  { key: "signals", num: "03", label: "48 Signals" },
  { key: "forensics", num: "04", label: "Forensics & Security" },
  { key: "pacing", num: "05", label: "Pacing & CRM" },
];

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }: { status: ProfileStatusType }) {
  if (status === "SUSPENDED") {
    return (
      <span className="atelier-badge-alert inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium atelier-mono">
        <XCircle className="h-3 w-3" />
        SUSPENDED
      </span>
    );
  }
  if (status === "FLAGGED") {
    return (
      <span className="atelier-badge-warn inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium atelier-mono">
        <AlertTriangle className="h-3 w-3" />
        FLAGGED
      </span>
    );
  }
  return (
    <span className="atelier-badge-ok inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium atelier-mono">
      <CheckCircle2 className="h-3 w-3" />
      ACTIVE
    </span>
  );
}

function IntegrityBadge({
  status,
}: {
  status: "VERIFIED" | "CAUTION" | "FLAGGED" | null;
}) {
  if (!status) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] atelier-mono bg-[#EFF3F6] text-[#475569]">
        PENDING
      </span>
    );
  }
  if (status === "FLAGGED") {
    return (
      <span className="atelier-badge-alert inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium atelier-mono">
        FLAGGED
      </span>
    );
  }
  if (status === "CAUTION") {
    return (
      <span className="atelier-badge-warn inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium atelier-mono">
        CAUTION
      </span>
    );
  }
  return (
    <span className="atelier-badge-ok inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium atelier-mono">
      VERIFIED
    </span>
  );
}

export function DossierViewContent({
  dossier,
  activeSection,
  onSectionChange,
  onDossierUpdated,
  compact = false,
}: DossierViewContentProps) {
  const { profile, forensics, responses, synthesis, auditLogs } = dossier;

  // Psyche tab: selected response ID
  const [selectedResponseId, setSelectedResponseId] = useState<string>(
    responses[0]?.id || ""
  );
  // Signals tab: theme filter ("all" or SignalThemeKey)
  const [selectedTheme, setSelectedTheme] = useState<string>("all");
  // Pacing tab: expanded Q&A log response IDs
  const [expandedLogIds, setExpandedLogIds] = useState<Record<string, boolean>>({});

  // CRM form state
  const [crmStatus, setCrmStatus] = useState<ProfileStatusType>(profile.status);
  const [crmVerified, setCrmVerified] = useState<boolean>(profile.isVerified);
  const [crmTags, setCrmTags] = useState<string[]>(profile.adminTags || []);
  const [newTagInput, setNewTagInput] = useState("");
  const [crmNotes, setCrmNotes] = useState<string>(profile.adminNotes || "");
  const [crmSaving, setCrmSaving] = useState(false);
  const [crmFeedback, setCrmFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    setSelectedResponseId(responses[0]?.id || "");
  }, [profile.id, responses]);

  useEffect(() => {
    setCrmStatus(profile.status);
    setCrmVerified(profile.isVerified);
    setCrmTags(profile.adminTags || []);
    setCrmNotes(profile.adminNotes || "");
    setCrmFeedback(null);
  }, [profile.id, profile.status, profile.isVerified, profile.adminTags, profile.adminNotes]);

  const handleAddTag = () => {
    const trimmed = newTagInput.trim();
    if (!trimmed) return;
    if (!crmTags.includes(trimmed)) {
      setCrmTags((prev) => [...prev, trimmed]);
    }
    setNewTagInput("");
  };

  const handleRemoveTag = (tag: string) => {
    setCrmTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleSaveCrm = async (e: React.FormEvent) => {
    e.preventDefault();
    setCrmSaving(true);
    setCrmFeedback(null);
    try {
      const res = await fetch(`/api/admin/profiles/${profile.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: crmStatus,
          isVerified: crmVerified,
          adminTags: crmTags,
          adminNotes: crmNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCrmFeedback({
          type: "err",
          text: data.error || "Failed to save CRM updates.",
        });
      } else {
        setCrmFeedback({ type: "ok", text: "CRM moderation ledger saved." });
        if (data.dossier && onDossierUpdated) {
          onDossierUpdated(data.dossier);
        } else {
          // Refetch full dossier if PATCH returned partial response
          const refreshRes = await fetch(`/api/admin/profiles/${profile.id}`);
          if (refreshRes.ok) {
            const refreshed = await refreshRes.json();
            if (onDossierUpdated) onDossierUpdated(refreshed);
          }
        }
      }
    } catch {
      setCrmFeedback({ type: "err", text: "Network error while saving CRM changes." });
    } finally {
      setCrmSaving(false);
    }
  };

  const toggleLogExpand = (id: string) => {
    setExpandedLogIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedQuizzesCount = synthesis.completionMatrix.filter((c) => c.completed).length;
  const showAll = activeSection === "all";
  const selectedResponse: DossierResponseRecord | undefined =
    responses.find((r) => r.id === selectedResponseId) || responses[0];

  const filteredThemes =
    selectedTheme === "all"
      ? synthesis.signalThemes
      : synthesis.signalThemes.filter((t) => t.key === selectedTheme);

  return (
    <div className="space-y-8">
      {/* Uncluttered 5-Section Switcher + 1-Click "All Info (Full Dossier)" Mode */}
      <div className="atelier-no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE3EA] pb-4">
        <div
          role="tablist"
          aria-label="Dossier Sections"
          className="flex flex-wrap items-center gap-1.5"
        >
          {SECTIONS.map((sec) => {
            const isActive = activeSection === sec.key;
            return (
              <button
                key={sec.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSectionChange(sec.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors border ${
                  isActive
                    ? "bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]"
                    : "bg-[#FFFFFF] text-[#475569] border-[#DCE3EA] hover:text-[#0F172A] hover:bg-[#EFF3F6]/60"
                }`}
              >
                <span
                  className={`atelier-mono text-[10px] ${
                    isActive ? "text-[#EFF3F6]" : "text-[#0F6E6A]"
                  }`}
                >
                  {sec.num}
                </span>
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onSectionChange(showAll ? "summary" : "all")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-medium transition-colors border ${
            showAll
              ? "bg-[#0F6E6A] text-[#FFFFFF] border-[#0F6E6A]"
              : "bg-[#F7F8FA] text-[#0F6E6A] border-[#0F6E6A]/40 hover:bg-[#0F6E6A] hover:text-[#FFFFFF]"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>{showAll ? "Viewing All Info" : "All Info (Full Dossier)"}</span>
        </button>
      </div>

      {/* =====================================================================
          01 SUMMARY
         ===================================================================== */}
      {(activeSection === "summary" || showAll) && (
        <ApertureReveal className="space-y-6">
          {showAll && (
            <div className="border-b border-[#DCE3EA] pb-2">
              <span className="atelier-mono text-[11px] uppercase tracking-[0.14em] text-[#0F6E6A] font-semibold">
                Chapter 01 — Summary &amp; Narrative Brief
              </span>
            </div>
          )}

          {/* Key Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="atelier-card p-4 space-y-1">
              <span className="atelier-mono text-[10px] uppercase tracking-[0.12em] text-[#475569] block">
                Quizzes Completed
              </span>
              <span className="atelier-display text-2xl font-semibold text-[#0F172A]">
                {completedQuizzesCount} / {synthesis.completionMatrix.length || 5}
              </span>
              <span className="block text-[11px] text-[#475569] atelier-mono">
                {responses.length} total submissions
              </span>
            </div>

            <div className="atelier-card p-4 space-y-1">
              <span className="atelier-mono text-[10px] uppercase tracking-[0.12em] text-[#475569] block">
                Integrity Status
              </span>
              <div className="pt-1">
                <IntegrityBadge status={synthesis.integritySummary.status} />
              </div>
              <span className="block text-[11px] text-[#475569] atelier-mono">
                {synthesis.integritySummary.totalSignalsCaptured} signals captured
              </span>
            </div>

            <div className="atelier-card p-4 space-y-1">
              <span className="atelier-mono text-[10px] uppercase tracking-[0.12em] text-[#475569] block">
                Account Moderation
              </span>
              <div className="pt-1 flex flex-wrap items-center gap-1.5">
                <StatusBadge status={profile.status} />
                {profile.isVerified && (
                  <span className="atelier-badge-ok inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] atelier-mono">
                    VERIFIED
                  </span>
                )}
              </div>
              <span className="block text-[11px] text-[#475569] atelier-mono">
                {forensics.loginCount} logins recorded
              </span>
            </div>

            <div className="atelier-card p-4 space-y-1">
              <span className="atelier-mono text-[10px] uppercase tracking-[0.12em] text-[#475569] block">
                College &amp; Branch
              </span>
              <span className="atelier-display text-lg font-semibold text-[#0F172A] block">
                {profile.college || "—"}
              </span>
              <span className="block text-[11px] text-[#475569] atelier-mono">
                {[profile.semester, profile.branch].filter(Boolean).join(" · ") || "—"}
              </span>
            </div>
          </div>

          {/* Identity Card */}
          <div className="atelier-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DCE3EA] pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[#EFF3F6] border border-[#DCE3EA] flex items-center justify-center text-[#0F6E6A] shrink-0">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="atelier-display text-lg font-semibold text-[#0F172A]">
                    {profile.fullName}
                  </h3>
                  <p className="text-xs text-[#475569] atelier-mono">
                    {profile.email}
                    {profile.phoneNumber ? ` · ${profile.phoneNumber}` : ""}
                  </p>
                  {profile.address && (
                    <p className="text-xs text-[#475569] mt-0.5">{profile.address}</p>
                  )}
                </div>
              </div>
              <div className="text-xs text-[#475569] atelier-mono space-y-0.5 sm:text-right">
                <div>ID: {profile.id}</div>
                <div>Joined: {formatDateTime(profile.createdAt)}</div>
              </div>
            </div>

            {profile.notes && (
              <div className="rounded border border-[#DCE3EA] bg-[#F7F8FA] p-3.5 text-xs text-[#0F172A]">
                <span className="atelier-mono text-[10px] uppercase tracking-wider text-[#475569] block mb-1">
                  Respondent Self-Note
                </span>
                {profile.notes}
              </div>
            )}

            {profile.adminTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="atelier-mono text-[10px] uppercase tracking-wider text-[#475569] mr-1">
                  Tags:
                </span>
                {profile.adminTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EFF3F6] border border-[#DCE3EA] text-[11px] text-[#0F172A] atelier-mono"
                  >
                    <Tag className="h-2.5 w-2.5 text-[#0F6E6A]" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* "Who This Person Is" Synthesized Executive Brief */}
          <div className="atelier-card p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#DCE3EA] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#0F6E6A]" />
                <h3 className="atelier-display text-lg font-semibold text-[#0F172A]">
                  Who This Person Is
                </h3>
              </div>
              <span className="atelier-mono text-[10px] uppercase tracking-[0.12em] text-[#475569]">
                Deterministic Synthesis
              </span>
            </div>
            <div className="space-y-3.5">
              {synthesis.executiveBrief.map((para, idx) => (
                <p
                  key={idx}
                  className="atelier-prose text-sm text-[#0F172A] leading-relaxed"
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          {/* 5-Quiz Completion Matrix */}
          <div className="atelier-card p-5 sm:p-6 space-y-4">
            <h3 className="atelier-mono text-[11px] uppercase tracking-[0.12em] text-[#475569] font-semibold">
              5-Quiz Completion Matrix
            </h3>
            <div
              className={`grid grid-cols-1 ${
                compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-5"
              } gap-3`}
            >
              {synthesis.completionMatrix.map((cell) => (
                <div
                  key={cell.campaignSlug}
                  className={`p-3.5 rounded border space-y-2 ${
                    cell.completed
                      ? "bg-[#FFFFFF] border-[#DCE3EA]"
                      : "bg-[#F7F8FA]/60 border-[#DCE3EA]/70 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A] truncate">
                      {cell.campaignTitle}
                    </span>
                    {cell.completed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-[#DCE3EA] shrink-0" />
                    )}
                  </div>
                  {cell.completed ? (
                    <>
                      <div className="text-xs font-medium text-[#0F6E6A] line-clamp-2">
                        {cell.latestArchetype || "Completed"}
                      </div>
                      <div className="flex items-center justify-between text-[11px] atelier-mono text-[#475569] pt-1 border-t border-[#DCE3EA]/60">
                        <span>{cell.attemptCount}x</span>
                        <span>
                          {cell.latestMetricValue !== null &&
                          cell.latestMetricValue !== undefined
                            ? cell.latestMetricValue
                            : "—"}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="text-[11px] text-[#475569] italic">Not taken yet</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </ApertureReveal>
      )}

      {/* =====================================================================
          02 PSYCHE & CHARTS
         ===================================================================== */}
      {(activeSection === "psyche" || showAll) && (
        <ApertureReveal className="space-y-6">
          {showAll && (
            <div className="border-b border-[#DCE3EA] pb-2 pt-4">
              <span className="atelier-mono text-[11px] uppercase tracking-[0.14em] text-[#0F6E6A] font-semibold">
                Chapter 02 — Psyche &amp; Psychometric Charts
              </span>
            </div>
          )}

          {responses.length === 0 ? (
            <div className="atelier-card p-8 text-center text-xs text-[#475569]">
              This respondent has not submitted any quizzes yet.
            </div>
          ) : showAll ? (
            <div className="space-y-8">
              {responses.map((resp) => (
                <div key={resp.id} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#DCE3EA] pb-2">
                    <h4 className="atelier-display text-base font-semibold text-[#0F172A]">
                      {resp.campaignTitle} (Attempt #{resp.attemptNumber})
                    </h4>
                    <span className="atelier-mono text-[11px] text-[#475569]">
                      {formatDateTime(resp.createdAt)}
                    </span>
                  </div>
                  <DossierPsychometricChart
                    testType={resp.testType}
                    psychometrics={resp.psychometrics}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {responses.map((resp) => {
                  const isSelected = resp.id === selectedResponse?.id;
                  return (
                    <button
                      key={resp.id}
                      type="button"
                      onClick={() => setSelectedResponseId(resp.id)}
                      className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                        isSelected
                          ? "bg-[#0F6E6A] text-[#FFFFFF] border-[#0F6E6A]"
                          : "bg-[#FFFFFF] text-[#475569] border-[#DCE3EA] hover:text-[#0F172A]"
                      }`}
                    >
                      {resp.campaignTitle}
                      {resp.attemptNumber > 1 ? ` (#${resp.attemptNumber})` : ""}
                    </button>
                  );
                })}
              </div>

              {selectedResponse && (
                <DossierPsychometricChart
                  testType={selectedResponse.testType}
                  psychometrics={selectedResponse.psychometrics}
                />
              )}
            </div>
          )}
        </ApertureReveal>
      )}

      {/* =====================================================================
          03 48 SIGNALS & CROSS-QUIZ TENSIONS
         ===================================================================== */}
      {(activeSection === "signals" || showAll) && (
        <ApertureReveal className="space-y-6">
          {showAll && (
            <div className="border-b border-[#DCE3EA] pb-2 pt-4">
              <span className="atelier-mono text-[11px] uppercase tracking-[0.14em] text-[#0F6E6A] font-semibold">
                Chapter 03 — 48 Behavioral Signals &amp; Cross-Quiz Tensions
              </span>
            </div>
          )}

          {/* Cross-Quiz Tensions */}
          <div className="atelier-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-[#0F6E6A]" />
                <h3 className="atelier-display text-base font-semibold text-[#0F172A]">
                  Cross-Quiz Tensions &amp; Convergences
                </h3>
              </div>
              <span className="atelier-mono text-[11px] text-[#475569]">
                {synthesis.crossQuizTensions.length} detected
              </span>
            </div>

            {synthesis.crossQuizTensions.length === 0 ? (
              <p className="text-xs text-[#475569] italic">
                No notable cross-quiz paradoxes or multi-test convergences detected yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {synthesis.crossQuizTensions.map((tension) => (
                  <div
                    key={tension.id}
                    className="p-4 rounded border border-[#DCE3EA] bg-[#F7F8FA]/70 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {tension.title}
                      </span>
                      <span
                        className={`atelier-mono text-[10px] uppercase px-2 py-0.5 rounded ${
                          tension.kind === "paradox"
                            ? "atelier-badge-warn"
                            : "atelier-badge-ok"
                        }`}
                      >
                        {tension.kind}
                      </span>
                    </div>
                    <p className="text-xs text-[#0F172A] leading-relaxed">
                      {tension.summary}
                    </p>
                    {tension.evidence.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {tension.evidence.map((ev, i) => (
                          <span
                            key={i}
                            className="atelier-mono text-[10px] px-1.5 py-0.5 rounded bg-[#EFF3F6] text-[#475569]"
                          >
                            {ev}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6-Theme Filter Pills */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 atelier-no-print">
              <button
                type="button"
                onClick={() => setSelectedTheme("all")}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  selectedTheme === "all"
                    ? "bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]"
                    : "bg-[#FFFFFF] text-[#475569] border-[#DCE3EA] hover:text-[#0F172A]"
                }`}
              >
                All Themes ({synthesis.integritySummary.totalSignalsCaptured})
              </button>
              {synthesis.signalThemes.map((cluster) => (
                <button
                  key={cluster.key}
                  type="button"
                  onClick={() => setSelectedTheme(cluster.key)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    selectedTheme === cluster.key
                      ? "bg-[#0F6E6A] text-[#FFFFFF] border-[#0F6E6A]"
                      : "bg-[#FFFFFF] text-[#475569] border-[#DCE3EA] hover:text-[#0F172A]"
                  }`}
                >
                  {cluster.title} ({cluster.items.length})
                </button>
              ))}
            </div>

            <div className="space-y-5">
              {filteredThemes.map((cluster) => (
                <div key={cluster.key} className="atelier-card p-5 sm:p-6 space-y-3">
                  <div className="border-b border-[#DCE3EA] pb-2.5 flex items-center justify-between gap-2">
                    <div>
                      <h4 className="atelier-display text-base font-semibold text-[#0F172A]">
                        {cluster.title}
                      </h4>
                      <p className="text-xs text-[#475569]">{cluster.description}</p>
                    </div>
                    <span className="atelier-mono text-xs text-[#0F6E6A] font-semibold">
                      {cluster.items.length} signals
                    </span>
                  </div>

                  {cluster.items.length === 0 ? (
                    <p className="text-xs text-[#475569] italic">
                      No signals captured in this theme yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#DCE3EA]">
                      {cluster.items.map((item, idx) => (
                        <div
                          key={`${item.questionId}-${idx}`}
                          className="py-3 first:pt-1 last:pb-1 space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[#0F172A]">
                              {item.questionTitle}
                            </span>
                            <span className="atelier-mono text-[10px] px-2 py-0.5 rounded bg-[#EFF3F6] text-[#475569]">
                              {item.campaignTitle} · {item.selectedLabel}
                            </span>
                          </div>
                          <p className="text-xs text-[#0F6E6A] leading-relaxed">
                            {item.signal}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </ApertureReveal>
      )}

      {/* =====================================================================
          04 FORENSICS & SECURITY
         ===================================================================== */}
      {(activeSection === "forensics" || showAll) && (
        <ApertureReveal className="space-y-6">
          {showAll && (
            <div className="border-b border-[#DCE3EA] pb-2 pt-4">
              <span className="atelier-mono text-[11px] uppercase tracking-[0.14em] text-[#0F6E6A] font-semibold">
                Chapter 04 — Forensics, Network &amp; Cryptographic Consent
              </span>
            </div>
          )}

          {/* Duplicate-IP Cluster Alert */}
          {forensics.siblingAccounts.length > 0 && (
            <div className="atelier-card border-[#D97706]/50 bg-[#D97706]/5 p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#D97706]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <h4 className="text-sm font-semibold">
                  Duplicate-IP Multi-Account Cluster Detected (
                  {forensics.siblingAccounts.length})
                </h4>
              </div>
              <p className="text-xs text-[#475569]">
                The following respondent profiles share the same hashed IP address (
                <span className="atelier-mono">{forensics.lastLoginIpHash || forensics.tosIpHash}</span>
                ).
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#DCE3EA] atelier-mono text-[10px] uppercase text-[#475569]">
                    <tr>
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Email</th>
                      <th className="py-2 pr-3">Match</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Last Login</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE3EA]">
                    {forensics.siblingAccounts.map((sib) => (
                      <tr key={sib.id}>
                        <td className="py-2 pr-3 font-medium">
                          <Link
                            href={`/admin/profiles/${sib.id}`}
                            className="text-[#0F6E6A] hover:underline"
                          >
                            {sib.fullName}
                          </Link>
                        </td>
                        <td className="py-2 pr-3 atelier-mono text-[#475569]">
                          {sib.email}
                        </td>
                        <td className="py-2 pr-3 atelier-mono text-[11px]">
                          {sib.matchReason}
                        </td>
                        <td className="py-2 pr-3">
                          <StatusBadge status={sib.status} />
                        </td>
                        <td className="py-2 atelier-mono text-[11px] text-[#475569]">
                          {formatDateTime(sib.lastLoginAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Auth & Network/Device */}
            <div className="atelier-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#DCE3EA] pb-2.5">
                <Monitor className="h-4 w-4 text-[#0F6E6A]" />
                <h4 className="atelier-display text-base font-semibold text-[#0F172A]">
                  Session, Network &amp; Device
                </h4>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-xs">
                <div>
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Last Login
                  </dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">
                    {formatDateTime(forensics.lastLoginAt)}
                  </dd>
                </div>
                <div>
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Total Logins
                  </dt>
                  <dd className="atelier-mono font-medium text-[#0F172A] mt-0.5">
                    {forensics.loginCount}
                  </dd>
                </div>
                <div>
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Recovery Code
                  </dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">
                    {forensics.recoveryCodeConfigured ? "Configured" : "Not set"}
                    {forensics.lastRecoveredAt &&
                      ` (Recovered ${formatDateTime(forensics.lastRecoveredAt)})`}
                  </dd>
                </div>
                <div>
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Edge Geo
                  </dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5 flex items-center gap-1">
                    <Globe className="h-3 w-3 text-[#0F6E6A]" />
                    {[forensics.lastRegion, forensics.lastCountry].filter(Boolean).join(", ") ||
                      "Unavailable"}
                  </dd>
                </div>
                <div>
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Parsed Device
                  </dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">
                    {forensics.parsedDevice.deviceType} · {forensics.parsedDevice.browser}{" "}
                    {forensics.parsedDevice.browserVersion || ""} / {forensics.parsedDevice.os}
                  </dd>
                </div>
                <div>
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Accept-Language
                  </dt>
                  <dd className="atelier-mono text-[11px] text-[#0F172A] mt-0.5 truncate">
                    {forensics.lastAcceptLanguage || "—"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Last Login IP Hash
                  </dt>
                  <dd className="atelier-mono text-[11px] text-[#475569] break-all mt-0.5">
                    {forensics.lastLoginIpHash || "—"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Raw User-Agent
                  </dt>
                  <dd className="atelier-mono text-[11px] text-[#475569] break-all mt-0.5">
                    {forensics.lastUserAgent || "—"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* TOS SHA-256 Stamp */}
            <div className="atelier-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#DCE3EA] pb-2.5">
                <Fingerprint className="h-4 w-4 text-[#0F6E6A]" />
                <h4 className="atelier-display text-base font-semibold text-[#0F172A]">
                  TOS Cryptographic Proof
                </h4>
              </div>
              <dl className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Agreement Status
                  </dt>
                  <dd>
                    {forensics.tosAccepted ? (
                      <span className="atelier-badge-ok px-2 py-0.5 rounded text-[11px] atelier-mono">
                        SIGNED · v{forensics.tosVersion}
                      </span>
                    ) : (
                      <span className="atelier-badge-alert px-2 py-0.5 rounded text-[11px] atelier-mono">
                        UNVERIFIED
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Upfront Agreement Timestamp
                  </dt>
                  <dd className="font-medium text-[#0F172A] mt-0.5">
                    {formatDateTime(forensics.tosAgreedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    SHA-256 Terms Checksum
                  </dt>
                  <dd className="atelier-mono text-[11px] text-[#0F172A] bg-[#F7F8FA] p-2 rounded border border-[#DCE3EA] break-all mt-1">
                    {forensics.tosChecksum}
                  </dd>
                </div>
                <div>
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Registration IP Hash
                  </dt>
                  <dd className="atelier-mono text-[11px] text-[#475569] break-all mt-0.5">
                    {forensics.tosIpHash}
                  </dd>
                </div>
                <div>
                  <dt className="atelier-mono text-[10px] uppercase text-[#475569]">
                    Registration User-Agent
                  </dt>
                  <dd className="atelier-mono text-[11px] text-[#475569] break-all mt-0.5">
                    {forensics.tosUserAgent}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </ApertureReveal>
      )}

      {/* =====================================================================
          05 PACING & CRM
         ===================================================================== */}
      {(activeSection === "pacing" || showAll) && (
        <ApertureReveal className="space-y-6">
          {showAll && (
            <div className="border-b border-[#DCE3EA] pb-2 pt-4">
              <span className="atelier-mono text-[11px] uppercase tracking-[0.14em] text-[#0F6E6A] font-semibold">
                Chapter 05 — Pacing Trace, Q&amp;A Logs &amp; Admin CRM
              </span>
            </div>
          )}

          {/* Admin CRM Controls */}
          <form onSubmit={handleSaveCrm} className="atelier-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE3EA] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0F6E6A]" />
                <h4 className="atelier-display text-base font-semibold text-[#0F172A]">
                  Admin CRM &amp; Moderation Ledger
                </h4>
              </div>
              <span className="atelier-mono text-[10px] uppercase tracking-wider text-[#475569]">
                Private · Never exposed to respondent
              </span>
            </div>

            {crmFeedback && (
              <div
                className={`p-3 rounded text-xs font-medium ${
                  crmFeedback.type === "ok"
                    ? "atelier-badge-ok"
                    : "atelier-badge-alert"
                }`}
              >
                {crmFeedback.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label
                  htmlFor={`crm-status-${profile.id}`}
                  className="block atelier-mono text-[10px] uppercase tracking-wider text-[#475569]"
                >
                  Profile Status
                </label>
                <select
                  id={`crm-status-${profile.id}`}
                  value={crmStatus}
                  onChange={(e) => setCrmStatus(e.target.value as ProfileStatusType)}
                  className="w-full px-3 py-2 rounded border border-[#DCE3EA] bg-[#F7F8FA] text-xs text-[#0F172A] font-medium"
                >
                  <option value="ACTIVE">ACTIVE — Normal access</option>
                  <option value="FLAGGED">FLAGGED — Under review</option>
                  <option value="SUSPENDED">SUSPENDED — Login &amp; submit blocked</option>
                </select>
              </div>

              <div className="space-y-2">
                <span className="block atelier-mono text-[10px] uppercase tracking-wider text-[#475569]">
                  Verification Seal
                </span>
                <label className="inline-flex items-center gap-2.5 px-3 py-2 rounded border border-[#DCE3EA] bg-[#F7F8FA] text-xs text-[#0F172A] cursor-pointer w-full">
                  <input
                    type="checkbox"
                    checked={crmVerified}
                    onChange={(e) => setCrmVerified(e.target.checked)}
                    className="accent-[#0F6E6A] h-4 w-4"
                  />
                  <span>Mark respondent as Analyst-Verified</span>
                </label>
              </div>
            </div>

            {/* Admin Tags */}
            <div className="space-y-2">
              <span className="block atelier-mono text-[10px] uppercase tracking-wider text-[#475569]">
                Analyst Tags
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {crmTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#EFF3F6] border border-[#DCE3EA] text-xs text-[#0F172A] atelier-mono"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      aria-label={`Remove tag ${tag}`}
                      className="text-[#475569] hover:text-[#DC2626]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <div className="inline-flex items-center gap-1">
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Add tag..."
                    aria-label="New admin tag"
                    className="px-2.5 py-1 rounded border border-[#DCE3EA] bg-[#F7F8FA] text-xs text-[#0F172A] w-32"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="p-1.5 rounded border border-[#DCE3EA] bg-[#FFFFFF] hover:bg-[#EFF3F6] text-[#0F6E6A]"
                    aria-label="Add tag"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Admin Notes */}
            <div className="space-y-2">
              <label
                htmlFor={`crm-notes-${profile.id}`}
                className="block atelier-mono text-[10px] uppercase tracking-wider text-[#475569]"
              >
                Private Analyst Notes
              </label>
              <textarea
                id={`crm-notes-${profile.id}`}
                rows={3}
                value={crmNotes}
                onChange={(e) => setCrmNotes(e.target.value)}
                placeholder="Internal observations, anomaly context, or moderation notes..."
                className="w-full px-3 py-2 rounded border border-[#DCE3EA] bg-[#F7F8FA] text-xs text-[#0F172A] leading-relaxed"
              />
            </div>

            <div className="flex justify-end atelier-no-print">
              <button
                type="submit"
                disabled={crmSaving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#0F6E6A] hover:bg-[#0B5552] text-[#FFFFFF] text-xs font-medium transition-colors disabled:opacity-60"
              >
                {crmSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save CRM Changes
              </button>
            </div>
          </form>

          {/* Attempt Timeline, Beat Trace & Q&A Logs */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="atelier-mono text-[11px] uppercase tracking-[0.12em] text-[#475569] font-semibold">
                Submission Timeline &amp; Pacing ({responses.length})
              </h4>
              <span className="text-[11px] text-[#475569]">
                {synthesis.integritySummary.retakeSummary}
              </span>
            </div>

            {responses.map((resp) => {
              const isExpanded = Boolean(expandedLogIds[resp.id]) || showAll;
              return (
                <div key={resp.id} className="atelier-card p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DCE3EA] pb-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="atelier-display text-base font-semibold text-[#0F172A]">
                          {resp.campaignTitle}
                        </span>
                        <span className="atelier-mono text-[10px] px-2 py-0.5 rounded bg-[#EFF3F6] text-[#0F172A]">
                          Attempt #{resp.attemptNumber}
                        </span>
                        <IntegrityBadge status={resp.integrity?.status || null} />
                      </div>
                      <div className="atelier-mono text-[11px] text-[#475569] flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                          Started: {resp.startedAt ? formatDateTime(resp.startedAt) : "—"}
                        </span>
                        <span>Submitted: {formatDateTime(resp.createdAt)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {resp.completionSec}s
                        </span>
                      </div>
                    </div>

                    {!showAll && (
                      <button
                        type="button"
                        onClick={() => toggleLogExpand(resp.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#DCE3EA] bg-[#F7F8FA] hover:bg-[#EFF3F6] text-xs font-medium text-[#0F172A] shrink-0"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#0F6E6A]" />
                        <span>Q&amp;A Logs ({resp.answerLogs.length})</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Integrity Reasons */}
                  {resp.integrity && resp.integrity.reasons.length > 0 && (
                    <div className="rounded border border-[#D97706]/35 bg-[#D97706]/5 p-3 space-y-1">
                      <span className="atelier-mono text-[10px] uppercase text-[#D97706] font-semibold">
                        Integrity Diagnostics
                      </span>
                      <ul className="list-disc list-inside text-xs text-[#0F172A] space-y-0.5">
                        {resp.integrity.reasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Step Pacing Bars */}
                  <StepPacingBars
                    stepDurations={resp.stepDurations}
                    totalSec={resp.completionSec}
                  />

                  {/* Expandable Q&A Logs */}
                  {isExpanded && resp.answerLogs.length > 0 && (
                    <div className="pt-3 border-t border-[#DCE3EA] space-y-2">
                      <span className="atelier-mono text-[10px] uppercase tracking-wider text-[#475569] block">
                        Question-by-Question Answer Log
                      </span>
                      <div className="divide-y divide-[#DCE3EA]/70">
                        {resp.answerLogs.map((log, i) => (
                          <div
                            key={`${log.questionId}-${i}`}
                            className="py-2.5 text-xs space-y-1"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <span className="font-medium text-[#0F172A]">
                                {i + 1}. {log.questionTitle}
                              </span>
                              <span className="atelier-mono text-[11px] px-2 py-0.5 rounded bg-[#EFF3F6] text-[#0F172A]">
                                {log.selectedLabel}
                              </span>
                            </div>
                            {log.hiddenSignal && (
                              <p className="text-[11px] text-[#0F6E6A]">
                                Signal: {log.hiddenSignal}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Audit Log Trail */}
          {auditLogs.length > 0 && (
            <div className="atelier-card p-5 sm:p-6 space-y-3">
              <h4 className="atelier-mono text-[11px] uppercase tracking-[0.12em] text-[#475569] font-semibold">
                Recent Admin Audit Trail
              </h4>
              <div className="divide-y divide-[#DCE3EA] text-xs">
                {auditLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="py-2 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <span className="atelier-mono font-semibold text-[#0F172A]">
                        {entry.action}
                      </span>
                      <span className="text-[#475569] ml-2">by {entry.adminActor}</span>
                    </div>
                    <span className="atelier-mono text-[11px] text-[#475569]">
                      {formatDateTime(entry.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ApertureReveal>
      )}
    </div>
  );
}
