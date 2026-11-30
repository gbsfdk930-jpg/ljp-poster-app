import { NextResponse } from "next/server";
import { isProAccess } from "@/lib/access";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function getIndiaDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function GET(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return json({ error: "Please sign in." }, 401);
    }

    const workspace = new URL(request.url).searchParams.get("workspace");

    if (workspace !== "political_pro" && workspace !== "sps_studio") {
      return json({ error: "A valid workspace is required." }, 400);
    }

    const { data: settings, error: settingsError } = await supabaseAdmin
      .from("daily_poster_workspace_settings")
      .select("daily_poster_enabled")
      .eq("user_id", user.id)
      .eq("workspace", workspace)
      .maybeSingle();

    if (settingsError) {
      return json({ error: "Unable to check Daily Poster settings." }, 500);
    }

    if (!settings?.daily_poster_enabled) {
      return json({
        success: true,
        workspace,
        posters: [],
        message: "Daily Poster is disabled for this workspace.",
      });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("subscription_status, trial_ends_at")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return json({ error: "Unable to verify account access." }, 500);
    }

    let hasProAccess = isProAccess(
      profile.subscription_status,
      profile.trial_ends_at
    );

    if (!hasProAccess) {
      const now = new Date().toISOString();

      const { data: grants, error: grantError } = await supabaseAdmin
        .from("complimentary_pro_grants")
        .select("user_id")
        .eq("user_id", user.id)
        .is("revoked_at", null)
        .lte("starts_at", now)
        .or(`ends_at.is.null,ends_at.gt.${now}`)
        .limit(1);

      if (grantError) {
        return json({ error: "Unable to verify Pro access." }, 500);
      }

      hasProAccess = Boolean(grants?.length);
    }

    if (!hasProAccess) {
      return json({ error: "Pro access is required." }, 403);
    }

    const posterDate = getIndiaDate();

    const { data: deliveries, error: deliveryError } = await supabaseAdmin
      .from("daily_poster_deliveries")
      .select("id, campaign_id, poster_date, status, image_url")
      .eq("user_id", user.id)
      .eq("workspace", workspace)
      .eq("poster_date", posterDate);

    if (deliveryError) {
      return json({ error: "Unable to load Daily Poster deliveries." }, 500);
    }

    const campaignIds = [
      ...new Set((deliveries ?? []).map((delivery) => delivery.campaign_id)),
    ];

    if (!campaignIds.length) {
      return json({
        success: true,
        workspace,
        date: posterDate,
        posters: [],
        message: "No Daily Poster is available today.",
      });
    }

    const { data: campaigns, error: campaignError } = await supabaseAdmin
      .from("daily_poster_campaigns")
      .select(
        "id, poster_date, occasion_name, title, message, status, occasion_verified_at"
      )
      .in("id", campaignIds)
      .eq("poster_date", posterDate)
      .eq("status", "published");

    if (campaignError) {
      return json({ error: "Unable to verify today's poster campaigns." }, 500);
    }

    const campaignById = new Map(
      (campaigns ?? []).map((campaign) => [campaign.id, campaign])
    );

    const posters = (
      await Promise.all(
        (deliveries ?? []).map(async (delivery) => {
          const campaign = campaignById.get(delivery.campaign_id);
          const imagePath = delivery.image_url;

          if (
            !campaign ||
            !campaign.occasion_verified_at ||
            typeof imagePath !== "string" ||
            !imagePath.trim() ||
            imagePath.startsWith("/") ||
            imagePath.includes("..") ||
            imagePath.startsWith("http://") ||
            imagePath.startsWith("https://")
          ) {
            return null;
          }

          const { data: signedImage, error: signedImageError } =
            await supabaseAdmin.storage
              .from("daily-posters")
              .createSignedUrl(imagePath, 60 * 60);

          if (signedImageError || !signedImage?.signedUrl) {
            return null;
          }

          return {
            deliveryId: delivery.id,
            campaignId: campaign.id,
            date: campaign.poster_date,
            occasion: campaign.occasion_name,
            title: campaign.title,
            message: campaign.message,
            imageUrl: signedImage.signedUrl,
            status: "available",
          };
        })
      )
    ).filter((poster) => poster !== null);

    return json({
      success: true,
      workspace,
      date: posterDate,
      posters,
      message: posters.length
        ? "Verified Daily Posters are available."
        : "No verified Daily Poster is available today.",
    });
  } catch {
    return json({ error: "Unable to load Daily Posters." }, 500);
  }
}