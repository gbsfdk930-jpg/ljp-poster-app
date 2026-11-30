"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { enableDailyPosterPush } from "@/lib/daily-poster-push-client";
import { toPng } from "html-to-image";

type Draft = {
  template: string;
  partyName: string;
  partyMark: string;
  state: string;
  headline: string;
  message: string;
  name: string;
  designation: string;
  date: string;
  time: string;
  venue: string;
};

const formatShortEventDate = (value: string): string => {
  const input = value.trim();
  if (!input) return input;

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const numeric = input.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (numeric) {
    const day = Number(numeric[1]);
    const month = Number(numeric[2]);
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
      return `${day} ${months[month - 1]}`;
    }
  }

  const monthNames: Record<string, string> = {
    january: "Jan", february: "Feb", march: "Mar", april: "Apr",
    may: "May", june: "Jun", july: "Jul", august: "Aug",
    september: "Sep", october: "Oct", november: "Nov", december: "Dec",
  };

  const shortened = input.replace(
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi,
    (month) => monthNames[month.toLowerCase()] || month
  );

  const fullDate = shortened.match(/\b(\d{1,2})\s+([A-Za-z]{3})\s+\d{4}\b/);
  if (fullDate) return `${fullDate[1]} ${fullDate[2]}`;

  const iso = input.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) {
    const month = Number(iso[2]);
    const day = Number(iso[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${day} ${months[month - 1]}`;
    }
  }

  return shortened;
};

const formatShortEventTime = (value: string): string => {
  return value.trim()
    .replace(/\s*-\s*/g, "ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¾ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¾ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¯ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¾ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¿ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¾ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â½")
    .replace(/\s*(am|pm)\b/gi, (match) => match.trim().toLowerCase())
    .replace(/\s+/g, " ");
};
type Tab = "content" | "photos" | "style";

type PartyOption = {
  id: string;
  name: string;
  color: string;
  logo: string;
  fallback: string;
};

const POLITICAL_PRO_DB = "ips-political-pro-db";
const POLITICAL_PRO_PHOTOS_KEY = "saved-leader-photos";

const savePoliticalProPhotos = async (photos: string[]): Promise<void> => {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(POLITICAL_PRO_DB, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("photos")) database.createObjectStore("photos");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open photo storage."));
  });

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction("photos", "readwrite");
    transaction.objectStore("photos").put(photos, POLITICAL_PRO_PHOTOS_KEY);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("Could not save photos."));
    transaction.onabort = () => reject(transaction.error || new Error("Photo saving was cancelled."));
  });
  db.close();
};

const loadPoliticalProPhotos = async (): Promise<string[]> => {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(POLITICAL_PRO_DB, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("photos")) database.createObjectStore("photos");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open photo storage."));
  });

  const photos = await new Promise<string[]>((resolve, reject) => {
    const request = db.transaction("photos", "readonly")
      .objectStore("photos").get(POLITICAL_PRO_PHOTOS_KEY);
    request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
    request.onerror = () => reject(request.error || new Error("Could not restore photos."));
  });
  db.close();
  return photos;
};
const partyOptions: PartyOption[] = [
  { id: "ljp", name: "Lok Janshakti Party", color: "#16a34a", logo: "/assets/party-logos/ljp.png", fallback: "LJP" },
  { id: "bjp", name: "Bharatiya Janata Party", color: "#f97316", logo: "/assets/party-logos/bjp-logo.png", fallback: "BJP" },
  { id: "congress", name: "Indian National Congress", color: "#2563eb", logo: "/assets/party-logos/congress.png", fallback: "INC" },
  { id: "aap", name: "Aam Aadmi Party", color: "#0ea5e9", logo: "/assets/party-logos/aap.png", fallback: "AAP" },
  { id: "sad", name: "Shiromani Akali Dal", color: "#eab308", logo: "/assets/party-logos/sad.png", fallback: "SAD" },
];

const profileStateNames: Record<string, string> = {
  punjab: "Punjab", haryana: "Haryana", himachal: "Himachal Pradesh",
  delhi: "Delhi", rajasthan: "Rajasthan", "uttar-pradesh": "Uttar Pradesh",
  uttarakhand: "Uttarakhand", "jammu-kashmir": "Jammu and Kashmir",
  ladakh: "Ladakh", chandigarh: "Chandigarh", maharashtra: "Maharashtra",
  gujarat: "Gujarat", bihar: "Bihar",
};

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#B96A12] focus:ring-2 focus:ring-amber-100";
const labelClass =
  "block text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500";

function readImage(file: File, done: (value: string) => void) {
  if (!file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === "string") done(reader.result);
  };
  reader.readAsDataURL(file);
}

export default function PoliticalPosterProPage() {
  const [draft, setDraft] = useState<Draft>({
    template: "Political",
    partyName: "Lok Janshakti Party",
    partyMark: "LJP",
    state: "Punjab",
    headline: "Awaz Punjab Di",
    message: "People first. Development for every family. A stronger future for Punjab.",
    name: "",
    designation: "",
    date: "",
    time: "",
  venue: "",
  });
  const [tab, setTab] = useState<Tab>("content");
  const [bodyStyle, setBodyStyle] = useState("classic");
  const [selectedPartyId, setSelectedPartyId] = useState("ljp");
  const [language, setLanguage] = useState<"pa" | "hi" | "en">("pa");
  const [purpose, setPurpose] = useState("");
  const [voiceListening, setVoiceListening] = useState(false);
  const voiceRecognitionRef = useRef<any>(null);
  const [eventName, setEventName] = useState("");
  const [mainPhoto, setMainPhoto] = useState("");
  const [partyLogo, setPartyLogo] = useState("/assets/party-logos/ljp.png");
  const [leaderPhotos, setLeaderPhotos] = useState<string[]>([]);
  const [extraPhoto, setExtraPhoto] = useState("");
  const [notice, setNotice] = useState("");
  const [dailyPosterEnabled, setDailyPosterEnabled] = useState(false);
  const [dailyPosterNotificationsEnabled, setDailyPosterNotificationsEnabled] = useState(false);
  const [dailyPosterSettingsLoading, setDailyPosterSettingsLoading] = useState(true);
  const [dailyPosterSettingsSaving, setDailyPosterSettingsSaving] = useState(false);
  const [dailyPosterSettingsMessage, setDailyPosterSettingsMessage] = useState("");
  const [dailyPosterItems, setDailyPosterItems] = useState<Array<{
    deliveryId: string;
    date: string;
    occasion: string;
    title: string;
    message: string;
    imageUrl: string;
  }>>([]);
  const [dailyPosterLoading, setDailyPosterLoading] = useState(false);
  const [dailyPosterError, setDailyPosterError] = useState("");
  const [activeDailyPoster, setActiveDailyPoster] = useState<(typeof dailyPosterItems)[number] | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [mobilePosterStep, setMobilePosterStep] = useState<"details" | "preview">("details");
  const [generatedArtwork, setGeneratedArtwork] = useState("");
  const [generatedPhotosIntegrated, setGeneratedPhotosIntegrated] = useState(false);
  const [aiDesignPlan, setAiDesignPlan] = useState<Record<string, string> | null>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;

    const loadDailyPosterSettings = async () => {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) return;

        const { data, error } = await supabase
          .from("daily_poster_workspace_settings")
          .select("daily_poster_enabled, notifications_enabled")
          .eq("user_id", user.id)
          .eq("workspace", "political_pro")
          .maybeSingle();

        if (error) throw error;
        if (!active) return;

        setDailyPosterEnabled(data?.daily_poster_enabled ?? false);
        setDailyPosterNotificationsEnabled(data?.notifications_enabled ?? false);
      } catch (error) {
        console.error("Daily Poster settings load failed:", error);
        if (active) setDailyPosterSettingsMessage("Settings load nahi ho sakin.");
      } finally {
        if (active) setDailyPosterSettingsLoading(false);
      }
    };

    void loadDailyPosterSettings();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!dailyPosterEnabled) {
      setDailyPosterItems([]);
      setDailyPosterError("");
      return;
    }

    let cancelled = false;

    const loadDailyPosters = async () => {
      setDailyPosterLoading(true);
      setDailyPosterError("");

      try {
        const response = await fetch(
          "/api/daily-poster/my?workspace=political_pro",
          { cache: "no-store" }
        );
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Daily Poster load failed.");
        }

        if (!cancelled) {
          setDailyPosterItems(Array.isArray(data.posters) ? data.posters : []);
        }
      } catch (error) {
        if (!cancelled) {
          setDailyPosterItems([]);
          setDailyPosterError(
            error instanceof Error ? error.message : "Daily Poster load failed."
          );
        }
      } finally {
        if (!cancelled) setDailyPosterLoading(false);
      }
    };

    void loadDailyPosters();

    return () => {
      cancelled = true;
    };
  }, [dailyPosterEnabled]);
  const saveDailyPosterSettings = async () => {
    setDailyPosterSettingsSaving(true);
    setDailyPosterSettingsMessage("");

    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Please login again.");

      const { error } = await supabase
        .from("daily_poster_workspace_settings")
        .upsert(
          {
            user_id: user.id,
            workspace: "political_pro",
            daily_poster_enabled: dailyPosterEnabled,
            notifications_enabled: dailyPosterEnabled && dailyPosterNotificationsEnabled,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,workspace" }
        );

      if (error) throw error;
      setDailyPosterSettingsMessage("Political Pro settings saved successfully.");
    } catch (error) {
      console.error("Daily Poster settings save failed:", error);
      setDailyPosterSettingsMessage(
        error instanceof Error ? error.message : "Settings save nahi ho sakin."
      );
    } finally {
      setDailyPosterSettingsSaving(false);
    }
  };

  const selectedParty = partyOptions.find((party) => party.id === selectedPartyId) || partyOptions[0];

  const removeUploadedImageBackground = async (file: File, model: "isnet" | "isnet_quint8" = "isnet"): Promise<string> => {
    const photoStartedAt = performance.now();
    console.info(`[Political Pro timing] Background removal started: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);
    const { removeBackground } = await import("@imgly/background-removal");
    const imageBitmap = await createImageBitmap(file);
    let processingFile = file;
    const maxDimension = 1024;

    if (Math.max(imageBitmap.width, imageBitmap.height) > maxDimension) {
      const scale = maxDimension / Math.max(imageBitmap.width, imageBitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(imageBitmap.width * scale));
      canvas.height = Math.max(1, Math.round(imageBitmap.height * scale));

      const context = canvas.getContext("2d");
      if (!context) {
        imageBitmap.close();
        throw new Error("Could not prepare photo for background removal.");
      }

      context.drawImage(imageBitmap, 0, 0, canvas.width, canvas.height);
      const resizedBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => blob ? resolve(blob) : reject(new Error("Photo resize failed.")),
          "image/jpeg",
          0.9
        );
      });

      processingFile = new File(
        [resizedBlob],
        file.name.replace(/\.[^.]+$/, ".jpg"),
        { type: "image/jpeg", lastModified: Date.now() }
      );
    }

    imageBitmap.close();
    console.info(`[Political Pro timing] Input: ${processingFile.name}, ${(processingFile.size / 1024 / 1024).toFixed(2)} MB, model=${model}`);
    const removalStartedAt = performance.now();
    const transparentBlob = await removeBackground(processingFile, {
      model,
      output: { format: "image/png" },
    });
    console.info(`[Political Pro timing] removeBackground call: ${((performance.now() - removalStartedAt) / 1000).toFixed(1)}s`);
    console.info(`[Political Pro timing] Background removal finished: ${file.name} in ${((performance.now() - photoStartedAt) / 1000).toFixed(1)}s`);

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Could not convert transparent PNG."));
      };
      reader.onerror = () => reject(reader.error ?? new Error("Could not read transparent PNG."));
      reader.readAsDataURL(transparentBlob);
    });
  };

  const imageStringToFile = async (source: string, filename: string): Promise<File> => {
    const response = await fetch(source);
    if (!response.ok) throw new Error("Could not load a photo for background removal.");
    const blob = await response.blob();
    return new File([blob], filename, { type: blob.type || "image/png" });
  };
  const flipTransparentPhotoHorizontally = async (dataUrl: string): Promise<string> => {
    const image = new window.Image();
    image.src = dataUrl;

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Could not load transparent photo for correction."));
    });

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare Extra Photo correction.");

    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(image, 0, 0);

    return canvas.toDataURL("image/png");
  };
  const saveTransparentPoliticalProPhoto = async (dataUrl: string, filename: string): Promise<string> => {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) throw new Error("Please sign in to save processed photos.");

    const response = await fetch(dataUrl);
    if (!response.ok) throw new Error("Could not prepare the transparent photo for saving.");
    const blob = await response.blob();
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${user.id}/political-pro/${crypto.randomUUID()}-${safeName}`;

    const { error } = await supabase.storage.from("profile-photos").upload(path, blob, {
      upsert: false,
      contentType: "image/png",
    });
    if (error) throw new Error(`Could not save transparent photo: ${error.message}`);

    return supabase.storage.from("profile-photos").getPublicUrl(path).data.publicUrl;
  };
  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) throw new Error("Please sign in to load your saved profile.");

        const { data, error } = await supabase
          .from("profiles")
          .select("full_name, position, party_id, state_id, photo_url")
          .eq("id", user.id)
          .single();

        if (error || !data) throw new Error("Could not load your saved account profile.");
        if (!active) return;

        const party = partyOptions.find((item) => item.id === data.party_id) || partyOptions[0];
        const stateKey = String(data.state_id || "").toLowerCase();

        setSelectedPartyId(party.id);
        setPartyLogo(party.logo);
        setMainPhoto(data.photo_url || "");
        setDraft((current) => ({
          ...current,
          name: data.full_name || "",
          designation: data.position || "",
          state: profileStateNames[stateKey] || data.state_id || current.state,
          partyName: party.name,
          partyMark: party.fallback,
        }));

        if (!data.full_name || !data.position || !data.photo_url) {
          setProfileError("Your saved profile is missing some details. Update it once in your account profile.");
        } else {
          setProfileError("");
        }
      } catch (error) {
        if (active) setProfileError(error instanceof Error ? error.message : "Could not load your profile.");
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    void loadProfile();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;

    const restoreDraftAndPhotos = async () => {
      try {
        const savedDraft = localStorage.getItem("ips-political-pro-draft-v1");
        if (savedDraft) {
          const saved = JSON.parse(savedDraft);
          if (saved && typeof saved === "object") {
            if (saved.draft && typeof saved.draft === "object") {
              setDraft((current) => ({ ...current, ...saved.draft, date: "", time: "", venue: "" }));
            }
            if (typeof saved.selectedPartyId === "string") setSelectedPartyId(saved.selectedPartyId);
            if (typeof saved.purpose === "string") setPurpose(saved.purpose);
            if (typeof saved.eventName === "string") setEventName(saved.eventName);
            if (typeof saved.language === "string") setLanguage(saved.language);
          }
        }

        const photos = await loadPoliticalProPhotos();
        if (active) setLeaderPhotos(photos.slice(0, 6));
      } catch (error) {
        console.error("Could not restore Political Pro draft/photos:", error);
      }
    };

    void restoreDraftAndPhotos();
    return () => { active = false; };
  }, []);
  const update = (key: keyof Draft, value: string) => {
    setDraft((old) => ({ ...old, [key]: value }));
    setGenerated(false);
  };

  const toggleVoiceInput = () => {
    if (voiceRecognitionRef.current) {
      voiceRecognitionRef.current.stop();
      return;
    }

    const speechWindow = window as unknown as {
      SpeechRecognition?: new () => any;
      webkitSpeechRecognition?: new () => any;
    };

    const Recognition =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setNotice("Voice typing is not supported here. Please use Chrome or Edge.");
      return;
    }

    const recognition = new Recognition();
    recognition.lang =
      language === "pa" ? "pa-IN" :
      language === "hi" ? "hi-IN" : "en-IN";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const parts: string[] = [];

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const transcript = String(event.results[i][0]?.transcript || "").trim();
          if (transcript) parts.push(transcript);
        }
      }

      const spokenText = parts.join(" ");
      if (spokenText) {
        setPurpose((current) =>
          [current.trim(), spokenText].filter(Boolean).join(" ")
        );
        setGenerated(false);
        setNotice("Voice text added. You can edit it before generating.");
      }
    };

    recognition.onerror = () => {
      setNotice("Voice input stopped. Check microphone permission and try again.");
      setVoiceListening(false);
      voiceRecognitionRef.current = null;
    };

    recognition.onend = () => {
      setVoiceListening(false);
      voiceRecognitionRef.current = null;
    };

    voiceRecognitionRef.current = recognition;
    setVoiceListening(true);
    setNotice("Listening... speak your poster purpose and message.");

    try {
      recognition.start();
    } catch {
      voiceRecognitionRef.current = null;
      setVoiceListening(false);
      setNotice("Could not start voice input. Check microphone permission.");
    }
  };
  const generatePoster = async () => {
    if (generating) return;
    if (!purpose.trim()) {
      setNotice("Enter the poster purpose or message first.");
      setTab("content");
      return;
    }
    if (profileLoading) {
      setNotice("Your saved profile is still loading. Try again in a moment.");
      return;
    }

    const languageName =
      language === "pa" ? "Punjabi (Gurmukhi script)" :
      language === "hi" ? "Hindi (Devanagari script)" : "English";

    // Send the existing inputs as a structured brief; do not ask the user
    // to repeat their saved account profile.
    const aiBrief = {
      posterType: draft.template,
      purposeAndMessage: purpose.trim(),
      eventDetails: {
        name: eventName.trim() || null,
        date: draft.date.trim() || null,
        location: draft.venue.trim() || null,
        time: draft.time.trim() || null,
      },
      language: languageName,
      selectedParty: {
        id: selectedParty.id,
        name: selectedParty.name,
        shortName: selectedParty.fallback,
      },
      savedUserProfile: {
        name: draft.name || null,
        designation: draft.designation || null,
        region: draft.state || null,
        profilePhotoAvailable: Boolean(mainPhoto),
      },
      additionalPhotos: {
        count: draft.template === "Political" ? leaderPhotos.slice(0, 6).length : 0,
        suppliedByUser: true,
      },
      instructions: [
        "Create the complete poster centre based on the user's purpose.",
        "Use the selected language and correct script.",
        draft.template === "Festival" ? "Write a respectful festival or cultural poster headline and message, following the user's specific request." : "Write a polished, professional headline and message suitable for a public political poster.",
        "Use natural phrasing, correct grammar, respectful confident wording, and concise readable sentences.",
        "Avoid repetitive wording, awkward translations, exaggerated claims, and generic filler.",
        "Do not invent names, dates, venues, prices or factual claims.",
        "The application places the saved profile photo and uploaded additional photos on the canvas.",
        "Do not include people, humans, faces, portraits, bodies or human silhouettes in generated artwork.",
        "Generate only decorative background art: abstract shapes, patterns, gradients, textures and non-human visual elements.",
        "Do not redesign or recreate the fixed app header, party branding, tricolour line or footer.",
      ],
    };

    const userRequest = JSON.stringify(aiBrief, null, 2);
    const generationStartedAt = performance.now();
    setActiveDailyPoster(null);
      setGenerating(true);
    setGenerated(false);
    setGeneratedPhotosIntegrated(false);
    setNotice("");

    try {
      const photoStageStartedAt = performance.now();
      // Remove backgrounds only after Generate is pressed.
      // Reuse transparent Political Pro URLs on subsequent generations.
      const isProcessedPoliticalProPhoto = (photo: string) => {
        try {
          return decodeURIComponent(photo).includes("/political-pro/");
        } catch {
          return photo.includes("/political-pro/");
        }
      };

      let processedMainPhoto = mainPhoto;
      let processedExtraPhoto = extraPhoto;
      if (mainPhoto || extraPhoto || (draft.template === "Political" && leaderPhotos.length > 0)) {
        const pendingCount =
          (mainPhoto && !isProcessedPoliticalProPhoto(mainPhoto) ? 1 : 0) +
          (extraPhoto && !isProcessedPoliticalProPhoto(extraPhoto) ? 1 : 0) +
          (draft.template === "Political" ? leaderPhotos.filter((photo) => !isProcessedPoliticalProPhoto(photo)).length : 0);

        if (pendingCount > 0) {
          setNotice(`Removing backgrounds from ${pendingCount} new photo(s)...`);
        }

        const photoJobs: Array<() => Promise<string>> = [];

        if (mainPhoto) {
          photoJobs.push(async () => {
            if (isProcessedPoliticalProPhoto(mainPhoto)) return mainPhoto;
            const file = await imageStringToFile(mainPhoto, "main-profile.png");
            const transparentDataUrl = await removeUploadedImageBackground(file, "isnet_quint8");
            return saveTransparentPoliticalProPhoto(transparentDataUrl, "main-profile.png");
          });
        }

        (draft.template === "Political" ? leaderPhotos : []).forEach((photo, index) => {
          photoJobs.push(async () => {
            if (isProcessedPoliticalProPhoto(photo)) return photo;
            const file = await imageStringToFile(photo, `leader-${index + 1}.png`);
            const transparentDataUrl = await removeUploadedImageBackground(file, "isnet_quint8");
            return saveTransparentPoliticalProPhoto(transparentDataUrl, `leader-${index + 1}.png`);
          });
        });

        if (extraPhoto) {
          photoJobs.push(async () => {
            const alreadyProcessed = isProcessedPoliticalProPhoto(extraPhoto);

            const directionSource = extraPhoto;
            let detectedDirection: { direction?: string; confidence?: number } | null = null;

            try {
              const directionResponse = await fetch("/api/political-pro-face-direction", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ imageDataUrl: directionSource }),
              });

              if (!directionResponse.ok) {
                throw new Error("Face direction analysis was unavailable.");
              }

              detectedDirection = await directionResponse.json();
            } catch (directionError) {
              console.warn("[Political Pro] Original Extra Photo direction analysis failed:", directionError);
            }

            const transparentDataUrl = alreadyProcessed ? extraPhoto : await removeUploadedImageBackground(await imageStringToFile(extraPhoto, "extra-photo.png"), "isnet_quint8");

            let finalDataUrl = transparentDataUrl;
            try {


              if (
                detectedDirection?.direction === "left" &&
                Number.isFinite(Number(detectedDirection.confidence)) &&
                Number(detectedDirection.confidence) >= 0.8
              ) {
                finalDataUrl = await flipTransparentPhotoHorizontally(transparentDataUrl);
                console.info("[Political Pro] Extra Photo corrected to face right.");
              } else {
                console.info(
                  "[Political Pro] Extra Photo direction preserved:",
                  detectedDirection?.direction ?? "uncertain",
                  detectedDirection?.confidence ?? 0
                );
              }
            } catch (directionError) {
              console.warn("[Political Pro] Face direction correction skipped; keeping original cutout:", directionError);
            }

            return saveTransparentPoliticalProPhoto(finalDataUrl, "extra-photo.png");
          });
        }

        const processedPhotoUrls: string[] = [];
        for (let i = 0; i < photoJobs.length; i++) {
          try {
            processedPhotoUrls.push(await photoJobs[i]());
          } catch (photoError) {
            console.error(`[Political Pro] Photo ${i + 1} background removal/save failed:`, photoError);
            const leaderIndex = i - (mainPhoto ? 1 : 0);
            processedPhotoUrls.push(
              mainPhoto && i === 0 ? mainPhoto : (extraPhoto && i === photoJobs.length - 1 ? extraPhoto : (leaderPhotos[leaderIndex] || ""))
            );
          }
        }

        let nextIndex = 0;
        if (mainPhoto) {
          processedMainPhoto = processedPhotoUrls[nextIndex] ?? mainPhoto;
          setMainPhoto(processedMainPhoto);
          nextIndex += 1;
        }
        if (draft.template === "Political" && leaderPhotos.length > 0) {
          setLeaderPhotos(processedPhotoUrls.slice(nextIndex, nextIndex + leaderPhotos.length));
          try {
            await savePoliticalProPhotos(processedPhotoUrls.slice(nextIndex, nextIndex + leaderPhotos.length));
          } catch (photoSaveError) {
            console.error("[Political Pro] Could not persist processed leader photo URLs:", photoSaveError);
          }
        }
        nextIndex += draft.template === "Political" ? leaderPhotos.length : 0;
        if (extraPhoto) {
          processedExtraPhoto = processedPhotoUrls[nextIndex] ?? extraPhoto;
          setExtraPhoto(processedExtraPhoto);
        }
      }
      console.info(`[Political Pro timing] Photo processing: ${((performance.now() - photoStageStartedAt) / 1000).toFixed(1)}s`);
      const textApiStartedAt = performance.now();
      const response = await fetch("/api/ai/generate-poster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion: eventName.trim() || purpose.trim(),
          templateId: draft.template.toLowerCase(),
          language: languageName,
          partyName: selectedParty.name,
          stateName: draft.state,
          userRequest,
        }),
      });

      const result = await response.json();
      console.info(`[Political Pro timing] Text API: ${((performance.now() - textApiStartedAt) / 1000).toFixed(1)}s`);
      if (!response.ok || !result.success || !result.content) {
        throw new Error(result.error || "AI could not generate the poster.");
      }

      const content = result.content;

      const imageForm = new FormData();
      imageForm.append("prompt", [
        userRequest,
        `AI headline: ${content.headline || ""}`,
        `AI message: ${content.message || content.shortMessage || ""}`,
        "Create visual artwork for the central poster area only. No lettering, logos, app header, tricolour divider or footer."
      ].join("\n"));
      imageForm.append("category", draft.template);
      imageForm.append("style", content.designPlan?.decorationStyle || "premium editorial");
      imageForm.append("quality", "medium");


      const artworkApiStartedAt = performance.now();
      const imageResponse = await fetch("/api/ai-studio-pro", {
        method: "POST",
        body: imageForm
      });

const imageResult = await imageResponse.json();
      console.info(`[Political Pro timing] Artwork API: ${((performance.now() - artworkApiStartedAt) / 1000).toFixed(1)}s`);
      if (!imageResponse.ok || typeof imageResult.image !== "string") {
        throw new Error(imageResult.error || "AI could not create the centre artwork.");
      }

      setGeneratedArtwork(imageResult.image);
      setGeneratedPhotosIntegrated(imageResult.photoIntegrated === true);
      setDraft((current) => ({
        ...current,
        headline: content.headline || current.headline,
        message: content.shortMessage || content.message || purpose.trim(),
      }));
      setAiDesignPlan(content.designPlan || null);
      setGenerated(true);
      setMobilePosterStep("preview");
      setNotice("AI created the poster centre. Your fixed header and footer remain unchanged.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Poster generation failed.");
    } finally {
      console.info(`[Political Pro timing] Total: ${((performance.now() - generationStartedAt) / 1000).toFixed(1)}s`);
      setGenerating(false);
    }
  };

  const saveDraft = async () => {
    try {
      localStorage.setItem("ips-political-pro-draft-v1", JSON.stringify({
        draft: { ...draft, date: "", time: "", venue: "" },
        selectedPartyId,
        purpose,
        eventName,
        language,
      }));
      await savePoliticalProPhotos(leaderPhotos);
      setNotice("Poster details and additional photos saved in this browser.");
    } catch (error) {
      console.error("Could not save Political Pro details/photos:", error);
      setNotice(error instanceof Error ? error.message : "Could not save details and photos in this browser.");
    }
  };

  const downloadPoster = async () => {
    if (!posterRef.current) return;
    if (!mainPhoto || !draft.name.trim()) {
      setNotice("Add the main leader photo and name before downloading.");
      setTab(!mainPhoto ? "photos" : "content");
      return;
    }
    try {
      setNotice("Preparing your high-resolution poster...");

      const png = await toPng(posterRef.current, {
        cacheBust: true,
        style: { margin: "0" },
        canvasWidth: 1080,
        canvasHeight: 1350,
        pixelRatio: 1,
      });
      const link = document.createElement("a");
      link.download = "political-poster-pro-1080x1350.png";
      link.href = png;
      link.click();
      setNotice("Poster downloaded.");
    } catch (error) {
      console.error("[Political Pro] Poster export failed:", error);
      setNotice("Poster export failed. Check browser console for details.");
    }
  };

  const sharePoster = async () => {
    if (!posterRef.current) return;
    if (!mainPhoto || !draft.name.trim()) {
      setNotice("Add the main leader photo and name before sharing.");
      setTab(!mainPhoto ? "photos" : "content");
      return;
    }

    try {
      setNotice("Preparing your poster to share...");
      const png = await toPng(posterRef.current, {
        cacheBust: true,
        style: { margin: "0" },
        canvasWidth: 1080,
        canvasHeight: 1350,
        pixelRatio: 1,
      });
      const response = await fetch(png);
      const blob = await response.blob();
      const file = new File([blob], "political-poster-pro-1080x1350.png", {
        type: "image/png",
      });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Political Poster",
          text: "My poster created with Safri Poster Studio",
        });
        setNotice("Poster shared successfully.");
      } else {
        const link = document.createElement("a");
        link.download = file.name;
        link.href = png;
        link.click();
        setNotice("File sharing is unavailable here. Poster downloaded; share it from your device.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        setNotice("Sharing cancelled.");
        return;
      }
      console.error("[Political Pro] Poster sharing failed:", error);
      setNotice("Could not share the poster. Please use Download PNG.");
    }
  };
  const bodyTone =
    bodyStyle === "royal"
      ? "bg-gradient-to-br from-slate-100 via-white to-blue-100"
      : bodyStyle === "saffron"
        ? "bg-gradient-to-br from-orange-50 via-white to-amber-100"
        : "bg-gradient-to-br from-rose-50 via-white to-emerald-50";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-4 sm:px-7">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm"><Image src="/sps-logo.png" alt="Safri Poster Studio" width={44} height={44} className="h-full w-full object-contain" priority /></span>
            <span className="min-w-0">
              <span className="block text-[10px] font-black uppercase tracking-[0.19em] text-[#B96A12]">SAFRI POSTER STUDIO</span>
              <span className="block truncate text-lg font-black tracking-tight sm:text-xl">Political Poster Pro</span>
            </span>
          </Link>
          <Link href="/dashboard" className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50">
            &larr; Dashboard
          </Link>
        </div>
        <div className="flex h-1">
          <span className="w-1/3 bg-[#FF9933]" />
          <span className="w-1/3 bg-white" />
          <span className="w-1/3 bg-[#138808]" />
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#B96A12]">SAFRI Â· POLITICAL PRO WORKSPACE</p>
            <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Create your political poster</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Build a campaign, joining or meeting poster with your own photos, message and details. Preview changes live.</p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-[#8A4B08]">1080 x 1350 poster</span>
        </div>

        <section className="mb-6 rounded-2xl border border-amber-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900">Daily Poster â€“ Political Pro</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Daily poster is optional. Enable it only when you want to participate.
              </p>
            </div>
            <button
              type="button"
              onClick={saveDailyPosterSettings}
              disabled={dailyPosterSettingsLoading || dailyPosterSettingsSaving}
              className="rounded-xl bg-[#101D3A] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-50"
            >
              {dailyPosterSettingsSaving ? "Saving..." : "Save Settings"}
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
              <input
                type="checkbox"
                checked={dailyPosterEnabled}
                disabled={dailyPosterSettingsLoading}
                onChange={(event) => setDailyPosterEnabled(event.target.checked)}
                className="h-5 w-5 accent-amber-600"
              />
              <span>
                <span className="block text-sm font-bold text-slate-800">Daily Poster</span>
                <span className="block text-xs text-slate-500">Enable or disable daily posters</span>
              </span>
            </label>

            <label className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
              <input
                type="checkbox"
                checked={dailyPosterNotificationsEnabled}
                disabled={dailyPosterSettingsLoading || !dailyPosterEnabled}
                onChange={async (event) => {
                  const enabled = event.target.checked;
                  if (enabled) {
                    try {
                      await enableDailyPosterPush();
                    } catch (error) {
                      setDailyPosterSettingsMessage(
                        error instanceof Error ? error.message : "Could not enable notifications."
                      );
                      return;
                    }
                  }
                  setDailyPosterNotificationsEnabled(enabled);
                }}
                className="h-5 w-5 accent-amber-600"
              />
              <span>
                <span className="block text-sm font-bold text-slate-800">Notifications</span>
                <span className="block text-xs text-slate-500">Optional daily poster alerts</span>
              </span>
            </label>
          </div>

          {dailyPosterSettingsLoading && (
            <p className="mt-3 text-xs text-slate-500">Loading saved settings...</p>
          )}
          {dailyPosterSettingsMessage && (
            <p className="mt-3 text-xs font-semibold text-slate-600">{dailyPosterSettingsMessage}</p>
          )}
        </section>
        {dailyPosterEnabled && (
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Daily Special Poster
            </h2>

            {dailyPosterLoading && (
              <p className="mt-3 text-sm text-slate-600">
                Loading today's special poster...
              </p>
            )}

            {dailyPosterError && (
              <p className="mt-3 text-sm text-red-600" role="alert">
                {dailyPosterError}
              </p>
            )}

            {!dailyPosterLoading && !dailyPosterError && dailyPosterItems.length === 0 && (
              <p className="mt-3 text-sm text-slate-600">
                No verified special-day poster is available today.
              </p>
            )}

            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {dailyPosterItems.map((poster) => (
                <article
                  key={poster.deliveryId}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                >
                  <img
                    src={poster.imageUrl}
                    alt={poster.occasion || "Daily special poster"}
                    className="h-auto w-full object-contain"
                  />
                  <div className="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {poster.occasion}
                    </p>
                    <h3 className="mt-1 font-bold text-slate-900">
                      {poster.title}
                    </h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                      {poster.message}
                    </p>
                    <button type="button" onClick={() => { setActiveDailyPoster(poster); setMobilePosterStep("preview"); }} className="mt-3 w-full rounded-lg bg-emerald-700 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-800">
                      Use in preview
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
        <div className="grid items-start gap-6 lg:grid-cols-[390px_minmax(0,1fr)]">
          <aside className={`overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.06)] ${mobilePosterStep === "details" ? "block" : "hidden"} lg:block`}>
            <div className="border-b border-slate-100 bg-white p-4">
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1">
                {([
                  ["content", "Details"],
                  ["style", "Event"],
                  ["photos", "Photos"],
                ] as [Tab, string][]).map(([value, label]) => (
                  <button key={value} type="button" onClick={() => setTab(value)} className={`rounded-xl px-2 py-2.5 text-xs font-extrabold transition ${tab === value ? "bg-[#101D3A] text-white shadow-sm" : "text-slate-600 hover:bg-amber-50 hover:text-[#B96A12]"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 p-5">
              {tab === "content" && (
                <>
                  <div>
                    <label className={labelClass}>Party Select</label>
                    <select className={inputClass} value={selectedPartyId} onChange={(e) => {
                      const party = partyOptions.find((item) => item.id === e.currentTarget.value);
                      if (!party) return;
                      setSelectedPartyId(party.id);
                      setPartyLogo(party.logo);
                      setDraft((current) => ({ ...current, partyName: party.name, partyMark: party.fallback }));
                      setGenerated(false);
                    }}>
                      {partyOptions.map((party) => <option key={party.id} value={party.id}>{party.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Poster Type</label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {["Political", "Festival"].map((value) => (
                        <button key={value} type="button" onClick={() => update("template", value)}
                          className={`rounded-xl border px-3 py-3 text-xs font-extrabold transition ${draft.template === value ? "border-amber-500 bg-amber-50 text-[#8A4B08]" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}>
                          {value}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Matter / Purpose</label>
                    <textarea className={inputClass + " min-h-32 resize-y"} value={purpose}
                      onChange={(e) => { setPurpose(e.target.value); setGenerated(false); }}
                      placeholder="What should this poster communicate? Include its purpose and main message."
                      maxLength={1200} />
                    <button
                      type="button"
                      onClick={toggleVoiceInput}
                      className={`mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-transparent px-3 py-3 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg ${voiceListening ? "bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500" : "bg-gradient-to-r from-[#101D3A] via-[#243B63] to-[#D97706]"}`}
                    >
                      {voiceListening ? "Stop voice input" : "Speak your message"}
                    </button>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {voiceListening ? "Listening... tap to stop." : "Speak in the selected language; your words will be added here."}
                    </p>
                  </div>
                </>
              )}
              {tab === "photos" && (
                <>
                  <div className="rounded-2xl border border-slate-200 p-3">
                    <label className={labelClass}>Saved User Profile</label>
                    <div className="mt-3 flex items-center gap-3">
                      {mainPhoto
                        ? <img src={mainPhoto} alt="Saved profile" className="h-16 w-16 rounded-xl border border-slate-200 object-cover" />
                        : <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-slate-100 text-xs font-black text-slate-400">PHOTO</div>}
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-extrabold text-slate-900">{draft.name || "Name not saved"}</p>
                        <p className="mt-1 break-words text-xs text-slate-600">{draft.designation || "Designation not saved"}</p>
                        <p className="mt-1 text-xs text-slate-500">{draft.state || "Region not saved"}</p>
                      </div>
                    </div>
                    {profileLoading && <p className="mt-2 text-xs text-slate-500">Loading your saved profile...</p>}
                    {profileError && <p role="status" className="mt-2 text-xs leading-5 text-amber-800">{profileError}</p>}
                    <p className="mt-2 text-xs leading-5 text-slate-500">These details come from your account profile; you do not need to re-enter them for every poster.</p>
                  </div>

                  <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-3">
                    <label className={labelClass}>Extra Photo (Optional)</label>
                    <p className="mt-1 text-xs leading-5 text-slate-500">Upload one separate person photo. Its background will be removed when you press Generate.</p>
                    <input className={inputClass} type="file" accept="image/*" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (!file.type.startsWith("image/")) return;
                      readImage(file, (value) => { setExtraPhoto(value); setGenerated(false); });
                      e.target.value = "";
                    }} />
                    {extraPhoto && (
                      <div className="mt-3 flex items-center gap-3">
                        <img src={extraPhoto} alt="Extra photo preview" className="h-20 w-16 rounded-lg border border-slate-200 object-contain bg-white" />
                        <button type="button" onClick={() => { setExtraPhoto(""); setGenerated(false); }} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700">Remove Extra Photo</button>
                      </div>
                    )}
                  </div>

                  {draft.template === "Political" && (
                  <div>
                    <label className={labelClass}>Additional Photos (Optional)</label>
                    <p className="mt-2 text-xs leading-5 text-slate-500">Upload up to 6 extra leader or guest photos. Only uploaded photos are included.</p>
                    <input className={inputClass} type="file" accept="image/*" multiple onChange={(e) => {
                      const files = Array.from(e.currentTarget.files || [])
                        .filter((file) => file.type.startsWith("image/"))
                        .slice(0, 6);
                      if (files.length) {
                        setNotice("Reading selected photos...");
                        Promise.all(files.map((file) => new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read selected photo.")); reader.onerror = () => reject(reader.error || new Error("Could not read selected photo.")); reader.readAsDataURL(file); })))
                          .then((images) => {
                            setLeaderPhotos((current) => [...current, ...images].slice(0, 6));
                            setGenerated(false);
                            setNotice("Photos selected. Backgrounds will be removed when you press Generate.");
                          })
                          .catch((error) => {
                            console.error("Leader photo background removal failed:", error);
                            setNotice("Background removal failed. Try a clearer photo.");
                          });
                      }
                      e.currentTarget.value = "";
                    }} />
                    <p className="mt-2 text-xs font-semibold text-slate-600">{leaderPhotos.length}/6 photos selected</p>
                    {leaderPhotos.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {leaderPhotos.map((photo, index) => (
                          <div key={`${index}-${photo.slice(-16)}`} className="flex flex-col items-center gap-1">
                            <img src={photo} alt={`Additional leader ${index + 1}`} className="h-12 w-12 rounded-full border-2 border-white object-cover shadow" />
                            <label className="cursor-pointer text-xs font-bold text-blue-700 underline">
                              Change Photo
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.currentTarget.files?.[0];
                                  e.currentTarget.value = "";
                                  if (!file || !file.type.startsWith("image/")) return;
                                  const reader = new FileReader();
                                  reader.onload = () => {
                                    if (typeof reader.result !== "string") return;
                                    const replacementPhoto = reader.result;
                                    setLeaderPhotos((current) =>
                                      current.map((item, itemIndex) =>
                                        itemIndex === index ? replacementPhoto : item
                                      )
                                    );
                                    setGenerated(false);
                                    setNotice("Photo changed. Its background will be removed when you press Generate.");
                                  };
                                  reader.onerror = () => setNotice("Could not read the replacement photo.");
                                  reader.readAsDataURL(file);
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setLeaderPhotos((current) => current.filter((_, itemIndex) => itemIndex !== index));
                                setGenerated(false);
                                setNotice(`Additional photo ${index + 1} removed.`);
                              }}
                              className="text-xs font-bold text-[#B96A12] underline"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                        <button type="button" onClick={() => { setLeaderPhotos([]); setGenerated(false); }} className="text-xs font-bold text-[#B96A12] underline">Remove all</button>
                      </div>
                    )}
                  </div>
                  )}
                </>
              )}
              {tab === "style" && (
                <>
                  <div>
                    <label className={labelClass}>Event / Festival Details</label>
                    <input className={inputClass} value={eventName}
                      onChange={(e) => { setEventName(e.target.value); setGenerated(false); }}
                      placeholder="Festival, rally, meeting or event name" maxLength={100} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className={labelClass}>Date (Optional)</label>
                      <input className={inputClass} value={draft.date}
                        onChange={(e) => update("date", e.target.value)}
                        placeholder="Event date" maxLength={45} />
                    </div>
                    <div>
                      <label className={labelClass}>Time (Optional)</label>
                      <input className={inputClass} value={draft.time}
                        onChange={(e) => update("time", e.target.value)}
                        placeholder="Event time" maxLength={30} />
                    </div>
                    <div>
                      <label className={labelClass}>Location / Venue (Optional)</label>
                      <input className={inputClass} value={draft.venue}
                        onChange={(e) => update("venue", e.target.value)}
                        placeholder="Location or venue" maxLength={80} />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Language</label>
                    <select className={inputClass} value={language}
                      onChange={(e) => { setLanguage(e.target.value as "pa" | "hi" | "en"); setGenerated(false); }}>
                      <option value="pa">Punjabi (Gurmukhi)</option>
                      <option value="hi">Hindi (Devanagari)</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                    AI designs the poster centre. The app header, party branding, tricolour line and green footer stay fixed.
                  </div>
                </>
              )}
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button type="button" onClick={saveDraft} className="flex-1 rounded-xl border border-slate-200 px-3 py-3 text-sm font-extrabold text-slate-700 transition hover:bg-slate-50">Save details</button>
                <button type="button" onClick={generatePoster} disabled={generating || !purpose.trim() || profileLoading} className="flex-1 rounded-xl border border-transparent bg-gradient-to-r from-[#101D3A] via-[#243B63] to-[#D97706] px-3 py-3 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-45">{generating ? "Generating..." : "Generate Poster"}</button>
              </div>
              {notice && <p role="status" className="text-xs leading-5 text-slate-600">{notice}</p>}
            </div>
          </aside>

          <section className={`min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_14px_40px_rgba(15,23,42,0.06)] sm:p-6 ${mobilePosterStep === "preview" ? "block" : "hidden"} lg:block`}>
            <div className="mb-3 flex justify-end lg:hidden">
              <button type="button" onClick={() => setMobilePosterStep("details")} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">
                Edit Details
              </button>
            </div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#B96A12]">Live canvas</p>
                <h2 className="mt-1 text-lg font-black">Your poster preview</h2>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">4:5 ratio - PNG export</span>
            </div>

            <div className="mx-auto max-w-[560px] rounded-2xl bg-[#eef1f5] p-3 sm:p-6 shadow-[0_18px_45px_rgba(15,23,42,0.25)]">
              <div ref={posterRef} className="relative mx-auto flex w-full max-w-[460px] flex-col overflow-hidden bg-white" style={{ aspectRatio: "4 / 5" }}>
                <div className="flex h-[13%] shrink-0 items-center gap-3 bg-gradient-to-r from-red-800 via-red-700 to-red-900 px-[4%] text-white">
                  <div className="flex h-[70%] aspect-square shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-amber-300 bg-white text-red-800">
                    {partyLogo ? <img src={partyLogo} alt="Party logo" className="h-full w-full object-contain" /> : <span className="px-1 text-center text-[clamp(9px,2.5vw,18px)] font-black">{draft.partyMark || "PARTY"}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[clamp(6px,1.6vw,12px)] font-black uppercase leading-tight tracking-[0.08em]">Safri Poster Studio</p>
                    <p className="mt-1 truncate text-[clamp(7px,1.8vw,14px)] font-extrabold">{draft.partyName}</p>
                  </div>
                </div>

                <div className="flex h-[5px] shrink-0">
                  <span className="w-1/3 bg-[#FF9933]" /><span className="w-1/3 bg-white" /><span className="w-1/3 bg-[#138808]" />
                </div>
                {(generated || activeDailyPoster) && draft.template === "Political" && leaderPhotos.length > 0 && (
                  <div className="grid h-[13%] w-full shrink-0 gap-[1%] overflow-hidden bg-transparent px-[2%] py-[1%]" style={{ gridTemplateColumns: `repeat(${Math.min(leaderPhotos.length, 6)}, minmax(0, 1fr))` }}>
                    {leaderPhotos.slice(0, 6).map((photo, index) => (
                      <div key={`${index}-${photo.slice(-16)}`} className="flex h-full min-w-0 items-center justify-center overflow-hidden">
                        <img src={photo} alt={`Leader ${index + 1}`} className="block h-full w-full object-contain object-center" />
                      </div>
                    ))}
                  </div>
                )}

                {(generated || activeDailyPoster) ? (
                  <div className={`relative flex min-h-0 flex-1 flex-col ${bodyTone} px-[4%]`} style={(activeDailyPoster?.imageUrl || generatedArtwork) ? { backgroundImage: `linear-gradient(180deg, rgba(255,255,255,0.15), rgba(0,0,0,0.12)), url("${activeDailyPoster?.imageUrl || generatedArtwork}")`, backgroundSize: "cover", backgroundPosition: "center" } : aiDesignPlan ? { background: `linear-gradient(135deg, ${aiDesignPlan.primaryColor || "#7A1020"}, #fffaf1 55%, ${aiDesignPlan.accentColor || "#E8C875"})` } : undefined}>
<div className="relative flex min-h-0 flex-1 py-[3%]">
                    <div className={`${draft.template === "Festival" ? "absolute right-[2%] top-[4%] max-h-[14%] w-[44%] overflow-hidden" : "absolute right-[2%] top-[4%] max-h-[13%] w-[44%] overflow-hidden"} z-20 flex min-w-0 flex-col items-start text-left`}>
                      <p className={`w-full min-w-0 break-words [overflow-wrap:anywhere] ${draft.template === "Festival" ? "text-[clamp(12px,1.8vw,20px)] whitespace-pre-wrap" : "whitespace-pre-wrap text-[clamp(10px,1.5vw,15px)]"} font-black leading-snug text-red-900 [text-shadow:0_1px_2px_rgba(255,255,255,0.85)]`}>{activeDailyPoster?.title || draft.headline || ""}</p>
                    </div>
                    <div className={`${draft.template === "Festival" ? "absolute right-[2%] top-[20%] max-h-[30%] w-[44%] overflow-hidden" : "absolute right-[2%] top-[16%] max-h-[23%] overflow-hidden w-[42%]"} z-20 flex min-w-0 flex-col items-start text-left`}>

                      <p className={`w-full min-w-0 break-words whitespace-pre-wrap [overflow-wrap:anywhere] font-extrabold leading-snug tracking-[0.01em] text-amber-950 [text-shadow:0_1px_2px_rgba(255,255,255,0.9)]`} ref={(element) => {
                        if (!element) return;
                        const maxSize = Number.parseFloat(window.getComputedStyle(element).fontSize);
                        const minSize = 8;
                        let size = maxSize;
                        element.style.fontSize = `${size}px`;
                        while (size > minSize && element.scrollHeight > element.clientHeight + 1) {
                          size = Math.max(minSize, size - 0.5);
                          element.style.fontSize = `${size}px`;
                        }
                      }}>{activeDailyPoster?.message || ((draft.message || "").split(/\r?\n/).filter((line) => { const s = line.trim(); return s && !/^(?:Leader\s*\d+|Main leader|Date|Time|Location|Venue|General Secretory.*|Lok Janshakti Party.*|\u0A1C\u0A28\u0A30\u0A32\s*\u0A38\u0A71\u0A15\u0A24\u0A30.*|\u0A38\u0A2E\u0A3E\u0A02\s*:.*|\u0A38\u0A25\u0A3E\u0A28\s*:.*|\u0A25\u0A3E\u0A02|\u0A24\u0A3E\u0A30\u0A40\u0A16|\(.*\))$/i.test(s) && !/(?:ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¯ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢|ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â²ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¼ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¤ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚ÂªÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¾ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â°ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬|ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚ÂÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚ÂÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â°ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¿ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â°ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â° ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¿ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â°ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¹ÃƒÆ’Ã¢â‚¬Â¦ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ|Gurbinder Singh|ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â°ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â² ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â±ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¤ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â°|ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â«ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â°ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸|ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚ÂªÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â°ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¾ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¨ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬|\bLJP\b)/i.test(s) && ![draft.date, draft.time, draft.venue].some((value) => value && s.includes(value)); }).join("\n").trim() || "")}</p>
                    </div>
                    {draft.template === "Political" && extraPhoto && (
                      <img src={extraPhoto} alt="Extra person" className="absolute left-[-4.35%] top-0 z-10 h-[46%] w-[32%] object-contain object-center -scale-x-100" />
                    )}
                    {(draft.date || draft.time || draft.venue) && (
                      <div className="absolute left-[2%] bottom-[8%] z-20 flex w-[49%] items-stretch gap-1 text-center font-black leading-tight">
                        {draft.date && (
                          <div className="flex min-w-0 flex-1 flex-col items-center justify-start self-stretch rounded-md border border-red-700 bg-red-600 h-[42px] min-w-0 px-1 py-0.5 text-white">
                            <p className="flex items-center justify-center gap-1 text-[clamp(8px,1vw,10px)]">
                              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></svg>
                              {"\u0A24\u0A30\u0A40\u0A16"}
                            </p>
                            <p className="mt-1 block w-full min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-center text-[clamp(8px,1vw,10px)] leading-tight">{formatShortEventDate(draft.date)}</p>
                          </div>
                        )}
                        {draft.time && (
                          <div className="flex min-w-0 flex-1 flex-col items-center justify-start self-stretch rounded-md border border-green-700 bg-green-600 h-[42px] min-w-0 px-1 py-0.5 text-white">
                            <p className="flex items-center justify-center gap-1 text-[clamp(8px,1vw,10px)]">
                              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                              {"\u0A38\u0A2E\u0A3E\u0A02"}
                            </p>
                            <p className="mt-1 block w-full min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-center text-[clamp(8px,1vw,10px)] leading-tight">{formatShortEventTime(draft.time)}</p>
                          </div>
                        )}
                        {draft.venue && (
                          <div className="flex min-w-0 flex-1 flex-col items-center justify-start self-stretch rounded-md border border-blue-700 bg-blue-600 h-[42px] min-w-0 px-1 py-0.5 text-white">
                            <p className="flex items-center justify-center gap-1 text-[clamp(8px,1vw,10px)]">
                              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2" /></svg>
                              {"\u0A25\u0A3E\u0A02"}
                            </p>
                            <p className="mt-1 block w-full min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-center text-[clamp(8px,1vw,10px)] leading-tight">{draft.venue}</p>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="absolute bottom-[8%] right-[2%] z-10 flex h-[39%] w-[40%] flex-col items-center justify-end">
                      {mainPhoto ? (
                        (!generatedPhotosIntegrated || activeDailyPoster) ? (<img src={mainPhoto} alt="Main leader" className="min-h-0 w-full flex-1 object-contain object-bottom" />) : null
                      ) : (
                        <span className="flex min-h-0 flex-1 items-center justify-center px-2 text-center text-[clamp(8px,1.5vw,12px)] font-black text-slate-400">ADD MAIN PHOTO</span>
                      )}
                      <div className="relative z-20 -mt-[7%] mr-[-5%] w-[86%] self-end bg-red-800 px-1 py-0.5 text-center text-white" style={{ clipPath: "polygon(3% 8%, 97% 0%, 100% 85%, 94% 100%, 0% 90%)" }}>
                        <p className="break-words text-[clamp(8px,1.4vw,11px)] font-black leading-tight">{draft.name || "Leader name"}</p>
                        <p className="mt-0.5 break-words text-[clamp(6px,1.1vw,8px)] font-bold leading-tight">{draft.designation || "Designation"}</p>
                      </div>
                    </div>
                  </div>
                </div>
                ) : (
                  <div className="flex min-h-0 flex-1 items-center justify-center bg-white px-6 text-center">
                    <div className="max-w-xs">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white"><Image src="/sps-logo.png" alt="Safri Poster Studio" width={56} height={56} className="h-full w-full object-contain" /></span>
                      <h3 className="mt-4 text-lg font-black text-slate-900">Your poster preview will appear here</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-500">Enter your poster details and click Generate Poster. The app header, party branding and footer remain fixed.</p>
                    </div>
                  </div>
                )}


                <div className="flex h-[11%] shrink-0 items-center justify-center bg-gradient-to-r from-green-800 via-green-700 to-green-900 px-4 text-center text-white">
                  <div>
                    <p className="text-[clamp(8px,1.9vw,14px)] font-black uppercase tracking-[0.04em]">{draft.partyName}</p>
                    <p className="mt-1 text-[clamp(6px,1.25vw,10px)] font-bold uppercase tracking-[0.14em]">Together for our people</p>
                  </div>
                </div>
              </div>
            </div>
            <p className="mx-auto mt-4 max-w-[560px] text-center text-xs leading-5 text-slate-500">Your saved profile details are used automatically. The AI response controls the central content and visual direction.</p>
            {generated && (
              <div className="mx-auto mt-5 flex max-w-[560px] flex-wrap justify-center gap-3">
                <button type="button" onClick={sharePoster} disabled={!mainPhoto || !draft.name.trim()} className="rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-extrabold text-emerald-800 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40">Share Poster</button>
                <button type="button" onClick={downloadPoster} disabled={!mainPhoto || !draft.name.trim()} className="rounded-xl border border-transparent bg-gradient-to-r from-emerald-700 via-green-600 to-teal-500 px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40">Download PNG</button>
                <button type="button" onClick={generatePoster} disabled={generating || !purpose.trim()} className="rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-sm font-extrabold text-indigo-800 transition hover:border-indigo-300 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40">{generating ? "Generating..." : "Regenerate Design"}</button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
