"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { toPng } from "html-to-image";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function readImage(file: File, done: (value: string) => void) {
  if (!file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === "string") done(reader.result);
  };
  reader.readAsDataURL(file);
}

const categories = ["Political", "Festival", "Business", "Birthday", "Community", "Custom"];
const styles = ["Premium editorial", "Cinematic", "Bold campaign", "Elegant minimal", "Festive colour"];

export default function AIStudioPosterProPage() {
  const [prompt, setPrompt] = useState("");
  const [category, setCategory] = useState("Political");
  const [style, setStyle] = useState("Premium editorial");
  const [quality, setQuality] = useState("medium");
  const [headline, setHeadline] = useState("Your headline");
  const [subtitle, setSubtitle] = useState("A clear message that brings people together.");
  const [partyName, setPartyName] = useState("Lok Janshakti Party");
  const [partyMark, setPartyMark] = useState("LJP");
  const [portrait, setPortrait] = useState("");
  const [artwork, setArtwork] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [mobilePosterStep, setMobilePosterStep] = useState<"details" | "preview">("details");
  const posterRef = useRef<HTMLDivElement>(null);

  const generate = async () => {
    if (!prompt.trim()) {
      setError("Describe your poster idea first.");
      return;
    }
    if (/baba\s*banda\s*singh\s*bahadur/i.test(prompt) && /agman\s*purab|aagman\s*purab/i.test(prompt)) {
      setHeadline("ਬਾਬਾ ਬੰਦਾ ਸਿੰਘ ਬਹਾਦਰ ਜੀ ਦਾ ਆਗਮਨ ਪੁਰਬ");
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("prompt", prompt.trim());
      formData.append("category", String(category));
      formData.append("style", String(style));
      formData.append("quality", String(quality));

      if (portrait) {
        const portraitBlob = await (await fetch(portrait)).blob();
        const portraitType = portraitBlob.type || "image/png";
        const portraitExtension = portraitType === "image/jpeg" ? "jpg" : portraitType === "image/webp" ? "webp" : "png";
        formData.append("image", portraitBlob, `portrait.${portraitExtension}`);
      }

      const response = await fetch("/api/ai-studio-pro", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Poster generation failed.");
      if (typeof result.image !== "string" || !result.image.startsWith("data:image/")) {
        throw new Error("The image service did not return a usable image.");
      }
      setArtwork(result.image);
      setMobilePosterStep("preview");
      setMessage("Artwork generated. Your app branding and footer remain in the poster frame.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate the poster. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const downloadPoster = async () => {
    if (!posterRef.current || !artwork) return;
    try {
      setMessage("Preparing high-resolution PNG…");
      const width = posterRef.current.getBoundingClientRect().width || 432;
      const png = await toPng(posterRef.current, { cacheBust: true, pixelRatio: 1080 / width });
      const link = document.createElement("a");
      link.download = "ai-studio-poster-pro-1080x1350.png";
      link.href = png;
      link.click();
      setMessage("Poster downloaded.");
    } catch {
      setError("PNG export failed. Try again with a smaller uploaded portrait.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-4 sm:px-7">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></svg>
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] font-black uppercase tracking-[0.18em] text-[#B96A12]">Creative AI workspace</span>
              <span className="block truncate text-lg font-black tracking-tight sm:text-xl">Safri Poster Studio · AI Pro</span>
            </span>
          </Link>
          <Link href="/dashboard" className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50">← Dashboard</Link>
        </div>
        <div className="h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600" />
      </header>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
        <div className="mb-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#B96A12]">Your idea, your design</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Create a poster from a prompt</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Describe the mood, subject and message. AI creates the central artwork; your poster's app header, tricolour line and footer are composed separately.</p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[430px_minmax(0,1fr)]">
          <section className={`overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_14px_40px_rgba(49,46,129,0.08)] ${mobilePosterStep === "details" ? "block" : "hidden"} lg:block`}>
            <div className="bg-gradient-to-r from-[#101D3A] to-[#243B63] p-5 text-white">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-200">AI Poster Assistant</p>
              <h2 className="mt-1 text-xl font-black">What would you like to create?</h2>
              <p className="mt-2 text-sm leading-5 text-slate-200">Use your own words. You are not restricted to festival posters.</p>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">Poster category</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {categories.map((item) => (
                    <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-full border px-3 py-2 text-xs font-extrabold transition ${category === item ? "border-amber-600 bg-amber-50 text-[#8A4B08]" : "border-slate-200 bg-white text-slate-600 hover:border-amber-300"}`}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">Describe your poster idea</label>
                <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={3000} rows={6} placeholder="Example: A dramatic Punjabi political rally poster with a confident leader, energetic crowd, warm golden light and strong red-green visual accents. Leave clean space for the headline." className={inputClass + " mt-2 min-h-36 resize-y"} />
                <p className="mt-1 text-right text-[11px] text-slate-400">{prompt.length}/3000</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">Visual style</label>
                  <select className={inputClass} value={style} onChange={(e) => setStyle(e.target.value)}>
                    {styles.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">Quality</label>
                  <select className={inputClass} value={quality} onChange={(e) => setQuality(e.target.value)}>
                    <option value="low">Draft · lower cost</option>
                    <option value="medium">Professional</option>
                    <option value="high">High detail</option>
                  </select>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-3">
                <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">Add your portrait (optional)</label>
                <input type="file" accept="image/*" className={inputClass} onChange={(e) => { const file = e.currentTarget.files?.[0]; if (file) readImage(file, setPortrait); }} />
                {portrait && <div className="mt-3 flex items-center gap-3"><img src={portrait} alt="Portrait upload" className="h-12 w-12 rounded-xl object-cover" /><span className="text-xs font-bold text-emerald-700">Portrait will be placed on the final poster</span><button type="button" onClick={() => setPortrait("")} className="ml-auto text-xs font-bold text-red-700">Remove</button></div>}
                <p className="mt-2 text-xs leading-5 text-slate-500">Your uploaded portrait is layered onto the final design separately; it is not sent to the image model.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">Poster headline</label>
                  <input className={inputClass} value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={100} />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">Party / footer name</label>
                  <input className={inputClass} value={partyName} onChange={(e) => setPartyName(e.target.value)} maxLength={80} />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">Supporting message</label>
                <textarea className={inputClass} rows={2} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={250} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">Short party mark</label>
                  <input className={inputClass} value={partyMark} onChange={(e) => setPartyMark(e.target.value)} maxLength={12} />
                </div>
                <div className="flex items-end">
                  <button type="button" disabled={busy || !prompt.trim()} onClick={generate} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#101D3A] px-3 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#243B63] disabled:cursor-not-allowed disabled:opacity-50">
                    {busy ? "Generating..." : "Generate poster"}
                  </button>
                </div>
              </div>

                    {busy ? "Generating..." : "Generate poster"}
              {error && <p role="alert" className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-800">{error}</p>}
              {message && <p role="status" className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">{message}</p>}
              <p className="text-[11px] leading-5 text-slate-400">Image generation uses the OpenAI API key configured on your server and consumes API credits only when you generate.</p>
            </div>
          </section>

          <section className={`min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_14px_40px_rgba(49,46,129,0.08)] sm:p-6 ${mobilePosterStep === "preview" ? "block" : "hidden"} lg:block`}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#B96A12]">Live poster canvas</p>
                <h2 className="mt-1 text-lg font-black">Artwork preview</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setMobilePosterStep("details")} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 lg:hidden">Edit Details</button>
                <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-[#8A4B08]">4:5 | 1080 x 1350</span>
              </div>
            </div>

            <div className="mx-auto max-w-[560px] rounded-2xl bg-slate-100 p-3 sm:p-6">
              <div ref={posterRef} className="relative mx-auto flex w-full max-w-[460px] flex-col overflow-hidden bg-slate-950 shadow-[0_18px_45px_rgba(15,23,42,0.25)]" style={{ aspectRatio: "4 / 5" }}>
                <div className="flex h-[13%] shrink-0 items-center gap-3 bg-gradient-to-r from-red-800 via-red-700 to-red-900 px-[4%] text-white">
                  <div className="flex h-[70%] aspect-square shrink-0 items-center justify-center rounded-full border-2 border-amber-300 bg-white px-1 text-center text-[clamp(8px,2vw,15px)] font-black text-red-800">{partyMark || "PARTY"}</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[clamp(6px,1.6vw,12px)] font-black uppercase leading-tight tracking-[0.08em]">Safri Poster Studio</p>
                    <p className="mt-1 truncate text-[clamp(7px,1.8vw,14px)] font-extrabold">{partyName || "Your organization"}</p>
                  </div>
                </div>
                <div className="flex h-[5px] shrink-0">
                  <span className="w-1/3 bg-[#FF9933]" /><span className="w-1/3 bg-white" /><span className="w-1/3 bg-[#138808]" />
                </div>

                <div className={`relative flex min-h-0 flex-1 flex-col overflow-hidden ${artwork ? "bg-slate-900" : "bg-gradient-to-br from-indigo-950 via-violet-800 to-fuchsia-700"}`}>
                  {artwork && <img src={artwork} alt="Generated poster artwork" className="absolute inset-0 h-full w-full object-cover object-center" />}
                  <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/15 to-slate-950/80" />
                  {portrait && (
                    <img
                      src={portrait}
                      alt="Uploaded portrait"
                      className="absolute z-10 bottom-[2%] right-[3%] h-[48%] w-[44%] object-contain object-bottom drop-shadow-2xl"
                    />
                  )}
                  {!artwork && (
                    <>
                      <div className="absolute -right-8 top-10 h-40 w-40 rounded-full bg-fuchsia-400/30 blur-2xl" />
                      <div className="absolute -bottom-6 -left-5 h-48 w-48 rounded-full bg-indigo-400/40 blur-2xl" />
                      <div className="relative m-auto max-w-[80%] text-center text-white">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/25 bg-white/10 text-3xl">✦</div>
                        <p className="mt-4 text-sm font-black">Your generated artwork appears here</p>
                        <p className="mt-2 text-xs leading-5 text-white/70">Write a prompt, then generate the first design.</p>
                      </div>
                    </>
                  )}
                  <div className="absolute right-[4%] top-[5%] z-10 max-h-[80%] w-[43%] overflow-hidden px-[1%] text-left text-white drop-shadow-lg">
                    <span className="inline-block rounded-full border border-white/40 bg-black/30 px-3 py-1 text-[clamp(6px,1.25vw,10px)] font-black uppercase tracking-[0.15em]">{category}</span>
                    <h3 className="mt-3 break-words text-[clamp(19px,5vw,38px)] font-black leading-[1.02] tracking-tight">{headline || "Your headline"}</h3>
                    <p className="mt-2 break-words text-[clamp(8px,1.7vw,13px)] font-bold leading-snug text-white/90">{subtitle}</p>
                  </div>


                </div>

                <div className="flex h-[11%] shrink-0 items-center justify-center bg-gradient-to-r from-green-800 via-green-700 to-green-900 px-4 text-center text-white">
                  <div>
                    <p className="text-[clamp(8px,1.9vw,14px)] font-black uppercase tracking-[0.04em]">{partyName || "Your organization"}</p>
                    <p className="mt-1 text-[clamp(6px,1.25vw,10px)] font-bold uppercase tracking-[0.14em]">Safri Poster Studio</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mx-auto mt-5 flex max-w-[560px] flex-wrap justify-center gap-3">
              <button type="button" disabled={!artwork || busy} onClick={downloadPoster} className="rounded-xl bg-[#101D3A] px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#243B63] disabled:cursor-not-allowed disabled:opacity-40">Download PNG</button>
              <button type="button" disabled={busy || !prompt.trim()} onClick={generate} className="rounded-xl border border-amber-300 bg-white px-5 py-3 text-sm font-extrabold text-[#8A4B08] transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40">Regenerate artwork</button>
            </div>
            <p className="mx-auto mt-4 max-w-[560px] text-center text-xs leading-5 text-slate-500">The app header, tricolour divider and green footer are composed by the studio around the generated artwork.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
