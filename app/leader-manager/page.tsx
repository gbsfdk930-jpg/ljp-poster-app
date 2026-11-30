"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { supabase } from "@/lib/supabase";

type Leader = {
  id: string;
  name: string;
  position: string;
  photo_url: string;
  party_id: string;
  state_id: string;
};

export default function LeaderManager() {
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [photo, setPhoto] = useState("");
  const [partyId, setPartyId] = useState("");
  const [stateId, setStateId] = useState("");
  const [dbParties, setDbParties] = useState<any[]>([]);
  const [dbStates, setDbStates] = useState<any[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  async function loadLeaders() {
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      setLeaders([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("saved_leaders")
      .select("id, name, position, photo_url, party_id, state_id")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading leaders:", error);
      alert("Could not load saved leaders");
      setLeaders([]);
    } else {
      setLeaders(data ?? []);
    }

    setLoading(false);
  }

  async function loadOptions() {
    const [partyResult, stateResult] = await Promise.all([
      supabase.from("parties").select("id, name, short_name").eq("is_active", true).order("created_at"),
      supabase.from("states").select("id, name").eq("is_active", true).order("name"),
    ]);

    if (partyResult.error) console.error("Error loading parties:", partyResult.error);
    if (stateResult.error) console.error("Error loading states:", stateResult.error);
    if (!partyResult.error) setDbParties(partyResult.data ?? []);
    if (!stateResult.error) setDbStates(stateResult.data ?? []);
  }

  useEffect(() => {
    loadLeaders();
    loadOptions();
  }, []);

  async function uploadPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      alert("Please login first");
      return;
    }

    setUploading(true);

    try {
      const extension =
        file.name.split(".").pop()?.toLowerCase() || "jpg";

      const path =
        `${userData.user.id}/${crypto.randomUUID()}.${extension}`;

      const { error } = await supabase.storage
        .from("leader-photos")
        .upload(path, file, {
          upsert: false,
          contentType: file.type,
        });

      if (error) {
        console.error("Leader photo upload error:", error);
        alert("Photo upload failed");
        return;
      }

      const { data } = supabase.storage
        .from("leader-photos")
        .getPublicUrl(path);

      setPhoto(data.publicUrl);
    } finally {
      setUploading(false);
    }
  }

  function startEdit(leader: Leader) {
    setEditingId(leader.id);
    setName(leader.name);
    setPosition(leader.position);
    setPhoto(leader.photo_url);
    setPartyId(leader.party_id || "");
    setStateId(leader.state_id || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
    setPosition("");
    setPhoto("");
    setPartyId("");
    setStateId("");
  }

  async function saveLeader() {
    if (!name.trim() || !position.trim() || !photo || !partyId || !stateId) {
      alert("Please fill all details");
      return;
    }

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      alert("Please login first");
      return;
    }

    setSaving(true);

    try {
      if (editingId) {
        const { error } = await supabase
          .from("saved_leaders")
          .update({
            name: name.trim(),
            position: position.trim(),
            photo_url: photo,
            party_id: partyId,
            state_id: stateId,
          })
          .eq("id", editingId)
          .eq("user_id", userData.user.id);

        if (error) {
          console.error("Error updating leader:", error);
          alert("Could not update leader");
          return;
        }

        alert("Leader Updated");
      } else {
        const { error } = await supabase
          .from("saved_leaders")
          .insert({
            user_id: userData.user.id,
            name: name.trim(),
            position: position.trim(),
            photo_url: photo,
            party_id: partyId,
            state_id: stateId,
          });

        if (error) {
          console.error("Error saving leader:", error);
          alert("Could not save leader");
          return;
        }

        alert("Leader Saved");
      }

      cancelEdit();
      await loadLeaders();
    } finally {
      setSaving(false);
    }
  }

  async function deleteLeader(id: string) {
    const confirmed = window.confirm(
      "Delete this saved leader?"
    );

    if (!confirmed) {
      return;
    }

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      alert("Please login first");
      return;
    }

    const { error } = await supabase
      .from("saved_leaders")
      .delete()
      .eq("id", id)
      .eq("user_id", userData.user.id);

    if (error) {
      console.error("Error deleting leader:", error);
      alert("Could not delete leader");
      return;
    }

    setLeaders((current) =>
      current.filter((leader) => leader.id !== id)
    );

    if (editingId === id) {
      cancelEdit();
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-red-600">
            Leader Library
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900 md:text-4xl">
            Saved Leaders
          </h1>

          <p className="mt-2 text-slate-500">
            Save leader photos and details for quick use in your posters.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[380px_1fr]">

          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId ? "Edit Leader" : "Add New Leader"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {editingId
                    ? "Update the saved leader details."
                    : "Add a leader to your library."}
                </p>
              </div>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="text-sm font-semibold text-slate-500 hover:text-slate-900"
                >
                  Cancel
                </button>
              )}
            </div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Leader Photo
            </label>

            <label className="mb-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 transition hover:border-red-400 hover:bg-red-50">
              {photo ? (
                <img
                  src={photo}
                  alt="Leader preview"
                  className="h-36 w-36 rounded-full object-cover ring-4 ring-white shadow-md"
                />
              ) : (
                <div className="flex h-36 w-36 items-center justify-center rounded-full bg-slate-200 text-center text-sm font-medium text-slate-500">
                  Select Photo
                </div>
              )}

              <span className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
                {uploading ? "Uploading..." : "Choose Photo"}
              </span>

              <input
                type="file"
                accept="image/*"
                onChange={uploadPhoto}
                className="hidden"
                disabled={uploading}
              />
            </label>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Leader Name
            </label>

            <input
              type="text"
              placeholder="Enter leader name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mb-4 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Position
            </label>

            <input
              type="text"
              placeholder="Enter position / designation"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="mb-6 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Party
            </label>

            <select
              value={partyId}
              onChange={(e) => setPartyId(e.target.value)}
              className="mb-4 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            >
              <option value="">Select party</option>
              {dbParties.map((party) => (
                <option key={party.id} value={party.id}>
                  {party.name}
                </option>
              ))}
            </select>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              State
            </label>

            <select
              value={stateId}
              onChange={(e) => setStateId(e.target.value)}
              className="mb-6 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            >
              <option value="">Select state</option>
              {dbStates.map((state) => (
                <option key={state.id} value={state.id}>
                  {state.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={saveLeader}
              disabled={saving || uploading}
              className="w-full rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? editingId
                  ? "Updating..."
                  : "Saving..."
                : editingId
                  ? "Update Leader"
                  : "Save Leader"}
            </button>
          </div>

          <div>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Your Leaders
                </h2>

                <p className="text-sm text-slate-500">
                  {leaders.length} saved leader
                  {leaders.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <p className="font-medium text-slate-600">
                  Loading leaders...
                </p>
              </div>
            ) : leaders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-2xl">
                  +
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  No saved leaders yet
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Add your first leader using the form.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {leaders.map((leader) => (
                  <div
                    key={leader.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex flex-col items-center p-6 text-center">
                      <img
                        src={leader.photo_url}
                        alt={leader.name}
                        className="h-32 w-32 rounded-full object-cover ring-4 ring-slate-100"
                      />

                      <h3 className="mt-4 line-clamp-2 text-lg font-bold text-slate-900">
                        {leader.name}
                      </h3>

                      <p className="mt-1 min-h-10 text-sm text-slate-500">
                        {leader.position}
                      </p>

                      <div className="mt-5 grid w-full grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => startEdit(leader)}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteLeader(leader.id)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
