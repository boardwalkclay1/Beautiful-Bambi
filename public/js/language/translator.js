// BAMBI IN THAILAND
// FREE TRANSLATION HANDOFF

export function translateText(
  text,
  source = "en",
  target = "th"
) {
  const value = String(text || "").trim();

  const url = new URL(
    "https://translate.google.com/"
  );

  url.searchParams.set("sl", source);
  url.searchParams.set("tl", target);
  url.searchParams.set("text", value);
  url.searchParams.set("op", "translate");

  window.open(
    url.toString(),
    "_blank",
    "noopener,noreferrer"
  );
}

export function englishToThai(text) {
  translateText(text, "en", "th");
}

export function thaiToEnglish(text) {
  translateText(text, "th", "en");
}
