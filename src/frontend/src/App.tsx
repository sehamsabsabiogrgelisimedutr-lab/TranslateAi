import { Toaster } from "@/components/ui/sonner";
import { FileText, Globe, ImageIcon, Mic, Type } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import Navbar from "./components/Navbar";
import ImageTranslation from "./pages/ImageTranslation";
import LandingPage from "./pages/LandingPage";
import PDFTranslation from "./pages/PDFTranslation";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import TextTranslation from "./pages/TextTranslation";
import VoiceTranslation from "./pages/VoiceTranslation";

type TabId = "text" | "pdf" | "image" | "voice";
type AppView = "landing" | "app" | "privacy" | "terms";

const TABS: {
  id: TabId;
  label: string;
  labelTR: string;
  Icon: React.ElementType;
  color: string;
  desc: string;
}[] = [
  {
    id: "voice",
    label: "Voice",
    labelTR: "🎙️ Ses",
    Icon: Mic,
    color: "#F472B6",
    desc: "Konuşarak çevir",
  },
  {
    id: "text",
    label: "Text",
    labelTR: "Metin",
    Icon: Type,
    color: "#22D3EE",
    desc: "Metin yazarak çevir",
  },
  {
    id: "image",
    label: "Image",
    labelTR: "Görsel",
    Icon: ImageIcon,
    color: "#A855F7",
    desc: "Fotoğraf çek / yükle",
  },
  {
    id: "pdf",
    label: "PDF",
    labelTR: "PDF",
    Icon: FileText,
    color: "#3B82F6",
    desc: "PDF dosyası yükle",
  },
];

