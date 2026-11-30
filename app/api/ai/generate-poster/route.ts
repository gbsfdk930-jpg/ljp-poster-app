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
    const body = await request.json();

    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Please sign in to use AI Poster." },
        { status: 401 }
      );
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
        console.error("AI poster Pro grant query failed:", {
          code: grantError.code,
          message: grantError.message,
          details: grantError.details,
          hint: grantError.hint,
        });
        return NextResponse.json(
          { error: "Unable to verify Pro access." },
          { status: 500 }
        );
      }

      if (!grants?.length) {
        return NextResponse.json(
          { error: "AI Poster generation requires Pro access." },
          { status: 403 }
        );
      }
    }

    const {
      occasion,
      templateId = "political",
      language = "English",
      partyName = "",
      stateName = "",
      userRequest = "",
    } = body;

    if (!occasion && !userRequest) {
      return NextResponse.json(
        { error: "Occasion or request is required." },
        { status: 400 }
      );
    }

    const prompt = `
You are the creative director for a general-purpose AI Poster Studio.

Create professional poster CONTENT and a visual DESIGN PLAN for any topic the user requests, including business promotions, shop advertisements, product launches, birthdays, weddings, community events, celebrations, education, awareness campaigns, social events, and political or festival posters.

User request: ${userRequest || occasion || "Create a professional poster"}
STRICT RECIPIENT NAME RULES:
- Use a recipient name for a wish or greeting only when the user explicitly types that name in the main creative prompt (the prompt field inside userRequest).
- Example: if the creative prompt says 'birthday wishes poster bna do name Adil', address the birthday greeting to Adil.
- Never use userDetails.name or userDetails.designation as the recipient name. Those belong only to the sender's separate name/designation plate.
- Never take a recipient name from an uploaded person's face, photo, or filename.
- If the creative prompt contains no explicit recipient name, write the greeting without a person's name. Never guess or invent one.
Optional category: ${templateId || "general"}
Requested language: ${language || "English"}
Optional party or organization: ${partyName || "Not specified"}
Optional region: ${stateName || "Not specified"}
Optional occasion: ${occasion || "Not specified"}

Return ONLY valid JSON with this exact structure:
{
  "headline": "",
  "message": "",
  "shortMessage": "",
  "caption": "",
  "designPlan": {
    "decorationStyle": "minimal",
    "primaryColor": "#173B67",
    "accentColor": "#E8C875",
    "textColor": "#FFFFFF",
    "messageAlignment": "center",
    "headlineX": 50,
    "headlineY": 12,
    "headlineWidth": 86,
    "messageX": 25,
    "messageY": 52,
    "messageWidth": 42,
    "photoX": 75,
    "photoY": 47,
    "photoWidth": 38,
    "photoHeight": 55,
    "detailsX": 75,
    "detailsY": 82,
    "detailsWidth": 46
  }
}

Rules:
- Treat the user's request as the main creative brief. Do not assume every poster is political or festival-related.
- Match the requested topic, audience, purpose, mood, and language.
- For Punjabi, write every user-facing text field in natural Punjabi using Gurmukhi script only. Do not use Roman Punjabi, Devanagari, or unnecessary Hindi vocabulary.
- For Hindi, write every user-facing text field in natural Hindi using Devanagari script only. Do not use Roman Hindi or Punjabi vocabulary.
- For English, write every user-facing text field in natural, grammatically correct English only. Do not mix Punjabi or Hindi.
- Keep headline, message, shortMessage, and caption consistently in the exact requested language and script. Never mix languages within a sentence.
- Keep message to 3–5 concise lines suitable for a poster. Keep shortMessage to 2–3 concise lines, preserving the main meaning without adding new facts.
- If the requested language is Punjabi, write all user-facing poster text in natural Punjabi using Gurmukhi script only. Do not use Devanagari script or mix in Hindi vocabulary when a natural Punjabi expression exists.
- Keep the main poster message concise and suitable for the available poster space, normally 4–6 short visible lines. Keep shortMessage even shorter, normally 2–3 short lines. Avoid long paragraphs and unnecessary repetition.
- Keep headline, message, shortMessage, and caption in the requested language and its appropriate script.
- Write a strong, concise headline, useful poster message, short alternative message, and shareable caption.
- Choose a coordinated, readable color palette appropriate to the topic and design.
- Choose a suitable decoration style: elegant, festive, minimal, or traditional.
- Act as an experienced professional poster designer. Design the entire central poster body, not just the background. The application fixes only the app header, tricolour divider, and green footer; all content inside the central artwork area must be composed for the current user request.
- Independently choose headline, greeting (only when requested or appropriate), message, supplied photo, and personal details positions and sizes for EACH poster. Do not reuse a default composition as a design decision. Consider the actual headline and message lengths, number of lines, photo aspect ratio, and available central artwork area.
- Explicitly calculate headlineX, headlineY, headlineWidth, messageX, messageY, messageWidth, photoX, photoY, photoWidth, photoHeight, detailsX, detailsY, and detailsWidth for the current poster. Return valid numeric percentages that keep every element within the central artwork area. Avoid overlap between text, photo, greeting, and personal details. Leave enough bottom space above the fixed footer.
- Place a supplied photo as an ordinary image without requiring transparency or background removal. Choose a fitting size and position; preserve the original image content. Never assume the photo has a transparent background.
- If the user requests a greeting, include it in the headline/message content or a clearly allocated text area without overlapping other elements. Do not invent a greeting when the user did not request one and the prompt does not call for it.
- The frontend renders the design plan you return. Therefore, return coordinates deliberately tailored to this exact poster instead of relying on example/default coordinates. The application controls the fixed header, tricolour divider, and green footer; design only the central artwork and editable content.
- Do not invent names, prices, discounts, dates, addresses, contact details, qualifications, achievements, endorsements, or factual claims. Use only details supplied by the user.
- Do not create fake testimonials, guarantees, or misleading promotional claims.
- Do not put placeholders for missing personal details in the headline or message.
- Use only the numeric position and size fields defined in the JSON schema. Do not return or rely on extra fields such as greetingPosition, messagePosition, photoPosition, or photoSize.
- Keep decorationStyle to elegant, festive, minimal, or traditional, and messageAlignment to center or left.
- Keep headlineX between 12 and 88; headlineY between 2 and 42; headlineWidth between 35 and 96.
- Keep messageX between 5 and 65; messageY between 20 and 85; messageWidth between 25 and 65.
- Keep photoX between 35 and 90; photoY between 25 and 65; photoWidth between 20 and 60; photoHeight between 25 and 65.
- Keep detailsX between 35 and 90; detailsY between 65 and 90; detailsWidth between 25 and 65.
- Return valid six-digit hex colors for primaryColor, accentColor, and textColor.
- Return valid JSON only, without Markdown fences or extra commentary.
`;

    const response = await openai.responses.create({
      model: "gpt-5-mini",
      reasoning: { effort: "low" },
      text: { format: { type: "json_object" } },
      input: prompt,
    });

    const text = response.output_text.trim();

    let content;

    try {
      content = JSON.parse(text);
    } catch (parseError) {
      console.error("AI poster response JSON parse failed:", {
        error: parseError instanceof Error ? parseError.message : "Unknown parse error",
        outputLength: text.length,
      });
      return NextResponse.json(
        { error: "AI returned invalid poster content." },
        { status: 500 }
      );
    }

    const rawPlan = content?.designPlan || {};
    const allowedDecorationStyles = ["elegant", "festive", "minimal", "traditional"];
    const allowedAlignments = ["center", "left"];
    const isHexColor = (value: unknown) =>
      typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
    const boundedNumber = (value: unknown, fallback: number, min: number, max: number) => {
      if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
      return Math.min(max, Math.max(min, value));
    };

    content.designPlan = {
      decorationStyle: allowedDecorationStyles.includes(rawPlan.decorationStyle)
        ? rawPlan.decorationStyle : "minimal",
      primaryColor: isHexColor(rawPlan.primaryColor) ? rawPlan.primaryColor : "#173B67",
      accentColor: isHexColor(rawPlan.accentColor) ? rawPlan.accentColor : "#E8C875",
      textColor: isHexColor(rawPlan.textColor) ? rawPlan.textColor : "#FFFFFF",
      messageAlignment: allowedAlignments.includes(rawPlan.messageAlignment)
        ? rawPlan.messageAlignment : "center",
      headlineX: boundedNumber(rawPlan.headlineX, 50, 12, 88),
      headlineY: boundedNumber(rawPlan.headlineY, 12, 2, 42),
      headlineWidth: boundedNumber(rawPlan.headlineWidth, 86, 35, 96),
      messageX: boundedNumber(rawPlan.messageX, 25, 5, 65),
      messageY: boundedNumber(rawPlan.messageY, 52, 20, 85),
      messageWidth: boundedNumber(rawPlan.messageWidth, 42, 25, 65),
      photoX: boundedNumber(rawPlan.photoX, 75, 35, 90),
      photoY: boundedNumber(rawPlan.photoY, 47, 25, 65),
      photoWidth: boundedNumber(rawPlan.photoWidth, 38, 20, 60),
      photoHeight: boundedNumber(rawPlan.photoHeight, 55, 25, 65),
      detailsX: boundedNumber(rawPlan.detailsX, 75, 35, 90),
      detailsY: boundedNumber(rawPlan.detailsY, 82, 65, 90),
      detailsWidth: boundedNumber(rawPlan.detailsWidth, 46, 25, 65),
    };

    return NextResponse.json({
      success: true,
      content,
    });
  } catch (error) {
    console.error("AI poster generation error:", error);

    return NextResponse.json(
      { error: "Unable to generate AI poster content." },
      { status: 500 }
    );
  }
}
