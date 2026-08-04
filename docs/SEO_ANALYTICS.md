# SEO_ANALYTICS — oktav.id Portfolio Website

Status: v2.0 · Diperbarui 2026-08-02

---

## 1. Google Search Console

1. Verifikasi via **DNS TXT record** di Cloudflare (paling stabil, tidak tergantung file/kode).
2. Submit `sitemap.xml`.
3. Pantau Coverage report untuk halaman yang gagal ter-index.
4. Pantau Core Web Vitals report — selaras dengan target di §7.

## 2. Bing Webmaster Tools

1. Verifikasi lewat **import langsung dari GSC** (jauh lebih cepat).
2. Submit sitemap yang sama.

---

## 3. Meta Tags & OpenGraph

1. Template per halaman: `title`, `description`, `og:title`, `og:description`, `og:image`, `og:url`, `twitter:card`.
2. Halaman dinamis (Projects, Blog, Pages) generate otomatis dari field CMS — `seoTitle`/`seoDescription` sebagai override, fallback ke `title`/`excerpt`.
3. **OG image statis** di v1 (`public/assets/og/og-default.png`). OG dinamis ditunda ke v1.1.
4. **Canonical URL** wajib di setiap halaman lewat `alternates.canonical`. Kritis untuk halaman berfilter — tanpa itu `/projects?cat=saas` bersaing dengan `/projects` di mata Google.

---

## 4. Structured Data (JSON-LD)

> Bagian baru. Ini leverage SEO terbesar yang tersedia untuk portofolio + blog, dan biayanya hanya beberapa blok JSON.

| Halaman | Skema | Kenapa |
|---|---|---|
| `/` | `Person` + `WebSite` | Menghubungkan identitas Oktav ke Knowledge Graph Google — penting saat orang mencari namanya |
| `/blog/[slug]` | `BlogPosting` | Rich result dengan tanggal & author |
| `/projects/[slug]` | `CreativeWork` | |
| Semua halaman kedalaman ≥2 | `BreadcrumbList` | |

**`Person`** memuat: `name`, `jobTitle`, `url`, `sameAs` (GitHub, LinkedIn), `knowsAbout`.
**`BlogPosting`** memuat: `headline`, `datePublished`, `dateModified`, `author` → Person, `image`, `articleSection`.

Implementasi: komponen `<JsonLd />` di `components/seo/` yang merender `<script type="application/ld+json">`, di-generate dari field CMS yang sudah ada. **Nol field baru dibutuhkan.**

