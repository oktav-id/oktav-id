# SITEMAP — oktav.id Portfolio Website

Status: v2.0 · Diperbarui 2026-08-02

## 1. Daftar Route

| Route | Tipe | Sumber Data | Isi |
|---|---|---|---|
| `/` | Field tetap + CMS (ISR) | Global `HomeContent` + Projects (featured), AIVideos (featured), Experience, Skills, TechStack | Home — **bento grid**, struktur terkunci di kode |
| `/about` | CMS (ISR) — page builder | `Pages` (slug `about`) | Cerita lengkap, avatar, filosofi kerja |
| `/projects` | CMS (ISR) | Projects | Grid + filter + pagination |
| `/projects/[slug]` | CMS (ISR, dynamic) | Projects | Detail 1 project |
| `/ai-video` | CMS (ISR) | AIVideos | Grid + filter + modal embed |
| `/skills` | CMS (ISR) | Skills | Detail per kategori |
| `/blog` | CMS (ISR) | BlogPosts (published) | List + filter kategori + pagination |
| `/blog/[slug]` | CMS (ISR, dynamic) | BlogPosts | Detail artikel |
| `/blog/category/[slug]` | CMS (ISR, dynamic) | Categories + BlogPosts | **Baru** — arsip per kategori, bernilai SEO |
| `/blog/feed.xml` | Auto-generated | BlogPosts | **Baru** — RSS feed |
| `/geolab` | CMS (ISR) — page builder | `Pages` (slug `geolab`) | Placeholder "Coming Soon". **404 kalau `geolabEnabled` mati** |
| `/contact` | Statis + client form | Global `SiteSettings` | Form + kontak cepat |
| `/privacy-policy` | CMS (ISR) — page builder | `Pages` | Kebijakan privasi (wajib AdSense) |
| `/terms-of-service` | CMS (ISR) — page builder | `Pages` | Syarat & ketentuan |
| `/admin` | Payload Admin | — | Panel CMS. **`X-Robots-Tag: noindex`** |
| `/api/contact` | API Route | — | Handler form contact |
| `/api/preview` | API Route | — | Aktivasi `draftMode()`, divalidasi `PREVIEW_SECRET` |
| `/sitemap.xml` | Auto-generated | Semua route publik | SEO |
| `/robots.txt` | Auto-generated | — | Disallow `/admin`, `/api/*` |
| `*` (tidak dikenal) | `not-found.tsx` | — | **Baru** — Game Over, status 404 sungguhan |

**Catatan route catch-all:** `app/(site)/[slug]/page.tsx` menangkap semua path yang tidak cocok dengan route statis. Ia **wajib** memanggil `notFound()` kalau dokumen tidak ada atau `_status` bukan `published` — kalau tidak, URL salah ketik menghasilkan error 500, bukan 404.

---

## 2. Isi per Halaman

### `/` — Home (bento grid)

Struktur lengkap dan urutan per breakpoint ada di `DESIGN_SYSTEM.md` §2. Ringkasnya:

- **Baris 1:** Hero (player stats, headline, CTA, sprite game) · About Me · Tech Stack
- **Baris 2:** Featured Projects (3) · AI Video Portfolio (4)
- **Baris 3:** Experience · Skills Level · Get In Touch
- **Banner** "Press Start" (ungu) · **Footer** (navy, 3 hati, "WORLD 0-1")

Ini **bukan** tumpukan section vertikal full-width.

### `/about`
Disusun dari `ImageTextBlock` + `RichTextBlock` + `CTABlock` di admin panel. Susunan mengikuti apa yang diinput, bukan template tetap.

### `/projects`
Filter (All, Web App, Website, SaaS) — `ToggleGroup` desktop / `Select` mobile. Grid kartu dengan badge kategori berkode warna. Pagination.

### `/projects/[slug]`
Judul, kategori, deskripsi lengkap, badge tech stack, gallery, tombol "Visit Project" / "View UI Mockup", CTA → `/contact?ref=project&slug=[slug]`.

### `/ai-video`
Filter kategori, grid thumbnail dengan tombol play, klik → modal embed `youtube-nocookie.com`. CTA → `/contact?ref=video`.

### `/skills`
Breakdown per kategori (Frontend, Backend, Database, AI & Automation, Video Editing) dengan `name`, `level` (heart-bar), dan `description` per skill individual.

### `/blog`
List/grid artikel, filter kategori, pagination. **Tanpa search di v1.**

### `/blog/[slug]`
Judul, cover, tanggal, kategori, konten (font Inter 17–18px, max-width 65ch), related posts, share button.

### `/blog/category/[slug]`
Arsip per kategori dengan deskripsi kategori — halaman terpisah demi nilai SEO.

### `/geolab`
Headline konsep ArcGIS + AI, badge "Coming Soon" (field `badge` di dokumen `Pages`), `CTABlock` → `/contact?ref=geolab`. Mudah diperluas nanti tanpa halaman baru.

### `/contact`
Form (Nama, Email, Subjek, Pesan) dengan auto-template dari `?ref=project|video|geolab`, tombol WA, link sosial media, alamat email.

### `/privacy-policy` & `/terms-of-service`
Disusun dari `RichTextBlock`, editable dari admin tanpa bantuan developer. Privacy Policy **wajib** memuat: identitas & kontak pengendali data, dasar pemrosesan, jenis data (form contact, cookie GA4, cookie AdSense), retensi, hak pengguna dan cara menggunakannya, rujukan **UU PDP No. 27/2022**.

---

## 3. Navigasi Global

**Navbar:** Home, About, Projects, AI Video, Skills, Blog, GeoLab (badge), Contact, tombol "Let's Talk", toggle tema (ikon hati). Hamburger di bawah 1280px.

**Footer:** 3 hati (nyawa), copyright, tagline, link sosial media, link Privacy Policy & ToS, tombol WA, **"WORLD 0-1"** + bendera.

---

## 4. Catatan SEO

- `sitemap.xml` di-generate `app/sitemap.ts`, mencakup route statis + dynamic (Projects, BlogPosts, Categories, Pages), dengan `lastModified` dari `updatedAt` CMS.
- Sitemap ikut di-revalidate lewat hook Payload saat konten berubah.
- **Canonical URL** wajib di halaman dengan filter query param — kalau tidak, `/projects?cat=saas` bersaing dengan `/projects`.
- `robots.txt` disallow `/admin` dan `/api/*`. Tapi itu hanya *meminta* — `/admin` juga mengirim `X-Robots-Tag: noindex`.
- Detail JSON-LD, meta tags, dan RSS ada di `SEO_ANALYTICS.md`.
