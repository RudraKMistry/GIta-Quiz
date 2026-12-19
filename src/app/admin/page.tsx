import React from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getAdminSecret, isAuthenticatedAdmin } from "@/lib/auth";
import { GITA_QUIZ_SCHEMA } from "@/lib/gita-quiz-schema";
import { calculatePsychometrics } from "@/lib/scoring";
import {
  OverviewClient,
  type AdminResultRow,
} from "@/components/admin/OverviewClient";
import type { PsychometricResult, SurveySchemaDefinition } from "@/types/survey";

export const dynamic = "force-dynamic";

function sanitizeErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "Unknown error");
  return raw.replace(/postgres(?:ql)?:\/\/[^\s"'`]+/gi, "postgresql://[REDACTED]");
}

export default async function AdminDashboardPage() {
  if (!isAuthenticatedAdmin()) {
    redirect("/admin/login");
  }

  let responses: Array<{
    id: string;
    answersJson: string;
    completionSec: number;
    attemptNumber: number;
    createdAt: Date;
    profileId: string | null;
    campaign: { schemaJson: string } | null;
    profile: {
      fullName: string;
      phoneNumber: string;
      email: string;
      address: string;
      college: string;
      semester: string;
      branch: string;
    } | null;
  }> = [];

  try {
    responses = await db.response.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        answersJson: true,
        completionSec: true,
        attemptNumber: true,
        createdAt: true,
        profileId: true,
        campaign: {
          select: { schemaJson: true },
        },
        profile: {
          select: {
            fullName: true,
            phoneNumber: true,
            email: true,
            address: true,
            college: true,
            semester: true,
            branch: true,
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

  const rows: AdminResultRow[] = responses.map((r) => {
    let answers: Record<string, unknown> = {};
    try {
      answers = JSON.parse(r.answersJson) as Record<string, unknown>;
    } catch {
      answers = {};
    }

    let schema: SurveySchemaDefinition = GITA_QUIZ_SCHEMA;
    if (r.campaign?.schemaJson) {
      try {
        schema = JSON.parse(r.campaign.schemaJson) as SurveySchemaDefinition;
      } catch {
        schema = GITA_QUIZ_SCHEMA;
      }
    }

    const computed =
      calculatePsychometrics(schema, answers) ??
      (answers._psychometrics as PsychometricResult | undefined) ??
      null;

    return {
      id: r.id,
      name: r.profile?.fullName || "Unknown",
      number: r.profile?.phoneNumber || "—",
      email: r.profile?.email || "—",
      address: r.profile?.address || "—",
      college: r.profile?.college || "—",
      sem: r.profile?.semester || "—",
      branch: r.profile?.branch || "—",
      marks: computed?.quizScore?.correctCount ?? null,
      totalQuestions: computed?.quizScore?.totalQuestions ?? null,
      percentage: computed?.quizScore?.accuracyPct ?? null,
      completionSec: r.completionSec,
      attemptNumber: r.attemptNumber,
      createdAt: r.createdAt.toISOString(),
    };
  });

  return <OverviewClient rows={rows} />;
}
