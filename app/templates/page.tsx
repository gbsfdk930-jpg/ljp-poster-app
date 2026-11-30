"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Template = {
  id: string;
  name: string;
  description: string;
  icon: string;
  gradient: string;
  badge: string;
  category: string;
  featured: boolean;
  access: "free" | "pro";
};

const templates: Template[] = [
  {
    id: "campaign",
    name: "Political Campaign",
    description:
      "Professional political campaign poster for leaders, candidates and public promotions.",
    icon: "📢",
    gradient: "from-red-600 to-red-800",
    badge: "POPULAR",
    access: "free",
    category: "Campaign",
    featured: true,
  },
  {
    id: "meeting",
    name: "Rally & Meeting",
    description:
      "Perfect for public meetings, rallies, conferences and party events.",
    icon: "🎤",
    gradient: "from-blue-600 to-blue-800",
    badge: "EVENT",
    access: "free",
    category: "Events",
    featured: false,
  },
  {
    id: "birthday",
    name: "Birthday & Wishes",
    description:
      "Create attractive birthday, anniversary and congratulations posters.",
    icon: "🎂",
    gradient: "from-pink-500 to-pink-700",
    badge: "WISHES",
    access: "free",
    category: "Wishes",
    featured: false,
  },
  {
    id: "festival",
    name: "Festival & Celebration",
    description:
      "Beautiful designs for Diwali, Holi, Baisakhi, Gurpurab and special occasions.",
    icon: "🪔",
    gradient: "from-orange-500 to-red-600",
    badge: "FESTIVAL",
    access: "free",
    category: "Festival",
    featured: false,
  },
  {
    id: "election",
    name: "Election Campaign",
    description:
      "Strong election campaign design with party branding and leader details.",
    icon: "🗳️",
    gradient: "from-purple-600 to-purple-800",
    badge: "ELECTION",
    access: "free",
    category: "Election",
    featured: false,
  },
  {
    id: "professional",
    name: "Professional White",
    description:
      "Clean, modern and elegant design for professional political communication.",
    icon: "⭐",
    gradient: "from-gray-700 to-gray-900",
    badge: "PRO",
    access: "pro",
    category: "Professional",
    featured: true,
  },
];

export default function Templates() {
  const [isPro, setIsPro] = useState(false);
  const [dbTemplates, setDbTemplates] = useState<Template[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);

  useEffect(() => {
    const loadAccess = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("subscription_status, trial_ends_at")
        .eq("id", user.id)
        .single();

      if (error || !data) return;

      const trialActive =
        data.subscription_status === "trial" &&
        new Date(data.trial_ends_at).getTime() > Date.now();

      setIsPro(data.subscription_status === "active" || trialActive);
    };

    loadAccess();
  }, []);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const { data, error } = await supabase
          .from("poster_templates")
          .select("id, name, description, category, is_premium, is_active, template_data")
          .eq("is_active", true)
          .order("created_at");

        if (error) {
          console.error("Error loading templates:", error);
          return;
        }

        setDbTemplates((data ?? []).map((item) => ({
          id: String(item.id),
          name: item.name || "Untitled Template",
          description: item.description || "",
          icon: "T",
          gradient: item.is_premium ? "from-purple-600 to-purple-800" : "from-red-600 to-red-800",
          badge: item.is_premium ? "PRO" : "FREE",
          category: item.category || "General",
          featured: false,
          access: item.is_premium ? "pro" : "free",
        })));
      } catch (error) {
        console.error("Error loading templates:", error);
      } finally {
        setLoadingTemplates(false);
      }
    };

    loadTemplates();
  }, []);
  const displayTemplates = loadingTemplates ? [] : (dbTemplates.length > 0 ? dbTemplates : templates);

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-6xl mx-auto">

        {/* HEADER */}

        <div className="text-center mb-10">

          <div className="inline-flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-full font-bold text-sm mb-4">
            🎨 Professional Poster Templates
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
            Choose Your Template
          </h1>

          <p className="text-gray-600 text-lg mt-3 max-w-2xl mx-auto">
            Select a design and create your professional
            political, festival or community poster in minutes.
          </p>

        </div>


        {loadingTemplates && (
          <div className="text-center py-6 text-gray-500">
            Loading templates...
          </div>
        )}

        {!loadingTemplates && displayTemplates.length === 0 && (
          <div className="text-center py-10 text-gray-500">
            No templates available right now.
          </div>
        )}
        {/* TEMPLATE GRID */}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">

          {displayTemplates.map((template) => {
            const isProTemplate = template.access === "pro";

            return (
            <div
              key={template.id}
              className="bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
            >

              {/* PREVIEW */}

              <div
                className={`h-56 bg-gradient-to-br ${template.gradient} text-white relative flex flex-col items-center justify-center`}
              >

                {/* BADGE */}

                <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold">
                  {template.badge}
                </div>

                {/* DECORATION */}

                <div className="absolute top-4 left-5 text-xl opacity-70">
                  ✨
                </div>

                <div className="absolute bottom-4 left-6 text-lg opacity-60">
                  ✦
                </div>

                <div className="absolute bottom-4 right-6 text-lg opacity-60">
                  ✦
                </div>

                {/* ICON */}

                <div className="text-7xl mb-4 drop-shadow-lg">
                  {template.icon}
                </div>

                <h2 className="text-2xl font-bold text-center">
                  {template.name}
                </h2>

              </div>

              {/* DETAILS */}

              <div className="p-6">

                <p className="text-gray-600 leading-relaxed min-h-[72px]">
                  {template.description}
                </p>

                {/* FEATURES */}

                <div className="flex flex-wrap gap-2 mt-5">

                  <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
                    ✓ Party Logo
                  </span>

                  <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
                    ✓ Photo
                  </span>

                  <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
                    ✓ Download
                  </span>

                </div>

                {/* USE BUTTON */}

                <Link
                  href={isProTemplate && !isPro ? "#" : `/create-poster?template=${template.id}`}
                  onClick={(event) => {
                    if (isProTemplate && !isPro) {
                      event.preventDefault();
                      alert("This is a Pro template. Your trial has ended. Please upgrade to continue.");
                    }
                  }}
                  className="block text-center mt-6 bg-red-600 hover:bg-red-700 text-white py-3.5 rounded-xl font-bold text-lg transition"
                >
                  Use This Template →
                </Link>

              </div>

            </div>
            );
          })}

        </div>

        {/* BOTTOM INFO */}

        <div className="mt-12 bg-white rounded-3xl shadow-lg p-8 text-center">

          <div className="text-4xl mb-3">
            🚀
          </div>

          <h2 className="text-2xl font-bold text-gray-900">
            Create Your Poster
          </h2>

          <p className="text-gray-600 mt-2">
            Choose any template, select your party,
            add your photo and download your poster.
          </p>

          <Link
            href="/create-poster"
            className="inline-block mt-5 bg-gray-900 hover:bg-black text-white px-7 py-3 rounded-xl font-bold transition"
          >
            Start Creating →
          </Link>

        </div>

        {/* BACK HOME */}

        <div className="text-center mt-8">

          <Link
            href="/"
            className="inline-block text-gray-600 hover:text-gray-900 font-semibold"
          >
            ← Back to Home
          </Link>

        </div>

      </div>

    </main>
  );
}
