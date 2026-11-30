"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type PhotoItem = {
  id: string;
  name: string;
  url: string;
};

export default function MyPhotos() {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { data, error } = await supabase
        .from("user_photos")
        .select("id, name, photo_url, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
        setPhotos([]);
        return;
      }

      const items: PhotoItem[] = (data || []).map((item) => ({
        id: String(item.id),
        name: item.name || "Photo",
        url: item.photo_url,
      }));

      setPhotos(items);
    } catch (error) {
      console.error(error);
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  };

  const uploadPhoto = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    try {
      setUploading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      const fileExt =
        file.name.split(".").pop()?.toLowerCase() || "jpg";

      const fileName =
        `${Date.now()}-${crypto.randomUUID()}.${fileExt}`;

      const filePath = `${user.id}/${fileName}`;

      const { error } = await supabase.storage
        .from("user-photos")
        .upload(filePath, file, {
          upsert: false,
          contentType: file.type || "image/jpeg",
        });

      if (error) {
        console.error(error);
        alert("Photo upload failed. Please try again.");
        return;
      }

      const publicUrl = supabase.storage
        .from("user-photos")
        .getPublicUrl(filePath).data.publicUrl;

      const { error: dbError } = await supabase
        .from("user_photos")
        .insert({
          user_id: user.id,
          name: file.name,
          photo_url: publicUrl,
        });

      if (dbError) {
        console.error(dbError);

        await supabase.storage
          .from("user-photos")
          .remove([filePath]);

        alert("Photo could not be saved. Please try again.");
        return;
      }

      await loadPhotos();
    } catch (error) {
      console.error(error);
      alert("Photo upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const deletePhoto = async (photo: PhotoItem) => {
    const confirmed = window.confirm(
      "Delete this photo?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(photo.id);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      let storagePath = "";

      try {
        const url = new URL(photo.url);
        const marker = "/storage/v1/object/public/user-photos/";

        const index = url.pathname.indexOf(marker);

        if (index !== -1) {
          storagePath = decodeURIComponent(
            url.pathname.slice(index + marker.length)
          );
        }
      } catch {
        storagePath = "";
      }

      if (storagePath) {
        const { error: storageError } = await supabase.storage
          .from("user-photos")
          .remove([storagePath]);

        if (storageError) {
          console.error(storageError);
        }
      }

      const { error: dbError } = await supabase
        .from("user_photos")
        .delete()
        .eq("id", photo.id)
        .eq("user_id", user.id);

      if (dbError) {
        console.error(dbError);
        alert("Photo delete failed. Please try again.");
        return;
      }

      setPhotos((current) =>
        current.filter((item) => item.id !== photo.id)
      );
    } catch (error) {
      console.error(error);
      alert("Photo delete failed. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-red-600">
            Photo Library
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900 md:text-4xl">
            My Photos
          </h1>

          <p className="mt-2 text-slate-500">
            Upload and manage your personal photos for poster creation.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap items-center gap-4">
          <label className="cursor-pointer rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800">
            {uploading ? "Uploading..." : "Upload Photo"}

            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0];

                if (file) {
                  uploadPhoto(file);
                }

                event.currentTarget.value = "";
              }}
            />
          </label>

          <span className="text-sm text-slate-500">
            {photos.length} photo
            {photos.length === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <p className="font-medium text-slate-600">
              Loading photos...
            </p>
          </div>
        ) : photos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-2xl">
              +
            </div>

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              No photos yet
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Upload your first photo to start building your photo library.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-square bg-slate-100">
                  <img
                    src={photo.url}
                    alt={photo.name}
                    className="h-full w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => deletePhoto(photo)}
                    disabled={deletingId === photo.id}
                    className="absolute right-2 top-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white opacity-0 shadow transition hover:bg-red-700 group-hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {deletingId === photo.id ? "Deleting..." : "Delete"}
                  </button>
                </div>

                <div className="p-3">
                  <p
                    className="truncate text-sm font-medium text-slate-700"
                    title={photo.name}
                  >
                    {photo.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
