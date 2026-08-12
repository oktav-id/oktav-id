# ROADMAP — oktav.id Portfolio Website

Status: v2.0 · Diperbarui 2026-08-02

Setiap task punya **alasan** ("kenapa") dan **acceptance criteria** ("selesai jika"). Urutan dalam satu fase sekuensial kecuali ditandai *(paralel)*.

> **Untuk Claude Code:** kolom "Selesai jika" bukan hiasan. Jangan lanjut ke task berikutnya sebelum kondisinya benar-benar terpenuhi dan terverifikasi. Task tanpa kondisi terminasi membuat sesi berkeliaran dan memboroskan token.

---

## Fase 0 — Fondasi Proyek

| # | Task | Kenapa | Selesai jika |
|---|---|---|---|
| 0.1 | Inisialisasi repo GitHub **publik**, branch `main` + `dev`, Conventional Commits | Single source of truth + riwayat & rollback | Repo ada, dua branch ada, README minimal ter-commit |
| 0.2 | Scaffold **Next.js 15 + Payload 3 + TypeScript + Tailwind v4 + pnpm** sekaligus | Payload 3 butuh route group `(payload)`, `withPayload()`, dan struktur `app/` tertentu. Menambahkannya di Fase 3 mengubah task rutin jadi migrasi berisiko | `pnpm dev` jalan, `/admin` Payload tampil, `.nvmrc` + field `packageManager` ada |
| 0.3 | Commit `docs/` (14 dokumen) + `CLAUDE.md` + `ui-png/` | Konteks penuh tersedia sejak awal tanpa perlu dijelaskan ulang tiap sesi | Semua file ada di repo, `CLAUDE.md` di root |
| 0.4 | Setup `.env.example` sesuai ENV_SETUP.md | Standarisasi nama variabel sejak awal | Semua variabel di ENV_SETUP ada, tanpa nilai asli, `.env*` di `.gitignore` |
| 0.5 | Install & konfigurasi shadcn/ui (style `new-york`, Tailwind v4) | Fondasi komponen sebelum bangun UI apa pun | `pnpm dlx shadcn add button` berhasil dan komponennya ter-render |
| 0.6 | Buat `Dockerfile` multi-stage + `docker-compose.yml` + `.dockerignore`, set `output: 'standalone'` | Menyelesaikan masalah binary `sharp` Windows→Linux, dan build tidak boleh di VPS 2GB | `docker build` di PC berhasil, image < 400MB, container jalan di `127.0.0.1:3000` |
| 0.7 | Setup GHCR, push image pertama | Distribusi image tanpa upload 300MB tiap deploy | Image tampil di GHCR, `docker pull` dari VPS berhasil |
| 0.8 | Provision VPS: swap 2GB, PostgreSQL via `apt`, Node, Docker, hardening SECURITY §9 | Fondasi server sebelum ada yang di-deploy | SSH key-only jalan, ufw aktif, `psql` bisa diakses lokal, swap terlihat di `free -h` |
| 0.9 | Deploy "Hello World" ke VPS: Nginx (aaPanel) → container, domain + Cloudflare proxy + Origin Cert | Validasi seluruh pipeline sebelum menambah kompleksitas. Isu DNS/SSL butuh waktu — selesaikan duluan | `https://oktav.id` mengembalikan 200 dengan sertifikat valid, SSL mode Full (strict), Nginx log menampilkan IP asli pengunjung |
| 0.10 | GitHub Actions: `tsc --noEmit`, eslint, `next build`, `pnpm audit`, `gitleaks` | Mencegah build rusak dan secret bocor — wajib karena repo publik | PR memicu workflow, semua check hijau |

---

## Fase 1 — Design System & Komponen Dasar

