import { useEffect, useRef, useState } from "react";
import { sendAssistantMessage } from "../../services/documentsService.js";
import styles from "./ChatWidget.module.css";

let _id = 0;
const nextId = () => ++_id;

async function sendMessage(text, setMessages, setLoading) {
  const userMsg = { id: nextId(), role: "user", text };
  setMessages((prev) => [...prev, userMsg]);
  setLoading(true);
  try {
    const data = await sendAssistantMessage(text);
    setMessages((prev) => [
      ...prev,
      {
        id: nextId(),
        role: "assistant",
        text: data.answer,
      }
    ]);
  } catch (err) {
    setMessages((prev) => [
      ...prev,
      {
        id: nextId(),
        role: "assistant",
        text: err.message || "Yanıt alınamadı.",
        isError: true,
      }
    ]);
  } finally {
    setLoading(false);
  }
}

export default function ChatWidget({ document }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    setMessages([]);
    setInput("");
    setLoading(false);
  }, [document?.id]);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const doSubmit = () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    sendMessage(text, setMessages, setLoading);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    doSubmit();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      doSubmit();
    }
  };

  return (
    <div className={styles.root}>
      {isOpen && (
        <div className={styles.panel}>
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.headerLeft}>
              <span className={styles.headerTitle}>AI Asistan</span>
            </div>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => setIsOpen(false)}
              aria-label="Asistanı kapat"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div className={styles.messages}>
            {messages.length === 0 ? (
              <div className={styles.emptyState}>
                Kavram açıklama, çalışma önerisi veya platform kullanımı hakkında soru sorabilirsiniz.
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`${styles.msg} ${
                    msg.role === "user" ? styles.msgUser : styles.msgAssistant
                  } ${msg.isError ? styles.msgError : ""}`}
                >
                  <p className={styles.msgText}>{msg.text}</p>
                </div>
              ))
            )}

            {loading && (
              <div className={`${styles.msg} ${styles.msgAssistant}`}>
                <span className={styles.loadingDots}>
                  <span /><span /><span />
                </span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form className={styles.inputArea} onSubmit={handleSubmit}>
            <textarea
              className={styles.textarea}
              placeholder="Soru sorun…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              rows={2}
            />
            <button
              type="submit"
              className={styles.sendBtn}
              disabled={loading || !input.trim()}
              aria-label="Gönder"
            >
              <svg
                viewBox="0 0 20 20"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="3" y1="10" x2="17" y2="10" />
                <polyline points="11 4 17 10 11 16" />
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* Toggle button */}
      <button
        type="button"
        className={`${styles.toggleBtn} ${isOpen ? styles.toggleBtnOpen : ""}`}
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Asistanı kapat" : "AI Asistanı aç"}
      >
        {isOpen ? (
          <svg
            viewBox="0 0 20 20"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="4" y1="4" x2="16" y2="16" />
            <line x1="16" y1="4" x2="4" y2="16" />
          </svg>
        ) : (
          <>
            <svg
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
              <path d="M2 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6l-4 3V5Z" />
            </svg>
            <span className={styles.toggleLabel}>AI Asistan</span>
          </>
        )}
      </button>
    </div>
  );
}
