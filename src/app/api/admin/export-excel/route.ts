import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  GITA_QUIZ_SLUG,
  resolveCampaignQuizSchema,
  resolveSchemaForAnswers,
} from "@/lib/gita-quiz-schema";
import { isCertificateEligible } from "@/lib/certificate";
import { calculatePsychometrics } from "@/lib/scoring";
import type { PsychometricResult } from "@/types/survey";

export const dynamic = "force-dynamic";

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = String(value);
  // Neutralize Excel formula injection if user input begins with =, +, -, @
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  if (str.includes('"') || str.includes(",") || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: NextRequest) {
  if (!isAuthenticatedAdmin(request)) {
    return NextResponse.json(
      { error: "Unauthorized access.", code: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  try {
    const rows = await db.response.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        respondentRef: true,
        answersJson: true,
        completionSec: true,
        createdAt: true,
        campaign: {
          select: {
            schemaJson: true,
          },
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

    const certificateOnly =
      request.nextUrl.searchParams.get("certificateOnly") === "1";
    const minPctRaw = Number(request.nextUrl.searchParams.get("minPct") || "0");
    const minPct = Number.isFinite(minPctRaw) && minPctRaw > 0 ? minPctRaw : 0;

    const headers = [
      "Sr No",
      "Name",
      "Number",
      "Email",
      "Address",
      "College",
      "Sem",
      "Branch",
      "Marks",
      "Total Questions",
      "Percentage",
      "Certificate Eligible",
      "Time Taken (sec)",
      "Submitted At (UTC)",
    ];

    const csvLines: string[] = [headers.map(escapeCsvCell).join(",")];
    let exportedIndex = 0;

    rows.forEach((row) => {
      let answers: Record<string, unknown> = {};
      try {
        answers = JSON.parse(row.answersJson) as Record<string, unknown>;
      } catch {
        answers = {};
      }

      const baseSchema = resolveCampaignQuizSchema(
        GITA_QUIZ_SLUG,
        row.campaign?.schemaJson
      );
      const activeSchema = resolveSchemaForAnswers(baseSchema, answers);

      const computed =
        calculatePsychometrics(activeSchema, answers) ??
        (answers._psychometrics as PsychometricResult | undefined) ??
        null;

      const accuracyPct = computed?.quizScore?.accuracyPct;
      const eligible = isCertificateEligible(accuracyPct, row.profile?.college);

      if (certificateOnly && !eligible) {
        return;
      }
      if (minPct > 0 && (accuracyPct === undefined || accuracyPct < minPct)) {
        return;
      }

      exportedIndex += 1;
      const marks = computed?.quizScore?.correctCount ?? "";
      const totalQuestions = computed?.quizScore?.totalQuestions ?? "";
      const percentage = accuracyPct !== undefined ? `${accuracyPct}%` : "";
      const certificateEligible =
        accuracyPct !== undefined ? (eligible ? "Yes" : "No") : "";

      const cells = [
        exportedIndex,
        row.profile?.fullName || "",
        row.profile?.phoneNumber || "",
        row.profile?.email || "",
        row.profile?.address || "",
        row.profile?.college || "",
        row.profile?.semester || "",
        row.profile?.branch || "",
        marks,
        totalQuestions,
        percentage,
        certificateEligible,
        row.completionSec,
        row.createdAt.toISOString(),
      ];

      csvLines.push(cells.map(escapeCsvCell).join(","));
    });

    // UTF-8 BOM ensures Microsoft Excel opens all characters cleanly in separate columns
    const bom = "\uFEFF";
    const body = bom + csvLines.join("\r\n");
    const dateTag = new Date().toISOString().slice(0, 10);

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="gita-quiz-results-${dateTag}.csv"`,
      },
    });
  } catch (error) {
    console.error("Excel export error:", error);
    return NextResponse.json(
      { error: "Failed to export Excel file.", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
