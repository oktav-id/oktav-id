# DESIGN_SYSTEM — oktav.id Portfolio Website

Status: v3.0 · Diperbarui 2026-08-04
Referensi visual: `ui-png/home-desktop.png` · Prototipe kerja: `prototype/home-prototype.html`

> **Semua angka di dokumen ini diukur langsung dari mockup**, bukan diperkirakan. Versi sebelumnya berisi banyak tebakan yang terbukti salah saat prototipe dibangun.
>
> Kalau dokumen ini bertentangan dengan mockup, **mockup yang benar**.

---

## 0. Batas yang Perlu Diketahui

`home-desktop.png` adalah **gambar hasil generate AI**. Konsekuensinya:

- Bentuk hurufnya **bukan berasal dari file font mana pun** yang bisa dipasang di browser. Tidak ada font nyata yang akan 100% sama. Departure Mono adalah padanan terdekat yang tersedia.
- Beberapa detail di mockup tidak konsisten satu sama lain (mis. jarak horizontal 11px tapi vertikal 16px). Di sini keduanya dipertahankan apa adanya.
- Sprite di mockup berkualitas tinggi dan **tidak bisa digambar ulang dengan tangan** — semuanya dipotong langsung dari PNG (lihat §9).

---

## 1. Prinsip

**Cangkang modern, isi pixel-art.**

Kartu memakai sudut membulat dan bayangan lembut — bukan UI pixel bersudut tajam. Yang membawa tema retro adalah warna, sprite, dan tipografi, bukan bentuk kotaknya.

1. Tema pixel konsisten di seluruh halaman lewat font, warna, dan sprite.
2. Elemen game adalah aksen, tidak mengganggu keterbacaan.
3. Dark mode adalah tema setara — semua warna berupa token.
4. Semua animasi menghormati `prefers-reduced-motion`.

---

## 2. Tipografi

### 2.1 Font

| Peran | Font | Catatan |
|---|---|---|
| Seluruh isi & chrome, **termasuk nav & tagline navbar** | **Departure Mono** | Monospace pixel, descender penuh, lisensi SIL OFL (bebas komersial) |
| Badan artikel blog | **belum final** | Lihat peringatan di §2.4 |

**Sumber:** `https://cdn.jsdelivr.net/gh/rektdeckard/departure-mono@1.500/public/assets/DepartureMono-Regular.woff2`
Di build sungguhan, **self-host** file `.woff2` ini di `public/fonts/` — jangan bergantung pada CDN pihak ketiga.

**Keputusan yang menyimpang dari mockup:** mockup memakai sans biasa untuk teks isi (deskripsi kartu, paragraf About) **dan** untuk nav/tagline navbar. Oktav memutuskan **semua** teks chrome ikut memakai font pixel (termasuk nav, bukan cuma isi) agar tema retro lebih terasa — direvisi 2026-08-12 setelah melihat hasil render nav dengan Inter. Ini **disengaja**, bukan kesalahan. Inter tetap dipakai sebagai kandidat font badan artikel blog (§2.4), belum untuk chrome.

### 2.2 Penebalan

Departure Mono hanya punya **satu berat**. Untuk menebalkan:

```css
text-shadow: 1px 0 0 currentColor;
```

**Jangan pakai `-webkit-text-stroke`.** Sudah dicoba dan hasilnya membuat huruf pixel jadi kabur — stroke menambahkan anti-alias di tepi yang seharusnya tajam. `text-shadow` menggandakan glif secara utuh sehingga tepi piksel tetap bersih.

### 2.3 Skala

Monospace lebih lebar dari sans pada ukuran yang sama, jadi angka di bawah lebih kecil dari yang biasa dipakai.

| Peran | Ukuran | Catatan |
|---|---|---|
| Headline hero (h1) | 36px | `text-shadow` aktif |
| Sub-headline hero (h2) | 31px, max-width **505px** | Harus pecah jadi 3 baris seperti mockup |
| Paragraf hero | 14px, max-width 390px | 3 baris |
| Judul section | 16px (13.5px di kartu trio) | |
| Nav link | 13.5px, Departure Mono 700 | |
| Tombol | 14–15px | |
| Judul kartu project | 13.5px | |
| Deskripsi kartu | 11.5px | |
| Label tech stack | 10px | `white-space: nowrap` wajib |
| Label skill | 10px | |
| Teks experience | 9.5–10px | `.rl` wajib `nowrap` |
| Baris kontak | 10px | |

