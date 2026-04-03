import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeftRight,
  Copy,
  Loader2,
  Mic,
  MicOff,
  Trash2,
  Volume2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { LANGUAGES, getBcp47 } from "../utils/languages";
import { speakText, stopSpeaking, translateText } from "../utils/translate";

// Languages supported by Web Speech API
const SPEECH_LANG_CODES = [
  "tr",
  "en",
  "ar",
  "fr",
  "de",
  "es",
  "ko",
  "ja",
  "zh",
  "ru",
  "pt",
  "it",
  "nl",
  "hi",
  "pl",
  "sv",
  "da",
  "fi",
  "no",
  "uk",
  "fa",
  "el",
  "cs",
  "ro",
  "hu",
  "he",
  "th",
  "vi",
  "bg",
];

// Full BCP-47 locale codes for best speech recognition accuracy
const SPEECH_LOCALE: Record<string, string> = {
  tr: "tr-TR",
  en: "en-US",
  ar: "ar-SA",
  fr: "fr-FR",
  de: "de-DE",
  es: "es-ES",
  ko: "ko-KR",
  ja: "ja-JP",
  zh: "zh-CN",
  ru: "ru-RU",
  pt: "pt-PT",
  it: "it-IT",
  nl: "nl-NL",
  hi: "hi-IN",
  pl: "pl-PL",
  sv: "sv-SE",
  da: "da-DK",
  fi: "fi-FI",
  no: "nb-NO",
  uk: "uk-UA",
  fa: "fa-IR",
  el: "el-GR",
  cs: "cs-CZ",
  ro: "ro-RO",
  hu: "hu-HU",
  he: "he-IL",
  th: "th-TH",
  vi: "vi-VN",
  bg: "bg-BG",
};

function getSpeechLocale(langCode: string): string {
  return SPEECH_LOCALE[langCode] ?? getBcp47(langCode);
}

