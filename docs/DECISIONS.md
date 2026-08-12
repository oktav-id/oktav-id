# DECISIONS — oktav.id Portfolio Website

Status: v1.0 · Terakhir diperbarui: 2026-08-02

> **Dokumen ini adalah sumber kebenaran untuk semua keputusan teknis dan produk.**
> Kalau ada dokumen lain di `docs/` yang bertentangan dengan file ini, **file ini yang menang** dan dokumen itu yang harus diperbaiki.
>
> **Untuk Claude Code:** baca file ini sebelum menulis kode apa pun. Jangan mengubah keputusan di sini secara sepihak saat coding — kalau sebuah keputusan terasa salah, hentikan dan tanyakan, lalu catat perubahannya di §Riwayat Perubahan di bawah.

---

## Cara Membaca Dokumen di Folder Ini

| Dokumen | Perannya |
|---|---|
| `DECISIONS.md` (file ini) | **Putusan** — apa yang dipilih dan kenapa |
| `REVIEW_2026-08-01.md` | **Diagnosis** — audit historis, sudah ditindaklanjuti, bukan instruksi |
| 12 dokumen lainnya | **Instruksi** — ini yang diikuti saat membangun |

---

# BAGIAN 1 — INFRASTRUKTUR & HOSTING

## D-01 · Hosting: VPS sendiri, bukan platform serverless

**Keputusan:** Tencent Lighthouse, Singapore, 2 vCPU / 2GB RAM / 40GB disk, Ubuntu 22.04 LTS, dikelola dengan aaPanel. Sudah dibayar setahun.

**Alasan:** Rencana awal (Vercel) melanggar ToS-nya sendiri. Fair Use Guidelines Vercel membatasi Hobby plan untuk penggunaan non-komersial dan **menyebut Google AdSense sebagai contoh eksplisit** penggunaan komersial. Situs ini komersial ganda: akuisisi klien freelance dan AdSense. Pilihannya bayar Vercel Pro (~$20/bln) atau pindah. VPS lebih murah, dan mengelola server sendiri justru menambah nilai portofolio untuk seorang Full Stack Developer.

**Konsekuensi yang harus diikuti dokumen lain:**
- Tidak ada lagi referensi ke Vercel di `ARCHITECTURE.md`, `ENV_SETUP.md`, `SECURITY.md`, `ROADMAP.md`
- Tidak ada preview deployment otomatis
- Alasan asli memilih Cloudflare R2 ("filesystem Vercel read-only") **tidak berlaku lagi**

**Catatan Ubuntu 22.04:** dukungan standar berakhir **April 2027**. Versi ini dipilih sadar karena kompatibilitas aaPanel lebih baik. Karena aplikasi berjalan dalam container, migrasi OS nanti murah — provision server baru, `docker pull`, selesai. **April 2027 adalah tanggal keputusan** (upgrade ke 24.04 atau beli ESM), bukan tanggal darurat.

**Region Singapore** — dikonfirmasi. Tidak ada kewajiban ICP filing (yang akan jadi blocker mutlak kalau instance-nya di Mainland China, karena domain `.id` praktis tidak bisa mendapatkannya).

---

## D-02 · Cloudflare proxy AKTIF (orange cloud)

**Keputusan:** Alur trafik final adalah **Registrar → Cloudflare (proxy ON) → VPS → Nginx (aaPanel) → container aplikasi**.

**Alasan:** Dengan VPS, proxy Cloudflare memberi tiga hal yang berharga dan gratis: menyembunyikan IP origin, WAF + Bot Fight Mode, dan caching yang melindungi kuota bandwidth Tencent Lighthouse. (Rekomendasi awal "DNS-only" di REVIEW hanya berlaku untuk Vercel, di mana dua CDN bertumpuk menyebabkan konflik.)

**Empat syarat wajib — kalau salah satu terlewat, proxy justru memperburuk keadaan:**

1. **SSL mode Full (strict)** + Cloudflare Origin Certificate (15 tahun) terpasang di Nginx. **Jangan pernah "Flexible"** — itu membuat hop ke origin tidak terenkripsi.
2. **Nginx harus membaca IP asli pengunjung:** `set_real_ip_from` dengan daftar range IP Cloudflare + `real_ip_header CF-Connecting-IP`. Tanpa ini, rate limiting melihat semua pengunjung sebagai segelintir IP Cloudflare dan praktis tidak membatasi apa pun. Sediakan cron untuk memperbarui daftar range.
3. **Firewall (ufw) hanya mengizinkan port 80/443 dari range IP Cloudflare.** Tanpa ini, penyerang tinggal menghubungi IP VPS langsung dan seluruh proteksi Cloudflare terlewati — yang menghapus alasan utama memakai proxy.
4. **Cache rules:** bypass cache untuk `/admin/*` dan `/api/*`. Cache agresif untuk `/media/*` dan `/_next/static/*` (aman karena nama file ber-hash), demi melindungi kuota bandwidth Lighthouse.

---

## D-03 · Docker untuk aplikasi, PostgreSQL di host

**Keputusan:** Next.js + Payload berjalan dalam container Docker. PostgreSQL di-install langsung di host lewat `apt`, **bukan** dalam container.

**Alasan Docker:** menyelesaikan masalah nyata — build di Windows menghasilkan binary `sharp` untuk `win32-x64` yang tidak jalan di Linux, dan errornya baru muncul saat upload gambar pertama di produksi. Dengan Docker, artifact-nya Linux sejak awal. Bonus: dev/prod parity, rollback semudah menjalankan tag image sebelumnya, dan Oktav memang ingin belajar Docker.

