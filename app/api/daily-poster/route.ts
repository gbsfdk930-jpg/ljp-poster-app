import { isProAccess } from "@/lib/access";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { generateDailyPosterArtwork } from "@/lib/daily-poster-ai";
import { setVapidDetails, sendNotification } from "web-push";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!secret || authorization !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dryRun = new URL(request.url).searchParams.get("dry_run") === "1";

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
  const vapidSubject = process.env.VAPID_SUBJECT;
  let pushConfigurationReady = false;

  if (vapidPublicKey && vapidPrivateKey && vapidSubject) {
    try {
      setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
      pushConfigurationReady = true;
    } catch (error) {
      console.error("Daily Poster VAPID configuration failed:", error);
    }
  }
  const posterDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const { data: campaigns, error: campaignError } = await supabaseAdmin
    .from("daily_poster_campaigns")
    .select("id, poster_date, occasion_name, title, message, status, occasion_verified_at")
    .eq("poster_date", posterDate)
    .eq("status", "published")
    .not("occasion_verified_at", "is", null)
    .order("occasion_name");

  if (campaignError) {
    return Response.json({ error: "Unable to check today's campaigns." }, { status: 500 });
  }

  if (!campaigns?.length && !dryRun) {
    return Response.json({
      date: posterDate,
      message: "No published campaigns for today; no deliveries queued.",
      queued: 0,
    });
  }

  const { data: settings, error: settingsError } = await supabaseAdmin
    .from("daily_poster_workspace_settings")
    .select("user_id, workspace, notifications_enabled")
    .eq("daily_poster_enabled", true);

  if (settingsError) {
    return Response.json({ error: "Unable to load Daily Poster settings." }, { status: 500 });
  }

  const enabledSettings = (settings ?? []).filter(
    (setting) => setting.workspace === "political_pro" || setting.workspace === "sps_studio"
  );

  if (!enabledSettings.length) {
    return Response.json({
      date: posterDate,
      campaigns: campaigns.length,
      message: "No workspaces have Daily Poster enabled; no deliveries queued.",
      queued: 0,
    });
  }

  const { data: profiles, error: profilesError } = await supabaseAdmin
    .from("profiles")
    .select("id, subscription_status, trial_ends_at");

  if (profilesError) {
    return Response.json({ error: "Unable to load user access records." }, { status: 500 });
  }

  const now = new Date().toISOString();
  const eligibleUserIds = new Set<string>();

  for (const profile of profiles ?? []) {
    let eligible = isProAccess(profile.subscription_status, profile.trial_ends_at);

    if (!eligible) {
      const { data: grants, error: grantError } = await supabaseAdmin
        .from("complimentary_pro_grants")
        .select("user_id")
        .eq("user_id", profile.id)
        .is("revoked_at", null)
        .lte("starts_at", now)
        .or(`ends_at.is.null,ends_at.gt.${now}`)
        .limit(1);

      if (grantError) {
        return Response.json({ error: "Unable to verify Pro grants." }, { status: 500 });
      }

      eligible = Boolean(grants?.length);
    }

    if (eligible) eligibleUserIds.add(profile.id);
  }

  const eligibleSettings = enabledSettings.filter(
    (setting) => eligibleUserIds.has(setting.user_id)
  );

  if (dryRun) {
    const politicalSettings = eligibleSettings.filter(
      (setting) => setting.workspace === "political_pro"
    );
    const spsSettings = eligibleSettings.filter(
      (setting) => setting.workspace === "sps_studio"
    );

    return Response.json({
      dryRun: true,
      date: posterDate,
      campaigns: campaigns.length,
      eligibleUsers: eligibleUserIds.size,
      enabledWorkspaceUsers: eligibleSettings.length,
      workspaces: {
        political_pro: {
          eligibleUsers: politicalSettings.length,
          notificationOptInUsers: politicalSettings.filter(
            (setting) => setting.notifications_enabled === true
          ).length,
        },
        sps_studio: {
          eligibleUsers: spsSettings.length,
          notificationOptInUsers: spsSettings.filter(
            (setting) => setting.notifications_enabled === true
          ).length,
        },
      },
      message: "Dry run only. No artwork generated, no delivery records changed, and no notifications sent.",
    });
  }

  if (!eligibleSettings.length) {
    return Response.json({
      date: posterDate,
      campaigns: campaigns.length,
      eligibleUsers: eligibleUserIds.size,
      message: "No eligible users have an enabled workspace; no deliveries queued.",
      queued: 0,
    });
  }

  let deliveryRowsSubmitted = 0;
  let artworkGenerated = 0;
  let artworkReused = 0;
  let pushSent = 0;
  let pushFailed = 0;
  let pushSkipped = 0;

  for (const campaign of campaigns) {
    for (const workspace of ["political_pro", "sps_studio"] as const) {
      const workspaceSettings = eligibleSettings.filter(
        (setting) => setting.workspace === workspace
      );

      if (!workspaceSettings.length) continue;

      const imagePath = `daily/${posterDate}/${campaign.id}/${workspace}.png`;

      // Reuse existing artwork on cron retries to avoid duplicate AI costs.
      const { data: existingArtwork } = await supabaseAdmin.storage
        .from("daily-posters")
        .download(imagePath);

      if (existingArtwork) {
        artworkReused++;
      } else {
        let artwork: Buffer;

        try {
          artwork = await generateDailyPosterArtwork({
            occasionName: campaign.occasion_name,
            campaignTitle: campaign.title,
            campaignMessage: campaign.message,
            workspace,
          });
        } catch (error) {
          console.error("Daily Poster AI generation failed:", {
            campaignId: campaign.id,
            workspace,
            error,
          });

          return Response.json(
            {
              error: "Unable to generate Daily Poster artwork.",
              campaignId: campaign.id,
              workspace,
            },
            { status: 500 },
          );
        }

        const { error: uploadError } = await supabaseAdmin.storage
          .from("daily-posters")
          .upload(imagePath, artwork, {
            contentType: "image/png",
            upsert: true,
          });

        if (uploadError) {
          console.error("Daily Poster artwork upload failed:", uploadError);

          return Response.json(
            {
              error: "Unable to save Daily Poster artwork.",
              campaignId: campaign.id,
              workspace,
            },
            { status: 500 },
          );
        }

        artworkGenerated++;
      }

      const userIds = workspaceSettings.map((setting) => setting.user_id);

      const rows = workspaceSettings.map((setting) => ({
        user_id: setting.user_id,
        campaign_id: campaign.id,
        workspace,
        poster_date: campaign.poster_date,
        image_url: imagePath,
        status: "pending" as const,
      }));

      const { error: deliveryError } = await supabaseAdmin
        .from("daily_poster_deliveries")
        .upsert(rows, {
          onConflict: "user_id,campaign_id,workspace",
          ignoreDuplicates: true,
        });

      if (deliveryError) {
        console.error("Daily Poster delivery queue failed:", deliveryError);

        return Response.json(
          { error: "Unable to queue daily deliveries." },
          { status: 500 },
        );
      }

      // Also attach the artwork path to existing rows from an earlier run.
      const { error: updateError } = await supabaseAdmin
        .from("daily_poster_deliveries")
        .update({ image_url: imagePath })
        .eq("campaign_id", campaign.id)
        .eq("workspace", workspace)
        .in("user_id", userIds);

      if (updateError) {
        console.error("Daily Poster delivery image update failed:", updateError);

        return Response.json(
          { error: "Unable to attach artwork to daily deliveries." },
          { status: 500 },
        );
      }

      // Push notifications are optional and never block poster delivery.
      const notificationUserIds = Array.from(
        new Set(
          workspaceSettings
            .filter((setting) => setting.notifications_enabled === true)
            .map((setting) => setting.user_id)
        )
      );

      if (pushConfigurationReady && notificationUserIds.length > 0) {
        const { data: subscriptions, error: subscriptionsError } = await supabaseAdmin
          .from("daily_poster_push_subscriptions")
          .select("id, user_id, endpoint, p256dh, auth_key, is_active")
          .in("user_id", notificationUserIds)
          .eq("is_active", true);

        if (subscriptionsError) {
          console.error("Daily Poster subscriptions lookup failed:", subscriptionsError);
          pushFailed++;
        } else if (subscriptions?.length) {
          const { data: deliveries, error: deliveriesError } = await supabaseAdmin
            .from("daily_poster_deliveries")
            .select("id, user_id")
            .eq("campaign_id", campaign.id)
            .eq("workspace", workspace)
            .in("user_id", notificationUserIds);

          if (deliveriesError) {
            console.error("Daily Poster notification delivery lookup failed:", deliveriesError);
            pushFailed++;
          } else {
            for (const delivery of deliveries ?? []) {
              const userSubscriptions = subscriptions.filter(
                (subscription) => subscription.user_id === delivery.user_id
              );

              for (const subscription of userSubscriptions) {
                const deliveryId = String(delivery.id);

                const { data: existingLog, error: logReadError } = await supabaseAdmin
                  .from("daily_poster_push_logs")
                  .select("status, updated_at")
                  .eq("delivery_id", deliveryId)
                  .eq("subscription_id", subscription.id)
                  .maybeSingle();

                if (logReadError) {
                  console.error("Daily Poster push log lookup failed:", logReadError);
                  pushFailed++;
                  continue;
                }

                if (existingLog?.status === "sent") {
                  pushSkipped++;
                  continue;
                }

                if (
                  existingLog?.status === "pending" &&
                  Date.now() - new Date(existingLog.updated_at).getTime() < 15 * 60 * 1000
                ) {
                  pushSkipped++;
                  continue;
                }

                const logPayload = {
                  delivery_id: deliveryId,
                  subscription_id: subscription.id,
                  workspace,
                  status: "pending",
                  updated_at: new Date().toISOString(),
                };

                let logError;

                if (existingLog) {
                  const result = await supabaseAdmin
                    .from("daily_poster_push_logs")
                    .update(logPayload)
                    .eq("delivery_id", deliveryId)
                    .eq("subscription_id", subscription.id);

                  logError = result.error;
                } else {
                  const result = await supabaseAdmin
                    .from("daily_poster_push_logs")
                    .insert(logPayload);

                  logError = result.error;
                }

                if (logError) {
                  if (logError.code === "23505") {
                    pushSkipped++;
                  } else {
                    console.error("Daily Poster push log write failed:", logError);
                    pushFailed++;
                  }
                  continue;
                }

                const notificationPayload = JSON.stringify({
                  title: campaign.occasion_name || "Daily Poster",
                  body: campaign.title || campaign.message || "Your special-day poster is ready.",
                  icon: "/sps-logo.png",
                  badge: "/sps-logo.png",
                  tag: "daily-poster-" + deliveryId,
                  data: {
                    url: workspace === "political_pro" ? "/political-pro" : "/poster-maker",
                  },
                });

                try {
                  await sendNotification(
                    {
                      endpoint: subscription.endpoint,
                      keys: {
                        p256dh: subscription.p256dh,
                        auth: subscription.auth_key,
                      },
                    },
                    notificationPayload
                  );

                  const { error: sentLogError } = await supabaseAdmin
                    .from("daily_poster_push_logs")
                    .update({
                      status: "sent",
                      sent_at: new Date().toISOString(),
                      error_message: null,
                      updated_at: new Date().toISOString(),
                    })
                    .eq("delivery_id", deliveryId)
                    .eq("subscription_id", subscription.id);

                  if (sentLogError) {
                    console.error("Daily Poster sent-log update failed:", sentLogError);
                    pushFailed++;
                  } else {
                    pushSent++;
                  }
                } catch (error) {
                  const statusCode =
                    typeof error === "object" && error !== null && "statusCode" in error
                      ? Number(error.statusCode)
                      : 0;

                  const errorMessage =
                    error instanceof Error ? error.message.slice(0, 1000) : "Push delivery failed.";

                  console.error("Daily Poster push send failed:", {
                    deliveryId,
                    subscriptionId: subscription.id,
                    statusCode,
                    error: errorMessage,
                  });

                  await supabaseAdmin
                    .from("daily_poster_push_logs")
                    .update({
                      status: "failed",
                      error_message: errorMessage,
                      updated_at: new Date().toISOString(),
                    })
                    .eq("delivery_id", deliveryId)
                    .eq("subscription_id", subscription.id);

                  if (statusCode === 404 || statusCode === 410) {
                    await supabaseAdmin
                      .from("daily_poster_push_subscriptions")
                      .update({
                        is_active: false,
                        updated_at: new Date().toISOString(),
                      })
                      .eq("id", subscription.id);
                  }

                  pushFailed++;
                }
              }
            }
          }
        }
      } else if (!pushConfigurationReady) {
        // Push is not configured yet; poster generation and delivery still continue.
        pushSkipped++;
      }
      deliveryRowsSubmitted += rows.length;
    }
  }

  return Response.json({
    date: posterDate,
    campaigns: campaigns.length,
    eligibleUsers: eligibleUserIds.size,
    enabledWorkspaceUsers: eligibleSettings.length,
    deliveryRowsSubmitted,
    artworkGenerated,
    artworkReused,
    pushConfigurationReady,
    pushSent,
    pushFailed,
    pushSkipped,
    message: "Daily Poster artwork generated and saved for enabled workspaces.",
  });
}
