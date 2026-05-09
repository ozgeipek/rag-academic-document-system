import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import DocumentSidebar from "../components/dashboard/DocumentSidebar.jsx";
import WorkPanel from "../components/dashboard/WorkPanel.jsx";
import ChatWidget from "../components/dashboard/ChatWidget.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  deleteDocument,
  listMyDocuments,
  listPublicDocuments,
  uploadDocument
} from "../services/documentsService.js";
import styles from "./DashboardPage.module.css";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [myDocuments, setMyDocuments] = useState([]);
  const [publicDocuments, setPublicDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const [mine, publics] = await Promise.all([
        listMyDocuments(),
        listPublicDocuments()
      ]);
      setMyDocuments(Array.isArray(mine) ? mine.filter(d => d.visibility === "private") : []);
      setPublicDocuments(Array.isArray(publics) ? publics : []);
    } catch (err) {
      setListError(err.message || "Belgeler alınamadı.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocs();
  }, [fetchDocs]);

  const handleUpload = async (file, visibility, department) => {
    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);
    try {
      await uploadDocument(file, { visibility, department });
      setUploadSuccess("Belge başarıyla yüklendi.");
      await fetchDocs();
    } catch (err) {
      setUploadError(err.message || "Yükleme başarısız oldu.");
    } finally {
      setUploading(false);
      setTimeout(() => setUploadSuccess(null), 3500);
    }
  };

  const handleDelete = async (doc) => {
    const ok = window.confirm(`"${doc.filename}" silinsin mi?`);
    if (!ok) return;
    try {
      await deleteDocument(doc.id);
      if (selectedId === doc.id) setSelectedId(null);
      await fetchDocs();
    } catch (err) {
      alert(err.message || "Silme işlemi başarısız oldu.");
    }
  };

  const selectedDocument = useMemo(
    () =>
      myDocuments.find((d) => d.id === selectedId) ||
      publicDocuments.find((d) => d.id === selectedId) ||
      null,
    [myDocuments, publicDocuments, selectedId]
  );

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const username = user?.username || "Kullanıcı";

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Logo variant="horizontal" height={28} />
        </Link>
        <div className={styles.userArea}>
          <div className={styles.userBadge}>
            <span className={styles.avatar}>{username.slice(0, 1).toUpperCase()}</span>
            <div className={styles.userText}>
              <span className={styles.userLabel}>Oturum</span>
              <span className={styles.userName}>{username}</span>
            </div>
          </div>
          <button className="btn btn-secondary" onClick={handleLogout}>
            Çıkış Yap
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <DocumentSidebar
          myDocuments={myDocuments}
          publicDocuments={publicDocuments}
          loading={loading}
          error={listError}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onDelete={handleDelete}
          onUpload={handleUpload}
          uploading={uploading}
          uploadError={uploadError}
          uploadSuccess={uploadSuccess}
          currentUserId={user?.sub ? Number(user.sub) : null}
          isAdmin={Boolean(user?.is_admin)}
        />
        <WorkPanel document={selectedDocument} />
      </main>

      <ChatWidget document={selectedDocument} />
    </div>
  );
}
