from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
import os
import re
import pdfplumber
import chromadb
import unicodedata
from backend.app.services.gemini_service import generate_answer, generate_study_notes, generate_document_analysis
from backend.app.database import SessionLocal
from backend.app.models.document import Document as DocumentModel
from sqlalchemy.orm import Session
from backend.app.services.auth_service import get_current_user
from backend.app.models.user import User

ALLOWED_VISIBILITIES = {"private", "public"}

# Her kategori ayrı regex + sabit cevap. "$ anchor" sayesinde karma mesajlar eşleşmez.
_SUFFIX = r"\s*[!?.,…]*\s*$"

_ST_GREETING = re.compile(
    r"^\s*(?:merhaba|selam|hey|hi|hello|günaydın|gunaydin"
    r"|[iİI]yi\s+sabahlar|[iİI]yi\s+günler|[iİI]yi\s+gunler"
    r"|[iİI]yi\s+akşamlar|[iİI]yi\s+aksamlar|[iİI]yi\s+geceler)"
    + _SUFFIX, re.IGNORECASE,
)
_ST_HOW = re.compile(
    r"^\s*(?:nasılsın|nasilsin|[iİI]yi\s+misin|naber|ne\s+haber)"
    + _SUFFIX, re.IGNORECASE,
)
_ST_IDENTITY = re.compile(
    r"^\s*(?:sen\s+kimsin|ne\s+yapıyorsun|ne\s+yapiyorsun)"
    + _SUFFIX, re.IGNORECASE,
)
_ST_THANKS = re.compile(
    r"^\s*(?:teşekkür(?:ler)?|tesekkur(?:ler)?|sağ\s+ol|sag\s+ol|eyw|eyvallah)"
    + _SUFFIX, re.IGNORECASE,
)
_ST_FAREWELL = re.compile(
    r"^\s*(?:görüşürüz|gorusuruz|hoşça\s+kal|hosca\s+kal|güle\s+güle|gule\s+gule|bay\s+bay)"
    + _SUFFIX, re.IGNORECASE,
)

_SMALLTALK_RULES = [
    (
        _ST_GREETING,
        "Merhaba. Ben İSTE Akıllı Dijital Kütüphane'nin akademik asistanıyım. "
        "Seçili belge hakkında bir soru sorabilirsiniz.",
    ),
    (
        _ST_HOW,
        "İyiyim, teşekkür ederim. Seçili belgeyle ilgili bir soruyu "
        "yanıtlamaktan memnuniyet duyarım.",
    ),
    (
        _ST_IDENTITY,
        "Ben İSTE Akıllı Dijital Kütüphane'nin akademik asistanıyım. "
        "Seçili PDF belgeleri hakkında kaynaklı soru-cevap yapmanıza yardımcı olurum.",
    ),
    (
        _ST_THANKS,
        "Rica ederim. Seçili belgeyle ilgili başka bir soru sorabilirsiniz.",
    ),
    (
        _ST_FAREWELL,
        "Görüşmek üzere. İhtiyaç duyduğunuzda seçili belge hakkında tekrar soru sorabilirsiniz.",
    ),
]


def _get_smalltalk_response(query: str) -> str | None:
    for pattern, response in _SMALLTALK_RULES:
        if pattern.match(query):
            return response
    return None


router = APIRouter()

client = chromadb.PersistentClient(path="chroma_db")
chroma_collection = client.get_or_create_collection(name="documents")


def chunk_text(text, chunk_size=500, overlap=50):
    chunks = []
    start = 0

    while start < len(text):
        end = start + chunk_size
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start = end - overlap

    return chunks


# --- Chunk kategorilendirme -------------------------------------------
# Referans: 2+ [N] numarası VEYA doi/isbn/section header keyword
_CAT_REF_NUMBER = re.compile(r"\[\d+\]")
_CAT_REF_KEYWORD = re.compile(
    r"doi\.org|isbn[\s:\-–—]*\d"
    r"|\b(kaynakça|kaynaklar|references|bibliography)\b",
    re.IGNORECASE,
)

