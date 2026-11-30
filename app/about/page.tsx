"use client";

import Link from "next/link";
import Image from "next/image";
import { useAppLanguage } from "../components/AppLanguageProvider";

const content = {
  pa: {
    eyebrow: "\u{A38}\u{A3E}\u{A21}\u{A40} \u{A15}\u{A39}\u{A3E}\u{A23}\u{A40}",
    title: "About Safri Poster Studio",
    intro: "Safri Poster Studio \u{A07}\u{A71}\u{A15} \u{A30}\u{A1A}\u{A28}\u{A3E}\u{A24}\u{A2E}\u{A15} \u{A2A}\u{A32}\u{A47}\u{A1F}\u{A2B}\u{A3E}\u{A30}\u{A2E} \u{A39}\u{A48} \u{A1C}\u{A4B} \u{A32}\u{A4B}\u{A15}\u{A3E}\u{A02} \u{A28}\u{A42}\u{A70} \u{A2A}\u{A47}\u{A38}\u{A3C}\u{A47}\u{A35}\u{A30} \u{A2A}\u{A4B}\u{A38}\u{A1F}\u{A30}\u{A3E}\u{A02} \u{A30}\u{A3E}\u{A39}\u{A40}\u{A02} \u{A06}\u{A2A}\u{A23}\u{A47} \u{A35}\u{A3F}\u{A1A}\u{A3E}\u{A30} \u{A05}\u{A24}\u{A47} \u{A38}\u{A41}\u{A28}\u{A47}\u{A39}\u{A47} \u{A38}\u{A3E}\u{A02}\u{A1D}\u{A47} \u{A15}\u{A30}\u{A28} \u{A35}\u{A3F}\u{A71}\u{A1A} \u{A2E}\u{A26}\u{A26} \u{A15}\u{A30}\u{A26}\u{A3E} \u{A39}\u{A48}\u{964}",
    missionTitle: "\u{A38}\u{A3E}\u{A21}\u{A3E} \u{A2E}\u{A3F}\u{A38}\u{A3C}\u{A28}",
    mission: "\u{A15}\u{A30}\u{A24}\u{A3E}\u{A30}\u{A3E}\u{A02} \u{A28}\u{A42}\u{A70} \u{A2C}\u{A3F}\u{A1C}\u{A3C}\u{A28}\u{A38}\u{A3A}\u{A02} \u{A32}\u{A08} \u{A38}\u{A39}\u{A3F}\u{A1C} \u{A06}\u{A24}\u{A47} \u{A38}\u{A41}\u{A28}\u{A47}\u{A39}\u{A47} \u{A2A}\u{A4B}\u{A38}\u{A1F}\u{A30} \u{A21}\u{A3F}\u{A1C}\u{A3E}\u{A08}\u{A28} \u{A26}\u{A47} \u{A38}\u{A4C}\u{A16}\u{A3E} \u{A2C}\u{A23}\u{A3E}\u{A09}\u{A23} \u{A39}\u{A48}",
    visionTitle: "\u{A38}\u{A3E}\u{A21}\u{A3E} \u{A35}\u{A3F}\u{A1C}\u{A3C}\u{A28}",
    vision: "\u{A2D}\u{A3E}\u{A30}\u{A24} \u{A26}\u{A47} \u{A32}\u{A4B}\u{A15}\u{A3E}\u{A02} \u{A32}\u{A08} \u{A38}\u{A39}\u{A3F}\u{A1C} \u{A06}\u{A24}\u{A47} \u{A38}\u{A41}\u{A28}\u{A47}\u{A39}\u{A47} \u{A2A}\u{A4B}\u{A38}\u{A1F}\u{A30} \u{A2C}\u{A23}\u{A3E}\u{A09}\u{A23} \u{A26}\u{A3E} \u{A2E}\u{A4C}\u{A15}\u{A3E} \u{A2E}\u{A3E}\u{A27}\u{A3F}\u{A05}\u{A3E} \u{A2A}\u{A32}\u{A47}\u{A1F}\u{A2B}\u{A3E}\u{A30}\u{A2E} \u{A2C}\u{A23}\u{A3E}\u{A09}\u{A23}\u{A3E} \u{A39}\u{A48}",
    featuresTitle: "\u{A24}\u{A41}\u{A38}\u{A40}\u{A02} \u{A15}\u{A40} \u{A2C}\u{A23}\u{A3E} \u{A38}\u{A15}\u{A26}\u{A47} \u{A39}\u{A4B}?",
    features: ["Political \u{A05}\u{A24}\u{A47} campaign posters", "Festival greetings", "Event announcements", "Business and social media designs"],
    back: "\u{A18}\u{A30} \u{A35}\u{A3E}\u{A2A}\u{A38} \u{A1C}\u{A3E}\u{A13}"
  },
  hi: {
    eyebrow: "\u{939}\u{92E}\u{93E}\u{930}\u{940} \u{915}\u{939}\u{93E}\u{928}\u{940}",
    title: "About Safri Poster Studio",
    intro: "Safri Poster Studio \u{90F}\u{915} \u{930}\u{91A}\u{928}\u{93E}\u{924}\u{94D}\u{92E}\u{915} \u{92A}\u{94D}\u{932}\u{947}\u{91F}\u{92B}\u{93C}\u{949}\u{930}\u{94D}\u{92E} \u{939}\u{948} \u{91C}\u{94B} \u{932}\u{94B}\u{917}\u{94B}\u{902} \u{915}\u{94B} \u{92A}\u{947}\u{936}\u{947}\u{935}\u{930} \u{92A}\u{94B}\u{938}\u{94D}\u{91F}\u{930}\u{94B}\u{902} \u{915}\u{947} \u{91C}\u{93C}\u{930}\u{93F}\u{90F} \u{905}\u{92A}\u{928}\u{947} \u{935}\u{93F}\u{91A}\u{93E}\u{930} \u{914}\u{930} \u{938}\u{902}\u{926}\u{947}\u{936} \u{938}\u{93E}\u{91D}\u{93E} \u{915}\u{930}\u{928}\u{947} \u{92E}\u{947}\u{902} \u{92E}\u{926}\u{926} \u{915}\u{930}\u{924}\u{93E} \u{939}\u{948}\u{964}",
    missionTitle: "\u{939}\u{92E}\u{93E}\u{930}\u{93E} \u{92E}\u{93F}\u{936}\u{928}",
    mission: "\u{915}\u{94D}\u{930}\u{940}\u{90F}\u{91F}\u{930}\u{94D}\u{938} \u{915}\u{94B} \u{905}\u{92A}\u{928}\u{947} \u{935}\u{93F}\u{91A}\u{93E}\u{930}\u{94B}\u{902} \u{915}\u{94B} \u{938}\u{941}\u{902}\u{926}\u{930} \u{914}\u{930} \u{92A}\u{947}\u{936}\u{947}\u{935}\u{930} \u{921}\u{93F}\u{91C}\u{93C}\u{93E}\u{907}\u{928} \u{92E}\u{947}\u{902} \u{92C}\u{926}\u{932}\u{928}\u{947} \u{915}\u{947} \u{932}\u{93F}\u{90F} \u{938}\u{930}\u{932} \u{91F}\u{942}\u{932} \u{926}\u{947}\u{928}\u{93E}\u{964}",
    visionTitle: "\u{939}\u{92E}\u{93E}\u{930}\u{93E} \u{926}\u{943}\u{937}\u{94D}\u{91F}\u{93F}\u{915}\u{94B}\u{923}",
    vision: "\u{92D}\u{93E}\u{930}\u{924} \u{92D}\u{930} \u{915}\u{947} \u{932}\u{94B}\u{917}\u{94B}\u{902} \u{915}\u{947} \u{932}\u{93F}\u{90F} \u{90F}\u{915} \u{92D}\u{930}\u{94B}\u{938}\u{947}\u{92E}\u{902}\u{926} \u{914}\u{930} \u{906}\u{938}\u{93E}\u{928} \u{92A}\u{94B}\u{938}\u{94D}\u{91F}\u{930} \u{92A}\u{94D}\u{932}\u{947}\u{91F}\u{92B}\u{93C}\u{949}\u{930}\u{94D}\u{92E} \u{92C}\u{928}\u{928}\u{93E}\u{964}",
    featuresTitle: "\u{906}\u{92A} \u{915}\u{94D}\u{92F}\u{93E} \u{92C}\u{928}\u{93E} \u{938}\u{915}\u{924}\u{947} \u{939}\u{948}\u{902}?",
    features: ["Political और campaign posters", "Festival greetings", "Event announcements", "Business और social media designs"],
    back: "\u{939}\u{94B}\u{92E} \u{92A}\u{930} \u{935}\u{93E}\u{92A}\u{938} \u{91C}\u{93E}\u{90F}\u{901}"
  },
  en: {
    eyebrow: "OUR STORY",
    title: "About Safri Poster Studio",
    intro: "Safri Poster Studio is a creative platform that helps people share their ideas and messages through professional poster designs.",
    missionTitle: "Our Mission",
    mission: "To give creators simple tools to turn their ideas into attractive and professional designs.",
    visionTitle: "Our Vision",
    vision: "To become a trusted and easy-to-use poster creation platform for creators across India.",
    featuresTitle: "What can you create?",
    features: ["Political and campaign posters", "Festival greetings", "Event announcements", "Business and social media designs"],
    back: "Back to Home"
  }
} as const;

