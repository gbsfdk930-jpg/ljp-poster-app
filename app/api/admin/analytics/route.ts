import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      profileError ||
      !profile ||
      profile.role !== "admin"
    ) {
      console.error("Admin analytics access denied.");

      return NextResponse.json(
        { error: "Forbidden." },
        {
          status: 403,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    const { data: events, error: eventsError } =
      await supabaseAdmin
        .from("analytics_events")
        .select(
          "user_id, event_name, party_id, state_id, language, occasion, template_id, background, created_at"
        )
        .order("created_at", {
          ascending: true,
        });

    if (eventsError) {
      console.error(
        "Admin analytics query failed:",
        eventsError
      );

      return NextResponse.json(
        { error: "Unable to load analytics." },
        { status: 500 }
      );
    }

    const rows = events || [];

    const countBy = (
      key:
        | "party_id"
        | "state_id"
        | "language"
        | "occasion"
        | "template_id"
        | "background"
    ) => {
      const counts: Record<string, number> = {};

      for (const row of rows) {
        const value = row[key];

        if (!value) continue;

        counts[value] =
          (counts[value] || 0) + 1;
      }

      return Object.entries(counts)
        .map(([name, count]) => ({
          name,
          count,
        }))
        .sort((a, b) => b.count - a.count);
    };

    const eventCounts: Record<string, number> = {};

    for (const row of rows) {
      eventCounts[row.event_name] =
        (eventCounts[row.event_name] || 0) + 1;
    }

    const uniqueUsers = new Set(
      rows
        .map((row) => row.user_id)
        .filter(Boolean)
    );

    const dailyCounts: Record<string, number> = {};

    for (const row of rows) {
      const date = row.created_at.slice(0, 10);

      dailyCounts[date] =
        (dailyCounts[date] || 0) + 1;
    }

    const dailyUsage = Object.entries(dailyCounts)
      .map(([date, count]) => ({
        date,
        count,
      }))
      .sort((a, b) =>
        a.date.localeCompare(b.date)
      );

    return NextResponse.json({
      success: true,

      totals: {
        totalUsers: uniqueUsers.size,
        totalEvents: rows.length,
        postersSaved:
          eventCounts.poster_saved || 0,
        downloads:
          eventCounts.poster_downloaded || 0,
        shares:
          eventCounts.poster_shared || 0,
        aiGenerations:
          eventCounts.ai_generate || 0,
        appOpens:
          eventCounts.app_open || 0,
      },

      eventCounts,

      partyUsage: countBy("party_id"),
      stateUsage: countBy("state_id"),
      languageUsage: countBy("language"),
      occasionUsage: countBy("occasion"),
      templateUsage: countBy("template_id"),
      backgroundUsage: countBy("background"),

      dailyUsage,
    });
  } catch (error) {
    console.error(
      "Admin analytics API error:",
      error
    );

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
