import React from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { GITA_QUIZ_SCHEMA } from "@/lib/gita-quiz-schema";
import { calculatePsychometrics } from "@/lib/scoring";
import {
  OverviewClient,
  type AdminResultRow,
} from "@/components/admin/OverviewClient";
import type { PsychometricResult, SurveySchemaDefinition } from "@/types/survey";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (!isAuthenticatedAdmin()) {
    redirect("/admin/login");
  }

  const responses = await db.response.findMany({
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