**Alasan PostgreSQL tetap di host:** ini soal risiko, bukan teknis. Database dalam container adalah tempat pemula paling sering kehilangan data (`docker compose down -v` menghapus volume). Di host: backup jadi `pg_dump` biasa, restore sederhana, hemat RAM di box 2GB. Memindahkan Postgres ke compose bisa jadi latihan lanjutan nanti.

**Wajib di `next.config.ts`:** `output: 'standalone'`. Ini memangkas image dari ~1,5GB jadi ~200–300MB — penting untuk disk 40GB dan untuk kecepatan push/pull.

**Tiga aturan mutlak:**

1. **Semua port bind ke localhost:** `-p 127.0.0.1:3000:3000`. Docker menulis aturan iptables sendiri dan **mengabaikan ufw** — port yang di-publish tanpa prefix localhost terbuka ke internet meskipun firewall menolaknya.
2. **Media wajib bind mount** dari host: `/var/lib/oktav/media` → container. Kalau folder media berada di dalam filesystem container, **setiap deploy menghapus seluruh gambar yang pernah di-upload.**
3. **Jangan pernah `docker compose down -v`.**

---

## D-04 · Build di PC lokal, distribusi lewat GitHub Container Registry

**Keputusan:**

```
PC Windows (Docker Desktop)
  └─ docker build (multi-stage) → push ke ghcr.io/oktavid/oktav-id:<sha>

VPS Singapore
  └─ docker pull → payload migrate → docker compose up -d
     └─ container listen di 127.0.0.1:3000
        └─ Nginx (aaPanel) proxy_pass + Cloudflare Origin Cert
```

**Alasan tidak build di VPS:** `next build` dengan Payload bisa memuncak di 1,5–2,5GB RAM. Box-nya hanya 2GB dan sudah menjalankan Postgres, Nginx, aaPanel, dan aplikasi. Build di server akan memicu OOM killer.

**Alasan GHCR, bukan `docker save` + `scp`:** gratis, terintegrasi dengan GitHub yang memang sudah dipakai, dan tidak perlu mengunggah 300MB dari koneksi rumah setiap deploy.

**Wajib di deploy script:** `payload migrate` dijalankan **sebelum** container baru naik. Kalau migrasi gagal, deploy dibatalkan. Ini langkah yang paling sering terlupa dan gejalanya membingungkan.

**Jalur upgrade (bukan sekarang):** pindahkan `docker build && push` ke GitHub Actions, sehingga deploy cukup `git push`. Ditunda supaya Oktav melihat dulu mekanismenya bekerja secara manual.

---

## D-05 · GitHub wajib, repo publik

**Keputusan:** repo GitHub **publik**, dengan secret scanning dan `gitleaks` di CI.

**Alasan:** aaPanel adalah panel manajemen server, bukan sistem CI — ia tidak bisa menyimpan riwayat versi maupun menyediakan environment build Linux. Keduanya justru yang dibutuhkan. Repo publik menambah nilai portofolio (rekruter bisa membaca kode), dengan konsekuensi kebijakan secret harus ditegakkan ketat.

**Pembagian peran:**

| Komponen | Ditangani |
|---|---|
| Source of truth, riwayat, rollback | GitHub |
| Build image | Docker Desktop di PC (nanti: GitHub Actions) |
| Deploy | `docker pull` + `compose up` di VPS |
| Reverse proxy, SSL, firewall UI, cron | aaPanel |
| Process manager | PM2 / Docker restart policy |
| PostgreSQL | `apt`, di luar aaPanel |

