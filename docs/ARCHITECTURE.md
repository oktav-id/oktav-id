# ARCHITECTURE — oktav.id Portfolio Website

Status: v2.0 · Diperbarui 2026-08-02 (ditulis ulang untuk VPS + Docker)

> Semua keputusan di dokumen ini berasal dari `DECISIONS.md`. Kalau ada pertentangan, `DECISIONS.md` yang menang.

---

## 1. Tech Stack Final

| Layer | Pilihan | Versi | Alasan |
|---|---|---|---|
| Framework | Next.js (App Router) | 15+ | SSR/SSG untuk SEO, disyaratkan Payload 3 |
| Bahasa | TypeScript | — | Type-safety untuk schema CMS |
| Styling | Tailwind CSS | **v4** | `@theme` berbasis CSS memetakan 1:1 ke token DESIGN_SYSTEM |
| Komponen | shadcn/ui (`new-york`) | CLI pendukung TW v4 | Aksesibel, mudah di-restyle |
| CMS | Payload CMS | **3.x** | Native Next.js, self-host friendly |
| Database | PostgreSQL | dari `apt` Ubuntu 22.04 | Self-host di VPS yang sama |
| Package manager | **pnpm** | — | Dikunci lewat field `packageManager` |
| Runtime Node | LTS aktif | — | Dikunci lewat `.nvmrc` + base image Docker |
| Email kirim | Resend | — | Free tier cukup, DX bagus |
| Email terima | Cloudflare Email Routing | — | Forward `contact@oktav.id` → Gmail |
| Kontak cepat | wa.me link | — | Gratis, tanpa API |
| Hosting | VPS Tencent Lighthouse Singapore | Ubuntu 22.04 LTS | 2 vCPU / 2GB / 40GB, dibayar setahun |
| Panel server | aaPanel | — | SSL panel, cron, login admin server. **Nginx di-install & dikonfigurasi terpisah via `apt` + file config manual** (`/etc/nginx/sites-available/`) — installer aaPanel ringkas yang dipakai (`install_6.0_en.sh`) tidak bundle Nginx sendiri. Jangan edit site lewat GUI aaPanel, tidak akan sinkron |
| Kontainerisasi | Docker + Compose | — | Aplikasi saja; Postgres di host |
| Registry | GitHub Container Registry | — | Distribusi image |
| DNS & CDN | Cloudflare | proxy **aktif** | WAF, Bot Fight Mode, cache |
| Version control | GitHub (repo **publik**) | — | Riwayat, rollback, CI |

**Tidak dipakai:** Vercel, Neon, Supabase, Cloudflare R2, Upstash Redis, framer-motion.

---

## 2. Arsitektur Hosting

```
        ┌─────────────────────┐
        │ Registrar (.id)      │
        └──────────┬──────────┘
                   │ nameserver
        ┌──────────▼──────────────────────────┐
        │ Cloudflare  (proxy AKTIF / orange)   │
        │ · WAF + Bot Fight Mode               │
        │ · Cache: /media/*, /_next/static/*   │
        │ · Bypass: /admin/*, /api/*           │
        │ · SSL mode: Full (strict)            │
        └──────────┬──────────────────────────┘
                   │ HTTPS (Origin Certificate)
                   │ ufw: hanya izinkan range IP Cloudflare
        ┌──────────▼──────────────────────────────────────┐
        │ VPS Ubuntu 22.04 · Singapore · 2vCPU/2GB/40GB   │
        │                                                 │
        │  ┌───────────────────────────────────────────┐ │
        │  │ Nginx (aaPanel)                            │ │
        │  │ · Origin Cert                              │ │
        │  │ · set_real_ip_from + CF-Connecting-IP      │ │
        │  │ · proxy_pass → 127.0.0.1:3000              │ │
        │  │ · serve /media → /var/lib/oktav/media      │ │
        │  └────────────────┬──────────────────────────┘ │
        │                   │                             │
        │  ┌────────────────▼──────────────────────────┐ │
        │  │ Docker container (1 instance, no cluster)  │ │
        │  │   Next.js 15 + Payload 3 (standalone)      │ │
        │  │   bind: 127.0.0.1:3000                     │ │
        │  │   mount: /var/lib/oktav/media → /app/media │ │
        │  └────────────────┬──────────────────────────┘ │
        │                   │ localhost                   │
        │  ┌────────────────▼──────────────────────────┐ │
        │  │ PostgreSQL (host, via apt)                 │ │
        │  └───────────────────────────────────────────┘ │
        │                                                 │
        │  cron 03:00 → /var/backups/oktav (retensi 14h)  │
        └──────────────────────┬──────────────────────────┘
                               │ rsync saat PC menyala
                    ┌──────────▼──────────┐
                    │ PC lokal (D:\)       │
                    │ backup jangka panjang│
                    └─────────────────────┘

GitHub repo ──► PC: docker build ──► GHCR ──► VPS: docker pull
Resend (send.oktav.id) ──► email dari form contact
Cloudflare Email Routing (apex) ──► contact@oktav.id → Gmail
```

