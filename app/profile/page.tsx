"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAppLanguage } from "@/app/components/AppLanguageProvider";

export default function ProfilePage() {
  const language = useAppLanguage();
  const tr = (pa: string, hi: string, en: string) => language === "pa" ? pa : language === "hi" ? hi : en;
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoUploading, setPhotoUploading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState("");
  const [partyId, setPartyId] = useState("");
  const [stateId, setStateId] = useState("");
  const [languagePreference, setLanguagePreference] = useState("");

  const getDefaultLanguageForState = (state: string) => {
    if (state === "punjab") return "pa";

    if ([
      "haryana",
      "himachal",
      "delhi",
      "rajasthan",
      "uttar-pradesh",
      "uttarakhand",
      "madhya-pradesh",
      "bihar",
      "jharkhand",
      "chhattisgarh",
    ].includes(state)) {
      return "hi";
    }

    return "en";
  };
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "email, full_name, position, party_id, state_id, language_preference, phone, address, instagram_url, facebook_url, youtube_url, photo_url"
        )
        .eq("id", user.id)
        .single();

      if (error) {
        console.error(error);
        return;
      }

      setEmail(user.email || "");
      setPhotoUrl(data.photo_url || "");
      setFullName(data.full_name || "");
      setPosition(data.position || "");
      setPartyId(data.party_id || "");
      setStateId(data.state_id || "");
      setLanguagePreference(data.language_preference || "");
      setPhone(data.phone || "");
      setAddress(data.address || "");
      setInstagramUrl(data.instagram_url || "");
      setFacebookUrl(data.facebook_url || "");
      setYoutubeUrl(data.youtube_url || "");
    } finally {
      setLoading(false);
    }
  };

  const uploadProfilePhoto = async (file: File) => {
    setPhotoUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { window.location.href = "/login"; return; }
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${user.id}/profile.${extension}`;
      const { error } = await supabase.storage.from("profile-photos").upload(path, file, { upsert: true, contentType: file.type });
      if (error) {
        console.error("Profile photo upload failed:", error);
        alert(tr("\u0A2B\u0A4B\u0A1F\u0A4B \u0A05\u0A2A\u0A32\u0A4B\u0A21 \u0A28\u0A39\u0A40\u0A02 \u0A39\u0A4B \u0A38\u0A15\u0A40", "\u092B\u093C\u094B\u091F\u094B \u0905\u092A\u0932\u094B\u0921 \u0928\u0939\u0940\u0902 \u0939\u094B \u0938\u0915\u0940", "Photo upload failed") + ": " + error.message);
        return;
      }
      const { data } = supabase.storage.from("profile-photos").getPublicUrl(path);
      setPhotoUrl(data.publicUrl);
    } finally {
      setPhotoUploading(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          position: position.trim(),
          party_id: partyId.trim(),
          state_id: stateId.trim(),
          language_preference: languagePreference || null,
          phone: phone.trim(),
          address: address.trim(),
          instagram_url: instagramUrl.trim(),
          facebook_url: facebookUrl.trim(),
          youtube_url: youtubeUrl.trim(),
          photo_url: photoUrl.trim(),
        })
        .eq("id", user.id);

      if (error) {
        console.error(error);
        alert(tr("\u0A2A\u0A4D\u0A30\u0A4B\u0A2B\u0A3E\u0A08\u0A32 \u0A38\u0A47\u0A35 \u0A28\u0A39\u0A40\u0A02 \u0A39\u0A4B \u0A38\u0A15\u0A40\u0964 \u0A26\u0A41\u0A2C\u0A3E\u0A30\u0A3E \u0A15\u0A4B\u0A38\u0A3C\u0A3F\u0A38\u0A3C \u0A15\u0A30\u0A4B\u0964", "\u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u0938\u0947\u0935 \u0928\u0939\u0940\u0902 \u0939\u094B \u0938\u0915\u0940\u0964 \u0926\u094B\u092C\u093E\u0930\u093E \u0915\u094B\u0936\u093F\u0936 \u0915\u0930\u0947\u0902\u0964", "Profile save failed. Please try again."));
        return;
      }

      window.dispatchEvent(new Event("app-language-updated"));
      alert(tr("\u0A2A\u0A4D\u0A30\u0A4B\u0A2B\u0A3E\u0A08\u0A32 \u0A38\u0A2B\u0A32\u0A24\u0A3E\u0A2A\u0A42\u0A30\u0A35\u0A15 \u0A38\u0A47\u0A35 \u0A39\u0A4B \u0A17\u0A08\u0964", "\u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u0938\u092B\u093C\u0932\u0924\u093E\u092A\u0942\u0930\u094D\u0935\u0915 \u0938\u0947\u0935 \u0939\u094B \u0917\u0908\u0964", "Profile saved successfully."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-white">
        {language === "pa" ? "ਪ੍ਰੋਫ਼ਾਈਲ ਲੋਡ ਹੋ ਰਹੀ ਹੈ..." : language === "hi" ? "प्रोफ़ाइल लोड हो रही है..." : "Loading profile..."}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold">{language === "pa" ? "ਮੇਰੀ ਪ੍ਰੋਫ਼ਾਈਲ" : language === "hi" ? "मेरी प्रोफ़ाइल" : "My Profile"}</h1>
        <p className="mt-2 text-slate-400">
          {language === "pa" ? "ਪੋਸਟਰ ਸਟੂਡੀਓ ਵਿੱਚ ਵਰਤੀ ਜਾਣ ਵਾਲੀ ਤੁਹਾਡੀ ਨਿੱਜੀ ਜਾਣਕਾਰੀ।" : language === "hi" ? "पोस्टर स्टूडियो में उपयोग की जाने वाली आपकी व्यक्तिगत जानकारी।" : "Your personal information used across Poster Studio."}
        </p>

        <div className="mt-8 space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A08\u0A2E\u0A47\u0A32", "\u0908\u092E\u0947\u0932", "Email")}
            </label>
            <input
              value={email}
              disabled
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-slate-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A2A\u0A4D\u0A30\u0A4B\u0A2B\u0A3E\u0A08\u0A32 \u0A2B\u0A4B\u0A1F\u0A4B", "\u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u092B\u093C\u094B\u091F\u094B", "Profile Photo")}
            </label>
            <div className="flex items-center gap-5">
              <div className="h-24 w-24 overflow-hidden rounded-full border border-slate-700 bg-slate-800">
                {photoUrl ? <img src={photoUrl} alt={tr("\u0A2A\u0A4D\u0A30\u0A4B\u0A2B\u0A3E\u0A08\u0A32", "\u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932", "Profile")} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-sm text-slate-500">{tr("\u0A2B\u0A4B\u0A1F\u0A4B \u0A28\u0A39\u0A40\u0A02", "\u0915\u094B\u0908 \u092B\u093C\u094B\u091F\u094B \u0928\u0939\u0940\u0902", "No Photo")}</div>}
              </div>
              <div>
                <input type="file" accept="image/*" disabled={photoUploading} onChange={(e) => { const file = e.target.files?.[0]; if (file) uploadProfilePhoto(file); }} className="block text-sm text-slate-400" />
                <p className="mt-2 text-xs text-slate-500">{photoUploading ? tr("\u0A05\u0A2A\u0A32\u0A4B\u0A21 \u0A39\u0A4B \u0A30\u0A3F\u0A39\u0A3E \u0A39\u0A48...", "\u0905\u092A\u0932\u094B\u0921 \u0939\u094B \u0930\u0939\u093E \u0939\u0948...", "Uploading...") : tr("\u0A06\u0A2A\u0A23\u0A40 \u0A2A\u0A4D\u0A30\u0A4B\u0A2B\u0A3E\u0A08\u0A32 \u0A2B\u0A4B\u0A1F\u0A4B \u0A05\u0A2A\u0A32\u0A4B\u0A21 \u0A15\u0A30\u0A4B", "\u0905\u092A\u0928\u0940 \u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u092B\u093C\u094B\u091F\u094B \u0905\u092A\u0932\u094B\u0921 \u0915\u0930\u0947\u0902", "Upload your profile photo")}</p>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A2A\u0A42\u0A30\u0A3E \u0A28\u0A3E\u0A2E", "\u092A\u0942\u0930\u093E \u0928\u093E\u092E", "Full Name")}
            </label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A05\u0A39\u0A41\u0A26\u0A3E", "\u092A\u0926", "Position")}
            </label>
            <input
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A2A\u0A3E\u0A30\u0A1F\u0A40", "\u092A\u093E\u0930\u094D\u091F\u0940", "Party")}
            </label>
            <select
              value={partyId}
              onChange={(e) => setPartyId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            >
              <option value="">{tr("\u0A2A\u0A3E\u0A30\u0A1F\u0A40 \u0A1A\u0A41\u0A23\u0A4B", "\u092A\u093E\u0930\u094D\u091F\u0940 \u091A\u0941\u0928\u0947\u0902", "Select Party")}</option>
              <option value="ljp">Lok Janshakti Party</option>
              <option value="bjp">Bharatiya Janata Party</option>
              <option value="congress">Indian National Congress</option>
              <option value="aap">Aam Aadmi Party</option>
              <option value="sad">Shiromani Akali Dal</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A30\u0A3E\u0A1C", "\u0930\u093E\u091C\u094D\u092F", "State")}
            </label>
            <select
              value={stateId}
              onChange={(e) => setStateId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            >
              <option value="">{tr("\u0A30\u0A3E\u0A1C \u0A1A\u0A41\u0A23\u0A4B", "\u0930\u093E\u091C\u094D\u092F \u091A\u0941\u0928\u0947\u0902", "Select State")}</option>
              <option value="punjab">Punjab</option>
              <option value="haryana">Haryana</option>
              <option value="himachal">Himachal Pradesh</option>
              <option value="delhi">Delhi</option>
              <option value="rajasthan">Rajasthan</option>
              <option value="uttar-pradesh">Uttar Pradesh</option>
              <option value="uttarakhand">Uttarakhand</option>
              <option value="jammu-kashmir">Jammu & Kashmir</option>
              <option value="ladakh">Ladakh</option>
              <option value="chandigarh">Chandigarh</option>
              <option value="maharashtra">Maharashtra</option>
              <option value="gujarat">Gujarat</option>
              <option value="madhya-pradesh">Madhya Pradesh</option>
              <option value="bihar">Bihar</option>
              <option value="jharkhand">Jharkhand</option>
              <option value="west-bengal">West Bengal</option>
              <option value="odisha">Odisha</option>
              <option value="chhattisgarh">Chhattisgarh</option>
              <option value="goa">Goa</option>
              <option value="karnataka">Karnataka</option>
              <option value="kerala">Kerala</option>
              <option value="tamil-nadu">Tamil Nadu</option>
              <option value="telangana">Telangana</option>
              <option value="andhra-pradesh">Andhra Pradesh</option>
              <option value="assam">Assam</option>
              <option value="arunachal-pradesh">Arunachal Pradesh</option>
              <option value="manipur">Manipur</option>
              <option value="meghalaya">Meghalaya</option>
              <option value="mizoram">Mizoram</option>
              <option value="nagaland">Nagaland</option>
              <option value="sikkim">Sikkim</option>
              <option value="tripura">Tripura</option>
              <option value="puducherry">Puducherry</option>
              <option value="andaman">Andaman & Nicobar Islands</option>
              <option value="dadra-nagar-haveli">Dadra & Nagar Haveli</option>
              <option value="lakshadweep">Lakshadweep</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A10\u0A2A \u0A26\u0A40 \u0A2D\u0A3E\u0A38\u0A3C\u0A3E", "\u0910\u092A \u0915\u0940 \u092D\u093E\u0937\u093E", "App Language")}
            </label>
            <select
              value={languagePreference}
              onChange={(e) => setLanguagePreference(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            >
              <option value="">{tr("\u0A06\u0A1F\u0A4B (\u0A30\u0A3E\u0A1C \u0A26\u0A3E \u0A21\u0A3F\u0A2B\u0A3C\u0A3E\u0A32\u0A1F)", "\u0911\u091F\u094B (\u0930\u093E\u091C\u094D\u092F \u0915\u093E \u0921\u093F\u092B\u093C\u0949\u0932\u094D\u091F)", "Auto (State default)")}</option>
              <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="en">English</option>
            </select>
            <p className="mt-2 text-xs text-slate-400">
              Auto mode follows your selected state's default language.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A2B\u0A4B\u0A28", "\u092B\u094B\u0928", "Phone")}
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A2A\u0A24\u0A3E", "\u092A\u0924\u093E", "Address")}
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A07\u0A70\u0A38\u0A1F\u0A3E\u0A17\u0A4D\u0A30\u0A3E\u0A2E URL", "\u0907\u0902\u0938\u094D\u091F\u093E\u0917\u094D\u0930\u093E\u092E URL", "Instagram URL")}
            </label>
            <input
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A2B\u0A47\u0A38\u0A2C\u0A41\u0A71\u0A15 URL", "\u092B\u093C\u0947\u0938\u092C\u0941\u0915 URL", "Facebook URL")}
            </label>
            <input
              value={facebookUrl}
              onChange={(e) => setFacebookUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              {tr("\u0A2F\u0A42\u0A1F\u0A3F\u0A0A\u0A2C URL", "\u092F\u0942\u091F\u094D\u092F\u0942\u092C URL", "YouTube URL")}
            </label>
            <input
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            />
          </div>

          <button
            onClick={saveProfile}
            disabled={saving}
            className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
          >
            {saving ? tr("\u0A38\u0A47\u0A35 \u0A39\u0A4B \u0A30\u0A3F\u0A39\u0A3E \u0A39\u0A48...", "\u0938\u0947\u0935 \u0939\u094B \u0930\u0939\u093E \u0939\u0948...", "Saving...") : tr("\u0A2A\u0A4D\u0A30\u0A4B\u0A2B\u0A3E\u0A08\u0A32 \u0A38\u0A47\u0A35 \u0A15\u0A30\u0A4B", "\u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u0938\u0947\u0935 \u0915\u0930\u0947\u0902", "Save Profile")}
          </button>
        </div>
      </div>
    </main>
  );
}
