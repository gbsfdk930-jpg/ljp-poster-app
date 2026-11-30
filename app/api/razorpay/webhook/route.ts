import { NextResponse } from "next/server";
import crypto from "crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing webhook signature" },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(body)
      .digest("hex");

    if (expectedSignature !== signature) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 400 }
      );
    }

    const event = JSON.parse(body);
    const subscription = event.payload?.subscription?.entity;

    if (!subscription?.id) {
      return NextResponse.json({ received: true });
    }

    const statusMap: Record<string, string> = {
      activated: "active",
      authenticated: "active",
      charged: "active",
      resumed: "active",
      pending: "pending",
      paused: "paused",
      halted: "halted",
      cancelled: "cancelled",
      completed: "completed",
    };

    const newStatus = statusMap[event.event];

    if (!newStatus) {
      return NextResponse.json({ received: true });
    }

    const { data: existingSubscription, error: findError } =
      await supabaseAdmin
        .from("subscriptions")
        .select("user_id")
        .eq("razorpay_subscription_id", subscription.id)
        .single();

    if (findError || !existingSubscription) {
      console.error("Subscription not found:", subscription.id);

      return NextResponse.json(
        { error: "Subscription not found" },
        { status: 404 }
      );
    }

    const { error: updateError } = await supabaseAdmin
      .from("subscriptions")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("razorpay_subscription_id", subscription.id);

    if (updateError) {
      console.error("Subscription update error:", updateError);

      return NextResponse.json(
        { error: "Could not update subscription" },
        { status: 500 }
      );
    }

    const profileStatus =
      newStatus === "active" ? "active" : newStatus;

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({
        subscription_status: profileStatus,
      })
      .eq("id", existingSubscription.user_id);

    if (profileError) {
      console.error("Profile update error:", profileError);

      return NextResponse.json(
        { error: "Could not update profile" },
        { status: 500 }
      );
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);

    return NextResponse.json(
      { error: "Unable to process webhook" },
      { status: 500 }
    );
  }
}