---

## 3. Alur Deploy

```
1. PC Windows
   pnpm build dicek lokal
   docker build --platform linux/amd64 -t ghcr.io/oktavid/oktav-id:<sha> .
   docker push ghcr.io/oktavid/oktav-id:<sha>

2. VPS (via SSH)
   docker pull ghcr.io/oktavid/oktav-id:<sha>
   docker compose run --rm app pnpm payload migrate    ← WAJIB, sebelum container naik
   #   jika migrasi gagal → BATALKAN deploy, jangan lanjut
   docker compose up -d
   docker image prune -f
```

**Rollback:** jalankan tag image sebelumnya. Satu perintah, tanpa rebuild.

**Kenapa build tidak di VPS:** `next build` dengan Payload memuncak di 1,5–2,5GB RAM. Box 2GB sudah menjalankan Postgres, Nginx, aaPanel, dan aplikasi — build di server akan memicu OOM killer.

**Kenapa build tidak langsung di Windows tanpa Docker:** `sharp` (dipakai Payload untuk resize gambar) memasang binary spesifik per OS. Build di Windows menghasilkan `win32-x64` yang gagal di Linux, dan errornya baru muncul saat upload gambar pertama di produksi.

**Jalur upgrade (bukan sekarang):** pindahkan `docker build && push` ke GitHub Actions runner `ubuntu-22.04`, sehingga deploy cukup `git push`.

---

## 4. Struktur Folder

```
oktav-id/
├── CLAUDE.md                   # Konteks untuk Claude Code — dibaca tiap sesi
├── docs/                       # 14 dokumen perencanaan
├── ui-png/                     # Mockup — sumber kebenaran visual
├── Dockerfile                  # Multi-stage, output standalone
├── docker-compose.yml
├── .dockerignore
├── .nvmrc
├── .env.example
├── next.config.ts              # withPayload + output:'standalone' + headers()
├── src/
│   ├── app/
│   │   ├── (site)/
│   │   │   ├── page.tsx                # Home — bento grid, struktur terkunci di kode
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── ai-video/page.tsx
│   │   │   ├── skills/page.tsx
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── [slug]/page.tsx
│   │   │   │   ├── category/[slug]/page.tsx
│   │   │   │   └── feed.xml/route.ts
│   │   │   ├── contact/page.tsx
│   │   │   ├── [slug]/page.tsx          # Catch-all Pages → BlockRenderer
│   │   │   ├── not-found.tsx
│   │   │   └── error.tsx
│   │   ├── (payload)/
│   │   │   └── admin/[[...segments]]/page.tsx
│   │   ├── api/
│   │   │   ├── contact/route.ts
│   │   │   └── preview/route.ts
│   │   ├── global-error.tsx
│   │   ├── sitemap.ts
│   │   └── robots.ts
│   ├── components/
│   │   ├── ui/                 # shadcn, dikustomisasi
│   │   ├── game/               # Sprite & elemen dekoratif — SATU-SATUNYA pintu ke asset pixel
│   │   ├── layout/             # Navbar, MobileDrawer, Footer, ThemeToggle
│   │   ├── seo/                # JsonLd
│   │   └── blocks/
│   │       ├── RichTextBlock.tsx
│   │       ├── ImageTextBlock.tsx
│   │       ├── CTABlock.tsx
│   │       └── BlockRenderer.tsx
│   ├── payload/
│   │   ├── collections/        # Media, Projects, AIVideos, BlogPosts, Categories,
│   │   │                       # Experience, Skills, TechStack, Pages, Submissions, Users
│   │   ├── globals/            # SiteSettings, HomeContent
│   │   ├── hooks/              # revalidate, slug generator
│   │   └── payload.config.ts
│   ├── lib/
│   └── styles/globals.css      # @theme Tailwind v4 + token DESIGN_SYSTEM
└── public/
    └── assets/                 # HANYA aset statis — lihat ASSET_PLAN.md
```

