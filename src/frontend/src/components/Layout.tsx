import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { BookOpen, Home, Mic } from "lucide-react";
import { motion } from "motion/react";

export default function Layout() {
  const routerState = useRouterState();
  const path = routerState.location.pathname;

  return (
    <div className="min-h-screen mesh-bg flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <nav className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" data-ocid="nav.home_link">
            <motion.div
              className="flex items-center gap-2"
              whileHover={{ scale: 1.03 }}
            >
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-primary" />
              </div>
              <span className="font-display font-700 text-lg text-gradient">
                LinguaAI
              </span>
            </motion.div>
          </Link>

          <div className="flex items-center gap-1">
            <Link to="/" data-ocid="nav.home_link">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  path === "/"
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Ana Sayfa</span>
              </motion.div>
            </Link>
            <Link to="/speech" data-ocid="nav.speech_link">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  path === "/speech"
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Mic className="w-4 h-4" />
                <span className="hidden sm:inline">Sesli Pratik</span>
              </motion.div>
            </Link>
            <Link to="/homework" data-ocid="nav.homework_link">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  path === "/homework"
                    ? "bg-accent/15 text-accent"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Ödev Çöz</span>
              </motion.div>
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
