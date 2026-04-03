/**
 * Smart language detector with confidence scoring.
 * Returns ISO 639-1 code or "auto" if uncertain.
 */

interface Script {
  code: string;
  regex: RegExp;
  minRatio: number;
}

const _SCRIPTS: Script[] = [
  {
    code: "ar",
    regex: /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g,
    minRatio: 0.12,
  },
  { code: "he", regex: /[\u0590-\u05FF]/g, minRatio: 0.12 },
  { code: "fa", regex: /[\u0600-\u06FF\u0750-\u077F]/g, minRatio: 0.12 }, // will be separated from ar by word checks
  { code: "th", regex: /[\u0E00-\u0E7F]/g, minRatio: 0.15 },
  { code: "ru", regex: /[\u0400-\u04FF]/g, minRatio: 0.2 },
  { code: "uk", regex: /[\u0400-\u04FF]/g, minRatio: 0.2 },
  { code: "zh", regex: /[\u4E00-\u9FFF\u3400-\u4DBF]/g, minRatio: 0.12 },
  { code: "ja", regex: /[\u3040-\u30FF\u31F0-\u31FF]/g, minRatio: 0.1 },
  { code: "ko", regex: /[\uAC00-\uD7AF\u1100-\u11FF]/g, minRatio: 0.12 },
];

// Turkish-specific characters
const TR_CHARS = /[ğıöüşçĞİÖÜŞÇ]/g;
// Common Turkish function words
const TR_WORDS =
  /\b(bir|ve|bu|ile|için|olan|gibi|da|de|mi|mı|mu|mü|nin|nın|nun|nün|ya|ya da|veya|ama|fakat|çünkü|nasıl|nerede|ne|kim|hangi|kadar|daha|çok|az|artık|zaten|henüz|hiç|her|bazı|şu|o|ben|sen|biz|siz|onlar|var|yok|evet|hayır|tamam|lütfen|teşekkür|merhaba|günaydın|iyi)\b/gi;

// Common Arabic-specific words to separate from Farsi
const AR_WORDS =
  /\b(في|من|إلى|على|هذا|هذه|التي|الذي|أن|أنا|أنت|هو|هي|نحن|لكن|كان|يكون|لا|نعم|مع|عن|بعد|قبل|كيف|ماذا|متى|أين|لماذا)\b/g;

