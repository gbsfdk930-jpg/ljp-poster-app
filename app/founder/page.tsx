import type { Metadata } from "next";

const siteUrl = "https://ljp-poster-app.vercel.app";
const founderUrl = `${siteUrl}/founder`;

export const metadata: Metadata = {
  title: "Gurbinder Singh Safri | Founder of Safri Poster Studio",
  description:
    "Learn about Gurbinder Singh Safri, the founder of Safri Poster Studio, a platform for creating professional posters and creative designs.",
  alternates: {
    canonical: founderUrl,
  },
  openGraph: {
    title: "Gurbinder Singh Safri | Founder of Safri Poster Studio",
    description:
      "Meet the founder of Safri Poster Studio.",
    url: founderUrl,
    siteName: "Safri Poster Studio",
    type: "profile",
  },
  robots: {
    index: true,
    follow: true,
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
      worksFor: {
        "@id": `${siteUrl}/#organization`,
      },
      url: founderUrl,
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Safri Poster Studio",
      url: siteUrl,
      founder: {
        "@id": `${founderUrl}#person`,
      },
    },
  ],
};

export default function FounderPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <article className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-400">
          Safri Poster Studio
        </p>

        <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
          Gurbinder Singh Safri
        </h1>

        <p className="mt-4 text-xl font-medium text-amber-300">
          Founder of Safri Poster Studio
        </p>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">About the Founder</h2>

          <p className="mt-4 leading-8 text-slate-300">
            Gurbinder Singh Safri is the founder of Safri Poster Studio,
            a creative platform developed to help people create professional
            posters, political designs, festival greetings, event announcements
            and social media designs.
          </p>

          <p className="mt-5 leading-8 text-slate-300">
            The platform brings poster creation and customization tools
            together to make the design process more accessible.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 p-6">
          <h2 className="text-2xl font-semibold">About Safri Poster Studio</h2>

          <p className="mt-4 leading-8 text-slate-300">
            Safri Poster Studio is a poster creation platform that helps
            users create, customize and share designs for different occasions
            and purposes.
          </p>

          <a
            href={siteUrl}
            className="mt-6 inline-flex rounded-xl bg-amber-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            Visit Safri Poster Studio
          </a>
        </div>
      </article>
    </main>
  );
}