Validasi: lolos [Rich Results Test](https://search.google.com/test/rich-results).

---

## 5. Sitemap, Robots & RSS

1. **`sitemap.xml`** — `app/sitemap.ts`, mencakup route statis + dynamic (Projects, BlogPosts, Categories, Pages). `lastModified` diambil dari `updatedAt` CMS. Ikut di-revalidate lewat hook Payload saat konten berubah.
2. **`robots.txt`** — `app/robots.ts`. Izinkan semua halaman publik, **disallow** `/admin` dan `/api/*`.
3. **RSS `/blog/feed.xml`** — **baru**. Murah dibuat dan masih jalur distribusi nyata untuk konten teknis.

Catatan: `robots.txt` hanya *meminta* crawler tidak merayapi — ia tidak mencegah URL ter-index kalau ada backlink. Karena itu `/admin` juga mengirim header `X-Robots-Tag: noindex`.

---

## 6. Google Analytics 4 & Privasi

1. Property GA4, `Measurement ID` disimpan sebagai `NEXT_PUBLIC_GA4_MEASUREMENT_ID`.
2. Implementasi via `@next/third-parties/google` untuk loading optimal.
3. **Google Consent Mode v2 — wajib.** Default `denied` untuk `ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`. Setelah pengunjung menyetujui, `gtag('consent','update',...)`.

   Skrip consent **harus dimuat sebelum GA4**. Mudah kalau direncanakan, menyakitkan kalau ditambal belakangan. Tanpa Consent Mode v2, personalisasi iklan (dan sebagian pendapatan) untuk trafik EEA/UK dinonaktifkan Google.

4. **Banner consent punya tiga aksi**: Accept all / Reject all / Preferences. Tombol reject harus sama menonjolnya dengan accept.
5. **UU PDP No. 27/2022** berlaku untuk audiens utama (Indonesia). Kewajiban isi Privacy Policy ada di `SECURITY.md` §8.
6. Event tracking dasar: klik CTA "View Projects" / "Contact Me", submit form contact, klik tombol WA, klik play video AI.

---

## 7. Target Performa

Ini angka yang mengikat, menggantikan "Core Web Vitals baik" yang tidak bisa diuji.

| Metrik | Target | Diukur di |
|---|---|---|
| LCP | < 2.5s | Mobile |
| INP | < 200ms | Mobile |
| CLS | < 0.1 | Mobile |
| Lighthouse Performance | ≥ 90 | `/` dan `/blog/[slug]` |

**Risiko yang perlu dipantau:** tema pixel dengan banyak sprite + tiga font kustom membuat LCP mobile jadi titik rawan. Yang dipantau adalah skor mobile, bukan desktop.

Mitigasi yang sudah direncanakan: hanya Pixelify Sans yang di-`preload`, sprite memakai `unoptimized` dengan ukuran eksak, cache Cloudflare agresif untuk `/media/*` dan `/_next/static/*`.

---

## 8. Google AdSense

### Syarat sebelum submit

1. **Privacy Policy live** (`/privacy-policy`).
2. **`ads.txt`** di root domain.
3. **Minimal 6 artikel blog orisinal published.** Halaman portfolio/project saja biasanya dianggap kurang content-rich oleh review AdSense. Ini alasan Content Track (ROADMAP 4.11) berjalan paralel sejak Fase 4 — pekerjaan terlama di proyek ini.
4. Situs mobile-friendly dan navigasi jelas.
5. Konten orisinal, bukan scrape/duplikat.

### Setelah approve

1. Isi `NEXT_PUBLIC_ADSENSE_CLIENT_ID`.
2. **Utamakan penempatan di `/blog/*`.** Iklan di halaman portofolio menggerus kesan profesional dan bekerja melawan tujuan akuisisi klien — dua tujuan di PRD §2 yang saling bertegangan.
3. Pantau dampak ke CLS. Iklan adalah penyebab CLS paling umum, dan target < 0.1 tetap berlaku setelah iklan terpasang.
4. Perhatikan rasio iklan:konten (dibatasi kebijakan AdSense).

### Ekspektasi realistis

Pemasukan AdSense bergantung volume trafik organik, yang untuk portofolio pribadi baru butuh berbulan-bulan hingga bertahun-tahun untuk tumbuh signifikan. **Perlakukan sebagai tambahan, bukan sumber pemasukan utama.**

Catatan: **AdSense tidak memblokir go-live.** ROADMAP Fase 8 sengaja dipisah dari Fase 9 — situs live duluan, AdSense menyusul.

---

## 9. Checklist "SEO Ready"

- [ ] `sitemap.xml` valid, disubmit ke GSC & Bing
- [ ] Semua halaman punya meta title & description **unik**
- [ ] Canonical URL benar, termasuk di halaman berfilter
- [ ] JSON-LD lolos Rich Results Test
- [ ] RSS feed valid
- [ ] GA4 terpasang, event dasar tercatat (uji via DebugView)
- [ ] Consent Mode v2 aktif; reject benar-benar menghentikan tracking
- [ ] Banner consent berfungsi, preferensi tersimpan
- [ ] Privacy Policy live sebelum submit AdSense
- [ ] LCP < 2.5s, INP < 200ms, CLS < 0.1 di mobile
- [ ] Lighthouse Performance ≥ 90 di `/` dan `/blog/[slug]`
- [ ] `/admin` mengirim `X-Robots-Tag: noindex`
- [ ] `ads.txt` terpasang setelah AdSense di-setup
