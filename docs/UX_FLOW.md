# UX_FLOW — oktav.id Portfolio Website

Status: v2.0 · Diperbarui 2026-08-02

---

## 1. Peta Navigasi

```
Home
├── About                 (Pages · page builder)
├── Projects ──► Project Detail [slug]
├── AI Video
├── Skills
├── Blog ──► Blog Post [slug]
│           └── Category [slug]
├── GeoLab (Coming Soon · toggle dari CMS)
├── Contact
└── Privacy Policy · Terms of Service (footer)
```

**Navbar:** Home, About, Projects, AI Video, Skills, Blog, GeoLab (badge), Contact, tombol "Let's Talk", toggle tema (**ikon hati**).

Dengan GeoLab, nav jadi 8 item + tombol + toggle — terlalu sesak untuk lebar sedang. **Ambang hamburger diturunkan ke `<1280px`** (DESIGN_SYSTEM §2.2).

---

## 2. User Flow

### 2.1 Home
1. Mendarat di hero → dua CTA: **View Projects** atau **Contact Me**.
2. Kartu About Me → "More About Me" → `/about`.
3. Featured Projects → klik kartu → `/projects/[slug]`, atau "View All" → `/projects`.
4. AI Video Portfolio → klik thumbnail → modal embed, atau "View All" → `/ai-video`.
5. Experience / Skills Level → opsional ke `/skills`.
6. Banner "Press Start" → CTA sekunder.

> Home adalah **bento grid**, bukan scroll linear. Di desktop, About Me dan Tech Stack terlihat bersamaan dengan hero tanpa perlu scroll. Alur di atas menggambarkan urutan perhatian, bukan urutan scroll.

### 2.2 Projects
1. Grid semua project + filter kategori (All / Web App / Website / SaaS), client-side.
2. Klik kartu → detail: deskripsi, tech stack, gallery, tombol "Visit Project" / "View UI Mockup", CTA "Contact me about a similar project" → `/contact?ref=project&slug=[slug]`.
3. Pagination, bukan infinite scroll (lebih baik untuk SEO).

### 2.3 AI Video
1. Grid + filter kategori.
2. Klik thumbnail → modal embed (`youtube-nocookie.com`) agar user tidak keluar halaman.
3. CTA di bawah grid → `/contact?ref=video`.

### 2.4 Blog
1. List artikel + filter kategori. **Tanpa search di v1.**
2. Klik artikel → detail: konten, tanggal, kategori, related posts.
3. Halaman arsip kategori `/blog/category/[slug]`.

### 2.5 GeoLab
1. Placeholder: headline konsep ArcGIS + AI, badge "Coming Soon".
2. CTA "Notify me" → **`/contact?ref=geolab`**. Tidak ada form pengumpul email terpisah di v1.
3. Kalau `SiteSettings.geolabEnabled` mati: item nav hilang **dan** route mengembalikan 404.

### 2.6 Contact
1. Form: Nama, Email, Subjek (auto sesuai `?ref=`), Pesan.
2. Validasi client-side, lalu server-side.
3. Sukses → konfirmasi bertema game ("Quest Sent!") + opsi lanjut ke WhatsApp.
4. Gagal (rate limit / error) → pesan jelas + fallback tombol WA dan email langsung.

---

## 3. Perilaku Responsif

### 3.1 Urutan section Home berbeda antar breakpoint

> **Koreksi penting.** Versi lama dokumen ini menyatakan "urutan konten dipertahankan sama, bukan diacak". Mockup justru mengubahnya — dan itu keputusan yang benar. Dokumen ini yang salah.

| Desktop (≥1280px) | Tablet & HP (<1280px) |
|---|---|
| Baris 1: Hero · About Me · Tech Stack | 1. Hero |
| Baris 2: Featured Projects · AI Video | 2. About Me |
| Baris 3: Experience · Skills · Get In Touch | 3. **AI Video** |
| Banner · Footer | 4. **Tech Stack** |
| | 5. **Featured Projects** |
| | 6. Experience |
| | 7. Skills Level + Get In Touch |
| | 8. Banner · Footer |

Detail grid dan jumlah item per breakpoint ada di `DESIGN_SYSTEM.md` §2.

### 3.2 Komponen

