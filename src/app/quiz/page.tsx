import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check, User } from "lucide-react";
import { getCachedCampaignBySlug } from "@/lib/campaigns-cache";
import { db } from "@/lib/db";
import { GITA_QUIZ_SCHEMA, GITA_QUIZ_SLUG } from "@/lib/gita-quiz-schema";
import { getAuthenticatedRespondent, serializeClientProfile } from "@/lib/respondent-auth";
import { WizardContainer } from "@/components/survey/WizardContainer";
import type { SurveySchemaDefinition } from "@/types/survey";

export const dynamic = "force-dynamic";

export default async function QuizPage() {
  const authUser = await getAuthenticatedRespondent();
  if (!authUser) {
    redirect("/");
  }

  const existingSubmission = await db.response.findFirst({
    where: {
      campaign: { slug: GITA_QUIZ_SLUG },
      OR: [
        { profileId: authUser.id },
        ...(authUser.phoneNumber
          ? [{ profile: { phoneNumber: authUser.phoneNumber } }]
          : []),
      ],
    },
    select: { id: true },
  });

  if (existingSubmission) {
    redirect("/thank-you");
  }

  const clientProfile = serializeClientProfile(authUser);
  const campaign = await getCachedCampaignBySlug(GITA_QUIZ_SLUG);

  let schema: SurveySchemaDefinition = GITA_QUIZ_SCHEMA;
  if (campaign?.schemaJson) {
    try {
      const parsed = JSON.parse(campaign.schemaJson) as SurveySchemaDefinition;
      if (parsed && Array.isArray(parsed.steps) && parsed.steps.length > 0) {
        schema = parsed;
      }
    } catch {
      schema = GITA_QUIZ_SCHEMA;
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      {/* Top Quiz Masthead + 3-Step Breadcrumb */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-surface hover:bg-canvas text-xs font-semibold text-charcoal-700 transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Edit Details</span>
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-7 w-7 rounded bg-primary text-white flex items-center justify-center font-mono text-[11px] font-extrabold shrink-0">
                GQ
              </span>
              <span className="font-serif text-sm sm:text-base font-bold text-charcoal-900 truncate">
                Gita Quiz
              </span>
            </div>
          </div>

          {/* 3-Step Progress Indicator */}
          <nav aria-label="Quiz progress" className="hidden md:flex items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-success font-semibold">
              <Check className="h-3.5 w-3.5" />
              <span>01 Info</span>
            </span>
            <span className="text-charcoal-300">/</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary-soft text-primary font-bold border border-primary/25">
              <span>02</span>
              <span>Quiz</span>
            </span>
            <span className="text-charcoal-300">/</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-charcoal-500">
              <span>03</span>
              <span>Thank You</span>
            </span>
          </nav>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-canvas border border-border text-xs text-charcoal-900 max-w-[180px] sm:max-w-[230px] truncate">
            <User className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="font-semibold truncate">{clientProfile.fullName}</span>
          </div>
        </div>
      </header>

      {/* Main 2-Zone Quiz Stage */}
      <main className="flex-1 py-6 sm:py-10 px-4 sm:px-6 max-w-6xl w-full mx-auto">
        <WizardContainer
          campaignSlug={GITA_QUIZ_SLUG}
          schema={schema}
          initialProfile={clientProfile}
          redirectToThankYou={true}
        />
      </main>
    </div>
  );
}
