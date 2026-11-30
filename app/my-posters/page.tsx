"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type SavedPoster = {
  id: string;
  title: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  poster_data: Record<string, unknown> | null;
};

export default function MyPosters() {
  const router = useRouter();

  const [posters, setPosters] = useState<SavedPoster[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPosters();
  }, []);

  const loadPosters = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data, error } = await supabase
        .from("saved_posters")
        .select(
          "id, title, image_url, poster_data, created_at, updated_at"
        )
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (error) {
        console.error(error);
        return;
      }

      setPosters(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const duplicatePoster = async (poster: SavedPoster) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      let duplicatedImageUrl = poster.image_url;

      if (poster.image_url) {
        const marker = "/storage/v1/object/public/saved-posters/";
        const markerIndex = poster.image_url.indexOf(marker);

        if (markerIndex !== -1) {
          const sourcePath = poster.image_url.slice(markerIndex + marker.length);
          const extension = sourcePath.toLowerCase().endsWith(".jpg") || sourcePath.toLowerCase().endsWith(".jpeg") ? "jpg" : "png";
          const newPath = user.id + "/" + crypto.randomUUID() + "-duplicate." + extension;

          const { error: copyError } = await supabase.storage.from("saved-posters").copy(sourcePath, newPath);

          if (copyError) throw copyError;

          const { data: publicData } = supabase.storage.from("saved-posters").getPublicUrl(newPath);
          duplicatedImageUrl = publicData.publicUrl;
        }
      }

      const { error } = await supabase.from("saved_posters").insert({
        user_id: user.id,
        title: (poster.title || "Untitled Poster") + " Copy",
        image_url: duplicatedImageUrl,
        poster_data: poster.poster_data || {},
      });

      if (error) {
        console.error(error);
        alert("Duplicate failed. Please try again.");
        return;
      }

      await loadPosters();
    } catch (error) {
      console.error(error);
      alert("Duplicate failed. Please try again.");
    }
  };
  const deletePoster = async (id: string) => {
    const confirmed = window.confirm(
      "Delete this saved poster?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("saved_posters")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      alert("Delete failed. Please try again.");
      return;
    }

    setPosters((current) =>
      current.filter((poster) => poster.id !== id)
    );
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900">
              My Posters
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Your saved posters are stored online.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/create-poster")}
            className="rounded-2xl bg-slate-900 px-5 py-3 font-black text-white shadow-lg"
          >
            + Create Poster
          </button>
        </div>

        {loading ? (
          <div className="rounded-3xl bg-white p-8 text-center text-slate-500 shadow">
            Loading your posters...
          </div>
        ) : posters.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center shadow">
            <h2 className="text-xl font-black text-slate-900">
              No saved posters yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Create a poster and use Save Poster to keep it here.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posters.map((poster) => (
              <div
                key={poster.id}
                className="overflow-hidden rounded-3xl bg-white shadow-lg"
              >
                <div className="h-72 overflow-hidden bg-slate-100">
                  {poster.image_url ? (
                    <img
                      src={poster.image_url}
                      alt={poster.title || "Saved Poster"}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-6">
                      <div className="rounded-2xl bg-white/90 px-5 py-4 text-center shadow">
                        <div className="text-lg font-black text-slate-900">
                          {poster.title || "Untitled Poster"}
                        </div>
                        <div className="mt-1 text-xs font-bold text-slate-500">
                          {(poster.poster_data?.stateId as string) || "All India"}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h2 className="truncate text-lg font-black text-slate-900">
                    {poster.title || "Untitled Poster"}
                  </h2>
                  <div className="mt-2 text-sm text-slate-500">{String(poster.poster_data?.occasion || "General").replace(/^./, (c) => c.toUpperCase())} · {({ en: "English", pa: "Punjabi", hi: "Hindi" } as Record<string, string>)[String(poster.poster_data?.language || "en")] || String(poster.poster_data?.language || "en")}</div>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => router.push(`/create-poster?poster=${poster.id}`)}
                      className="rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-black text-white"
                    >
                      Open
                    </button>

                    <button
                      type="button"
                      onClick={() => duplicatePoster(poster)}
                      className="rounded-xl bg-blue-100 px-3 py-2.5 text-sm font-black text-blue-700"
                    >
                      Duplicate
                    </button>

                    <button
                      type="button"
                      onClick={() => deletePoster(poster.id)}
                      className="rounded-xl bg-red-100 px-3 py-2.5 text-sm font-black text-red-700"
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
    </main>
  );
}