| Elemen | Desktop (≥1280px) | Tablet/HP |
|---|---|---|
| Navbar | Horizontal penuh | Hamburger + drawer slide-in |
| Grid kartu | Bento multi-kolom | 1 kolom |
| Filter kategori | `ToggleGroup` horizontal | `Select` |
| Video embed | Modal terpusat | Modal fullscreen |
| Hero sprite | Lengkap | Diperkecil, sebagian disembunyikan agar tidak menutupi teks |
| CTA hero | Sejajar | Full width, ditumpuk |

> **Peringatan:** spesifikasi HP <768px belum pernah divalidasi ke desain visual — yang disebut "mockup mobile" sebenarnya tablet ~860px. Wajib dicek langsung di ROADMAP 2.7.

---

## 4. State Non-Happy Path

> Bagian baru. Semua flow sebelumnya hanya mengasumsikan jalur bahagia.

### 4.1 Empty state

Situs yang baru diluncurkan **akan** menampilkan grid kosong — dan grid kosong tanpa pesan terlihat seperti bug.

| Kondisi | Tampilan |
|---|---|
| Belum ada project | Sprite + "No quests available yet" + CTA ke Contact |
| Belum ada artikel | Sprite + "No entries in this world yet" |
| Filter tidak menghasilkan apa pun | "No results for this category" + tombol reset filter |

### 4.2 Error & loading

| Route/state | Perilaku |
|---|---|
| URL tidak dikenal | `not-found.tsx` bertema **Game Over**, tombol "Continue?" ke Home. **Wajib status 404 sungguhan**, bukan 200 |
| Dokumen `Pages` tidak ada atau masih draft | `notFound()` — bukan error 500 |
| Error runtime | `error.tsx` — pesan ramah, tombol retry, dilaporkan ke Sentry |
| Fetch CMS berjalan | `loading.tsx` dengan `Skeleton` |
| Form contact gagal | Pesan spesifik (rate limit vs error server) + fallback WA/email |

---

## 5. Aksesibilitas

1. Kontras **WCAG AA** (4.5:1 teks normal, 3:1 teks besar). Token teks terpisah dari token dekoratif — lihat `DESIGN_SYSTEM.md` §3.2. Divalidasi di ROADMAP **1.2**, bukan di fase akhir.
2. Tap target minimum 44×44px di mobile.
3. Gambar dekoratif `alt=""`. Gambar informatif wajib alt deskriptif — ditegakkan lewat field `alt` **required** di collection `Media`.
4. Navigasi penuh via keyboard, focus state jelas memakai `--color-focus-ring`.
5. `prefers-reduced-motion` menonaktifkan bobbing, scroll-reveal, dan animasi EXP bar.
6. Form: label eksplisit (bukan hanya placeholder), error terhubung via `aria-describedby`.
7. Filter memakai `ToggleGroup`/`Select`, **bukan** `DropdownMenu` — yang terakhir adalah menu perintah dan merusak semantik ARIA untuk pemilihan nilai.
8. Nav aktif tidak mengandalkan warna saja — garis bawah merah sesuai mockup.
9. Divalidasi otomatis dengan `@axe-core/playwright` di ROADMAP 9.5.

---

## 6. Micro-interaction

| Elemen | Interaksi | Feedback |
|---|---|---|
| Nav link aktif | Hover/active | Garis bawah merah + perubahan warna |
| Kartu project/video | Hover / tap | `translateY(-2px)` + shadow naik, 150–200ms |
| Tombol CTA | Hover / active | Hover naik 1px, active turun 1px (efek "ditekan") |
| Toggle tema | Klik | Transisi warna ~200ms, ikon hati berganti |
| Form submit | Klik | Loading spinner pixel → state sukses/gagal jelas |
| Filter kategori | Klik | Active state jelas, grid fade singkat |
| EXP bar | Masuk viewport | Fill 0 → nilai aktual, sekali saja |
| Coin | Idle | Bobbing translateY, pure CSS, infinite |

---

## 7. Referensi

`DESIGN_SYSTEM.md` (layout, token, komponen) · `CMS_SCHEMA.md` (struktur data) · `SITEMAP.md` (route) · `DECISIONS.md` (keputusan)
