# RAG Tabanlı Akademik Belge Analiz Sistemi

Bu proje, kullanıcıların PDF belgeleri üzerinde yapay zekâ destekli analiz, arama ve soru-cevap işlemleri gerçekleştirmesini sağlayan RAG tabanlı bir web uygulamasıdır.

## Özellikler

- PDF yükleme
- Chunking işlemi
- Semantic search
- ChromaDB kullanımı
- Gemini API entegrasyonu
- Yapay zekâ destekli soru-cevap sistemi
- Kaynak gösterimi
- Ders notu oluşturma

## Kullanılan Teknolojiler

- React
- FastAPI
- Python
- JavaScript
- SQLite
- ChromaDB
- Gemini API

## Çalıştırma

Backend:

cd backend
uvicorn app.main:app --reload

Frontend:

cd frontend
npm install
npm run dev