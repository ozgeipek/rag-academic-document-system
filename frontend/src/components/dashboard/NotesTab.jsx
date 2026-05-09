import { useEffect, useRef, useState } from "react";
import { generateNotes } from "../../services/documentsService.js";
import styles from "./NotesTab.module.css";

// Satır içi **kalın** ifadeleri <strong> olarak render eder.
function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : part
  );
}

// Markdown benzeri metni güvenli JSX öğelerine dönüştürür.
// dangerouslySetInnerHTML kullanılmaz.
function renderNotes(text) {
  if (!text) return null;

  const lines = text.split("\n");
  const result = [];
  let bulletItems = [];
  let key = 0;

  const flushBullets = () => {
    if (bulletItems.length === 0) return;
    result.push(
      <ul key={key++} className={styles.notesList}>
        {bulletItems.map((item, i) => (
          <li key={i} className={styles.notesItem}>{renderInline(item)}</li>
        ))}
      </ul>
    );
    bulletItems = [];
  };

  for (const line of lines) {
    const t = line.trim();

    if (t.startsWith("## ")) {
      flushBullets();
      result.push(
        <h3 key={key++} className={styles.notesHeading}>
          {renderInline(t.slice(3))}
        </h3>
      );
    } else if (t.startsWith("### ")) {
      flushBullets();
      result.push(
        <h4 key={key++} className={styles.notesSubheading}>
          {renderInline(t.slice(4))}
        </h4>
      );
    } else if (/^-{3,}$/.test(t)) {
      flushBullets();
      result.push(<hr key={key++} className={styles.notesDivider} />);
    } else if (t.startsWith("- ") || t.startsWith("* ")) {
      bulletItems.push(t.slice(2));
    } else if (/^\d+\.\s/.test(t)) {
      // Numaralı madde: "1. metin" → sayıyı soyarak listeye ekle
      bulletItems.push(t.replace(/^\d+\.\s/, ""));
    } else if (t === "") {
      flushBullets();
    } else {
      flushBullets();
      result.push(
        <p key={key++} className={styles.notesPara}>
          {renderInline(t)}
        </p>
      );
    }
  }

  flushBullets();
  return result.length > 0 ? result : null;
}

export default function NotesTab({ document }) {
  const notesRef = useRef(null);
  const [notes, setNotes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setNotes(null);
    setError(null);
    setCopied(false);
  }, [document?.id]);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setNotes(null);
    setCopied(false);
    try {
      const data = await generateNotes(document.id);
      setNotes(data.notes);
    } catch (err) {
      setError(err.message || "Ders notu oluşturulamadı.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!notes) return;
    navigator.clipboard.writeText(notes).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  // Render edilmiş HTML'i yeni pencereye aktararak yazdırır.
  // innerHTML, renderNotes()'un ürettiği h3/ul/li/p/strong öğelerini taşır;
  // print CSS etiket adlarına göre yazıldığından hash'li sınıf adı sorunu olmaz.
  const handlePrint = () => {
    if (!notes || !notesRef.current) return;
    const renderedHtml = notesRef.current.innerHTML;
    const win = window.open("", "_blank", "width=820,height=700");
    if (!win) return;
    win.document.write(
      "<!DOCTYPE html><html><head>" +
      '<meta charset="UTF-8">' +
      "<title>Ders Notu — " + (document.title || document.filename) + "</title>" +
      "<style>" +
      "body{font-family:system-ui,sans-serif;line-height:1.75;padding:40px;max-width:760px;margin:0 auto;color:#1a1a1a;background:#fff}" +
      "h3{font-size:16px;font-weight:700;color:#C8102E;border-bottom:1px solid #e5e7eb;padding-bottom:5px;margin:24px 0 8px}" +
      "h3:first-child{margin-top:0}" +
      "h4{font-size:14px;font-weight:700;color:#1a1a1a;margin:16px 0 4px}" +
      "hr{border:none;border-top:1px solid #e5e7eb;margin:16px 0}" +
      "ul{padding-left:20px;margin:4px 0 12px}" +
      "li{font-size:14px;line-height:1.7;margin-bottom:3px}" +
      "p{font-size:14px;line-height:1.75;margin:5px 0}" +
      "strong{font-weight:700}" +
      "@media print{body{padding:20px}}" +
      "</style>" +
      "</head><body>" + renderedHtml + "</body></html>"
    );
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.intro}>
        <p className={styles.introText}>
          Seçili belgenin chunk&apos;ları kategorilere göre analiz edilerek yapay zekâ
          destekli, bölümlere ayrılmış bir ders notu oluşturulur.
        </p>
        <button
          className="btn btn-primary"
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? "Oluşturuluyor…" : "Ders Notu Oluştur"}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && (
        <div className={styles.loadingState}>
          <span className={styles.spinner} aria-hidden="true" />
          <p className={styles.loadingText}>
            Belge analiz ediliyor, ders notu hazırlanıyor…
          </p>
        </div>
      )}

      {notes && !loading && (
        <div className={styles.result}>
          <div className={styles.resultHeader}>
            <span className={styles.resultLabel}>Oluşturulan Ders Notu</span>
            <div className={styles.actions}>
              <button
                type="button"
                className={`btn btn-secondary ${styles.actionBtn}`}
                onClick={handleCopy}
                disabled={!notes}
              >
                {copied ? "Kopyalandı ✓" : "Panoya Kopyala"}
              </button>
              <button
                type="button"
                className={`btn btn-secondary ${styles.actionBtn}`}
                onClick={handlePrint}
                disabled={!notes}
              >
                Yazdır / PDF Kaydet
              </button>
            </div>
          </div>
          <div className={styles.notesBody}>
            <div ref={notesRef} className={styles.notesContent}>
              {renderNotes(notes)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
