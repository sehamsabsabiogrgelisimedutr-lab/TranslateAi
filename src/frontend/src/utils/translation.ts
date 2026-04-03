// Language list with name, code, flag emoji
export interface LangInfo {
  code: string;
  name: string;
  flag: string;
}

export const LANGUAGES: LangInfo[] = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "tr", name: "Turkish", flag: "🇹🇷" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", flag: "🇵🇹" },
  { code: "ru", name: "Russian", flag: "🇷🇺" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "ko", name: "Korean", flag: "🇰🇷" },
  { code: "nl", name: "Dutch", flag: "🇳🇱" },
  { code: "pl", name: "Polish", flag: "🇵🇱" },
  { code: "sv", name: "Swedish", flag: "🇸🇪" },
  { code: "no", name: "Norwegian", flag: "🇳🇴" },
  { code: "da", name: "Danish", flag: "🇩🇰" },
  { code: "fi", name: "Finnish", flag: "🇫🇮" },
  { code: "el", name: "Greek", flag: "🇬🇷" },
  { code: "cs", name: "Czech", flag: "🇨🇿" },
  { code: "ro", name: "Romanian", flag: "🇷🇴" },
  { code: "hu", name: "Hungarian", flag: "🇭🇺" },
  { code: "bg", name: "Bulgarian", flag: "🇧🇬" },
  { code: "hr", name: "Croatian", flag: "🇭🇷" },
  { code: "sk", name: "Slovak", flag: "🇸🇰" },
  { code: "th", name: "Thai", flag: "🇹🇭" },
  { code: "he", name: "Hebrew", flag: "🇮🇱" },
  { code: "uk", name: "Ukrainian", flag: "🇺🇦" },
  { code: "vi", name: "Vietnamese", flag: "🇻🇳" },
];

/**
 * Detect language from Unicode script / character analysis.
 * Works for all non-Latin scripts and Turkish without any library.
 */
export function detectLanguageFromScript(text: string): string | null {
  if (!text || text.trim().length < 2) return null;
  const t = text.trim();
  const len = Math.max(t.length, 1);

  const arabic = (t.match(/[\u0600-\u06FF]/g) ?? []).length;
  const hebrew = (t.match(/[\u0590-\u05FF]/g) ?? []).length;
  const chinese = (t.match(/[\u4E00-\u9FFF]/g) ?? []).length;
  const japanese = (t.match(/[\u3040-\u309F\u30A0-\u30FF]/g) ?? []).length;
  const korean = (t.match(/[\uAC00-\uD7AF]/g) ?? []).length;
  const thai = (t.match(/[\u0E00-\u0E7F]/g) ?? []).length;
  const cyrillic = (t.match(/[\u0400-\u04FF]/g) ?? []).length;
  const greek = (t.match(/[\u0370-\u03FF]/g) ?? []).length;

  if (arabic / len > 0.12) return "ar";
  if (hebrew / len > 0.12) return "he";
  if (thai / len > 0.12) return "th";
  if (japanese / len > 0.08) return "ja";
  if (chinese / len > 0.1) return "zh";
  if (korean / len > 0.1) return "ko";
  if (cyrillic / len > 0.2) return "ru";
  if (greek / len > 0.15) return "el";

  return null;
}

/**
 * Detect language using heuristic analysis.
 * Covers Turkish, German, French, Spanish, Portuguese and falls back to English.
 */
