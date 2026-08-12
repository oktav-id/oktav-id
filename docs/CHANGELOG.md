# CHANGELOG — oktav.id Portfolio Website

Semua perubahan signifikan dicatat di file ini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/), disesuaikan dengan alur kerja Oktav + Claude.

## Cara Pakai

Tiap kali sebuah fase di `ROADMAP.md` selesai, atau ada perubahan scope signifikan, tambahkan entri di bawah `[Unreleased]`. Saat rilis, pindahkan ke bagian versi baru dengan tanggal.

Kategori: `Added`, `Changed`, `Fixed`, `Removed`, `Security`, `Docs`.

Karena commit mengikuti Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`), entri di sini bisa disusun hampir otomatis dari riwayat commit sejak tag terakhir.

## Pemetaan Versi ke Fase

| Versi | Fase ROADMAP |
|---|---|
| `0.1.0` | Fase 0–2 — setup, design system, Home & About statis |
| `0.2.0` | Fase 3–4 — Payload collections + integrasi CMS |
| `0.3.0` | Fase 5–6 — form contact, email, GeoLab |
| `0.4.0` | Fase 7–8 — halaman pendukung, SEO, analytics |
| `1.0.0` | Fase 9 — QA akhir & go-live |

---

## [Unreleased]

### Added — Fase 1 (Design System & Komponen Dasar)
- Font Departure Mono (self-hosted `public/fonts/`) + Inter via `next/font`, menggantikan skema 3-font lama (Press Start 2P/Pixelify Sans) sesuai `DESIGN_SYSTEM.md` v3.0. *(2026-08-12)*
- Token warna `DESIGN_SYSTEM.md` §3 lengkap (light + dark) di `@theme`, tervalidasi kontras WCAG AA lewat `scripts/check-contrast.mjs` — 30/30 pasangan lolos ≥4.5:1. *(2026-08-12)*
- `next-themes` + `ThemeToggle` (ikon hati, sprite asli). *(2026-08-12)*
- Komponen dasar `Button`/`Card`/`Badge` dengan radius & shadow §4 — `Card`/`Badge` dibuat manual (shadcn CLI gagal, lihat Fixed). *(2026-08-12)*
- `Navbar` + `MobileDrawer` (Radix `Dialog`), restrukturisasi `app/(site)/` terpisah dari `app/(payload)/`. *(2026-08-12)*
- `Footer` navy dengan teks "WORLD 0-1". *(2026-08-12)*
- Lapisan `components/game/` + 13 asset prioritas tinggi (sprite, ikon, avatar) — dibeli dari Fiverr, hak pakai komersial. *(2026-08-12)*
- `not-found.tsx` bertema "Game Over" (root **dan** `app/(site)/`, lihat Fixed), `error.tsx`, `global-error.tsx`, `loading.tsx` dengan `Skeleton` (dibuat manual). *(2026-08-12)*

### Fixed — Fase 1
- `shadcn@2.10.0 add card/badge/skeleton` gagal `ERR_MODULE_NOT_FOUND: zod` (bug pnpm+ESM yang sama seperti dicatat di `CLAUDE.md`) — komponen ditulis manual mengikuti style `new-york`. *(2026-08-12)*
- Teks copyright Footer merender tanpa spasi (`"2026oktav.id"`) — campuran teks JSX + `{year}` menyebabkan React menyisipkan comment node, bukan spasi; diganti template string. *(2026-08-12)*
- `app/(site)/not-found.tsx` ternyata tidak ter-trigger untuk URL yang sama sekali tidak cocok rute manapun (hanya aktif untuk `notFound()` dari dalam pohon route group) — ditambah `app/not-found.tsx` di root, konten dibagi lewat komponen `GameOver`. *(2026-08-12)*
- Mapping token `@theme` bertabrakan dengan token shadcn (`--color-bg-sky` → utility `bg-bg-sky` yang janggal; `--color-card` menimpa token `card` shadcn) — dikoreksi penamaan (`bg-sky`, `card-warm`, dst). *(2026-08-12)*

### Docs — Fase 1
- `DESIGN_SYSTEM.md`/`ROADMAP.md` disinkronkan: skema font, `--green`/`--green-text`/`--yellow-banner` dikoreksi mengikuti `prototype/home-prototype.html` yang sudah tervalidasi visual (sebagian nilai prototipe sendiri gagal kontras AA, dikembalikan ke nilai lama). Token baru `--navy-foreground` ditambah. `ASSET_PLAN.md` §5 diisi sumber/lisensi (Fiverr) untuk semua asset yang masuk. *(2026-08-12)*
- **Catatan proses:** Fase 0 dan Fase 1 dikerjakan langsung di branch `dev`, bukan lewat branch per-fase (`feat/phase-N-...`) seperti disyaratkan `CLAUDE.md`. Diputuskan sadar untuk tidak retro-fix (biaya rebase > manfaat untuk proyek solo) — branch per-fase mulai ditegakkan lagi dari Fase 2. *(2026-08-12)*

### Added
- Repo GitHub publik `oktav-id/oktav-id` diinisialisasi, branch `main` + `dev`, Conventional Commits. *(2026-08-04)*
- Scaffold Next.js 16 + Payload CMS 3.87.0 (manual, `create-payload-app` tidak bisa dipakai — lihat Fixed) + TypeScript + Tailwind v4 + pnpm. *(2026-08-04)*
- `.env.example` sesuai `ENV_SETUP.md`, shadcn/ui (style `new-york`) terpasang. *(2026-08-04)*
- `Dockerfile` multi-stage + `docker-compose.yml`, `output: 'standalone'` — image produksi 307MB. *(2026-08-04)*
- Distribusi image lewat GitHub Container Registry (`ghcr.io/oktav-id/oktav-id`). *(2026-08-04)*
- VPS Tencent Lighthouse di-provision: swap 2GB, PostgreSQL 14 (`apt`), Node 24, Docker Engine, fail2ban, `unattended-upgrades`. *(2026-08-04)*
- Deploy pertama live: aaPanel + Nginx (reverse proxy ke container) + Cloudflare Origin Certificate, SSL mode Full (strict), `https://oktav.id` return 200. *(2026-08-04)*
- Cron mingguan `scripts/update-cloudflare-ips.sh` — sinkronisasi `ufw` + Nginx `real_ip` dengan range IP Cloudflare terbaru. *(2026-08-04)*
- GitHub Actions CI (`tsc --noEmit`, eslint, `next build`, `pnpm audit --audit-level=high`, `gitleaks`) — semua check hijau di run pertama. *(2026-08-04)*

