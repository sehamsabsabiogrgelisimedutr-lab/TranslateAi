import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeftRight,
  Clock,
  Copy,
  Loader2,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { LANG_DISPLAY, detectLanguageRealtime } from "../utils/langDetect";
import { LANGUAGES, SOURCE_LANGUAGES, getBcp47 } from "../utils/languages";
import { speakText, translateText } from "../utils/translate";

interface HistoryEntry {
  id: string;
  source: string;
  result: string;
  src: string;
  tgt: string;
}

const MAX_HISTORY = 5;

export default function TextTranslation() {
  const [sourceText, setSourceText] = useState("");
  const [translation, setTranslation] = useState("");
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("tr");
  const [isLoading, setIsLoading] = useState(false);
  const [swapAnimating, setSwapAnimating] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [detectedLang, setDetectedLang] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Auto-detect language in real-time as user types
  useEffect(() => {
    if (!sourceText.trim() || sourceLang !== "auto") {
      setDetectedLang(null);
      return;
    }
    const timer = setTimeout(() => {
      const detected = detectLanguageRealtime(sourceText);
      if (detected !== "auto") {
        setDetectedLang(detected);
      } else {
        setDetectedLang(null);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [sourceText, sourceLang]);

  const doTranslate = useCallback(
    async (text: string, src: string, tgt: string) => {
      if (!text.trim()) {
        setTranslation("");
        return;
      }
      abortRef.current?.abort();
      abortRef.current = new AbortController();
      setIsLoading(true);
      try {
        const result = await translateText(text, src, tgt);
        setTranslation(result);
        setHistory((prev) => {
          const entry: HistoryEntry = {
            id: `${src}-${tgt}-${Date.now()}`,
            source: text,
            result,
            src,
            tgt,
          };
          const filtered = prev.filter(
            (h) => h.source !== text || h.src !== src || h.tgt !== tgt,
          );
          return [entry, ...filtered].slice(0, MAX_HISTORY);
        });
      } catch {
        toast.error("Çeviri başarısız. Lütfen tekrar deneyin.");
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!sourceText.trim()) {
      setTranslation("");
      return;
    }
    const timer = setTimeout(() => {
      doTranslate(sourceText, sourceLang, targetLang);
    }, 600);
    return () => clearTimeout(timer);
  }, [sourceText, sourceLang, targetLang, doTranslate]);

  const handleSwap = () => {
    if (sourceLang === "auto") return;
    setSwapAnimating(true);
    setTimeout(() => setSwapAnimating(false), 400);
    const prevSource = sourceLang;
    const prevTarget = targetLang;
    setSourceLang(prevTarget);
    setTargetLang(prevSource);
    setSourceText(translation);
    setTranslation(sourceText);
  };

  const handleCopy = async () => {
    if (!translation) return;
    await navigator.clipboard.writeText(translation);
    toast.success("Kopyalandı!");
  };

  const handleTTS = () => {
    if (!translation) return;
    speakText(translation, getBcp47(targetLang));
  };

  const handleRestoreHistory = (entry: HistoryEntry) => {
    setSourceText(entry.source);
    setTranslation(entry.result);
    setSourceLang(entry.src);
    setTargetLang(entry.tgt);
    setHistoryOpen(false);
  };

  const wordCount = (text: string) =>
    text.trim() ? text.trim().split(/\s+/).length : 0;

  const detectedDisplay = detectedLang ? LANG_DISPLAY[detectedLang] : null;

  return (
    <div className="space-y-4">
      {/* Language selector bar */}
      <div className="glass-card rounded-2xl p-3 flex items-center gap-2">
        <Select
          value={sourceLang}
          onValueChange={(v) => {
            setSourceLang(v);
            setDetectedLang(null);
          }}
        >
          <SelectTrigger
            data-ocid="text.source_lang.select"
            className="flex-1 border-0 bg-transparent font-medium text-sm h-9"
            style={{ color: "#F2F5FF" }}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            className="max-h-72"
            style={{
              background: "rgba(12,18,42,0.97)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#F2F5FF",
            }}
          >
            {SOURCE_LANGUAGES.map((l) => (
              <SelectItem
                key={l.code}
                value={l.code}
                style={{ color: "#D0DCFF" }}
              >
                {l.flag} {l.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <button
          type="button"
          data-ocid="text.swap.button"
          onClick={handleSwap}
          disabled={sourceLang === "auto"}
          title="Dilleri değiştir"
          className="icon-btn shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ArrowLeftRight
            className={`w-4 h-4 transition-transform ${
              swapAnimating ? "animate-spin-slow" : ""
            }`}
          />
        </button>

        <Select value={targetLang} onValueChange={setTargetLang}>
          <SelectTrigger
            data-ocid="text.target_lang.select"
            className="flex-1 border-0 bg-transparent font-medium text-sm h-9"
            style={{ color: "#F2F5FF" }}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            className="max-h-72"
            style={{
              background: "rgba(12,18,42,0.97)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#F2F5FF",
            }}
          >
            {LANGUAGES.map((l) => (
              <SelectItem
                key={l.code}
                value={l.code}
                style={{ color: "#D0DCFF" }}
              >
                {l.flag} {l.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Auto-detected language badge */}
      <AnimatePresence>
        {detectedDisplay && sourceLang === "auto" && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl"
            style={{
              background: "rgba(77,163,255,0.10)",
              border: "1px solid rgba(77,163,255,0.20)",
            }}
          >
            <Zap className="w-3.5 h-3.5" style={{ color: "#4DA3FF" }} />
            <span className="text-xs" style={{ color: "#6B7BAA" }}>
              Algılanan dil:
            </span>
            <span
              className="text-xs font-semibold"
              style={{ color: "#F2F5FF" }}
            >
              {detectedDisplay.flag} {detectedDisplay.name}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Panels */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Source panel */}
        <div className="glass-card rounded-2xl p-4 flex flex-col min-h-56">
          <textarea
            data-ocid="text.source.textarea"
            className="flex-1 w-full bg-transparent resize-none outline-none text-base leading-relaxed"
            style={{ color: "#F2F5FF", caretColor: "#4DA3FF" }}
            placeholder="Çevirmek istediğiniz metni girin..."
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            rows={7}
            dir="auto"
          />
          <div
            className="flex items-center justify-between mt-2 pt-2"
            style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
          >
            <span className="text-xs" style={{ color: "#4A5578" }}>
              {sourceText.length} karakter · {wordCount(sourceText)} kelime
            </span>
            {sourceText && (
              <button
                type="button"
                data-ocid="text.clear.button"
                onClick={() => {
                  setSourceText("");
                  setTranslation("");
                  setDetectedLang(null);
                }}
                className="icon-btn"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Target panel */}
        <div className="glass-panel rounded-2xl p-4 flex flex-col min-h-56">
          <div className="flex-1">
            {isLoading ? (
              <div
                className="flex items-center gap-2.5 h-10"
                style={{ color: "#6B7BAA" }}
              >
                <Loader2
                  className="w-4 h-4 animate-spin"
                  style={{ color: "#4DA3FF" }}
                />
                <span className="text-sm">Çevriliyor...</span>
              </div>
            ) : (
              <p
                className="text-base leading-relaxed whitespace-pre-wrap"
                style={{ color: translation ? "#F2F5FF" : "#3D4A68" }}
                dir="auto"
              >
                {translation || "Çeviri burada görünecek..."}
              </p>
            )}
          </div>

          {translation && !isLoading && (
            <div
              className="flex items-center justify-between mt-2 pt-2"
              style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              <span className="text-xs" style={{ color: "#4A5578" }}>
                {wordCount(translation)} kelime
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-ocid="text.tts.button"
                  className="tts-btn"
                  onClick={handleTTS}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Dinle
                </button>
                <button
                  type="button"
                  data-ocid="text.copy.button"
                  className="icon-btn"
                  onClick={handleCopy}
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          data-ocid="text.history.button"
          onClick={() => setHistoryOpen((p) => !p)}
          className="flex items-center gap-2 text-xs transition-colors"
          style={{ color: historyOpen ? "#4DA3FF" : "#4A5578" }}
        >
          <Clock className="w-3.5 h-3.5" />
          Son Çeviriler ({history.length})
        </button>
      </div>

      <AnimatePresence>
        {historyOpen && history.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="space-y-2">
              {history.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleRestoreHistory(entry)}
                  className="glass-card w-full rounded-xl p-3 text-left transition-all hover:border-blue-500/30"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="text-xs font-medium"
                      style={{ color: "#4DA3FF" }}
                    >
                      {LANGUAGES.find((l) => l.code === entry.src)?.flag ??
                        "🌐"}{" "}
                      →{" "}
                      {LANGUAGES.find((l) => l.code === entry.tgt)?.flag ??
                        "🌐"}
                    </span>
                  </div>
                  <p className="text-xs truncate" style={{ color: "#AAB4D6" }}>
                    {entry.source}
                  </p>
                  <p
                    className="text-xs truncate mt-0.5"
                    style={{ color: "#6B7BAA" }}
                  >
                    → {entry.result}
                  </p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
