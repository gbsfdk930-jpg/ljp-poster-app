
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAppLanguage } from "./AppLanguageProvider";

const headerTranslations = {
  pa: {
    myProfile: "ਮੇਰੀ ਪ੍ਰੋਫਾਈਲ",
    dashboard: "ਡੈਸ਼ਬੋਰਡ",
    posterTemplates: "ਪੋਸਟਰ ਟੈਂਪਲੇਟ",
    myPosters: "ਮੇਰੇ ਪੋਸਟਰ",
    adminPanel: "ਐਡਮਿਨ ਪੈਨਲ",
    logout: "ਲੌਗ ਆਉਟ",
    createPoster: "ਪੋਸਟਰ ਬਣਾਓ",
    yourWorkspace: "ਤੁਹਾਡਾ ਵਰਕਸਪੇਸ",
    closeMenu: "ਨੈਵੀਗੇਸ਼ਨ ਮੀਨੂ ਬੰਦ ਕਰੋ",
    openMenu: "ਨੈਵੀਗੇਸ਼ਨ ਮੀਨੂ ਖੋਲ੍ਹੋ",
    home: "ਹੋਮ",
    create: "ਬਣਾਓ",
    profile: "ਪ੍ਰੋਫਾਈਲ",
    aboutUs: "\u{A38}\u{A3E}\u{A21}\u{A47} \u{A2C}\u{A3E}\u{A30}\u{A47}",
    politicalPro: "\u{A38}\u{A3F}\u{A2F}\u{A3E}\u{A38}\u{A40} \u{A2A}\u{A30}\u{A4B}",
  },
  hi: {
    myProfile: "मेरी प्रोफ़ाइल",
    dashboard: "डैशबोर्ड",
    posterTemplates: "पोस्टर टेम्पलेट",
    myPosters: "मेरे पोस्टर",
    adminPanel: "एडमिन पैनल",
    logout: "लॉग आउट",
    createPoster: "पोस्टर बनाएँ",
    yourWorkspace: "आपका वर्कस्पेस",
    closeMenu: "नेविगेशन मेनू बंद करें",
    openMenu: "नेविगेशन मेनू खोलें",
    home: "होम",
    create: "बनाएँ",
    profile: "प्रोफ़ाइल",
    aboutUs: "\u{939}\u{92E}\u{93E}\u{930}\u{947} \u{92C}\u{93E}\u{930}\u{947}",
    politicalPro: "\u{92A}\u{949}\u{932}\u{93F}\u{91F}\u{93F}\u{915}\u{932} \u{92A}\u{94D}\u{930}\u{94B}",
  },
  en: {
    myProfile: "My Profile",
    dashboard: "Dashboard",
    posterTemplates: "Poster Templates",
    myPosters: "My Posters",
    adminPanel: "Admin Panel",
    logout: "Logout",
    createPoster: "Create Poster",
    yourWorkspace: "Your workspace",
    closeMenu: "Close navigation menu",
    openMenu: "Open navigation menu",
    home: "Home",
    create: "Create",
    profile: "Profile",
    aboutUs: "About Us",
    politicalPro: "Political Pro",
  },
} as const;
export default function Header() {
  const router = useRouter();
  const language = useAppLanguage();
  const t = (key: keyof typeof headerTranslations.en) => headerTranslations[language][key];
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function checkAdminAccess() {
      try {
        const response = await fetch("/api/admin/access", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const result = await response.json();

        if (!cancelled) {
          setIsAdmin(result.authorized === true);
        }
      } catch {
        if (!cancelled) setIsAdmin(false);
      }
    }

    checkAdminAccess();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    setMenuOpen(false);
    await supabase.auth.signOut();
    router.push("/login");
  }

  const linkClass =
    "block rounded-xl px-4 py-3 text-sm font-semibold transition-colors";

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#101D3A] text-white shadow-lg">
        <div className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-3 px-3 py-2 sm:px-6 sm:py-3">
          <Link
            href="/dashboard"
            className="flex min-w-0 items-center gap-2.5 sm:gap-3"
            onClick={() => setMenuOpen(false)}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-lg sm:h-12 sm:w-12">
              <Image
                src="/sps-logo.png"
                alt="SPS Studio"
                width={96}
                height={96}
                className="h-full w-full object-contain"
              />
            </span>

            <div className="min-w-0">
              <h1 className="text-xs font-black leading-tight tracking-wide sm:text-xl">
                SAFRI POSTER STUDIO
              </h1>
              <p className="mt-1 text-[9px] font-semibold tracking-wider text-amber-200 sm:text-xs">
                CREATE · DESIGN · INSPIRE
              </p>
              <div className="mt-1 flex h-1 w-16 overflow-hidden rounded-full sm:w-24">
                <span className="flex-1 bg-orange-400" />
                <span className="flex-1 bg-white" />
                <span className="flex-1 bg-green-500" />
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 lg:flex">
            <Link href="/profile" className={`${linkClass} bg-white/10 hover:bg-white/20`}>{t("myProfile")}</Link>
            <Link href="/dashboard" className={`${linkClass} bg-white/10 hover:bg-white/20`}>{t("dashboard")}</Link>

            <Link href="/templates" className={`${linkClass} bg-white/10 hover:bg-white/20`}>{t("posterTemplates")}</Link>
            <Link href="/my-posters" className={`${linkClass} bg-white/10 hover:bg-white/20`}>{t("myPosters")}</Link>
            {isAdmin && (
              <Link href="/admin" className={`${linkClass} bg-green-700 hover:bg-green-600`}>{t("adminPanel")}</Link>
            )}
            <Link href="/about" className={`${linkClass} bg-white/10 hover:bg-white/20`}>{t("aboutUs")}</Link>
            <button type="button" onClick={handleLogout} className={`${linkClass} bg-slate-900 hover:bg-slate-700`}>{t("logout")}</button>
          </nav>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <Link
              href="/profile"
              aria-label={t("myProfile")}
              onClick={() => setMenuOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-300/40 bg-white/10 text-sm font-bold text-amber-200"
            >
              P
            </Link>

            <button
              type="button"
              aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-xl transition hover:bg-white/20"
            >
              {menuOpen ? "×" : "☰"}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-white/10 bg-[#14264A] px-4 py-4 shadow-xl lg:hidden">
            <p className="mb-3 px-1 text-xs font-bold uppercase tracking-[0.18em] text-amber-200">
              {t("yourWorkspace")}
            </p>

            <div className="grid grid-cols-2 gap-2">
              <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-sm font-semibold hover:bg-white/20">{t("dashboard")}</Link>

              <Link href="/create-poster" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-sm font-semibold hover:bg-white/20">{t("createPoster")}</Link>
              <Link href="/political-pro" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-sm font-semibold hover:bg-white/20">{t("politicalPro")}</Link>
              <Link href="/templates" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-sm font-semibold hover:bg-white/20">{t("posterTemplates")}</Link>
              <Link href="/my-posters" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-sm font-semibold hover:bg-white/20">{t("myPosters")}</Link>
              <Link href="/profile" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-sm font-semibold hover:bg-white/20">{t("myProfile")}</Link>
              {isAdmin && (
                <Link href="/admin" onClick={() => setMenuOpen(false)} className="rounded-xl border border-green-400/30 bg-green-700/80 px-3 py-3 text-sm font-semibold hover:bg-green-700">{t("adminPanel")}</Link>
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link
                href="/about"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-center text-sm font-semibold hover:bg-white/20"
              >
                {t("aboutUs")}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-center text-sm font-semibold hover:bg-slate-800"
              >
                {t("logout")}
              </button>
            </div>
          </nav>
        )}
      </header>

      <nav aria-label="Mobile primary navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_30px_rgba(15,23,42,0.10)] backdrop-blur-lg lg:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-4 gap-1">
          <Link href="/dashboard" className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[#101D3A]">
            <span className="text-xl leading-none">⌂</span>
            <span className="text-[10px] font-bold">{t("home")}</span>
          </Link>
          <Link href="/create-poster" className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[#101D3A]">
            <span className="text-xl leading-none">＋</span>
            <span className="text-[10px] font-bold">{t("create")}</span>
          </Link>
          <Link href="/political-pro" className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[#101D3A]">
            <span className="text-xl leading-none">★</span>
            <span className="text-[10px] font-bold">{t("politicalPro")}</span>
          </Link>
          <Link href="/profile" className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[#101D3A]">
            <span className="text-xl leading-none">●</span>
            <span className="text-[10px] font-bold">{t("profile")}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
