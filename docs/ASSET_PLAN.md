# ASSET_PLAN — oktav.id Portfolio Website

Status: v2.0 · Diperbarui 2026-08-02 (checklist hidup — update status seiring progres)

---

## 1. Aturan Lisensi

> Bagian baru, dan yang paling penting di dokumen ini.

Situs ini **komersial** (AdSense + akuisisi klien). Konsekuensinya:

| Aturan | Alasan |
|---|---|
| **Tolak semua asset berlisensi non-commercial** | Bertentangan langsung dengan tujuan monetisasi di PRD §2.5 |
| Setiap asset wajib dicatat lisensinya | Setelah 30 asset masuk, asal-usulnya tidak bisa direkonstruksi lagi |
| Asset CC-BY dicatat di `public/assets/CREDITS.md` | Atribusi adalah syarat lisensinya |
| Asset AI-generated: catat tool dan pastikan ToS-nya mengizinkan penggunaan komersial | |

**Sumber dan status lisensinya:**

| Sumber | Lisensi | Aman? |
|---|---|---|
| Kenney.nl | CC0 | ✅ Aman tanpa atribusi |
| OpenGameArt | Campuran: CC0, CC-BY, CC-BY-SA, **beberapa NC** | ⚠️ Cek per asset. Tolak yang NC |
| itch.io | Bervariasi per pack | ⚠️ Cek per asset |
| Simple Icons / Devicon | Logo resmi brand | ✅ Untuk identifikasi teknologi |
| Lucide React | ISC | ✅ |
| AI-generated | Tergantung ToS tool | ⚠️ Pastikan izin komersial |

---

## 2. Risiko Trademark Nintendo

Mockup memakai ikonografi yang sangat spesifik: **pipa hijau, blok tanya kuning, pola bata, coin, dan frasa "World 1-1"**. Gaya 8-bit generik aman; replika elemen Mario di situs yang menghasilkan uang berada di zona abu-abu, dan Nintendo secara historis agresif menegakkan haknya.

**Keputusan (DECISIONS D-16): pakai dulu selama pengembangan, ganti dengan karya orisinal sebelum go-live.**

Empat pengaman agar penggantian nanti murah:

| # | Pengaman | Kapan |
|---|---|---|
| 1 | **Ganti teks sekarang** — "WORLD 1-1" → **"WORLD 0-1"** | Sekarang. Teks tidak butuh redesign, tidak ada alasan menunda |
| 2 | Penamaan file **semantik, bukan brand**: `sprite-pipe.svg`, `sprite-block-question.svg` | Sejak asset pertama masuk |
| 3 | Semua sprite dirujuk lewat **satu lapisan komponen** `components/game/`, tidak tersebar sebagai `<img>` | Fase 1.7 |
| 4 | **Tenggat penggantian: sebelum ROADMAP 9.1 (go-live)** | Selama development lokal risikonya nol. Yang mengubah hitungan adalah publikasi — dan **repo publik ikut terhitung** |

Kalau asset pengganti belum siap saat go-live, jalan keluarnya murah: **jadikan repo privat dulu**.

---

## 3. Lokasi Penyimpanan — dua kelompok yang tidak boleh tertukar

### 3.1 Statis (repo `public/assets/`)

Aset tema yang tidak pernah berubah lewat CMS. Ini di-commit ke Git.

```
public/assets/
  sprites/       -> coin, pipa, awan, blok tanya, hati, pohon, semak, kastil
  icons/         -> logo tech stack (svg), ikon UI custom
  avatars/       -> avatar pixel Oktav (hero, about)
  backgrounds/   -> background per "world"
  og/            -> og-default.png
  CREDITS.md     -> atribusi asset CC-BY
```

### 3.2 Dinamis (`/var/lib/oktav/media`, via Payload)

Semua yang di-upload lewat admin: screenshot project, gallery, thumbnail video, cover blog, gambar dalam block. Disajikan Nginx di `/media/*`, di-cache Cloudflare.

> **Koreksi dari versi lama:** folder `projects/` dan `videos/` **dihapus** dari `public/assets/`. Keduanya adalah field CMS (`coverImage`, `gallery`, `thumbnail`) — menaruhnya di `public/` berarti setiap project baru butuh commit + redeploy, persis yang dihindari PRD §8.2.

---

## 4. Format & Konvensi

**Penamaan:** kebab-case dengan prefiks jenis — `sprite-coin.svg`, `icon-nextjs.svg`, `avatar-oktav-hero.png`, `bg-world-home.webp`, `og-default.png`.

**Format:**

| Jenis | Format |
|---|---|
| Ikon & vektor sederhana | SVG |
| Sprite & background raster | WebP |
| Transparansi kompleks yang tidak cocok WebP | PNG |
| Screenshot project | PNG/JPG kualitas tinggi, dikompres ke WebP |

**Rendering pixel-art — wajib:**

```css
.pixel-art { image-rendering: pixelated; }
```

