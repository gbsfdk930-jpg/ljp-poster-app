export type AppLanguage = "pa" | "hi" | "en";

export function getDefaultLanguageForState(state: string): AppLanguage {
  if (state === "punjab") return "pa";

  if (
    [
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
    ].includes(state)
  ) {
    return "hi";
  }

  return "en";
}