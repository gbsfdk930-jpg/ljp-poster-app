import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { isProAccess } from "@/lib/access";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { isPro: false, error: "Please sign in." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("subscription_status, trial_ends_at")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      return NextResponse.json(
        { error: "Unable to verify Pro access." },
        { status: 500 }
      );
    }

    if (
      profile &&
      isProAccess(profile.subscription_status, profile.trial_ends_at)
    ) {
      return NextResponse.json(
        { isPro: true, accessType: "subscription" },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const now = new Date().toISOString();

    const { data: grants, error: grantError } = await supabaseAdmin
      .from("complimentary_pro_grants")
      .select("access_type")
      .eq("user_id", user.id)
      .is("revoked_at", null)
      .lte("starts_at", now)
      .or(`ends_at.is.null,ends_at.gt.${now}`)
      .limit(1);

    if (grantError) {
      return NextResponse.json(
        { error: "Unable to verify complimentary Pro access." },
        { status: 500 }
      );
    }

    const grant = grants?.[0];

    return NextResponse.json(
      {
        isPro: Boolean(grant),
        accessType: grant?.access_type ?? null,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to verify Pro access." },
      { status: 500 }
    );
  }
}
