import { NextResponse } from "next/server";
import { getRazorpay } from "@/lib/razorpay";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export async function POST() {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const subscription = await getRazorpay().subscriptions.create({
      plan_id: process.env.RAZORPAY_PLAN_ID!,
      total_count: 12,
    });

    const { error: dbError } = await supabase
      .from("subscriptions")
      .insert({
        user_id: user.id,
        razorpay_subscription_id: subscription.id,
        plan_name: "India Political Poster Studio Pro",
        status: subscription.status,
      });

    if (dbError) {
      console.error("Subscription database error:", dbError);

      return NextResponse.json(
        { error: "Subscription created but could not be saved" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      id: subscription.id,
      status: subscription.status,
    });
  } catch (error) {
    console.error("Razorpay subscription error:", error);

    return NextResponse.json(
      { error: "Unable to create subscription" },
      { status: 500 }
    );
  }
}
