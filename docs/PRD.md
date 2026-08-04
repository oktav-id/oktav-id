# PRD — oktav.id Portfolio Website

Status: v2.0 · Diperbarui 2026-08-02

## 1. Latar Belakang

Oktav (pemilik domain `oktav.id`) adalah Full Stack Developer & AI Video Editor yang membangun website portofolio pribadi bertema **retro pixel game (8-bit)**. Website ini berfungsi sebagai etalase profesional (project, pengalaman, skill), platform konten (blog), dan ruang untuk lini kerja baru yang sedang dipertimbangkan: **GeoLab** (ArcGIS + AI).

Referensi visual tersedia sebagai mockup UI (`ui-png/home-desktop.png`, `ui-png/home-mobile.png`) — **mockup ini adalah sumber kebenaran visual** (lihat `DECISIONS.md` D-12).

## 2. Tujuan Proyek

1. Personal branding hub yang menunjukkan keahlian Full Stack Development dan AI Video Editing secara kredibel dan menarik.
2. Kanal akuisisi klien/kolaborator lewat Projects, AI Video Portfolio, dan Contact.
3. Platform blog untuk tips, tutorial, dan studi kasus — membangun trafik organik jangka panjang.
4. Ruang untuk mengenalkan **GeoLab** tanpa mengganggu fokus utama.
5. Potensi pemasukan tambahan lewat Google AdSense setelah trafik dan konten memadai.

> **Catatan tegangan antar tujuan:** tujuan 2 (akuisisi klien) dan 5 (AdSense) saling bertegangan — iklan menggerus kesan profesional. Mitigasi: unit iklan diutamakan hanya di `/blog/*`, tidak di halaman portofolio (`SEO_ANALYTICS.md` §8).

## 3. Target Pengguna

- **Calon klien / perusahaan** yang mencari Full Stack Developer atau AI Video Editor freelance.
- **Rekruter** yang mengevaluasi portofolio & pengalaman.
- **Sesama developer/creator** yang membaca blog.
- **Pengunjung umum** yang tertarik gaya visual retro dan konten AI.

## 4. Team & Roles

| Role | Pemegang | Kontribusi |
|---|---|---|
| Project Lead / PM | Bersama (Oktav memutuskan) | Visi produk, prioritas, approval scope |
| Tech Lead / Architect | Bersama (Claude mengusulkan, Oktav approve) | Stack, arsitektur, hosting |
| UI/UX Designer | Oktav (mockup) + Claude (strukturisasi) | Design system, alur UX, asset plan |
| Full Stack Developer | Oktav bersama Claude Code | Eksekusi coding sesuai ROADMAP |
| DevOps / SysAdmin | Oktav (baru, sejak pindah ke VPS) | Server, Docker, deploy, backup, hardening |
| Security Reviewer | Claude (checklist) + Oktav (eksekusi) | Hardening, form, secrets |
| QA / Tester | Oktav (dibantu review Claude) | Testing fungsional & responsif tiap fase |
| SEO Specialist | Claude (checklist) + Oktav (eksekusi) | GSC, Bing, GA4, AdSense |
| Content Writer | Oktav | Artikel blog, deskripsi project |

## 5. Ruang Lingkup Fitur

### 5.1 Home
**Bento grid** (bukan tumpukan section vertikal): hero dengan player stats, About preview, Tech Stack, Featured Projects, AI Video Portfolio, Experience timeline, Skills level, Get In Touch, banner "Press Start". Detail layout di `DESIGN_SYSTEM.md` §2.

### 5.2 About
Halaman dari page builder (`Pages`) — cerita latar belakang, perjalanan karier, filosofi kerja, avatar pixel.

### 5.3 Projects
Grid dengan filter kategori (Web App / Website / SaaS) + pagination. Klik → `/projects/[slug]` berisi deskripsi, tech stack, gallery, tautan project/mockup.

### 5.4 AI Video
Grid dengan kategori (UGC Ads, Product Commercials, AI Animation, Clay Animation). Video di-embed dari YouTube (`youtube-nocookie`), bukan self-hosted.

### 5.5 Skills
Halaman terpisah dengan detail per skill individual (nama, level, deskripsi) per kategori.

### 5.6 Blog
Berbasis Payload CMS dengan collection `Categories` (bisa ditambah tanpa redeploy). Halaman arsip per kategori. Mendukung SEO penuh dan rencana AdSense.

### 5.7 GeoLab
Halaman placeholder dari page builder, badge "Coming Soon", toggle dari `SiteSettings.geolabEnabled`. Bisa dimatikan dari admin tanpa redeploy.

### 5.8 Contact
Form fungsional via Resend, template pesan berbeda sesuai halaman asal (`?ref=project|video|geolab`), tombol WhatsApp, link sosial media. Submission disimpan ke CMS sebelum email dikirim.

### 5.9 Halaman Pendukung
Privacy Policy (wajib untuk AdSense & UU PDP), Terms of Service, halaman 404 bertema Game Over.

## 6. Non-Fungsional Requirements

