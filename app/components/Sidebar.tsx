"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAppLanguage } from "./AppLanguageProvider";

export default function Sidebar() {
  const language = useAppLanguage();
  const dashboardLabel = language === "pa" ? "ਡੈਸ਼ਬੋਰਡ" : language === "hi" ? "डैशबोर्ड" : "Dashboard";
  const createPosterLabel = language === "pa" ? "ਪੋਸਟਰ ਬਣਾਓ" : language === "hi" ? "पोस्टर बनाएं" : "Create Poster";
  const templatesLabel = language === "pa" ? "ਟੈਂਪਲੇਟ" : language === "hi" ? "टेम्प्लेट" : "Templates";
  const adminLabel = language === "pa" ? "ਐਡਮਿਨ ਪੈਨਲ" : language === "hi" ? "एडमिन पैनल" : "Admin Panel";
  const [isAdmin, setIsAdmin] = useState(false);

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
        if (!cancelled) {
          setIsAdmin(false);
        }
      }
    }

    checkAdminAccess();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <aside className="w-full md:w-64 md:min-h-screen shrink-0 bg-[#101D3A] text-white p-4 md:p-6 border-b md:border-b-0 md:border-r border-slate-700">
      <h2 className="text-xl md:text-2xl font-extrabold tracking-wide text-amber-300 mb-4 md:mb-8">
        SAFRI POSTER STUDIO
      </h2>

      <nav className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-1 gap-2 md:gap-0 md:space-y-3">
        <Link
          href="/dashboard"
          className="block bg-[#1B2D50] hover:bg-[#D97706] px-3 py-2 md:px-4 md:py-3 rounded-lg text-sm md:text-base text-center md:text-left transition-colors"
        >
          {dashboardLabel}
        </Link>

        <Link
          href="/create-poster"
          className="block bg-[#1B2D50] hover:bg-[#D97706] px-3 py-2 md:px-4 md:py-3 rounded-lg text-sm md:text-base text-center md:text-left transition-colors"
        >
          {createPosterLabel}
        </Link>

        <Link
          href="/templates"
          className="block bg-[#1B2D50] hover:bg-[#D97706] px-3 py-2 md:px-4 md:py-3 rounded-lg text-sm md:text-base text-center md:text-left transition-colors"
        >
          {templatesLabel}
        </Link>

        {isAdmin && (
          <Link
            href="/admin"
            className="block bg-[#1B2D50] hover:bg-[#D97706] px-3 py-2 md:px-4 md:py-3 rounded-lg text-sm md:text-base text-center md:text-left transition-colors"
          >
            {adminLabel}
          </Link>
        )}
      </nav>
    </aside>
  );
}
