let ocrLoaded = false;
let ocrLoading = false;

async function loadTesseract(): Promise<any> {
  if (ocrLoaded) return (window as any).Tesseract;
  if (ocrLoading) {
    await new Promise<void>((resolve) => {
      const check = setInterval(() => {
        if (ocrLoaded) {
          clearInterval(check);
          resolve();
        }
      }, 100);
    });
    return (window as any).Tesseract;
  }
  ocrLoading = true;
  return new Promise<any>((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/tesseract.js@4/dist/tesseract.min.js";
    script.onload = () => {
      ocrLoaded = true;
      ocrLoading = false;
      resolve((window as any).Tesseract);
    };
    script.onerror = () => {
      ocrLoading = false;
      reject(new Error("Tesseract.js yüklenemedi"));
    };
    document.head.appendChild(script);
  });
}

export async function extractTextFromImage(
  file: File,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const Tesseract = await loadTesseract();
  const result = await Tesseract.recognize(
    file,
    "tur+eng+ara+fra+deu+spa+rus+kor+jpn+chi_sim",
    {
      logger: (m: any) => {
        if (m.status === "recognizing text" && onProgress) {
          onProgress(Math.round(m.progress * 100));
        }
      },
    },
  );
  return (result.data.text as string).trim();
}
