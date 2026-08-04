# WORKFLOW — Ritme Kerja, Obsidian Vault & Graphify

Status: v1.0 · Dibuat 2026-08-02

Dokumen ini mengatur **bagaimana** proyek dikerjakan sehari-hari — pembagian wilayah antara repo dan vault, kapan Graphify dipakai, dan ritme yang menjaga momentum.

---

## 1. Peta Sistem

```
D:\oktav.id\
├── porto-a\          ← Repo proyek. Kode + docs\ (keputusan teknis)
├── vault\            ← Obsidian PKM. Goal, progres harian, draft artikel
├── project-a\        ← Project coding lain
└── project-b\
```

| Sistem | Isinya | Dibaca oleh |
|---|---|---|
| `porto-a/docs/` | Keputusan teknis, arsitektur, schema, roadmap | Claude Code (tiap sesi) |
| `porto-a/CLAUDE.md` | Instruksi konteks | Claude Code (otomatis) |
| `vault/` | Goal, jadwal, refleksi, progres, draft artikel | Manusia |

**Aturan mutlak: `docs/` memiliki keputusan teknis, `vault/` memiliki goal dan refleksi.**

Kalau catatan proyek hidup di kedua tempat, keduanya akan berbeda dalam sebulan — penyakit yang sama dengan dua sumber kebenaran untuk satu flag. Entry `/project new` di vault cukup **menautkan** ke `docs/ROADMAP.md`, jangan menyalin isinya.

---

## 2. Yang Sebenarnya Menghemat Token

Premis "Claude Code membaca ulang seluruh file tiap sesi" tidak akurat — ia sudah membaca selektif. Pemborosan sebenarnya ada di tempat lain, berurutan menurut dampak:

| # | Penghemat | Status |
|---|---|---|
| 1 | **`CLAUDE.md` di root** — memberi tahu apa yang harus dibaca dan apa yang diabaikan, sehingga sesi tidak dimulai dengan meraba-raba | ✅ Sudah dibuat |
| 2 | **Kolom "Selesai jika" di ROADMAP** — task tanpa kondisi terminasi membuat agen berkeliaran dan membaca file yang tidak perlu | ✅ Sudah dibuat |
| 3 | **`docs/` yang konsisten** — dokumen yang saling bertentangan memaksa pembacaan menyeluruh untuk mencari mana yang benar | ✅ Sudah dirapikan |
| 4 | **Sesi ber-scope sempit** — satu sesi = satu task ROADMAP, bukan satu fase | Kebiasaan |

Graphify berada di urutan kelima dan baru relevan nanti (§4).

---

## 3. Obsidian Vault

### 3.1 Mulai dari dua skill saja

Pakai **`/daily`** dan **`/weekly`**. Itu saja.

`/monthly`, `/review`, `/project`, dan keempat agent ditunda sampai ritme dua yang pertama jalan sendiri. Kesalahan paling umum dengan starter kit PKM adalah memakai semuanya di minggu pertama, lalu berhenti total di minggu ketiga karena terasa seperti pekerjaan tambahan.

### 3.2 Tiga langkah setup

| # | Langkah | Catatan |
|---|---|---|
| 1 | Selesaikan `/onboard` | **Batasi 15 menit.** Pertanyaan "personal mission" bisa memakan satu malam kalau dibiarkan. Jawab seadanya dalam dua kalimat, pilih hari review, lanjut. Isinya bisa diperbaiki kapan saja |
| 2 | `/project new` untuk oktav.id | **Setelah `DECISIONS.md` ada** — entry vault harus menautkan ke sesuatu yang nyata. Isi: nama, goal terkait, target, dan link ke `D:\oktav.id\porto-a\docs\ROADMAP.md` |
| 3 | Mulai `/daily` | **Di hari pertama Fase 0, bukan sebelumnya.** Daily note berisi "belum ngapa-ngapain" tiga hari berturut-turut adalah cara tercepat membunuh kebiasaan |

