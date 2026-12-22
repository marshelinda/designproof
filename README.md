# DesignProof AI — Design Request & Approval System

**DesignProof AI** adalah aplikasi web statis (frontend-only) untuk mengelola alur kerja permintaan desain dari awal hingga persetujuan akhir — mulai dari pembuatan brief otomatis dengan AI, perbandingan versi desain, pelacakan kuota revisi, hingga notifikasi email otomatis.

## ✨ Fitur Utama

- **Autentikasi & Role-Based Access** — Login & Register terintegrasi dengan **Supabase** (password di-hash dengan **SHA-256** + fallback `CryptoJS`), mendukung role **Requester**, **Designer**, dan **Admin**.
- **AI Brief Builder** — Menyusun brief desain dinamis berdasarkan judul proyek, lengkap dengan perhitungan **Skor Kualitas Brief**.
- **Dashboard Berbasis Role** — Tampilan Requester/Admin berfokus pada *approval* dan *request tracker*, sedangkan Designer berfokus pada antrean prioritas berdasarkan tenggat waktu terdekat.
- **Workspace Desain** — Mendukung tampilan **Galeri** dan **Tabel** serta aksi Edit/Hapus brief sesuai hak akses.
- **Review & Compare** — Perbandingan versi desain dengan mode **Side-by-Side**, **Before/After Slider**, **Snap Grid**, **Feedback Pins**, dan modal **Expand Preview** (mendukung tautan Figma, Canva, Adobe Express, Illustrator, Photoshop, Penpot, dll.).
- **Kuota & Riwayat Revisi** — Pembatasan kuota revisi (*Major* maks. 1x, *Minor* maks. 3x) yang otomatis tercatat di halaman **Riwayat (History)**.
- **Notifikasi In-App & Email** — Lonceng notifikasi terfilter per role serta pengiriman email otomatis via **EmailJS**.

## 🛠️ Teknologi yang Digunakan

- **Frontend:** HTML5, Tailwind CSS (CDN), Modular Vanilla JavaScript (ES Modules)
- **Database & Auth:** Supabase
- **Notifikasi Email:** EmailJS
- **Keamanan:** SHA-256 / CryptoJS
- **Deployment:** Vercel 

## 📁 Struktur Proyek

```text
├── index.html
├── manifest.json
├── css/
│   └── styles.css
└── js/
    ├── app.js
    ├── config/
    │   ├── i18n.js
    │   └── platforms.js
    ├── components/
    │   ├── auth.js
    │   ├── briefBuilder.js
    │   ├── dashboard.js
    │   ├── history.js
    │   ├── modals.js
    │   ├── navbar.js
    │   ├── reviewCompare.js
    │   └── workspace.js
    └── services/
        ├── aiBriefService.js
        ├── designIntegrations.js
        ├── storage.js
        └── supabaseService.js
```