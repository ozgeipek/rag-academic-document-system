import { useEffect, useState } from "react";
import { chatDocuments } from "../../services/documentsService.js";
import styles from "./ChatTab.module.css";

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part || null;
  });
}

function renderMarkdown(text) {
  if (!text) return null;
  const lines = text.split("\n");
  const result = [];
  let bulletGroup = [];
  let key = 0;

  const flushBullets = () => {
    if (bulletGroup.length === 0) return;
    result.push(
      <ul key={key++} className={styles.mdList}>
        {bulletGroup.map((item, i) => (
          <li key={i} className={styles.mdItem}>{renderInline(item)}</li>
        ))}
      </ul>
    );
    bulletGroup = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)/);
    if (bulletMatch) {
      bulletGroup.push(bulletMatch[1]);
    } else {
      flushBullets();
      if (trimmed !== "") {
        result.push(
          <p key={key++} className={styles.mdPara}>{renderInline(trimmed)}</p>
        );
      }
    }
  }

  flushBullets();
  return result;
}

export default function ChatTab({ document }) {
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setQuestion("");
    setResponse(null);
    setError(null);
  }, [document?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await chatDocuments({ query: question.trim(), filename: document.filename });
      setResponse(data);
    } catch (err) {
      setError(err.message || "Yanıt alınamadı.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <form onSubmit={handleSubmit} className={styles.form}>
        <textarea
          className={`input ${styles.textarea}`}
          placeholder={`"${document.filename}" hakkında bir soru sorun…`}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={3}
        />
        <div className={styles.submitRow}>
          <span className={styles.tip}>
            İpucu: Net ve bağlam içeren sorular daha iyi cevaplar getirir.
          </span>
          <button type="submit" className="btn btn-primary" disabled={loading || !question.trim()}>
            {loading ? "Yanıt oluşturuluyor…" : "Soruyu Gönder"}
          </button>
        </div>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {response && (
        <div className={styles.answerCard}>
          <div className={styles.answerHeader}>
            <span className={styles.answerLabel}>Yanıt</span>
            <span className={styles.answerQ} title={response.question}>"{response.question}"</span>
          </div>
          <div className={styles.answerBody}>
            {renderMarkdown(response.answer)}
          </div>

          {response.sources?.length > 0 && (
            <div className={styles.sources}>
              <div className={styles.sourcesTitle}>Kaynaklar ({response.sources.length})</div>
              <ul className={styles.sourceList}>
                {response.sources.map((src, idx) => (
                  <li key={idx} className={styles.sourceCard}>
                    <div className={styles.sourceCardHeader}>
                      <span className={styles.sourceIndex}>#{idx + 1}</span>
                      <span className={styles.sourceFile} title={src.filename}>{src.filename}</span>
                      {src.chunk_index !== undefined && (
                        <span className={styles.sourceChunk}>Bölüm {src.chunk_index}</span>
                      )}
                      <span className={styles.sourceChunk}>
                        Sayfa {src.page_number != null ? src.page_number : "-"}
                      </span>
                    </div>
                    <div className={styles.sourceCardMeta}>
                      {src.chunk_category && (
                        <span className={styles.sourceCategoryBadge}>{src.chunk_category}</span>
                      )}
                      {src.chunk_quality && (
                        <span className={`${styles.sourceQualityBadge} ${styles[`quality_${src.chunk_quality}`]}`}>
                          {src.chunk_quality === "high" ? "Yüksek" :
                           src.chunk_quality === "medium" ? "Orta" :
                           src.chunk_quality === "low" ? "Düşük" : "Bilinmiyor"}
                        </span>
                      )}
                    </div>
                    {src.snippet && (
                      <p className={styles.sourceSnippet}>{src.snippet}{src.snippet.length >= 200 ? "…" : ""}</p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!response && !loading && !error && (
        <div className={styles.hint}>
          Seçili belge üzerinde yapay zekâ destekli soru sorabilirsiniz. Yanıt, dokümandan alınan
          bağlama göre üretilir ve kullanılan kaynaklar listelenir.
        </div>
      )}
    </div>
  );
}
