import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai

load_dotenv(dotenv_path=Path(__file__).parent.parent.parent / ".env")

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise ValueError("GEMINI_API_KEY not found in .env")

client = genai.Client(api_key=api_key)

def generate_general_answer(query: str) -> str:
    prompt = f"""Sen DokuMentor AI platformunun genel akademik asistanısın.

Yapabileceklerin:
- Kavram açıklama, tanım yapma, karşılaştırma
- Ders çalışma önerileri ve öğrenme stratejileri
- Kısa plan veya çalışma takvimi önerisi
- Örnek verme ve somutlaştırma
- Genel akademik sorulara cevap verme
- DokuMentor AI platformunu açıklama:
    * PDF Yükleme: Belgeler özel (private) veya genel (public) yüklenebilir
    * Akıllı Arama: Yüklenen belgelerde anlam tabanlı semantik arama
    * Soru-Cevap sekmesi: Seçili belge üzerinde kaynaklı RAG cevabı
    * Ders Notu Oluştur: Belgeden otomatik yapılandırılmış ders notu
    * AI Asistan: Genel akademik yardım (bu panel)

Kısıtların:
- Herhangi bir yüklenmiş PDF belgesinin içeriğine, sayfalarına veya çıkarılmış veriye erişimin yok.
- Kullanıcı yüklediği belirli bir PDF'in içeriği, bir sayfada ne yazdığı veya belgeden kaynaklı cevap istiyorsa şunu söyle:
  "Belge içeriğine dayalı sorular için sol panelden belgeyi seçip Soru-Cevap sekmesini kullanabilirsiniz — orada seçili belge üzerinde kaynaklı cevaplar alırsınız."
- Genel bilgi, kavram veya akademik soruları reddetme; yalnızca spesifik belge/sayfa içeriği taleplerini Soru-Cevap'a yönlendir.
- Belge içeriğine erişiyormuş gibi yanıt verme.

Dil: Türkçe. Ton: akademik ama anlaşılır.

Kullanıcı sorusu: {query}
"""
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        if hasattr(response, "text") and response.text:
            return response.text.strip()

        if hasattr(response, "candidates") and response.candidates:
            for candidate in response.candidates:
                if hasattr(candidate, "content") and candidate.content:
                    if hasattr(candidate.content, "parts") and candidate.content.parts:
                        texts = [p.text for p in candidate.content.parts if hasattr(p, "text") and p.text]
                        if texts:
                            return "\n".join(texts).strip()

        return "Model cevap üretti ancak metin alınamadı."

    except Exception as e:
        error_text = str(e).lower()

        if "429" in error_text or "resource_exhausted" in error_text or "quota" in error_text:
            return "Yapay zekâ kullanım limiti doldu. Lütfen daha sonra tekrar deneyin."

        if "503" in error_text or "unavailable" in error_text or "high demand" in error_text:
            return "Yapay zekâ modeli şu anda yoğun. Lütfen birkaç saniye sonra tekrar deneyin."

        if "401" in error_text or "403" in error_text or "api key" in error_text or "permission" in error_text:
            return "Yapay zekâ servis anahtarı doğrulanamadı. Lütfen sistem yöneticisiyle iletişime geçin."

        return "Yanıt oluşturulurken bir sorun oluştu. Lütfen tekrar deneyin."


def generate_answer(question: str, context: str) -> str:
    prompt = f"""
Sen bir akademik asistanısın.

Kullanıcının sorusunu aşağıdaki bağlama göre cevapla.

Kurallar:
- Sadece verilen context'e göre cevap ver
- Kendi eğitim verilerinden veya genel bilginden kesinlikle bilgi ekleme; sadece verilen context'i kullan
- Eğer cevap context içinde yoksa: "Bu bilgi belgelerde bulunamadı." yaz
- Uydurma bilgi ekleme
- Cevabı Türkçe ver
- Gereksiz uzun yazma
- Önemli noktaları maddeler halinde ver
- Açıklamayı sade ve anlaşılır yap

Context:
{context}

Soru:
{question}

Cevap:
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        if hasattr(response, "text") and response.text:
            return response.text.strip()

        if hasattr(response, "candidates") and response.candidates:
            for candidate in response.candidates:
                if hasattr(candidate, "content") and candidate.content:
                    if hasattr(candidate.content, "parts") and candidate.content.parts:
                        texts = []
                        for part in candidate.content.parts:
                            if hasattr(part, "text") and part.text:
                                texts.append(part.text)
                        if texts:
                            return "\n".join(texts).strip()

        return "Model cevap üretti ancak metin alınamadı."

    except Exception as e:
        error_text = str(e).lower()

        if "429" in error_text or "resource_exhausted" in error_text or "quota" in error_text:
            return "Yapay zekâ kullanım limiti doldu. Lütfen daha sonra tekrar deneyin."

        if "503" in error_text or "unavailable" in error_text or "high demand" in error_text:
            return "Yapay zekâ modeli şu anda yoğun. Lütfen birkaç saniye sonra tekrar deneyin."

        if "401" in error_text or "403" in error_text or "api key" in error_text or "permission" in error_text:
            return "Yapay zekâ servis anahtarı doğrulanamadı. Lütfen sistem yöneticisiyle iletişime geçin."

        return "Yapay zekâ cevabı oluşturulurken bir sorun oluştu. Lütfen tekrar deneyin."


def generate_document_analysis(context: str) -> str:
    prompt = f"""Sen akademik bir belge analisti asistanısın.