export default function VoiceTranslation() {
  const [sourceLang, setSourceLang] = useState("tr");
  const [targetLang, setTargetLang] = useState("en");
  const [isRecording, setIsRecording] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [finalText, setFinalText] = useState("");
  const [translation, setTranslation] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [duration, setDuration] = useState(0);
  const [browserSupported, setBrowserSupported] = useState(true);
  const [permissionError, setPermissionError] = useState("");

  const recRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pendingTextRef = useRef("");
  const translateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoRestartRef = useRef(true);
  const sessionFinalRef = useRef("");
  const restartCountRef = useRef(0);

  useEffect(() => {
    const win = window as any;
    const supported = !!(win.SpeechRecognition ?? win.webkitSpeechRecognition);
    setBrowserSupported(supported);
  }, []);

  const doTranslate = useCallback(
    async (text: string, src: string, tgt: string, autoPlay = false) => {
      if (!text.trim()) return;
      setIsTranslating(true);
      try {
        const result = await translateText(text, src, tgt);
        setTranslation(result);
        if (autoPlay && result) {
          setTimeout(() => {
            setIsSpeaking(true);
            const utt = new SpeechSynthesisUtterance(result);
            utt.onend = () => setIsSpeaking(false);
            utt.onerror = () => setIsSpeaking(false);
            speakText(result, getBcp47(tgt));
          }, 300);
        }
      } catch {
        // silent
      } finally {
        setIsTranslating(false);
      }
    },
    [],
  );

  const scheduleTranslation = useCallback(
    (text: string, src: string, tgt: string) => {
      if (translateTimerRef.current) clearTimeout(translateTimerRef.current);
      translateTimerRef.current = setTimeout(() => {
        doTranslate(text, src, tgt, false);
      }, 800);
    },
    [doTranslate],
  );

  const createRecognizer = useCallback(
    (src: string, tgt: string) => {
      const win = window as any;
      const SR: (new () => any) | undefined =
        win.SpeechRecognition ?? win.webkitSpeechRecognition;
      if (!SR) return null;

      const rec = new SR();
      // continuous = false + auto-restart gives much better word accuracy
      // because the API sends a cleaner result per utterance.
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      // Full BCP-47 locale for highest recognition accuracy
      rec.lang = getSpeechLocale(src);

      rec.onstart = () => {
        if (restartCountRef.current === 0) {
          setIsRecording(true);
          setDuration(0);
          timerRef.current = setInterval(
            () => setDuration((d: number) => d + 1),
            1000,
          );
        }
        setPermissionError("");
      };

      rec.onresult = (event: any) => {
        let interim = "";
        let newFinal = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const transcript: string = res[0].transcript;
          if (res.isFinal) {
            newFinal += `${transcript} `;
          } else {
            interim = transcript;
          }
        }
        setInterimText(interim);
        if (newFinal) {
          sessionFinalRef.current =
            `${sessionFinalRef.current} ${newFinal}`.trim();
          const combined = sessionFinalRef.current;
          pendingTextRef.current = combined;
          setFinalText(combined);
          scheduleTranslation(combined, src, tgt);
        }
      };

      rec.onerror = (event: any) => {
        const err: string = event.error;
        if (err === "no-speech") {
          // no-speech is normal -- just restart
          return;
        }
        if (err === "aborted") return;
        if (err === "not-allowed") {
          const msg =
            "Mikrofon erişimi reddedildi. Tarayıcı adres çubuğundaki kilit simgesine tıklayıp izin verin.";
          setPermissionError(msg);
          toast.error(msg);
          autoRestartRef.current = false;
          setIsRecording(false);
          if (timerRef.current) clearInterval(timerRef.current);
        } else if (err === "network") {
          toast.error("Ağ hatası. İnternet bağlantınızı kontrol edin.");
        } else {
          // non-fatal -- will restart
          console.warn("Speech recognition error:", err);
        }
      };

      rec.onend = () => {
        setInterimText("");
        // Auto-restart keeps the mic open for continuous listening
        if (autoRestartRef.current && recRef.current) {
          restartCountRef.current += 1;
          try {
            recRef.current.start();
          } catch (_e) {
            // If start() throws, stop gracefully
            autoRestartRef.current = false;
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
            finishSession(src, tgt);
          }
        } else {
          // Recording stopped by user
          setIsRecording(false);
          if (timerRef.current) clearInterval(timerRef.current);
          finishSession(src, tgt);
        }
      };

      return rec;
    },
    [scheduleTranslation],
  );

  const finishSession = useCallback(
    (src: string, tgt: string) => {
      const text = pendingTextRef.current.trim();
      if (text) {
        doTranslate(text, src, tgt, true);
      }
    },
    [doTranslate],
  );

  const startRecording = useCallback(() => {
    const win = window as any;
    if (!(win.SpeechRecognition ?? win.webkitSpeechRecognition)) {
      toast.error(
        "Tarayıcınız ses tanımayı desteklemiyor. Google Chrome veya Edge kullanın.",
      );
      return;
    }

    stopSpeaking();
    setIsSpeaking(false);
    setTranslation("");
    setFinalText("");
    setInterimText("");
    setPermissionError("");
    pendingTextRef.current = "";
    sessionFinalRef.current = "";
    restartCountRef.current = 0;
    autoRestartRef.current = true;

    const rec = createRecognizer(sourceLang, targetLang);
    if (!rec) return;
    recRef.current = rec;

    try {
      rec.start();
    } catch (_e) {
      toast.error("Mikrofon başlatılamadı. Sayfayı yenileyip tekrar deneyin.");
    }
  }, [sourceLang, targetLang, createRecognizer]);

  const stopRecording = useCallback(() => {
    autoRestartRef.current = false;
    const rec = recRef.current;
    recRef.current = null;
    if (rec) {
      try {
        rec.stop();
      } catch (_e) {}
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    setInterimText("");
    const text = pendingTextRef.current.trim();
    if (text) {
      doTranslate(text, sourceLang, targetLang, true);
    }
  }, [sourceLang, targetLang, doTranslate]);

  const handleSwapLangs = () => {
    if (isRecording) stopRecording();
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setFinalText("");
    setInterimText("");
    setTranslation("");
    pendingTextRef.current = "";
    sessionFinalRef.current = "";
  };

  const handleClear = () => {
    if (recRef.current) {
      autoRestartRef.current = false;
      try {
        recRef.current.stop();
      } catch (_e) {}
      recRef.current = null;
    }
    if (timerRef.current) clearInterval(timerRef.current);
    stopSpeaking();
    setIsRecording(false);
    setIsSpeaking(false);
    setFinalText("");
    setInterimText("");
    setTranslation("");
    setDuration(0);
    pendingTextRef.current = "";
    sessionFinalRef.current = "";
    restartCountRef.current = 0;
  };

  const handleCopy = async () => {
    if (!translation) return;
    await navigator.clipboard.writeText(translation);
    toast.success("Kopyalandı!");
  };

  const handleTTS = () => {
    if (!translation) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    const utt = new SpeechSynthesisUtterance(translation);
    utt.onend = () => setIsSpeaking(false);
    utt.onerror = () => setIsSpeaking(false);
    speakText(translation, getBcp47(targetLang));
  };

  useEffect(() => {
    return () => {
      autoRestartRef.current = false;
      if (recRef.current) {
        try {
          recRef.current.stop();
        } catch (_e) {}
      }
      if (timerRef.current) clearInterval(timerRef.current);
      if (translateTimerRef.current) clearTimeout(translateTimerRef.current);
      stopSpeaking();
    };
  }, []);

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const WAVE_BARS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const speechLangs = LANGUAGES.filter((l) =>
    SPEECH_LANG_CODES.includes(l.code),
  );

  return (
    <div className="space-y-5">
      {/* Browser not supported */}
      {!browserSupported && (
        <div
          className="glass-card rounded-2xl p-4 text-center"
          style={{ borderColor: "rgba(239,68,68,0.35)" }}
        >
          <p className="text-sm font-bold" style={{ color: "#EF4444" }}>
            ⚠️ Tarayıcınız ses tanımayı desteklemiyor.
          </p>
          <p className="text-xs mt-1" style={{ color: "#6B7BAA" }}>
            Lütfen Google Chrome veya Microsoft Edge kullanın.
          </p>
        </div>
      )}

      {/* Permission error */}
      {permissionError && (
        <div
          className="glass-card rounded-2xl p-4"
          style={{ borderColor: "rgba(239,68,68,0.35)" }}
        >
          <p className="text-sm font-bold" style={{ color: "#EF4444" }}>
            🔒 {permissionError}
          </p>
          <p className="text-xs mt-2" style={{ color: "#6B7BAA" }}>
            Chrome'da: Adres çubuğu solundaki kilit simgesi → Site ayarları →
            Mikrofon → İzin ver → Sayfayı yenile.
          </p>
        </div>
      )}

      {/* Language bar */}
      <div className="glass-card rounded-2xl p-3 flex items-center gap-2">
        <Select
          value={sourceLang}
          onValueChange={(v) => {
            if (isRecording) stopRecording();
            setSourceLang(v);
          }}
        >
          <SelectTrigger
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
            {speechLangs.map((l) => (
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
          onClick={handleSwapLangs}
          title="Dilleri değiştir"
          className="icon-btn shrink-0"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <Select
          value={targetLang}
          onValueChange={(v) => {
            if (isRecording) stopRecording();
            setTargetLang(v);
          }}
        >
          <SelectTrigger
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

      {/* Mic area */}
      <div className="glass-card rounded-2xl py-10 flex flex-col items-center gap-5">
        {/* Instruction label */}
        {!isRecording && (
          <div className="text-center px-4">
            <p className="text-2xl font-bold mb-1" style={{ color: "#F1F5F9" }}>
              🎙️ Kayıt İçin Butona Bas
            </p>
            <p className="text-sm" style={{ color: "#4A5578" }}>
              Konuş, çeviri anında çıkar. Bitince tekrar bas.
            </p>
          </div>
        )}

        {/* Live waveform */}
        <AnimatePresence>
          {isRecording && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-1 h-12"
            >
              {WAVE_BARS.map((bar) => (
                <motion.div
                  key={bar}
                  className="w-1.5 rounded-full"
                  style={{ background: "#EF4444", height: 48 }}
                  animate={{ scaleY: [0.15, 1, 0.15] }}
                  transition={{
                    duration: 0.5 + bar * 0.07,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                    delay: bar * 0.07,
                  }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mic button */}
        <div className="relative">
          {isRecording && (
            <>
              <span
                className="absolute inset-0 rounded-full"
                style={{
                  background: "rgba(239,68,68,0.20)",
                  animation: "pulse-ring 1.5s ease-out infinite",
                }}
              />
              <span
                className="absolute inset-0 rounded-full"
                style={{
                  background: "rgba(239,68,68,0.10)",
                  animation: "pulse-ring 1.5s ease-out infinite 0.5s",
                  transform: "scale(1.35)",
                }}
              />
            </>
          )}
          <button
            type="button"
            onClick={() => (isRecording ? stopRecording() : startRecording())}
            disabled={!browserSupported}
            className="relative w-32 h-32 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 active:scale-95 disabled:opacity-40"
            style={{
              background: isRecording
                ? "linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)"
                : "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)",
              boxShadow: isRecording
                ? "0 0 40px rgba(239,68,68,0.50)"
                : "0 0 30px rgba(77,163,255,0.40)",
            }}
          >
            {isRecording ? (
              <MicOff className="w-12 h-12 text-white" />
            ) : (
              <Mic className="w-12 h-12 text-white" />
            )}
          </button>
        </div>

        {/* Status label */}
        {isRecording ? (
          <div className="flex flex-col items-center gap-1">
            <div
              className="flex items-center gap-2"
              style={{ color: "#EF4444" }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  background: "#EF4444",
                  animation: "pulse-ring 1s ease-in-out infinite",
                }}
              />
              <span className="text-sm font-bold">
                Dinleniyor... {formatDuration(duration)}
              </span>
            </div>
            <p className="text-xs" style={{ color: "#4A5578" }}>
              Durdurmak için butona tekrar bas
            </p>
          </div>
        ) : (
          <p className="text-sm font-semibold" style={{ color: "#6B7BAA" }}>
            Chrome veya Edge kullanın – en iyi tanıma kalitesi için
          </p>
        )}
      </div>

      {/* Recognized speech text */}
      <AnimatePresence>
        {(finalText || interimText) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card rounded-2xl p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "#6B7BAA" }}
              >
                Konuşma Metni
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={handleClear}
                title="Temizle"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p
              className="text-base leading-relaxed"
              style={{ color: "#F2F5FF" }}
              dir="auto"
            >
              <span>{finalText}</span>
              {interimText && (
                <span style={{ color: "#6B7BAA" }} className="italic">
                  {" "}
                  {interimText}
                </span>
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Translation output */}
      <AnimatePresence>
        {(translation || isTranslating) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-panel rounded-2xl p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "#4DA3FF" }}
              >
                Çeviri
              </span>
              {translation && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="tts-btn"
                    onClick={handleTTS}
                    style={{
                      background: isSpeaking
                        ? "rgba(239,68,68,0.15)"
                        : undefined,
                      borderColor: isSpeaking
                        ? "rgba(239,68,68,0.30)"
                        : undefined,
                    }}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {isSpeaking ? "Durdur" : "Dinle"}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={handleCopy}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
            {isTranslating ? (
              <div
                className="flex items-center gap-2"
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
                className="text-base leading-relaxed"
                style={{ color: "#F2F5FF" }}
                dir="auto"
              >
                {translation}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tips */}
      {!finalText && !isRecording && (
        <div
          className="glass-card rounded-2xl p-5"
          style={{ borderColor: "rgba(77,163,255,0.15)" }}
        >
          <p
            className="text-sm font-semibold mb-3"
            style={{ color: "#4DA3FF" }}
          >
            💡 En İyi Ses Tanıma Kalitesi İçin:
          </p>
          <ul className="space-y-1.5">
            {[
              "Google Chrome veya Microsoft Edge tarayıcısı kullanın",
              "Gürültüsüz bir ortamda konuşun",
              "Mikrofona yakın ve net konuşun",
              "Doğru kaynak dilini seçin (Türkçe için Türkçe seçin)",
              'İzin penceresi çıkarsa "İzin Ver" seçin',
            ].map((tip) => (
              <li key={tip} className="flex items-start gap-2">
                <span style={{ color: "#4DA3FF", fontSize: 14 }}>•</span>
                <span className="text-xs" style={{ color: "#6B7BAA" }}>
                  {tip}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
