import { createSupabaseServerClient } from "@/lib/supabase-server";
import { isProAccess } from "@/lib/access";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return Response.json({ error: "Please sign in to edit your photo." }, { status: 401 });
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
      return Response.json({ error: "AI photo editing requires Pro access." }, { status: 403 });
    }
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "The server is missing OPENAI_API_KEY." }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "The request body must be FormData." }, { status: 400 });
  }

  const image = form.get("image");
  if (!(image instanceof File) || image.size === 0) {
    return Response.json({ error: "Please upload a photo to edit." }, { status: 400 });
  }

  if (image.size > 10 * 1024 * 1024) {
    return Response.json({ error: "Please use an image smaller than 10 MB." }, { status: 400 });
  }

  const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
  if (!allowedTypes.includes(image.type)) {
    return Response.json({ error: "Please upload a PNG, JPEG, or WebP image." }, { status: 400 });
  }

  const prompt = [
    "Edit the supplied photograph of the same real person for a professional poster.",
    "Preserve the person's recognizable facial identity, age, skin tone, hairstyle, clothing and overall appearance as closely as possible.",
    "Change the person's full-body or upper-body pose so the torso and shoulders turn naturally toward the LEFT side of the image, as if looking toward a message area placed to the left of the person.",
    "Keep the entire person visible from head to feet whenever the source photo contains the full body. Do not crop the head, shoulders, arms, hands, legs or feet. Keep a little breathing room around the person.",
    "Use a natural three-quarter turn toward the left, with anatomically plausible shoulders, arms and posture. Do not merely mirror or horizontally flip the image.",
    "Keep the background transparent if the input supports transparency; otherwise use a plain, unobtrusive background suitable for later background removal.",
    "Do not add any other people, props, text, letters, logos, watermarks, borders or poster layout.",
    "Return one edited photograph, not a poster, collage or comparison."
  ].join("\n");

  const editForm = new FormData();
  editForm.append("model", "gpt-image-2.5-sunburst");
  editForm.append("image", image, image.name || "uploaded-photo.png");
  editForm.append("prompt", prompt);
  editForm.append("size", "1024x1536");
  editForm.append("quality", "medium");
  editForm.append("output_format", "png");

  let upstream: Response;
  try {
    upstream = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: editForm,
    });
  } catch {
    return Response.json({ error: "Could not reach the photo-editing service." }, { status: 502 });
  }

  let result: {
    data?: Array<{ b64_json?: string }>;
    error?: { message?: string };
  };

  try {
    result = (await upstream.json()) as typeof result;
  } catch {
    return Response.json({ error: "The photo-editing service returned an unreadable response." }, { status: 502 });
  }

  if (!upstream.ok) {
    return Response.json(
      { error: result.error?.message || `Photo editing failed with status ${upstream.status}.` },
      { status: upstream.status }
    );
  }

  const editedImage = result.data?.[0]?.b64_json;
  if (!editedImage) {
    return Response.json({ error: "The photo-editing service did not return an edited image." }, { status: 502 });
  }

  return Response.json({ image: `data:image/png;base64,${editedImage}` });
}