**Catatan:** `payload/collections/` di atas adalah daftar lengkap dan **otoritatif**. Versi lama dokumen ini menulis `Videos`/`Posts` dan melewatkan `TechStack`, `Media`, `Submissions` — itu sudah dikoreksi. Nama collection mengikuti `CMS_SCHEMA.md`.

---

## 5. Alur Data

1. **Konten CMS** (Projects, AIVideos, BlogPosts, Experience, Skills, TechStack) diambil Next.js via Payload Local API dengan **ISR**.
2. **Revalidasi: on-demand.** Setiap collection punya hook `afterChange` + `afterDelete` yang memanggil `revalidateTag()` / `revalidatePath()` untuk path terkait, termasuk `/sitemap.xml`. Karena Payload 3 berjalan di proses Next.js yang sama, hook bisa memanggilnya langsung tanpa endpoint HTTP maupun secret. Fallback `export const revalidate = 3600` sebagai jaring pengaman.
3. **Draft & preview.** Semua collection konten memakai `versions: { drafts: true, autosave }` bawaan Payload. Query frontend **wajib** memfilter `_status: 'published'` kecuali saat `draftMode()` aktif lewat `/api/preview` (divalidasi dengan `PREVIEW_SECRET`).
4. **Form Contact** — submit → `/api/contact` → validasi + Turnstile + honeypot + rate limit → **simpan ke `Submissions` dulu** → kirim via Resend → update status kirim. Urutan ini penting: kalau Resend gagal, pesannya tetap ada di admin panel dan lead tidak hilang.
5. **Media** — upload lewat Payload admin, disimpan ke `/var/lib/oktav/media` di host (bind mount), disajikan Nginx di `/media/*`, di-cache Cloudflare.
6. **Halaman dinamis (Pages)** — About, Privacy Policy, ToS, GeoLab disimpan di collection `Pages` dengan field `blocks`. Route `[slug]/page.tsx` fetch berdasarkan slug lalu render lewat `<BlockRenderer />`. Halaman baru bisa dibuat dari admin tanpa route baru. Wajib `notFound()` kalau dokumen tidak ada atau masih draft.
7. **Home** — teks dari Global `HomeContent`, tapi struktur bento dan urutan section **hardcode** di `app/(site)/page.tsx` karena terikat presisi ke elemen visual game.

---

## 6. Integrasi Eksternal

