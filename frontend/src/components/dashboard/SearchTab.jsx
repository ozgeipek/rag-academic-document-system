import { useEffect, useState } from "react";
import { searchDocuments } from "../../services/documentsService.js";
import styles from "./SearchTab.module.css";

function highlightText(text, query) {
  if (!query || !text) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase()
      ? <mark key={i} className={styles.highlight}>{part}</mark>
      : part
  );
}

export default function SearchTab({ document }) {
  const [scope, setScope] = useState("document");
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setScope("document");
    setQuery("");
    setSubmittedQuery("");
    setResults(null);
    setError(null);
  }, [document?.id]);

  const handleScopeChange = (newScope) => {
    if (newScope === scope) return;
    setScope(newScope);
    setResults(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await searchDocuments({
        query: query.trim(),
        filename: scope === "document" ? document.filename : undefined,
        scope,
      });
      setSubmittedQuery(query.trim());
      setResults(data);
    } catch (err) {
      setError(err.message || "Arama başarısız oldu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.scopeToggle}>
        <button
          type="button"
          className={`${styles.scopeBtn} ${scope === "document" ? styles.scopeBtnActive : ""}`}
          onClick={() => handleScopeChange("document")}
        >
          Bu belgede ara
        </button>
        <button
          type="button"
          className={`${styles.scopeBtn} ${scope === "library" ? styles.scopeBtnActive : ""}`}
          onClick={() => handleScopeChange("library")}
        >
          Genel Kütüphane'de ara
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <input
          className="input"
          type="text"
          placeholder={
            scope === "library"
              ? "Genel kütüphanede arayın…"
              : `"${document.filename}" içinde arayın…`
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={loading || !query.trim()}>
          {loading ? "Aranıyor…" : "Ara"}
        </button>
      </form>

      <p className={styles.description}>
        {scope === "library"
          ? "Admin tarafından paylaşılan tüm genel kütüphane belgelerinde arama yapılır."
          : "Seçili belge içindeki en ilgili kaynak bölümlerine ulaşabilirsiniz."}
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      {!results && !loading && !error && (
        <div className={styles.hint}>
          Bir anahtar kelime veya ifade girin. Sistem anlamca en alakalı bölümleri getirir.
        </div>
      )}

      {results && (
        <div className={styles.resultsHeader}>
          <span className={styles.resultsCount}>
            {results.results?.length || 0} sonuç bulundu
          </span>
        </div>
      )}

      <ul className={styles.results}>
        {results?.results?.map((r, idx) => (
          <li key={idx} className={styles.resultItem}>
            <div className={styles.resultHeading}>Sonuç #{idx + 1}</div>

            <div className={styles.metaList}>
              {submittedQuery && (
                <div className={styles.metaRow}>
                  <span className={styles.metaLabel}>Aranan ifade:</span>
                  <span className={styles.metaValue}>{submittedQuery}</span>
                </div>
              )}
              {r.metadata?.filename && (
                <div className={styles.metaRow}>
                  <span className={styles.metaLabel}>Belge:</span>
                  <span className={styles.metaValue}>{r.metadata.filename}</span>
                </div>
              )}
              {r.metadata?.chunk_index >= 1 && (
                <div className={styles.metaRow}>
                  <span className={styles.metaLabel}>Bölüm:</span>
                  <span className={styles.metaValue}>{r.metadata.chunk_index}</span>
                </div>
              )}
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>Sayfa:</span>
                <span className={styles.metaValue}>
                  {r.metadata?.page_number != null ? r.metadata.page_number : "-"}
                </span>
              </div>
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>Kategori:</span>
                <span className={styles.categoryChip}>
                  {r.metadata?.chunk_category || "genel"}
                </span>
                <span className={styles.metaLabel}>Kalite:</span>
                <span className={`${styles.qualityBadge} ${styles[r.metadata?.chunk_quality || "unknown"]}`}>
                  {r.metadata?.chunk_quality || "unknown"}
                </span>
              </div>
            </div>

            <div className={styles.textBlock}>
              <span className={styles.textLabel}>İlgili metin:</span>
              <p className={styles.resultText}>{highlightText(r.text, submittedQuery)}</p>
            </div>
          </li>
        ))}
        {results && results.results?.length === 0 && (
          <li className={styles.empty}>Eşleşen sonuç bulunamadı.</li>
        )}
      </ul>
    </div>
  );
}
