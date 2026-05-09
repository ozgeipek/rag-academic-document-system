# İSTE Akıllı Dijital Kütüphane — Frontend

React + Vite tabanlı frontend uygulaması. FastAPI backend'ine bağlanarak kullanıcı doğrulama, PDF yükleme, belge listeleme, silme, semantik arama ve yapay zekâ destekli soru-cevap özelliklerini sağlar.

## Kurulum

```bash
cd frontend
npm install
npm run dev
```

Uygulama varsayılan olarak `http://localhost:5173` adresinde açılır. Backend FastAPI sunucusunun `http://localhost:8000` üzerinde çalıştığı varsayılır; `/auth` ve `/documents` yolları otomatik olarak Vite dev server üzerinden proxy'lenir.

Farklı bir backend adresi kullanmak için `frontend/.env` dosyası oluşturup aşağıdaki değişkeni tanımlayabilirsiniz:

```
VITE_API_BASE=http://localhost:8000
```

## Klasör Yapısı

```
frontend/
├── public/                 # Logo SVG'leri ve statik varlıklar
├── src/
│   ├── components/
│   │   ├── dashboard/      # Dashboard'a özel bileşenler
│   │   ├── BrandHeader.*   # Üniversite kurumsal başlık
│   │   ├── Logo.jsx        # Logo bileşeni
│   │   └── ProtectedRoute.jsx
│   ├── context/            # AuthContext
│   ├── pages/              # Landing, Login, Register, Dashboard
│   ├── services/           # API istemcisi ve servisler
│   ├── styles/             # Global CSS ve tasarım token'ları
│   ├── App.jsx             # Route tanımları
│   └── main.jsx            # Uygulama giriş noktası
└── vite.config.js
```

## Backend Entegrasyonu

- `POST /auth/register` — kullanıcı kaydı
- `POST /auth/login` — OAuth2 form login (Bearer token döner)
- `GET /documents/` — erişilebilir belgeler
- `POST /documents/upload` — PDF yükleme
- `DELETE /documents/{id}` — belge silme
- `POST /documents/search` — seçili belgede semantik arama
- `POST /documents/chat` — seçili belgede soru-cevap

JWT token `localStorage` içinde `iste_library_token` anahtarıyla saklanır ve korumalı isteklerde `Authorization: Bearer` başlığı olarak iletilir.
