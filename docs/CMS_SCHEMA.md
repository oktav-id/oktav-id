# CMS_SCHEMA — Payload CMS Collections

Status: v2.0 · Diperbarui 2026-08-02

> **Dokumen ini otoritatif untuk nama collection dan field.** Kalau `ARCHITECTURE.md` menyebut nama berbeda, dokumen ini yang menang.

## Aturan Global

1. **Storage media:** disk VPS `/var/lib/oktav/media` (bind mount ke container), disajikan Nginx di `/media/*`. **Bukan** R2 — R2 dibatalkan seluruhnya (DECISIONS D-08).
2. **Draft & versi:** semua collection konten memakai `versions: { drafts: true, autosave: { interval: 2000 } }` bawaan Payload. Payload menyediakan `_status` otomatis. **Tidak ada field `status` manual** — field select biasa tidak memberi autosave, riwayat, maupun rollback.
3. **Query frontend wajib memfilter `_status: 'published'`** kecuali saat `draftMode()` aktif. Kelalaian di sini menyebabkan draft bocor ke publik.
4. **Slug** di-generate otomatis dari `title` lewat hook `beforeChange`, dengan validasi uniqueness.
5. **Revalidasi:** setiap collection punya hook `afterChange` + `afterDelete` yang memanggil `revalidateTag()`/`revalidatePath()` untuk path terkait dan `/sitemap.xml`.
6. **Akses publik:** REST/GraphQL read-only (GET) untuk collection publik. Write hanya untuk admin terautentikasi. `Submissions` **tidak punya** endpoint publik sama sekali.

---

## 0. Collection: `Media` (upload-enabled)

> **Baru.** Sebelumnya tidak pernah didefinisikan padahal 6 field di collection lain merujuk padanya — blocker harfiah untuk Fase 3.

| Field | Tipe | Keterangan |
|---|---|---|
| `alt` | text **(required)** | **Wajib di level schema.** Ini satu-satunya cara komitmen aksesibilitas UX_FLOW §4.3 benar-benar ditegakkan |
| `caption` | text (opsional) | Ditampilkan di bawah gambar bila diisi |
| `filename`, `mimeType`, `filesize`, `width`, `height` | otomatis | Dari Payload |

**Konfigurasi upload:**

- `staticDir`: `/app/media` di dalam container (bind mount dari `/var/lib/oktav/media`)
- `imageSizes`: `thumbnail` 400w · `card` 800w · `full` 1600w
- `mimeTypes`: `image/jpeg`, `image/png`, `image/webp`
- `maxFileSize`: 5MB

**SVG sengaja TIDAK diizinkan.** SVG bisa memuat `<script>` dan Payload tidak mensanitasinya secara default. Semua sprite pixel-art bersifat statis di `public/assets/`, jadi upload SVG lewat CMS memang tidak dibutuhkan.

---

## 1. Collection: `Projects`

| Field | Tipe | Keterangan |
|---|---|---|
| `title` | text | Nama project |
| `slug` | text (unique, auto) | URL `/projects/[slug]` |
| `category` | select | `web-app`, `website`, `saas` — tetap select, terikat ke ikon & warna badge |
| `shortDescription` | textarea | Ditampilkan di card grid |
| `fullDescription` | richText | Halaman detail |
| `techStack` | array of text | Badge tech stack |
| `coverImage` | upload → `Media` | Gambar utama |
| `gallery` | array of upload → `Media` | Screenshot tambahan |
| `liveUrl` | text url (opsional) | Link project asli |
| `mockupUrl` | text url (opsional) | Link mockup bila tidak live publik |
| `featured` | checkbox | Tampil di Featured Projects Home |
| `order` | number | Urutan manual |
| `publishedDate` | date | Sorting |

Warna badge kategori didefinisikan di `DESIGN_SYSTEM.md` §3.3 — ungu (Web App), hijau (Website), biru (SaaS).

---

## 2. Collection: `AIVideos`

| Field | Tipe | Keterangan |
|---|---|---|
| `title` | text | Judul video |
| `category` | select | `ugc-ads`, `product-commercials`, `ai-animation`, `clay-animation` — tetap select |
| `description` | textarea | Deskripsi singkat |
| `embedUrl` | text url | YouTube (gunakan `youtube-nocookie.com` saat embed) |
| `thumbnail` | upload → `Media` | Opsional, fallback ke thumbnail YouTube |
| `featured` | checkbox | Tampil di Home |
| `order` | number | Urutan |

---

