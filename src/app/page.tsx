import React from "react";
import { cookies } from "next/headers";
import {
  getAuthenticatedRespondent,
  type AuthenticatedRespondent,
} from "@/lib/respondent-auth";
import {
  DEVICE_COMPLETED_COOKIE_NAME,
  verifyDeviceCompletedToken,
} from "@/lib/quiz-timing";
import { FestivalHeader } from "@/components/layout/FestivalHeader";
import { FestivalFooter } from "@/components/layout/FestivalFooter";
import { ParticipantEntryForm } from "@/components/entry/ParticipantEntryForm";
import krishnaUpdesh from "@/assets/krishna-updesh.jpg";
import gitaGranth from "@/assets/gita-granth.jpg";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let existing: AuthenticatedRespondent | null = null;
  try {
    existing = await getAuthenticatedRespondent();
  } catch (err) {
    console.warn("Homepage could not load saved participant session:", err);
    existing = null;
  }

  let deviceAlreadyCompleted = false;
  try {
    deviceAlreadyCompleted = Boolean(
      verifyDeviceCompletedToken(
        cookies().get(DEVICE_COMPLETED_COOKIE_NAME)?.value
      )
    );
  } catch {
    deviceAlreadyCompleted = false;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <FestivalHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pb-10 sm:pb-14 pt-1 sm:pt-2 space-y-4 sm:space-y-6">
        {/* Grand Full-Width Kurukshetra Geeta Updesh Showcase Banner (Clean Split on Mobile, Overlay on sm+) */}
        <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-[#E2A134] shadow-xl bg-[#380E07]">
          <img
            src={krishnaUpdesh.src}
            alt="Lord Krishna imparting Shrimad Bhagavad Gita wisdom to Arjuna at Kurukshetra"
            className="w-full h-48 sm:h-[390px] object-cover object-center"
          />
          <div className="sm:absolute sm:inset-0 flex items-center bg-gradient-to-b from-[#451108] to-[#2B0A04] sm:bg-none sm:[background:linear-gradient(95deg,rgba(44,13,6,0.92)_0%,rgba(72,20,9,0.75)_56%,rgba(72,20,9,0.22)_100%)]">
            <div className="p-4 sm:p-10 max-w-2xl text-[#FFF7E6] space-y-2.5 sm:space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6C453]/20 border border-[#F6C453]/60 text-[#FFE29A] text-[10px] sm:text-xs font-bold uppercase tracking-wider sm:tracking-widest">
                ❖ Shrimad Bhagavad Gita Jayanti · 20 Dec 2026
              </span>
              <h1 className="font-serif text-xl sm:text-4xl font-extrabold leading-snug sm:leading-tight text-white">
                Awaken Strength, Clarity &amp; Selfless Action
              </h1>
              <p className="text-xs sm:text-base text-[#F7E5C4] leading-relaxed">
                &ldquo;Guided by Swami Vivekananda&apos;s call to &lsquo;Be and Make,&rsquo; Ignited Youth Forum (VGEC) organizes Gita Jayanti online quiz 2026 to help students and youth discover practical clarity, mental steadiness, fearless duty (Karma Yoga), and selfless service.&rdquo;
              </p>
              <div className="pt-0.5">
                <span className="inline-block px-3.5 py-1.5 rounded-full bg-black/35 border border-[#F6C453]/45 text-[11px] sm:text-xs font-semibold text-[#FFE7A6]">
                  10:00 AM – 4:00 PM IST · 15 Min Limit
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Sacred Shloka Divider Strip */}
        <section className="shloka-ribbon rounded-xl sm:rounded-2xl px-4 sm:px-6 py-2.5 sm:py-3 text-center shadow-md flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-2">
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.16em] font-bold text-[#FAD78B]">
            Gita Jayanti Guiding Verse
          </span>
          <span className="font-serif text-sm sm:text-lg font-bold">
            कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ॥
          </span>
          <span className="text-[11px] sm:text-xs font-semibold text-[#FFE7A6]">
            अध्याय : 3, 4, 6, 7, 12, 17
          </span>
        </section>

        {/* Two-Column Organizer Narrative + Registration Card (Registration First on Mobile optional? Keeping left/right with balanced heights) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Registration Form Right on Desktop / Accessible cleanly */}
          <section id="reg-card" className="lg:col-span-6 lg:order-2 scroll-mt-4">
            <ParticipantEntryForm
              deviceAlreadyCompleted={deviceAlreadyCompleted}
              initialValues={
                existing
                  ? {
                      name: existing.fullName,
                      number: existing.phoneNumber,
                      email: existing.email,
                      address: existing.address,
                      college: existing.college,
                      sem: existing.semester,
                      branch: existing.branch,
                    }
                  : undefined
              }
            />
          </section>

          {/* Left Column (6 Cols): Organizers & Event Schedule */}
          <section className="lg:col-span-6 lg:order-1">
            <div className="vibe-card rounded-2xl sm:rounded-3xl overflow-hidden">
              <img
                src={gitaGranth.src}
                alt="Shrimad Bhagavad Gita resting on a traditional wooden Rehal with brass oil diya and marigold petals"
                className="w-full h-44 sm:h-56 object-cover"
              />
              <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                <div>
                  <span className="px-3 py-1 rounded-full bg-terracotta-soft border border-border text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-primary">
                    About the Organizers
                  </span>
                </div>

                <h2 className="font-serif text-lg sm:text-xl font-bold text-charcoal-900 leading-snug">
                  Ignited Youth Forum (VGEC) · Vivekananda Kendra Karnavati Vibhag
                </h2>

                <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed">
                  <strong>Ignited Youth Forum (IYF)</strong> from{" "}
                  <strong>Vishwakarma Government Engineering College (VGEC)</strong> is organizing this Gita Jayanti quiz competition. IYF is an active student club at VGEC operating as part of{" "}
                  <strong>Vivekananda Kendra, Karnavati Vibhag</strong>—where young minds grow stronger, wiser, and evolve into inspiring leaders.
                </p>

                {/* 3 Crisp Event Specification Tiles (Zero extra certificate tile) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                  <div className="rounded-xl px-3.5 py-2.5 sm:p-3 border border-border bg-terracotta-soft flex items-center justify-between sm:block">
                    <span className="text-[10px] font-bold uppercase text-charcoal-500 sm:block">
                      Date &amp; Window
                    </span>
                    <span className="font-bold text-charcoal-900">
                      20 Dec · 10 AM – 4 PM
                    </span>
                  </div>
                  <div className="rounded-xl px-3.5 py-2.5 sm:p-3 border border-border bg-terracotta-soft flex items-center justify-between sm:block">
                    <span className="text-[10px] font-bold uppercase text-charcoal-500 sm:block">
                      Time Limit
                    </span>
                    <span className="font-bold text-primary">
                      15 Minutes Strict
                    </span>
                  </div>
                  <div className="rounded-xl px-3.5 py-2.5 sm:p-3 border border-border bg-terracotta-soft flex items-center justify-between sm:block">
                    <span className="text-[10px] font-bold uppercase text-charcoal-500 sm:block">
                      Chapters (अध्याय)
                    </span>
                    <span className="font-bold text-charcoal-900">
                      3, 4, 6, 7, 12, 17
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      <FestivalFooter />
    </div>
  );
}
