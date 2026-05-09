import { useEffect, useRef, useState } from "react";
import SearchTab from "./SearchTab.jsx";
import ChatTab from "./ChatTab.jsx";
import NotesTab from "./NotesTab.jsx";
import { analyzeDocument } from "../../services/documentsService.js";
import styles from "./WorkPanel.module.css";

const TABS = [
  { id: "search", label: "Akıllı Arama" },
  { id: "chat",   label: "Soru-Cevap"  },
  { id: "notes",  label: "Ders Notu"   },
];

function renderAnalysis(text) {
  if (!text) return null;
  const lines = text.split("\n");
  const result = [];
  let bulletGroup = [];
  let key = 0;

  const flushBullets = () => {
    if (!bulletGroup.length) return;
    result.push(
      <ul key={key++} className={styles.analysisList}>
        {bulletGroup.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
    );
    bulletGroup = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) { flushBullets(); continue; }
    if (trimmed.startsWith("## ")) {
      flushBullets();
      result.push(<h4 key={key++} className={styles.analysisSectionTitle}>{trimmed.slice(3)}</h4>);
    } else if (trimmed.match(/^[-*•]\s+/)) {
      bulletGroup.push(trimmed.replace(/^[-*•]\s+/, ""));
    } else {
      flushBullets();
      result.push(<p key={key++} className={styles.analysisPara}>{trimmed}</p>);
    }
  }
  flushBullets();
  return result;
}

export default function WorkPanel({ document }) {
  const [activeTab, setActiveTab] = useState("search");
  const [analysisData, setAnalysisData] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisOpen, setAnalysisOpen] = useState(true);
  const analysisCache = useRef({});

  useEffect(() => {
    setActiveTab("search");
  }, [document?.id]);

  useEffect(() => {
    if (!document) {
      setAnalysisData(null);
      return;
    }
    const cached = analysisCache.current[document.id];
    if (cached) {
      setAnalysisData(cached);
      setAnalysisOpen(true);
      return;
    }
    setAnalysisLoading(true);
    setAnalysisData(null);
    setAnalysisOpen(true);
    analyzeDocument(document.id)
      .then((data) => {
        const result = { analysis: data.analysis, error: null };
        analysisCache.current[document.id] = result;
        setAnalysisData(result);
      })
      .catch((err) => {
        const result = { analysis: null, error: err.message || "Analiz alınamadı." };
        analysisCache.current[document.id] = result;
        setAnalysisData(result);
      })
      .finally(() => setAnalysisLoading(false));
  }, [document?.id]);

  if (!document) {
    return (
      <section className={`card ${styles.empty}`}>
        <div className={styles.emptyIcon} aria-hidden>
          <svg viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="9" y="7" width="24" height="32" rx="3" />
            <path d="M15 15h12M15 21h12M15 27h8" strokeLinecap="round" />
            <circle cx="36" cy="36" r="6" />
            <path d="M40 40l4 4" strokeLinecap="round" />
          </svg>
        </div>
        <h2 className={styles.emptyTitle}>Belge seçilmedi</h2>
        <p className={styles.emptyText}>
          Başlamak için soldan bir belge seçin veya yeni bir belge yükleyin.
        </p>
      </section>
    );
  }

  return (
    <section className={`card ${styles.panel}`}>
      <header className={styles.header}>
        <div className={styles.titleWrap}>
          <span className={styles.eyebrow}>Seçili Belge</span>
          <h2 className={styles.title} title={document.filename}>
            {document.title || document.filename}
          </h2>
          <div className={styles.metaRow}>
            <span className={`badge ${document.visibility === "public" ? "badge-public" : "badge-private"}`}>
              {document.visibility === "public" ? "Herkese Açık" : "Özel"}
            </span>
            <span className={styles.visibilityLabel}>
              Görünürlük:{" "}
              {document.visibility === "public" ? "Genel Kütüphane" : "Özel Belge"}
            </span>
          </div>
          <p className={styles.headerDesc}>
            Bu belge üzerinde akıllı arama yapabilir veya yapay zekâya soru sorabilirsiniz.
          </p>
        </div>
      </header>

      <div className={styles.analysisPanel}>
        <button
          className={styles.analysisPanelToggle}
          onClick={() => setAnalysisOpen((o) => !o)}
          aria-expanded={analysisOpen}
        >
          <span className={styles.analysisPanelLabel}>
            <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm1 11H9v-2h2v2zm0-4H9V7h2v2z"/>
            </svg>
            AI Belge Analizi
          </span>
          <svg
            className={`${styles.analysisPanelChevron} ${analysisOpen ? styles.chevronOpen : ""}`}
            width="14" height="14" viewBox="0 0 20 20" fill="currentColor" aria-hidden
          >
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"/>
          </svg>
        </button>

        {analysisOpen && (
          <div className={styles.analysisPanelBody}>
            {analysisLoading && (
              <div className={styles.analysisLoading}>
                <span className={styles.analysisDots} aria-hidden>···</span>
                Analiz hazırlanıyor…
              </div>
            )}
            {!analysisLoading && analysisData?.error && (
              <p className={styles.analysisError}>{analysisData.error}</p>
            )}
            {!analysisLoading && analysisData?.analysis && (
              <div className={styles.analysisContent}>
                {renderAnalysis(analysisData.analysis)}
              </div>
            )}
          </div>
        )}
      </div>

      <div className={styles.tabs} role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={styles.tabPanel}>
        {activeTab === "search" && <SearchTab document={document} />}
        {activeTab === "chat"   && <ChatTab   document={document} />}
        {activeTab === "notes"  && <NotesTab  document={document} />}
      </div>
    </section>
  );
}
