import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import styles from "./LandingPage.module.css";

const features = [
  {
    title: "AI Belge Analizi",
    description:
      "PDF yüklendiği anda sistem belgeyi analiz eder; ana kavramları, özetleri ve kritik noktaları otomatik çıkarır."
  },
  {
    title: "Otomatik Ders Notu Üretimi",
    description:
      "Tanım, kavram, örnek ve formül parçalarını kategori önceliğiyle seçerek yapılandırılmış ders notu oluşturur."
  },
  {
    title: "Kaynaklı Soru-Cevap",
    description:
      "RAG mimarisiyle sorulara cevap üretir; hangi sayfadan, hangi bölümden ve hangi kategoriden yararlandığını gösterir."
  },
  {
    title: "Sayfa Bazlı Kaynak Gösterimi",
    description:
      "Her yanıt ve arama sonucu için kaynak sayfa numarası, chunk kategorisi ve kalite skoru raporlanır."
  },
  {
    title: "Semantik Akıllı Arama",
    description:
      "Kelime eşleşmesi yerine anlam benzerliğiyle belge içinde veya genel kütüphanede ilgili bölümlere ulaşır."
  }
];

const trustItems = [
  "Kaynaklı ve doğrulanabilir cevaplar",
  "Sayfa numarası ile kanıtlı içerik",
  "Otomatik ders notu üretimi",
  "AI destekli belge analizi"
];

const howSteps = [
  {
    num: "1",
    title: "PDF belgenizi yükleyin",
    desc: "Sistem metni sayfa sayfa çıkarır, anlamlı parçalara ayırır ve ChromaDB'ye vektörize eder."
  },
  {
    num: "2",
    title: "Belge otomatik analiz edilir",
    desc: "Her parça kategorilenir (tanım, kavram, örnek…) ve kalite skorlanır. AI belge özeti anında hazırlanır."
  },
  {
    num: "3",
    title: "Soru sorun veya tek tıkla yapılandırılmış ders notu oluşturun",
    desc: "RAG tabanlı kaynaklı cevaplar alın ya da seçili belge için otomatik ders notu üretin."
  }
];

const morePoints = [
  "ChromaDB ile semantik vektör arama",
  "Gemini 2.5 Flash destekli yapay zekâ cevapları",
  "Sayfa numarası ile doğrulanabilir kaynaklar",
  "Chunk bazlı kategori ve kalite analizi",
  "Özel ve genel erişim kontrollü belge yönetimi"
];

const sampleDocs = [
  {
    category: "Grafik Sistemleri",
    title: "Bilgisayar Grafiklerinin Temelleri",
    desc: "Rasterleştirme, shader pipeline ve gerçek zamanlı render tekniklerine giriş."
  },
  {
    category: "Makine Öğrenmesi",
    title: "Makine Öğrenmesi Yaklaşımları",
    desc: "Gözetimli ve gözetimsiz öğrenme algoritmalarına genel bakış."
  },
  {
    category: "Ağ Sistemleri",
    title: "Bilgisayar Ağları Ders Notları",
    desc: "TCP/IP katman modeli, protokoller ve ağ güvenliğine giriş."
  },
  {
    category: "Veri Yönetimi",
    title: "Veri Tabanı Sistemleri",
    desc: "İlişkisel model, SQL sorgu optimizasyonu ve işlem yönetimi."
  }
];