| # | Task | Kenapa | Selesai jika |
|---|---|---|---|
| 1.1 | Setup 2 font via `next/font`: Departure Mono (self-hosted), Inter | Tipografi memengaruhi semua komponen — harus siap duluan. Direvisi 2026-08-12: DESIGN_SYSTEM.md v3.0 (hasil validasi prototipe D-12b) menggantikan Press Start 2P/Pixelify Sans dengan Departure Mono untuk seluruh isi & chrome, Inter untuk nav/tagline | Keduanya ter-render, Inter subset latin, Departure Mono di-self-host dari `public/fonts/` |
| 1.2 | Definisikan token warna di `@theme` (Tailwind v4) sesuai DESIGN_SYSTEM §3, **lalu validasi kontras** | Semua komponen mereferensikan token ini. Menemukan warna aksen gagal kontras setelah situs jadi adalah refactor terburuk yang bisa dihindari | Tidak ada hex hardcode (verifikasi: `grep -r "#[0-9a-fA-F]\{6\}" src/components` kosong) **dan** semua pasangan teks/background lolos ≥4.5:1 — khususnya headline merah di atas `--color-bg-sky` |
| 1.3 | Setup `next-themes` + `ThemeToggle` (**ikon hati**, sesuai mockup) | Dark mode bagian dari komponen sejak awal, bukan tempelan | Toggle mengubah seluruh warna, preferensi tersimpan, default ikut sistem |
| 1.4 | Komponen dasar: `Button`, `Card`, `Badge` dengan radius & shadow DESIGN_SYSTEM §4 | Paling sering dipakai — dibangun & diuji sebelum dipakai berulang | Sudut membulat & shadow lembut sesuai mockup, bukan sudut tajam |
| 1.5 | `Navbar` + `MobileDrawer` (ambang hamburger `<1280px`) | Muncul di semua halaman; navigasi harus bisa diuji sebelum halaman lain dibangun | Nav horizontal ≥1280px, drawer di bawahnya, tidak ada overflow di 320px |
| 1.6 | `Footer` (navy, 3 hati, **"WORLD 0-1"**) | Elemen global | Sesuai mockup, teks "WORLD 0-1" bukan "1-1" |
| 1.7 | Komponen `components/game/` + import asset prioritas tinggi | Semua sprite hanya lewat lapisan ini, supaya penggantian asset nanti nol perubahan kode | Sprite tampil tajam (`image-rendering: pixelated`), tidak ada `<img>` sprite di luar `game/` |
| 1.8 | `not-found.tsx` (Game Over), `error.tsx`, `global-error.tsx`, `loading.tsx` | Route catch-all Fase 4 akan menangkap semua URL salah ketik — tanpa ini jadi error 500, bukan 404 | URL acak mengembalikan **status 404** (bukan 200/500) dengan halaman bertema |

---

## Fase 2 — Home & About (data dummy)

| # | Task | Kenapa | Selesai jika |
|---|---|---|---|
| 2.1 | Bangun **struktur bento grid** Home sesuai DESIGN_SYSTEM §2 | Ini yang paling menentukan mirip-tidaknya dengan mockup. Bukan tumpukan section vertikal | Layout 3 baris sesuai §2.1 di ≥1280px, urutan tablet sesuai §2.2 |
| 2.2 | `HeroSection` (player stats, EXP bar, headline, CTA, sprite) | First impression — validasi arah desain sebelum lanjut | Cocok dengan mockup di 1440px dan 860px, tanpa horizontal scroll di 320px, CLS < 0.1 |
| 2.3 | Animasi EXP bar (fill saat masuk viewport) via IntersectionObserver | Diuji sejak dini untuk tahu dampaknya ke performa | Fill sekali saja, nonaktif saat `prefers-reduced-motion` |
| 2.4 | Kartu `AboutMe`, `TechStack`, `FeaturedProjects`, `AIVideo`, `Experience`, `SkillsLevel`, `GetInTouch` (data dummy) | UI selesai tanpa menunggu backend | Semua kartu sesuai mockup, jumlah item per breakpoint sesuai §2.4 |
| 2.5 | Banner "PRESS START" (ungu) + `Collapsible` "MORE SKILLS" | Elemen mockup yang sebelumnya tidak terdokumentasi | Warna ungu dari token `--color-bg-banner`, collapsible berfungsi |
| 2.6 | Layout dasar `/about` dan `/skills` (konten sementara hardcode) | `/about` akan disambungkan ke page builder di Fase 4 | Halaman ter-render, navigasi dari Home bekerja |
| 2.7 | **QA responsif** di 320 / 375 / 768 / 860 / 1280 / 1440px | Checkpoint sebelum bug menumpuk. **Spesifikasi HP belum pernah divalidasi visual** — ini momen mengeceknya | Tidak ada horizontal scroll di lebar mana pun, tap target ≥44px, urutan section sesuai §2.2/§2.3 |

---

## Fase 3 — Collection Payload

