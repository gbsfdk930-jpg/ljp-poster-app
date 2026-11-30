import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

async function getAdminUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, response: NextResponse.json(
      { error: "Please sign in." }, { status: 401 }
    ) };
  }

  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || profile?.role !== "admin") {
    return { user: null, response: NextResponse.json(
      { error: "Admin access required." }, { status: 403 }
    ) };
  }

  return { user, response: null };
}

export async function GET() {
  try {
    const auth = await getAdminUser();
    if (!auth.user) return auth.response!;

    const { data: grants, error } = await supabaseAdmin
      .from("complimentary_pro_grants")
      .select("id,user_id,access_type,starts_at,ends_at,granted_by,note,revoked_at,created_at")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      console.error("Complimentary Pro list failed.");
      return NextResponse.json(
        { error: "Unable to load Pro grants." }, { status: 500 }
      );
    }

    const userIds = [...new Set((grants || []).map((g) => g.user_id))];
    const { data: profiles, error: profilesError } = userIds.length
      ? await supabaseAdmin
          .from("profiles")
          .select("id,email,full_name")
          .in("id", userIds)
      : { data: [], error: null };

    if (profilesError) {
      return NextResponse.json(
        { error: "Unable to load grant user details." }, { status: 500 }
      );
    }

    const profileMap = new Map(
      (profiles || []).map((p) => [p.id, p])
    );

    return NextResponse.json({
      success: true,
      grants: (grants || []).map((grant) => ({
        ...grant,
        profile: profileMap.get(grant.user_id) || null,
        is_current:
          !grant.revoked_at &&
          new Date(grant.starts_at).getTime() <= Date.now() &&
          (!grant.ends_at || new Date(grant.ends_at).getTime() > Date.now()),
      })),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json(
      { error: "Unable to load Pro grants." }, { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAdminUser();
    if (!auth.user) return auth.response!;

    const body = await request.json();

    if (body?.action === "revoke") {
      const grantId = body.grantId;
      if (typeof grantId !== "string" ||
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(grantId)) {
        return NextResponse.json(
          { error: "A valid grant ID is required." }, { status: 400 }
        );
      }

      const { data, error } = await supabaseAdmin
        .from("complimentary_pro_grants")
        .update({ revoked_at: new Date().toISOString() })
        .eq("id", grantId)
        .is("revoked_at", null)
        .select("id")
        .maybeSingle();

      if (error) {
        return NextResponse.json(
          { error: "Unable to revoke this grant." }, { status: 500 }
        );
      }
      if (!data) {
        return NextResponse.json(
          { error: "Grant not found or already revoked." }, { status: 404 }
        );
      }

      return NextResponse.json({ success: true });
    }

    const duration = body?.duration;
    const isFounder = duration === "founder";
    const email = typeof body?.email === "string"
      ? body.email.trim().toLowerCase()
      : "";

    if (!isFounder && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Enter a valid registered email address." }, { status: 400 }
      );
    }

    if (!isFounder &&
        !["7", "30", "90", "lifetime"].includes(String(duration))) {
      return NextResponse.json(
        { error: "Choose 7, 30, 90 days, or lifetime." }, { status: 400 }
      );
    }

    let targetUserId = auth.user.id;
    if (!isFounder) {
      const { data: target, error: targetError } = await supabaseAdmin
        .from("profiles")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      if (targetError) {
        return NextResponse.json(
          { error: "Unable to look up that account." }, { status: 500 }
        );
      }
      if (!target) {
        return NextResponse.json(
          { error: "No registered profile found for that email." }, { status: 404 }
        );
      }
      targetUserId = target.id;
    }

    const startsAt = new Date();
    const endsAt = isFounder || duration === "lifetime"
      ? null
      : new Date(
          startsAt.getTime() + Number(duration) * 24 * 60 * 60 * 1000
        ).toISOString();

    const { data: grant, error: insertError } = await supabaseAdmin
      .from("complimentary_pro_grants")
      .insert({
        user_id: targetUserId,
        access_type: isFounder ? "founder" : "complimentary",
        starts_at: startsAt.toISOString(),
        ends_at: endsAt,
        granted_by: auth.user.id,
        note: isFounder ? "Founder lifetime access" : "Admin complimentary Pro grant",
      })
      .select("id,user_id,access_type,starts_at,ends_at,revoked_at,created_at")
      .single();

    if (insertError) {
      console.error("Complimentary Pro grant creation failed.");
      return NextResponse.json(
        { error: "Unable to create Pro grant." }, { status: 500 }
      );
    }

    return NextResponse.json({ success: true, grant }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request or unable to update Pro access." },
      { status: 500 }
    );
  }
}
