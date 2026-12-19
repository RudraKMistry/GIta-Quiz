import Link from "next/link";
import { redirect } from "next/navigation";
import { getCachedCampaignBySlug } from "@/lib/campaigns-cache";
import { db } from "@/lib/db";
import { WizardContainer } from "@/components/survey/WizardContainer";
import { ProfileHeaderButton } from "@/components/profile/ProfileHeaderButton";
import { SurveySchemaDefinition } from "@/types/survey";
import { GITA_QUIZ_SCHEMA, GITA_QUIZ_SLUG } from "@/lib/gita-quiz-schema";
import { getAuthenticatedRespondent, serializeClientProfile } from "@/lib/respondent-auth";
import { DEFAULT_TC_VERSION } from "@/lib/terms";
import { ArrowLeft, AlertCircle, Archive, Compass } from "lucide-react";

interface SurveyPageProps {
  params: {
    campaignSlug: string;
  };
}

export const dynamic = "force-dynamic";

export default async function SurveyPage({ params }: SurveyPageProps) {
  const { campaignSlug } = params;

  // Require participant details from homepage (no T&C or password check)
  const authUser = await getAuthenticatedRespondent();
  if (!authUser) {
    redirect("/");
  }

  const clientProfile = serializeClientProfile(authUser);

  // Resolve slug alias (legacy demo-demographics or gita-quiz resolves to canonical Gita quiz)
  const resolvedSlug =
    campaignSlug === "demo-demographics" || campaignSlug === "gita-quiz"
      ? GITA_QUIZ_SLUG
      : campaignSlug;

  const existingSubmission = await db.response.findFirst({
    where: {
      campaign: { slug: resolvedSlug },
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

  // 1. Resolve Campaign Record from Cached Storage
  const campaign = await getCachedCampaignBySlug(resolvedSlug);

  // 2. Boundary: Campaign Not Found (404 Screen)
  if (!campaign) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col justify-center items-center px-4 py-16">
        <div className="w-full max-w-lg rounded-tactile border border-border bg-surface p-8 sm:p-10 shadow-warm-xl text-center space-y-6">
          <div className="mx-auto h-14 w-14 rounded-full bg-terracotta-soft border border-terracotta/30 flex items-center justify-center text-terracotta shadow-warm-sm">
            <AlertCircle className="h-7 w-7" />
          </div>

          <div className="space-y-2">
            <span className="font-mono text-xs uppercase tracking-wider text-charcoal-500 font-semibold">
              Error 404 • Page Not Found
            </span>
            <h1 className="text-2xl font-semibold text-charcoal-900 tracking-tight font-sans">
              Quiz Not Found
            </h1>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              We could not find an active quiz at{" "}
              <code className="font-mono bg-canvas-subtle px-1.5 py-0.5 rounded border border-border text-xs text-charcoal-900">
                /s/{campaignSlug}
              </code>
              . This quiz may have ended, or the web address may have a typo.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover active:bg-primary-active text-white text-sm font-medium shadow-warm-md transition-colors"
            >
              <Compass className="h-4 w-4" />
              Back to Gita Quiz
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Boundary: Inactive / Closed Campaign Screen
  if (!campaign.isActive) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col justify-center items-center px-4 py-16">
        <div className="w-full max-w-lg rounded-tactile border border-border bg-surface p-8 sm:p-10 shadow-warm-xl text-center space-y-6">
          <div className="mx-auto h-14 w-14 rounded-full bg-primary-soft border border-primary/30 flex items-center justify-center text-primary shadow-warm-sm">
            <Archive className="h-7 w-7" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-canvas-subtle border border-border text-xs font-medium text-charcoal-700">
              <span className="h-2 w-2 rounded-full bg-charcoal-500" />
              Quiz Closed
            </div>
            <h1 className="text-2xl font-semibold text-charcoal-900 tracking-tight font-sans">
              {campaign.title}
            </h1>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              This quiz is now closed and no longer takes new answers. All past answers and privacy records are safely stored.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-surface border border-border hover:bg-canvas-subtle text-charcoal-900 text-sm font-medium shadow-warm-sm transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 4. Active Campaign: Parse Declarative Schema & Render Wizard
  let schema: SurveySchemaDefinition;
  try {
    const parsed = JSON.parse(campaign.schemaJson);
    if (parsed && Array.isArray(parsed.steps) && parsed.steps.length > 0) {
      schema = parsed;
    } else {
      schema = GITA_QUIZ_SCHEMA;
    }
  } catch {
    console.warn("Schema parse fallback to Gita quiz schema for campaign", campaign.slug);
    schema = GITA_QUIZ_SCHEMA;
  }

  return (
    <div className="min-h-screen bg-canvas py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      {/* Top Navigation & Status Bar */}
      <header className="max-w-2xl mx-auto mb-8 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-700 hover:text-charcoal-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-charcoal-500">
          <ProfileHeaderButton initialProfile={clientProfile} />
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-canvas-subtle border border-border">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            Open Now
          </span>
        </div>
      </header>

      {/* Dynamic Survey Wizard Container */}
      <WizardContainer
        campaignSlug={resolvedSlug}
        schema={schema}
        initialProfile={clientProfile}
      />
    </div>
  );
}
