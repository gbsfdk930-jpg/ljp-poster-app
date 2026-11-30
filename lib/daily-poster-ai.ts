import { Buffer } from "node:buffer";

export type DailyPosterWorkspace = "political_pro" | "sps_studio";

type GenerateDailyPosterArtworkInput = {
  occasionName: string;
  campaignTitle?: string | null;
  campaignMessage?: string | null;
  workspace: DailyPosterWorkspace;
};

type OpenAIImageResponse = {
  data?: Array<{
    b64_json?: string;
  }>;
  error?: {
    message?: string;
  };
};

export async function generateDailyPosterArtwork({
  occasionName,
  campaignTitle,
  campaignMessage,
  workspace,
}: GenerateDailyPosterArtworkInput): Promise<Buffer> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const cleanOccasion = occasionName.trim();

  if (!cleanOccasion) {
    throw new Error("A verified occasion name is required.");
  }

  const workspaceDirection =
    workspace === "political_pro"
      ? [
          "Create artwork suitable for a Political Pro poster.",
          "Keep the upper area visually suitable for an existing leader-photo row.",
          "Keep the lower-right area reasonably uncluttered for the user's existing profile photo and details.",
          "Do not create party logos, political party symbols, flags, headers, or footers.",
        ].join(" ")
      : [
          "Create artwork suitable for a Safri Poster Studio greeting and occasion poster.",
          "Keep the lower-right area reasonably uncluttered for the user's existing profile photo and details.",
          "Leave readable visual space for the existing message layout.",
          "Do not create logos, headers, or footers.",
        ].join(" ");

  const context = [
    campaignTitle ? `Occasion title: ${campaignTitle.trim()}` : "",
    campaignMessage ? `Occasion message context: ${campaignMessage.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const prompt = [
    `Create premium, original, occasion-specific poster background artwork for: ${cleanOccasion}.`,
    context,
    workspaceDirection,
    "Use relevant, respectful, culturally appropriate visual elements and a polished professional composition.",
    "The artwork must be a complete visual background, not a finished poster layout.",
    "Do not render any text, letters, words, numbers, greetings, slogans, captions, names, designations, dates, or typography.",
    "Do not add watermarks, borders, banners, logos, UI elements, or placeholder people.",
    "Do not include or imitate any user's personal photograph or profile identity.",
    "Keep important visual subjects clear and avoid placing busy details where the existing poster layout will display text or profile details.",
    "Create a high-quality portrait composition suitable for a 4:5 poster.",
  ]
    .filter(Boolean)
    .join("\n\n");

  const response = await fetch(
    "https://api.openai.com/v1/images/generations",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-image-2.5-sunburst",
        prompt,
        size: "1024x1280",
        quality: "medium",
        output_format: "png",
        n: 1,
      }),
    },
  );

  const result = (await response.json()) as OpenAIImageResponse;

  if (!response.ok) {
    throw new Error(
      result.error?.message ||
        `OpenAI image generation failed with status ${response.status}.`,
    );
  }

  const imageBase64 = result.data?.[0]?.b64_json;

  if (!imageBase64) {
    throw new Error("OpenAI returned no generated image data.");
  }

  return Buffer.from(imageBase64, "base64");
}