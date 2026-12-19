"use client";

import React, { useEffect, useState, useCallback } from "react";
import type { SurveySchemaDefinition } from "@/types/survey";
import { ApertureReveal, ApertureIrisMark } from "@/components/admin/ApertureReveal";
import { StepPacingBars } from "@/components/admin/DossierCharts";
import {
  X,
  AlertTriangle,
  FileText,
  Layers,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

interface QuestionAnalyticItem {
  stepId: string;
  stepTitle: string;
  questionId: string;
  questionTitle: string;
  questionType: string;
  traitKey: string | null;
  isReverse: boolean;
  answeredCount: number;
  distribution: Record<string, number>;
}

interface CampaignDetailResponse {
  campaign: {
    id: string;
    slug: string;
    title: string;
    description: string | null;
    isActive: boolean;
    tcVersion: string;
    tcChecksum: string;
    tcContent: string;
    schema: SurveySchemaDefinition | null;
    createdAt: string;
    updatedAt: string;
    responseCount: number;
    consentCount: number;
  };
  analytics: {
    totalResponses: number;
    avgCompletionSec: number;
    retakeCount: number;
    speedRunCount: number;
    straightLinedCount: number;
    flaggedCount: number;
    speedRunRatePct: number;
    avgStepDurations: Record<string, number>;
    questionAnalytics: QuestionAnalyticItem[];
  };
}

interface CampaignInspectorDrawerProps {
  campaignId: string | null;
  onClose: () => void;
}

export function CampaignInspectorDrawer({
  campaignId,
  onClose,
}: CampaignInspectorDrawerProps) {
  const [data, setData] = useState<CampaignDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"analytics" | "schema" | "terms">(
    "analytics"
  );

  const fetchDetail = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/campaigns/${id}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not load campaign inspector.");
        setData(null);
      } else {
        setData(json);
      }
    } catch {
      setError("Network error while loading campaign details.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!campaignId) {
      setData(null);
      setError(null);
      return;
    }
    setActiveTab("analytics");
    fetchDetail(campaignId);
  }, [campaignId, fetchDetail]);

  useEffect(() => {
    if (!campaignId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [campaignId, onClose]);

  if (!campaignId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/45"
      role="dialog"
      aria-modal="true"
      aria-label="Campaign Schema and Terms Inspector"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#F7F8FA] border-l border-[#DCE3EA] h-full flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="atelier-shelf border-b px-5 sm:px-7 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <span className="atelier-mono text-[10px] uppercase tracking-[0.14em] text-[#0F6E6A] font-semibold block">
              Quiz Schema &amp; Terms Inspector
            </span>
            <h2 className="atelier-display text-lg sm:text-xl font-semibold text-[#0F172A] truncate">
              {data ? data.campaign.title : "Loading Quiz…"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector drawer"
            className="p-1.5 rounded border border-[#DCE3EA] bg-[#FFFFFF] hover:bg-[#EFF3F6] text-[#475569] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
          {loading && (
            <ApertureReveal className="py-20 flex flex-col items-center justify-center gap-4">
              <ApertureIrisMark size={44} label="Loading Campaign Inspector" />
              <p className="atelier-mono text-xs text-[#475569]">
                Loading declarative schema, pacing telemetry &amp; terms…
              </p>
            </ApertureReveal>
          )}

          {!loading && error && (
            <ApertureReveal className="atelier-card p-6 space-y-3 border-[#DC2626]/40">
              <div className="flex items-center gap-2 text-[#DC2626] font-semibold text-sm">
                <AlertTriangle className="h-4 w-4" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => fetchDetail(campaignId)}
                className="px-3 py-1.5 rounded bg-[#0F6E6A] text-[#FFFFFF] text-xs font-medium"
              >
                Retry
              </button>
            </ApertureReveal>
          )}

          {!loading && !error && data && (
            <div className="space-y-6">
              {/* Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-[#DCE3EA] pb-4">
                <button
                  type="button"
                  onClick={() => setActiveTab("analytics")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border ${
                    activeTab === "analytics"
                      ? "bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]"
                      : "bg-[#FFFFFF] text-[#475569] border-[#DCE3EA]"
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  Analytics &amp; Pacing
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("schema")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border ${
                    activeTab === "schema"
                      ? "bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]"
                      : "bg-[#FFFFFF] text-[#475569] border-[#DCE3EA]"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Schema ({data.analytics.questionAnalytics.length} items)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("terms")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border ${
                    activeTab === "terms"
                      ? "bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]"
                      : "bg-[#FFFFFF] text-[#475569] border-[#DCE3EA]"
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Terms &amp; SHA-256
                </button>
              </div>

              {activeTab === "analytics" && (
                <ApertureReveal className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="atelier-card p-4 space-y-1">
                      <span className="atelier-mono text-[10px] uppercase text-[#475569] block">
                        Responses
                      </span>
                      <span className="atelier-display text-2xl font-semibold text-[#0F172A]">
                        {data.analytics.totalResponses}
                      </span>
                    </div>
                    <div className="atelier-card p-4 space-y-1">
                      <span className="atelier-mono text-[10px] uppercase text-[#475569] block">
                        Avg Duration
                      </span>
                      <span className="atelier-display text-2xl font-semibold text-[#0F172A]">
                        {data.analytics.avgCompletionSec}s
                      </span>
                    </div>
                    <div className="atelier-card p-4 space-y-1">
                      <span className="atelier-mono text-[10px] uppercase text-[#475569] block">
                        Retakes
                      </span>
                      <span className="atelier-display text-2xl font-semibold text-[#0F172A]">
                        {data.analytics.retakeCount}
                      </span>
                    </div>
                    <div className="atelier-card p-4 space-y-1">
                      <span className="atelier-mono text-[10px] uppercase text-[#475569] block">
                        Speed-Run Rate
                      </span>
                      <span className="atelier-display text-2xl font-semibold text-[#D97706]">
                        {data.analytics.speedRunRatePct}%
                      </span>
                    </div>
                  </div>

                  <div className="atelier-card p-5 space-y-4">
                    <h3 className="atelier-display text-base font-semibold text-[#0F172A]">
                      Average Step Pacing
                    </h3>
                    <StepPacingBars
                      stepDurations={data.analytics.avgStepDurations}
                      totalSec={data.analytics.avgCompletionSec}
                    />
                  </div>
                </ApertureReveal>
              )}

              {activeTab === "schema" && (
                <ApertureReveal className="space-y-3">
                  {data.analytics.questionAnalytics.map((q, idx) => (
                    <div key={q.questionId} className="atelier-card p-4 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="atelier-mono text-[10px] text-[#0F6E6A] font-semibold">
                          {idx + 1}. {q.stepTitle} · {q.questionId}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="atelier-mono text-[10px] px-1.5 py-0.5 rounded bg-[#EFF3F6] text-[#475569]">
                            {q.questionType}
                          </span>
                          {q.traitKey && (
                            <span className="atelier-mono text-[10px] px-1.5 py-0.5 rounded bg-[#059669]/10 text-[#059669]">
                              trait: {q.traitKey}
                            </span>
                          )}
                          {q.isReverse && (
                            <span className="atelier-badge-warn atelier-mono text-[10px] px-1.5 py-0.5 rounded">
                              reverse-keyed
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="font-medium text-[#0F172A]">{q.questionTitle}</p>
                      <div className="atelier-mono text-[11px] text-[#475569]">
                        Answered {q.answeredCount} times
                      </div>
                    </div>
                  ))}
                </ApertureReveal>
              )}

              {activeTab === "terms" && (
                <ApertureReveal className="space-y-4">
                  <div className="atelier-card p-5 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="atelier-mono text-[10px] uppercase text-[#475569]">
                        Active Rules Version
                      </span>
                      <span className="atelier-mono font-semibold text-[#0F172A]">
                        v{data.campaign.tcVersion}
                      </span>
                    </div>
                    <div>
                      <span className="atelier-mono text-[10px] uppercase text-[#475569] block mb-1">
                        SHA-256 Checksum
                      </span>
                      <div className="atelier-mono text-[11px] bg-[#F7F8FA] p-2.5 rounded border border-[#DCE3EA] break-all text-[#0F172A]">
                        {data.campaign.tcChecksum}
                      </div>
                    </div>
                  </div>

                  <div className="atelier-card p-5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                      <FileText className="h-4 w-4 text-[#0F6E6A]" />
                      <span>Terms &amp; Conditions Text</span>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs text-[#0F172A] leading-relaxed bg-[#F7F8FA] p-4 rounded border border-[#DCE3EA] max-h-96 overflow-y-auto">
                      {data.campaign.tcContent}
                    </pre>
                  </div>
                </ApertureReveal>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
