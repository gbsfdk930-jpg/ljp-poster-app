import OpenAI from "openai";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { isProAccess } from "@/lib/access";
import { supabaseAdmin } from "@/lib/supabase-admin";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("subscription_status, trial_ends_at")
      .eq("id", user.id)
      .single();

    const hasSubscriptionAccess =
      !profileError &&
      Boolean(profile) &&
      isProAccess(profile.subscription_status, profile.trial_ends_at);

    if (!hasSubscriptionAccess) {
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
        console.error("Face direction Pro grant check failed:", grantError);
        return NextResponse.json({ error: "Unable to verify Pro access." }, { status: 500 });
      }

      if (!grants?.length) {
        return NextResponse.json({ error: "Political Pro access is required." }, { status: 403 });
      }
    }

    const body = await request.json();
    const imageDataUrl = body?.imageDataUrl;

    if (
      typeof imageDataUrl !== "string" ||
      !/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(imageDataUrl) ||
      imageDataUrl.length > 12_000_000
    ) {
      return NextResponse.json({ error: "A valid image under the size limit is required." }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "OpenAI API key is not configured." }, { status: 503 });
    }

    const response = await openai.responses.create({
      model: "gpt-4o-mini",
      text: { format: { type: "json_object" } },
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: [
                "Determine which horizontal direction the visible person's HEAD AND FACE are turned toward in the image.",
                "Return JSON only: {\"direction\":\"left|right|uncertain\",\"confidence\":0.0}.",
                "Direction is relative to the image: left means the person's nose and face point toward the image's left edge; right means they point toward the image's right edge.",
                "Use uncertain for a frontal face, hidden face, multiple unclear faces, or ambiguous head orientation.",
                "Only return left or right when the head and face orientation is clearly visible and confidence is at least 0.8.",
                "Do not infer direction from body position, clothing, or background."
              ].join(" ")
            },
            {
              type: "input_image",
              image_url: imageDataUrl,
              detail: "high"
            }
          ]
        }
      ]
    });

    const result = JSON.parse(response.output_text || "{}");
    const confidence = Number(result.confidence);
    const direction =
      (result.direction === "left" || result.direction === "right") &&
      Number.isFinite(confidence) &&
      confidence >= 0.8
        ? result.direction
        : "uncertain";

    return NextResponse.json({ direction, confidence: Number.isFinite(confidence) ? confidence : 0 });
  } catch (error) {
    console.error("Political Pro face direction analysis failed:", error);
    return NextResponse.json(
      { error: "Could not analyze photo direction." },
      { status: 500 }
    );
  }
}
