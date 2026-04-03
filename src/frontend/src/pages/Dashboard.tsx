import { Link } from "@tanstack/react-router";
import {
  Brain,
  Camera,
  ChevronRight,
  Globe,
  Mic,
  Sparkles,
} from "lucide-react";
import type { Variants } from "motion/react";
import { motion } from "motion/react";

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 32 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

export default function Dashboard() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      {/* Hero */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="text-center mb-16"
      >
        <motion.div
          variants={itemVariants}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-sm text-primary mb-6"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Yapay Zeka Destekli Öğrenme
        </motion.div>
        <motion.h1
          variants={itemVariants}
          className="font-display text-5xl md:text-7xl font-bold mb-4 leading-tight"
        >
          <span className="text-gradient">Dil Öğren,</span>
          <br />
          <span className="text-foreground">Ödev Çöz.</span>
        </motion.h1>
        <motion.p
          variants={itemVariants}
          className="text-muted-foreground text-lg md:text-xl max-w-xl mx-auto"
        >
          Yapay zeka ile sesli pratik yap, ödevlerinin fotoğrafını çek ve anında
          çözüm al.
        </motion.p>
      </motion.div>

      {/* Feature Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid md:grid-cols-2 gap-6"
      >
        {/* Speech Card */}
        <motion.div variants={itemVariants}>
          <Link to="/speech" data-ocid="dashboard.speech_button">
            <motion.div
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.99 }}
              className="group relative overflow-hidden rounded-2xl glass p-8 cursor-pointer glow-amber transition-all duration-300 hover:border-primary/40"
            >
              {/* Background glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center mb-6 group-hover:bg-primary/25 transition-colors">
                  <Mic className="w-8 h-8 text-primary" />
                </div>
                <h2 className="font-display text-2xl font-bold mb-3">
                  Sesli Pratik
                </h2>
                <p className="text-muted-foreground mb-4">
                  Hedef dilinizde konuşun, yapay zeka telaffuzunuzu ve
                  gramerinizi analiz etsin.
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {["İngilizce", "İspanyolca", "Fransızca", "Almanca"].map(
                    (lang) => (
                      <span
                        key={lang}
                        className="px-2.5 py-1 rounded-full text-xs bg-primary/10 text-primary"
                      >
                        {lang}
                      </span>
                    ),
                  )}
                </div>
                <div className="flex items-center gap-2 text-primary font-medium">
                  <Globe className="w-4 h-4" />
                  Pratik yapmaya başla
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>
          </Link>
        </motion.div>

        {/* Homework Card */}
        <motion.div variants={itemVariants}>
          <Link to="/homework" data-ocid="dashboard.homework_button">
            <motion.div
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.99 }}
              className="group relative overflow-hidden rounded-2xl glass p-8 cursor-pointer glow-coral transition-all duration-300 hover:border-accent/40"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-accent/15 flex items-center justify-center mb-6 group-hover:bg-accent/25 transition-colors">
                  <Camera className="w-8 h-8 text-accent" />
                </div>
                <h2 className="font-display text-2xl font-bold mb-3">
                  Ödev Çöz
                </h2>
                <p className="text-muted-foreground mb-4">
                  Ödevinin fotoğrafını çek, yapay zeka adım adım çözümü
                  açıklasın.
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {["Matematik", "Fizik", "Kimya", "Biyoloji"].map((subj) => (
                    <span
                      key={subj}
                      className="px-2.5 py-1 rounded-full text-xs bg-accent/10 text-accent"
                    >
                      {subj}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-accent font-medium">
                  <Brain className="w-4 h-4" />
                  Ödev çözmeye başla
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>
          </Link>
        </motion.div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.55 }}
        className="mt-16 grid grid-cols-3 gap-4 text-center"
      >
        {[
          { value: "6+", label: "Desteklenen Dil" },
          { value: "Anında", label: "Yapay Zeka Analizi" },
          { value: "7/24", label: "Her Zaman Hazır" },
        ].map(({ value, label }) => (
          <div key={label} className="glass rounded-xl py-5 px-4">
            <div className="font-display text-2xl font-bold text-primary">
              {value}
            </div>
            <div className="text-sm text-muted-foreground mt-1">{label}</div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