## 3. Collection: `BlogPosts`

| Field | Tipe | Keterangan |
|---|---|---|
| `title` | text | Judul artikel |
| `slug` | text (unique, auto) | URL `/blog/[slug]` |
| `category` | relationship → `Categories` | **Diubah dari select.** Memungkinkan tambah kategori tanpa redeploy dan arsip `/blog/category/[slug]` |
| `tags` | array of text | Tag bebas |
| `excerpt` | textarea | Card + fallback meta description |
| `content` | richText | Isi artikel |
| `coverImage` | upload → `Media` | Sampul |
| `author` | relationship → `Users` | Default Oktav |
| `publishedDate` | date | Tanggal publish |
| `seoTitle` | text (opsional) | Override SEO title |
| `seoDescription` | text (opsional) | Override meta description |

Draft/publish ditangani `_status` bawaan Payload, bukan field manual.

---

## 3b. Collection: `Categories` (baru)

| Field | Tipe | Keterangan |
|---|---|---|
| `name` | text | Mis. "Tutorial" |
| `slug` | text (unique, auto) | URL `/blog/category/[slug]` |
| `description` | textarea (opsional) | Untuk halaman arsip & meta description |
| `order` | number | Urutan di filter |

Seed awal: Tips & Trik, Tutorial, Berita.

---

## 4. Collection: `Experience`

| Field | Tipe | Keterangan |
|---|---|---|
| `role` | text | Mis. "Full Stack Developer (Freelance)" |
| `company` | text **(opsional)** | **Baru.** Sengaja opsional — mockup tidak menampilkannya untuk pekerjaan freelance |
| `companyUrl` | text url (opsional) | **Baru** |
| `period` | text | Mis. "2023 — Present" |
| `description` | textarea | Deskripsi singkat |
| `order` | number | Urutan di timeline |

---

## 5. Collection: `Skills`

> **Diperbaiki.** Versi lama tidak punya field `name` — schema-nya harfiah tidak bisa merender halaman yang dijanjikan `SITEMAP.md`.

| Field | Tipe | Keterangan |
|---|---|---|
| `name` | text **(required)** | **Baru.** Mis. "React", "PostgreSQL" |
| `category` | select | `frontend`, `backend`, `database`, `ai-automation`, `video-editing` |
| `level` | number (1–5) | Render heart-bar |
| `description` | textarea (opsional) | **Baru.** Hanya ditampilkan di `/skills`, tidak di Home |
| `icon` | upload → `Media` (opsional) | **Baru** |
| `order` | number | Urutan |

---

## 6. Collection: `TechStack`

Terpisah dari `Skills` — ini untuk grid logo di Home.

| Field | Tipe | Keterangan |
|---|---|---|
| `name` | text | Mis. "Next.js" |
| `iconSlug` | text | Referensi Simple Icons / Devicon |
| `order` | number | Urutan |

---

## 7. Collection: `Pages` (page builder)

Untuk About, Privacy Policy, Terms of Service, GeoLab. Home **tidak** memakai ini — lihat §8.

| Field | Tipe | Keterangan |
|---|---|---|
| `title` | text | Judul halaman |
| `slug` | text (unique) | `about`, `privacy-policy`, `terms-of-service`, `geolab` |
| `badge` | group (opsional) | **Baru** — `label` + `variant` (`info`/`warning`/`coming-soon`). Menggantikan `BadgeBlock` |
| `seoTitle` | text (opsional) | Override SEO |
| `seoDescription` | text (opsional) | Override meta description |
| `blocks` | blocks | Isi halaman |

### Tipe Block — dipangkas jadi 3

| Block | Field | Dipakai untuk |
|---|---|---|
| `RichTextBlock` | `content` (richText) | Paragraf naratif — inti About, Privacy Policy, ToS |
| `ImageTextBlock` | `image` (upload → Media), `text` (richText), `imagePosition` (left/right) | Foto + narasi |
| `CTABlock` | `text`, `buttonLabel`, `buttonUrl` | Ajakan aksi |