### 3.3 Ritme harian

| Waktu | Aktivitas |
|---|---|
| Pagi | Buka vault, `/daily`, lihat task ROADMAP hari ini |
| Kerja | Coding di `porto-a` dengan Claude Code, `docs/` sebagai acuan |
| Sore | Tiga baris di daily note: **apa yang selesai · apa yang mentok · keputusan baru apa yang muncul** |
| Mingguan | `/weekly` — lihat pergerakan, pindahkan keputusan yang belum masuk `docs/` |

Tiga baris saja. Kalau daily note mulai jadi esai, kebiasaannya tidak akan bertahan.

### 3.4 Aturan pemindahan

Keputusan teknis yang muncul saat coding boleh dicatat di daily note, tapi **dipindahkan ke `docs/DECISIONS.md` di akhir hari**.

**Daily note adalah buffer, bukan arsip.** Kalau keputusan mengendap di sana, enam bulan lagi kamu akan mencarinya di tempat yang salah — dan Claude Code tidak akan pernah menemukannya, karena ia tidak membaca vault.

### 3.5 Vault sebagai mesin konten

Ini manfaat yang paling mudah terlewat.

Catatan **"apa yang mentok hari ini dan bagaimana akhirnya selesai"** adalah kerangka artikel tutorial. Dan Content Track — 6 artikel blog — adalah jalur kritis AdSense (ROADMAP 4.11).

Bahan yang akan muncul sendiri dalam minggu-minggu ke depan:

- Deploy Next.js + Payload ke VPS dengan Docker
- Konfigurasi Cloudflare Origin Certificate dan SSL Full (strict)
- Jebakan Docker yang menembus ufw
- Membuat rate limiting membaca IP asli di balik Cloudflare
- Menyiapkan backup PostgreSQL self-host tanpa layanan berbayar

Semuanya topik yang dicari orang. **Catat saat masih segar** — merekonstruksi dari ingatan dua bulan kemudian jauh lebih mahal.

### 3.6 Yang tidak boleh masuk vault

| Isi | Alasan |
|---|---|
| Keputusan teknis proyek | Rumahnya `docs/DECISIONS.md` |
| Kredensial, isi `.env` | Tidak di mana pun selain server |
| Output generated Graphify | Mengotori pencarian Obsidian |

### 3.7 Git

Vault sudah repo Git. **Push ke GitHub privat** — di dalamnya ada misi hidup dan goal pribadi. Skill `/push` sudah tersedia.