**Git flow:** `main` (produksi) + `dev`. Satu branch per fase (`feat/phase-2-home`) → merge ke `dev` → promote ke `main` setelah checkpoint QA fase. Commit mengikuti Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`) supaya entri CHANGELOG hampir otomatis.

**Tidak ada staging environment** di v1 — menggandakan beban ops untuk nilai yang terbatas di proyek solo.

**Catatan penting terkait D-16 (asset):** karena repo publik, asset bertema Nintendo yang di-commit ikut terpublikasi. Lihat D-16 untuk mitigasinya.

---

## D-06 · Backup: dua salinan, tanpa layanan pihak ketiga

**Keputusan:**

- **Di VPS** — cron harian 03:00: `pg_dump -Fc` + `rsync` folder media ke `/var/backups/oktav`. Retensi **14 hari**.
- **Di PC** — Windows Task Scheduler menarik folder itu via `rsync`/`scp` ke `D:\` setiap kali PC menyala. Retensi jangka panjang.
- **Ikut di-backup:** `docker-compose.yml` dan `.env` (dienkripsi dengan `age`). Tanpa keduanya, dump database saja tidak cukup untuk membangun ulang server.
- **Deteksi kegagalan:** ping ke healthchecks.io setiap backup sukses. Kalau ping tidak datang, email masuk. Backup yang gagal diam-diam sama dengan tidak punya backup.
- **Restore diuji sekali** sebelum konten asli pertama masuk. Masuk checklist go-live.

**Alasan tanpa R2:** dua salinan di dua lokasi fisik berbeda (VPS Singapore + PC di rumah) sudah memenuhi prinsipnya tanpa layanan tambahan, tanpa kredensial baru, dan tanpa 6 environment variable.

**Risiko sisa yang diterima sadar:** kalau VPS mati saat PC sudah lama tidak menyala, yang hilang adalah selisih waktu itu. Untuk situs portofolio, ini dinilai wajar.

**Kenapa ini prioritas nomor satu:** dengan database managed (Neon/Supabase) masih ada jaring pengaman bawaan. Di VPS **nol**. Satu disk korup atau satu perintah salah, seluruh konten hilang permanen — dan artikel blog adalah aset yang paling mahal dibuat ulang. Backup dipasang di **ROADMAP 3.9**, sebelum konten asli pertama masuk, bukan di fase akhir.

**Catatan:** vault Obsidian di `D:\oktav.id\vault` ikut aman lewat rutin backup PC ini.

---

## D-07 · Database: PostgreSQL self-host

**Keputusan:** PostgreSQL di-install lewat `apt` di VPS. Bukan Neon, bukan Supabase, bukan container.

**Alasan:** dengan aplikasi sudah di VPS yang sama, database eksternal hanya menambah latensi jaringan tanpa memberi apa pun. Juga menghapus dua masalah sekaligus: cold start compute Neon di free tier, dan kerumitan connection pooling di serverless.

**Efek samping positif:** Payload 3 memang paling sehat sebagai proses yang selalu hidup dengan satu connection pool. Keputusan memakai Payload jadi **lebih kuat**, bukan sekadar bisa dibenarkan.

---

## D-08 · Cloudflare R2 dibatalkan seluruhnya

**Keputusan:** tidak ada R2 dalam proyek ini. Media disimpan di disk VPS (`/var/lib/oktav/media`), disajikan Nginx, di-cache Cloudflare.

**Alasan:** alasan asli memakai R2 adalah filesystem Vercel yang read-only — itu tidak berlaku lagi. Kandidat penggunaan kedua (menyimpan backup) juga gugur setelah D-06.

**Konsekuensi:** `ENV_SETUP.md` kehilangan 6 variabel (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_ENDPOINT`, `R2_PUBLIC_URL`, `R2_REGION`), tidak ada storage adapter, tidak ada `cdn.oktav.id`. Arsitekturnya jadi lebih bersih.

**Wajib diingat:** karena media di disk, `next.config.ts` → `images.remotePatterns` tidak perlu domain eksternal, tapi media **wajib** bind mount (lihat D-03).

---

# BAGIAN 2 — STACK & VERSI

## D-09 · Versi dipatok

**Keputusan:**

| Komponen | Versi | Catatan |
|---|---|---|
| Node.js | LTS aktif | Dikunci lewat `.nvmrc` + base image Docker |
| Package manager | **pnpm** | Ditegakkan lewat field `packageManager` di `package.json` |
| Next.js | 15+ | Disyaratkan Payload 3 |
| Payload CMS | **3.x** | Sudah benar sejak awal — tidak ada yang perlu diganti |
| Tailwind CSS | **v4** | Lihat alasan di bawah |
| shadcn/ui | CLI versi yang mendukung Tailwind v4 | Style default `new-york` |
| PostgreSQL | Versi stabil dari `apt` Ubuntu 22.04 | |

**Kenapa Tailwind v4:** shadcn/ui sudah sepenuhnya mendukungnya dan itu default untuk proyek baru. Alasan spesifik untuk proyek ini: v4 memakai `@theme` berbasis CSS, dan `DESIGN_SYSTEM.md` sudah ditulis sebagai CSS variable — pemetaannya 1:1, tanpa duplikasi antara `tailwind.config.ts` dan `globals.css`.

**Peringatan untuk Claude Code:** banyak tutorial shadcn di internet masih mengasumsikan Tailwind v3. Jangan ikuti. Juga: `tailwindcss-animate` diganti `tw-animate-css` di v4.

---

## D-10 · Payload di-scaffold sejak Fase 0

**Keputusan:** proyek di-scaffold dengan Payload sejak commit pertama (`create-payload-app` atau `create-next-app` + Payload installer), **bukan** ditambahkan di Fase 3.

**Alasan:** Payload 3 bukan sekadar "diinstal" — ia mengharuskan route group `(payload)`, `withPayload()` membungkus `next.config.ts`, `importMap`, dan penyesuaian struktur `app/`. Melakukan itu di atas dua fase kode UI yang sudah jadi mengubah task rutin menjadi migrasi berisiko. Lagipula `ARCHITECTURE.md` §3 sudah mengasumsikan struktur `app/(site)/` vs `app/(payload)/` sejak awal — jadi dokumen arsitekturnya memang sudah menganggap Payload ada dari commit pertama.

**Konsekuensi:** ROADMAP Fase 3 menyusut jadi murni "definisikan collection", yang jauh lebih aman.

---

## D-11 · Environment variables

**Keputusan yang mengoreksi dokumen lama:**

- `PAYLOAD_PUBLIC_SERVER_URL` → **`NEXT_PUBLIC_SERVER_URL`**. Yang lama adalah konvensi Payload 2.x; di Payload 3 ia tidak dibaca siapa pun dan link media di admin akan rusak dengan gejala membingungkan.
- `NEXT_PUBLIC_SITE_URL` **dihapus**, digabung ke `NEXT_PUBLIC_SERVER_URL`. Dua variabel untuk satu nilai pasti akan divergen.
- `HCAPTCHA_SECRET` **dihapus** — captcha sudah diputuskan Turnstile (D-12).
- Semua variabel R2 **dihapus** (D-08).
- `UPSTASH_REDIS_*` **tidak jadi ditambahkan** (D-13).
- **Ditambahkan:** `SENTRY_DSN`, `PREVIEW_SECRET`.