| # | Task | Kenapa | Selesai jika |
|---|---|---|---|
| 3.1 | Hubungkan Payload ke PostgreSQL VPS | Payload sudah ter-scaffold sejak 0.2, tinggal koneksi | `payload migrate` berhasil, admin bisa login |
| 3.2 | Collection **`Media`** (alt required, tanpa SVG, `staticDir` ke bind mount) | Enam field di collection lain merujuk padanya — blocker harfiah | Upload gambar berhasil, file muncul di `/var/lib/oktav/media` di host, `alt` tidak bisa dikosongkan |
| 3.3 | Collection `Projects`, `AIVideos`, `BlogPosts`, `Categories` | Kompleksitas tertinggi — diprioritaskan | Semua field sesuai CMS_SCHEMA, slug auto-generate, uniqueness tervalidasi |
| 3.4 | Collection `Experience`, `Skills` (dengan `name`!), `TechStack` | Menggantikan data dummy Fase 2 | Field `name` di `Skills` ada dan required |
| 3.5 | Collection `Pages` + **3 block** (`RichTextBlock`, `ImageTextBlock`, `CTABlock`) + field `badge` | Dipangkas dari 7 block — menghemat ±40% beban fase ini dan 4.6 | Tiga block bisa ditambah/diurutkan dari admin |
| 3.6 | Collection `Submissions` + `Users` (name, avatar, bio) | `Submissions` wajib, bukan opsional | Tidak ada endpoint publik yang bisa membacanya |
| 3.7 | Global `HomeContent` + `SiteSettings` (`geolabEnabled`) | Data Home dan lintas halaman | Semua field CMS_SCHEMA §8 & §10 ada |
| 3.8 | Aktifkan `versions: { drafts: true, autosave }` di semua collection konten | Field `status` manual tidak memberi autosave, riwayat, maupun rollback | Draft tersimpan otomatis, riwayat versi terlihat, rollback bekerja |
| 3.9 | **Setup backup otomatis** + uji restore sekali | Harus ada **sebelum** konten asli pertama masuk. Di VPS tidak ada jaring pengaman bawaan | Cron jalan, file muncul di `/var/backups/oktav`, PC berhasil menarik salinan, **restore terbukti bekerja**, healthchecks.io menerima ping |
| 3.10 | Terapkan access control SECURITY §6 | Dilakukan sebelum data asli masuk | Collection publik read-only, `Submissions` tertutup |
| 3.11 | `payload generate:types` masuk script + CI | Tanpa ini tipe CMS selalu basi dan alasan memilih TypeScript hilang | `payload-types.ts` ter-generate, CI gagal kalau tipe basi |
| 3.12 | Input data awal tiap collection + 1 dokumen `Pages` (slug `about`) | Untuk pengujian integrasi Fase 4 | Minimal 3 project, 4 video, 2 artikel, 1 halaman |

---

## Fase 4 — Integrasi CMS ke Frontend

| # | Task | Kenapa | Selesai jika |
|---|---|---|---|
| 4.1 | Ganti data dummy Home dengan fetch Payload (ISR) | Menyambungkan UI matang dengan data nyata — debugging lebih mudah kalau tidak dua masalah sekaligus | Home menampilkan data CMS, tampilan tidak berubah dari Fase 2 |
| 4.2 | Hook revalidasi on-demand di semua collection | Time-based saja berarti update baru muncul sejam kemudian | Ubah judul di admin → muncul di frontend **< 10 detik** tanpa redeploy |
| 4.3 | `/projects` (grid + filter `ToggleGroup` desktop / `Select` mobile) + pagination | Halaman sepenuhnya data-driven | Filter bekerja, pagination bekerja, canonical URL benar saat difilter |
| 4.4 | `/projects/[slug]` | Bergantung 4.3 agar link dari grid bisa diuji | Detail tampil, CTA ke `/contact?ref=project&slug=...` bekerja |
| 4.5 | `/ai-video` (grid + filter + modal embed `youtube-nocookie`) | Pola sama dengan Projects | Modal fullscreen di HP, terpusat di desktop |
| 4.6 | `/blog`, `/blog/[slug]`, `/blog/category/[slug]` | Collection paling kompleks — dikerjakan setelah pola CMS stabil | Artikel tampil, kategori bekerja, related posts muncul |
| 4.7 | `<BlockRenderer />` + 3 komponen block + route catch-all `[slug]` | Dibangun di atas pola fetch yang sudah terbukti | Halaman `about` dari CMS ter-render; URL tidak dikenal → **404**, bukan 500 |
| 4.8 | Migrasi konten `/about` dari hardcode ke dokumen `Pages` | Uji end-to-end page builder | `/about` sepenuhnya dari CMS, hardcode dihapus |
| 4.9 | Empty state: belum ada project / belum ada artikel / filter kosong | Situs baru **akan** menampilkan grid kosong — tanpa pesan itu terlihat seperti bug | Ketiga kondisi menampilkan pesan bertema, bukan area kosong |
| 4.10 | Draft preview: `/api/preview` + filter `_status` di semua query | Kelalaian di sini menyebabkan draft bocor ke publik | Draft **tidak** terlihat publik, tapi terlihat lewat link preview |
| 4.11 | *(Paralel, mulai di sini)* **Content Track** — mulai menulis artikel | Jalur kritis AdSense yang sebelumnya tersembunyi sebagai anak kalimat | Minimal 2 dari 6 artikel published saat Fase 7 dimulai |

