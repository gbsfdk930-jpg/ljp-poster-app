import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getAdminUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      user: null,
      response: NextResponse.json(
        { error: "Please sign in." },
        { status: 401 }
      ),
    };
  }

  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || profile?.role !== "admin") {
    return {
      user: null,
      response: NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      ),
    };
  }

  return { user, response: null };
}

function validHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string" || !value.trim()) return false;

  try {
    return new URL(value.trim()).protocol === "https:";
  } catch {
    return false;
  }
}

function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

function validId(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim();
  return cleaned || null;
}

function verificationError(body: Record<string, unknown>): string | null {
  if (
    typeof body.occasion_source_name !== "string" ||
    !body.occasion_source_name.trim()
  ) {
    return "An occasion verification source name is required before publishing.";
  }

  if (!validHttpsUrl(body.occasion_source_url)) {
    return "The occasion source must use a valid HTTPS URL.";
  }

  return null;
}

export async function GET() {
  try {
    const auth = await getAdminUser();
    if (!auth.user) return auth.response!;

    const { data, error } = await supabaseAdmin
      .from("daily_poster_campaigns")
      .select("*")
      .order("poster_date", { ascending: false })
      .order("occasion_name", { ascending: true })
      .limit(200);

    if (error) {
      console.error("Daily Poster campaign list failed.");
      return NextResponse.json(
        { error: "Unable to load Daily Poster campaigns." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, campaigns: data ?? [] },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to load Daily Poster campaigns." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAdminUser();
    if (!auth.user) return auth.response!;

    const body = await request.json();

    if (!validDate(body?.poster_date)) {
      return NextResponse.json(
        { error: "A valid poster_date in YYYY-MM-DD format is required." },
        { status: 400 }
      );
    }

    const occasionName = cleanText(body?.occasion_name);

    if (!occasionName) {
      return NextResponse.json(
        { error: "Occasion name is required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("daily_poster_campaigns")
      .insert({
        poster_date: body.poster_date,
        occasion_name: occasionName,
        title: cleanText(body.title),
        message: cleanText(body.message),
        base_image_url: cleanText(body.base_image_url),
        occasion_source_name: cleanText(body.occasion_source_name),
        occasion_source_url: cleanText(body.occasion_source_url),
        image_source_name: cleanText(body.image_source_name),
        image_source_url: cleanText(body.image_source_url),
        image_rights_basis: cleanText(body.image_rights_basis),
        image_rights_notes: cleanText(body.image_rights_notes),
        image_permission_confirmed: body.image_permission_confirmed === true,
        status: "draft",
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "A campaign for this date and occasion already exists." },
          { status: 409 }
        );
      }

      console.error("Daily Poster draft creation failed.");
      return NextResponse.json(
        { error: "Unable to create campaign draft." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, campaign: data },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request or unable to create campaign." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getAdminUser();
    if (!auth.user) return auth.response!;

    const body = await request.json();

    if (!validId(body?.id)) {
      return NextResponse.json(
        { error: "A valid campaign ID is required." },
        { status: 400 }
      );
    }

    const { data: existing, error: lookupError } = await supabaseAdmin
      .from("daily_poster_campaigns")
      .select("*")
      .eq("id", body.id)
      .maybeSingle();

    if (lookupError) {
      return NextResponse.json(
        { error: "Unable to load the selected campaign." },
        { status: 500 }
      );
    }

    if (!existing) {
      return NextResponse.json(
        { error: "Campaign not found." },
        { status: 404 }
      );
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (Object.prototype.hasOwnProperty.call(body, "poster_date")) {
      if (!validDate(body.poster_date)) {
        return NextResponse.json(
          { error: "Invalid poster date." },
          { status: 400 }
        );
      }
      updates.poster_date = body.poster_date;
    }

    if (Object.prototype.hasOwnProperty.call(body, "occasion_name")) {
      const value = cleanText(body.occasion_name);
      if (!value) {
        return NextResponse.json(
          { error: "Occasion name cannot be empty." },
          { status: 400 }
        );
      }
      updates.occasion_name = value;
    }

    for (const field of [
      "title",
      "message",
      "base_image_url",
      "occasion_source_name",
      "occasion_source_url",
      "image_source_name",
      "image_source_url",
      "image_rights_basis",
      "image_rights_notes",
    ]) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updates[field] = cleanText(body[field]);
      }
    }

    if (Object.prototype.hasOwnProperty.call(body, "image_permission_confirmed")) {
      if (typeof body.image_permission_confirmed !== "boolean") {
        return NextResponse.json(
          { error: "image_permission_confirmed must be true or false." },
          { status: 400 }
        );
      }
      updates.image_permission_confirmed = body.image_permission_confirmed;
    }

    const occasionVerificationChanged = [
      "poster_date",
      "occasion_name",
      "occasion_source_name",
      "occasion_source_url",
    ].some((field) => Object.prototype.hasOwnProperty.call(body, field));

    const imageVerificationChanged = [
      "base_image_url",
      "image_source_name",
      "image_source_url",
      "image_rights_basis",
      "image_rights_notes",
      "image_permission_confirmed",
    ].some((field) => Object.prototype.hasOwnProperty.call(body, field));

    if (
      (occasionVerificationChanged || imageVerificationChanged) &&
      body.status !== "published"
    ) {
      if (existing.status === "published") {
        updates.status = "draft";
      }

      updates.verified_by = null;

      if (occasionVerificationChanged) {
        updates.occasion_verified_at = null;
      }

      if (imageVerificationChanged) {
        updates.image_verified_at = null;
      }
    }
    if (body.status !== undefined) {
      if (body.status !== "draft" && body.status !== "published") {
        return NextResponse.json(
          { error: "Status must be draft or published." },
          { status: 400 }
        );
      }

      if (body.status === "published") {
        const merged = { ...existing, ...updates };

        const problem = verificationError(merged);
        if (problem) {
          return NextResponse.json(
            { error: problem },
            { status: 400 }
          );
        }

        updates.status = "published";
        updates.verified_by = auth.user.id;
        const verifiedAt = new Date().toISOString();

        updates.occasion_verified_at = occasionVerificationChanged
          ? verifiedAt
          : existing.occasion_verified_at || verifiedAt;

        updates.image_verified_at = imageVerificationChanged
          ? verifiedAt
          : existing.image_verified_at || verifiedAt;
      } else {
        updates.status = "draft";
      }
    }

    const { data, error } = await supabaseAdmin
      .from("daily_poster_campaigns")
      .update(updates)
      .eq("id", body.id)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "A campaign for this date and occasion already exists." },
          { status: 409 }
        );
      }

      console.error("Daily Poster campaign update failed.");
      return NextResponse.json(
        { error: "Unable to update campaign." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, campaign: data });
  } catch {
    return NextResponse.json(
      { error: "Invalid request or unable to update campaign." },
      { status: 400 }
    );
  }
}