**Pengelolaan di produksi:** `.env` adalah file biasa di disk VPS — tidak lagi terenkripsi otomatis seperti di Vercel. Wajib: `chmod 600`, owner user aplikasi, berada **di luar web root**, dan **tidak pernah ikut masuk ke dalam image Docker** (pakai `env_file` di compose).

---

# BAGIAN 3 — DESAIN & UX

## D-12 · Mockup adalah hakim, bukan DESIGN_SYSTEM.md

**Keputusan:** `ui-png/home-desktop.png` dan `ui-png/home-mobile.png` adalah **sumber kebenaran visual**. Di mana pun `DESIGN_SYSTEM.md` bertentangan dengan mockup, dokumennya yang salah dan harus diperbaiki.

**Alasan:** prioritas utama Oktav adalah hasil akhirnya mirip mockup. Dokumen lama akan menghasilkan situs yang sangat berbeda.

**Tujuh koreksi yang sudah diterapkan ke `DESIGN_SYSTEM.md`:**

1. **Layout Home adalah bento grid**, bukan tumpukan section vertikal. Dokumen lama mendeskripsikannya sebagai daftar section berurutan.
2. **Kartu punya sudut membulat dan bayangan lembut**, bukan "sudut tegas tanpa border-radius". Estetikanya: **cangkang modern, isi pixel-art**.
3. **Sistem dua font** — mockup sudah menjawabnya sendiri. Font pixel hanya untuk chrome; semua isi memakai sans.
4. **Token warna yang hilang ditambahkan** — ungu banner, tiga warna badge kategori, varian dark yang belum lengkap, focus ring, success/error/warning.
5. **Navbar putih**, bukan navy. (Footer tetap navy.)
6. **Toggle tema memakai ikon hati**, bukan matahari/bulan.
7. **Urutan section berbeda antar breakpoint** — dan itu disengaja. `UX_FLOW.md` §3.2 ("urutan konten dipertahankan sama") yang harus dikoreksi.

### D-12b · Sembilan koreksi dari prototipe (2026-08-04)

Prototipe `prototype/home-prototype.html` dibangun dan diuji langsung di browser. Ia menemukan sembilan hal yang salah di dokumen — semuanya sudah masuk `DESIGN_SYSTEM.md` v3.0:

| # | Dugaan lama | Kenyataan (diukur dari mockup) |
|---|---|---|
| 1 | Press Start 2P | **Departure Mono** — monospace pixel, descender penuh, SIL OFL |
| 2 | Radius 24px | **12px** — diukur dari profil lengkung sudut |
| 3 | Latar halaman abu, kartu putih | **Terbalik**: halaman `#FEFEFE`, kartu `#FBF9F5` |
| 4 | Kartu punya border 1px | **Tanpa border** — hanya lengkung + bayangan halus |
| 5 | Header & footer bar selebar layar | Keduanya **kartu membulat** di dalam container |
| 6 | Container dibatasi 1478px | **Lebar penuh** (mockup memakai 96% lebar kanvas) |
| 7 | Nav memakai font pixel | Nav & tagline memakai **sans tebal** |
| 8 | Jarak seragam 14px | **11px horizontal, 16px vertikal** |
| 9 | Grid tech 4×4 | **4×5 = 20 sel**, mengisi tinggi kartu penuh |

**Keputusan yang menyimpang dari mockup, disengaja:** teks isi (paragraf, deskripsi kartu) memakai font pixel, bukan sans seperti di mockup — agar tema retro lebih terasa. Konsekuensinya harus diuji pada artikel blog 1.000 kata di Fase 4.

**Batas yang tidak bisa dilewati:** mockup adalah gambar hasil generate AI. Bentuk hurufnya bukan dari file font mana pun, jadi **tidak ada font nyata yang akan 100% sama**. Departure Mono adalah yang terdekat.

**Catatan penting:** yang selama ini disebut "mockup mobile" sebenarnya **tablet (~860px)**. Nav-nya masih horizontal penuh, tech stack masih 4 kolom. **Tidak ada desain untuk layar HP 375px.** Spesifikasi HP di `DESIGN_SYSTEM.md` ditulis oleh Claude dan **ditandai belum divalidasi secara visual** — bagian ini perlu dicek mata sendiri saat Fase 2.

---

## D-13 · Tipografi: dua font, aturan tegas

**Keputusan:**

| Peran | Font | Batasan |
|---|---|---|
| Chrome (nav, judul section, tombol, headline hero, LVL/EXP, "PRESS START", "WORLD 0-1") | **Press Start 2P** | Maksimal ±30 karakter per elemen. **Tidak pernah** untuk paragraf |
| UI & teks pendek (judul kartu, deskripsi, label, form) | **Pixelify Sans** | |
| Badan artikel blog | **Sans bersih** (Inter/Nunito), 17–18px, max-width 65ch | |

**Alasan:** Press Start 2P adalah monospace yang sangat lebar — pada 14px, satu baris 60 karakter memakan ~840px, yang berarti paragraf blog pecah tak terbaca di layar HP. Untuk artikel 1.000 kata (prasyarat AdSense), ini bukan sekadar tidak nyaman: bounce rate tinggi merugikan SEO **dan** pendapatan iklan sekaligus.