Dan pada `next/image`, sprite pixel-art memakai `unoptimized` atau ukuran eksak. Tanpa ini, optimizer me-resample dan mengaburkan pixel-art — satu baris CSS yang kalau terlewat merusak premis visual seluruh proyek.

**Catatan SVG:** upload SVG lewat CMS **tidak diizinkan** (bisa memuat `<script>`). Semua SVG bersifat statis di `public/assets/`.

---

## 5. Checklist Asset

Kolom **Lisensi** dan **Status** wajib diisi. Status `sementara` = harus diganti sebelum go-live.

### Home

| Asset | Sumber | Lisensi | Status |
|---|---|---|---|
| `sprite-cloud-1`/`sprite-cloud-2` (awan) | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang** di `public/assets/sprites/`, belum dirender ke halaman (Fase 2) |
| `sprite-coin` (bobbing) | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang**, belum dirender · **sementara** (D-16, gaya Mario) |
| `sprite-block-question` | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang**, belum dirender · **sementara** (D-16) |
| `sprite-pipe` | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang**, belum dirender · **sementara** (D-16) |
| `sprite-brick` | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang**, belum dirender · **sementara** (D-16) |
| `sprite-tree`, `sprite-bush` | Pack pixel-art | — | Belum |
| `sprite-heart` (skill level) | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang & dipakai** (ThemeToggle, Footer) |
| `sprite-scenery` (strip tanah/dekorasi) | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang**, belum dirender ke halaman (Fase 2) |
| `avatar-oktav-hero` | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang** di `public/assets/avatars/`, belum dirender (Fase 2) |
| Ikon tech stack (16 logo) | Simple Icons/Devicon | Brand resmi | Belum |
| Background banner (gunung, kastil, bintang) | Pack / custom | — | Belum |

### About

| Asset | Sumber | Lisensi | Status |
|---|---|---|---|
| `avatar-oktav-about` (versi besar) | AI-generated, turunan avatar hero | — | Belum |
| Elemen dekoratif timeline | Pack pixel-art | — | Belum (opsional) |

### Projects

| Asset | Sumber | Lisensi | Status |
|---|---|---|---|
| Screenshot/mockup per project | Real screenshot → **CMS**, bukan `public/` | Milik sendiri | Menyusul per project |
| Ikon kategori (Web App/Website/SaaS) | Lucide / custom | ISC | Belum |

### AI Video

| Asset | Sumber | Lisensi | Status |
|---|---|---|---|
| Thumbnail 4 kategori | AI-generated bergaya pixel → **CMS** | — | Belum |
| Ikon play button custom | Custom | — | Belum |

### Blog

| Asset | Sumber | Lisensi | Status |
|---|---|---|---|
| Cover default (post tanpa cover) | Custom | — | Belum |
| Ikon kategori | Lucide / custom | ISC | Belum |

### GeoLab

| Asset | Sumber | Lisensi | Status |
|---|---|---|---|
| Background "world map" pixel | AI-generated | — | Belum — *butuh brief detail* |

### Global

| Asset | Sumber | Lisensi | Status |
|---|---|---|---|
| Favicon pixel | Custom, turunan logo mockup | Milik sendiri | Belum — alur brief+generate §6 belum jalan |
| Logo navbar | Fiverr — dibeli (PNG raster) | Milik sendiri, hak pakai komersial | **Terpasang & dipakai** (Navbar) — masih raster, belum di-vektor ulang jadi SVG |
| Ikon "LET'S TALK" (chat) | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang & dipakai** (Navbar) |
| Ikon "WORLD 0-1" (bendera) | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang & dipakai** (Footer) |
| `og-default.png` | Template | Milik sendiri | Belum |
| Ikon hati untuk `ThemeToggle` | Fiverr — dibeli | Milik sendiri, hak pakai komersial | **Terpasang & dipakai** |

---

## 6. Alur Generate Asset Custom

1. Claude menyusun **brief spesifikasi** per asset: deskripsi visual, gaya ("8-bit pixel art, palet dari `DESIGN_SYSTEM.md` §3, dimensi X×Y px"), referensi mood.
2. Oktav generate dengan tool AI pilihan sendiri.
3. Review bareng — cek konsistensi gaya dengan mockup dan asset lain.
4. Asset final masuk folder sesuai §3, lisensi dan status diperbarui di §5.

---

## 7. Prioritas

| Prioritas | Asset | Dibutuhkan sejak |
|---|---|---|
| **Tinggi** | Sprite dasar (coin, awan, pipa, blok, hati, tanah), avatar Oktav, favicon, logo | ROADMAP 1.7 |
| **Sedang** | Thumbnail AI Video, screenshot project, ikon kategori | Saat halaman terkait dibangun (Fase 4) |
| **Rendah** | Background GeoLab, OG image custom per halaman | Bisa menyusul, tidak blocking |
| **Blocking go-live** | **Pengganti orisinal untuk semua asset berstatus "sementara"** | ROADMAP 9.1 |