export function detectLanguageRealtime(text: string): string {
  const trimmed = text.trim();
  if (trimmed.length < 2) return "auto";

  const len = Math.max(trimmed.length, 1);

  // Count CJK characters
  const zhChars = (trimmed.match(/[\u4E00-\u9FFF\u3400-\u4DBF]/g) ?? []).length;
  const jaChars = (trimmed.match(/[\u3040-\u30FF\u31F0-\u31FF]/g) ?? []).length;
  const koChars = (trimmed.match(/[\uAC00-\uD7AF]/g) ?? []).length;
  const arChars = (trimmed.match(/[\u0600-\u06FF]/g) ?? []).length;
  const heChars = (trimmed.match(/[\u0590-\u05FF]/g) ?? []).length;
  const thChars = (trimmed.match(/[\u0E00-\u0E7F]/g) ?? []).length;
  const cyChars = (trimmed.match(/[\u0400-\u04FF]/g) ?? []).length;
  const trChars = (trimmed.match(TR_CHARS) ?? []).length;
  const trWordMatches = (trimmed.match(TR_WORDS) ?? []).length;
  const arWordMatches = (trimmed.match(AR_WORDS) ?? []).length;

  // High-confidence non-Latin scripts
  if (arChars / len > 0.15) {
    // Could be Arabic or Farsi - use word clues
    if (arWordMatches > 0) return "ar";
    // Check for Farsi-specific characters
    const faSpecific = (
      trimmed.match(/[\u06A9\u06AF\u067E\u0686\u0698]/g) ?? []
    ).length;
    if (faSpecific > 0) return "fa";
    return "ar";
  }
  if (heChars / len > 0.12) return "he";
  if (thChars / len > 0.12) return "th";

  // Japanese vs Chinese
  if (jaChars / len > 0.08) return "ja";
  if (zhChars / len > 0.1) return "zh";
  if (koChars / len > 0.1) return "ko";

  // Cyrillic (Russian vs Ukrainian)
  if (cyChars / len > 0.2) {
    // Ukrainian-specific: і, ї, є, ґ
    const ukChars = (trimmed.match(/[іїєґ]/g) ?? []).length;
    if (ukChars / len > 0.03) return "uk";
    return "ru";
  }

  // Latin-based languages
  // Strong Turkish signals
  if (trChars >= 2 || trWordMatches >= 2) return "tr";
  if (trChars >= 1 && trimmed.length > 8) return "tr";

  // If mostly Latin but no special chars yet, need more text
  const latinChars = (trimmed.match(/[a-zA-Z]/g) ?? []).length;
  if (latinChars / len < 0.4) return "auto"; // mixed/unclear

  // Simple heuristics for common Latin languages
  const text_lower = trimmed.toLowerCase();

  // German: ä ö ü ß
  const deChars = (trimmed.match(/[äöüßÄÖÜ]/g) ?? []).length;
  if (deChars >= 2) return "de";

  // French: words
  if (
    /\b(le|la|les|de|du|des|un|une|est|sont|avec|pour|dans|sur|je|tu|il|elle|nous|vous|ils|elles|que|qui|ou|et|en|ce|se|ne|pas|mais|donc|car|ni|or)\b/.test(
      text_lower,
    )
  ) {
    const frCount = (
      text_lower.match(
        /\b(le|la|les|de|du|des|un|une|est|sont|avec|pour|dans|sur|je|tu|il|elle|nous|vous|ils|elles|que|qui|ou|et|en)\b/g,
      ) ?? []
    ).length;
    if (frCount >= 2) return "fr";
  }

  // Spanish: ¿¡ñ
  if (/[¿¡ñÑ]/.test(trimmed)) return "es";

  // Italian
  const itWords = (
    text_lower.match(
      /\b(il|lo|la|gli|le|un|una|uno|delle|degli|è|sono|con|per|nel|nella|questo|quello|che|chi|dove|come|quando|ma|e|o|non|si|ho|hai|ha|abbiamo|avete|hanno)\b/g,
    ) ?? []
  ).length;
  if (itWords >= 3) return "it";

  // Portuguese
  if (/[ãõ]/.test(trimmed)) return "pt";

  return "en";
}

/**
 * Returns the flag and name for a detected language code.
 */
export const LANG_DISPLAY: Record<string, { flag: string; name: string }> = {
  auto: { flag: "🌐", name: "Otomatik Algıla" },
  ar: { flag: "🇸🇦", name: "Arapça" },
  tr: { flag: "🇹🇷", name: "Türkçe" },
  en: { flag: "🇬🇧", name: "İngilizce" },
  fr: { flag: "🇫🇷", name: "Fransızca" },
  de: { flag: "🇩🇪", name: "Almanca" },
  es: { flag: "🇪🇸", name: "İspanyolca" },
  ko: { flag: "🇰🇷", name: "Korece" },
  ja: { flag: "🇯🇵", name: "Japonca" },
  zh: { flag: "🇨🇳", name: "Çince" },
  ru: { flag: "🇷🇺", name: "Rusça" },
  uk: { flag: "🇺🇦", name: "Ukraynaca" },
  pt: { flag: "🇵🇹", name: "Portekizce" },
  it: { flag: "🇮🇹", name: "İtalyanca" },
  nl: { flag: "🇳🇱", name: "Hollandaca" },
  hi: { flag: "🇮🇳", name: "Hintçe" },
  fa: { flag: "🇮🇷", name: "Farsça" },
  he: { flag: "🇮🇱", name: "İbranice" },
  th: { flag: "🇹🇭", name: "Tayca" },
};