**Yang meyakinkan:** mockup Oktav sendiri **sudah** memakai sistem ini. Judul kartu "Inventory System", deskripsi project, teks experience, label tech stack — semuanya sans, bukan pixel. Keputusan ini hanya membuat eksplisit apa yang sudah didesain.

**Validasi:** tulis satu artikel 1.000 kata sungguhan, baca di HP di bawah matahari. Kalau tidak sanggup diselesaikan sendiri, jangan dipaksakan ke pengunjung.

---

## D-14 · Rate limiting cukup in-memory

**Keputusan:** rate limiting form contact diimplementasikan in-memory di API route. Batas 5 submission/IP/jam via `CONTACT_FORM_RATE_LIMIT`.

**Alasan:** rekomendasi awal (Upstash Redis) hanya perlu di serverless, di mana tiap invocation bisa jatuh di instance berbeda. Proses Node yang hidup terus punya memori persisten.

**Syarat mutlak:** **PM2/Docker jalankan satu instance, bukan cluster mode.** Begitu ada beberapa worker, tiap worker punya counter sendiri dan proteksinya bocor lagi. Di 2 vCPU untuk situs portofolio, satu instance memang sudah cukup.

**Syarat kedua:** Nginx harus meneruskan IP asli (D-02 syarat 2), kalau tidak yang dibatasi adalah IP Cloudflare.

**Proteksi berlapis tetap:** Cloudflare Turnstile + honeypot + rate limiting + validasi server-side.

---

## D-15 · Sembilan belas keputusan produk

| # | Keputusan | Pilihan | Catatan |
|---|---|---|---|
| 1 | Anti-spam | **Cloudflare Turnstile** | Satu ekosistem dengan Cloudflare, lebih privacy-friendly dari reCAPTCHA. hCaptcha dihapus dari ENV_SETUP |
| 2 | Sumber flag GeoLab | **`SiteSettings.geolabEnabled` di CMS** | Bisa dimatikan dari admin dalam 5 detik tanpa redeploy — persis tujuan flag-nya. Env var dihapus. Route `/geolab` wajib `notFound()` kalau flag mati, bukan sekadar menyembunyikan item nav |
| 3 | Collection `Submissions` | **Wajib, bukan opsional** | Disimpan **sebelum** email dikirim, supaya lead tidak hilang saat Resend gagal |
| 4 | Revalidasi ISR | **On-demand** via hook Payload `afterChange`/`afterDelete` + fallback `revalidate = 3600` | Time-based saja berarti update konten baru muncul sejam kemudian. Karena Payload 3 satu proses dengan Next, `revalidatePath()` bisa dipanggil langsung dari hook tanpa endpoint HTTP |
| 5 | Animasi | **IntersectionObserver**, tanpa framer-motion | Hemat bundle, cukup untuk kebutuhan scroll-reveal |
| 6 | Detail project | **Halaman `/projects/[slug]`**, bukan modal | Modal tidak bisa di-index Google |
| 7 | OG image | **Statis di v1** | `@vercel/og`-style dinamis ditunda ke v1.1 |
| 8 | Daftar panjang | **Pagination**, bukan infinite scroll | Lebih baik untuk SEO, lebih sederhana |
| 9 | Search blog | **Tidak di v1** | Dipindahkan ke PRD §7 Out of Scope |
| 10 | Terms of Service | **Ya, dibuat** | Infrastrukturnya sama dengan Privacy Policy |
| 11 | Form "Notify me" GeoLab | **Tidak dibuat** | CTA mengarah ke `/contact?ref=geolab`. `referenceType` di `Submissions` bertambah opsi `geolab` |
| 12 | Repo | **Publik** + secret scanning + gitleaks | |
| 13 | Blok page builder | **Dipangkas jadi 3**: `RichTextBlock`, `ImageTextBlock`, `CTABlock` | `HeadingBlock` & `DividerBlock` duplikat fungsi richText Lexical. `BadgeBlock` jadi field `badge` biasa di level dokumen `Pages`. `GalleryBlock` ditunda. Menghemat ±40% beban ROADMAP 3.4 + 4.6 |
| 14 | Kategori blog | **Collection `Categories`** dengan relationship | Memungkinkan arsip `/blog/category/[slug]` dan tambah kategori tanpa redeploy |
| 15 | Kategori project & video | **Tetap `select`** | Terikat ke logika filter UI dan ikon kategori; jumlahnya stabil. Rigiditas di sini justru tepat |
| 16 | Draft & preview | **`versions: { drafts: true, autosave }` bawaan Payload** | Menggantikan field `status` manual, yang tidak memberi autosave, riwayat, maupun rollback |
| 17 | Analytics | **GA4 + Consent Mode v2** | Tetap GA4 karena AdSense dipertahankan |
| 18 | Staging environment | **Tidak ada** | |
| 19 | Monitoring | **Sentry free tier + healthchecks.io** | |

---

# BAGIAN 4 — ASSET & KONTEN

## D-16 · Asset bertema Nintendo: pakai dulu, ganti sebelum go-live

**Keputusan:** sprite bergaya Nintendo (pipa hijau, blok tanya, bata, coin) dipakai selama pengembangan. Oktav akan membuat asset pengganti orisinal sendiri sebelum peluncuran.

