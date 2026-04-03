import { detectLang } from "./languages";

const CACHE_KEY = "translateai_cache_v3";
const MAX_CACHE_SIZE = 50;

interface CacheEntry {
  key: string;
  result: string;
  ts: number;
}

function getCacheKey(text: string, src: string, tgt: string): string {
  return `${src}|${tgt}|${text.trim()}`;
}

function getFromCache(text: string, src: string, tgt: string): string | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const entries: CacheEntry[] = JSON.parse(raw);
    const key = getCacheKey(text, src, tgt);
    const hit = entries.find((e) => e.key === key);
    return hit ? hit.result : null;
  } catch {
    return null;
  }
}

function addToCache(
  text: string,
  src: string,
  tgt: string,
  result: string,
): void {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    const entries: CacheEntry[] = raw ? JSON.parse(raw) : [];
    const key = getCacheKey(text, src, tgt);
    const filtered = entries.filter((e) => e.key !== key);
    filtered.push({ key, result, ts: Date.now() });
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify(filtered.slice(-MAX_CACHE_SIZE)),
    );
  } catch {}
}

/** Split text into sentence-boundary chunks */
function splitIntoChunks(text: string, maxLen = 800): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  const sentences = text.match(/[^.!?\n]+[.!?\n]+|[^.!?\n]+$/g) ?? [text];
  let current = "";
  for (const sentence of sentences) {
    const candidate = current ? `${current} ${sentence}` : sentence;
    if (candidate.length > maxLen && current) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current = candidate;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.filter((c) => c.length > 0);
}

/**
 * Engine 1: Lingva Translate — open-source Google Translate proxy, CORS-friendly
 */
async function translateWithLingva(
  text: string,
  src: string,
  tgt: string,
): Promise<string> {
  const instances = ["https://lingva.ml", "https://lingva.thedaviddelta.com"];
  const effectiveSrc = src === "auto" ? "auto" : src;

  for (const base of instances) {
    try {
      const url = `${base}/api/v1/${effectiveSrc}/${tgt}/${encodeURIComponent(text)}`;
      const resp = await fetch(url, {
        signal: AbortSignal.timeout(8000),
        headers: { Accept: "application/json" },
      });
      if (!resp.ok) continue;
      const data = (await resp.json()) as { translation?: string };
      if (
        data.translation?.trim() &&
        data.translation.trim().toLowerCase() !== text.trim().toLowerCase()
      ) {
        return data.translation.trim();
      }
    } catch {
      // try next instance
    }
  }
  throw new Error("Lingva unavailable");
}

/**
 * Engine 2: MyMemory — reliable, free, no API key required
 */
async function translateWithMyMemory(
  text: string,
  src: string,
  tgt: string,
): Promise<string> {
  const effectiveSrc = src === "auto" ? "en" : src;
  const pair = `${effectiveSrc}|${tgt}`;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}&de=translate@translateai.app`;
  const resp = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!resp.ok) throw new Error(`MyMemory HTTP ${resp.status}`);
  const data = (await resp.json()) as {
    responseStatus: number;
    responseData: { translatedText: string };
  };
  if (data.responseStatus === 200) {
    const result = data.responseData.translatedText;
    if (
      result?.trim() &&
      result.trim().toLowerCase() !== text.trim().toLowerCase()
    ) {
      return result.trim();
    }
  }
  throw new Error("MyMemory failed");
}

/**
 * Engine 3: LibreTranslate — open-source, public instances
 */
async function translateWithLibreTranslate(
  text: string,
  src: string,
  tgt: string,
): Promise<string> {
  const instances = [
    "https://libretranslate.com",
    "https://translate.argosopentech.com",
  ];
  const effectiveSrc = src === "auto" ? "auto" : src;

  for (const base of instances) {
    try {
      const resp = await fetch(`${base}/translate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          q: text,
          source: effectiveSrc,
          target: tgt,
          format: "text",
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!resp.ok) continue;
      const data = (await resp.json()) as { translatedText?: string };
      if (
        data.translatedText?.trim() &&
        data.translatedText.trim().toLowerCase() !== text.trim().toLowerCase()
      ) {
        return data.translatedText.trim();
      }
    } catch {
      // try next instance
    }
  }
  throw new Error("LibreTranslate unavailable");
}

/**
 * Engine 4: Google Translate via unofficial API endpoint
 */