### Security
- SSH hardening: key-only, `PermitRootLogin no`, fail2ban aktif untuk sshd. *(2026-08-04)*
- `ufw` default deny incoming; port 80/443 dibatasi ke range IP Cloudflare saja, port SSH dilindungi fail2ban. *(2026-08-04)*
- `unattended-upgrades` default image ternyata tidak mengaktifkan origin `-security` (tidak standar) — dikoreksi manual supaya security patch benar-benar ter-install otomatis. *(2026-08-04)*
- Ditemukan `docs/token-github.txt` berisi PAT asli tersimpan di working directory repo publik (belum sempat ter-commit) — dihentikan sebelum commit, dipindahkan keluar repo oleh pemilik. *(2026-08-04)*

### Fixed
- `create-payload-app` dan `shadcn` CLI (`pnpm dlx`/versi terbaru) tidak bisa dipakai di lingkungan ini (bug modul ESM, dan `shadcn@latest` sudah menghapus konsep style `new-york`) — discaffold manual mengikuti keputusan D-09/D-10 apa adanya. *(2026-08-04)*
- Bug `src/app/(payload)/graphql/route.ts` (import `OPTIONS` yang tidak pernah ada di `@payloadcms/next/routes`) — baru ketahuan saat `next build` pertama kali dijalankan sungguhan di Docker. *(2026-08-04)*
- 4 kerentanan **high** (`sharp`, `postcss` ×2, `undici`) di dependency transitif Payload/Next — diperbaiki lewat `pnpm-workspace.yaml` `overrides` ke versi terpatch, tanpa mengubah dependency langsung. *(2026-08-04)*
- Aturan `ufw` default dari installer aaPanel (`80/443/20/21/888 ALLOW Anywhere`) yang membatalkan pembatasan ke IP Cloudflare — dihapus manual. *(2026-08-04)*

