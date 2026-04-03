import { ArrowLeft, Globe, Lock, Mail, Shield } from "lucide-react";
import { motion } from "motion/react";

interface PrivacyPolicyProps {
  onBack: () => void;
}

export default function PrivacyPolicy({ onBack }: PrivacyPolicyProps) {
  return (
    <div className="hero-bg min-h-screen flex flex-col">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute rounded-full blur-3xl opacity-20"
          style={{
            width: 500,
            height: 500,
            background:
              "radial-gradient(circle, rgba(34,211,238,0.15) 0%, transparent 65%)",
            top: "-150px",
            left: "-100px",
          }}
        />
        <div
          className="absolute rounded-full blur-3xl opacity-15"
          style={{
            width: 400,
            height: 400,
            background:
              "radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 65%)",
            bottom: "10%",
            right: "-100px",
          }}
        />
      </div>

      {/* Header */}
      <header className="glass-header sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 md:px-8 h-16 flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 text-sm font-medium transition-colors hover:text-cyan-400"
            style={{ color: "#64748B" }}
          >
            <ArrowLeft className="w-4 h-4" />
            Geri Dön
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #22D3EE 0%, #A855F7 100%)",
              }}
            >
              <Globe className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-base" style={{ color: "#F1F5F9" }}>
              TranslateAI
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-8 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Title */}
          <div className="flex items-center gap-4 mb-8">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg, #22D3EE22 0%, #A855F722 100%)",
                border: "1px solid rgba(34,211,238,0.25)",
              }}
            >
              <Lock className="w-6 h-6" style={{ color: "#22D3EE" }} />
            </div>
            <div>
              <h1
                className="text-2xl md:text-3xl font-bold"
                style={{ color: "#F1F5F9" }}
              >
                Gizlilik Politikası
              </h1>
              <p className="text-sm mt-1" style={{ color: "#4A5578" }}>
                Son güncelleme:{" "}
                {new Date().toLocaleDateString("tr-TR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Sections */}
          <div className="space-y-6">
            {[
              {
                icon: Shield,
                color: "#22D3EE",
                title: "1. Toplanan Bilgiler",
                content: `TranslateAI olarak, hizmetlerimizi sunmak amacıyla yalnızca gerekli minimum bilgileri toplarız. Çeviri sırasında girilen metinler geçici olarak işlenir ve sunucularımızda kalıcı olarak saklanmaz. Tarayıcı tabanlı önbellek (sessionStorage) yalnızca oturum süresince tutulur ve tarayıcı kapatıldığında otomatik silinir.

Topladığımız bilgiler:
• Çeviri istekleri için girilen metinler (geçici, işlem sonrası silinir)
• Tarayıcı tipi ve dil tercihleri (anonim, istatistik amaçlı)
• Uygulama kullanım verileri (anonim analytics)`,
              },
              {
                icon: Lock,
                color: "#A855F7",
                title: "2. Bilgilerin Kullanımı",
                content: `Topladığımız bilgiler yalnızca şu amaçlarla kullanılır:
• Çeviri hizmetini sunmak ve geliştirmek
• Uygulama performansını izlemek
• Hizmet kalitesini artırmak

Bilgileriniz hiçbir koşulda üçüncü taraflarla paylaşılmaz, satılmaz veya kiralanmaz. Ses ve görüntü verileri (PDF, fotoğraf, ses kaydı) yalnızca çeviri işlemi için anlık olarak kullanılır ve saklanmaz.`,
              },
              {
                icon: Shield,
                color: "#3B82F6",
                title: "3. Veri Güvenliği",
                content: `Tüm iletişimler HTTPS protokolü ile şifrelenir. Ses kayıtları ve görsel veriler sunucularımızda depolanmaz; yalnızca gerçek zamanlı işlem için aktarılır. Tarayıcı tabanlı verilerin güvenliği kullanıcının cihazına bağlıdır.

Güvenlik önlemlerimiz:
• SSL/TLS şifreleme
• Uçtan uca veri iletimi
• Sunucu tarafında kalıcı depolama yok
• Düzenli güvenlik güncellemeleri`,
              },
              {
                icon: Lock,
                color: "#F472B6",
                title: "4. Çerezler (Cookies)",
                content: `TranslateAI minimal çerez kullanır. Temel işlevsellik için gerekli teknik çerezler kullanılabilir. Üçüncü taraf reklam veya izleme çerezleri kullanılmaz.

Kullanılan çerez türleri:
• Oturum çerezleri: Tarayıcı kapatıldığında silinir
• Tercih çerezleri: Dil ve tema ayarlarını hatırlar

Tarayıcı ayarlarından çerezleri devre dışı bırakabilirsiniz, ancak bu bazı özelliklerin çalışmamasına yol açabilir.`,
              },
              {
                icon: Shield,
                color: "#22D3EE",
                title: "5. Üçüncü Taraf Hizmetler",
                content: `Çeviri kalitesini artırmak için aşağıdaki üçüncü taraf API hizmetlerinden yararlanılmaktadır:
• MyMemory Translation API
• LibreTranslate API
• Tarayıcı tabanlı Web Speech API (ses tanıma)
• Tarayıcı tabanlı Speech Synthesis API (sesli okuma)
• Tesseract.js (OCR - görüntüden metin çıkarma, yerel işlem)
• PDF.js (PDF metin çıkarma, yerel işlem)

Bu hizmetler kendi gizlilik politikalarına tabidir. Gönderilen metinler yalnızca çeviri amacıyla kullanılır.`,
              },
              {
                icon: Mail,
                color: "#A855F7",
                title: "6. İletişim",
                content: `Gizlilik politikamız hakkında sorularınız için bizimle iletişime geçebilirsiniz.

TranslateAI
E-posta: privacy@translateai.app
Website: translateai.app

Bu politika, hizmetlerde yapılan değişikliklere bağlı olarak güncellenebilir. Önemli değişikliklerde kullanıcılar bilgilendirilecektir.`,
              },
            ].map(({ icon: Icon, color, title, content }) => (
              <div
                key={title}
                className="rounded-2xl p-6"
                style={{
                  background: "rgba(18,24,52,0.6)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  backdropFilter: "blur(16px)",
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: `${color}20`,
                      border: `1px solid ${color}40`,
                    }}
                  >
                    <Icon className="w-4 h-4" style={{ color }} />
                  </div>
                  <h2
                    className="text-base font-bold"
                    style={{ color: "#E2E8F0" }}
                  >
                    {title}
                  </h2>
                </div>
                <p
                  className="text-sm leading-relaxed whitespace-pre-line"
                  style={{ color: "#94A3B8" }}
                >
                  {content}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 text-center" style={{ color: "#334155" }}>
        <p className="text-xs">
          © {new Date().getFullYear()} TranslateAI — Tüm hakları saklıdır.
        </p>
      </footer>
    </div>
  );
}