> **Pelajaran mahal dari prototipe:** selisih 2–3px pada kartu selebar 220px menyebabkan teks membungkus, kartu jadi lebih tinggi, dan seluruh kolom bergeser. Kalau ada teks membungkus tak terduga, penyebabnya hampir selalu ukuran font — bukan lebar kartu.

### 2.4 Peringatan untuk blog

Departure Mono adalah monospace pixel. Untuk artikel 1.000 kata (prasyarat AdSense, lihat `DECISIONS.md` D-18) ini **belum diuji dan berisiko**.

**Wajib divalidasi di Fase 4:** tulis satu artikel penuh, baca di HP di bawah matahari. Kalau tidak sanggup diselesaikan, badan artikel beralih ke sans bersih (Inter 17–18px, `max-width: 65ch`) sementara chrome tetap pixel.

---

## 3. Warna

Semua nilai **disampel langsung dari mockup**.

### 3.1 Permukaan — Light

| Token | Hex | Penggunaan |
|---|---|---|
| `--bg-page` | `#FEFEFE` | Latar halaman — **nyaris putih** |
| `--bg-card` | `#FBF9F5` | Kartu — **krem hangat** |
| `--bg-sky` | `#BFE0FB` | Kartu hero |
| `--bg-cream` | `#FEF3DE` | Kartu About Me |
| `--bg-tech` | `#E4F0FB` | Kartu Tech & Tools |
| `--bg-banner` | `#41417C` | Banner "Press Start" |
| `--navy` | `#041831` | Footer, tombol Let's Talk, judul |
| `--navy-foreground` | `#FFFDF9` | Teks di atas `--navy` (footer, tombol Let's Talk) — **ikut terbalik** di dark mode karena `--navy` sendiri terbalik, lihat §3.5 |
| `--text` | `#1B1B1F` | Teks utama |
| `--muted` | `#565F6C` | Teks sekunder |
| `--border` | `#EAE5DC` | Border halus (jarang dipakai) |

> **Ini kebalikan dari dugaan awal.** Halaman berwarna putih dan kartunya krem — bukan sebaliknya. Kesalahan ini membuat celah antar kartu terlihat seperti garis putih yang mencolok.

### 3.2 Aksen — dua varian per warna

Warna cerah aman untuk **isian** (sprite, badge, bar) tapi gagal kontras WCAG AA untuk **teks**.

| Token | Hex (light) | Hex (dark) | Untuk |
|---|---|---|---|
| `--red` | `#CF0C04` | `#FF6B6B` | Isian tombol, hati, garis nav aktif |
| `--red-text` | `#C53030` | `#FF6B6B` (pinjam `--red` dark) | Teks merah |
| `--yellow` | `#F6C90E` | `#FFD84D` | Coin, badge (isian, latar terang) |
| `--yellow-banner` | `#FFD84D` | `#FFD84D` | Teks "PRESS START" di atas `--bg-banner` — **sama di light & dark**, karena latar banner tidak ikut berubah tema |
| `--green` | `#5DBE3F` | `#5DBE3F` | Pipa, isian EXP bar (gradient atas) — **isian, bukan teks**, tidak perlu lolos kontras AA |
| `--green-text` | `#2F7A34` | `#5DBE3F` (pinjam `--green`) | Teks hijau |

**Aturan:**
- Jangan pernah memakai token non-`-text` (`--red`, `--green`, `--yellow`) untuk teks di atas latar terang — hanya untuk isian (sprite, badge, bar, tombol).
- `--red-text` dan `--green-text` **hanya lolos kontras AA (≥4.5:1) di atas `--bg-page` dan `--bg-card`**. Jangan dipakai sebagai teks di atas kartu bertinta (`--bg-sky`, `--bg-cream`, `--bg-tech`) — tervalidasi lewat `scripts/check-contrast.mjs`.
- `--red-text`/`--green-text` **punya varian dark tersendiri** (beda dari `--red`/`--green` fill, karena versi teks di light terlalu gelap untuk latar gelap) — pakai nilai kolom "Hex (dark)" di atas, jangan disamakan dengan light seperti token lain di §3.2.

**Catatan revisi 2026-08-12:**
- `--green` (isian) dan `--yellow-banner` dikoreksi dari nilai hasil ukur `prototype/home-prototype.html` (sudah divalidasi visual). `--yellow-banner` token baru — pemisahan "yellow isian" vs "yellow teks banner gelap".
- `--green-text` sempat dicoba disamakan dengan nilai prototipe (`#2E8B22`, dipakai prototipe hanya sebagai gradient stop dekoratif, bukan teks) tapi **gagal validasi kontras** bahkan di atas `--bg-page` (4.31:1). Dikembalikan ke `#2F7A34` (nilai lama, lolos AA) khusus untuk pemakaian sebagai teks.
- `--red-text`/`--green-text` awalnya tidak punya varian dark sama sekali → gagal kontras di dark mode bahkan di atas `--bg-page`/`--bg-card`. Ditambah varian dark yang meminjam nilai fill (`--red`/`--green` dark) yang sudah cukup terang.
- `--muted` (§3.1) digelapkan dari `#6B7280` → `#565F6C` supaya lolos AA di atas ketiga kartu bertinta (`--bg-sky`, `--bg-cream`, `--bg-tech`), bukan hanya `--bg-page`/`--bg-card`.

### 3.3 Badge kategori project

| Kategori | Hex |
|---|---|
| Web App | `#7C5CD6` |
| Website | `#3DBE5B` |
| SaaS | `#3B82F6` |

### 3.4 Status

`--focus:#3B82F6` · `--success:#2F7A34` · `--error:#C53030` · `--warning:#8A6D00`

### 3.5 Dark Mode

| Token | Hex |
|---|---|
| `--bg-page` | `#0B0D17` |
| `--bg-card` | `#141828` |
| `--bg-sky` | `#1E2A47` |
| `--bg-cream` | `#241F30` |
| `--bg-tech` | `#161C2E` |
| `--bg-banner` | `#2E2456` |
| `--navy` | `#E8EAF6` (**dibalik**) |
| `--navy-foreground` | `#0B0D17` (**ikut dibalik**) |
| `--text` | `#F2F3F7` |
| `--muted` | `#9AA1B2` |
| `--border` | `#262C3D` |
| `--red` | `#FF6B6B` |
| `--yellow` | `#FFD84D` |

**Tidak ikut berubah di dark mode** (prototipe tidak mendefinisikan varian dark-nya, dipakai sama seperti light — lihat §3.2): `--red-text`, `--green`, `--green-text`, `--yellow-banner`, badge kategori (§3.3), status (§3.4).

Ikon bergaris gelap (email, GitHub, LinkedIn) perlu `filter: invert(1) brightness(1.6)` di dark mode agar tidak hilang.

---

## 4. Bentuk & Bayangan

Diukur dari profil lengkung sudut di mockup — kurvanya selesai dalam ~10–12px.

| Token | Nilai |
|---|---|
| `--r-card` | **12px** |
| `--r-inner` | 9px |
| `--r-btn` | 8px |
| `--r-pill` | 5px |

```css
--sh-card:0 1px 2px rgba(60,45,25,.05), 0 4px 14px rgba(60,45,25,.06);
--sh-hover:0 10px 26px rgba(60,45,25,.11);
```

**Kartu TIDAK punya garis border.** Pemisahnya hanya lengkung sudut + bayangan halus. Menambahkan `border: 1px` membuat tampilan terlihat seperti kotak datar dan langsung terasa berbeda dari mockup.

---

## 5. Layout

### 5.1 Container

**Lebar penuh**, bukan dibatasi kotak sempit:

```css
.wrap { width: 100%; padding: 0 24px; }
```

Mockup memakai container 1478px dari kanvas 1536px — 96% lebar layar. Membatasinya di 1478px pada monitor lebar membuat sisi kiri-kanan menganga.

### 5.2 Jarak

| Arah | Nilai |
|---|---|
| Horizontal (antar kolom) | **11px** |
| Vertikal (antar baris) | **16px** |

Celah horizontal ini menampilkan latar halaman (putih) — termasuk di antara hero dan About Me. **Ini ada di mockup**, bukan cacat.

### 5.3 Bento — Desktop (≥1280px)

```
NAVBAR  ← kartu membulat, BUKAN bar selebar layar

BARIS 1   grid-template-columns: 783fr 257fr 424fr
┌──────────────────────┬──────────┬────────────┐
│ HERO                 │ ABOUT ME │ TECH&TOOLS │
└──────────────────────┴──────────┴────────────┘

BARIS 2–3   grid-template-columns: 748fr 708fr   (bento bersarang)
┌───────────────────────┬──────────────────────────┐
│ FEATURED PROJECTS     │ AI VIDEO PORTFOLIO       │
│                       ├──────┬────────┬──────────┤
│                       │ EXP  │ SKILLS │ GET IN   │
├───────────────────────┤      │        │ TOUCH    │
│ BANNER "PRESS START"  │      │        │          │
└───────────────────────┴──────┴────────┴──────────┘

FOOTER  ← kartu membulat, BUKAN bar selebar layar
```

- Kolom kiri berisi **[Featured Projects, Banner]**, kolom kanan **[AI Video, trio]**.
- Trio: `grid-template-columns: 230fr 220fr 240fr`.
- Banner **tidak** melintang penuh — ia di kolom kiri.

**Catatan tinggi kartu:** di mockup, Projects berhenti di y=830 sementara AI Video di y=730 — ada "tangga" antar kolom. Percobaan meniru ini dengan `flex-basis:0` **merusak layout** (isi meluber dan tumpang tindih). Untuk sekarang Projects memakai `flex:1`. Kalau tangga itu perlu ditiru, gunakan `min-height` eksplisit, **jangan** rasio flex-basis.

### 5.4 Header & Footer

Keduanya adalah **kartu membulat** di dalam container, bukan bar penuh layar.

```html
<header class="nav"><div class="wrap"><div class="nav-in">…</div></div></header>
```

Jangan gabungkan `wrap` dan `nav-in` di satu elemen — padding-nya saling menimpa dan kartunya melebar sampai tepi layar, tidak sejajar dengan kartu di bawahnya.

Navbar tinggi 58px, footer 56px.

### 5.5 Tablet (768–1279px)

Satu kolom, **urutan berubah**:

```
1 Hero · 2 About Me · 3 AI Video · 4 Tech&Tools ·
5 Featured Projects · 6 Experience · 7 Skills · 8 Get In Touch · 9 Banner
```

AI Video naik ke atas Tech&Tools; Featured Projects turun ke bawahnya. Ini sesuai mockup — `UX_FLOW.md` §3.1 sudah dikoreksi.

Ambang hamburger diturunkan ke **<1280px** (dengan GeoLab, nav jadi terlalu sesak di lebar sedang).

### 5.6 HP (<768px)

> ⚠️ **Belum divalidasi visual.** Tidak ada mockup untuk lebar ini — yang bernama `home-mobile.png` sebenarnya tablet ~860px. Wajib dicek langsung di ROADMAP 2.7.

1 kolom, padding 14px, gap 11px. Sprite hero diperkecil, sebagian disembunyikan. Tombol CTA full width bertumpuk.

### 5.7 Jumlah item per breakpoint

| Section | Desktop | Tablet | HP |
|---|---|---|---|
| Featured Projects | 3 | 1 | 1 |
| AI Video | 4 | 4 | 2 |
| Tech & Tools | 20 (4×5) | 8 + "MORE SKILLS" | 6 + "MORE SKILLS" |

---

## 6. Komponen

| Komponen | Kustomisasi |
|---|---|
| `Button` | `--r-btn`, hover naik 1px, active turun 1px |
| `Card` | `--r-card`, `--sh-card`, tanpa border, hover naik 2px |
| `Badge` | `--r-pill`, warna dari §3.3 |
| `ToggleGroup` | Filter kategori **desktop** |
| `Select` | Filter kategori **mobile** |
| `Dialog` | Modal embed video (`youtube-nocookie`) |
| `Progress` | EXP bar — track putih, isian gradasi hijau, tinggi 12px, radius penuh |
| `Collapsible` | Tombol "MORE SKILLS" |
| `Skeleton` | Loading state |

`DropdownMenu` **tidak dipakai** — ia menu perintah, bukan input pemilihan nilai; merusak semantik ARIA.

**Toggle tema memakai ikon hati** (merah di light, gelap di dark), bukan matahari/bulan.

### 6.1 Grid Tech & Tools

4 kolom × 5 baris = 20 sel, mengisi tinggi kartu penuh:

```css
.tech  { display:flex; flex-direction:column }
.tgrid { display:grid; grid-template-columns:repeat(4,1fr);
         grid-auto-rows:1fr; gap:9px; flex:1 }
```

Tanpa `flex:1` + `grid-auto-rows:1fr`, ada ruang kosong menganga di bawah grid.

Isi (lihat `DECISIONS.md` D-15): Next.js · React · TypeScript · JavaScript · Node.js · Laravel · PostgreSQL · Supabase · Docker · Linux · Git · Cloudflare · Tailwind CSS · Flutter · Rust · Figma · DaVinci · Nginx · Google Flow · More

---

## 7. Animasi

1. **EXP bar** — isi dari 0 ke nilai aktual saat masuk viewport, sekali saja.
2. **Coin** — bobbing `translateY`, pure CSS, infinite.
3. **Card hover** — naik 2px + bayangan bertambah, 140ms.
4. **Tombol** — active turun 1px.
5. **Scroll reveal** — `IntersectionObserver`, **tanpa framer-motion**.
6. Semua nonaktif saat `prefers-reduced-motion: reduce`.

---

## 8. Rendering Gambar

| Jenis | Aturan |
|---|---|
| Sprite pixel-art | `image-rendering: pixelated` |
| Logo tech, screenshot, thumbnail | `image-rendering: auto` |
| Gambar berisi teks anti-alias | `auto`, **dan jangan di-upscale** |

`next/image` untuk sprite wajib `unoptimized` atau ukuran eksak — optimizer akan me-resample dan mengaburkannya.

**Kesalahan yang pernah terjadi:** `img { image-rendering: pixelated }` global membuat logo dan gambar berteks jadi kasar. Gunakan kelas `.smooth` untuk pengecualian, atau balik defaultnya.

---

## 9. Asset

Seluruh sprite dan logo di prototipe **dipotong langsung dari `home-desktop.png`**, bukan digambar ulang. Percobaan menggambar pixel-art sendiri lewat SVG gagal total — hasilnya blob kasar.

Teknik yang dipakai: crop → flood fill dari 4 sudut untuk membuat latar transparan → auto-trim.

**Jebakan yang ditemukan:**

- Kotak crop terlalu longgar → membawa serpihan elemen tetangga (potongan hati sebelahnya, sisa balon pesan, tepi blok).
- Kotak terlalu sempit → sprite terpotong (ikon kamera kehilangan sisi kiri).
- Kotak persegi tidak selalu bisa: teks merah hero memanjang sampai x=490, jadi pemandangan hero **harus** dipotong per sprite (awan, coin, blok+bata, hamparan tanah), bukan satu blok.
- Beberapa komposisi lebih baik diambil **utuh** sebagai satu gambar — balon pesan + blok tanya + semak di Get In Touch. Menyusunnya ulang lewat CSS berkali-kali meleset.

**Status:** semua sprite bertema Nintendo ini **sementara** — lihat `DECISIONS.md` D-16. Harus diganti sebelum go-live (ROADMAP 9.1).

Logo tech yang tidak ada di mockup diambil dari **Simple Icons** (`https://cdn.simpleicons.org/<slug>/<hex>`). CapCut **tidak ada** di katalog Simple Icons — perlu sumber lain.

> Di prototipe, logo dari mockup terlihat kasar (raster resolusi rendah) sementara logo Simple Icons tajam (vektor). Di build sungguhan **semua** logo diambil dari Simple Icons, jadi konsisten.

---

## 10. Aksesibilitas

1. Target **WCAG AA** (4.5:1 teks normal). Token teks terpisah dari token dekoratif — §3.2.
2. **Validasi kontras di ROADMAP 1.2**, bukan di fase akhir.
3. Tap target minimum 44×44px.
4. Gambar dekoratif `alt=""`; gambar informatif wajib alt deskriptif (ditegakkan lewat field `alt` required di collection `Media`).
5. Navigasi penuh via keyboard, focus ring `--focus`.
6. Form: label eksplisit, error via `aria-describedby`.
7. Nav aktif tidak mengandalkan warna saja — ada garis bawah merah.
8. Divalidasi otomatis dengan `@axe-core/playwright` (ROADMAP 9.5).

---

## 11. Referensi

`DECISIONS.md` (keputusan & alasan) · `UX_FLOW.md` (alur & state) · `ASSET_PLAN.md` (daftar & lisensi asset) · `prototype/home-prototype.html` (implementasi acuan)
