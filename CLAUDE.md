# oktav.id — Konteks Proyek untuk Claude Code

Website portofolio pribadi bertema pixel/retro 8-bit. Pemilik: Oktav, Full Stack Developer & AI Video Editor.

---

## BACA INI DULU — sebelum menulis kode apa pun

Urutan wajib di setiap sesi baru:

1. **`docs/DECISIONS.md`** — semua keputusan final beserta alasannya. Ini sumber kebenaran tertinggi.
2. **`docs/ROADMAP.md`** — task berurutan dengan kolom "Selesai jika". Kerjakan sesuai urutan.
3. Dokumen spesifik sesuai task yang sedang dikerjakan (lihat tabel di bawah).

**Jangan** membaca seluruh isi `docs/` setiap sesi. Baca dua file di atas, lalu hanya dokumen yang relevan dengan task saat ini.

**`docs/REVIEW_2026-08-01.md` BUKAN instruksi.** Itu audit historis yang sebagian sarannya sudah kedaluwarsa (masih menyebut Vercel, Neon, R2, Upstash — semuanya sudah dibatalkan). Abaikan kecuali sedang mencari daftar masalah yang belum ditutup.

---

## Stack Final

| Layer | Pilihan |
|---|---|
| Framework | Next.js 15+ (App Router), TypeScript |
| CMS | Payload CMS 3.x — di-scaffold sejak commit pertama, bukan ditambahkan belakangan |
| Database | PostgreSQL, self-host di VPS via `apt` |
| Styling | Tailwind CSS **v4** (`@theme` di CSS, bukan `tailwind.config.ts`) |
| Komponen | shadcn/ui, style `new-york` |
| Package manager | **pnpm** |
| Email | Resend (kirim) + Cloudflare Email Routing (terima) |
| Hosting | VPS Tencent Lighthouse Singapore, Ubuntu 22.04, aaPanel |
| Runtime | Docker (aplikasi) + PostgreSQL di host |
| CDN/DNS | Cloudflare, **proxy aktif** |
| Registry | GitHub Container Registry |

**Tidak dipakai (jangan diusulkan):** Vercel, Neon, Supabase, Cloudflare R2, Upstash Redis, framer-motion.

---

## MODE KERJA — SATU TASK PER GILIRAN

**Ini aturan paling penting di file ini. Langgar ini, dan seluruh proses rusak.**

Kerjakan **satu task ROADMAP per giliran**. Jangan pernah mengerjakan dua task sekaligus, walaupun terlihat sepele atau saling berhubungan.

### Siklus wajib untuk setiap task

**1. Sebelum mulai — minta izin, lalu BERHENTI:**

```
Task 0.3 — Commit folder docs/ + CLAUDE.md + ui-png/ ke repo
Kenapa   : konteks penuh tersedia sejak awal
Akan saya: git add docs/ CLAUDE.md ui-png/ ; commit "docs: konteks perencanaan"
Selesai jika: ketiganya ada di repo, CLAUDE.md di root
Lanjut?
```

Tunggu jawaban Oktav. **Jangan menulis kode apa pun sebelum dia menjawab.**

**2. Setelah dia setuju** — kerjakan task itu saja.

**3. Setelah selesai — laporkan, lalu BERHENTI lagi:**

- File apa yang dibuat/diubah
- **Bukti** bahwa kondisi "Selesai jika" terpenuhi (perintah yang dijalankan + hasilnya, bukan klaim)
- Kalau ada yang menyimpang dari rencana, sebutkan
- Commit dengan Conventional Commits
- Lalu tanya: "Lanjut ke task berikutnya?"

**Jangan** langsung mulai task berikutnya. **Jangan** menawarkan "sekalian saya kerjakan X juga".

### Kapan harus berhenti dan bertanya

- Sebuah keputusan di `DECISIONS.md` terasa salah saat dikerjakan
- Dokumen saling bertentangan
- Kondisi "Selesai jika" tidak bisa dipenuhi apa adanya
- Perlu memasang dependency yang tidak disebut di `ARCHITECTURE.md`
- Task ternyata butuh sesuatu dari task lain yang belum dikerjakan

Dalam semua kasus ini: **berhenti, jelaskan, tunggu keputusan.** Jangan berimprovisasi.

### Di akhir setiap fase

Setelah task terakhir sebuah fase selesai:

1. Ringkas apa yang dihasilkan fase itu
2. Jalankan checkpoint QA fase tersebut
3. Update `CHANGELOG.md`
4. Merge branch fase ke `dev`
5. **Berhenti.** Tunggu persetujuan Oktav sebelum membuka fase berikutnya.

---

## Ponytail — WAJIB DIBACA