Karena vault ada di `D:\`, ia otomatis ikut aman lewat rutin backup PC yang sama dengan backup VPS (SECURITY §10).

---

## 4. Graphify

### 4.1 Ditunda sampai setelah Fase 4

**Jangan jalankan `/graphify .` di `porto-a` sekarang.**

Nilai Graphify berbanding lurus dengan ukuran dan usia codebase — kekuatannya ada di onboarding codebase asing, menelusuri arsitektur lintas modul, dan menjawab "apa yang rusak kalau aku ubah ini". Semua itu masalah yang muncul ketika kode sudah banyak.

`oktav.id` hari ini punya nol baris kode. Graph dari repo kosong tidak berisi apa-apa.

### 4.2 Pemicu konkret

Jalankan saat **`src/` sudah berisi 50+ file** — perkiraan setelah Fase 4, ketika pertanyaan "komponen ini dipakai di mana saja" mulai tidak bisa dijawab dari ingatan.

### 4.3 Aturan pemakaian

| Aturan | Alasan |
|---|---|
| Jalankan `/graphify .` di dalam folder project | Analisis lokal, tidak ada kode yang dikirim ke mana pun |
| **Jangan** pakai `--obsidian-dir` ke dalam vault | Menumpahkan ratusan file generated dan mengotori pencarian Obsidian |
| Kalau perlu export, taruh di folder terpisah di luar vault | Mis. `D:\oktav.id\graphs\<nama-project>` |
| Tambahkan output graph ke `.gitignore` | Artefak turunan, bukan source |
| Regenerate setelah perubahan struktur besar | Graph basi lebih menyesatkan daripada tidak ada graph |

### 4.4 Untuk project-a & project-b

Boleh dijalankan kapan saja — keduanya sudah punya kode. Tapi hanya berguna kalau sedang aktif dikerjakan. Kalau tidak, itu indeks yang harus dirawat tanpa ada yang membacanya.

---

## 4b. Mengawasi Claude Code — panduan lengkap

Agen coding tidak berbohong, tapi ia **optimis**. Ia cenderung menganggap sesuatu selesai ketika terlihat masuk akal, bukan ketika terbukti benar. Bagian ini adalah daftar yang perlu kamu awasi.

### 4b.1 Empat pelanggaran paling sering

| # | Bentuknya | Kenapa berbahaya | Balasanmu |
|---|---|---|---|
| 1 | **Menggabungkan task** — "sekalian saya kerjakan 0.4 juga" | Kalau ada yang rusak, kamu tidak tahu task mana penyebabnya | `Satu task saja. Selesaikan 0.3 dulu.` |
| 2 | **Klaim selesai tanpa bukti** — "scaffold berhasil" | Kolom "Selesai jika" ada supaya bisa diverifikasi, bukan diklaim | `Tunjukkan perintah yang kamu jalankan dan hasilnya.` |
| 3 | **Improvisasi dependency** — memasang paket yang tidak ada di `ARCHITECTURE.md` | Setiap paket adalah permukaan serangan + beban maintenance | `Paket itu tidak ada di ARCHITECTURE.md. Kenapa perlu?` |
| 4 | **Mengubah keputusan diam-diam** — memakai Supabase, menaruh media di container, memakai Press Start 2P | Dokumen jadi bohong, dan kamu baru tahu berbulan-bulan kemudian | `Itu bertentangan dengan DECISIONS.md D-xx. Kembali ke dokumen.` |

### 4b.2 Tanda bahaya lain

| Yang kamu lihat | Artinya | Balasanmu |
|---|---|---|
| "Kurang lebih sudah sesuai" | Belum diverifikasi | `Kurang lebih itu belum. Buktikan.` |
| "Nanti kita perbaiki" | Utang teknis tanpa catatan | `Catat di DECISIONS.md atau kerjakan sekarang.` |
| Hex warna langsung di komponen | Melanggar `DESIGN_SYSTEM.md` | `Pakai CSS variable. Tidak ada hex hardcode.` |
| File berubah di luar lingkup task | Perubahan tidak diminta ikut masuk | `Kenapa file X ikut berubah?` |
| Test/lint di-skip agar hijau | Menyembunyikan masalah | `Jangan skip. Perbaiki penyebabnya.` |
| Commit besar berisi banyak hal | Rollback jadi mustahil | `Pecah jadi commit per task.` |
| Menambah abstraksi "untuk nanti" | YAGNI — ponytail seharusnya mencegah ini | `Belum dibutuhkan. Hapus.` |
| Menyalin tutorial Tailwind v3 | Kita pakai v4 | `Tailwind v4. Pakai @theme, bukan tailwind.config.ts.` |

### 4b.3 Yang wajib diperiksa per fase

**Fase 0 — fondasi**
- Task 0.2: `pnpm dev` benar-benar jalan **dan** `/admin` Payload tampil. Kalau Payload menyusul belakangan, hentikan — itu jadi migrasi berisiko.
- Task 0.6: image Docker **< 400MB**. Kalau 1,5GB, `output: 'standalone'` belum aktif.
- Task 0.8: SSH key-only benar-benar aktif — coba login dengan password, harus ditolak.
- Task 0.9: buka `https://oktav.id`, cek sertifikat valid **dan** log Nginx menampilkan IP aslimu, bukan IP Cloudflare.

