const HISTORY_KEY = "translateai_history";
const MAX_ENTRIES = 5;

export interface HistoryEntry {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: number;
  mode: "text" | "pdf" | "image" | "voice";
}

export function addToHistory(
  entry: Omit<HistoryEntry, "id" | "timestamp">,
): void {
  const existing = getHistory();
  const newEntry: HistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
  };

  // Deduplicate by source text + language pair
  const deduplicated = existing.filter(
    (h) =>
      h.sourceText !== entry.sourceText ||
      h.sourceLang !== entry.sourceLang ||
      h.targetLang !== entry.targetLang,
  );

  const updated = [newEntry, ...deduplicated].slice(0, MAX_ENTRIES);

  try {
    sessionStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

export function getHistory(): HistoryEntry[] {
  try {
    const raw = sessionStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryEntry[];
  } catch {
    return [];
  }
}

export function clearHistory(): void {
  try {
    sessionStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore storage errors
  }
}