1. **Tema visual** — "cangkang modern, isi pixel-art" konsisten di seluruh halaman, termasuk dark mode.
2. **Performa** — target terukur: **LCP < 2.5s, INP < 200ms, CLS < 0.1** di mobile; Lighthouse Performance **≥ 90** di `/` dan `/blog/[slug]`.
3. **Responsif** — mobile-first. Breakpoint: <768px (HP), 768–1279px (tablet), ≥1280px (desktop bento).
4. **Aksesibilitas** — WCAG AA (4.5:1 teks normal), tap target ≥44px, keyboard navigable, `prefers-reduced-motion` dihormati. Divalidasi otomatis dengan axe-core.
5. **SEO-ready** — sitemap.xml, robots.txt, meta dinamis, canonical, JSON-LD, RSS.
6. **Keamanan** — proteksi form berlapis, security headers + CSP, server hardening, tidak ada secret di repo (**repo publik**).
7. **Ketahanan** — backup otomatis harian dengan salinan di dua lokasi, error monitoring, uptime monitoring.

## 7. Out of Scope (v1)

1. GeoLab versi penuh (baru placeholder).
2. Multi-bahasa (ID/EN).
3. Sistem komentar blog.
4. **Search di blog.**
5. **Form "Notify me" GeoLab** — CTA mengarah ke Contact.
6. **OG image dinamis** — statis dulu.
7. **Staging environment.**
8. **Galeri foto (`GalleryBlock`)** — ditunda sampai ada foto untuk digalerikan.
9. E-commerce / pembayaran online.

## 8. Kriteria Sukses

Semua harus bisa diverifikasi, bukan subjektif.

| # | Kriteria | Cara verifikasi |
|---|---|---|
| 1 | Semua halaman inti live dan berfungsi | Klik semua route di SITEMAP §1, tidak ada error |
| 2 | Konten bisa diisi tanpa deploy ulang | Ubah konten di admin → muncul di frontend < 10 detik |
| 3 | Form contact bekerja end-to-end | Submit → email masuk < 60 detik dengan `Reply-To` benar; record masuk `Submissions` |
| 4 | Terverifikasi di GSC & Bing | Status "Verified" di kedua dashboard |
| 5 | GA4 mencatat dengan benar | Event terlihat di DebugView; reject consent benar-benar menghentikan tracking |
| 6 | Memenuhi syarat AdSense | Privacy Policy live, `ads.txt` siap, 6 artikel orisinal published |
| 7 | Tidak ada kredensial ter-expose | `gitleaks` + GitHub secret scanning bersih |
| 8 | Target performa tercapai | LCP < 2.5s, INP < 200ms, CLS < 0.1 di mobile |
| 9 | **Backup terbukti bekerja** | Restore diuji sekali sebelum konten asli masuk |
| 10 | **Tampilan sesuai mockup** | Perbandingan visual di 1440px dan 860px |

## 9. Timeline & Ketergantungan

Tidak ada tenggat kalender — proyek solo tanpa klien eksternal. Yang penting adalah urutan:

- **Jalur kritis tersembunyi: Content Track** (6 artikel blog). Ini pekerjaan terlama dan memblokir Fase 8. Berjalan paralel sejak Fase 4.
- **Go-live (Fase 9) tidak menunggu AdSense (Fase 8).**
- **Backup (3.9) harus ada sebelum konten asli masuk (Fase 4).**
- **Penggantian asset orisinal (9.1) memblokir go-live** — atau repo dijadikan privat sementara.

## 10. Biaya Operasional

| Layanan | Tier | Biaya | Batas | Pemicu naik tier |
|---|---|---|---|---|
| VPS Tencent Lighthouse | 2vCPU/2GB/40GB | **Sudah dibayar setahun** | Kuota bandwidth bulanan | Trafik tinggi — diredam cache Cloudflare |
| Domain `oktav.id` | — | Tahunan | — | — |
| Cloudflare | Free | Rp0 | — | Butuh WAF lanjutan |
| PostgreSQL | Self-host | Rp0 | Disk 40GB | Disk penuh |
| Resend | Free | Rp0 | **100 email/hari, 3.000/bulan** | Volume form contact tinggi |
| GitHub + GHCR | Free (repo publik) | Rp0 | — | — |
| Sentry | Free | Rp0 | 5.000 error/bulan | — |
| healthchecks.io | Free | Rp0 | — | — |
| Backup | Disk VPS + PC | Rp0 | — | — |

**Total biaya berjalan tambahan: Rp0** di luar VPS dan domain yang sudah dibayar.

Catatan: batas Resend 100 email/hari adalah alasan tambahan kenapa rate limiting form contact (SECURITY §2) harus benar-benar bekerja, bukan sekadar terlihat ada di kode.

**Perbandingan yang jujur:** rencana awal (Vercel Pro) akan menelan ~$240/tahun. Situs portofolio baru kemungkinan besar butuh waktu lama sebelum AdSense menutup angka itu — salah satu alasan pindah ke VPS.

## 11. Referensi

`DECISIONS.md` (keputusan & alasan) · `ARCHITECTURE.md` · `DESIGN_SYSTEM.md` · `UX_FLOW.md` · `ASSET_PLAN.md` · `CMS_SCHEMA.md` · `SITEMAP.md` · `ENV_SETUP.md` · `SECURITY.md` · `SEO_ANALYTICS.md` · `ROADMAP.md` · `WORKFLOW.md` · `CHANGELOG.md`