### Docs
- Menyusun 12 dokumen perencanaan awal: PRD, ARCHITECTURE, DESIGN_SYSTEM, UX_FLOW, ASSET_PLAN, CMS_SCHEMA, SITEMAP, ENV_SETUP, SECURITY, SEO_ANALYTICS, ROADMAP, CHANGELOG. *(2026-08-01)*
- Review menyeluruh 12 dokumen — 5 blocker, ±40 temuan, 18 keputusan terbuka teridentifikasi (`REVIEW_2026-08-01.md`). *(2026-08-01)*
- Menambahkan `DECISIONS.md` sebagai sumber kebenaran keputusan teknis. *(2026-08-02)*
- Menambahkan `WORKFLOW.md` — ritme kerja harian, pembagian wilayah repo vs vault Obsidian, kebijakan Graphify. *(2026-08-02)*
- Menambahkan `CLAUDE.md` di root repo sebagai konteks otomatis untuk Claude Code. *(2026-08-02)*
- `REVIEW_2026-08-01.md` ditandai superseded — sebagian sarannya kedaluwarsa setelah pindah hosting. *(2026-08-02)*

### Changed
- **Hosting pindah dari Vercel ke VPS** Tencent Lighthouse Singapore (Ubuntu 22.04 + aaPanel). Alasan: Fair Use Guidelines Vercel melarang penggunaan komersial di Hobby plan dan menyebut AdSense secara eksplisit. *(2026-08-02)*
- **Cloudflare proxy diaktifkan** (sebelumnya direncanakan DNS-only untuk Vercel). Menambah WAF, Bot Fight Mode, dan cache. *(2026-08-02)*
- **Database jadi PostgreSQL self-host**, menggantikan rencana Neon/Supabase. *(2026-08-02)*
- **Aplikasi dikontainerisasi dengan Docker**, distribusi lewat GitHub Container Registry. Menyelesaikan masalah binary `sharp` Windows→Linux. *(2026-08-02)*
- **Mockup ditetapkan sebagai sumber kebenaran visual.** `DESIGN_SYSTEM.md` ditulis ulang total: layout bento, sudut membulat + bayangan lembut, sistem tiga font, token warna lengkap. Tujuh pertentangan dokumen vs mockup dikoreksi. *(2026-08-02)*
- **Page builder dipangkas dari 7 block menjadi 3** (`RichTextBlock`, `ImageTextBlock`, `CTABlock`). Menghemat ±40% beban Fase 3–4. *(2026-08-02)*
- **Kategori blog jadi collection `Categories`** dengan relationship, menggantikan field select. *(2026-08-02)*
- **Draft/publish memakai `versions: { drafts: true, autosave }` bawaan Payload**, menggantikan field `status` manual. *(2026-08-02)*
- **Payload di-scaffold sejak Fase 0**, bukan ditambahkan di Fase 3. *(2026-08-02)*
- Setiap task ROADMAP mendapat kolom **"Selesai jika"** (acceptance criteria yang bisa diobservasi). *(2026-08-02)*
- `Submissions` naik status dari opsional menjadi wajib, dan disimpan **sebelum** email dikirim. *(2026-08-02)*
- "WORLD 1-1" diganti **"WORLD 0-1"** untuk mengurangi kemiripan dengan merek terdaftar. *(2026-08-02)*

