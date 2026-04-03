export interface Language {
  code: string;
  name: string;
  nativeName: string;
  bcp47: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  {
    code: "tr",
    name: "Türkçe",
    nativeName: "Türkçe",
    bcp47: "tr-TR",
    flag: "🇹🇷",
  },
  {
    code: "en",
    name: "İngilizce",
    nativeName: "English",
    bcp47: "en-US",
    flag: "🇬🇧",
  },
  {
    code: "ar",
    name: "Arapça",
    nativeName: "العربية",
    bcp47: "ar-SA",
    flag: "🇸🇦",
  },
  {
    code: "fr",
    name: "Fransızca",
    nativeName: "Français",
    bcp47: "fr-FR",
    flag: "🇫🇷",
  },
  {
    code: "de",
    name: "Almanca",
    nativeName: "Deutsch",
    bcp47: "de-DE",
    flag: "🇩🇪",
  },
  {
    code: "es",
    name: "İspanyolca",
    nativeName: "Español",
    bcp47: "es-ES",
    flag: "🇪🇸",
  },
  {
    code: "ko",
    name: "Korece",
    nativeName: "한국어",
    bcp47: "ko-KR",
    flag: "🇰🇷",
  },
  {
    code: "ja",
    name: "Japonca",
    nativeName: "日本語",
    bcp47: "ja-JP",
    flag: "🇯🇵",
  },
  { code: "zh", name: "Çince", nativeName: "中文", bcp47: "zh-CN", flag: "🇨🇳" },
  {
    code: "ru",
    name: "Rusça",
    nativeName: "Русский",
    bcp47: "ru-RU",
    flag: "🇷🇺",
  },
  {
    code: "pt",
    name: "Portekizce",
    nativeName: "Português",
    bcp47: "pt-PT",
    flag: "🇵🇹",
  },
  {
    code: "it",
    name: "İtalyanca",
    nativeName: "Italiano",
    bcp47: "it-IT",
    flag: "🇮🇹",
  },
  {
    code: "nl",
    name: "Hollandaca",
    nativeName: "Nederlands",
    bcp47: "nl-NL",
    flag: "🇳🇱",
  },
  {
    code: "hi",
    name: "Hintçe",
    nativeName: "हिन्दी",
    bcp47: "hi-IN",
    flag: "🇮🇳",
  },
  {
    code: "pl",
    name: "Lehçe",
    nativeName: "Polski",
    bcp47: "pl-PL",
    flag: "🇵🇱",
  },
  {
    code: "sv",
    name: "İsveççe",
    nativeName: "Svenska",
    bcp47: "sv-SE",
    flag: "🇸🇪",
  },
  {
    code: "da",
    name: "Danca",
    nativeName: "Dansk",
    bcp47: "da-DK",
    flag: "🇩🇰",
  },
  {
    code: "fi",
    name: "Fince",
    nativeName: "Suomi",
    bcp47: "fi-FI",
    flag: "🇫🇮",
  },
  {
    code: "no",
    name: "Norveçce",
    nativeName: "Norsk",
    bcp47: "no-NO",
    flag: "🇳🇴",
  },
  {
    code: "uk",
    name: "Ukraynaca",
    nativeName: "Українська",
    bcp47: "uk-UA",
    flag: "🇺🇦",
  },
  {
    code: "fa",
    name: "Farsça",
    nativeName: "فارسی",
    bcp47: "fa-IR",
    flag: "🇮🇷",
  },
  {
    code: "id",
    name: "Endonezce",
    nativeName: "Bahasa Indonesia",
    bcp47: "id-ID",
    flag: "🇮🇩",
  },
  {
    code: "vi",
    name: "Vietnamca",
    nativeName: "Tiếng Việt",
    bcp47: "vi-VN",
    flag: "🇻🇳",
  },
  {
    code: "el",
    name: "Yunanca",
    nativeName: "Ελληνικά",
    bcp47: "el-GR",
    flag: "🇬🇷",
  },
  {
    code: "cs",
    name: "Çekçe",
    nativeName: "Čeština",
    bcp47: "cs-CZ",
    flag: "🇨🇿",
  },
  {
    code: "ro",
    name: "Rumence",
    nativeName: "Română",
    bcp47: "ro-RO",
    flag: "🇷🇴",
  },
  {
    code: "hu",
    name: "Macarca",
    nativeName: "Magyar",
    bcp47: "hu-HU",
    flag: "🇭🇺",
  },
  {
    code: "th",
    name: "Tayca",
    nativeName: "ภาษาไทย",
    bcp47: "th-TH",
    flag: "🇹🇭",
  },
  {
    code: "he",
    name: "İbranice",
    nativeName: "עברית",
    bcp47: "he-IL",
    flag: "🇮🇱",
  },
];

export const SOURCE_LANGUAGES: Language[] = [
  {
    code: "auto",
    name: "Otomatik Algıla",
    nativeName: "Auto Detect",
    bcp47: "tr-TR",
    flag: "🌐",
  },
  ...LANGUAGES,
];

export function getLangName(code: string): string {
  if (code === "auto") return "Otomatik";
  return LANGUAGES.find((l) => l.code === code)?.name ?? code;
}

export function getLang(code: string): Language | undefined {
  return LANGUAGES.find((l) => l.code === code);
}

export function getBcp47(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.bcp47 ?? "tr-TR";
}

export function detectLang(text: string): string {
  const len = Math.max(text.length, 1);
  const arabic = (text.match(/[\u0600-\u06FF]/g) ?? []).length;
  const cyrillic = (text.match(/[\u0400-\u04FF]/g) ?? []).length;
  const chinese = (text.match(/[\u4E00-\u9FFF]/g) ?? []).length;
  const japanese = (text.match(/[\u3040-\u30FF]/g) ?? []).length;
  const korean = (text.match(/[\uAC00-\uD7AF]/g) ?? []).length;
  const turkish = (text.match(/[ğıöüşçĞİÖÜŞÇ]/g) ?? []).length;
  const hebrew = (text.match(/[\u0590-\u05FF]/g) ?? []).length;
  const thai = (text.match(/[\u0E00-\u0E7F]/g) ?? []).length;

  if (arabic / len > 0.2) return "ar";
  if (hebrew / len > 0.15) return "he";
  if (thai / len > 0.15) return "th";
  if (cyrillic / len > 0.25) return "ru";
  if (chinese / len > 0.15) return "zh";
  if (japanese / len > 0.15) return "ja";
  if (korean / len > 0.15) return "ko";
  if (turkish > 2) return "tr";
  return "en";
}