# Sıralama önemli: ilk eşleşen kazanır.
# kaynakça → soru/problem → örnek → yöntem → formül → tanım → özet → kavram
_CHUNK_CAT_RULES = [
    (
        # Ödev/yönerge içerikleri diğer geniş kurallardan önce yakalanmalı.
        # \b suffix kullanılmıyor: Türkçe çekim ekleri (ödevde, sunmalıdır) word-boundary'yi kırar.
        "soru / problem",
        re.compile(
            r"\b(soru|problem|alıştırma|egzersiz)\s*[:\-–—\d]"
            r"|\?{2,}"
            r"|\bödev"                                        # ödev, ödevde, ödevler…
            r"|\bproje\s+ödev"
            r"|\b(final|vize)\s+not"                         # final notu, vize notu
            r"|\bsunmal"                                     # sunmalı, sunmalıdır, sunmalısın
            r"|\bteslim\s+(et|tarih|edilecek)"
            r"|\b(yapılacaklar|gereksinimler)\b"
            r"|\böğrenci\w*\s+\w*(yapacak|hazırlayacak|yazacak|teslim)",
            re.IGNORECASE,
        ),
    ),
    (
        "örnek",
        re.compile(
            r"\börnek\s*[:\-–—]"
            r"|\börneğin[\s,;]"
            r"|\bmesela[\s,;]"
            r"|\bsenaryo\s*[:\-–—]"
            r"|\bcase\s+study\b"
            r"|\bprompt\s+örnek"                             # prompt örneği, prompt örnek
            r"|\börnek\s+(prompt|senaryo|çıktı|girdi|metin|cümle)\b"
            r"|\bşablon\s*(prompt|metin|cümle)?\b"
            r"|\{[a-zA-ZğüşıöçĞÜŞİÖÇ_][a-zA-ZğüşıöçĞÜŞİÖÇ_\s]{1,40}\}"
            r"|\b(sistem\s+mesajı|kullanıcı\s+mesajı)\s*[:\-]",
            re.IGNORECASE,
        ),
    ),
    (
        "yöntem / algoritma",
        re.compile(
            r"\b(algoritma|prosedür|yöntem)\s*[:\-–—]"
            r"|\badım\s+\d+"
            r"|\b\d+\.\s*adım\b"
            r"|\b(pipeline|veri\s+akışı|sistem\s+akışı|iş\s+akışı|workflow)\b"
            r"|\bsistem\s+(mimarisi|diyagramı|akışı)\b"
            r"|→[^\n]{0,80}→"                               # A → B → C akış zinciri
            r"|\b(request\s+body|response\s+body|http\s+post|http\s+get|rest\s+api)\b"
            r"|\bjson\b"                                     # JSON tek başına akış işareti
            r"|\bparse\s+et"                                 # parse et, parse eder
            r"|\bUI\s+Text\b"
            r"|\bbackend\w*\s+\w*(gönder|ilet)\w*"
            r"|\bcevab\w+\s+\w*(döndür|geri)\w*"
            r"|\b(text[\s\-]to[\s\-]speech|speech[\s\-]to[\s\-]text|\btts\b|\bstt\b)\b"
            r"|\bapi\s+(key|anahtarı|çağrısı|endpoint)\b",
            re.IGNORECASE,
        ),
    ),
    (
        # Daraltıldı: tek Yunan harfi (α, θ…) artık yetmez.
        # AI metinlerindeki notasyon yanlış formül etiketlemesine yol açıyordu.
        "formül",
        re.compile(
            r"[∑∫√∂∏∞±≤≥≠²³]"                              # kesin matematik operatörleri
            r"|\bf\s*\([a-zA-Z]\)"                           # f(x)
            r"|\bP\s*\([^)]*\|"                              # P(A|B)
            r"|\b(cos|sin|tan|log|exp)\s*\("                 # trigonometrik/log fonksiyonlar
            r"|\b(denklem|formül|eşitlik)\b",                # açık formül anahtar kelimeleri
            re.IGNORECASE,
        ),
    ),
    (
        "tanım",
        re.compile(
            r"\btanım\s*[:\-–—]"
            r"|\btanımlanır\b"
            r"|\bolarak\s+adlandırılır\b"
            r"|\bolarak\s+bilinir\b"
            r"|\bşeklinde\s+tanımlanır\b"
            r"|\bolarak\s+kabul\s+edilir\b",
            re.IGNORECASE,
        ),
    ),
    (
        "özet",
        re.compile(
            r"\b(özetle|sonuç\s+olarak|bu\s+bölümde|bu\s+çalışmada"
            r"|genel\s+olarak|kısaca|bu\s+makalede|bu\s+araştırmada"
            r"|sonuçlar\s+göstermektedir)\b"
            r"|\b(dikkat\s+edilmeli|dikkat\s+edilecek\s+nokta|önemli\s+not)\b"
            r"|\buyarı\s*[:\-!]"
            r"|\b(latency|gecikme\s+süresi|maliyet\s+açısından|performans\s+sorunu)\b",
            re.IGNORECASE,
        ),
    ),
    (
        # En geniş kural — önceki hiçbiri eşleşmediyse teknik kavramları yakalar.
        "kavram",
        re.compile(
            # Türkçe dilbilgisel belirteçler
            r"\b\w+\s+(kavramı|kavramın|terimi|terimidir|ilkesi|prensibi|teorisi|teoremi)\b"
            r"|\b(bu\s+kavram|söz\s+konusu\s+kavram|bu\s+terim)\b"
            r"|\b(paradigma|aksiyom|postulat)\b"
            # AI / ML / NLP — standalone anahtar kelimeler
            r"|\b(embedding|embeddings?)\b"
            r"|\battention\b"                                # self-attention, multi-head attention, vb.
            r"|\b(self[\s\-]attention|multi[\s\-]head|cross[\s\-]attention)\b"
            r"|\btransformer\b"
            r"|\b(llm|large\s+language\s+model|language\s+model)\b"
            r"|\b(token|tokenization|tokenizer)\b"
            r"|\b(inference|fine[\s\-]?tuning|pre[\s\-]?training)\b"
            r"|\b(retrieval[\s\-]augmented\s+generation|retrieval[\s\-]augmented)\b"
            r"|\b(multimodal|zero[\s\-]shot|few[\s\-]shot|in[\s\-]context\s+learning)\b"
            r"|\b(sinir\s+ağı|yapay\s+sinir\s+ağı|neural\s+network)\b"
            r"|\b(backpropagation|gradient\s+descent|loss\s+function)\b"
            r"|\b(gpu|cuda|tpu)\b"
            # Vektör / olasılık / matris (bağlamlı — tek kelime yetmez)
            r"|\bvektör\s+(uzay|temsil|gömme|benzerlik|boyut)\b"
            r"|\bolasılık\s+(dağılım|hesab|teori|yoğunluk)\b"
            r"|\bmatris\s+(işlem|temsil|boyut|çarp)\b"
            # Bilgisayar grafiği
            r"|\b(texture\s+mapping|perspective\s+projection|rasteriz)\b"
            r"|\b(vertex\s+shader|fragment\s+shader|geometry\s+shader)\b"
            r"|\b(dot\s+product|cross\s+product|iç\s+çarpım|dış\s+çarpım)\b",
            re.IGNORECASE,
        ),
    ),
]