| Layanan | Fungsi | Catatan penting |
|---|---|---|
| Resend | Kirim email form contact | Domain **`send.oktav.id`** (subdomain), bukan apex |
| Cloudflare Email Routing | Terima `contact@oktav.id` | MX di **apex** `oktav.id` |
| Cloudflare (DNS/CDN/WAF) | Proxy aktif | Lihat §7 |
| Google Search Console | Indexing | Verifikasi DNS TXT |
| Bing Webmaster Tools | Indexing | Import dari GSC |
| Google Analytics 4 | Analitik | Wajib Consent Mode v2 |
| Google AdSense | Monetisasi | Butuh Privacy Policy + `ads.txt` |
| Sentry | Error monitoring | Free tier |
| healthchecks.io | Deteksi backup gagal | Free tier |
| GitHub Container Registry | Image Docker | |
| wa.me | Kontak cepat | Tanpa API |

### 6.1 Konflik DNS Email — antisipasi

Cloudflare Email Routing memasang MX di apex `oktav.id`. Resend juga meminta MX untuk bounce handling. Kalau keduanya di apex, salah satu menimpa yang lain dan email berhenti bekerja dengan gejala yang menyesatkan.

**Solusi:** Resend dikonfigurasi di subdomain **`send.oktav.id`** — MX/TXT-nya hanya di situ, tidak bertabrakan dengan apex.

- `CONTACT_EMAIL_FROM` = `noreply@send.oktav.id`
- `CONTACT_EMAIL_TO` = `contact@oktav.id`
- Wajib: **SPF, DKIM, dan DMARC** (`_dmarc.oktav.id`, mulai `p=none`, naik ke `p=quarantine` setelah seminggu bersih). Tanpa DMARC, email dari domain baru sering masuk spam.
- Email notifikasi set header **`Reply-To` = email pengunjung**, supaya bisa dibalas langsung dari Gmail.

---

## 7. Konfigurasi Cloudflare (proxy aktif)

Empat syarat — kalau satu terlewat, proxy justru memperburuk keadaan:

| # | Konfigurasi | Kalau terlewat |
|---|---|---|
| 1 | SSL mode **Full (strict)** + Origin Certificate di Nginx | "Flexible" membuat hop ke origin tidak terenkripsi |
| 2 | Nginx `set_real_ip_from` (range CF) + `real_ip_header CF-Connecting-IP` | Rate limiting melihat semua orang sebagai IP Cloudflare |
| 3 | ufw izinkan 80/443 **hanya dari range IP Cloudflare** | Penyerang bypass Cloudflare lewat IP VPS langsung |
| 4 | Cache rules: bypass `/admin/*` & `/api/*`; cache agresif `/media/*` & `/_next/static/*` | Admin panel rusak; kuota bandwidth Lighthouse cepat habis |

Sediakan cron untuk memperbarui daftar range IP Cloudflare (berubah sesekali).

---

## 8. Prinsip Desain Teknis

1. **ISR + revalidasi on-demand** agar halaman publik hampir tidak pernah menyentuh database — beban DB bergeser dari "per pengunjung" menjadi "per perubahan konten".
2. **`output: 'standalone'`** wajib. Memangkas image dari ~1,5GB jadi ~200–300MB.
3. **Satu instance, bukan cluster.** Rate limiting in-memory bocor kalau ada beberapa worker. Di 2 vCPU untuk portofolio, satu instance sudah cukup.
4. **Komponen dekoratif (`game/`) dipisah dari fungsional (`ui/`)**, dan semua sprite hanya dirujuk lewat `game/` — ini yang membuat penggantian asset nanti (DECISIONS D-16) tanpa perubahan kode.
5. **Feature flag GeoLab dari CMS** (`SiteSettings.geolabEnabled`), bukan env var — bisa dimatikan tanpa redeploy. Route `/geolab` wajib `notFound()` kalau flag mati.
6. **Semua secret lewat environment variable.** Repo publik — tidak ada toleransi hardcode.
7. **Swap 2GB** di VPS sebagai asuransi OOM.

---

## 9. Referensi

`DECISIONS.md` (keputusan) · `ENV_SETUP.md` (variabel) · `CMS_SCHEMA.md` (schema) · `SECURITY.md` (hardening & headers) · `DESIGN_SYSTEM.md` (layout & token)