Proyek ini memakai aturan [ponytail](https://github.com/DietrichGebert/ponytail): pilih solusi dengan kode paling sedikit.

**Baca `docs/PONYTAIL.md` di awal setiap sesi.** Aturan lengkapnya ada di sana, disalin manual karena `/plugin` hanya tersedia di Claude Code versi terminal.

Ringkasnya — sebelum menulis kode, berhenti di anak tangga pertama yang cukup:
perlu dibangun? → stdlib? → fitur native? → dependency yang sudah ada? → satu baris? → baru kode minimum.

**Aturan presedensi — penting:**

Ponytail mengatur **cara** sesuatu diimplementasikan. `DECISIONS.md` mengatur **apa** yang dibangun.

- ✅ Ponytail **boleh** memangkas: library yang tidak perlu, abstraksi prematur, wrapper, konfigurasi berlebihan, kode yang bisa diganti fitur native.
- ❌ Ponytail **tidak boleh** memangkas keputusan yang sudah diambil di `DECISIONS.md`. Kalau ia menyarankan "Payload tidak perlu, pakai MDX saja" atau "Docker berlebihan" — itu di luar wewenangnya. Keputusan itu sudah dibahas dan punya alasan.

**Tidak pernah boleh dipangkas, apa pun alasannya:**

- Rate limiting, Turnstile, honeypot, validasi server-side (`SECURITY.md` §2)
- Backup otomatis + uji restore (`SECURITY.md` §10)
- Security headers & CSP (`SECURITY.md` §4)
- Hardening server (`SECURITY.md` §9)
- Filter `_status: published` di setiap query frontend
- `payload migrate` sebelum container naik
- Field `alt` wajib di collection `Media`
- Menyimpan ke `Submissions` sebelum mengirim email

Kalau ponytail mengusulkan menghapus salah satu di atas: **tolak, dan lanjutkan sesuai dokumen.**

Di akhir setiap task, sebelum commit, tinjau diff dengan pertanyaan ponytail: adakah baris yang tidak perlu ada, abstraksi yang tidak diminta, atau dependency yang bisa dihindari? Tandai penyederhanaan yang disengaja dengan komentar `ponytail:` beserta batas dan jalur peningkatannya.

---

## Aturan Kerja

1. **Jangan ubah keputusan di `DECISIONS.md` secara sepihak.** Kalau sebuah keputusan terasa salah saat coding, berhenti dan tanyakan. Kalau disetujui berubah, catat di §Riwayat Perubahan `DECISIONS.md`.
2. **Ikuti urutan ROADMAP.** Setiap task punya kolom "Selesai jika" — jangan lanjut sebelum kondisi itu benar-benar terpenuhi dan terverifikasi.
3. **Satu fase = satu branch** (`feat/phase-2-home`), merge ke `dev`, promote ke `main` setelah checkpoint QA.
4. **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`).
5. **Tidak ada hex warna hardcode** di komponen. Semua lewat CSS variable dari `DESIGN_SYSTEM.md` §3.
6. **Tidak ada secret di kode.** Semua lewat environment variable. Repo ini **publik**.
7. Setelah fase selesai: update `CHANGELOG.md`.

---

## Prioritas Utama Pemilik

**Hasil akhirnya harus mirip mockup** di `ui-png/home-desktop.png` dan `ui-png/home-mobile.png`.

Kalau `DESIGN_SYSTEM.md` bertentangan dengan mockup, **mockup yang menang** — laporkan agar dokumennya diperbaiki.

Tiga hal yang paling sering salah dipahami:

- Home adalah **bento grid**, bukan tumpukan section vertikal.
- Kartu punya **sudut membulat dan bayangan lembut**. Estetikanya "cangkang modern, isi pixel-art" — bukan UI pixel tajam.
- Font pixel (Press Start 2P) **hanya untuk chrome** (nav, judul section, tombol, headline hero). Semua isi memakai Pixelify Sans; artikel blog memakai Inter.

Catatan: yang bernama `home-mobile.png` sebenarnya **tablet ~860px**. Tidak ada mockup untuk HP 375px — spesifikasinya di `DESIGN_SYSTEM.md` §2.3 ditulis oleh Claude dan belum divalidasi visual.

---

## Peta Dokumen

| Butuh tahu tentang | Baca |
|---|---|
| Keputusan & alasannya | `docs/DECISIONS.md` |
| Urutan kerja & acceptance criteria | `docs/ROADMAP.md` |
| Warna, layout bento, font, komponen | `docs/DESIGN_SYSTEM.md` |
| Schema Payload, collection, field | `docs/CMS_SCHEMA.md` |
| Stack, struktur folder, Docker, deploy | `docs/ARCHITECTURE.md` |
| Route & isi halaman | `docs/SITEMAP.md` |
| Alur user, state error/empty, a11y | `docs/UX_FLOW.md` |
| Environment variable | `docs/ENV_SETUP.md` |
| Hardening server, headers, backup | `docs/SECURITY.md` |
| Meta tags, JSON-LD, GA4, AdSense | `docs/SEO_ANALYTICS.md` |
| Daftar & lisensi asset | `docs/ASSET_PLAN.md` |
| Tujuan produk, scope, biaya | `docs/PRD.md` |
| Ritme kerja harian, vault, Graphify | `docs/WORKFLOW.md` |
| Aturan menulis kode seminimal mungkin | `docs/PONYTAIL.md` |

---

## Jebakan yang Sudah Diketahui

Semuanya sudah pernah memakan waktu orang lain — jangan diulang.

- **Media wajib bind mount** dari host. Kalau di dalam container, setiap deploy menghapus semua gambar yang di-upload.
- **Docker mengabaikan ufw.** Selalu bind port ke `127.0.0.1:`, jangan `0.0.0.0`.
- **Rate limiting harus baca `CF-Connecting-IP`**, bukan `x-forwarded-for` — kalau tidak, semua pengunjung terlihat sebagai IP Cloudflare.
- **PM2/Docker satu instance saja**, bukan cluster — rate limiting in-memory bocor kalau ada beberapa worker.
- **`payload migrate` wajib jalan sebelum container baru naik.** Gagal migrasi = batalkan deploy.
- **`NEXT_PUBLIC_SERVER_URL`**, bukan `PAYLOAD_PUBLIC_SERVER_URL` (itu konvensi Payload 2.x, tidak dibaca siapa pun).
- **Sprite pixel-art butuh `image-rendering: pixelated`** dan `next/image` `unoptimized`, kalau tidak jadi kabur.
- **Tailwind v4**, bukan v3 — banyak tutorial shadcn di internet masih v3. `tailwindcss-animate` → `tw-animate-css`.
- **Semua query frontend wajib filter `_status: published`**, kecuali saat `draftMode()` aktif — kalau lupa, draft bocor ke publik.
- **Route catch-all `[slug]` wajib `notFound()`** kalau dokumen tidak ada atau masih draft, kalau tidak jadi error 500 dan bukan 404.
- **Tencent Lighthouse punya security group terpisah dari `ufw`.** Port yang sudah di-allow di `ufw` tetap bisa ke-block total di level cloud provider (gejalanya: Cloudflare balas 522). Cek dua-duanya — `ufw status` di OS **dan** Firewall/Security Group di console Tencent Lighthouse.
- **Installer `aaPanel` butuh flag `-y`** kalau dijalankan lewat SSH non-interaktif. Tanpa itu, script macet selamanya di prompt `(y/n)` yang tidak pernah terjawab (stdin bukan TTY) — cirinya: proses `bash install_*.sh` pakai CPU 100% tapi log tidak nambah sama sekali.
- **`unattended-upgrades` di image VPS ini defaultnya rusak** — baris origin `"${distro_id}:${distro_codename}-security"` di `/etc/apt/apt.conf.d/50unattended-upgrades` ter-comment padahal service-nya "enabled". Selalu cek isi file itu setelah install, jangan percaya status systemd saja.
- **Nginx di VPS dikonfigurasi manual** lewat `/etc/nginx/sites-available/`, **bukan** lewat GUI aaPanel — aaPanel versi ringkas (`install_6.0_en.sh`) tidak bundle Nginx sendiri, jadi di-install terpisah via `apt`. Jangan berharap perubahan site muncul di panel aaPanel; edit file config langsung.
- **`create-payload-app` dan `shadcn@latest` (CLI resmi) tidak bisa dipakai** di banyak environment eksekusi non-TTY — gagal dengan `ERR_MODULE_NOT_FOUND` (bug resolusi pnpm+ESM). `shadcn@latest` juga sudah menghapus konsep style `new-york`/`default` sejak versi 3.x, diganti sistem preset baru (Nova/Vega/dst). Kalau butuh style `new-york` yang eksak, pin ke `shadcn@2.10.0` dan lengkapi manual (`cn()` di `lib/utils.ts`, CSS variable tema) karena step "Checking registry"-nya bisa gagal parsial melawan registry live yang sudah versi baru.
- **Role & database PostgreSQL produksi (`oktav`/`oktav_id`) sudah dibuat di VPS** sejak Task 0.9 (bukan menunggu Task 3.1) — supaya container bisa divalidasi jalan sungguhan saat deploy pertama. Task 3.1 tinggal migrasi skema, jangan bikin role/db baru lagi.