---

## Fase 5 — Form Contact & Email

| # | Task | Kenapa | Selesai jika |
|---|---|---|---|
| 5.1 | UI form `/contact` sesuai UX_FLOW | UI dulu agar kontrak data jelas sebelum backend | Label eksplisit, error via `aria-describedby`, validasi client-side |
| 5.2 | Query param `?ref=project\|video\|geolab` untuk template pesan | Bergantung CTA dari Fase 4 | Subjek terisi otomatis sesuai asal halaman |
| 5.3 | `/api/contact` + Resend (subdomain `send.oktav.id`) | Backend setelah UI, agar field-nya sudah pasti | Email masuk Gmail < 60 detik, **`Reply-To` = email pengunjung** |
| 5.4 | Simpan ke `Submissions` **sebelum** kirim email | Kalau Resend gagal, lead tidak hilang senyap — kegagalan paling mahal untuk situs akuisisi klien | Matikan API key Resend → submit → record tetap masuk `Submissions` dengan `emailSent: false` |
| 5.5 | Turnstile + honeypot + rate limiting | Form contact target spam paling umum — diterapkan sebelum dianggap selesai | Submit ke-6 dalam 1 jam ditolak dengan pesan jelas; submit tanpa token Turnstile ditolak; rate limit membaca **IP asli**, bukan IP Cloudflare |
| 5.6 | *(Paralel)* Cloudflare Email Routing + DNS Resend (SPF, DKIM, **DMARC**) | Tanpa DMARC, email domain baru sering masuk spam. Subdomain mencegah tabrakan MX | `contact@oktav.id` masuk Gmail; skor mail-tester ≥ 9/10 |
| 5.7 | Tombol WA di Contact & Footer | Pelengkap sederhana | Link `wa.me` membuka WhatsApp dengan nomor benar |
| 5.8 | Sentry + uptime monitoring + purge `Submissions` > 12 bulan | Tanpa ini, kegagalan senyap tidak pernah diketahui | Error uji muncul di Sentry; uptime monitor aktif; cron purge terjadwal |
| 5.9 | Test Playwright: happy path form contact + navigasi utama | Dua alur paling kritis — bukan lebih | Kedua test hijau di CI |

---

## Fase 6 — GeoLab

| # | Task | Kenapa | Selesai jika |
|---|---|---|---|
| 6.1 | Item nav "GeoLab" + badge "Coming Soon" | Nav diupdate setelah halaman inti selesai agar urutan final jelas | Nav tetap tidak sesak (drawer aktif < 1280px) |
| 6.2 | Dokumen `Pages` slug `geolab` lewat admin (headline, field `badge`, `CTABlock` → `/contact?ref=geolab`) | Route dan BlockRenderer sudah ada dari Fase 4 — tidak butuh kode baru | Halaman tampil tanpa satu baris kode baru |
| 6.3 | Flag `SiteSettings.geolabEnabled` | Bisa dimatikan dari admin tanpa redeploy | Flag mati → item nav hilang **dan** `/geolab` mengembalikan **404** |

---

## Fase 7 — Halaman Pendukung & SEO

| # | Task | Kenapa | Selesai jika |
|---|---|---|---|
| 7.1 | Dokumen `Pages`: `privacy-policy` + `terms-of-service` | Prasyarat AdSense. Memakai page builder yang sama, bukan halaman kode baru | Privacy Policy memuat semua poin SECURITY §8.4 (UU PDP) |
| 7.2 | Meta tags dinamis per halaman + **canonical URL** | Canonical wajib begitu ada filter query param, kalau tidak `/projects?cat=saas` bersaing dengan `/projects` | Semua halaman punya title & description unik; canonical benar di halaman terfilter |
| 7.3 | **JSON-LD**: Person + WebSite, BlogPosting, CreativeWork, BreadcrumbList | Leverage SEO terbesar untuk portofolio + blog, biayanya hanya beberapa blok JSON | Lolos Rich Results Test Google |
| 7.4 | `sitemap.xml` + `robots.txt` + **RSS** `/blog/feed.xml` | Butuh semua route final agar sitemap akurat | Sitemap memuat semua route publik termasuk dynamic; `robots.txt` disallow `/admin` & `/api/*`; feed valid |
| 7.5 | Security headers + CSP **Report-Only** | CSP + AdSense hampir selalu butuh iterasi — jangan langsung enforce | Header terlihat di response; laporan CSP dikumpulkan tanpa memblokir apa pun |
| 7.6 | Uji Core Web Vitals & optimasi | Performa buruk berdampak ke ranking dan pendapatan | **LCP < 2.5s, INP < 200ms, CLS < 0.1** di mobile; Lighthouse Performance ≥ 90 di `/` dan `/blog/[slug]` |