export function detectLanguage(text: string): string | null {
  // First try script-based detection (fast and reliable for non-Latin)
  const scriptResult = detectLanguageFromScript(text);
  if (scriptResult) return scriptResult;

  const t = text.trim().toLowerCase();
  if (t.length < 3) return null;

  // Turkish: unique characters
  const trChars = (text.match(/[ğıöüşçĞİÖÜŞÇ]/g) ?? []).length;
  const trWords = (
    t.match(
      /\b(bir|ve|bu|ile|için|olan|gibi|da|de|mi|mı|mu|mü|nin|nın|var|yok|evet|hayır|tamam|lütfen|teşekkür|merhaba|günaydın|nasılsın|güzel|iyi|kötü|ne|kim|hangi|kadar|daha|çok|az|artık|zaten|her|bazı|şu|o|ben|sen|biz|siz|onlar)\b/g,
    ) ?? []
  ).length;
  if (trChars >= 2 || trWords >= 2) return "tr";

  // German: ä ö ü ß
  const deChars = (text.match(/[äöüßÄÖÜ]/g) ?? []).length;
  const deWords = (
    t.match(
      /\b(der|die|das|ein|eine|und|ist|sind|haben|sein|mit|auf|zu|von|für|aus|bei|nach|über|durch|aber|auch|noch|schon|wenn|dann|oder|als|er|sie|es|wir|ihr|ich|du)\b/g,
    ) ?? []
  ).length;
  if (deChars >= 2 || deWords >= 3) return "de";

  // French: words
  const frWords = (
    t.match(
      /\b(le|la|les|de|du|des|un|une|est|sont|avec|pour|dans|sur|je|tu|il|elle|nous|vous|ils|elles|que|qui|ou|et|en|ce|se|ne|pas|mais|donc|car|ni|or|très|plus|aussi|bien|même|tout)\b/g,
    ) ?? []
  ).length;
  if (frWords >= 3) return "fr";

  // Spanish: ¿¡ñ
  if (/[¿¡ñÑ]/.test(text)) return "es";
  const esWords = (
    t.match(
      /\b(el|la|los|las|un|una|es|son|está|están|con|para|por|en|de|que|y|o|pero|también|muy|más|lo|me|te|se|mi|tu|su|nos|les)\b/g,
    ) ?? []
  ).length;
  if (esWords >= 3) return "es";

  // Portuguese: ã õ
  if (/[ãõÃÕ]/.test(text)) return "pt";
  const ptWords = (
    t.match(
      /\b(o|a|os|as|um|uma|é|são|está|estão|com|para|por|em|de|que|e|ou|mas|também|muito|mais|eu|tu|ele|ela|nós|vós|eles|elas|não|sim)\b/g,
    ) ?? []
  ).length;
  if (ptWords >= 3) return "pt";

  // Italian
  const itWords = (
    t.match(
      /\b(il|lo|la|gli|le|un|una|uno|è|sono|con|per|nel|nella|questo|quello|che|chi|dove|come|quando|ma|e|o|non|si|ho|hai|ha|abbiamo|avete|hanno|anche|molto|più|bene|come)\b/g,
    ) ?? []
  ).length;
  if (itWords >= 3) return "it";

  // Polish: specific characters
  if (/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(text)) return "pl";

  // Czech/Slovak: specific characters
  if (/[čďěňřšťůžČĎĚŇŘŠŤŮŽ]/.test(text)) return "cs";

  // Hungarian: specific characters
  if (/[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/.test(text) && !/[äöüß]/.test(text)) return "hu";

  // Romanian: specific characters
  if (/[ăâîșțĂÂÎȘȚ]/.test(text)) return "ro";

  // Swedish/Norwegian/Danish: Scandinavian characters
  if (/[åÅ]/.test(text)) return "sv";

  return null; // Unknown/English — caller should treat as "en"
}

/**
 * Translate text using MyMemory API (called from frontend directly)
 * sourceLang 'auto' means use script detection or 'en' as fallback
 */
export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string,
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  // If source == target just return
  const effectiveSrc =
    sourceLang === "auto" ? (detectLanguage(trimmed) ?? "en") : sourceLang;

  if (effectiveSrc === targetLang) return trimmed;

  // For long texts, split into chunks and translate sequentially
  const MAX_CHUNK = 450;
  if (trimmed.length <= MAX_CHUNK) {
    return translateChunk(trimmed, effectiveSrc, targetLang);
  }

  // Split on sentence boundaries
  const chunks = splitChunks(trimmed, MAX_CHUNK);
  const results: string[] = [];
  for (const chunk of chunks) {
    const r = await translateChunk(chunk, effectiveSrc, targetLang);
    results.push(r);
  }
  return results.join(" ").trim();
}

function splitChunks(text: string, maxLen: number): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  const sentences = text.match(/[^.!?\n]+[.!?\n]+|[^.!?\n]+$/g) ?? [text];
  let current = "";
  for (const s of sentences) {
    const candidate = current ? `${current} ${s}` : s;
    if (candidate.length > maxLen && current) {
      chunks.push(current.trim());
      current = s;
    } else {
      current = candidate;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.filter((c) => c.length > 0);
}

async function translateChunk(
  text: string,
  srcLang: string,
  tgtLang: string,
): Promise<string> {
  const pair = `${srcLang}|${tgtLang}`;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`;

  let resp: Response;
  try {
    resp = await fetch(url, { signal: AbortSignal.timeout(10000) });
  } catch {
    throw new Error("Network error — check your internet connection");
  }

  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

  const data = (await resp.json()) as {
    responseStatus: number;
    responseData: { translatedText: string };
    responseDetails?: string;
  };

  if (data.responseStatus === 200) {
    const result = data.responseData.translatedText;
    // Check if translation actually happened
    if (result.trim().toLowerCase() === text.trim().toLowerCase()) {
      throw new Error("Translation returned same text");
    }
    return result;
  }

  // Retry once with smaller chunk on failure
  if (text.length > 100) {
    const half = Math.floor(text.length / 2);
    const a = await translateChunk(text.slice(0, half), srcLang, tgtLang);
    const b = await translateChunk(text.slice(half), srcLang, tgtLang);
    return `${a} ${b}`.trim();
  }

  throw new Error(data.responseDetails ?? "Translation failed");
}