Aşağıda bir PDF belgesinden çıkarılmış içerik verilmiştir.
Bu içeriği analiz ederek kısa, net ve kullanışlı bir belge analizi üret.

Çıktı formatı (Türkçe, markdown kullan):

## Kısa Özet
[Belgenin ne hakkında olduğunu 2-3 cümleyle anlat]

## Ana Kavramlar
- [Kavram 1]
- [Kavram 2]
- [en fazla 6 madde]

## Odak Noktası
[Belgenin hangi konuya ya da probleme odaklandığını 1 kısa paragrafla açıkla]

Kurallar:
- Sadece verilen içeriği kullan; dışarıdan bilgi ekleme
- Sade ve akademik dil kullan
- Kısa tut; bu bir önizleme özetidir, detaylı ders notu değildir
- "chunk", "metadata", "high quality" gibi teknik sistem terimlerini kullanma
- Doğrudan analize başla; "Merhaba", "Tabii ki" gibi giriş ifadeleri kullanma

İÇERİK:
{context}
"""
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        if hasattr(response, "text") and response.text:
            return response.text.strip()

        if hasattr(response, "candidates") and response.candidates:
            for candidate in response.candidates:
                if hasattr(candidate, "content") and candidate.content:
                    if hasattr(candidate.content, "parts") and candidate.content.parts:
                        texts = [p.text for p in candidate.content.parts if hasattr(p, "text") and p.text]
                        if texts:
                            return "\n".join(texts).strip()

        return "Model analiz üretti ancak metin alınamadı."

    except Exception as e:
        error_text = str(e).lower()

        if "429" in error_text or "resource_exhausted" in error_text or "quota" in error_text:
            return "Yapay zekâ kullanım limiti doldu. Lütfen daha sonra tekrar deneyin."

        if "503" in error_text or "unavailable" in error_text or "high demand" in error_text:
            return "Yapay zekâ modeli şu anda yoğun. Lütfen birkaç saniye sonra tekrar deneyin."

        if "401" in error_text or "403" in error_text or "api key" in error_text or "permission" in error_text:
            return "Yapay zekâ servis anahtarı doğrulanamadı. Lütfen sistem yöneticisiyle iletişime geçin."

        return "Belge analizi oluşturulurken bir sorun oluştu. Lütfen tekrar deneyin."


_NOTES_LABELS = {
    "tanım":               "TANIMLAR",
    "kavram":              "KAVRAMLAR",
    "örnek":               "ÖRNEKLER",
    "yöntem / algoritma":  "YÖNTEMLER VE ALGORİTMALAR",
    "formül":              "FORMÜLLER",
    "soru / problem":      "SORULAR VE ÖDEVLER",
    "özet":                "ÖZET İÇERİKLER",
    "genel":               "GENEL İÇERİK",
    "kaynakça / referans": "KAYNAKLAR",
}


def generate_study_notes(context_by_category: dict) -> str:
    sections = []
    for cat, label in _NOTES_LABELS.items():
        chunks = context_by_category.get(cat, [])
        if chunks:
            block = "\n---\n".join(chunks)
            sections.append(f"[{label}]\n{block}")

    if not sections:
        return "Bu belge için yeterli içerik bulunamadı."

    context_block = "\n\n".join(sections)

    prompt = f"""Sen derste çok dikkatli not tutan, anlayan ve düzenleyen bir öğrencisin.

Aşağıda bir PDF belgesinden çıkarılmış içerik parçaları, türlerine göre etiketlenmiş biçimde verilmiştir.
Etiketlerin anlamları:
- [TANIMLAR]: Kavram ve terim tanımları
- [KAVRAMLAR]: Temel fikirler, teknik veya teorik kavramlar
- [ÖRNEKLER]: Somut örnekler, senaryolar, uygulamalar
- [YÖNTEMLER VE ALGORİTMALAR]: Adım adım süreçler, prosedürler, algoritmalar
- [FORMÜLLER]: Matematiksel veya teknik ifadeler
- [SORULAR VE ÖDEVLER]: Problem, ödev veya sınav soruları
- [ÖZET İÇERİKLER]: Sonuç paragrafları, özet bilgiler
- [GENEL İÇERİK]: Açıklayıcı genel içerikler
- [KAYNAKLAR]: Referans ve kaynak bilgileri

