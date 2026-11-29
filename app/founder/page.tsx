import type { Metadata } from "next";

const siteUrl = "https://ljp-poster-app.vercel.app";
const founderUrl = `${siteUrl}/founder`;

export const metadata: Metadata = {
  title: "Gurbinder Singh Safri | Founder of Safri Poster Studio",
  description:
    "Learn about Gurbinder Singh Safri, founder of Safri Poster Studio, a platform for creating professional posters, festival greetings, event announcements and social media designs.",
  alternates: {
    canonical: founderUrl,
  },
  openGraph: {
    title: "Gurbinder Singh Safri | Founder of Safri Poster Studio",
    description:
      "Founder of Safri Poster Studio — Create. Customize. Share.",
    url: founderUrl,
    siteName: "Safri Poster Studio",
    type: "profile",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${founderUrl}#person`,
      name: "Gurbinder Singh Safri",
      jobTitle: "Founder",
      description:
        "Founder of Safri Poster Studio, a digital platform for creating professional posters and social media designs.",
      worksFor: {
        "@id": `${siteUrl}/#organization`,
      },
      url: founderUrl,
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Safri Poster Studio",
      url: `${siteUrl}/`,
      description:
        "Safri Poster Studio helps people create professional political posters, festival greetings, event announcements and social media designs.",
      founder: {
        "@id": `${founderUrl}#person`,
      },
    },
  ],
};

export default function FounderPage() {
  return (
    <main className="min-h-screen bg-[#0b1426] px-5 py-16 text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <article className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-white/[0.05] p-7 shadow-xl sm:p-12">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-amber-300">
          SAFRI POSTER STUDIO
        </p>

        <h1 className="mt-5 text-3xl font-black text-amber-100 sm:text-5xl">
          Gurbinder Singh Safri
        </h1>

        <p className="mt-4 text-lg font-semibold text-amber-200">
          Founder of Safri Poster Studio
        </p>

        <div className="my-7 flex h-1 w-24 overflow-hidden rounded-full">
          <span className="flex-1 bg-orange-400" />
          <span className="flex-1 bg-white" />
          <span className="flex-1 bg-green-500" />
        </div>

        <p className="leading-8 text-slate-300">
          Gurbinder Singh Safri is the founder of Safri Poster Studio, a
          creative platform built to help people create professional political
          posters, festival greetings, event announcements and social media
          designs.
        </p>

        <p className="mt-5 leading-8 text-slate-300">
          Safri Poster Studio focuses on making poster creation accessible
          through customizable designs, photo options and support for multiple
          languages.
        </p>

        <p className="mt-8 text-sm font-bold tracking-widest text-amber-300">
          CREATE. CUSTOMIZE. SHARE.
        </p>

        <a
          href="/"
          className="mt-8 inline-flex rounded-full border border-amber-300/50 px-6 py-3 text-sm font-bold text-amber-100 transition hover:bg-amber-300/10"
        >
          Visit Safri Poster Studio
        </a>
      </article>
    </main>
  );
}