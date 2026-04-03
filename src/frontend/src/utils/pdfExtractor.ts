/**
 * PDF Text Extractor
 * 1. Load PDF.js from CDN
 * 2. For each page: extract text layer (getTextContent)
 * 3. If text is sparse (< 50 chars), render page to canvas at 2x and OCR with Tesseract.js
 * 4. Returns combined text from all pages
 */

// PDF.js loader
let _pdfJsReady = false;
let _pdfJsLoading: Promise<any> | null = null;

function loadPdfJs(): Promise<any> {
  const win = window as any;
  if (_pdfJsReady && win.pdfjsLib) return Promise.resolve(win.pdfjsLib);
  if (_pdfJsLoading) return _pdfJsLoading;

  _pdfJsLoading = new Promise<any>((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.crossOrigin = "anonymous";
    script.onload = () => {
      const lib = (window as any).pdfjsLib;
      if (!lib) {
        reject(new Error("PDF.js yüklenemedi"));
        return;
      }
      lib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      _pdfJsReady = true;
      resolve(lib);
    };
    script.onerror = () =>
      reject(
        new Error(
          "PDF.js CDN yüklenemedi. İnternet bağlantınızı kontrol edin.",
        ),
      );
    document.head.appendChild(script);
  });

  return _pdfJsLoading;
}

// Tesseract loader
let _tesseractReady = false;
let _tesseractLoading: Promise<any> | null = null;

function loadTesseract(): Promise<any> {
  const win = window as any;
  if (_tesseractReady && win.Tesseract) return Promise.resolve(win.Tesseract);
  if (_tesseractLoading) return _tesseractLoading;

  _tesseractLoading = new Promise<any>((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/tesseract.js@4/dist/tesseract.min.js";
    script.crossOrigin = "anonymous";
    script.onload = () => {
      const T = (window as any).Tesseract;
      if (!T) {
        reject(new Error("Tesseract.js yüklenemedi"));
        return;
      }
      _tesseractReady = true;
      resolve(T);
    };
    script.onerror = () => reject(new Error("Tesseract.js CDN yüklenemedi."));
    document.head.appendChild(script);
  });

  return _tesseractLoading;
}

// Render a PDF page to a Blob image at given scale
async function renderPageToBlob(page: any, scale = 2.0): Promise<Blob> {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext("2d")!;
  await page.render({ canvasContext: ctx, viewport }).promise;
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error("Canvas toBlob başarısız"));
    }, "image/png");
  });
}

// OCR a single page blob using Tesseract
async function ocrBlob(
  blob: Blob,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const Tesseract = await loadTesseract();
  const result = await Tesseract.recognize(
    blob,
    "tur+eng+ara+fra+deu+spa+rus+chi_sim+jpn+kor",
    {
      logger: (m: any) => {
        if (m.status === "recognizing text" && onProgress) {
          onProgress(Math.round((m.progress ?? 0) * 100));
        }
      },
    },
  );
  return (result.data.text as string).trim();
}

export interface PdfExtractionProgress {
  phase: "loading" | "extracting" | "ocr" | "done";
  current: number;
  total: number;
  pct: number;
}

export async function extractTextFromPdf(
  file: File,
  onProgress?: (p: PdfExtractionProgress) => void,
): Promise<string> {
  onProgress?.({ phase: "loading", current: 0, total: 0, pct: 5 });
  const pdfjs = await loadPdfJs();

  const arrayBuffer = await file.arrayBuffer();
  let pdf: any;
  try {
    pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`PDF açılamadı: ${msg}`);
  }

  const numPages: number = pdf.numPages;
  const pages: string[] = [];
  let needsOcr = false;

  // First pass: extract text layers
  for (let i = 1; i <= numPages; i++) {
    onProgress?.({
      phase: "extracting",
      current: i,
      total: numPages,
      pct: Math.round(5 + (i / numPages) * 40),
    });

    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = (content.items as any[])
      .map((item: any) => (typeof item.str === "string" ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    pages.push(text);
    if (text.length < 50) needsOcr = true;
  }

  // Second pass: OCR for sparse pages
  if (needsOcr) {
    for (let i = 1; i <= numPages; i++) {
      if ((pages[i - 1]?.length ?? 0) >= 50) continue;

      onProgress?.({
        phase: "ocr",
        current: i,
        total: numPages,
        pct: Math.round(45 + ((i - 1) / numPages) * 50),
      });

      try {
        const page = await pdf.getPage(i);
        const blob = await renderPageToBlob(page, 2.0);
        const ocrText = await ocrBlob(blob, (ocrPct) => {
          onProgress?.({
            phase: "ocr",
            current: i,
            total: numPages,
            pct: Math.round(45 + ((i - 1 + ocrPct / 100) / numPages) * 50),
          });
        });
        pages[i - 1] = ocrText;
      } catch {
        // Keep whatever we have
      }
    }
  }

  onProgress?.({ phase: "done", current: numPages, total: numPages, pct: 100 });

  const combined = pages
    .map((p, idx) =>
      p.trim()
        ? numPages > 1
          ? `--- Sayfa ${idx + 1} ---\n${p.trim()}`
          : p.trim()
        : "",
    )
    .filter(Boolean)
    .join("\n\n");

  return combined;
}
