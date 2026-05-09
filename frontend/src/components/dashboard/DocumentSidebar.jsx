import { useRef, useState } from "react";
import styles from "./DocumentSidebar.module.css";

function formatDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

const DEPARTMENTS = ["Genel", "Mühendislik", "Mimarlık", "Sağlık", "Hukuk", "İşletme"];

function DocumentListSection({
  title,
  description,
  documents,
  searchQuery,
  departmentFilter,
  selectedId,
  onSelect,
  onDelete,
  currentUserId,
  emptyText
}) {
  const filtered = documents.filter((d) => {
    const docDept = d.department || "Genel";
    const matchesDept = !departmentFilter || departmentFilter === "Tümü" || docDept === departmentFilter;
    const matchesSearch = !searchQuery || (d.title || d.filename).toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <section className={`card ${styles.listCard}`}>
      <div className={styles.listHeader}>
        <h3 className={styles.sectionTitle}>{title}</h3>
        <span className={styles.count}>{filtered.length}</span>
      </div>
      {description && <p className={styles.sectionDesc}>{description}</p>}

      {documents.length === 0 ? (
        <div className={styles.empty}>{emptyText}</div>
      ) : filtered.length === 0 ? (
        <div className={styles.empty}>Aramanızla eşleşen belge bulunamadı.</div>
      ) : (
        <ul className={styles.list}>
          {filtered.map((doc) => {
            const active = doc.id === selectedId;
            const canDelete = currentUserId == null || Number(doc.uploaded_by) === Number(currentUserId);
            return (
              <li key={doc.id}>
                <button
                  type="button"
                  className={`${styles.item} ${active ? styles.itemActive : ""}`}
                  onClick={() => onSelect(doc.id)}
                >
                  <span className={styles.fileIcon} aria-hidden>PDF</span>
                  <div className={styles.itemBody}>
                    <div className={styles.fileName} title={doc.filename}>
                      {doc.title || doc.filename}
                    </div>
                    <div className={styles.metaRow}>
                      <span className={styles.date}>{formatDate(doc.uploaded_at)}</span>
                      <span className={`badge ${doc.visibility === "public" ? "badge-public" : "badge-private"}`}>
                        {doc.visibility === "public" ? "Herkese Açık" : "Özel"}
                      </span>
                    </div>
                  </div>
                  {canDelete && (
                    <span
                      role="button"
                      tabIndex={0}
                      className={styles.deleteBtn}
                      title="Belgeyi sil"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(doc);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          e.stopPropagation();
                          onDelete(doc);
                        }
                      }}
                    >
                      ×
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function DocumentSidebar({
  myDocuments,
  publicDocuments,
  loading,
  error,
  selectedId,
  onSelect,
  onDelete,
  onUpload,
  uploading,
  uploadError,
  uploadSuccess,
  currentUserId,
  isAdmin
}) {
  const fileInputRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadAsPublic, setUploadAsPublic] = useState(false);
  const [uploadDepartment, setUploadDepartment] = useState("Genel");
  const [departmentFilter, setDepartmentFilter] = useState("Tümü");

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const visibility = isAdmin && uploadAsPublic ? "public" : "private";
      onUpload(file, visibility, uploadDepartment);
    }
    e.target.value = "";
  };

  return (
    <aside className={styles.sidebar}>
      <section className={`card ${styles.uploadCard}`}>
        <div className={styles.uploadHeader}>
          <h3 className={styles.sectionTitle}>Belge Yükle</h3>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />

        <button
          type="button"
          className={styles.dropZone}
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          <span className={styles.dropIcon} aria-hidden>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </span>
          <span className={styles.dropText}>{uploading ? "Yükleniyor…" : "PDF Seç ve Yükle"}</span>
          <span className={styles.dropHint}>Yalnızca PDF formatı desteklenmektedir</span>
        </button>

        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel} htmlFor="upload-department">Alan / Bölüm</label>
          <select
            id="upload-department"
            className={styles.fieldSelect}
            value={uploadDepartment}
            onChange={(e) => setUploadDepartment(e.target.value)}
            disabled={uploading}
          >
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {isAdmin && (
          <label className={styles.adminToggle}>
            <input
              type="checkbox"
              checked={uploadAsPublic}
              onChange={(e) => setUploadAsPublic(e.target.checked)}
              disabled={uploading}
            />
            <span>Genel kütüphaneye ekle</span>
          </label>
        )}

        {uploadError && <div className="alert alert-error" style={{ marginTop: 10, marginBottom: 0 }}>{uploadError}</div>}
        {uploadSuccess && <div className="alert alert-success" style={{ marginTop: 10, marginBottom: 0 }}>{uploadSuccess}</div>}
      </section>

      {loading && <div className={styles.state}>Yükleniyor…</div>}
      {error && !loading && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        <>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon} aria-hidden>
              <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8.5" cy="8.5" r="5.5" />
                <line x1="13" y1="13" x2="18" y2="18" />
              </svg>
            </span>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Belge adı ara…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className={styles.searchClear}
                onClick={() => setSearchQuery("")}
                aria-label="Aramayı temizle"
              >
                ×
              </button>
            )}
          </div>

          <div className={styles.fieldRow}>
            <label className={styles.fieldLabel} htmlFor="dept-filter">Alan Filtresi</label>
            <select
              id="dept-filter"
              className={styles.fieldSelect}
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="Tümü">Tümü</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <DocumentListSection
            title="Genel Kütüphane"
            description="Tüm kullanıcıların erişebildiği ortak kaynaklar."
            documents={publicDocuments}
            searchQuery={searchQuery}
            departmentFilter={departmentFilter}
            selectedId={selectedId}
            onSelect={onSelect}
            onDelete={onDelete}
            currentUserId={currentUserId}
            emptyText="Genel kütüphanede henüz belge bulunmuyor."
          />
          <DocumentListSection
            title="Belgelerim"
            description="Sadece size ait özel PDF belgeleri."
            documents={myDocuments}
            searchQuery={searchQuery}
            departmentFilter={departmentFilter}
            selectedId={selectedId}
            onSelect={onSelect}
            onDelete={onDelete}
            currentUserId={currentUserId}
            emptyText="Henüz kişisel belge yüklemediniz. Üstten yeni bir PDF yükleyebilirsiniz."
          />
        </>
      )}
    </aside>
  );
}
