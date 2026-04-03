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
  Camera,
  Copy,
  FlipHorizontal,
  ImageIcon,
  Loader2,
  ScanText,
  Volume2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { useCamera } from "../camera/useCamera";
import { LANG_DISPLAY, detectLanguageRealtime } from "../utils/langDetect";
import { LANGUAGES, SOURCE_LANGUAGES, getBcp47 } from "../utils/languages";
import { extractTextFromImage } from "../utils/ocr";
import { speakText, translateText } from "../utils/translate";

export default function ImageTranslation() {
  const galleryRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [translation, setTranslation] = useState("");
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("tr");
  const [detectedLang, setDetectedLang] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const camera = useCamera({ facingMode: "environment" });

  void imageFile;

  const handleImageFile = useCallback(
    async (file: File) => {
      setImageFile(file);
      setExtractedText("");
      setTranslation("");
      setDetectedLang(null);
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
      setIsExtracting(true);
      setOcrProgress(5);
      try {
        const text = await extractTextFromImage(file, (pct) =>
          setOcrProgress(pct),
        );
        if (!text) {
          toast.error("Görselde okunabilir metin bulunamadı.");
        } else {
          setExtractedText(text);
          setOcrProgress(100);
          // Auto-detect language from extracted text
          if (sourceLang === "auto") {
            const detected = detectLanguageRealtime(text);
            if (detected !== "auto") {
              setDetectedLang(detected);
            }
          }
        }
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "OCR işlemi başarısız.";
        toast.error(msg);
      } finally {
        setIsExtracting(false);
      }
    },
    [imagePreview, sourceLang],
  );

  const handleOpenCamera = async () => {
    setCameraOpen(true);
    await camera.startCamera();
  };

  const handleCameraClose = async () => {
    await camera.stopCamera();
    setCameraOpen(false);
  };

  const handleCapture = async () => {
    const file = await camera.capturePhoto();
    await camera.stopCamera();
    setCameraOpen(false);
    if (file) {
      await handleImageFile(file);
    } else {
      toast.error("Fotoğraf çekilemedi, tekrar deneyin.");
    }
  };

  const handleTranslate = async () => {
    if (!extractedText.trim()) return;
    setIsTranslating(true);
    const effectiveSrc =
      sourceLang === "auto" ? (detectedLang ?? "auto") : sourceLang;
    try {
      const result = await translateText(
        extractedText,
        effectiveSrc,
        targetLang,
      );
      setTranslation(result);
    } catch {
      toast.error("Çeviri başarısız, lütfen tekrar deneyin.");
    } finally {
      setIsTranslating(false);
    }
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

  const handleReset = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
    setExtractedText("");
    setTranslation("");
    setOcrProgress(0);
    setDetectedLang(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith("image/")) {
      handleImageFile(file);
    } else {
      toast.error("Lütfen bir görsel dosyası seçin.");
    }
  };

  const detectedDisplay = detectedLang ? LANG_DISPLAY[detectedLang] : null;

  return (
    <div className="space-y-4">
      {/* Language selectors */}
      <div className="glass-card rounded-2xl p-3 flex items-center gap-2">
        <Select
          value={sourceLang}
          onValueChange={(v) => {
            setSourceLang(v);
            setDetectedLang(null);
          }}
        >
          <SelectTrigger
            data-ocid="image.source_lang.select"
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

        <span style={{ color: "#4A5578" }} className="shrink-0 text-sm">
          →
        </span>

        <Select value={targetLang} onValueChange={setTargetLang}>
          <SelectTrigger
            data-ocid="image.target_lang.select"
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

      {/* Detected language badge */}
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
            <ScanText className="w-3.5 h-3.5" style={{ color: "#4DA3FF" }} />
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

      {/* Upload area or preview */}
      {!imagePreview ? (
        <div
          ref={dropRef}
          data-ocid="image.dropzone"
          className="glass-card rounded-2xl p-10 transition-all duration-200"
          style={{
            borderColor: isDragging
              ? "rgba(77,163,255,0.50)"
              : "rgba(168,85,247,0.20)",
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
          <div className="flex flex-col items-center gap-5">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(77,163,255,0.10)" }}
            >
              <ImageIcon className="w-8 h-8" style={{ color: "#4DA3FF" }} />
            </div>
            <div className="text-center">
              <p className="font-bold text-xl" style={{ color: "#F1F5F9" }}>
                📷 Fotoğraf ile Çevir
              </p>
              <p className="text-sm mt-1" style={{ color: "#4A5578" }}>
                Kameradan çek veya galerinden seç — metin otomatik algılanır
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 w-full">
              <button
                type="button"
                data-ocid="image.camera.button"
                onClick={handleOpenCamera}
                className="glass-panel rounded-2xl py-6 flex flex-col items-center gap-3 transition-all duration-200 hover:border-blue-500/40 active:scale-95"
                style={{ borderColor: "rgba(77,163,255,0.25)" }}
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center"
                  style={{
                    background: "rgba(77,163,255,0.15)",
                    boxShadow: "0 0 16px rgba(77,163,255,0.20)",
                  }}
                >
                  <Camera className="w-8 h-8" style={{ color: "#4DA3FF" }} />
                </div>
                <div className="text-center">
                  <span
                    className="text-base font-semibold block"
                    style={{ color: "#F1F5F9" }}
                  >
                    📷 Kamera
                  </span>
                  <span className="text-xs" style={{ color: "#4A5578" }}>
                    Fotoğraf çek
                  </span>
                </div>
              </button>
              <button
                type="button"
                data-ocid="image.upload_button"
                onClick={() => galleryRef.current?.click()}
                className="glass-panel rounded-2xl py-6 flex flex-col items-center gap-3 transition-all duration-200 hover:border-purple-500/40 active:scale-95"
                style={{ borderColor: "rgba(168,85,247,0.25)" }}
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center"
                  style={{
                    background: "rgba(168,85,247,0.15)",
                    boxShadow: "0 0 16px rgba(168,85,247,0.20)",
                  }}
                >
                  <ImageIcon className="w-8 h-8" style={{ color: "#A855F7" }} />
                </div>
                <div className="text-center">
                  <span
                    className="text-base font-semibold block"
                    style={{ color: "#F1F5F9" }}
                  >
                    🖼️ Galeri
                  </span>
                  <span className="text-xs" style={{ color: "#4A5578" }}>
                    Galeriden seç
                  </span>
                </div>
              </button>
            </div>
          </div>
          <input
            ref={galleryRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageFile(file);
              e.target.value = "";
            }}
          />
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="relative">
            <button
              type="button"
              data-ocid="image.remove.button"
              onClick={handleReset}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center"
              style={{
                background: "rgba(239,68,68,0.85)",
                backdropFilter: "blur(8px)",
              }}
              title="Görseli kaldır"
            >
              <X className="w-4 h-4 text-white" />
            </button>
            <img
              src={imagePreview}
              alt="Yüklenen görsel"
              className="w-full max-h-72 object-contain"
              style={{ background: "rgba(7,11,26,0.60)" }}
            />
          </div>

          {/* OCR progress */}
          {isExtracting && (
            <div className="p-4 space-y-2">
              <div
                className="flex items-center gap-2"
                style={{ color: "#6B7BAA" }}
              >
                <Loader2
                  className="w-4 h-4 animate-spin"
                  style={{ color: "#4DA3FF" }}
                />
                <span className="text-sm">
                  Metin tanınıyor... %{ocrProgress}
                </span>
              </div>
              <Progress
                value={ocrProgress}
                className="h-1.5"
                style={{ background: "rgba(77,163,255,0.10)" }}
              />
            </div>
          )}
        </div>
      )}

      {/* Extracted text */}
      <AnimatePresence>
        {extractedText && !isExtracting && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-4 space-y-3"
          >
            <p
              className="text-xs font-semibold uppercase tracking-widest"
              style={{ color: "#6B7BAA" }}
            >
              Tanınan Metin (düzesleyebilirsiniz)
            </p>
            <textarea
              data-ocid="image.extracted_text.textarea"
              value={extractedText}
              onChange={(e) => setExtractedText(e.target.value)}
              className="w-full bg-transparent resize-none outline-none text-sm leading-relaxed min-h-24"
              style={{ color: "#D0DCFF", caretColor: "#4DA3FF" }}
              rows={4}
              dir="auto"
            />
            <Button
              data-ocid="image.translate.button"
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
                  data-ocid="image.tts.button"
                  className="tts-btn"
                  onClick={handleTTS}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Dinle
                </button>
                <button
                  type="button"
                  data-ocid="image.copy.button"
                  className="icon-btn"
                  onClick={handleCopy}
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p
              className="text-base leading-relaxed whitespace-pre-wrap"
              style={{ color: "#F2F5FF" }}
              dir="auto"
            >
              {translation}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera fullscreen overlay */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="relative flex-1 overflow-hidden">
            <video
              ref={camera.videoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
              muted
            />
            <canvas ref={camera.canvasRef} className="hidden" />

            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
                backgroundSize: "80px 80px",
              }}
            />

            {camera.error && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                <div className="text-white text-center p-6">
                  <p className="font-semibold mb-2">Kamera erişim hatası</p>
                  <p className="text-sm opacity-70">
                    Kamera izni verilmedi veya kamera bulunamadı.
                  </p>
                  <button
                    type="button"
                    onClick={handleCameraClose}
                    className="mt-4 px-4 py-2 rounded-lg"
                    style={{
                      background: "rgba(255,255,255,0.15)",
                      border: "1px solid rgba(255,255,255,0.25)",
                      color: "#fff",
                    }}
                  >
                    Kapat
                  </button>
                </div>
              </div>
            )}
          </div>

          <div
            className="p-6 flex items-center justify-center gap-8"
            style={{ background: "rgba(0,0,0,0.90)" }}
          >
            <button
              type="button"
              data-ocid="camera.close.button"
              onClick={handleCameraClose}
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{
                background: "rgba(255,255,255,0.10)",
                border: "1px solid rgba(255,255,255,0.20)",
                color: "#fff",
              }}
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              data-ocid="camera.capture.button"
              onClick={handleCapture}
              disabled={!camera.isActive}
              className="w-20 h-20 rounded-full flex items-center justify-center disabled:opacity-50 transition-all"
              style={{
                background: "#fff",
                boxShadow: "0 0 24px rgba(255,255,255,0.30)",
              }}
            >
              <Camera className="w-8 h-8" style={{ color: "#0D1126" }} />
            </button>

            <button
              type="button"
              data-ocid="camera.flip.button"
              onClick={() => camera.switchCamera()}
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{
                background: "rgba(255,255,255,0.10)",
                border: "1px solid rgba(255,255,255,0.20)",
                color: "#fff",
              }}
            >
              <FlipHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