**Yang dihapus dan alasannya** (DECISIONS D-15 #13):

- `HeadingBlock` — richText Lexical sudah punya h2/h3 bawaan. Duplikasi fungsi.
- `DividerBlock` — sama, sudah ada di richText.
- `BadgeBlock` — diganti field `badge` di level dokumen, lebih sederhana dan tetap memenuhi kebutuhan "Coming Soon" GeoLab.
- `GalleryBlock` — ditunda sampai benar-benar ada foto untuk digalerikan.

Memangkas ini menghemat sekitar 40% beban ROADMAP 3.4 + 4.6. Arsitektur `BlockRenderer` membuat penambahan block baru nanti murah, jadi tidak ada pintu yang tertutup.

---

## 8. Global: `HomeContent`

Home tetap terstruktur (bukan page builder) karena layout bento-nya terikat presisi ke elemen visual game. Yang bisa diedit hanya teksnya.

| Field | Tipe | Keterangan |
|---|---|---|
| `heroHeadline` | text | "Hi! I'm Oktav" |
| `heroSubheadline` | textarea | "I build digital solutions and create engaging AI-powered videos." |
| `heroDescription` | textarea | Paragraf di bawah subheadline |
| `heroCtaPrimaryLabel` / `heroCtaPrimaryUrl` | text | "VIEW PROJECTS" |
| `heroCtaSecondaryLabel` / `heroCtaSecondaryUrl` | text | "CONTACT ME" |
| `playerLevel` / `playerExpCurrent` / `playerExpMax` | number | "LVL 30", "EXP 95/100" |
| `aboutPreviewText` | textarea | Teks kartu About Me di Home |
| `bannerText` | text | Teks banner ungu |
| `bannerCtaLabel` / `bannerCtaUrl` | text | "PRESS START" |
| `footerWorldLabel` | text | **Baru** — default `WORLD 0-1` (bukan `1-1`, lihat DECISIONS D-16) |

---

## 9. Collection: `Submissions`

> **Status berubah dari "opsional" jadi WAJIB** (DECISIONS D-15 #3).

| Field | Tipe | Keterangan |
|---|---|---|
| `name` | text | Nama pengirim |
| `email` | text | Email pengirim |
| `subject` | text | Auto-terisi sesuai `ref` |
| `message` | textarea | Isi pesan |
| `referenceType` | select | `general`, `project`, `video`, **`geolab`** |
| `referenceSlug` | text (opsional) | Slug terkait |
| `emailSent` | checkbox | **Baru** — status pengiriman Resend |
| `submittedAt` | date (auto) | Timestamp |
| `status` | select | `new`, `replied`, `archived` |

**Urutan penting di `/api/contact`:** validasi → **simpan ke `Submissions`** → kirim Resend → update `emailSent`. Kalau Resend gagal, pesannya tetap ada di admin dan lead tidak hilang senyap. Ini kegagalan paling mahal yang mungkin terjadi di situs yang tujuannya akuisisi klien.

**Retensi:** purge otomatis untuk record > 12 bulan (cron). "Dihapus manual berkala" dalam praktiknya berarti tidak pernah.

**Akses:** tidak ada endpoint publik. Hanya lewat admin panel.

---

## 10. Global: `SiteSettings`

| Field | Tipe | Keterangan |
|---|---|---|
| `siteName` | text | "oktav.id" |
| `tagline` | text | "Full Stack Dev & AI Video Editor" |
| `socialLinks` | group (github, linkedin, email) | Footer & Get In Touch |
| `whatsappNumber` | text | Link `wa.me` |
| `geolabEnabled` | checkbox | **Satu-satunya sumber kebenaran** untuk flag GeoLab. Env var `NEXT_PUBLIC_GEOLAB_ENABLED` dihapus (DECISIONS D-15 #2) |

Kalau `geolabEnabled` mati: item nav disembunyikan **dan** route `/geolab` mengembalikan `notFound()`. Menyembunyikan nav saja tidak cukup — halamannya tetap bisa diakses langsung dan ter-index Google.

---

## 11. Collection: `Users`

Bawaan Payload. Satu akun admin (Oktav) di tahap awal, tidak dibuka untuk registrasi publik.

| Field tambahan | Tipe | Keterangan |
|---|---|---|
| `name` | text | Ditampilkan di author box artikel |
| `avatar` | upload → `Media` (opsional) | |
| `bio` | textarea (opsional) | |

---

## 12. Catatan Implementasi

1. `payload generate:types` masuk ke script CI. Tanpa ini tipe CMS selalu basi dan alasan memilih TypeScript hilang.
2. Field `richText` memakai sanitasi bawaan Payload untuk mencegah XSS saat render.
3. Block di `Pages` di-render lewat satu komponen `<BlockRenderer />` yang memetakan tipe ke komponen di `components/blocks/`.
4. Route `[slug]/page.tsx` wajib memanggil `notFound()` kalau dokumen tidak ada **atau** `_status` bukan `published` (kecuali draftMode aktif).
