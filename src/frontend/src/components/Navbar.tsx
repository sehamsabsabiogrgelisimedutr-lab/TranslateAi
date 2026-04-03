import { Globe, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface NavbarProps {
  onLaunch: () => void;
  onPrivacy?: () => void;
  onTerms?: () => void;
  showLaunchButton?: boolean;
}

export default function Navbar({
  onLaunch,
  onPrivacy,
  onTerms,
  showLaunchButton = true,
}: NavbarProps) {
  return (
    <header className="glass-header sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2.5"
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
            className="font-bold text-lg tracking-tight"
            style={{ color: "#F1F5F9" }}
          >
            TranslateAI
          </span>
        </motion.div>

        {/* Center nav links (desktop) */}
        <nav className="hidden md:flex items-center gap-6">
          {onPrivacy && (
            <button
              type="button"
              onClick={onPrivacy}
              className="text-sm font-medium transition-colors hover:text-cyan-400"
              style={{ color: "#64748B" }}
            >
              Gizlilik
            </button>
          )}
          {onTerms && (
            <button
              type="button"
              onClick={onTerms}
              className="text-sm font-medium transition-colors hover:text-cyan-400"
              style={{ color: "#64748B" }}
            >
              Kullanım Şartları
            </button>
          )}
        </nav>

        {/* Right CTA */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-3"
        >
          {showLaunchButton && (
            <button
              type="button"
              data-ocid="navbar.launch.button"
              onClick={onLaunch}
              className="btn-gradient px-5 py-2 text-sm font-semibold rounded-full flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Launch App
            </button>
          )}
        </motion.div>
      </div>
    </header>
  );
}