### Added
- Collection **`Media`** — sebelumnya tidak pernah didefinisikan meski 6 field merujuk padanya. Field `alt` **required** demi aksesibilitas. *(2026-08-02)*
- Field `name`, `description`, `icon` di collection `Skills` — sebelumnya tidak ada field nama sama sekali. *(2026-08-02)*
- Field `company` dan `companyUrl` (opsional) di `Experience`. *(2026-08-02)*
- Spesifikasi breakpoint HP <768px — sebelumnya tidak ada desain maupun spesifikasi. *(2026-08-02)*
- Halaman `not-found.tsx` (Game Over), `error.tsx`, `loading.tsx`, dan tiga empty state. *(2026-08-02)*
- Rencana structured data JSON-LD, canonical URL, dan RSS feed. *(2026-08-02)*
- Halaman arsip kategori `/blog/category/[slug]`. *(2026-08-02)*
- Content Track — 6 artikel blog sebagai jalur kerja paralel sejak Fase 4. *(2026-08-02)*
- `PRD.md` §10 Biaya Operasional dan kriteria sukses yang terukur. *(2026-08-02)*

### Security
- `SECURITY.md` §9 **Hardening Server** — aaPanel, SSH, ufw, fail2ban, `unattended-upgrades`, swap, monitoring disk, dan jebakan Docker yang menembus ufw. *(2026-08-02)*
- `SECURITY.md` §10 **Backup** — cron harian di VPS + salinan di PC, uji restore wajib, deteksi kegagalan via healthchecks.io. Dipasang di ROADMAP 3.9, sebelum konten asli masuk. *(2026-08-02)*
- Security headers + Content Security Policy dengan allowlist yang sudah dipetakan. *(2026-08-02)*
- Empat syarat wajib konfigurasi Cloudflare proxy (SSL Full strict, `CF-Connecting-IP`, ufw ke range Cloudflare, cache rules). *(2026-08-02)*
- Rencana Consent Mode v2, kepatuhan UU PDP No. 27/2022, dan purge otomatis `Submissions` > 12 bulan. *(2026-08-02)*
- Rencana CI: `gitleaks` + GitHub secret scanning (wajib karena repo publik), `pnpm audit`, Dependabot. *(2026-08-02)*
- SVG dilarang di-upload lewat CMS (bisa memuat `<script>`, tidak disanitasi Payload). *(2026-08-02)*

### Removed
- Cloudflare R2 dan seluruh 6 environment variable terkait — media pindah ke disk VPS, backup tidak memakai layanan pihak ketiga. *(2026-08-02)*
- `PAYLOAD_PUBLIC_SERVER_URL` (konvensi Payload 2.x) dan `NEXT_PUBLIC_SITE_URL` (duplikat) — digabung jadi `NEXT_PUBLIC_SERVER_URL`. *(2026-08-02)*
- `HCAPTCHA_SECRET` — captcha final Turnstile. *(2026-08-02)*
- `NEXT_PUBLIC_GEOLAB_ENABLED` — flag pindah ke `SiteSettings.geolabEnabled` di CMS. *(2026-08-02)*
- `DropdownMenu` dari design system — diganti `ToggleGroup` (desktop) + `Select` (mobile) demi semantik ARIA yang benar. *(2026-08-02)*
- Rencana Upstash Redis untuk rate limiting — tidak perlu karena proses Node persisten. *(2026-08-02)*
- Search di blog, form Notify-me GeoLab, OG image dinamis, `GalleryBlock`, dan staging environment — dipindahkan ke Out of Scope v1. *(2026-08-02)*

---

## [0.1.0] — Belum dirilis

_Placeholder untuk rilis internal pertama, setelah Fase 0–2 selesai: setup proyek, design system, dan Home/About dengan data dummy._

---

<!--
Contoh format entri:

## [0.2.0] - 2026-09-15

### Added
- Collection Payload: Media, Projects, AIVideos, BlogPosts, Categories.
- Halaman /projects dengan filter kategori dan pagination.

### Changed
- Data dummy Home diganti fetch dari Payload dengan ISR.

### Security
- Backup otomatis harian aktif, restore diuji.
-->
