
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { isProAccess } from "@/lib/access";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return Response.json({ error: "Please sign in to generate AI artwork." }, { status: 401 });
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
      return Response.json({ error: "Unable to verify Pro access." }, { status: 500 });
    }

    if (!grants?.length) {
      return Response.json({ error: "AI artwork generation requires Pro access." }, { status: 403 });
    }
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: "The server is missing OPENAI_API_KEY. Add it to .env.local, then restart the dev server." },
      { status: 503 }
    );
  }

  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "The request body must be FormData." }, { status: 400 });
  }

  const promptValue = form.get("prompt");
  const categoryValue = form.get("category");
  const styleValue = form.get("style");
  const qualityValue = form.get("quality");
  const mainPhotoValue = form.get("mainPhoto");
  const extraPhotoValue = form.get("extraPhoto");

  const prompt = typeof promptValue === "string" ? promptValue.trim() : "";
  const category = typeof categoryValue === "string" ? categoryValue.slice(0, 60) : "Custom";
  const style = typeof styleValue === "string" ? styleValue.slice(0, 100) : "Premium editorial";
  const quality =
    qualityValue === "low" || qualityValue === "high" ? qualityValue : "medium";

  if (!prompt) {
    return Response.json({ error: "Please describe the poster you want to create." }, { status: 400 });
  }

  if (prompt.length > 12000) {
    return Response.json({ error: "Please keep the poster description under 3000 characters." }, { status: 400 });
  }

  const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

  const validatePhoto = (value: FormDataEntryValue | null, label: string): File | null => {
    if (!(value instanceof File) || value.size === 0) return null;
    if (value.size > 10 * 1024 * 1024) {
      throw new Error(`${label} must be smaller than 10 MB.`);
    }
    if (!allowedTypes.includes(value.type)) {
      throw new Error(`${label} must be a PNG, JPEG, or WebP image.`);
    }
    return value;
  };

  let mainPhoto: File | null;
  let extraPhoto: File | null;

  try {
    mainPhoto = validatePhoto(mainPhotoValue, "Main Photo");
    extraPhoto = validatePhoto(extraPhotoValue, "Extra Photo");
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Invalid uploaded photo." },
      { status: 400 }
    );
  }
  const fullPrompt = [
    "Create premium, polished central artwork for a professional poster studio.",
    `Poster category: ${category}.`,
category.toLowerCase() === "political" ? "STRICT POLITICAL MODE: Create political campaign and public-service political poster background artwork. Use civic, community, leadership and public outreach visual themes appropriate to the user's request. Do not make it look like a festival, religious celebration, birthday or commercial advertisement unless explicitly requested by the user." : category.toLowerCase() === "festival" ? "STRICT FESTIVAL MODE: Create respectful festival or cultural celebration background artwork appropriate to the user's exact request. Do not turn it into a political campaign poster." : "Follow the selected poster category and user's request precisely.",
    `Requested visual style: ${style}.`,
    `User's concept: ${prompt}`,
    mainPhoto || extraPhoto
      ? "Use each supplied photo as a separate, distinct person reference. Preserve each person's exact identity, face, original clothing, body proportions and original visible framing. Show only the body parts actually visible in each original photo: face and shoulders remain face and shoulders, half-body remains half-body, and full-body remains full-body. Never invent, extend, reconstruct or generate missing body parts, hands, legs or clothing. Do not crop, stretch or distort any part visible in the original photo; preserve aspect ratio. Make the Main Photo approximately 20% smaller than its previous/default placement while keeping its complete original visible content inside the artwork. Keep the Extra Photo at its existing approximately 15%-smaller placement and do not change its size. Do not mirror, flip, rotate, replace or duplicate either person. The Extra Photo may already have been direction-corrected by the app, so preserve its supplied orientation. Place Extra Photo on the LEFT directly below the fixed header/tricolour area. Place Main Photo in the BOTTOM-RIGHT below the message text, with a clearly visible empty gap so it never touches or overlaps the message. Keep Main Photo above the name/designation plate and footer. Never use one photo in place of the other."
      : "Create a suitable main visual for the requested topic.",
    "Create central artwork and atmosphere only, with professional composition, realistic lighting where appropriate, strong visual hierarchy, crisp details and excellent colour harmony.",
    "STRICT TEXT-FREE ARTWORK: generate visual artwork only. Do not render or invent any typography, letters, numbers, words, greeting, headline, subtitle, message, personal name, designation, labels, logos, watermark, signature, flags, banners, header strips or footer strips. Never copy names or designations from the user concept into the image. All poster text is rendered separately by the application.",
    "If the prompt explicitly names a person or historical, religious, political, or cultural figure, make that named person the clear main human subject with a respectful, context-appropriate depiction; do not substitute only a symbol, emblem, weapon, or flag. If Main Photo or Extra Photo is supplied, use those people as references and integrate them into the artwork; do not invent replacement people or duplicate them. If no photo was uploaded, generate the named persons portrait as part of the artwork.",
    /(baba\s*banda\s*singh\s*bahadur|banda\s*singh\s*bahadur)/i.test(prompt) ? "When the user explicitly names Baba Banda Singh Bahadur Ji and neither Main Photo nor Extra Photo was uploaded, the main subject MUST be Baba Banda Singh Bahadur Ji himself, shown as a historically inspired 18th-century Sikh warrior: dignified face, traditional Sikh turban, full beard and period-appropriate warrior clothing or armour. Show his visible human portrait prominently; do NOT replace him with only a Khanda, sword, flag, or other symbol. Keep all artwork text-free." : "Choose a balanced composition based on the user concept and style. Do not force a person into designs that do not request one. Keep important subjects clear of likely text areas and within the image boundaries."
  ].join("\n");

  const hasUploadedPhotos = Boolean(mainPhoto || extraPhoto);
  const endpoint = hasUploadedPhotos
    ? "https://api.openai.com/v1/images/edits"
    : "https://api.openai.com/v1/images/generations";

  let upstream: Response;

  try {
    if (hasUploadedPhotos) {
      const editForm = new FormData();
      editForm.append("model", "gpt-image-2.5-sunburst");
      editForm.append("prompt", fullPrompt);
      editForm.append("size", "1024x1280");
      editForm.append("quality", quality);
      editForm.append("output_format", "png");
      editForm.append("n", "1");

      if (mainPhoto) editForm.append("image[]", mainPhoto, mainPhoto.name);
      if (extraPhoto) editForm.append("image[]", extraPhoto, extraPhoto.name);

      upstream = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`
        },
        body: editForm
      });
    } else {
      upstream = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-image-2.5-sunburst",
          prompt: fullPrompt,
          size: "1024x1280",
          quality,
          output_format: "png",
          n: 1
        })
      });
    }
  } catch {
    return Response.json(
      { error: "Could not reach the image generation service. Check the server connection and try again." },
      { status: 502 }
    );
  }
  let result: { data?: Array<{ b64_json?: string }>; error?: { message?: string } };

  try {
    result = (await upstream.json()) as typeof result;
  } catch {
    return Response.json({ error: "The image service returned an unreadable response." }, { status: 502 });
  }

  if (!upstream.ok) {
    return Response.json(
      { error: result.error?.message || `Image generation failed with status ${upstream.status}.` },
      { status: upstream.status }
    );
  }

  const image = result.data?.[0]?.b64_json;

  if (!image) {
    return Response.json({ error: "The image service did not return image data." }, { status: 502 });
  }

  return Response.json({
    image: `data:image/png;base64,${image}`,
    photoIntegrated: hasUploadedPhotos
  });
}
