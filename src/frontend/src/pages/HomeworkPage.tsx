import { useCamera } from "@/camera/useCamera";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Upload,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";

interface HistoryItem {
  id: string;
  imageDataUrl: string;
  solution: string;
  timestamp: number;
}

const HISTORY_KEY = "linguaai_homework_history";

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

export default function HomeworkPage() {
  const { actor } = useActor();
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [isSolving, setIsSolving] = useState(false);
  const [solution, setSolution] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>(loadHistory);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    isActive,
    isSupported,
    error: cameraError,
    isLoading: cameraLoading,
    startCamera,
    stopCamera,
    capturePhoto,
    videoRef,
    canvasRef,
  } = useCamera({
    facingMode: "environment",
    quality: 0.9,
    format: "image/jpeg",
  });

  useEffect(() => {
    if (showCamera) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [showCamera, startCamera, stopCamera]);

  const handleCapture = useCallback(async () => {
    const file = await capturePhoto();
    if (!file) {
      toast.error("Fotoğraf çekilemedi.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setCapturedImage(dataUrl);
      setShowCamera(false);
      setSolution("");
      setError("");
    };
    reader.readAsDataURL(file);
  }, [capturePhoto]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCapturedImage(ev.target?.result as string);
      setSolution("");
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const solveHomework = async () => {
    if (!capturedImage) {
      toast.error("Önce bir fotoğraf çekin veya yükleyin!");
      return;
    }
    if (!actor) {
      toast.error("Backend bağlantısı yok.");
      return;
    }

    setIsSolving(true);
    setError("");
    setSolution("");

    const base64 = capturedImage.split(",")[1] || capturedImage;

    const userRequest = description.trim()
      ? `User's request: ${description.trim()}\n\n`
      : "";

    const prompt = `${userRequest}You are a homework assistant. Please analyze this homework image and provide a detailed step-by-step solution.

Instructions:
1. Identify the subject and problem type
2. Provide a clear step-by-step solution
3. Explain each step in simple terms
4. If there are multiple problems, solve each one
5. Add any helpful tips or formulas used

Respond in Turkish. Format the response clearly with numbered steps.`;

    try {
      const result = await actor.analyzeImage(base64, prompt);
      setSolution(result);
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        imageDataUrl: capturedImage,
        solution: result,
        timestamp: Date.now(),
      };
      const updated = [newItem, ...history];
      setHistory(updated);
      saveHistory(updated);
    } catch (e) {
      setError("Çözüm sırasında hata oluştu. Lütfen tekrar deneyin.");
      console.error(e);
    } finally {
      setIsSolving(false);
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
          <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
            <Camera className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold">Ödev Çöz</h1>
            <p className="text-muted-foreground text-sm">
              Ödevinin fotoğrafını çek, adım adım çözüm al
            </p>
          </div>
        </div>

        {/* Camera / Upload Section */}
        <Card className="glass border-border/50 mb-6">
          <CardContent className="pt-6">
            {/* Camera Preview */}
            <AnimatePresence>
              {showCamera && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-4"
                >
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-secondary/50">
                    {isSupported === false ? (
                      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
                        Kamera bu tarayıcıda desteklenmiyor.
                      </div>
                    ) : cameraError ? (
                      <div className="absolute inset-0 flex items-center justify-center text-destructive text-sm p-4 text-center">
                        <AlertCircle className="w-5 h-5 mr-2" />
                        {cameraError.message}
                      </div>
                    ) : (
                      <>
                        <video
                          ref={videoRef}
                          className="w-full h-full object-cover"
                          playsInline
                          muted
                          autoPlay
                        />
                        <canvas ref={canvasRef} className="hidden" />
                        {cameraLoading && (
                          <div className="absolute inset-0 flex items-center justify-center bg-background/70">
                            <Loader2 className="w-8 h-8 text-accent animate-spin" />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button
                      data-ocid="homework.capture_button"
                      onClick={handleCapture}
                      disabled={!isActive || cameraLoading}
                      className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Fotoğraf Çek
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowCamera(false)}
                      className="border-border/60"
                    >
                      İptal
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Captured Image Preview */}
            <AnimatePresence>
              {capturedImage && !showCamera && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="mb-4"
                >
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-secondary/50">
                    <img
                      src={capturedImage}
                      alt="Çekilen ödev fotoğrafı"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* No image placeholder */}
            {!capturedImage && !showCamera && (
              <div className="flex flex-col items-center justify-center w-full aspect-video rounded-xl border-2 border-dashed border-border/60 bg-secondary/20 mb-4">
                <ImageIcon className="w-12 h-12 text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground text-sm">
                  Ödev fotoğrafı henüz yüklenmedi
                </p>
              </div>
            )}

            {/* Action Buttons */}
            {!showCamera && (
              <div className="flex gap-3">
                <Button
                  data-ocid="homework.capture_button"
                  onClick={() => setShowCamera(true)}
                  variant="outline"
                  className="flex-1 border-accent/40 text-accent hover:bg-accent/10"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Kamera Aç
                </Button>
                <Button
                  data-ocid="homework.upload_button"
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="flex-1 border-border/60"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Dosya Yükle
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Description Textarea */}
        <Card className="glass border-border/50 mb-6">
          <CardContent className="pt-6">
            <Label
              htmlFor="homework-description"
              className="text-sm font-medium mb-2 block"
            >
              Ne yapmamı istersiniz?
            </Label>
            <Textarea
              id="homework-description"
              data-ocid="homework.description_textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Örnek: Bu matematik problemini adım adım çöz ve her adımı açıkla..."
              className="min-h-[100px] bg-secondary/30 border-border/60 resize-none focus:ring-primary"
            />
          </CardContent>
        </Card>

        {/* Solve Button */}
        <Button
          data-ocid="homework.solve_button"
          onClick={solveHomework}
          disabled={!capturedImage || isSolving}
          className="w-full h-12 text-base font-semibold bg-accent text-accent-foreground hover:bg-accent/90 mb-6"
        >
          {isSolving ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Çözülüyor...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 mr-2" />
              Çöz!
            </>
          )}
        </Button>

        {/* Loading state */}
        <AnimatePresence>
          {isSolving && (
            <motion.div
              data-ocid="homework.loading_state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass rounded-xl p-6 mb-6 flex items-center gap-4"
            >
              <Loader2 className="w-6 h-6 text-accent animate-spin flex-shrink-0" />
              <div>
                <p className="font-medium">Yapay zeka ödevi çözüyor...</p>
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
              data-ocid="homework.error_state"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 mb-6 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Solution Result */}
        <AnimatePresence>
          {solution && (
            <motion.div
              data-ocid="homework.success_state"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8"
            >
              <Card className="glass border-accent/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <CheckCircle2 className="w-5 h-5 text-accent" />
                    Ödev Çözümü
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="whitespace-pre-wrap font-body text-sm text-foreground leading-relaxed bg-transparent p-0">
                    {solution}
                  </pre>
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
                Son Ödevler
              </h2>
            </div>
            <div className="space-y-3">
              {history.map((item, idx) => (
                <motion.div
                  key={item.id}
                  data-ocid={`homework.item.${idx + 1}`}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="glass rounded-xl p-4"
                >
                  <div className="flex gap-4">
                    <img
                      src={item.imageDataUrl}
                      alt="Ödev"
                      className="w-20 h-16 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.timestamp).toLocaleString("tr-TR")}
                      </span>
                      <p className="text-sm text-foreground/80 line-clamp-2 mt-1">
                        {item.solution}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
