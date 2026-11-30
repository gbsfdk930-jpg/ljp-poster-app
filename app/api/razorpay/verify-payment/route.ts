import { NextResponse } from "next/server";
import crypto from "crypto";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      razorpay_payment_id,
      razorpay_subscription_id,
      razorpay_signature,
    } = body;

    if (
      !razorpay_payment_id ||
      !razorpay_subscription_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        { error: "Missing payment details" },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpay_subscription_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { error: subscriptionError } = await supabase
      .from("subscriptions")
      .update({
        razorpay_payment_id,
        status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .eq("razorpay_subscription_id", razorpay_subscription_id);

    if (subscriptionError) {
      console.error("Subscription update error:", subscriptionError);

      return NextResponse.json(
        { error: "Could not update subscription" },
        { status: 500 }
      );
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        subscription_status: "active",
      })
      .eq("id", user.id);

    if (profileError) {
      console.error("Profile update error:", profileError);

      return NextResponse.json(
        { error: "Could not activate account" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Payment verification error:", error);

    return NextResponse.json(
      { error: "Unable to verify payment" },
      { status: 500 }
    );
  }
}