export default function App() {
  const [view, setView] = useState<AppView>("landing");
  const [activeTab, setActiveTab] = useState<TabId>("voice");

  const handleLaunch = () => setView("app");
  const handleBackToLanding = () => setView("landing");

  // Legal pages
  if (view === "privacy") {
    return <PrivacyPolicy onBack={() => setView("landing")} />;
  }

  if (view === "terms") {
    return <TermsOfService onBack={() => setView("landing")} />;
  }

  // Footer links shared
  const LegalFooter = () => (
    <footer
      className="hidden md:block w-full py-6 text-center"
      style={{ color: "#334155" }}
    >
      <p className="text-xs">
        © {new Date().getFullYear()} TranslateAI — Tüm hakları saklıdır.{" "}
        <button
          type="button"
          onClick={() => setView("privacy")}
          className="underline hover:text-slate-400 transition-colors"
        >
          Gizlilik Politikası
        </button>
        {" · "}
        <button
          type="button"
          onClick={() => setView("terms")}
          className="underline hover:text-slate-400 transition-colors"
        >
          Kullanım Şartları
        </button>
        {" · Built with "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:opacity-80 transition-opacity"
        >
          caffeine.ai
        </a>
      </p>
    </footer>
  );

  if (view === "landing") {
    return (
      <div className="hero-bg min-h-screen flex flex-col">
        {/* Background decoration */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute rounded-full blur-3xl opacity-25"
            style={{
              width: 700,
              height: 700,
              background:
                "radial-gradient(circle, rgba(34,211,238,0.18) 0%, transparent 65%)",
              top: "-200px",
              left: "-150px",
            }}
          />
          <div
            className="absolute rounded-full blur-3xl opacity-20"
            style={{
              width: 600,
              height: 600,
              background:
                "radial-gradient(circle, rgba(168,85,247,0.18) 0%, transparent 65%)",
              top: "10%",
              right: "-150px",
            }}
          />
          <div
            className="absolute rounded-full blur-3xl opacity-15"
            style={{
              width: 500,
              height: 500,
              background:
                "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 65%)",
              bottom: "10%",
              left: "30%",
            }}
          />
        </div>

        <Navbar
          onLaunch={handleLaunch}
          onPrivacy={() => setView("privacy")}
          onTerms={() => setView("terms")}
        />

        <main>
          <AnimatePresence mode="wait">
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <LandingPage onLaunch={handleLaunch} />
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Landing footer with legal links */}
        <footer
          className="w-full py-8 text-center"
          style={{ color: "#334155" }}
        >
          <p className="text-xs">
            © {new Date().getFullYear()} TranslateAI — Tüm hakları saklıdır.{" "}
            <button
              type="button"
              onClick={() => setView("privacy")}
              className="underline hover:text-slate-400 transition-colors"
            >
              Gizlilik Politikası
            </button>
            {" · "}
            <button
              type="button"
              onClick={() => setView("terms")}
              className="underline hover:text-slate-400 transition-colors"
            >
              Kullanım Şartları
            </button>
          </p>
        </footer>

        <Toaster
          theme="dark"
          toastOptions={{
            style: {
              background: "rgba(12, 18, 48, 0.96)",
              border: "1px solid rgba(255,255,255,0.10)",
              color: "#F1F5F9",
            },
          }}
        />
      </div>
    );
  }

  // Translation App view
  return (
    <div className="hero-bg min-h-screen flex flex-col">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute rounded-full blur-3xl opacity-20"
          style={{
            width: 600,
            height: 600,
            background:
              "radial-gradient(circle, rgba(34,211,238,0.15) 0%, transparent 65%)",
            top: "-200px",
            left: "-100px",
          }}
        />
        <div
          className="absolute rounded-full blur-3xl opacity-15"
          style={{
            width: 500,
            height: 500,
            background:
              "radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 65%)",
            top: "10%",
            right: "-150px",
          }}
        />
      </div>

      {/* Header — desktop */}
      <header className="glass-header sticky top-0 z-50 hidden md:flex">
        <div className="max-w-6xl mx-auto w-full px-6 h-16 flex items-center gap-6">
          {/* Brand (clickable → back to landing) */}
          <button
            type="button"
            onClick={handleBackToLanding}
            className="flex items-center gap-2.5 shrink-0 hover:opacity-80 transition-opacity"
          >
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #22D3EE 0%, #A855F7 100%)",
                boxShadow: "0 0 16px rgba(34, 211, 238, 0.30)",
              }}
            >
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span
              className="font-bold text-base tracking-tight"
              style={{ color: "#F1F5F9" }}
            >
              TranslateAI
            </span>
          </button>

          {/* Right spacer */}
          <div className="flex-1" />

          <span className="text-xs" style={{ color: "#334155" }}>
            Çeviri modunu aşağıdan seçin
          </span>
        </div>
      </header>

      {/* Header — mobile */}
      <header className="glass-header sticky top-0 z-50 md:hidden">
        <div className="px-4 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={handleBackToLanding}
            className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
          >
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: "linear-gradient(135deg, #22D3EE 0%, #A855F7 100%)",
              }}
            >
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span
              className="font-bold text-base tracking-tight"
              style={{ color: "#F1F5F9" }}
            >
              TranslateAI
            </span>
          </button>
        </div>
      </header>

      {/* Mode Selector — big prominent cards */}
      <section className="w-full max-w-5xl mx-auto px-4 md:px-6 pt-6 pb-4">
        <p
          className="text-xs font-semibold uppercase tracking-widest mb-4 text-center"
          style={{ color: "#4A5578" }}
        >
          Çeviri Modu Seçin
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {TABS.map(({ id, labelTR, Icon, color, desc }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                data-ocid={`nav.${id}.tab`}
                onClick={() => setActiveTab(id)}
                className="relative rounded-2xl p-4 flex flex-col items-center gap-3 transition-all duration-200 group min-h-[7rem]"
                style={{
                  background: isActive
                    ? `linear-gradient(135deg, ${color}22 0%, ${color}11 100%)`
                    : "rgba(18,24,52,0.55)",
                  border: isActive
                    ? `2px solid ${color}60`
                    : "2px solid rgba(255,255,255,0.07)",
                  boxShadow: isActive ? `0 0 24px ${color}22` : "none",
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="tab-glow"
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    style={{ background: `${color}08` }}
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{
                    background: isActive
                      ? `${color}22`
                      : "rgba(255,255,255,0.06)",
                    boxShadow: isActive ? `0 0 16px ${color}33` : "none",
                  }}
                >
                  <Icon
                    className="w-6 h-6"
                    style={{ color: isActive ? color : "#475569" }}
                  />
                </div>
                <div className="text-center">
                  <p
                    className="font-bold text-sm"
                    style={{ color: isActive ? "#F1F5F9" : "#94A3B8" }}
                  >
                    {labelTR}
                  </p>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: isActive ? `${color}CC` : "#374151" }}
                  >
                    {desc}
                  </p>
                </div>
                {isActive && (
                  <span
                    className="absolute bottom-2 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full"
                    style={{ background: color }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-4 pb-28 md:pb-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            {activeTab === "text" && <TextTranslation />}
            {activeTab === "pdf" && <PDFTranslation />}
            {activeTab === "image" && <ImageTranslation />}
            {activeTab === "voice" && <VoiceTranslation />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile bottom nav */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-50 flex items-stretch"
        style={{
          background: "rgba(8,12,35,0.97)",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(20px)",
          height: "72px",
        }}
      >
        {TABS.map(({ id, labelTR, Icon, color }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              data-ocid={`mobile.${id}.tab`}
              onClick={() => setActiveTab(id)}
              className="flex-1 flex flex-col items-center justify-center gap-1 transition-all duration-200"
              style={{ color: isActive ? color : "#334155" }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: isActive ? `${color}18` : "transparent",
                }}
              >
                <Icon className="w-6 h-6" />
              </div>
              <span
                className="text-xs font-semibold"
                style={{ color: isActive ? color : "#475569" }}
              >
                {labelTR}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <LegalFooter />

      <Toaster
        theme="dark"
        toastOptions={{
          style: {
            background: "rgba(12, 18, 48, 0.96)",
            border: "1px solid rgba(255,255,255,0.10)",
            color: "#F1F5F9",
          },
        }}
      />
    </div>
  );
}