**Kenapa ini perlu dicatat:** pipa hijau, blok tanya kuning, pola bata, dan frasa "World 1-1" adalah ikonografi Mario yang sangat spesifik dan dilindungi. Gaya 8-bit generik aman; replika elemen Mario di situs yang menghasilkan uang (AdSense + akuisisi klien) berada di zona abu-abu, dan Nintendo secara historis agresif menegakkan haknya.

**Empat pengaman supaya penggantian nanti murah:**

1. **Teks diganti sekarang, bukan nanti** — "WORLD 1-1" → **"WORLD 0-1"**. Teks tidak butuh redesign, jadi tidak ada alasan menundanya.
2. **Penamaan file semantik, bukan brand:** `sprite-pipe.svg`, `sprite-block-question.svg`. Penggantian nanti cukup menimpa file, nol perubahan kode.
3. **Semua sprite dirujuk lewat satu lapisan komponen** di `components/game/`, tidak tersebar sebagai `<img>` di banyak halaman.
4. **Tenggat: sebelum Fase 9 (go-live)**, bukan sebelum Fase 1. Selama masih development lokal, risikonya nol — yang mengubah hitungan adalah publikasi, dan **repo publik ikut terhitung** (D-05). Kalau asset pengganti belum siap saat go-live, jalan keluarnya murah: jadikan repo privat dulu.

**Tambahan di `ASSET_PLAN.md`:** kolom **Lisensi**, kolom **Atribusi wajib?**, dan status **sementara/final** per asset. Aturan keras: **tolak semua asset berlisensi non-commercial** — bertentangan dengan tujuan monetisasi. Asset CC-BY dicatat di `public/assets/CREDITS.md`.

---

## D-17 · Penyimpanan asset: statis vs CMS

**Keputusan — dua kelompok yang tidak boleh tertukar:**

- **Statis, di repo `public/assets/`:** aset tema yang tidak pernah berubah lewat CMS — `sprites/`, `icons/`, `avatars/`, `backgrounds/`, `og/og-default.png`, favicon. Ini di-commit ke Git.
- **Dinamis, di `/var/lib/oktav/media` (bind mount):** semua yang di-upload lewat admin — screenshot project, gallery, thumbnail video, cover blog, gambar di dalam block.

**Konsekuensi:** folder `projects/` dan `videos/` **dihapus** dari struktur `public/assets/` di `ASSET_PLAN.md`. Keduanya adalah field CMS (`coverImage`, `gallery`, `thumbnail`); menaruhnya di `public/` berarti setiap project baru butuh commit + redeploy, persis yang dihindari PRD §8.2.

**Aturan render pixel-art:** semua sprite raster wajib `image-rendering: pixelated`, dan `next/image` memakai `unoptimized` atau ukuran eksak. Tanpa ini, optimizer akan me-resample dan mengaburkan pixel-art — satu baris CSS yang kalau terlewat merusak premis visual seluruh proyek.

---

## D-18 · Content Track: 6 artikel, paralel sejak Fase 4

**Keputusan:** menulis artikel blog adalah **jalur kerja paralel yang dimulai di Fase 4**, bukan task di Fase 8.

**Alasan:** ROADMAP lama menyatakan AdSense di-submit "setelah ada beberapa artikel blog live", tapi tidak ada satu pun task untuk **menulis** artikel itu. Ini jalur kritis yang tersembunyi sebagai anak kalimat — pekerjaan tersulit dan terlama di proyek ini.

**Target:** 6 artikel orisinal, minimal 1.000 kata — 2 tutorial, 2 tips, 2 studi kasus project. Studi kasus paling efisien karena melayani SEO, AdSense, dan akuisisi klien sekaligus, dan materinya sudah ada di halaman Projects.

**Sumber bahan yang sudah tersedia:** pengalaman deploy Payload ke VPS dengan Docker, konfigurasi Cloudflare origin certificate, dan jebakan Docker menembus ufw — semuanya topik yang dicari orang dan akan dialami dalam minggu-minggu ke depan. Catat lewat `/daily` di vault Obsidian saat masih segar.

**Fase 9 dilepas dari Fase 8:** situs go-live duluan, AdSense menyusul. Urutan lama menyiratkan AdSense memblokir peluncuran.

---

# BAGIAN 5 — WORKFLOW & TOOLING

## D-19 · Graphify ditunda sampai setelah Fase 4

**Keputusan:** Graphify tetap terinstall, tapi **tidak dijalankan** di `porto-a` sampai `src/` berisi 50+ file (perkiraan: setelah Fase 4).

**Alasan:** nilai Graphify berbanding lurus dengan ukuran dan usia codebase — kekuatannya ada di onboarding codebase asing dan menelusuri arsitektur lintas modul. `oktav.id` hari ini punya nol baris kode; graph dari repo kosong tidak berisi apa-apa.

**Yang sebenarnya menghemat token di proyek ini,** berurutan menurut dampak: (1) `CLAUDE.md` di root, (2) kolom "Selesai jika" di ROADMAP yang menghentikan agen berkeliaran, (3) `docs/` yang konsisten sehingga tidak perlu dibaca semua untuk mencari mana yang benar.

**Jangan** export graph ke dalam vault Obsidian (`--obsidian-dir`) — itu menumpahkan ratusan file generated dan mengotori pencarian.

---

## D-20 · Obsidian vault: memori manusia, bukan memori agen