def categorize_chunk(text: str) -> str:
    try:
        if not text or not text.strip():
            return "genel"
        if len(_CAT_REF_NUMBER.findall(text)) >= 2 or _CAT_REF_KEYWORD.search(text):
            return "kaynakça / referans"
        for category, pattern in _CHUNK_CAT_RULES:
            if pattern.search(text):
                return category
        return "genel"
    except Exception:
        return "genel"
# ----------------------------------------------------------------------


# --- Chunk kalitesi (rule-based) --------------------------------------
# RAG sırasında düşük kaliteli (bozuk / anlamsız / çok kısa / kaynakça
# kırıntısı) chunk'ları filtreleyebilmek için her chunk'a "high" / "medium"
# / "low" etiketi atanır. AI kullanılmaz; tamamen regex + sayım tabanlı.
_QUALITY_REPLACEMENT_CHAR = "�"  # "�" — encoding kaybı işareti

# HIGH sinyalleri: tanım, açıklama, örnek, yöntem ifadeleri
_QUALITY_HIGH_PATTERN = re.compile(
    r"\bnedir\b"
    r"|\bşudur\b"
    r"|\byani\b"
    r"|\börneğin\b"
    r"|\bmesela\b"
    r"|\btanım(?:ı|lanır)?\b"
    r"|\bnasıl\s+yapıl"
    r"|\badımlar\b"
    r"|\bolarak\s+(?:tanımlanır|adlandırılır|bilinir)\b",
    re.IGNORECASE,
)