export default function LandingPage() {
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate("/login");
  };

  return (
    <div className={styles.page}>

      {/* ── Navbar ─────────────────────────────────── */}
      <header className={styles.navbar}>
        <Link to="/" className={styles.brand}>
          <Logo variant="horizontal" height={34} />
        </Link>

        <nav className={styles.navLinks} aria-label="Ana navigasyon">
          <a href="#top" className={styles.navLink}>Ana Sayfa</a>
          <a href="#features" className={styles.navLink}>Sistem Özellikleri</a>
          <a href="#how" className={styles.navLink}>Nasıl Çalışır?</a>
          <a href="#library" className={styles.navLink}>Genel Kütüphane</a>
          <a href="#about" className={styles.navLink}>Hakkında</a>
        </nav>

        <div className={styles.navActions}>
          <Link to="/login" className="btn btn-ghost">Giriş Yap</Link>
          <Link to="/register" className="btn btn-primary">Kayıt Ol</Link>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────── */}
      <section className={styles.hero} id="top">
        <div className={styles.heroInner}>
          <span className={styles.eyebrow}>İSTE · RAG Tabanlı Akademik Belge Analiz Sistemi</span>

          <h1 className={styles.heroTitle}>
            DokuMentor AI
          </h1>

          <p className={styles.heroLead}>
            <span className={styles.heroLeadStrong}>PDF yüklemek artık yeterli değil.</span>
            <br />
            Çünkü bu sistem sadece belgeyi göstermez, belgeyi <strong>ANLAR</strong>.
            <br />
            DokuMentor AI, akademik belgelerinizi analiz eder, anlamlandırır ve
            kaynaklı cevaplar ile ders notlarına dönüştürür.
          </p>

          <form className={styles.searchBar} onSubmit={handleSearch}>
            <svg
              className={styles.searchBarIcon}
              viewBox="0 0 20 20"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="8.5" cy="8.5" r="5.5" />
              <line x1="13" y1="13" x2="18" y2="18" />
            </svg>
            <input
              type="text"
              className={styles.searchBarInput}
              placeholder="Bir belge, konu veya kavram arayın…"
              readOnly
              onClick={() => navigate("/login")}
            />
            <button type="submit" className={styles.searchBarBtn}>Ara</button>
          </form>

          <div className={styles.trustBadges}>
            {trustItems.map((item) => (
              <span key={item} className={styles.trustBadge}>
                <svg
                  width="12" height="12" viewBox="0 0 16 16"
                  fill="none" stroke="currentColor" strokeWidth="2.2"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                >
                  <polyline points="2 8 6 12 14 4" />
                </svg>
                {item}
              </span>
            ))}
          </div>

          <div className={styles.heroLinks}>
            <a href="#library" className={styles.heroLink}>Genel Kütüphaneyi İncele</a>
            <span className={styles.heroLinkDivider} aria-hidden="true">·</span>
            <a href="#features" className={styles.heroLink}>Özellikleri Gör</a>
          </div>
        </div>
      </section>

      {/* ── Özellik kartları ───────────────────────── */}
      <section className={styles.featuresSection} id="features">
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Sistem Özellikleri</h2>
            <p className={styles.sectionDesc}>DokuMentor AI'ın temel bileşenleri</p>
          </div>
          <div className={styles.featureGrid}>
            {features.map((f, i) => (
              <article key={f.title} className={`card ${styles.featureCard}`}>
                <span className={styles.featureIndex}>0{i + 1}</span>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Nasıl Çalışır? ─────────────────────────── */}
      <section className={styles.howSection} id="how">
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Nasıl Çalışır?</h2>
            <p className={styles.sectionDesc}>Belgeden cevaba üç adımda</p>
          </div>
          <div className={styles.howGrid}>
            {howSteps.map((step) => (
              <div key={step.num} className={styles.howStep}>
                <span className={styles.howStepNum}>{step.num}</span>
                <h3 className={styles.howStepTitle}>{step.title}</h3>
                <p className={styles.howStepDesc}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Neden DokuMentor AI? + CTA ─────────────── */}
      <section className={styles.moreSection} id="about">
        <div className={styles.sectionInner}>
          <div className={styles.moreLayout}>
            <div className={styles.moreText}>
              <h2 className={styles.moreTitle}>Neden DokuMentor AI?</h2>
              <p className={styles.moreDesc}>
                Klasik sistemler belgeyi saklar. DokuMentor AI belgeyi anlar ve öğrenme çıktısına dönüştürür.
                RAG mimarisi, semantik vektör arama ve Gemini yapay zekâsı bir arada
                çalışarak akademik içeriği kaynaklı, doğrulanabilir bilgiye dönüştürür.
              </p>
              <ul className={styles.moreList}>
                {morePoints.map((pt) => (
                  <li key={pt} className={styles.moreItem}>
                    <svg
                      className={styles.moreCheck}
                      viewBox="0 0 16 16"
                      width="15"
                      height="15"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="2 8 6 12 14 4" />
                    </svg>
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.ctaCard}>
              <h3 className={styles.ctaTitle}>Sistemi kullanmaya başlayın</h3>
              <p className={styles.ctaDesc}>
                PDF belgelerinizi yükleyin, analiz edin ve kaynaklı cevaplar ile ders notları oluşturun.
              </p>
              <Link to="/login" className={`btn ${styles.ctaBtn}`}>
                Giriş Yap
              </Link>
              <Link to="/register" className={styles.ctaRegisterLink}>
                Hesabınız yok mu? Kayıt olun
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Örnek belgeler ─────────────────────────── */}
      <section className={styles.librarySection} id="library">
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Örnek Akademik Kaynaklar</h2>
            <p className={styles.sectionDesc}>Genel Kütüphane'deki belge türlerine örnekler</p>
          </div>
          <div className={styles.docGrid}>
            {sampleDocs.map((doc) => (
              <article key={doc.title} className={`card ${styles.docCard}`}>
                <span className={styles.docCategory}>{doc.category}</span>
                <h4 className={styles.docTitle}>{doc.title}</h4>
                <p className={styles.docDesc}>{doc.desc}</p>
                <Link to="/login" className={`btn btn-secondary ${styles.docBtn}`}>
                  Sisteme Giriş Yap
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────── */}
      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} İskenderun Teknik Üniversitesi</span>
        <span className="muted">Bitirme Projesi · DokuMentor AI</span>
      </footer>

    </div>
  );
}
