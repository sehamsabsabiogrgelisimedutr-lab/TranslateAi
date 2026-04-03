import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";

const LANGUAGES = [
  { value: "en-US", label: "🇺🇸 İngilizce", name: "English" },
  { value: "es-ES", label: "🇪🇸 İspanyolca", name: "Spanish" },
  { value: "fr-FR", label: "🇫🇷 Fransızca", name: "French" },
];

interface HistoryItem {
  id: string;
  language: string;
  transcript: string;
  analysis: string;
  timestamp: number;
}

const HISTORY_KEY = "linguaai_speech_history";

function loadHistory(): HistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveHistory(items: HistoryItem[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 5)));
}

interface ISpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: ISpeechRecognitionEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

interface ISpeechRecognitionEvent extends Event {
  results: ISpeechRecognitionResultList;
}

interface ISpeechRecognitionResultList {
  length: number;
  [index: number]: ISpeechRecognitionResult;
}

interface ISpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: ISpeechRecognitionAlternative;
}

interface ISpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

declare global {
  interface Window {
    SpeechRecognition: new () => ISpeechRecognition;
    webkitSpeechRecognition: new () => ISpeechRecognition;
  }
}

export default function SpeechPage() {
  const { actor } = useActor();
  const [selectedLang, setSelectedLang] = useState("en-US");
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>(loadHistory);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  const selectedLangObj = LANGUAGES.find((l) => l.value === selectedLang)!;

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleRecording = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast.error("Tarayıcınız ses tanımayı desteklemiyor.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const recognition = new SR();
    recognition.lang = selectedLang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsRecording(true);
      setTranscript("");
      setError("");
    };

    recognition.onresult = (event: ISpeechRecognitionEvent) => {
      let finalText = "";
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalText += `${event.results[i][0].transcript} `;
        }
      }
      if (finalText) setTranscript(finalText.trim());
    };

    recognition.onerror = () => {
      setError("Ses tanıma hatası oluştu. Lütfen tekrar deneyin.");
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const analyzeTranscript = async () => {
    if (!transcript.trim()) {
      toast.error("Önce bir şeyler söyleyin!");
      return;
    }
    if (!actor) {
      toast.error("Backend bağlantısı yok.");
      return;
    }

    setIsAnalyzing(true);
    setError("");
    setAnalysis("");

    const prompt = `You are a language learning assistant. The user is practicing ${selectedLangObj.name}. 
Analyze the following speech transcript and provide:
1. Grammar corrections (if any)
2. Pronunciation tips
3. Alternative phrases or vocabulary suggestions
4. Overall feedback and encouragement

Respond in Turkish. Be friendly and encouraging.

Transcript: "${transcript}"`;

    try {
      const result = await actor.analyzeText(transcript, prompt);
      setAnalysis(result);
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        language: selectedLangObj.label,
        transcript,
        analysis: result,
        timestamp: Date.now(),
      };
      const updated = [newItem, ...history];
      setHistory(updated);
      saveHistory(updated);
    } catch (e) {
      setError("Analiz sırasında hata oluştu. Lütfen tekrar deneyin.");
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
            <Mic className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold">Sesli Pratik</h1>
            <p className="text-muted-foreground text-sm">
              Hedef dilinizde konuşun, anında geri bildirim alın
            </p>
          </div>
        </div>

        {/* Language Selector */}
        <Card className="glass border-border/50 mb-6">
          <CardContent className="pt-6">
            <p className="block text-sm font-medium mb-2">
              Pratik Yapılacak Dil
            </p>
            <Select value={selectedLang} onValueChange={setSelectedLang}>
              <SelectTrigger
                data-ocid="speech.language_select"
                className="w-full bg-secondary/50 border-border/60"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass">
                {LANGUAGES.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Record Section */}
        <Card className="glass border-border/50 mb-6">
          <CardContent className="pt-8 pb-8 flex flex-col items-center">
            <motion.button
              data-ocid="speech.record_button"
              onClick={toggleRecording}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`relative w-24 h-24 rounded-full flex items-center justify-center text-white font-medium transition-all duration-300 ${
                isRecording
                  ? "bg-accent record-pulse"
                  : "bg-primary hover:bg-primary/90"
              }`}
            >
              {isRecording ? (
                <MicOff className="w-8 h-8" />
              ) : (
                <Mic className="w-8 h-8 text-primary-foreground" />
              )}
            </motion.button>

            <p className="mt-4 text-sm text-muted-foreground">
              {isRecording ? (
                <span className="text-accent font-medium flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  Kayıt yapılıyor... (durdurmak için tekrar tıklayın)
                </span>
              ) : (
                "Kaydı başlatmak için butona tıklayın"
              )}
            </p>

            {/* Transcript */}
            <AnimatePresence>
              {transcript && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 w-full"
                >
                  <div className="rounded-xl bg-secondary/40 border border-border/50 p-4">
                    <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wide">
                      Transkript
                    </p>
                    <p className="text-foreground leading-relaxed">
                      {transcript}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Analyze Button */}
        <Button
          data-ocid="speech.analyze_button"
          onClick={analyzeTranscript}
          disabled={!transcript || isAnalyzing}
          className="w-full h-12 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 mb-6"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Analiz ediliyor...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 mr-2" />
              Analiz Et
            </>
          )}
        </Button>

        {/* Loading state */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              data-ocid="speech.loading_state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass rounded-xl p-6 mb-6 flex items-center gap-4"
            >
              <Loader2 className="w-6 h-6 text-primary animate-spin flex-shrink-0" />
              <div>
                <p className="font-medium">Yapay zeka analiz ediyor...</p>
                <p className="text-sm text-muted-foreground">
                  Bu birkaç saniye sürebilir
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error state */}
        <AnimatePresence>
          {error && (
            <motion.div
              data-ocid="speech.error_state"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 mb-6 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Analysis Result */}
        <AnimatePresence>
          {analysis && (
            <motion.div
              data-ocid="speech.success_state"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8"
            >
              <Card className="glass border-primary/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Yapay Zeka Geri Bildirimi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-invert prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap font-body text-sm text-foreground leading-relaxed bg-transparent p-0">
                      {analysis}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History */}
        {history.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Son Pratikler
              </h2>
            </div>
            <div className="space-y-3">
              {history.map((item, idx) => (
                <motion.div
                  key={item.id}
                  data-ocid={`speech.item.${idx + 1}`}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="glass rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-primary">
                      {item.language}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.timestamp).toLocaleString("tr-TR")}
                    </span>
                  </div>
                  <p className="text-sm text-foreground/80 line-clamp-2">
                    {item.transcript}
                  </p>
                  <details className="mt-2">
                    <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground flex items-center gap-1">
                      <ChevronDown className="w-3 h-3" /> Analizi göster
                    </summary>
                    <p className="mt-2 text-xs text-foreground/70 leading-relaxed">
                      {item.analysis}
                    </p>
                  </details>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