# LOW sinyalleri: kaynakça / sayfa numarası kırıntıları
_QUALITY_NOISE_PATTERN = re.compile(
    r"\b(kaynakça|kaynaklar|references|bibliography)\b"
    r"|^\s*sayfa\s+\d+\s*$"
    r"|^\s*page\s+\d+\s*$"
    r"|^\s*\d{1,4}\s*/\s*\d{1,4}\s*$",
    re.IGNORECASE | re.MULTILINE,
)

# Tamamen sayı + noktalama olan chunk'ları yakalar (tablo kalıntısı vb.)
_QUALITY_DIGITS_ONLY = re.compile(r"^[\d\s\.,;:\-–—/()]+$")


def detect_chunk_quality(text: str) -> str:
    """
    Chunk kalitesini rule-based tespit eder.

    Returns:
        "high"   — yeterli uzunluk + tanım / örnek / yöntem sinyali
        "medium" — anlamlı ama güçlü sinyal yok / 20–40 karakter
        "low"    — çok kısa, bozuk karakter, sadece sayı, kaynakça kırıntısı
                   veya aşırı özel karakter oranı
    """
    try:
        if not text:
            return "low"

        stripped = text.strip()
        length = len(stripped)

        # 1) Çok kısa
        if length < 20:
            return "low"

        # 2) Encoding kaybı işareti
        if _QUALITY_REPLACEMENT_CHAR in stripped:
            return "low"

        # 3) Sadece sayı + noktalama
        if _QUALITY_DIGITS_ONLY.match(stripped):
            return "low"

        # 4) Kaynakça / sayfa numarası kırıntısı
        if _QUALITY_NOISE_PATTERN.search(stripped):
            return "low"

        # 5) Aşırı özel karakter oranı: harf oranı %50'nin altındaysa
        #    metin tablo / sembol / OCR kalıntısı kabul edilir.
        alpha_count = sum(1 for c in stripped if c.isalpha())
        if alpha_count / length < 0.5:
            return "low"

        # 6) HIGH: yeterli uzunluk + açıklayıcı sinyal
        if length >= 40 and _QUALITY_HIGH_PATTERN.search(stripped):
            return "high"

        # 7) 20–40 karakter aralığı veya HIGH sinyali olmayan uzun metin
        return "medium"
    except Exception:
        return "medium"
# ----------------------------------------------------------------------


@router.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...),
    visibility: str = Form("private"),
    department: str | None = Form(None),
    current_user: User = Depends(get_current_user)
):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    if visibility not in ALLOWED_VISIBILITIES:
        raise HTTPException(status_code=400, detail="visibility yalnızca 'private' veya 'public' olabilir")

    if visibility == "public" and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Genel kütüphaneye yalnızca yöneticiler belge ekleyebilir")

    os.makedirs("uploads", exist_ok=True)
    file_path = os.path.join("uploads", file.filename)

    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    # Sayfa bazlı chunklama: her chunk hangi sayfadan geldiğini bilsin
    page_chunks: list[tuple[str, int]] = []  # (chunk_text, page_number)
    preview_text = ""

    with pdfplumber.open(file_path) as pdf:
        for page_idx, page in enumerate(pdf.pages):
            page_text = page.extract_text()
            if not page_text:
                continue
            preview_text += page_text + "\n"
            page_number = page_idx + 1
            for chunk in chunk_text(page_text, chunk_size=500, overlap=50):
                page_chunks.append((chunk, page_number))

    if not preview_text.strip():
        raise HTTPException(status_code=400, detail="PDF içerisinden metin çıkarılamadı")

    if not page_chunks:
        raise HTTPException(status_code=400, detail="Chunk oluşturulamadı")

    for idx, (chunk, page_number) in enumerate(page_chunks):
        chunk_id = f"{file.filename}_{idx}"

        try:
            chroma_collection.delete(ids=[chunk_id])
        except Exception:
            pass

        chroma_collection.add(
            ids=[chunk_id],
            documents=[chunk],
            metadatas=[{
                "filename": file.filename,
                "chunk_index": idx,
                "uploaded_by": current_user.id,
                "visibility": visibility,
                "department": department or "Genel",
                "chunk_category": categorize_chunk(chunk),
                "chunk_quality": detect_chunk_quality(chunk),
                "page_number": page_number,
            }]
        )

    db = SessionLocal()
    new_doc = DocumentModel(
        title=file.filename,
        filename=file.filename,
        uploaded_by=current_user.id,
        visibility=visibility,
        department=department or "Genel",
    )
    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)
    db.close()

    return {
        "filename": file.filename,
        "content_type": file.content_type,
        "visibility": visibility,
        "message": "PDF uploaded successfully",
        "extracted_text_preview": preview_text[:1000],
        "chunks_preview": [c for c, _ in page_chunks[:5]],
        "total_chunks": len(page_chunks),
        "stored_in_chromadb": True
    }


