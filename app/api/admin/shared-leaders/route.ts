import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function verifyAdmin() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) return { authorized: false as const };

  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    authorized: !error && profile?.role === "admin",
  } as const;
}

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { data, error } = await supabaseAdmin
      .from("shared_leaders")
      .select("id, name, position, photo_url, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ leaders: data ?? [] }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Unable to load shared leaders." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let uploadedPath = "";

  try {
    const access = await verifyAdmin();
    if (!access.authorized) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const form = await request.formData();
    const name = String(form.get("name") ?? "").trim();
    const position = String(form.get("position") ?? "").trim();
    const photo = form.get("photo");
    const legacyId = String(form.get("legacyId") ?? "").trim();

    if (legacyId) {
      const { data: existing, error: lookupError } = await supabaseAdmin
        .from("shared_leaders")
        .select("id, name, position, photo_url, created_at")
        .eq("legacy_id", legacyId)
        .maybeSingle();

      if (lookupError) throw lookupError;
      if (existing) {
        return NextResponse.json({ leader: existing, alreadyMigrated: true });
      }
    }

    if (!name || !position || !(photo instanceof File)) {
      return NextResponse.json({ error: "Name, position and photo are required." }, { status: 400 });
    }

    if (!photo.type.startsWith("image/") || photo.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Choose an image up to 5 MB." }, { status: 400 });
    }

    const extension = photo.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "img";
    uploadedPath = `shared-leaders/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from("profile-photos")
      .upload(uploadedPath, photo, {
        upsert: false,
        contentType: photo.type,
      });

    if (uploadError) throw uploadError;

    const photoUrl = supabaseAdmin.storage
      .from("profile-photos")
      .getPublicUrl(uploadedPath).data.publicUrl;

    const { data, error: insertError } = await supabaseAdmin
      .from("shared_leaders")
      .insert({ name, position, photo_url: photoUrl, legacy_id: legacyId || null })
      .select("id, name, position, photo_url, created_at")
      .single();

    if (insertError) throw insertError;

    return NextResponse.json({ leader: data }, { status: 201 });
  } catch {
    if (uploadedPath) {
      await supabaseAdmin.storage.from("profile-photos").remove([uploadedPath]);
    }
    return NextResponse.json({ error: "Unable to save shared leader." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const access = await verifyAdmin();
    if (!access.authorized) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const body = await request.json();
    const id = String(body.id ?? "");

    if (!id) {
      return NextResponse.json({ error: "Leader ID is required." }, { status: 400 });
    }

    const { data: leader, error: findError } = await supabaseAdmin
      .from("shared_leaders")
      .select("id, photo_url")
      .eq("id", id)
      .maybeSingle();

    if (findError) throw findError;
    if (!leader) return NextResponse.json({ error: "Leader not found." }, { status: 404 });

    const { error: deleteError } = await supabaseAdmin
      .from("shared_leaders")
      .delete()
      .eq("id", id);

    if (deleteError) throw deleteError;

    const marker = "/storage/v1/object/public/profile-photos/";
    const markerIndex = leader.photo_url.indexOf(marker);

    if (markerIndex >= 0) {
      const path = decodeURIComponent(leader.photo_url.slice(markerIndex + marker.length));
      await supabaseAdmin.storage.from("profile-photos").remove([path]);
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Unable to delete shared leader." }, { status: 500 });
  }
}