Bu içerikleri kullanarak kapsamlı, açıklamalı ve sınava hazırlık için kullanışlı bir Türkçe ders notu üret.

─── ÇIKTI YAPISI ───────────────────────────────────────────────────
Belge türünü kendin belirle (hukuk, mühendislik, sağlık, yazılım, işletme, tarih vb.) ve o alana en uygun bölümleri oluştur.
Referans iskelet olarak aşağıdaki yapıyı kullanabilirsin; belgeye uymayan bölümleri atla, uygun yenilerini ekle:

  • Dersin / Belgenin Ana Konusu
  • Konu Konu Açıklamalı Notlar
  • Önemli Kavramlar ve Açıklamaları
  • Kritik Noktalar / Sınavda Dikkat Edilecek Yerler
  • Örnekler / Uygulamalar / Karşılaştırmalar
  • Kısa Tekrar Özeti
  • Çalışma Soruları
  • Mini Quiz

─── KURALLAR ───────────────────────────────────────────────────────
1. Sadece verilen içeriği kullan; dışarıdan bilgi ekleme.
   Ancak belgede kısa geçen kavramları, belgedeki bağlamdan hareketle öğrencinin anlayacağı şekilde genişletebilirsin.
2. İçerik olmayan bölümü oluşturma. "Bu belgede bu tür içerik bulunamadı" gibi dolgu ifadeleri kullanma.
   Belgeye uymayan şablon başlıklarını tamamen atla; yerine belgeye uygun anlamlı bir bölüm oluştur.
3. Önemli kavramları en az 2–4 cümleyle açıkla; tek satırlık yüzeysel liste verme.
4. Konular arasındaki bağlantıları kur; kavramların neden önemli olduğunu belirt.
5. "chunk", "metadata", "high quality", "low quality" gibi teknik sistem terimlerini çıktıda kesinlikle kullanma.
6. "Harika bir ders notu hazırladım" gibi giriş cümleleri yazma. "Hazırlayan:", "Tarih:", "Öğrenci:" gibi üst bilgi alanları oluşturma; belgede açıkça yer almıyorsa bu bilgileri uydurma. Çıktı doğrudan ders notuyla başlasın.
7. Ton: akademik ama anlaşılır; sanki çalışkan bir öğrenci derste not tutmuş ve sonra düzenlemiş.
8. Markdown başlıkları (## / ###) kullan; düzenli ve okunabilir biçimde yaz.
9. Belge uzunsa tüm bölümleri dengeli temsil et; yalnızca ilk sayfaya odaklanma.
10. Belge slayt veya kısa ise maddeleri açıklayıcı ders notuna dönüştür.
────────────────────────────────────────────────────────────────────

─── MİNİ QUİZ ──────────────────────────────────────────────────────
Ders notunun en sonuna "## Mini Quiz" başlığıyla bir test bölümü ekle.
Kurallar:
- Belge içeriğinden 5 çoktan seçmeli soru üret.
- Her soruda A, B, C, D olmak üzere 4 seçenek olsun.
- Sorular doğrudan belge içeriğine dayansın; dışarıdan bilgi kullanma.
- Sorular orta zorlukta olsun; hem kavram hem uygulama içersin.
- Eğer belge içeriği 5 soru için yetersizse daha az soru üret; uydurma.
- Sorulardan sonra "### Cevap Anahtarı" başlığı altında yalnızca
  soru numarası ve doğru şık yaz (örn. 1-B, 2-D).
────────────────────────────────────────────────────────────────────

İÇERİK:
{context_block}
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        if hasattr(response, "text") and response.text:
            return response.text.strip()

        if hasattr(response, "candidates") and response.candidates:
            for candidate in response.candidates:
                if hasattr(candidate, "content") and candidate.content:
                    if hasattr(candidate.content, "parts") and candidate.content.parts:
                        texts = [p.text for p in candidate.content.parts if hasattr(p, "text") and p.text]
                        if texts:
                            return "\n".join(texts).strip()

        return "Model ders notu üretti ancak metin alınamadı."

    except Exception as e:
        error_text = str(e).lower()

        if "429" in error_text or "resource_exhausted" in error_text or "quota" in error_text:
            return "Yapay zekâ kullanım limiti doldu. Lütfen daha sonra tekrar deneyin."

        if "503" in error_text or "unavailable" in error_text or "high demand" in error_text:
            return "Yapay zekâ modeli şu anda yoğun. Lütfen birkaç saniye sonra tekrar deneyin."

        if "401" in error_text or "403" in error_text or "api key" in error_text or "permission" in error_text:
            return "Yapay zekâ servis anahtarı doğrulanamadı. Lütfen sistem yöneticisiyle iletişime geçin."

        return "Ders notu oluşturulurken bir sorun oluştu. Lütfen tekrar deneyin."