@router.post("/search")
async def search_documents(
    query: str,
    filename: str | None = None,
    scope: str | None = None,
    current_user: User = Depends(get_current_user)
):
    db = SessionLocal()

    if scope == "library":
        accessible_documents = db.query(DocumentModel).filter(
            DocumentModel.visibility == "public"
        ).all()
    else:
        accessible_documents = db.query(DocumentModel).filter(
            (DocumentModel.uploaded_by == current_user.id) |
            (DocumentModel.visibility == "public")
        ).all()

    db.close()

    accessible_filenames = {doc.filename for doc in accessible_documents}

    results = chroma_collection.query(
        query_texts=[query],
        n_results=10
    )

    search_results = []

    if results.get("documents") and len(results["documents"]) > 0:
        docs = results["documents"][0]
        metas = results["metadatas"][0] if results.get("metadatas") else []

        for i, doc in enumerate(docs):
            metadata = metas[i] if i < len(metas) else {}
            stored_filename = metadata.get("filename", "")

            if stored_filename not in accessible_filenames:
                continue

            if scope != "library" and filename is not None:
                requested_filename = unicodedata.normalize("NFKD", filename).strip().casefold()
                normalized_stored = unicodedata.normalize("NFKD", stored_filename).strip().casefold()

                if normalized_stored != requested_filename:
                    continue

            # Eski (chunk_quality eklenmeden önce yüklenmiş) kayıtlar için fallback.
            # chunk_category'de fallback yapılmıyor — frontend orada kendi default'unu uyguluyor.
            metadata.setdefault("chunk_quality", "unknown")

            search_results.append({
                "text": doc,
                "metadata": metadata
            })

    return {
        "query": query,
        "filename_filter": filename if scope != "library" else None,
        "results": search_results
    }

@router.post("/chat")
async def chat(
    query: str,
    filename: str | None = None,
    current_user: User = Depends(get_current_user)
):
    smalltalk_answer = _get_smalltalk_response(query)
    if smalltalk_answer:
        return {
            "question": query,
            "filename_filter": filename,
            "context_used": "",
            "answer": smalltalk_answer,
            "sources": [],
        }

    db = SessionLocal()

    accessible_documents = db.query(DocumentModel).filter(
        (DocumentModel.uploaded_by == current_user.id) |
        (DocumentModel.visibility == "public")
    ).all()

    db.close()

    accessible_filenames = {doc.filename for doc in accessible_documents}

    # filename varsa ChromaDB sorgusunu doğrudan o belgeye filtrele.
    # Kalabalık koleksiyonlarda n_results slotlarının tamamı seçili belgeden gelir.
    # Erişim kontrolü için post-filter döngüsü yine çalışır.
    try:
        if filename is not None:
            results = chroma_collection.query(
                query_texts=[query],
                n_results=10,
                where={"filename": filename}
            )
        else:
            results = chroma_collection.query(
                query_texts=[query],
                n_results=10
            )
    except Exception:
        results = {}

    context_parts = []
    sources = []

    if results.get("documents") and len(results["documents"]) > 0:
        docs = results["documents"][0]
        metas = results["metadatas"][0] if results.get("metadatas") else []

        for i, doc in enumerate(docs):
            metadata = metas[i] if i < len(metas) else {}
            stored_filename = metadata.get("filename", "")

            if stored_filename not in accessible_filenames:
                continue

            if filename is not None:
                requested_filename = unicodedata.normalize("NFKD", filename).strip().casefold()
                normalized_stored = unicodedata.normalize("NFKD", stored_filename).strip().casefold()

                if normalized_stored != requested_filename:
                    continue

            if doc and doc.strip():
                context_parts.append(doc.strip())
                sources.append({
                    "filename": metadata.get("filename", ""),
                    "chunk_index": metadata.get("chunk_index", 0),
                    "chunk_category": metadata.get("chunk_category", "genel"),
                    "chunk_quality": metadata.get("chunk_quality", "unknown"),
                    "page_number": metadata.get("page_number", None),
                    "snippet": doc.strip()[:200],
                })

    context_used = "\n\n".join(context_parts).strip()

    if not context_used:
        return {
            "question": query,
            "filename_filter": filename,
            "context_used": "",
            "answer": "Bu kullanıcı için erişilebilir belgelerde soruya uygun içerik bulunamadı.",
            "sources": []
        }

    answer = generate_answer(query, context_used)

    return {
        "question": query,
        "filename_filter": filename,
        "context_used": context_used,
        "answer": answer,
        "sources": sources
    }


