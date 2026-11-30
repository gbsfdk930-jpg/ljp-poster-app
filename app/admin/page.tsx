"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

type Leader = {
  id: string | number;
  name: string;
  position: string;
  photo: string;
};


type AnalyticsItem = {
  name: string;
  count: number;
};

type AnalyticsData = {
  success: boolean;
  totals: {
    totalUsers: number;
    totalEvents: number;
    postersSaved: number;
    downloads: number;
    shares: number;
    aiGenerations: number;
    appOpens: number;
  };
  eventCounts: Record<string, number>;
  partyUsage: AnalyticsItem[];
  stateUsage: AnalyticsItem[];
  languageUsage: AnalyticsItem[];
  occasionUsage: AnalyticsItem[];
  templateUsage: AnalyticsItem[];
  backgroundUsage: AnalyticsItem[];
  dailyUsage: {
    date: string;
    count: number;
  }[];
};

type ProGrant = {
  id: string;
  user_id: string;
  access_type: string;
  starts_at: string;
  ends_at: string | null;
  revoked_at: string | null;
  created_at: string;
  is_current: boolean;
  profile: {
    email: string | null;
    full_name: string | null;
  } | null;
};
type DailyPosterCampaign = {
  id: string;
  poster_date: string;
  occasion_name: string;
  title: string | null;
  message: string | null;
  base_image_url: string | null;
  status: "draft" | "published";
  occasion_source_name: string | null;
  occasion_source_url: string | null;
  occasion_verified_at: string | null;
  image_source_name: string | null;
  image_source_url: string | null;
  image_rights_basis: string | null;
  image_rights_notes: string | null;
  image_permission_confirmed: boolean;
  image_verified_at: string | null;
  verified_by: string | null;
};
export default function AdminPage() {
  const [adminOpenSection, setAdminOpenSection] = useState<string | null>("analytics");
  const [logo, setLogo] = useState("/assets/logo/ljp-logo.png");

  const [leaders, setLeaders] = useState<Leader[]>([]);

  const [leaderName, setLeaderName] = useState("");
  const [leaderPosition, setLeaderPosition] = useState("");
  const [leaderPhoto, setLeaderPhoto] = useState("");
  const [analytics, setAnalytics] =
    useState<AnalyticsData | null>(null);
  const [selectedUsageMonthState, setSelectedUsageMonthState] = useState("");

  const [analyticsLoading, setAnalyticsLoading] =
    useState(true);

  const [analyticsError, setAnalyticsError] =
    useState("");

  const [adminAccessChecking, setAdminAccessChecking] =
    useState(true);
  const [proGrants, setProGrants] = useState<ProGrant[]>([]);
  const [proGrantsLoading, setProGrantsLoading] = useState(true);
  const [proGrantEmail, setProGrantEmail] = useState("");
  const [proGrantDuration, setProGrantDuration] = useState("30");
  const [proGrantAction, setProGrantAction] = useState<string | null>(null);
  const [proGrantMessage, setProGrantMessage] = useState("");
  const [proGrantError, setProGrantError] = useState("");
  const [dailyPosterCampaigns, setDailyPosterCampaigns] =
    useState<DailyPosterCampaign[]>([]);
  const [dailyPosterLoading, setDailyPosterLoading] = useState(true);
  const [dailyPosterError, setDailyPosterError] = useState("");
  const [dailyPosterMessage, setDailyPosterMessage] = useState("");
  const [dailyPosterSaving, setDailyPosterSaving] = useState(false);
  const [dailyPosterAction, setDailyPosterAction] = useState<string | null>(null);
  const [editingDailyPosterId, setEditingDailyPosterId] = useState<string | null>(null);

  const [dailyPosterForm, setDailyPosterForm] = useState({
    poster_date: "",
    occasion_name: "",
    title: "",
    message: "",
    base_image_url: "",
    occasion_source_name: "",
    occasion_source_url: "",
    image_source_name: "",
    image_source_url: "",
    image_rights_basis: "",
    image_rights_notes: "",
    image_permission_confirmed: false,
  });

  useEffect(() => {
    void loadDailyPosterCampaigns();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function verifyAdminAccess() {
      try {
        const response = await fetch("/api/admin/access", {
          cache: "no-store",
        });

        if (cancelled) return;

        if (response.status === 401) {
          window.location.replace("/login");
          return;
        }

        if (!response.ok) {
          window.location.replace("/dashboard");
          return;
        }

        const result = await response.json();

        if (cancelled) return;

        if (result.authorized !== true) {
          window.location.replace("/dashboard");
          return;
        }

        setAdminAccessChecking(false);
      } catch {
        if (!cancelled) {
          window.location.replace("/dashboard");
        }
      }
    }

    verifyAdminAccess();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadSharedLeaders() {
      const savedLeaders = localStorage.getItem("leaders");
      let legacy: Leader[] = [];

      if (savedLeaders) {
        try {
          const parsed = JSON.parse(savedLeaders);
          if (Array.isArray(parsed)) legacy = parsed;
        } catch {
          alert("Old saved leaders could not be read. Original data was preserved.");
          return;
        }
      }

      try {
        for (const leader of legacy) {
          if (!leader.name || !leader.position || !leader.photo) {
            throw new Error("An older leader is missing information. Original data was preserved.");
          }

          const photoResponse = await fetch(leader.photo);
          if (!photoResponse.ok) throw new Error("Could not read an older leader photo.");
          const blob = await photoResponse.blob();
          const photoFile = new File([blob], "legacy-leader.png", {
            type: blob.type || "image/png",
          });

          const form = new FormData();
          form.append("name", leader.name);
          form.append("position", leader.position);
          form.append("photo", photoFile);
          form.append("legacyId", String(leader.id));

          const migrationResponse = await fetch("/api/admin/shared-leaders", {
            method: "POST",
            body: form,
          });
          const migrationResult = await migrationResponse.json();
          if (!migrationResponse.ok) {
            throw new Error(migrationResult.error || "Older leader migration failed.");
          }
        }

        const response = await fetch("/api/admin/shared-leaders", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to load shared leaders.");

        if (cancelled) return;

        setLeaders((result.leaders ?? []).map((leader: {
          id: string; name: string; position: string; photo_url: string;
        }) => ({
          id: leader.id,
          name: leader.name,
          position: leader.position,
          photo: leader.photo_url,
        })));

        if (legacy.length > 0) localStorage.removeItem("leaders");
      } catch (error) {
        if (!cancelled) {
          setLeaders(legacy);
          alert(error instanceof Error ? error.message : "Shared leaders could not be loaded.");
        }
      }
    }

    loadSharedLeaders();
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    async function loadAnalytics() {
      try {
        setAnalyticsLoading(true);
        setAnalyticsError("");

        const response = await fetch("/api/admin/analytics", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.error || "Unable to load analytics."
          );
        }

        setAnalytics(result);
      } catch (error) {
        console.error(
          "Admin analytics loading failed:",
          error
        );

        setAnalyticsError(
          error instanceof Error
            ? error.message
            : "Unable to load analytics."
        );
      } finally {
        setAnalyticsLoading(false);
      }
    }

    loadAnalytics();
  }, []);
  const loadProGrants = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/complimentary-pro", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || result.success !== true) {
        throw new Error(result.error || "Unable to load Pro grants.");
      }

      setProGrants(Array.isArray(result.grants) ? result.grants : []);
    } catch (error) {
      setProGrantError(
        error instanceof Error ? error.message : "Unable to load Pro grants."
      );
    } finally {
      setProGrantsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initialLoadProGrants() {
      try {
        const response = await fetch("/api/admin/complimentary-pro", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || result.success !== true) {
          throw new Error(result.error || "Unable to load Pro grants.");
        }

        if (!cancelled) {
          setProGrants(Array.isArray(result.grants) ? result.grants : []);
          setProGrantError("");
        }
      } catch (error) {
        if (!cancelled) {
          setProGrantError(
            error instanceof Error ? error.message : "Unable to load Pro grants."
          );
        }
      } finally {
        if (!cancelled) {
          setProGrantsLoading(false);
        }
      }
    }

    void initialLoadProGrants();

    return () => {
      cancelled = true;
    };
  }, []);

  async function createProGrant(duration: string) {
    setProGrantAction(duration);
    setProGrantMessage("");
    setProGrantError("");

    try {
      const payload =
        duration === "founder"
          ? { duration: "founder" }
          : { email: proGrantEmail.trim(), duration };

      const response = await fetch("/api/admin/complimentary-pro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || result.success !== true) {
        throw new Error(result.error || "Unable to create Pro grant.");
      }

      setProGrantMessage(
        duration === "founder"
          ? "Founder lifetime access grant created."
          : "Complimentary Pro access grant created."
      );

      if (duration !== "founder") {
        setProGrantEmail("");
      }

      await loadProGrants();
    } catch (error) {
      setProGrantError(
        error instanceof Error ? error.message : "Unable to create Pro grant."
      );
    } finally {
      setProGrantAction(null);
    }
  }

  async function revokeProGrant(grantId: string) {
    if (!window.confirm("Revoke this Pro access grant?")) return;

    setProGrantAction(grantId);
    setProGrantMessage("");
    setProGrantError("");

    try {
      const response = await fetch("/api/admin/complimentary-pro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "revoke", grantId }),
      });

      const result = await response.json();

      if (!response.ok || result.success !== true) {
        throw new Error(result.error || "Unable to revoke this grant.");
      }

      setProGrantMessage("Pro access grant revoked.");
      await loadProGrants();
    } catch (error) {
      setProGrantError(
        error instanceof Error ? error.message : "Unable to revoke this grant."
      );
    } finally {
      setProGrantAction(null);
    }
  }
  function handleLogo(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (file) {
      setLogo(URL.createObjectURL(file));
    }
  }

  function handleLeaderPhoto(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setLeaderPhoto(reader.result as string);
    };

    reader.readAsDataURL(file);
  }

  async function saveLeader() {
    if (!leaderName.trim()) return alert("Please enter leader name.");
    if (!leaderPosition.trim()) return alert("Please enter leader position.");
    if (!leaderPhoto) return alert("Please select leader photo.");

    try {
      const blob = await fetch(leaderPhoto).then((response) => response.blob());
      const photoFile = new File([blob], "leader-photo.png", {
        type: blob.type || "image/png",
      });
      const form = new FormData();
      form.append("name", leaderName.trim());
      form.append("position", leaderPosition.trim());
      form.append("photo", photoFile);

      const response = await fetch("/api/admin/shared-leaders", {
        method: "POST",
        body: form,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save leader.");

      const saved = result.leader;
      setLeaders((current) => [
        ...current,
        {
          id: saved.id,
          name: saved.name,
          position: saved.position,
          photo: saved.photo_url,
        },
      ]);
      setLeaderName("");
      setLeaderPosition("");
      setLeaderPhoto("");
      alert("Leader saved successfully!");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to save leader.");
    }
  }

  async function deleteLeader(id: string | number) {
    if (typeof id === "number") {
      alert("This older leader must be migrated before it can be deleted here.");
      return;
    }

    try {
      const response = await fetch("/api/admin/shared-leaders", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to delete leader.");
      setLeaders((current) => current.filter((leader) => leader.id !== id));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to delete leader.");
    }
  }
  async function loadDailyPosterCampaigns() {
    setDailyPosterLoading(true);
    setDailyPosterError("");

    try {
      const response = await fetch("/api/admin/daily-poster-campaigns", {
        cache: "no-store",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load campaigns.");
      }

      setDailyPosterCampaigns(result.campaigns ?? []);
    } catch (error) {
      setDailyPosterError(
        error instanceof Error ? error.message : "Unable to load campaigns."
      );
    } finally {
      setDailyPosterLoading(false);
    }
  }

  function resetDailyPosterForm() {
    setEditingDailyPosterId(null);
    setDailyPosterForm({
      poster_date: "",
      occasion_name: "",
      title: "",
      message: "",
      base_image_url: "",
      occasion_source_name: "",
      occasion_source_url: "",
      image_source_name: "",
      image_source_url: "",
      image_rights_basis: "",
      image_rights_notes: "",
      image_permission_confirmed: false,
    });
    setDailyPosterError("");
    setDailyPosterMessage("");
  }

  function editDailyPosterCampaign(campaign: DailyPosterCampaign) {
    setEditingDailyPosterId(campaign.id);
    setDailyPosterError("");
    setDailyPosterMessage("");

    setDailyPosterForm({
      poster_date: campaign.poster_date,
      occasion_name: campaign.occasion_name,
      title: campaign.title ?? "",
      message: campaign.message ?? "",
      base_image_url: campaign.base_image_url ?? "",
      occasion_source_name: campaign.occasion_source_name ?? "",
      occasion_source_url: campaign.occasion_source_url ?? "",
      image_source_name: campaign.image_source_name ?? "",
      image_source_url: campaign.image_source_url ?? "",
      image_rights_basis: campaign.image_rights_basis ?? "",
      image_rights_notes: campaign.image_rights_notes ?? "",
      image_permission_confirmed: campaign.image_permission_confirmed === true,
    });
  }

  async function saveDailyPosterCampaign() {
    setDailyPosterSaving(true);
    setDailyPosterError("");
    setDailyPosterMessage("");

    try {
      const editing = Boolean(editingDailyPosterId);
      const response = await fetch("/api/admin/daily-poster-campaigns", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editing ? { id: editingDailyPosterId } : {}),
          ...dailyPosterForm,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save campaign.");
      }

      setDailyPosterMessage(
        editing
          ? "Campaign saved. If verified details changed, it is now a Draft and must be reviewed again."
          : "Campaign draft created successfully."
      );

      resetDailyPosterForm();
      await loadDailyPosterCampaigns();
    } catch (error) {
      setDailyPosterError(
        error instanceof Error ? error.message : "Unable to save campaign."
      );
    } finally {
      setDailyPosterSaving(false);
    }
  }

  async function changeDailyPosterStatus(
    campaign: DailyPosterCampaign,
    status: "draft" | "published"
  ) {
    const actionKey = `${campaign.id}-${status}`;
    setDailyPosterAction(actionKey);
    setDailyPosterError("");
    setDailyPosterMessage("");

    try {
      const response = await fetch("/api/admin/daily-poster-campaigns", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: campaign.id, status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to update campaign status.");
      }

      setDailyPosterMessage(
        status === "published"
          ? "Campaign published. The scheduled Daily Poster process will generate workspace-specific AI artwork and process eligible opted-in users."
          : "Campaign moved to Draft."
      );

      await loadDailyPosterCampaigns();
    } catch (error) {
      setDailyPosterError(
        error instanceof Error ? error.message : "Unable to update campaign."
      );
    } finally {
      setDailyPosterAction(null);
    }
  }
  const availableUsageMonths = Array.from(
    new Set(
      (analytics?.dailyUsage || []).map((item) => item.date.slice(0, 7))
    )
  ).sort((a, b) => b.localeCompare(a));

  const selectedUsageMonth = availableUsageMonths.includes(selectedUsageMonthState)
    ? selectedUsageMonthState
    : (availableUsageMonths[0] || "");

  const monthlyUsage = (analytics?.dailyUsage || []).filter(
    (item) => item.date.startsWith(selectedUsageMonth)
  );

  const monthlyUsageTotal = monthlyUsage.reduce(
    (total, item) => total + item.count,
    0
  );

  const monthlyUsageMax = Math.max(
    ...monthlyUsage.map((item) => item.count),
    1
  );
  if (adminAccessChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg font-semibold text-gray-700">
          Checking admin access...
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100">

      <Sidebar />

      <main className="flex-1 min-w-0 p-4 md:p-8">

        <h1 className="text-4xl font-bold text-red-600 mb-8">
          Multi-Party Admin Panel
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

          {/* LOGO MANAGER */}
          <section className="md:col-span-2 xl:col-span-3 overflow-hidden rounded-2xl border border-slate-200 bg-white text-gray-900 shadow-sm">
            <button
              type="button"
              onClick={() => setAdminOpenSection(adminOpenSection === "logo" ? null : "logo")}
              aria-expanded={adminOpenSection === "logo"}
              aria-controls="admin-logo-panel"
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-lg font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
            >
              <span>Logo Manager</span>
              <span aria-hidden="true">{adminOpenSection === "logo" ? "−" : "+"}</span>
            </button>
            <div id="admin-logo-panel" hidden={adminOpenSection !== "logo"} className="border-t border-slate-200 p-6">


            <div className="flex justify-center mb-4">

              <Image
                src={logo}
                alt="Logo"
                width={120}
                height={120}
                className="rounded-full border object-contain"
              />

            </div>

            <input
              type="file"
              accept="image/*"
              onChange={handleLogo}
              className="w-full"
            />

            </div>
          </section>

          {/* LEADER MANAGER */}
            <section className="md:col-span-2 xl:col-span-3 overflow-hidden rounded-2xl border border-slate-200 bg-white text-gray-900 shadow-sm">
              <button
                type="button"
                onClick={() => setAdminOpenSection(adminOpenSection === "leaders" ? null : "leaders")}
                aria-expanded={adminOpenSection === "leaders"}
                aria-controls="admin-leaders-panel"
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-lg font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
              >
                <span>Leader Management</span>
                <span aria-hidden="true">{adminOpenSection === "leaders" ? "−" : "+"}</span>
              </button>
              <div id="admin-leaders-panel" hidden={adminOpenSection !== "leaders"} className="border-t border-slate-200 p-6">

          <div className="bg-white text-gray-900 rounded-2xl shadow-lg p-6 md:col-span-2">



            <div className="grid md:grid-cols-2 gap-4">

              <input
                type="text"
                placeholder="Leader Name"
                value={leaderName}
                onChange={(e) =>
                  setLeaderName(e.target.value)
                }
                className="border border-gray-300 bg-white p-3 rounded-lg w-full text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500"
              />

              <input
                type="text"
                placeholder="Position e.g. President"
                value={leaderPosition}
                onChange={(e) =>
                  setLeaderPosition(e.target.value)
                }
                className="border border-gray-300 bg-white p-3 rounded-lg w-full text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500"
              />

            </div>

            <div className="mt-4">

              <label className="block font-semibold mb-2">
                Leader Photo
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleLeaderPhoto}
                className="w-full border p-2 rounded-lg"
              />

            </div>

            {leaderPhoto && (
              <div className="flex justify-center mt-5">

                <img
                  src={leaderPhoto}
                  alt="Leader Preview"
                  className="w-28 h-28 object-cover rounded-full border-4 border-red-500"
                />

              </div>
            )}

            <button
              type="button"
              onClick={saveLeader}
              className="w-full mt-5 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold transition"
            >
              Save Leader
            </button>


            {/* SAVED LEADERS */}

            <div className="mt-8">

              <h3 className="text-xl font-bold mb-4">
                Saved Leaders
              </h3>

              {leaders.length === 0 ? (

                <p className="text-gray-500">
                  No leaders added yet.
                </p>

              ) : (

                <div className="space-y-3">

                  {leaders.map((leader) => (

                    <div
                      key={leader.id}
                      className="flex items-center justify-between border rounded-xl p-3"
                    >

                      <div className="flex items-center gap-3">

                        <img
                          src={leader.photo}
                          alt={leader.name}
                          className="w-14 h-14 object-cover rounded-full"
                        />

                        <div>

                          <p className="font-bold">
                            {leader.name}
                          </p>

                          <p className="text-sm text-gray-600">
                            {leader.position}
                          </p>

                        </div>

                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          deleteLeader(leader.id)
                        }
                        className="bg-red-100 text-red-600 px-3 py-2 rounded-lg hover:bg-red-200"
                      >
                        Delete
                      </button>

                    </div>

                  ))}

                </div>

              )}

            </div>

          </div>


                        </div>
            </section>{/* TEMPLATES */}
            <section className="md:col-span-2 xl:col-span-3 overflow-hidden rounded-2xl border border-slate-200 bg-white text-gray-900 shadow-sm">
              <button
                type="button"
                onClick={() => setAdminOpenSection(adminOpenSection === "templates" ? null : "templates")}
                aria-expanded={adminOpenSection === "templates"}
                aria-controls="admin-templates-panel"
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-lg font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
              >
                <span>Templates</span>
                <span aria-hidden="true">{adminOpenSection === "templates" ? "−" : "+"}</span>
              </button>
              <div id="admin-templates-panel" hidden={adminOpenSection !== "templates"} className="border-t border-slate-200 p-6">

          <div className="bg-white text-gray-900 rounded-2xl shadow-lg p-6">



            <p className="text-gray-600 mt-2">
              Manage all poster templates.
            </p>

          </div>


                        </div>
            </section>{/* BACKGROUNDS */}
            <section className="md:col-span-2 xl:col-span-3 overflow-hidden rounded-2xl border border-slate-200 bg-white text-gray-900 shadow-sm">
              <button
                type="button"
                onClick={() => setAdminOpenSection(adminOpenSection === "backgrounds" ? null : "backgrounds")}
                aria-expanded={adminOpenSection === "backgrounds"}
                aria-controls="admin-backgrounds-panel"
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-lg font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
              >
                <span>Backgrounds</span>
                <span aria-hidden="true">{adminOpenSection === "backgrounds" ? "−" : "+"}</span>
              </button>
              <div id="admin-backgrounds-panel" hidden={adminOpenSection !== "backgrounds"} className="border-t border-slate-200 p-6">

          <div className="bg-white text-gray-900 rounded-2xl shadow-lg p-6">



            <p className="text-gray-600 mt-2">
              Manage poster backgrounds.
            </p>

          </div>


                        </div>
            </section>{/* STATISTICS */}
            <section className="md:col-span-2 xl:col-span-3 overflow-hidden rounded-2xl border border-slate-200 bg-white text-gray-900 shadow-sm">
              <button
                type="button"
                onClick={() => setAdminOpenSection(adminOpenSection === "analytics" ? null : "analytics")}
                aria-expanded={adminOpenSection === "analytics"}
                aria-controls="admin-analytics-panel"
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-lg font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
              >
                <span>Analytics</span>
                <span aria-hidden="true">{adminOpenSection === "analytics" ? "−" : "+"}</span>
              </button>
              <div id="admin-analytics-panel" hidden={adminOpenSection !== "analytics"} className="border-t border-slate-200 p-6">

          <div className="bg-white text-gray-900 rounded-2xl shadow-lg p-6 md:col-span-2 xl:col-span-3">

            <div className="flex items-center justify-between mb-5">
              <div>

                <p className="text-gray-600 mt-1">
                  Real-time usage from the analytics database.
                </p>
              </div>
            </div>

            {analyticsLoading ? (

              <p className="text-gray-500">
                Loading analytics...
              </p>

            ) : analyticsError ? (

              <p className="text-red-600 font-semibold">
                {analyticsError}
              </p>

            ) : analytics ? (

              <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-4">

                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-sm text-gray-600">
                    Total Users
                  </p>
                  <p className="text-3xl font-black text-blue-700">
                    {analytics.totals.totalUsers}
                  </p>
                </div>

                <div className="rounded-xl bg-purple-50 p-4">
                  <p className="text-sm text-gray-600">
                    Total Events
                  </p>
                  <p className="text-3xl font-black text-purple-700">
                    {analytics.totals.totalEvents}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-4">
                  <p className="text-sm text-gray-600">
                    Posters Saved
                  </p>
                  <p className="text-3xl font-black text-green-700">
                    {analytics.totals.postersSaved}
                  </p>
                </div>

                <div className="rounded-xl bg-orange-50 p-4">
                  <p className="text-sm text-gray-600">
                    Downloads
                  </p>
                  <p className="text-3xl font-black text-orange-700">
                    {analytics.totals.downloads}
                  </p>
                </div>

                <div className="rounded-xl bg-pink-50 p-4">
                  <p className="text-sm text-gray-600">
                    Shares
                  </p>
                  <p className="text-3xl font-black text-pink-700">
                    {analytics.totals.shares}
                  </p>
                </div>

                <div className="rounded-xl bg-indigo-50 p-4">
                  <p className="text-sm text-gray-600">
                    AI Generations
                  </p>
                  <p className="text-3xl font-black text-indigo-700">
                    {analytics.totals.aiGenerations}
                  </p>
                </div>

                <div className="rounded-xl bg-red-50 p-4">
                  <p className="text-sm text-gray-600">
                    App Opens
                  </p>
                  <p className="text-3xl font-black text-red-700">
                    {analytics.totals.appOpens}
                  </p>
                </div>

              </div>

            ) : (

              <p className="text-gray-500">
                No analytics data available.
              </p>

            )}

          </div>

          {/* ANALYTICS GRAPHS */}

          {analytics && !analyticsLoading && !analyticsError && (
            <div className="bg-white text-gray-900 rounded-2xl shadow-lg p-6 md:col-span-2 xl:col-span-3">

              <div className="mb-6">
                <h2 className="text-2xl font-bold">
                  Usage Analytics
                </h2>
                <p className="text-gray-600 mt-1">
                  Real usage breakdown from the analytics database.
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                <div className="rounded-xl border border-gray-200 p-5">
                  <h3 className="text-lg font-bold mb-4">
                    Party-wise Usage
                  </h3>

                  {analytics.partyUsage.length === 0 ? (
                    <p className="text-gray-500">
                      No party usage data yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {analytics.partyUsage.map((item) => {
                        const max =
                          analytics.partyUsage[0]?.count || 1;
                        const width =
                          Math.max(5, (item.count / max) * 100);

                        return (
                          <div key={item.name}>
                            <div className="flex justify-between text-sm font-semibold mb-1">
                              <span>{item.name}</span>
                              <span>Count: {item.count}</span>
                            </div>
                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-600 rounded-full"
                                style={{ width: `${width}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-gray-200 p-5">
                  <h3 className="text-lg font-bold mb-4">
                    State-wise Usage
                  </h3>

                  {analytics.stateUsage.length === 0 ? (
                    <p className="text-gray-500">
                      No state usage data yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {analytics.stateUsage.map((item) => {
                        const max =
                          analytics.stateUsage[0]?.count || 1;
                        const width =
                          Math.max(5, (item.count / max) * 100);

                        return (
                          <div key={item.name}>
                            <div className="flex justify-between text-sm font-semibold mb-1">
                              <span>{item.name}</span>
                              <span>Count: {item.count}</span>
                            </div>
                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-green-600 rounded-full"
                                style={{ width: `${width}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-gray-200 p-5">
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
    <h3 className="text-lg font-bold">
      Daily Usage
    </h3>

    <div className="flex items-center gap-2">
      <label htmlFor="daily-usage-month" className="text-sm font-medium text-gray-700">
        Month:
      </label>
      <select
        id="daily-usage-month"
        value={selectedUsageMonth}
        onChange={(event) => setSelectedUsageMonthState(event.target.value)}
        disabled={availableUsageMonths.length === 0}
        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
      >
        {availableUsageMonths.map((month) => (
          <option key={month} value={month}>
            {new Date(`${month}-01T12:00:00`).toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
            })}
          </option>
        ))}
      </select>
    </div>
  </div>

  <div className="mb-4 rounded-lg bg-purple-50 px-4 py-3 flex items-center justify-between">
    <span className="font-semibold text-gray-700">
      Monthly Total
    </span>
    <span className="text-xl font-bold text-purple-700">
      {monthlyUsageTotal}
    </span>
  </div>

  {analytics.dailyUsage.length === 0 ? (
    <p className="text-gray-500">
      No daily usage data yet.
    </p>
  ) : monthlyUsage.length === 0 ? (
    <p className="text-gray-500">
      No usage data available for this month.
    </p>
  ) : (
    <div className="space-y-3">
      {monthlyUsage.map((item) => {
        const width = Math.max(
          5,
          (item.count / monthlyUsageMax) * 100
        );

        return (
          <div key={item.date}>
            <div className="flex justify-between text-sm font-semibold mb-1">
              <span>{item.date}</span>
              <span>Count: {item.count}</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-600 rounded-full"
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  )}
</div>
<div className="rounded-xl border border-gray-200 p-5">
                  <h3 className="text-lg font-bold mb-4">
                    Occasion-wise Usage
                  </h3>

                  {analytics.occasionUsage.length === 0 ? (
                    <p className="text-gray-500">
                      No occasion usage data yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {analytics.occasionUsage.map((item) => {
                        const max =
                          analytics.occasionUsage[0]?.count || 1;
                        const width =
                          Math.max(5, (item.count / max) * 100);

                        return (
                          <div key={item.name}>
                            <div className="flex justify-between text-sm font-semibold mb-1">
                              <span>{item.name}</span>
                              <span>Count: {item.count}</span>
                            </div>
                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-orange-500 rounded-full"
                                style={{ width: `${width}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-gray-200 p-5 xl:col-span-2">
                  <h3 className="text-lg font-bold mb-4">
                    Language-wise Usage
                  </h3>

                  {analytics.languageUsage.length === 0 ? (
                    <p className="text-gray-500">
                      No language usage data yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {analytics.languageUsage.map((item) => {
                        const max =
                          analytics.languageUsage[0]?.count || 1;
                        const width =
                          Math.max(5, (item.count / max) * 100);

                        return (
                          <div key={item.name}>
                            <div className="flex justify-between text-sm font-semibold mb-1">
                              <span>{item.name}</span>
                              <span>Count: {item.count}</span>
                            </div>
                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-pink-500 rounded-full"
                                style={{ width: `${width}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

                        </div>
            </section>{/* FOUNDER / COMPLIMENTARY PRO ACCESS */}
            <section className="md:col-span-2 xl:col-span-3 overflow-hidden rounded-2xl border border-slate-200 bg-white text-gray-900 shadow-sm">
              <button
                type="button"
                onClick={() => setAdminOpenSection(adminOpenSection === "pro-access" ? null : "pro-access")}
                aria-expanded={adminOpenSection === "pro-access"}
                aria-controls="admin-pro-access-panel"
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-lg font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
              >
                <span>Founder / Complimentary Pro Access</span>
                <span aria-hidden="true">{adminOpenSection === "pro-access" ? "−" : "+"}</span>
              </button>
              <div id="admin-pro-access-panel" hidden={adminOpenSection !== "pro-access"} className="border-t border-slate-200 p-6">
          <section className="mb-6 rounded-2xl border border-indigo-200 bg-white p-6 text-gray-900 shadow-lg">

            <p className="mt-2 text-sm text-gray-600">
              Manage Pro grants using the existing admin-secured API.
              Subscription and trial checks remain unchanged.
            </p>

            {proGrantMessage && (
              <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-800">
                {proGrantMessage}
              </p>
            )}

            {proGrantError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
                {proGrantError}
              </p>
            )}

            <div className="mt-5 rounded-xl border border-indigo-100 p-4">
              <h3 className="text-lg font-bold">Founder Access</h3>
              <p className="mt-1 text-sm text-gray-600">
                Grants lifetime Founder access to the currently signed-in admin account.
              </p>
              <button
                type="button"
                onClick={() => void createProGrant("founder")}
                disabled={proGrantAction !== null}
                className="mt-3 rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {proGrantAction === "founder" ? "Creating..." : "Grant Founder Access"}
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-gray-200 p-4">
              <h3 className="text-lg font-bold">Complimentary Pro Grant</h3>

              <label htmlFor="pro-grant-email" className="mt-3 block text-sm font-semibold">
                Registered account email
              </label>
              <input
                id="pro-grant-email"
                type="email"
                autoComplete="email"
                value={proGrantEmail}
                onChange={(event) => setProGrantEmail(event.target.value)}
                placeholder="user@example.com"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              />

              <label htmlFor="pro-grant-duration" className="mt-3 block text-sm font-semibold">
                Access duration
              </label>
              <select
                id="pro-grant-duration"
                value={proGrantDuration}
                onChange={(event) => setProGrantDuration(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              >
                <option value="7">7 days</option>
                <option value="30">30 days</option>
                <option value="90">90 days</option>
                <option value="lifetime">Lifetime</option>
              </select>

              <button
                type="button"
                onClick={() => void createProGrant(proGrantDuration)}
                disabled={proGrantAction !== null || !proGrantEmail.trim()}
                className="mt-3 rounded-lg bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {proGrantAction === proGrantDuration ? "Creating..." : "Grant Complimentary Pro"}
              </button>
              <p className="mt-2 text-xs text-gray-500">
                The email must belong to an existing registered profile.
              </p>
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-bold">Pro Grant History</h3>
                <button
                  type="button"
                  onClick={() => void loadProGrants()}
                  disabled={proGrantsLoading || proGrantAction !== null}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50"
                >
                  Refresh list
                </button>
              </div>

              {proGrantsLoading ? (
                <p className="mt-3 text-sm text-gray-500">Loading Pro grants...</p>
              ) : proGrants.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">No Pro grants found.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {proGrants.map((grant) => (
                    <div key={grant.id} className="rounded-xl border border-gray-200 p-4">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row">
                        <div className="min-w-0">
                          <p className="break-words font-semibold">
                            {grant.profile?.full_name || grant.profile?.email || grant.user_id}
                          </p>
                          {grant.profile?.full_name && grant.profile?.email && (
                            <p className="break-words text-sm text-gray-600">
                              {grant.profile.email}
                            </p>
                          )}
                          <p className="mt-1 text-sm text-gray-600">
                            Type: {grant.access_type === "founder" ? "Founder" : "Complimentary Pro"}
                          </p>
                          <p className="text-sm text-gray-600">
                            Starts: {new Date(grant.starts_at).toLocaleString()}
                          </p>
                          <p className="text-sm text-gray-600">
                            Expires: {grant.ends_at ? new Date(grant.ends_at).toLocaleString() : "Never"}
                          </p>
                          {grant.revoked_at && (
                            <p className="text-sm text-gray-500">
                              Revoked: {new Date(grant.revoked_at).toLocaleString()}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                            grant.revoked_at
                              ? "bg-gray-100 text-gray-600"
                              : grant.is_current
                                ? "bg-green-100 text-green-800"
                                : "bg-amber-100 text-amber-800"
                          }`}>
                            {grant.revoked_at ? "Revoked" : grant.is_current ? "Active" : "Not currently active"}
                          </span>
                          {!grant.revoked_at && (
                            <button
                              type="button"
                              onClick={() => void revokeProGrant(grant.id)}
                              disabled={proGrantAction !== null}
                              className="rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {proGrantAction === grant.id ? "Revoking..." : "Revoke"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs text-gray-500">
                Showing up to 200 grant records, newest first.
              </p>
            </div>
          </section>
                        </div>
            </section>{/* DAILY POSTER CAMPAIGN MANAGEMENT */}
            <section className="md:col-span-2 xl:col-span-3 overflow-hidden rounded-2xl border border-slate-200 bg-white text-gray-900 shadow-sm">
              <button
                type="button"
                onClick={() => setAdminOpenSection(adminOpenSection === "daily-poster" ? null : "daily-poster")}
                aria-expanded={adminOpenSection === "daily-poster"}
                aria-controls="admin-daily-poster-panel"
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-lg font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
              >
                <span>Daily Poster Campaign Management</span>
                <span aria-hidden="true">{adminOpenSection === "daily-poster" ? "−" : "+"}</span>
              </button>
              <div id="admin-daily-poster-panel" hidden={adminOpenSection !== "daily-poster"} className="border-t border-slate-200 p-6">
          <section className="md:col-span-2 xl:col-span-3 bg-white text-gray-900 rounded-2xl shadow-lg p-6">

            <p className="mt-2 text-sm text-gray-600">
              Create and manage verified special-day campaigns for Political Pro and Safri Poster Studio.
            </p>

            <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              Publishing approves the verified occasion campaign. The scheduled process generates separate AI artwork for Political Pro and Safri Poster Studio and processes eligible opted-in users.


            </div>

            {dailyPosterError && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {dailyPosterError}
              </p>
            )}

            {dailyPosterMessage && (
              <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
                {dailyPosterMessage}
              </p>
            )}

            <div className="mt-6 grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="rounded-xl border p-4">
                <h3 className="text-lg font-bold">
                  {editingDailyPosterId ? "Edit Campaign" : "Create Campaign Draft"}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  A new campaign is created as Draft. Verify the real occasion source before publishing. AI artwork is generated separately for each workspace.
                </p>

                <div className="mt-4 space-y-3">
                  <label className="block text-sm font-medium">
                    Poster Date
                    <input
                      type="date"
                      value={dailyPosterForm.poster_date}
                      onChange={(e) => setDailyPosterForm({ ...dailyPosterForm, poster_date: e.target.value })}
                      className="mt-1 w-full rounded-lg border p-2"
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Occasion Name
                    <input
                      value={dailyPosterForm.occasion_name}
                      onChange={(e) => setDailyPosterForm({ ...dailyPosterForm, occasion_name: e.target.value })}
                      placeholder="e.g. Bandi Chhor Divas"
                      className="mt-1 w-full rounded-lg border p-2"
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Poster Title
                    <input
                      value={dailyPosterForm.title}
                      onChange={(e) => setDailyPosterForm({ ...dailyPosterForm, title: e.target.value })}
                      className="mt-1 w-full rounded-lg border p-2"
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Poster Message
                    <textarea
                      value={dailyPosterForm.message}
                      onChange={(e) => setDailyPosterForm({ ...dailyPosterForm, message: e.target.value })}
                      rows={3}
                      className="mt-1 w-full rounded-lg border p-2"
                    />
                  </label>

                  <div className="border-t pt-3">
                    <h4 className="font-semibold">Occasion Verification Source</h4>

                    <label className="mt-2 block text-sm font-medium">
                      Source / Institution Name
                      <input
                        value={dailyPosterForm.occasion_source_name}
                        onChange={(e) => setDailyPosterForm({ ...dailyPosterForm, occasion_source_name: e.target.value })}
                        className="mt-1 w-full rounded-lg border p-2"
                      />
                    </label>

                    <label className="mt-2 block text-sm font-medium">
                      Source URL (HTTPS)
                      <input
                        type="url"
                        value={dailyPosterForm.occasion_source_url}
                        onChange={(e) => setDailyPosterForm({ ...dailyPosterForm, occasion_source_url: e.target.value })}
                        placeholder="https://..."
                        className="mt-1 w-full rounded-lg border p-2"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={saveDailyPosterCampaign}
                      disabled={dailyPosterSaving || !dailyPosterForm.poster_date || !dailyPosterForm.occasion_name.trim()}
                      className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
                    >
                      {dailyPosterSaving ? "Saving..." : editingDailyPosterId ? "Save Changes" : "Create Draft"}
                    </button>

                    {editingDailyPosterId && (
                      <button
                        type="button"
                        onClick={resetDailyPosterForm}
                        className="rounded-lg border px-4 py-2 font-semibold"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-bold">Campaign Records</h3>
                  <button
                    type="button"
                    onClick={() => void loadDailyPosterCampaigns()}
                    disabled={dailyPosterLoading}
                    className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50"
                  >
                    Refresh
                  </button>
                </div>

                {dailyPosterLoading ? (
                  <p className="mt-4 text-sm text-gray-500">Loading campaigns...</p>
                ) : dailyPosterCampaigns.length === 0 ? (
                  <p className="mt-4 text-sm text-gray-500">No campaigns found.</p>
                ) : (
                  <div className="mt-4 max-h-[720px] space-y-3 overflow-y-auto">
                    {dailyPosterCampaigns.map((campaign) => (
                      <div key={campaign.id} className="rounded-lg border p-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold">{campaign.occasion_name}</p>
                            <p className="text-sm text-gray-600">{campaign.poster_date}</p>
                          </div>
                          <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                            campaign.status === "published"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-700"
                          }`}>
                            {campaign.status.toUpperCase()}
                          </span>
                        </div>

                        {campaign.title && (
                          <p className="mt-2 text-sm">{campaign.title}</p>
                        )}

                        <p className="mt-1 break-all text-xs text-gray-500">
                          "AI artwork is generated automatically for each workspace."
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => editDailyPosterCampaign(campaign)}
                            className="rounded-lg border px-3 py-1.5 text-sm font-semibold"
                          >
                            Edit
                          </button>

                          {campaign.status === "draft" ? (
                            <button
                              type="button"
                              onClick={() => void changeDailyPosterStatus(campaign, "published")}
                              disabled={dailyPosterAction !== null}
                              className="rounded-lg bg-green-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                            >
                              {dailyPosterAction === `${campaign.id}-published` ? "Publishing..." : "Publish"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void changeDailyPosterStatus(campaign, "draft")}
                              disabled={dailyPosterAction !== null}
                              className="rounded-lg border border-amber-400 px-3 py-1.5 text-sm font-semibold text-amber-800 disabled:opacity-50"
                            >
                              {dailyPosterAction === `${campaign.id}-draft` ? "Updating..." : "Move to Draft"}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
                        </div>
            </section>{/* SETTINGS */}
            <section className="md:col-span-2 xl:col-span-3 overflow-hidden rounded-2xl border border-slate-200 bg-white text-gray-900 shadow-sm">
              <button
                type="button"
                onClick={() => setAdminOpenSection(adminOpenSection === "settings" ? null : "settings")}
                aria-expanded={adminOpenSection === "settings"}
                aria-controls="admin-settings-panel"
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-lg font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
              >
                <span>Settings</span>
                <span aria-hidden="true">{adminOpenSection === "settings" ? "−" : "+"}</span>
              </button>
              <div id="admin-settings-panel" hidden={adminOpenSection !== "settings"} className="border-t border-slate-200 p-6">

          <div className="bg-white text-gray-900 rounded-2xl shadow-lg p-6">



            <p className="text-gray-600 mt-2">
              Configure application settings.
            </p>

          </div>

                      </div>
            </section></div>

      </main>

    </div>
  );
}
