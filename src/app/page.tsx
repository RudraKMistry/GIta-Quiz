import React from "react";
import {
  getAuthenticatedRespondent,
  type AuthenticatedRespondent,
} from "@/lib/respondent-auth";
import { FestivalHeader } from "@/components/layout/FestivalHeader";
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

  return (
    <div className="min-h-screen flex flex-col">
      <FestivalHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pb-14 pt-2 space-y-6">
        {/* Grand Full-Width Kurukshetra Geeta Updesh Showcase Banner */}
        <section className="relative rounded-3xl overflow-hidden border-2 border-[#E2A134] shadow-2xl">
          <img
            src={krishnaUpdesh.src}
            alt="Lord Krishna imparting Shrimad Bhagavad Gita wisdom to Arjuna at Kurukshetra"
            className="w-full h-[360px] sm:h-[420px] object-cover object-center"
          />
          <div
            className="absolute inset-0 flex items-center"
            style={{
              background:
                "linear-gradient(95deg, rgba(44, 13, 6, 0.90) 0%, rgba(72, 20, 9, 0.74) 55%, rgba(72, 20, 9, 0.25) 100%)",
            }}
          >
            <div className="p-6 sm:p-10 max-w-2xl text-[#FFF7E6] space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F6C453]/20 border border-[#F6C453]/60 text-[#FFE29A] text-xs font-bold uppercase tracking-widest">
                ❖ Shrimad Bhagavad Gita Jayanti · 20 Dec 2026
              </span>
              <h1 className="font-serif text-2xl sm:text-4xl font-extrabold leading-tight text-white">
                Awaken Strength, Clarity &amp; Selfless Action
              </h1>
              <p className="text-sm sm:text-base text-[#F7E5C4] leading-relaxed">
                &ldquo;Guided by Swami Vivekananda&apos;s call to &lsquo;Be and Make,&rsquo; Ignited Youth Forum (VGEC) organizes Gita Jayanti online quiz 2026 to help students and youth discover practical clarity, mental steadiness, fearless duty (Karma Yoga), and selfless service.&rdquo;
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="px-4 py-2 rounded-full bg-black/40 border border-[#F6C453]/45 text-xs font-semibold text-[#FFE7A6]">
                  10:00 AM – 4:00 PM IST · 15 Min Limit
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Sacred Shloka Divider Strip */}
        <section className="shloka-ribbon rounded-2xl px-6 py-3 text-center shadow-md flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="text-xs uppercase tracking-[0.18em] font-bold text-[#FAD78B]">
            Gita Jayanti Guiding Verse
          </span>
          <span className="font-serif text-base sm:text-lg font-bold">
            कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ॥
          </span>
          <span className="text-xs font-semibold text-[#FFE7A6]">
            अध्याय : 3, 4, 6, 7, 12, 17
          </span>
        </section>

        {/* Two-Column Organizer Narrative + Registration Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (6 Cols): Organizers, Kendra Varg & Event Schedule */}
          <section className="lg:col-span-6 space-y-5">
            <div className="vibe-card rounded-3xl overflow-hidden">
              <img
                src={gitaGranth.src}
                alt="Shrimad Bhagavad Gita resting on a traditional wooden Rehal with brass oil diya and marigold petals"
                className="w-full h-56 object-cover"
              />
              <div className="p-6 space-y-4">
                <div>
                  <span className="px-3 py-1 rounded-full bg-terracotta-soft border border-border text-[11px] font-bold uppercase tracking-wider text-primary">
                    About the Organizers
                  </span>
                </div>

                <h2 className="font-serif text-xl font-bold text-charcoal-900">
                  Ignited Youth Forum (VGEC) · Vivekananda Kendra Karnavati Vibhag
                </h2>

                <p className="text-sm text-charcoal-700 leading-relaxed">
                  <strong>Ignited Youth Forum (IYF)</strong> from{" "}
                  <strong>Vishwakarma Government Engineering College (VGEC)</strong> is organizing this Gita Jayanti quiz competition. IYF is an active student club at VGEC operating as part of{" "}
                  <strong>Vivekananda Kendra, Karnavati Vibhag</strong>—where young minds grow stronger, wiser, and evolve into inspiring leaders.
                </p>

                {/* 4 Poster Specification Tiles */}
                <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                  <div className="rounded-xl p-3 border border-border bg-terracotta-soft">
                    <span className="block text-[10px] font-bold uppercase text-charcoal-500">
                      Date &amp; Window
                    </span>
                    <span className="font-bold text-charcoal-900">
                      20 Dec · 10 AM – 4 PM
                    </span>
                  </div>
                  <div className="rounded-xl p-3 border border-border bg-terracotta-soft">
                    <span className="block text-[10px] font-bold uppercase text-charcoal-500">
                      Time Limit
                    </span>
                    <span className="font-bold text-primary">
                      15 Minutes Strict
                    </span>
                  </div>
                  <div className="rounded-xl p-3 border border-border bg-terracotta-soft">
                    <span className="block text-[10px] font-bold uppercase text-charcoal-500">
                      Chapters (अध्याय)
                    </span>
                    <span className="font-bold text-charcoal-900">
                      3, 4, 6, 7, 12, 17
                    </span>
                  </div>
                  <div className="rounded-xl p-3 border border-border bg-terracotta-soft">
                    <span className="block text-[10px] font-bold uppercase text-charcoal-500">
                      Certificate
                    </span>
                    <span className="font-bold text-charcoal-900">
                      Will be provided
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Right Column (6 Cols): Registration Card */}
          <section id="reg-card" className="lg:col-span-6 scroll-mt-6">
            <ParticipantEntryForm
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
        </div>
      </main>
    </div>
  );
}