_ANALYZE_QUALITY_PRIORITY: dict[str, int] = {"high": 0, "medium": 1, "unknown": 2, "low": 3}
_ANALYZE_TARGET_CHARS = 4500


@router.get("/{document_id}/analyze")
def analyze_document(document_id: int, current_user: User = Depends(get_current_user)):
    db = SessionLocal()
    document = db.query(DocumentModel).filter(DocumentModel.id == document_id).first()
    db.close()

    if not document:
        raise HTTPException(status_code=404, detail="Belge bulunamadı")

    is_owner = int(document.uploaded_by) == int(current_user.id)
    is_public = document.visibility == "public"
    if not (is_owner or is_public):
        raise HTTPException(status_code=403, detail="Bu belgeye erişim yetkiniz yok")

    chroma_result = chroma_collection.get(
        where={"filename": document.filename},
        include=["documents", "metadatas"]
    )

    raw_docs = chroma_result.get("documents") or []
    raw_metas = chroma_result.get("metadatas") or []

    if not raw_docs:
        raise HTTPException(status_code=422, detail="Bu belge için henüz işlenmiş içerik bulunamadı.")

    items = []
    for doc, meta in zip(raw_docs, raw_metas):
        m = meta or {}
        quality = m.get("chunk_quality", "unknown")
        chunk_idx = int(m.get("chunk_index", 0))
        items.append((quality, chunk_idx, doc))

    items.sort(key=lambda x: (_ANALYZE_QUALITY_PRIORITY.get(x[0], 2), x[1]))

    context_parts = []
    total_chars = 0

    for quality, _, doc in items:
        if quality == "low":
            continue
        if total_chars >= _ANALYZE_TARGET_CHARS:
            break
        text = doc.strip()
        if text:
            context_parts.append(text)
            total_chars += len(text)

    if not context_parts:
        for _, _, doc in items:
            if total_chars >= _ANALYZE_TARGET_CHARS:
                break
            text = doc.strip()
            if text:
                context_parts.append(text)
                total_chars += len(text)

    context = "\n\n".join(context_parts)
    analysis = generate_document_analysis(context)

    return {
        "document_id": document_id,
        "filename": document.filename,
        "analysis": analysis,
    }


_NOTES_CATEGORY_LIMITS = {
    "tanım":               6,
    "kavram":              6,
    "örnek":               5,
    "yöntem / algoritma":  5,
    "formül":              4,
    "soru / problem":      5,
    "özet":                4,
    "genel":               4,
    "kaynakça / referans": 2,
}
_NOTES_CHUNK_MAX_CHARS = 400
_NOTES_TOTAL_MAX_CHARS = 23_000
# Seçim sırası: high → medium → unknown (eski PDF fallback) → low (son çare)
_QUALITY_PRIORITY: dict[str, int] = {"high": 0, "medium": 1, "unknown": 2, "low": 3}


