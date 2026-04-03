import {
  FileText,
  Globe,
  ImageIcon,
  Languages,
  Mic,
  ScanText,
  Type,
  Volume2,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";

const LANGUAGES_GRID = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "tr", name: "Turkish", flag: "🇹🇷" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", flag: "🇵🇹" },
  { code: "ru", name: "Russian", flag: "🇷🇺" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "ko", name: "Korean", flag: "🇰🇷" },
  { code: "nl", name: "Dutch", flag: "🇳🇱" },
  { code: "pl", name: "Polish", flag: "🇵🇱" },
  { code: "sv", name: "Swedish", flag: "🇸🇪" },
  { code: "no", name: "Norwegian", flag: "🇳🇴" },
  { code: "da", name: "Danish", flag: "🇩🇰" },
  { code: "fi", name: "Finnish", flag: "🇫🇮" },
  { code: "el", name: "Greek", flag: "🇬🇷" },
  { code: "cs", name: "Czech", flag: "🇨🇿" },
  { code: "ro", name: "Romanian", flag: "🇷🇴" },
  { code: "hu", name: "Hungarian", flag: "🇭🇺" },
  { code: "bg", name: "Bulgarian", flag: "🇧🇬" },
  { code: "hr", name: "Croatian", flag: "🇭🇷" },
  { code: "sk", name: "Slovak", flag: "🇸🇰" },
  { code: "th", name: "Thai", flag: "🇹🇭" },
  { code: "he", name: "Hebrew", flag: "🇮🇱" },
  { code: "uk", name: "Ukrainian", flag: "🇺🇦" },
  { code: "vi", name: "Vietnamese", flag: "🇻🇳" },
];

const FEATURES = [
  {
    Icon: Type,
    title: "Text Translation",
    desc: "Instant, high-accuracy text translation with auto language detection",
    color: "#22D3EE",
    bg: "rgba(34, 211, 238, 0.10)",
  },
  {
    Icon: FileText,
    title: "PDF Documents",
    desc: "Upload and translate entire PDF documents preserving meaning",
    color: "#3B82F6",
    bg: "rgba(59, 130, 246, 0.10)",
  },
  {
    Icon: ScanText,
    title: "Image OCR",
    desc: "Extract and translate text from any photo using OCR technology",
    color: "#A855F7",
    bg: "rgba(168, 85, 247, 0.10)",
  },
  {
    Icon: Mic,
    title: "Voice Translation",
    desc: "Speak naturally and get real-time spoken translation instantly",
    color: "#F472B6",
    bg: "rgba(244, 114, 182, 0.10)",
  },
];

const STATS = [
  { label: "Languages", value: "29+", color: "#22D3EE" },
  { label: "Accuracy", value: "99%", color: "#3B82F6" },
  { label: "Modes", value: "4", color: "#A855F7" },
  { label: "Free", value: "100%", color: "#F472B6" },
];

interface LandingPageProps {
  onLaunch: () => void;
}

