import OpenAI from "openai";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

import { createWorker } from "tesseract.js";
import { join } from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const validStates = new Set([
  "punjab", "haryana", "himachal", "delhi", "rajasthan",
  "uttar-pradesh", "uttarakhand", "jammu-kashmir", "ladakh",
  "chandigarh", "maharashtra", "gujarat", "madhya-pradesh",
  "bihar", "jharkhand", "west-bengal", "odisha", "chhattisgarh",
  "goa", "karnataka", "kerala", "tamil-nadu", "telangana",
  "andhra-pradesh", "assam", "arunachal-pradesh", "manipur",
  "meghalaya", "mizoram", "nagaland", "sikkim", "tripura",
]);

const stateNames: Record<string, string> = {
  punjab: "Punjab",
  haryana: "Haryana",
  himachal: "Himachal Pradesh",
  delhi: "Delhi",
  rajasthan: "Rajasthan",
  "uttar-pradesh": "Uttar Pradesh",
  uttarakhand: "Uttarakhand",
  "jammu-kashmir": "Jammu and Kashmir",
  ladakh: "Ladakh",
  chandigarh: "Chandigarh",
  maharashtra: "Maharashtra",
  gujarat: "Gujarat",
  "madhya-pradesh": "Madhya Pradesh",
  bihar: "Bihar",
  jharkhand: "Jharkhand",
  "west-bengal": "West Bengal",
  odisha: "Odisha",
  chhattisgarh: "Chhattisgarh",
  goa: "Goa",
  karnataka: "Karnataka",
  kerala: "Kerala",
  "tamil-nadu": "Tamil Nadu",
  telangana: "Telangana",
  "andhra-pradesh": "Andhra Pradesh",
  assam: "Assam",
  "arunachal-pradesh": "Arunachal Pradesh",
  manipur: "Manipur",
  meghalaya: "Meghalaya",
  mizoram: "Mizoram",
  nagaland: "Nagaland",
  sikkim: "Sikkim",
  tripura: "Tripura",
};

const centralDomains = [
  "pib.gov.in",
  "india.gov.in",
  "mha.gov.in",
  "culture.gov.in",
  "education.gov.in",
  "isro.gov.in",
  "drdo.gov.in",
  "moef.gov.in",
  "mygov.in",
  "rashtraparv.gov.in",
];

function indiaDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function officialHost(value: unknown): string | null {
  if (typeof value !== "string") return null;

  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      (url.port && url.port !== "443") ||
      !(host.endsWith(".gov.in") || host.endsWith(".nic.in"))
    ) {
      return null;
    }

    return host;
  } catch {
    return null;
  }
}

function belongsToDomain(host: string, domain: string) {
  return host === domain || host.endsWith(`.${domain}`);
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/(\d{1,2})(st|nd|rd|th)\b/g, "$1")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function pageConfirmsDateAndOccasion(
  pageText: string,
  occasionName: string,
  date: string
) {
  const [year, month, day] = date.split("-").map(Number);
  const dateObject = new Date(Date.UTC(year, month - 1, day));

  const monthLong = new Intl.DateTimeFormat("en", {
    month: "long",
    timeZone: "UTC",
  }).format(dateObject).toLowerCase();

  const monthShort = new Intl.DateTimeFormat("en", {
    month: "short",
    timeZone: "UTC",
  }).format(dateObject).toLowerCase();

  const normalizedPage = normalize(pageText);

  const dateForms = [
    `${day} ${monthLong} ${year}`,
    `${String(day).padStart(2, "0")} ${monthLong} ${year}`,
    `${day} ${monthShort} ${year}`,
    `${String(day).padStart(2, "0")} ${monthShort} ${year}`,
    `${monthLong} ${day}, ${year}`,
    `${monthLong} ${day} ${year}`,
    `${monthShort} ${day}, ${year}`,
    `${monthShort} ${day} ${year}`,
    date,
  ];

  const hasDate = dateForms.some((form) =>
    normalizedPage.includes(normalize(form))
  );

  const normalizedName = normalize(occasionName);

  const occasionVariants = [
    normalizedName,
    normalizedName.replace(/\bmahaparinirvan\b/g, "mahaparinirwan"),
  ];

  const hasExactOccasion = occasionVariants.some(
    (variant) => variant.length > 2 && normalizedPage.includes(variant)
  );

  const hasAmbedkarMahaparinirwan =
    normalizedName.includes("ambedkar") &&
    normalizedName.includes("mahaparinirvan") &&
    normalizedPage.includes("ambedkar") &&
    normalizedPage.includes("mahaparinirwan diwas");

  return hasDate && (
    hasExactOccasion || hasAmbedkarMahaparinirwan
  );
}

