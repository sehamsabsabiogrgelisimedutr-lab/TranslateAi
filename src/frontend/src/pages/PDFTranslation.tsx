import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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
  ChevronUp,
  Copy,
  Download,
  FileText,
  Loader2,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  LANGUAGES,
  SOURCE_LANGUAGES,
  detectLang,
  getBcp47,
} from "../utils/languages";
import {
  type PdfExtractionProgress,
  extractTextFromPdf,
} from "../utils/pdfExtractor";
import { speakText, translateText } from "../utils/translate";

type Phase = "idle" | "extracting" | "translating" | "done" | "error";

function phaseLabel(
  phase: PdfExtractionProgress["phase"],
  page: number,
  total: number,
): string {
  if (phase === "loading") return "PDF.js yükleniyor...";
  if (phase === "extracting")
    return `Sayfa ${page}/${total} — metin çıkarılıyor...`;
  if (phase === "ocr") return `Sayfa ${page}/${total} — OCR (görsel tarama)...`;
  if (phase === "done") return "Tamamlandı!";
  return "İşleniyor...";
}

export default function PDFTranslation() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [translation, setTranslation] = useState("");
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("tr");
  const [phase, setPhase] = useState<Phase>("idle");
  const [extractProgress, setExtractProgress] =
    useState<PdfExtractionProgress | null>(null);
  const [translateProgress, setTranslateProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showFullExtract, setShowFullExtract] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Lütfen bir PDF dosyası seçin.");
      return;
    }
    setPdfFile(file);
    setExtractedText("");
    setTranslation("");
    setShowFullExtract(false);
    setErrorMsg("");
    setPhase("extracting");
    setExtractProgress({ phase: "loading", current: 0, total: 0, pct: 0 });

    try {
      const text = await extractTextFromPdf(file, (p) => {
        setExtractProgress(p);
      });

      if (!text.trim()) {
        setPhase("error");
        setErrorMsg(
          "PDF'den metin çıkarılamadı. Dosya şifreli veya desteklenmiyor olabilir.",
        );
        return;
      }

      setExtractedText(text);
      setPhase("idle");
      toast.success(`${text.length.toLocaleString()} karakter çıkarıldı.`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "PDF işlenirken hata oluştu.";
      setPhase("error");
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleTranslate = async () => {
    if (!extractedText.trim()) return;
    setPhase("translating");
    setTranslateProgress(0);
    try {
      const effectiveSrc =
        sourceLang === "auto" ? detectLang(extractedText) : sourceLang;
      const result = await translateText(
        extractedText,
        effectiveSrc,
        targetLang,
        (pct) => setTranslateProgress(pct),
      );
      setTranslation(result);
      setPhase("done");
    } catch {
      toast.error("Çeviri başarısız, lütfen tekrar deneyin.");
      setPhase("idle");
    }
  };

  const handleCopy = async () => {
    if (!translation) return;
    await navigator.clipboard.writeText(translation);
    toast.success("Kopyalandı!");
  };

  const handleDownload = () => {
    if (!translation) return;
    const blob = new Blob([translation], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${pdfFile?.name.replace(".pdf", "") ?? "ceviri"}_${targetLang}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Dosya indirildi!");
  };

  const handleTTS = () => {
    if (!translation) return;
    speakText(translation.slice(0, 2000), getBcp47(targetLang));
  };

  const handleReset = () => {
    setPdfFile(null);
    setExtractedText("");
    setTranslation("");
    setExtractProgress(null);
    setShowFullExtract(false);
    setPhase("idle");
    setErrorMsg("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const isExtracting = phase === "extracting";
  const isTranslating = phase === "translating";
  const isBusy = isExtracting || isTranslating;

  const PREVIEW_LEN = 600;
  const previewText = extractedText.slice(0, PREVIEW_LEN);
  const hasMore = extractedText.length > PREVIEW_LEN;

  return (
    <div className="space-y-4">
      {/* Language bar */}
      <div className="glass-card rounded-2xl p-3 flex items-center gap-2">
        <Select
          value={sourceLang}
          onValueChange={setSourceLang}
          disabled={isBusy}
        >
          <SelectTrigger
            data-ocid="pdf.source_lang.select"
            className="flex-1 border-0 bg-transparent font-medium text-sm h-9"
            style={{ color: "#F2F5FF" }}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            style={{
              background: "rgba(12,18,42,0.97)",
              border: "1px solid rgba(255,255,255,0.12)",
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

        <span style={{ color: "#4A5578" }}>→</span>

        <Select
          value={targetLang}
          onValueChange={setTargetLang}
          disabled={isBusy}
        >
          <SelectTrigger
            data-ocid="pdf.target_lang.select"
            className="flex-1 border-0 bg-transparent font-medium text-sm h-9"
            style={{ color: "#F2F5FF" }}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            style={{
              background: "rgba(12,18,42,0.97)",
              border: "1px solid rgba(255,255,255,0.12)",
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

      {/* Drop zone or file info */}
      {!pdfFile ? (
        <div
          data-ocid="pdf.dropzone"
          className="w-full glass-card rounded-2xl p-16 text-center transition-all duration-200"
          style={{
            borderColor: isDragging
              ? "rgba(77,163,255,0.50)"
              : "rgba(77,163,255,0.20)",
            background: isDragging
              ? "rgba(77,163,255,0.08)"
              : "rgba(18,24,50,0.55)",
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{
              background: "rgba(77,163,255,0.15)",
              boxShadow: "0 0 24px rgba(77,163,255,0.20)",
            }}
          >
            <Upload className="w-10 h-10" style={{ color: "#4DA3FF" }} />
          </div>
          <p className="font-bold text-xl mb-2" style={{ color: "#F1F5F9" }}>
            📄 PDF Dosyası Yükle
          </p>
          <p className="text-sm mb-2" style={{ color: "#4A5578" }}>
            Sürükleyip bırakın veya aşağıdaki butona tıklayın
          </p>
          <p className="text-xs mb-6" style={{ color: "#334155" }}>
            Metin içeren PDF ve taranmış (görüntü) PDF desteklenir — OCR ile
            otomatik algılama
          </p>
          <button
            type="button"
            data-ocid="pdf.upload_button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl font-bold text-base text-white transition-all duration-200 hover:opacity-90 active:scale-95"
            style={{
              background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)",
              boxShadow: "0 0 28px rgba(37,99,235,0.45)",
            }}
          >
            <Upload className="w-5 h-5" />
            PDF Seç
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = "";
            }}
          />
        </div>
      ) : (
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: "rgba(77,163,255,0.12)" }}
              >
                <FileText className="w-5 h-5" style={{ color: "#4DA3FF" }} />
              </div>
              <div>
                <p
                  className="text-sm font-semibold truncate max-w-[200px]"
                  style={{ color: "#F2F5FF" }}
                >
                  {pdfFile.name}
                </p>
                <p className="text-xs" style={{ color: "#4A5578" }}>
                  {(pdfFile.size / 1024).toFixed(0)} KB
                </p>
              </div>
            </div>
            <button
              type="button"
              data-ocid="pdf.remove.button"
              className="icon-btn"
              onClick={handleReset}
              disabled={isBusy}
              title="Dosyayı kaldır"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Extraction progress */}
          {isExtracting && extractProgress && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2 mt-2"
              data-ocid="pdf.loading_state"
            >
              <div
                className="flex items-center gap-2"
                style={{ color: "#6B7BAA" }}
              >
                <Loader2
                  className="w-4 h-4 animate-spin"
                  style={{ color: "#4DA3FF" }}
                />
                <span className="text-sm">
                  {phaseLabel(
                    extractProgress.phase,
                    extractProgress.current,
                    extractProgress.total,
                  )}
                </span>
                {extractProgress.phase === "ocr" && (
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: "rgba(168,85,247,0.15)",
                      color: "#A855F7",
                      border: "1px solid rgba(168,85,247,0.25)",
                    }}
                  >
                    OCR
                  </span>
                )}
              </div>
              <Progress value={extractProgress.pct} className="h-1.5" />
              <p className="text-xs" style={{ color: "#334155" }}>
                {extractProgress.phase === "ocr"
                  ? "Görsel tabanlı PDF algılandı — Tesseract OCR ile metin çıkarılıyor..."
                  : "PDF sayfaları işleniyor..."}
              </p>
            </motion.div>
          )}
        </div>
      )}

      {/* Error state */}
      <AnimatePresence>
        {phase === "error" && errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass-card rounded-2xl p-4 flex items-start gap-3"
            style={{ borderColor: "rgba(239,68,68,0.30)" }}
            data-ocid="pdf.error_state"
          >
            <AlertCircle
              className="w-5 h-5 mt-0.5 shrink-0"
              style={{ color: "#EF4444" }}
            />
            <div>
              <p className="text-sm font-semibold" style={{ color: "#EF4444" }}>
                Hata
              </p>
              <p className="text-xs mt-1" style={{ color: "#6B7BAA" }}>
                {errorMsg}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-2 text-xs underline"
                style={{ color: "#4DA3FF" }}
              >
                Farklı bir dosya dene
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Extracted text preview */}
      <AnimatePresence>
        {extractedText && !isExtracting && phase !== "error" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "#6B7BAA" }}
              >
                Çıkarılan Metin — {extractedText.length.toLocaleString()}{" "}
                karakter
              </p>
              <CheckCircle2 className="w-4 h-4" style={{ color: "#22C55E" }} />
            </div>
            <div
              className="rounded-xl p-3 text-sm leading-relaxed overflow-y-auto max-h-52"
              style={{
                background: "rgba(10,15,35,0.55)",
                border: "1px solid rgba(255,255,255,0.06)",
                color: "#AAB4D6",
              }}
            >
              <p className="whitespace-pre-wrap">
                {showFullExtract ? extractedText : previewText}
                {!showFullExtract && hasMore && (
                  <span style={{ color: "#4A5578" }}> ...</span>
                )}
              </p>
            </div>
            {hasMore && (
              <button
                type="button"
                data-ocid="pdf.expand.button"
                onClick={() => setShowFullExtract((v) => !v)}
                className="flex items-center gap-1 text-xs transition-colors"
                style={{ color: "#4DA3FF" }}
              >
                {showFullExtract ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" /> Daha az göster
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" /> Tümünü göster (
                    {extractedText.length.toLocaleString()} karakter)
                  </>
                )}
              </button>
            )}

            {isTranslating && (
              <div className="space-y-1.5" data-ocid="pdf.loading_state">
                <div
                  className="flex items-center gap-2"
                  style={{ color: "#6B7BAA" }}
                >
                  <Loader2
                    className="w-4 h-4 animate-spin"
                    style={{ color: "#4DA3FF" }}
                  />
                  <span className="text-xs">
                    Çevriliyor... %{translateProgress}
                  </span>
                </div>
                <Progress value={translateProgress} className="h-1.5" />
              </div>
            )}

            <Button
              data-ocid="pdf.translate.button"
              onClick={handleTranslate}
              disabled={isTranslating}
              className="w-full font-semibold"
              style={{
                background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)",
                border: "none",
                color: "#fff",
              }}
            >
              {isTranslating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Çevriliyor...
                </>
              ) : (
                "Çevir"
              )}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Translation result */}
      <AnimatePresence>
        {translation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-2xl p-4"
            data-ocid="pdf.success_state"
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "#4DA3FF" }}
              >
                Çeviri
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-ocid="pdf.tts.button"
                  className="tts-btn"
                  onClick={handleTTS}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Dinle
                </button>
                <button
                  type="button"
                  data-ocid="pdf.copy.button"
                  className="icon-btn"
                  onClick={handleCopy}
                  title="Kopyala"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  data-ocid="pdf.download_button"
                  className="icon-btn"
                  onClick={handleDownload}
                  title="TXT olarak indir"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div
              className="overflow-y-auto max-h-80 pr-1"
              style={{ scrollbarWidth: "thin" }}
            >
              <p
                className="text-sm leading-relaxed whitespace-pre-wrap"
                style={{ color: "#F2F5FF" }}
                dir="auto"
              >
                {translation}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tips */}
      {!pdfFile && (
        <div
          className="glass-card rounded-2xl p-4"
          style={{ borderColor: "rgba(77,163,255,0.12)" }}
        >
          <p
            className="text-xs font-semibold mb-2"
            style={{ color: "#4DA3FF" }}
          >
            💡 PDF Çeviri Hakkında:
          </p>
          <ul className="space-y-1">
            {[
              "Metin katmanlı PDF'ler aninda işlenir (saniyeler içinde)",
              "Taranmış veya görüntü tabanlı PDF'ler OCR ile okunur (daha uzun sürebilir)",
              "Büyük PDF'ler için lütfen bekleyin — her sayfa ayrı ayrı işlenir",
              "Çeviri tamamlandıktan sonra .txt dosyası olarak indirebilirsiniz",
            ].map((tip) => (
              <li key={tip} className="flex items-start gap-2">
                <span style={{ color: "#4DA3FF", fontSize: 12 }}>•</span>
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