**Fase 1 — design system**
- Task 1.2: jalankan `grep -r "#[0-9a-fA-F]\{6\}" src/components` — harus kosong.
- Task 1.2: kontras teks merah di atas biru langit diuji, bukan diasumsikan.
- Task 1.8: buka URL asal-asalan — harus **404 sungguhan**, bukan halaman kosong berstatus 200.

**Fase 2 — Home**
- Buka di 320px. Tidak boleh ada scroll horizontal.
- Bandingkan langsung dengan `ui-png/home-desktop.png`, jangan percaya "sudah mirip".
- Breakpoint HP belum pernah divalidasi visual — ini momen mengeceknya.

**Fase 3 — Payload**
- Task 3.2: upload gambar, lalu cek file benar-benar muncul di `/var/lib/oktav/media` **di host**, bukan di dalam container.
- Task 3.9: **restore harus benar-benar dicoba.** Backup yang belum pernah di-restore bukan backup.
- Task 3.4: field `name` di `Skills` ada dan required.

**Fase 4 — integrasi**
- Task 4.2: ubah judul di admin → muncul di frontend **< 10 detik**. Kalau satu jam, revalidasi masih time-based.
- Task 4.10: buat draft, buka di jendela penyamaran (incognito) — **tidak boleh terlihat**.

**Fase 5 — form contact**
- Task 5.4: matikan API key Resend, lalu submit. Record **tetap harus masuk** `Submissions`.
- Task 5.5: submit 6× dalam sejam — yang keenam harus ditolak.
- Task 5.6: uji di mail-tester.com, target skor ≥ 9/10.

**Fase 9 — go-live**
- Task 9.1: asset bertema Nintendo sudah diganti — **atau** repo dijadikan privat.
- Jalankan seluruh checklist `SECURITY.md` §12 satu per satu, jangan diborong.

### 4b.4 Kalimat siap pakai

```
Satu task saja.
Buktikan, jangan klaim.
Itu bertentangan dengan DECISIONS.md.
Tunjukkan diff-nya dulu.
Kenapa file itu ikut berubah?
Jalankan /ponytail-review sebelum commit.
Berhenti. Aku mau baca dulu.
```

### 4b.5 Kalau ragu

Minta dia menjelaskan **kenapa**, bukan **apa**. Agen yang mengikuti dokumen bisa menyebut nomor keputusannya. Agen yang berimprovisasi akan menjawab dengan alasan umum.

---

## 5. Sesi Claude Code

1. **Satu sesi = satu task ROADMAP**, bukan satu fase. Scope sempit menghasilkan hasil lebih baik dan lebih hemat.
2. Buka folder `porto-a` — bukan `D:\oktav.id\` — supaya scope-nya bersih. Konsekuensinya vault tidak terlihat dari sesi coding, dan itu memang disengaja.
3. Claude Code membaca `CLAUDE.md` otomatis. Tidak perlu menjelaskan ulang konteks proyek di awal sesi.
4. Kalau sebuah keputusan di `DECISIONS.md` terasa salah saat coding: **berhenti, tanyakan**, jangan ubah sepihak.
5. Akhiri sesi dengan commit. Sesi berikutnya mulai dari state yang bersih.

**Catatan:** Claude Code berjalan lokal di PC. Kalau PC dimatikan, sesi berhenti — tidak ada proses yang lanjut di latar belakang. File yang sudah tersimpan tetap aman.

---

## 6. Prinsip Penutup

Tiga kali dalam perencanaan proyek ini muncul pola yang sama: dokumen yang sangat matang, lalu VPS dan Docker, lalu Graphify dan PKM. Semuanya keputusan bagus — tapi semuanya juga **infrastruktur untuk membangun**, bukan membangun.

Perencanaannya sudah lebih dari cukup. Risiko terbesar sekarang bukan membangun hal yang salah, melainkan tidak pernah mulai membangun.

**Prioritas: Fase 0.** Sisanya menyusul.