async function translateWithGoogleAlt(
  text: string,
  src: string,
  tgt: string,
): Promise<string> {
  const sl = src === "auto" ? "auto" : src;
  const params = new URLSearchParams({
    client: "gtx",
    sl,
    tl: tgt,
    dt: "t",
    q: text,
  });
  const url = `https://translate.googleapis.com/translate_a/single?${params.toString()}`;

  const resp = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    mode: "cors",
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0",
    },
  });

  if (!resp.ok) throw new Error(`Google alt HTTP ${resp.status}`);
  const data = (await resp.json()) as unknown[][];
  let translated = "";
  if (Array.isArray(data) && Array.isArray(data[0])) {
    for (const segment of data[0] as unknown[]) {
      if (
        Array.isArray(segment) &&
        typeof (segment as unknown[])[0] === "string"
      ) {
        translated += (segment as string[])[0];
      }
    }
  }
  if (
    translated.trim() &&
    translated.trim().toLowerCase() !== text.trim().toLowerCase()
  ) {
    return translated.trim();
  }
  throw new Error("Google alt: empty result");
}

/**
 * Translate a single chunk using all available engines in order.
 */
async function translateChunkWithFallback(
  text: string,
  src: string,
  tgt: string,
): Promise<string> {
  const engines = [
    { name: "Lingva", fn: () => translateWithLingva(text, src, tgt) },
    { name: "GoogleAlt", fn: () => translateWithGoogleAlt(text, src, tgt) },
    { name: "MyMemory", fn: () => translateWithMyMemory(text, src, tgt) },
    {
      name: "LibreTranslate",
      fn: () => translateWithLibreTranslate(text, src, tgt),
    },
  ];

  for (const engine of engines) {
    try {
      const result = await engine.fn();
      if (result?.trim()) {
        return result;
      }
    } catch {
      // try next engine
    }
  }

  throw new Error(
    "Tüm çeviri motorları başarısız oldu. İnternet bağlantınızı kontrol edin.",
  );
}

/**
 * Main translation function.
 * Handles caching, language detection, and chunking for long texts.
 */
export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  const effectiveSrc =
    sourceLang === "auto" ? (detectLang(trimmed) ?? "en") : sourceLang;

  if (effectiveSrc === targetLang) return trimmed;

  const cached = getFromCache(trimmed, effectiveSrc, targetLang);
  if (cached) {
    onProgress?.(100);
    return cached;
  }

  onProgress?.(5);

  const chunks = splitIntoChunks(trimmed, 800);
  const results: string[] = [];

  for (let i = 0; i < chunks.length; i++) {
    onProgress?.(Math.round(5 + (i / chunks.length) * 90));
    const result = await translateChunkWithFallback(
      chunks[i],
      effectiveSrc,
      targetLang,
    );
    results.push(result);
  }

  onProgress?.(100);
  const final = results.join(" ").trim();
  addToCache(trimmed, effectiveSrc, targetLang, final);
  return final;
}

/**
 * Speak text using the best available TTS voice.
 */
export function speakText(text: string, langCode: string): void {
  if (!text.trim() || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const langPrefix = langCode.split("-")[0].toLowerCase();

  const langMap: Record<string, string> = {
    tr: "tr-TR",
    en: "en-US",
    ar: "ar-SA",
    fr: "fr-FR",
    de: "de-DE",
    es: "es-ES",
    it: "it-IT",
    pt: "pt-PT",
    ru: "ru-RU",
    zh: "zh-CN",
    ja: "ja-JP",
    ko: "ko-KR",
    nl: "nl-NL",
    pl: "pl-PL",
    sv: "sv-SE",
    da: "da-DK",
    fi: "fi-FI",
    no: "nb-NO",
    uk: "uk-UA",
    fa: "fa-IR",
    hi: "hi-IN",
    el: "el-GR",
    cs: "cs-CZ",
    ro: "ro-RO",
    hu: "hu-HU",
    he: "he-IL",
    th: "th-TH",
    vi: "vi-VN",
    bg: "bg-BG",
    sk: "sk-SK",
    hr: "hr-HR",
  };

  utterance.lang = langMap[langPrefix] ?? langCode;
  utterance.rate = 0.9;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  const pickVoice = () => {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    const premium = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith(langPrefix) &&
        /natural|neural|premium|enhanced|google/i.test(v.name),
    );
    return (
      premium ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ??
      null
    );
  };

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    utterance.voice = pickVoice();
    window.speechSynthesis.speak(utterance);
  } else {
    window.speechSynthesis.addEventListener(
      "voiceschanged",
      () => {
        utterance.voice = pickVoice();
        window.speechSynthesis.speak(utterance);
      },
      { once: true },
    );
  }
}

/** Stop any ongoing speech */
export function stopSpeaking(): void {
  window.speechSynthesis?.cancel();
}
