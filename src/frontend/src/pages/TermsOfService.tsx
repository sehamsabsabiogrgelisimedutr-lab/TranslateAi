import { ArrowLeft, BookOpen, Globe, Scale, Shield } from "lucide-react";
import { motion } from "motion/react";

interface TermsOfServiceProps {
  onBack: () => void;
}

export default function TermsOfService({ onBack }: TermsOfServiceProps) {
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
              "radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 65%)",
            top: "-150px",
            right: "-100px",
          }}
        />
        <div
          className="absolute rounded-full blur-3xl opacity-15"
          style={{
            width: 400,
            height: 400,
            background:
              "radial-gradient(circle, rgba(34,211,238,0.15) 0%, transparent 65%)",
            bottom: "10%",
            left: "-100px",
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
                  "linear-gradient(135deg, #A855F722 0%, #22D3EE22 100%)",
                border: "1px solid rgba(168,85,247,0.25)",
              }}
            >
              <Scale className="w-6 h-6" style={{ color: "#A855F7" }} />
            </div>
            <div>
              <h1
                className="text-2xl md:text-3xl font-bold"
                style={{ color: "#F1F5F9" }}
              >
                Kullanım Şartları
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
                icon: BookOpen,
                color: "#22D3EE",
                title: "1. Hizmetin Kabul Edilmesi",
                content: `TranslateAI'yi kullanarak bu Kullanım Şartları'nı okuduğunuzu, anladığınızı ve kabul ettiğinizi beyan edersiniz. Bu şartları kabul etmiyorsanız lütfen hizmetimizi kullanmayınız.

TranslateAI, metin, PDF, görsel ve ses çevirisi sunan bir web uygulamasıdır. Hizmet, 13 yaş ve üzeri kullanıcılara yöneliktir.`,
              },
              {
                icon: Scale,
                color: "#A855F7",
                title: "2. Hizmetin Kullanımı",
                content: `TranslateAI hizmetini kullanırken aşağıdaki kurallara uymayı kabul edersiniz:

İzin verilenler:
• Kişisel, ticari olmayan çeviri ihtiyaçları
• Akademik ve eğitim amaçlı kullanım
• Meşru iş iletişimi

Yasak davranışlar:
• Yasadışı içerik çevirisi
• Telif hakkı ihlali içeren materyallerin işlenmesi
• Hizmeti otomatize şekilde kötüye kullanmak
• Sistemi aşırı yükleyecek toplu istek göndermek
• Başkalarının gizlilik haklarını ihlal eden içerik`,
              },
              {
                icon: Shield,
                color: "#3B82F6",
                title: "3. Fikri Mülkiyet ve Telif Hakları",
                content: `© ${new Date().getFullYear()} TranslateAI — Tüm hakları saklıdır.

TranslateAI markası, logosu, tasarımı, kullanıcı arayüzü ve yazılım kodu telif hakkı koruması altındadır. Aşağıdakiler izinsiz yapılamaz:

• Uygulamanın kaynak kodunun kopyalanması, dağıtılması veya değiştirilmesi
• TranslateAI markasının izinsiz ticari kullanımı
• Hizmetin tersine mühendislik (reverse engineering) yöntemiyle çözümlenmesi
• Uygulamanın içeriğinin izinsiz çoğaltılması veya yayınlanması

Kullanıcılar, çeviri çıktılarının telif hakkı durumundan kendileri sorumludur. Kaynak materyalin telif hakkı sahibinin izni olmaksızın çeviri yapılması kullanıcının sorumluluğundadır.`,
              },
              {
                icon: Scale,
                color: "#F472B6",
                title: "4. Çeviri Sorumluluğu",
                content: `TranslateAI, yüksek kaliteli çeviri sunmaya çalışmaktadır. Ancak:

• Otomatik çeviri hataları içerebilir; kritik belgelerde profesyonel çevirmen kullanılmasını tavsiye ederiz.
• Tıbbi, hukuki veya mali kararlar için çeviri çıktılarının tek başına kullanılması önerilmez.
• TranslateAI, yanlış çeviriden kaynaklanan zararlardan sorumlu tutulamaz.
• Kullanıcı, çeviri sonuçlarının doğruluğunu bağımsız olarak doğrulamaktan sorumludur.`,
              },
              {
                icon: Shield,
                color: "#22D3EE",
                title: "5. Hizmetin Sürekliliği",
                content: `TranslateAI hizmetini sürekli ve kesintisiz sunmaya çalışır. Ancak:

• Bakım, güncelleme veya teknik sorunlar nedeniyle geçici kesintiler olabilir.
• Üçüncü taraf API'lerindeki (MyMemory, LibreTranslate vb.) sorunlar çeviri kalitesini etkileyebilir.
• TranslateAI, önceden haber vermeksizin özellik ekleyebilir veya kaldırabilir.
• Hizmet tamamen durdurulması halinde makul sürede bildirim yapılır.`,
              },
              {
                icon: BookOpen,
                color: "#A855F7",
                title: "6. Değişiklikler ve Uyuşmazlık",
                content: `TranslateAI bu Kullanım Şartları'nı zaman zaman güncelleyebilir. Önemli değişiklikler uygulama üzerinden duyurulacaktır. Hizmet kullanılmaya devam edilmesi, değişikliklerin kabul edildiği anlamına gelir.

Bu şartlardan kaynaklanan anlaşmazlıklarda Türkiye Cumhuriyeti hukuku geçerlidir.

Sorularınız için: terms@translateai.app`,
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