async function verifyOfficialPage(
  url: string,
  occasionName: string,
  date: string
) {
  try {
    if (!officialHost(url)) return false;

    const response = await fetch(url, {
      redirect: "follow",
      headers: {
        "User-Agent": "SafriPosterStudioDailyDiscovery/1.0",
        Accept: "application/pdf,text/html,text/plain,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) return false;

    const finalHost = officialHost(response.url);
    if (!finalHost) return false;

    const contentType = (
      response.headers.get("content-type") || ""
    ).toLowerCase();

    const isPdf = contentType.includes("application/pdf");
    const isHtml =
      contentType.includes("text/html") ||
      contentType.includes("text/plain") ||
      contentType.includes("application/xhtml+xml");

    if (!isPdf && !isHtml) return false;

    const maxBytes = isPdf ? 5 * 1024 * 1024 : 1500000;
    const contentLength = Number(
      response.headers.get("content-length") || 0
    );

    if (contentLength > maxBytes) return false;

    if (!response.body) return false;

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel();
          return false;
        }

        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const bytes = new Uint8Array(totalBytes);
    let offset = 0;

    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    let pageText = "";

    if (isPdf) {
      const parser = (await (async () => {
        const { CanvasFactory } = await import("pdf-parse/worker");
        const { PDFParse } = await import("pdf-parse");
        return new PDFParse({ data: bytes, CanvasFactory });
      })());

      try {
        const parsed = await parser.getText({ first: 20 });
        pageText = parsed.text;

        {
          const screenshots = await parser.getScreenshot({
            first: 5,
            desiredWidth: 1800,
            imageBuffer: true,
            imageDataUrl: false,
          });

          const worker = await createWorker("eng+hin+pan", undefined, {
            langPath: join(process.cwd(), "ocr-models"),
            gzip: true,
          });

          try {
            const ocrTexts: string[] = [];

            for (const page of screenshots.pages) {
              const result = await worker.recognize(Buffer.from(page.data));
              ocrTexts.push(result.data.text);
            }

            pageText = [pageText, ...ocrTexts].join("\n");
          } finally {
            await worker.terminate();
          }
        }
      } finally {
        await parser.destroy();
      }
    } else {
      const html = new TextDecoder().decode(bytes);

      pageText = html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;|&#160;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">");
    }

    return pageConfirmsDateAndOccasion(
      pageText,
      occasionName,
      date
    );
  } catch {
    return false;
  }
}
function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

export async function GET(request: Request) {
  try {
    const secret = process.env.CRON_SECRET;

    if (
      !secret ||
      request.headers.get("authorization") !== `Bearer ${secret}`
    ) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key is not configured." },
        { status: 500 }
      );
    }

    const date = indiaDate();
    const dryRun = new URL(request.url).searchParams.get("dry_run") === "1";

    const searchResponse = await openai.responses.create({
      model: "gpt-5-mini",
      reasoning: { effort: "low" },
      tools: [
        {
          type: "web_search",
          filters: {
            allowed_domains: ["gov.in", "nic.in"],
          },
          search_context_size: "medium",
        },
      ],
      tool_choice: "required",
      include: ["web_search_call.action.sources"],
      input: `
Search official Indian government websites for occasions that are officially
observed on ${date} (India time).

Prioritize nationwide Indian observances, national commemorations,
Indian festivals, and verified state-specific observances.

Search specifically for recurring Indian observances falling on this exact
date, including relevant PIB and central ministry press releases.

Exclude venue openings, exhibitions, conferences, local court events,
local administrative programmes, and one-off events that are not
national or state-wide observances.

Use the concise official occasion name, not a long news headline.
Every candidate must have a direct article or official observance page
that confirms the occasion and exact date.

Do not include deaths, political claims, personal relationships, rumours,
unverified announcements, generic international days without clear Indian
relevance, or World Soil Day.

Return JSON only in this exact shape:
{
  "occasions": [
    {
      "occasion_name": "English name",
      "poster_date": "${date}",
      "scope": "national or state",
      "state_id": null,
      "source_url": "exact official URL from your search results"
    }
  ]
}

Rules:
- Search must actually be performed.
- Every source_url must be a direct official article or press-release detail page.
- Never use a homepage, news-updates listing, search page, category page, or archive page as source_url.
- For PIB, use the individual PressReleasePage.aspx or PressReleseDetailm.aspx article URL.
- Never invent a URL, date, occasion, or state.
- Use scope "national" only for a central Government of India source.
- For state scope, provide one exact state_id from this list:
  ${Array.from(validStates).join(", ")}
- Do not guess state_id. If unclear, omit that candidate.
- Return an empty occasions array if no reliable result is found.
- Maximum 8 occasions.
`,
    });

    const actualSources = new Set<string>();

    for (const item of searchResponse.output as unknown as Array<any>) {
      if (item.type === "web_search_call") {
        for (const source of item.action?.sources || []) {
          if (typeof source.url === "string") {
            actualSources.add(source.url);
          }
        }
      }
    }

    let parsed: { occasions?: unknown[] };

    try {
      parsed = JSON.parse(searchResponse.output_text || "{}");
    } catch {
      return NextResponse.json(
        { error: "Discovery search returned invalid JSON." },
        { status: 502 }
      );
    }
    const rawOccasions = Array.isArray(parsed.occasions)
      ? parsed.occasions.slice(0, 8)
      : [];

    const seen = new Set<string>();
    const results = [];

    for (const raw of rawOccasions) {
      if (!raw || typeof raw !== "object") continue;

      const item = raw as Record<string, unknown>;
      const name =
        typeof item.occasion_name === "string"
          ? item.occasion_name.trim()
          : "";
      const sourceUrl =
        typeof item.source_url === "string"
          ? item.source_url.trim()
          : "";
      const host = officialHost(sourceUrl);

      if (
        !name ||
        name.length > 120 ||
        item.poster_date !== date ||
        !host ||
        !actualSources.has(sourceUrl)
      ) {
        continue;
      }

      const occasionKey = slugify(name);
      if (!occasionKey || seen.has(occasionKey)) continue;
      seen.add(occasionKey);

      const scope = item.scope;
      const stateId =
        typeof item.state_id === "string" ? item.state_id : null;

      let scopeValid = false;

      if (scope === "national" && stateId === null) {
        scopeValid = centralDomains.some((domain) =>
          belongsToDomain(host, domain)
        );
      } else if (
        scope === "state" &&
        stateId &&
        validStates.has(stateId)
      ) {
        scopeValid = true;
      }

      const evidenceVerified =
        scopeValid &&
        await verifyOfficialPage(sourceUrl, name, date);

      const stateName = stateId ? stateNames[stateId] : null;

      // State-specific discoveries require manual admin verification.
      // Do not auto-verify state scope using text matching alone.
      const stateConfirmed = scope !== "state";

      const verified = evidenceVerified && stateConfirmed;

      const result = {
        occasionName: name,
        occasionKey,
        targetStateId: scope === "state" ? stateId : null,
        sourceName: host,
        sourceUrl,
        verified,
        verificationNotes: verified
          ? "Automated source/date checks passed; admin review and approval required before publishing."
          : "Official source/date/scope could not be fully confirmed; manual review required.",
      };

      results.push(result);

      if (dryRun) continue;

      const { error: discoveryError } = await supabaseAdmin
        .from("daily_poster_discoveries")
        .upsert(
          {
            poster_date: date,
            occasion_name: name,
            occasion_key: occasionKey,
            source_name: host,
            source_url: sourceUrl,
            supporting_sources: [{ url: sourceUrl, host }],
            verification_notes: result.verificationNotes,
            source_metadata: {
              scope,
              target_state_id: result.targetStateId,
              verification_method: "official-page-fetch-and-date-match",
            },
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "poster_date,occasion_key",
            ignoreDuplicates: true,
          }
        );

      if (discoveryError) {
        console.error("Daily Poster discovery save failed:", discoveryError.message);
        continue;
      }

      // Keep discoveries pending until an admin reviews and publishes them.
    }

    return NextResponse.json({
      success: true,
      dryRun,
      date,
      searchedSources: actualSources.size,
      candidates: results.length,
      verified: results.filter((item) => item.verified).length,
      pending: results.filter((item) => !item.verified).length,
      results,
      message: dryRun
        ? "Dry run only. No database records or campaigns changed."
        : "Discovery run completed. Candidates saved for manual admin review; no campaigns were created or published.",
    });
  } catch (error) {
    console.error(
      "Daily Poster discovery failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      { error: "Daily Poster discovery failed." },
      { status: 500 }
    );
  }
}