export default function AboutPage() {
  const language = useAppLanguage();
  const t = content[language];

  return (
    <main className="min-h-screen bg-[#0b1426] px-4 py-10 text-white sm:px-6 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <header className="text-center">
          <Link href="/" className="mx-auto mb-7 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-amber-300/50 bg-white shadow-lg">
            <Image src="/sps-logo.png" alt="Safri Poster Studio" width={96} height={96} className="h-full w-full object-contain" />
          </Link>
          <p className="text-xs font-bold tracking-[0.3em] text-amber-300">{t.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-amber-100 sm:text-5xl">{t.title}</h1>
          <div className="mx-auto mt-5 flex h-1 w-24 overflow-hidden rounded-full">
            <span className="flex-1 bg-orange-400" />
            <span className="flex-1 bg-white" />
            <span className="flex-1 bg-green-500" />
          </div>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">{t.intro}</p>
        </header>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-6">
            <h2 className="text-xl font-extrabold text-amber-200">{t.missionTitle}</h2>
            <p className="mt-3 leading-7 text-slate-300">{t.mission}</p>
          </section>
          <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-6">
            <h2 className="text-xl font-extrabold text-amber-200">{t.visionTitle}</h2>
            <p className="mt-3 leading-7 text-slate-300">{t.vision}</p>
          </section>
        </div>

        <section className="mt-6 rounded-3xl border border-white/10 bg-white/[0.05] p-6 sm:p-8">
          <h2 className="text-xl font-extrabold text-amber-200">{t.featuresTitle}</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {t.features.map((feature) => (
              <li key={feature} className="flex items-start gap-3 text-slate-200">
                <span className="text-emerald-400">✓</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="mt-10 text-center">
          <Link href="/" className="inline-flex min-h-11 items-center justify-center rounded-full border border-amber-300/50 px-6 py-3 text-sm font-bold text-amber-100 transition hover:bg-amber-300/10">
            {t.back}
          </Link>
          <p className="mt-6 text-xs tracking-widest text-slate-500">SAFRI POSTER STUDIO</p>
        </footer>
      </div>
    </main>
  );
}