@router.post("/{document_id}/notes")
def generate_notes(document_id: int, current_user: User = Depends(get_current_user)):
    db = SessionLocal()
    document = db.query(DocumentModel).filter(DocumentModel.id == document_id).first()
    db.close()

    if not document:
        raise HTTPException(status_code=404, detail="Belge bulunamadı")

    is_owner = int(document.uploaded_by) == int(current_user.id)
    is_public = document.visibility == "public"
    if not (is_owner or is_public):
        raise HTTPException(status_code=403, detail="Bu belgeye erişim yetkiniz yok")

    chroma_result = chroma_collection.get(
        where={"filename": document.filename},
        include=["documents", "metadatas"]
    )

    raw_docs = chroma_result.get("documents") or []
    raw_metas = chroma_result.get("metadatas") or []

    if not raw_docs:
        raise HTTPException(status_code=422, detail="Bu belge için henüz işlenmiş içerik bulunamadı.")

    # (quality, chunk_index, text) tuple'ları ile gruplama — kalite-öncelikli seçim için
    grouped: dict[str, list[tuple]] = {}
    for doc, meta in zip(raw_docs, raw_metas):
        m = meta or {}
        cat = m.get("chunk_category", "genel")
        quality = m.get("chunk_quality", "unknown")
        chunk_idx = int(m.get("chunk_index", 0))
        grouped.setdefault(cat, []).append((quality, chunk_idx, doc))

    context_by_category: dict[str, list[str]] = {}
    total_chars = 0

    for cat, limit in _NOTES_CATEGORY_LIMITS.items():
        items = grouped.get(cat, [])
        # Kalite önceliği birinci, aynı kalite içinde chunk_index sırası korunur
        items.sort(key=lambda x: (_QUALITY_PRIORITY.get(x[0], 2), x[1]))

        selected: list[str] = []

        # Pass 1 — high → medium → unknown; kategori limitine kadar (low atlanır)
        for quality, _, doc in items:
            if len(selected) >= limit:
                break
            if quality == "low":
                continue
            text = doc[:_NOTES_CHUNK_MAX_CHARS]
            if total_chars + len(text) > _NOTES_TOTAL_MAX_CHARS:
                break
            selected.append(text)
            total_chars += len(text)

        # Pass 2 — kategoride high/medium/unknown yoksa en fazla 1 low (son çare)
        if not selected:
            for quality, _, doc in items:
                if quality == "low":
                    text = doc[:_NOTES_CHUNK_MAX_CHARS]
                    if total_chars + len(text) <= _NOTES_TOTAL_MAX_CHARS:
                        selected.append(text)
                        total_chars += len(text)
                    break

        if selected:
            context_by_category[cat] = selected

    notes = generate_study_notes(context_by_category)

    return {"document_id": document_id, "filename": document.filename, "notes": notes}


@router.get("/")
def get_documents(current_user: User = Depends(get_current_user)):
    db = SessionLocal()

    docs = db.query(DocumentModel).filter(
        (DocumentModel.uploaded_by == current_user.id) |
        (DocumentModel.visibility == "public")
    ).all()

    db.close()
    return docs


@router.get("/mine")
def get_my_documents(current_user: User = Depends(get_current_user)):
    db = SessionLocal()

    docs = db.query(DocumentModel).filter(
        DocumentModel.uploaded_by == current_user.id
    ).all()

    db.close()
    return docs


@router.get("/public")
def get_public_documents(current_user: User = Depends(get_current_user)):
    db = SessionLocal()

    docs = db.query(DocumentModel).filter(
        DocumentModel.visibility == "public"
    ).all()

    db.close()
    return docs


@router.delete("/{document_id}")
def delete_document(document_id: int, current_user: User = Depends(get_current_user)):
    db = SessionLocal()

    document = db.query(DocumentModel).filter(DocumentModel.id == document_id).first()

    if not document:
        db.close()
        raise HTTPException(status_code=404, detail="Belge bulunamadı")

    is_owner = int(document.uploaded_by) == int(current_user.id)
    is_admin_deleting_public = bool(current_user.is_admin) and document.visibility == "public"

    if not (is_owner or is_admin_deleting_public):
        db.close()
        raise HTTPException(status_code=403, detail="Bu belgeyi silme yetkiniz yok")

    filename = document.filename

    try:
        chroma_results = chroma_collection.get(where={"filename": filename})
        ids_to_delete = chroma_results.get("ids", [])

        if ids_to_delete:
            chroma_collection.delete(ids=ids_to_delete)
    except Exception as e:
        db.close()
        raise HTTPException(status_code=500, detail=f"ChromaDB silme hatası: {str(e)}")

    file_path = os.path.join("uploads", filename)
    if os.path.exists(file_path):
        try:
            os.remove(file_path)
        except Exception as e:
            db.close()
            raise HTTPException(status_code=500, detail=f"Dosya silme hatası: {str(e)}")

    db.delete(document)
    db.commit()
    db.close()

    return {
        "message": "Belge başarıyla silindi",
        "deleted_document_id": document_id,
        "filename": filename
    }