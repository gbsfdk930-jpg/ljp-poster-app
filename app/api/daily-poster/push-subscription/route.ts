import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { isProAccess } from "@/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

async function getAuthenticatedUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return json({ error: "Please sign in." }, 401);
    }

    const supabase = await createSupabaseServerClient();
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("subscription_status, trial_ends_at")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Daily Poster Pro profile check failed:", profileError);
      return json({ error: "Unable to verify Pro access." }, 500);
    }

    let hasProAccess =
      !!profile &&
      isProAccess(profile.subscription_status, profile.trial_ends_at);

    if (!hasProAccess) {
      const now = new Date().toISOString();
      const { data: grants, error: grantError } = await supabaseAdmin
        .from("complimentary_pro_grants")
        .select("id")
        .eq("user_id", user.id)
        .is("revoked_at", null)
        .lte("starts_at", now)
        .or(`ends_at.is.null,ends_at.gt.${now}`)
        .limit(1);

      if (grantError) {
        console.error("Daily Poster complimentary Pro check failed:", grantError);
        return json({ error: "Unable to verify complimentary Pro access." }, 500);
      }

      hasProAccess = Boolean(grants?.length);
    }

    if (!hasProAccess) {
      return json(
        { error: "Daily Poster notifications require active Pro access." },
        403
      );
    }
    const body = await request.json();
    const subscription = body?.subscription;

    const endpoint = subscription?.endpoint;
    const p256dh = subscription?.keys?.p256dh;
    const authKey = subscription?.keys?.auth;
    const expirationTime = subscription?.expirationTime;

    if (
      typeof endpoint !== "string" ||
      !endpoint.startsWith("https://") ||
      typeof p256dh !== "string" ||
      typeof authKey !== "string" ||
      !p256dh ||
      !authKey
    ) {
      return json({ error: "A valid browser push subscription is required." }, 400);
    }

    const { error } = await supabaseAdmin
      .from("daily_poster_push_subscriptions")
      .upsert(
        {
          user_id: user.id,
          endpoint,
          p256dh,
          auth_key: authKey,
          expiration_time:
            typeof expirationTime === "number" && Number.isFinite(expirationTime)
              ? Math.trunc(expirationTime)
              : null,
          user_agent: request.headers.get("user-agent")?.slice(0, 1000) ?? null,
          is_active: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "endpoint" }
      );

    if (error) {
      console.error("Daily Poster push subscription save failed:", error);
      return json({ error: "Unable to save push subscription." }, 500);
    }

    return json({ success: true });
  } catch (error) {
    console.error("Daily Poster push subscription POST failed:", error);
    return json({ error: "Unable to process push subscription." }, 500);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return json({ error: "Please sign in." }, 401);
    }

    const body = await request.json();
    const endpoint = body?.endpoint;

    if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
      return json({ error: "A valid subscription endpoint is required." }, 400);
    }

    const { error } = await supabaseAdmin
      .from("daily_poster_push_subscriptions")
      .delete()
      .eq("user_id", user.id)
      .eq("endpoint", endpoint);

    if (error) {
      console.error("Daily Poster push subscription delete failed:", error);
      return json({ error: "Unable to remove push subscription." }, 500);
    }

    return json({ success: true });
  } catch (error) {
    console.error("Daily Poster push subscription DELETE failed:", error);
    return json({ error: "Unable to process subscription removal." }, 500);
  }
}