export default function LandingPage({ onLaunch }: LandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* ---- HERO ---- */}
      <section className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 pt-12 pb-16 md:pt-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left: Headline + CTAs */}
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
                style={{
                  background: "rgba(34, 211, 238, 0.10)",
                  border: "1px solid rgba(34, 211, 238, 0.22)",
                  color: "#22D3EE",
                }}
              >
                <Zap className="w-3.5 h-3.5" />
                AI-Powered Translation
              </div>

              <h1
                className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight"
                style={{ color: "#F1F5F9" }}
              >
                Translate <span className="text-gradient">Anything</span>
                {"\n"}Instantly
              </h1>

              <p
                className="text-lg leading-relaxed"
                style={{ color: "#94A3B8" }}
              >
                Professional-grade AI translation for text, PDFs, images, and
                voice — across 29+ languages with pinpoint accuracy.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-wrap gap-3"
            >
              <button
                type="button"
                data-ocid="landing.launch.primary_button"
                onClick={onLaunch}
                className="btn-gradient px-8 py-3.5 text-sm font-semibold rounded-full flex items-center gap-2"
              >
                <Globe className="w-4 h-4" />
                Launch App
              </button>
              <button
                type="button"
                data-ocid="landing.try_voice.secondary_button"
                onClick={onLaunch}
                className="flex items-center gap-2 px-8 py-3.5 text-sm font-semibold rounded-full transition-all"
                style={{
                  background: "rgba(255, 255, 255, 0.07)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  color: "#CBD5E1",
                }}
              >
                <Mic className="w-4 h-4" />
                Try Voice
              </button>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="grid grid-cols-4 gap-4"
            >
              {STATS.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p
                    className="text-2xl font-bold"
                    style={{ color: stat.color }}
                  >
                    {stat.value}
                  </p>
                  <p className="text-xs" style={{ color: "#64748B" }}>
                    {stat.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Glass Feature Preview */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative"
          >
            {/* Glow orbs behind the card */}
            <div
              className="absolute -inset-4 rounded-3xl blur-3xl opacity-30"
              style={{
                background:
                  "radial-gradient(ellipse at 30% 30%, rgba(34,211,238,0.35) 0%, transparent 60%), radial-gradient(ellipse at 70% 70%, rgba(168,85,247,0.30) 0%, transparent 60%)",
              }}
            />

            <div
              className="relative glass-card rounded-3xl p-6 space-y-4"
              style={{
                border: "1px solid rgba(255,255,255,0.12)",
                boxShadow: "0 24px 80px rgba(0,0,0,0.40)",
              }}
            >
              {/* Header mock */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{
                      background:
                        "linear-gradient(135deg, #22D3EE 0%, #A855F7 100%)",
                    }}
                  >
                    <Globe className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span
                    className="text-sm font-semibold"
                    style={{ color: "#F1F5F9" }}
                  >
                    TranslateAI
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                </div>
              </div>

              {/* Feature cards grid */}
              <div className="grid grid-cols-2 gap-3">
                {FEATURES.map((feat, i) => (
                  <motion.div
                    key={feat.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.08 }}
                    className="rounded-2xl p-4 cursor-pointer"
                    style={{
                      background: feat.bg,
                      border: `1px solid ${feat.color}22`,
                    }}
                  >
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center mb-2"
                      style={{ background: `${feat.color}22` }}
                    >
                      <feat.Icon
                        className="w-4 h-4"
                        style={{ color: feat.color }}
                      />
                    </div>
                    <p
                      className="text-xs font-semibold leading-tight"
                      style={{ color: "#E2E8F0" }}
                    >
                      {feat.title}
                    </p>
                    <p
                      className="text-[10px] mt-0.5 leading-tight"
                      style={{ color: "#64748B" }}
                    >
                      {feat.desc.split(" ").slice(0, 5).join(" ")}...
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Live translation preview */}
              <div
                className="rounded-2xl p-4 space-y-2"
                style={{
                  background: "rgba(8, 12, 32, 0.65)",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                <div
                  className="flex items-center gap-2 text-xs"
                  style={{ color: "#64748B" }}
                >
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  Live Preview
                </div>
                <p className="text-sm" style={{ color: "#94A3B8" }}>
                  &ldquo;Merhaba, nasılsın?&rdquo;
                </p>
                <div className="flex items-center gap-1.5">
                  <div
                    className="w-4 h-0.5 rounded-full"
                    style={{
                      background: "linear-gradient(90deg, #22D3EE, #A855F7)",
                    }}
                  />
                  <p
                    className="text-sm font-medium"
                    style={{ color: "#F1F5F9" }}
                  >
                    &ldquo;Hello, how are you?&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---- LANGUAGES GRID ---- */}
      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-center mb-8"
        >
          <h2 className="text-2xl font-bold" style={{ color: "#F1F5F9" }}>
            <span className="text-gradient">29 Languages</span> Supported
          </h2>
          <p className="text-sm mt-2" style={{ color: "#64748B" }}>
            Auto-detect or manually select source language
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.7 }}
          className="flex flex-wrap gap-2 justify-center"
        >
          {LANGUAGES_GRID.map((lang) => (
            <div key={lang.code} className="lang-tile">
              <span className="text-base">{lang.flag}</span>
              <span>{lang.name}</span>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ---- FEATURES ROW ---- */}
      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 pb-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              Icon: Zap,
              title: "AI Powered",
              desc: "Neural translation engine delivering natural, context-aware results",
              color: "#22D3EE",
            },
            {
              Icon: Languages,
              title: "29 Languages",
              desc: "Full coverage from English to Arabic, Thai, Hebrew and beyond",
              color: "#3B82F6",
            },
            {
              Icon: Volume2,
              title: "Voice Input",
              desc: "Speak and get real-time transcription and spoken translation",
              color: "#A855F7",
            },
            {
              Icon: ImageIcon,
              title: "OCR Support",
              desc: "Extract text from photos and images using advanced OCR",
              color: "#F472B6",
            },
          ].map((feat, i) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.1, duration: 0.5 }}
              className="feature-card"
            >
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center mb-3"
                style={{ background: `${feat.color}18` }}
              >
                <feat.Icon className="w-5 h-5" style={{ color: feat.color }} />
              </div>
              <h3
                className="font-semibold text-sm mb-1"
                style={{ color: "#E2E8F0" }}
              >
                {feat.title}
              </h3>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "#64748B" }}
              >
                {feat.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---- CTA BANNER ---- */}
      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="glass-card rounded-3xl p-10 text-center"
          style={{
            border: "1px solid rgba(34, 211, 238, 0.15)",
            boxShadow:
              "0 0 80px rgba(34, 211, 238, 0.06), 0 0 80px rgba(168, 85, 247, 0.06)",
          }}
        >
          <h2
            className="text-3xl md:text-4xl font-bold mb-4"
            style={{ color: "#F1F5F9" }}
          >
            Ready to Translate?
          </h2>
          <p className="text-base mb-8" style={{ color: "#94A3B8" }}>
            No account needed. No limits. Start translating in seconds.
          </p>
          <button
            type="button"
            data-ocid="landing.cta.primary_button"
            onClick={onLaunch}
            className="btn-gradient px-10 py-4 text-base font-semibold rounded-full inline-flex items-center gap-2"
          >
            <Globe className="w-5 h-5" />
            Start Translating — It&apos;s Free
          </button>
        </motion.div>
      </section>

      {/* ---- FOOTER ---- */}
      <footer
        className="w-full py-6 text-center"
        style={{
          borderTop: "1px solid rgba(255,255,255,0.05)",
          color: "#334155",
        }}
      >
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-xs">
          <span>
            © {new Date().getFullYear()} TranslateAI. All rights reserved.
          </span>
          <span className="hidden sm:inline" style={{ color: "#1E293B" }}>
            ·
          </span>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-cyan-400 transition-colors"
          >
            Built with ❤️ using caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