**Keputusan:** vault di `D:\oktav.id\vault` dipakai untuk goal, progres harian, dan draft artikel. **Bukan** untuk keputusan teknis.

**Pembagian wilayah — aturan mutlak:**

| Isi | Rumahnya |
|---|---|
| Keputusan teknis, arsitektur, schema | `porto-a/docs/` |
| Goal, jadwal, refleksi, progres harian | `vault/` |
| Ide & draft artikel blog | `vault/` |
| Kredensial, isi `.env` | Tidak di mana pun selain server |

**Alasan:** kalau catatan proyek hidup di vault **dan** di `docs/`, keduanya akan berbeda dalam sebulan — penyakit yang sama dengan dua sumber kebenaran untuk satu flag. Entry `/project new` di vault cukup **menautkan** ke `docs/ROADMAP.md`, jangan menyalin isinya.

**Aturan pemindahan:** keputusan teknis yang muncul saat coding boleh dicatat di daily note, tapi **dipindahkan ke `DECISIONS.md` di akhir hari**. Daily note adalah buffer, bukan arsip.

**Mulai minimal:** hanya `/daily` dan `/weekly`. Skill lain (`/monthly`, `/review`, keempat agent) ditunda sampai ritme dua yang pertama jalan sendiri. `/daily` dimulai di hari pertama Fase 0 — daily note kosong tiga hari berturut-turut adalah cara tercepat membunuh kebiasaan.

**Vault di-push ke GitHub privat** (berisi goal pribadi), lewat skill `/push` yang sudah tersedia.

---

# BAGIAN 6 — CELAH YANG DITUTUP

Ringkasan hal yang sebelumnya tidak ada di dokumen mana pun dan sekarang wajib masuk:

| Area | Yang ditambahkan | Masuk ke |
|---|---|---|
| Server hardening | Port aaPanel diganti + IP allowlist, panel SSL + 2FA, SSH key-only, `PermitRootLogin no`, fail2ban, `unattended-upgrades`, ufw default deny | `SECURITY.md` §9 baru |
| Security headers | HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, CSP (Report-Only di Fase 7 → enforce di Fase 9) di `next.config.ts` | `SECURITY.md` §4b |
| Admin noindex | `/admin` mengirim `X-Robots-Tag: noindex` — `robots.txt` hanya *meminta*, tidak mencegah indexing | `SECURITY.md`, `SEO_ANALYTICS.md` |
| Collection `Media` | Belum pernah didefinisikan padahal 6 field merujuk padanya. `alt` **wajib** di level schema demi UX_FLOW §4.3. SVG **tidak** diizinkan (bisa memuat `<script>`) | `CMS_SCHEMA.md` §0 |
| `Skills` | Tidak punya field `name` — schema-nya harfiah tidak bisa merender halaman yang dijanjikan. Tambah `name`, `description`, `icon` | `CMS_SCHEMA.md` §5 |
| `Experience` | Tambah `company` + `companyUrl`, keduanya **opsional** (mockup sengaja tidak menampilkannya untuk pekerjaan freelance) | `CMS_SCHEMA.md` §4 |
| Nama collection | ARCHITECTURE menulis `Videos`/`Posts`, CMS_SCHEMA menulis `AIVideos`/`BlogPosts`. **CMS_SCHEMA yang menang.** ARCHITECTURE juga melewatkan `TechStack`, `Media`, `Submissions` | `ARCHITECTURE.md` §3 |
| Halaman error & empty state | `not-found.tsx` bertema Game Over (status 404 sungguhan), `error.tsx`, `loading.tsx`, 3 empty state (belum ada project / belum ada artikel / filter kosong). Route `[slug]` wajib `notFound()` kalau dokumen tidak ada **atau** draft | `UX_FLOW.md`, `ROADMAP.md` |
| Structured data | JSON-LD: `Person` + `WebSite` di `/`, `BlogPosting` di artikel, `CreativeWork` di project, `BreadcrumbList`. Plus canonical URL (wajib begitu ada filter query param) dan RSS `/blog/feed.xml` | `SEO_ANALYTICS.md` §5b |
| Kontras warna | Token teks dipisah dari token dekoratif. Validasi dipindah ke **ROADMAP 1.2**, bukan 9.3 — menemukan warna aksen gagal kontras setelah situs jadi adalah refactor terburuk yang bisa dihindari | `DESIGN_SYSTEM.md`, `ROADMAP.md` |
| Testing & CI | GitHub Actions (`tsc --noEmit`, eslint, `next build`, `npm audit --audit-level=high`), 2 test Playwright (form contact + navigasi), `@axe-core/playwright` menggantikan audit a11y manual, Dependabot security-updates | `ROADMAP.md` 0.8 / 5.9 / 9.3 |
| Biaya operasional | Tabel layanan · tier · batas · pemicu naik tier. Catat khusus: Resend free 100 email/hari, kuota bandwidth Lighthouse | `PRD.md` §10 baru |
| Kriteria sukses terukur | LCP < 2.5s, INP < 200ms, CLS < 0.1 di mobile, Lighthouse Performance ≥ 90 di `/` dan `/blog/[slug]`. "Core Web Vitals baik" tidak bisa diuji | `PRD.md` §6.2 & §8 |
| Privasi | Consent Mode v2 (default `denied`, dimuat **sebelum** GA4), banner tiga aksi (Accept all / Reject all / Preferences), kerangka wajib Privacy Policy merujuk UU PDP No. 27/2022, purge otomatis `Submissions` > 12 bulan | `SEO_ANALYTICS.md`, `SECURITY.md` §7 |
| Acceptance criteria | Kolom **"Selesai jika"** di setiap task ROADMAP, harus bisa diobservasi. Ini perubahan dengan dampak terbesar terhadap kualitas hasil Claude Code | `ROADMAP.md` |
| Filter komponen | `DropdownMenu` (menu perintah) diganti `ToggleGroup` desktop + `Select` mobile — semantik ARIA yang benar untuk pemilihan nilai | `DESIGN_SYSTEM.md` §5 |
| Pemetaan versi | `0.1.0` = Fase 0–2, `0.2.0` = Fase 3–4, `0.3.0` = Fase 5–6, `0.4.0` = Fase 7–8, `1.0.0` = Fase 9 | `CHANGELOG.md` |
| Konflik DNS email | Cloudflare Email Routing pakai MX di **apex** `oktav.id` (terima). Resend pakai subdomain **`send.oktav.id`** (kirim) supaya tidak bertabrakan. Wajib SPF + DKIM + **DMARC** (`p=none` → `p=quarantine`). Email notifikasi set `Reply-To` = email pengunjung | `ARCHITECTURE.md` §5 |
| Generate tipe Payload | `payload generate:types` masuk script CI — tanpa ini tipe CMS selalu basi dan alasan memilih TypeScript hilang | `ROADMAP.md` 3.8b |

