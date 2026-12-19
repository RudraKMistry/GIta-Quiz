import React from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getAdminSecret, isAuthenticatedAdmin } from "@/lib/auth";
import {
  GITA_QUIZ_SLUG,
  resolveCampaignQuizSchema,
  resolveSchemaForAnswers,
} from "@/lib/gita-quiz-schema";
import { calculatePsychometrics } from "@/lib/scoring";
import {
  OverviewClient,
  type AdminResultRow,
} from "@/components/admin/OverviewClient";
import type { PsychometricResult } from "@/types/survey";

export const dynamic = "force-dynamic";

function sanitizeErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "Unknown error");
  return raw.replace(/postgres(?:ql)?:\/\/[^\s"'`]+/gi, "postgresql://[REDACTED]");
}

export default async function AdminDashboardPage() {
  if (!isAuthenticatedAdmin()) {
    redirect("/admin/login");
  }

  let profiles: Array<{
    id: string;
    fullName: string;
    phoneNumber: string;
    email: string;
    address: string;
    college: string;
    semester: string;
    branch: string;
    createdAt: Date;
    responses: Array<{
      id: string;
      answersJson: string;
      completionSec: number;
      createdAt: Date;
      campaign: { schemaJson: string } | null;
    }>;
  }> = [];

  try {
    profiles = await db.respondentProfile.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        email: true,
        address: true,
        college: true,
        semester: true,
        branch: true,
        createdAt: true,
        responses: {
          where: {
            campaign: { slug: GITA_QUIZ_SLUG },
          },
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          take: 1,
          select: {
            id: true,
            answersJson: true,
            completionSec: true,
            createdAt: true,
            campaign: {
              select: { schemaJson: true },
            },
          },
        },
      },
    });
  } catch (err) {
    console.error("Admin dashboard query failed:", err);
    const hasDbUrl = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());
    const hasAdminSecret = Boolean(getAdminSecret());
    const detail = sanitizeErrorMessage(err);

    return (
      <div className="max-w-2xl mx-auto bg-white border border-[#DCE3EA] border-t-4 border-t-[#DC2626] rounded-lg p-6 sm:p-8 space-y-4">
        <h1 className="font-serif text-xl font-bold text-[#0F172A]">
          Database Connection Issue on Admin
        </h1>
        <p className="text-xs sm:text-sm text-[#475569]">
          Could not load quiz responses from PostgreSQL. Check the diagnostics below:
        </p>
        <div className="rounded-md bg-[#F7F8FA] border border-[#DCE3EA] p-4 font-mono text-xs space-y-1.5 text-[#0F172A]">
          <div>
            DATABASE_URL: <strong>{hasDbUrl ? "Present" : "MISSING on Vercel"}</strong>
          </div>
          <div>
            ADMIN_SECRET: <strong>{hasAdminSecret ? "Present" : "MISSING on Vercel"}</strong>
          </div>
          <div className="pt-2 border-t border-[#DCE3EA] text-[#DC2626] break-words">
            {detail}
          </div>
        </div>
      </div>
    );
  }

  const rows: AdminResultRow[] = profiles
    .map((p) => {
      const r = p.responses[0];
      if (!r) {
        return {
          id: p.id,
          name: p.fullName || "Unknown",
          number: p.phoneNumber || "—",
          email: p.email || "—",
          address: p.address || "—",
          college: p.college || "—",
          sem: p.semester || "—",
          branch: p.branch || "—",
          hasSubmitted: false,
          marks: 0,
          totalQuestions: null,
          percentage: null,
          completionSec: null,
          createdAt: p.createdAt.toISOString(),
        };
      }

      let answers: Record<string, unknown> = {};
      try {
        answers = JSON.parse(r.answersJson) as Record<string, unknown>;
      } catch {
        answers = {};
      }

      const baseSchema = resolveCampaignQuizSchema(
        GITA_QUIZ_SLUG,
        r.campaign?.schemaJson
      );
      const activeSchema = resolveSchemaForAnswers(baseSchema, answers);

      const computed =
        calculatePsychometrics(activeSchema, answers) ??
        (answers._psychometrics as PsychometricResult | undefined) ??
        null;

      return {
        id: p.id,
        name: p.fullName || "Unknown",
        number: p.phoneNumber || "—",
        email: p.email || "—",
        address: p.address || "—",
        college: p.college || "—",
        sem: p.semester || "—",
        branch: p.branch || "—",
        hasSubmitted: true,
        marks: computed?.quizScore?.correctCount ?? 0,
        totalQuestions: computed?.quizScore?.totalQuestions ?? 20,
        percentage: computed?.quizScore?.accuracyPct ?? null,
        completionSec: r.completionSec,
        createdAt: r.createdAt.toISOString(),
      };
    })
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return <OverviewClient rows={rows} />;
}