---

## Fase 8 — Analytics & Monetisasi *(tidak memblokir go-live)*

| # | Task | Kenapa | Selesai jika |
|---|---|---|---|
| 8.1 | GA4 + **Consent Mode v2** + banner tiga aksi | Skrip consent wajib dimuat sebelum GA4 — mudah kalau direncanakan, menyakitkan kalau ditambal | Default `denied`; event tercatat di DebugView setelah consent; reject benar-benar menghentikan tracking |
| 8.2 | Verifikasi Google Search Console (DNS TXT) + submit sitemap | Butuh sitemap live | Domain terverifikasi, sitemap diterima tanpa error |
| 8.3 | *(Paralel)* Bing Webmaster Tools (import dari GSC) | Lebih cepat daripada verifikasi terpisah | Domain terverifikasi |
| 8.4 | Submit AdSense — **setelah minimal 6 artikel published** | Halaman portfolio saja biasanya dianggap kurang content-rich | 6 artikel orisinal live, Privacy Policy live, `ads.txt` siap |
| 8.5 | Pasang `ads.txt` + unit iklan (utamakan `/blog/*`) | Iklan di halaman portofolio menggerus kesan profesional dan merugikan tujuan akuisisi klien | Rasio iklan:konten wajar, CLS tetap < 0.1 |

---

## Fase 9 — QA Akhir & Go-Live

| # | Task | Kenapa | Selesai jika |
|---|---|---|---|
| 9.1 | **Ganti asset bertema Nintendo** dengan versi orisinal | Pipa, blok tanya, bata adalah ikonografi terlindungi di situs yang menghasilkan uang. Repo publik = terpublikasi | Semua sprite diganti — **atau** repo dijadikan privat sebagai jalan keluar sementara |
| 9.2 | Jalankan checklist SECURITY §12 | Validasi akhir sebelum publik | Semua item tercentang, tanpa pengecualian |
| 9.3 | Tegakkan CSP (dari Report-Only jadi enforce) | Sudah beriterasi sejak 7.5 | Tidak ada pelanggaran CSP di console pada semua halaman |
| 9.4 | Testing lintas browser & device | QA menyeluruh terakhir | Chrome, Firefox, Safari, Edge; Android + iOS |
| 9.5 | Aksesibilitas otomatis: `@axe-core/playwright` di 5 halaman utama | Audit manual hampir selalu melewatkan hal yang ditangkap otomatis dalam 30 detik | Nol violation level serious/critical |
| 9.6 | Deploy final ke production | Go-live | `https://oktav.id` live dan stabil 24 jam |
| 9.7 | Update `CHANGELOG.md` → `1.0.0` | Baseline resmi | Entri v1.0.0 lengkap |

---

## Catatan Penggunaan

1. **Kolom "Selesai jika" adalah kontrak.** Kalau tidak bisa diverifikasi, task belum selesai — jangan lanjut.
2. Task *(paralel)* boleh dikerjakan kapan saja selama prasyaratnya ada.
3. Tiap fase selesai → QA singkat → update `CHANGELOG.md` → merge `dev` → `main`.
4. **Content Track (4.11) berjalan paralel sejak Fase 4** — bukan pekerjaan Fase 8. Ini pekerjaan terlama di proyek.
5. **Fase 8 tidak memblokir Fase 9.** Situs go-live duluan, AdSense menyusul.
6. Perubahan scope kembali ke sesi diskusi, lalu dicatat di `DECISIONS.md` §Riwayat Perubahan — jangan diputuskan sepihak saat coding.
7. Graphify baru dijalankan **setelah Fase 4**, saat `src/` sudah berisi 50+ file (lihat `WORKFLOW.md`).

---

## Pemetaan Versi

| Versi | Fase |
|---|---|
| `0.1.0` | Fase 0–2 |
| `0.2.0` | Fase 3–4 |
| `0.3.0` | Fase 5–6 |
| `0.4.0` | Fase 7–8 |
| `1.0.0` | Fase 9 (go-live) |
