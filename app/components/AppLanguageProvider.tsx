"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/lib/supabase";
import {
  getDefaultLanguageForState,
  type AppLanguage,
} from "@/lib/app-language";

const AppLanguageContext = createContext<AppLanguage>("en");

export function useAppLanguage() {
  return useContext(AppLanguageContext);
}

export function AppLanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, setLanguage] = useState<AppLanguage>("en");

  useEffect(() => {
    let active = true;

    const loadForUser = async (userId: string) => {
      const { data, error } = await supabase
        .from("profiles")
        .select("state_id, language_preference")
        .eq("id", userId)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("App language load failed:", error);
        return;
      }

      const preference = data?.language_preference;

      if (preference === "pa" || preference === "hi" || preference === "en") {
        setLanguage(preference);
      } else {
        setLanguage(getDefaultLanguageForState(data?.state_id || ""));
      }
    };

    const loadCurrentUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        setLanguage("en");
        return;
      }

      await loadForUser(user.id);
    };

    const handleLanguageUpdate = () => {
      void loadCurrentUser();
    };

    void loadCurrentUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        void loadForUser(session.user.id);
      } else {
        setLanguage("en");
      }
    });

    window.addEventListener("app-language-updated", handleLanguageUpdate);

    return () => {
      active = false;
      subscription.unsubscribe();
      window.removeEventListener(
        "app-language-updated",
        handleLanguageUpdate
      );
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <AppLanguageContext.Provider value={language}>
      {children}
    </AppLanguageContext.Provider>
  );
}