---

# Riwayat Perubahan

| Tanggal | Perubahan |
|---|---|
| 2026-08-01 | Review 12 dokumen perencanaan selesai — 5 blocker, ~40 temuan, 18 keputusan terbuka |
| 2026-08-02 | Hosting pindah Vercel → VPS Tencent Lighthouse Singapore + aaPanel. B-01, B-03, T-01 gugur |
| 2026-08-02 | Cloudflare proxy dibalik jadi aktif; Docker + GHCR dipilih; R2 dibatalkan; backup tanpa layanan pihak ketiga |
| 2026-08-02 | Mockup ditinjau langsung — 7 pertentangan dengan `DESIGN_SYSTEM.md` ditemukan; mockup ditetapkan sebagai hakim |
| 2026-08-02 | Seluruh 18 keputusan terbuka ditutup; Graphify ditunda; peran vault Obsidian ditetapkan |
| 2026-08-04 | Prototipe HTML dibangun & diuji langsung di browser. Sembilan koreksi terhadap `DESIGN_SYSTEM.md` ditemukan — semuanya sudah masuk ke v3.0 |
| 2026-08-12 | Nav link + tagline navbar diganti dari Inter (sans) ke Departure Mono (pixel), menyimpang dari mockup atas permintaan Oktav setelah melihat hasil render — DESIGN_SYSTEM.md §2.1/§2.3 diperbarui. Utility `font-nav` dihapus dari `globals.css` (tidak dipakai lagi), Inter tetap ter-load untuk kandidat font badan blog §2.4 |
| 2026-08-12 | ROADMAP Task 1.1 masih menyebut skema font lama (Press Start 2P, Pixelify Sans, Inter) dari D-13 — belum disinkronkan setelah D-12b menggantikannya dengan Departure Mono + Inter di `DESIGN_SYSTEM.md` v3.0. Diperbaiki: ROADMAP mengikuti dokumen terbaru (Departure Mono + Inter) |
| 2026-08-12 | `DESIGN_SYSTEM.md` §3.2 dikoreksi berdasarkan `prototype/home-prototype.html` (sudah divalidasi visual): `--green` (isian) `#4CAF50`→`#5DBE3F`. Token baru `--yellow-banner: #FFD84D` ditambah — dipakai konstan di light & dark untuk teks "PRESS START" di atas `--bg-banner`, terpisah dari `--yellow: #F6C90E` (isian) |
| 2026-08-12 | `ASSET_PLAN.md` §5: sumber asset `prototype/assets/*.png` diklarifikasi — dibeli dari Fiverr, hak pakai komersial milik Oktav. Asset bertema Mario (coin, blok tanya, pipa, bata) tetap dipakai sementara sesuai D-16, pengganti orisinal masih direvisi Oktav |
| 2026-08-12 | Token baru `--navy-foreground` ditambah ke `DESIGN_SYSTEM.md` §3.1/§3.5 (light `#FFFDF9`, dark `#0B0D17`, ikut terbalik seperti `--navy`) — dibutuhkan Task 1.6 (Footer) untuk warna teks di atas latar navy, sebelumnya tidak terdokumentasi meski `prototype/home-prototype.html` sudah memakainya |
| 2026-08-12 | Validasi kontras (`scripts/check-contrast.mjs`) menemukan 11 pasangan gagal AA. Perbaikan: `--muted` `#6B7280`→`#565F6C`; `--green-text` dikembalikan ke `#2F7A34` (nilai prototipe `#2E8B22` gagal AA bahkan di `--bg-page`, ternyata hanya dipakai prototipe sebagai gradient dekoratif, bukan teks); `--red-text`/`--green-text` ditambah varian dark (`#FF6B6B`/`#5DBE3F`, pinjam nilai `--red`/`--green` dark) karena sebelumnya tidak ada varian dark sama sekali; aturan baru: `--red-text`/`--green-text` hanya dipakai di atas `--bg-page`/`--bg-card`, tidak di atas kartu bertinta |
