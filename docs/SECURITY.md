# SECURITY — oktav.id Portfolio Website

Status: v2.0 · Diperbarui 2026-08-02 (ditulis ulang untuk self-host VPS)

> Pindah dari platform serverless ke VPS memindahkan tanggung jawab keamanan dari penyedia ke pemilik. Bagian §9 (hardening server) dan §10 (backup) adalah yang paling baru dan paling penting.

---

## 1. Autentikasi Admin Payload

1. Hanya 1 akun admin aktif (Oktav). Collection `Users` tidak dibuka untuk registrasi publik.
2. Password minimum 12 karakter, kombinasi huruf besar/kecil/angka/simbol.
3. Rate limiting endpoint login Payload aktif (bawaan Payload — pastikan tidak dinonaktifkan saat konfigurasi).
4. URL admin tetap `/admin`. Keamanannya dari password kuat + rate limit, bukan security-through-obscurity.
5. `/admin` mengirim header **`X-Robots-Tag: noindex`**. `robots.txt` hanya *meminta* crawler tidak merayapi — ia tidak mencegah URL ter-index kalau ada backlink.
6. Kontributor tambahan di masa depan memakai RBAC bawaan Payload, bukan berbagi kredensial.

---

## 2. Proteksi Form Contact

Empat lapis:

1. **Cloudflare Turnstile** — gratis, satu ekosistem dengan Cloudflare, lebih privacy-friendly dari reCAPTCHA.
2. **Honeypot field** — input tersembunyi yang harusnya kosong.
3. **Rate limiting** in-memory, 5 submission/IP/jam via `CONTACT_FORM_RATE_LIMIT`.
4. **Validasi server-side** — format email, panjang maksimum pesan, sanitasi HTML/script sebelum disimpan atau dikirim.

**Dua syarat agar rate limiting benar-benar bekerja:**

- Aplikasi berjalan **satu instance**, bukan cluster mode. Beberapa worker = beberapa counter terpisah = proteksi bocor.
- Nginx meneruskan **`CF-Connecting-IP`** (§5). Tanpa itu, yang dibatasi adalah IP Cloudflare, bukan pengunjung.

**Urutan penanganan wajib:** validasi → simpan ke `Submissions` → kirim Resend → update `emailSent`. Menyimpan lebih dulu memastikan lead tidak hilang kalau Resend gagal.

---

## 3. Environment Variables & Secrets

1. Tidak ada secret di kode atau di Git. **Repo publik** — tidak ada toleransi.
2. `.env*` masuk `.gitignore` sejak commit pertama.
3. `.env.example` hanya berisi nama variabel.
4. Di VPS: `chmod 600`, owner user aplikasi, di luar web root, **tidak pernah ikut ke dalam image Docker** (pakai `env_file`, bukan `COPY .env`).
5. **Secret scanning GitHub + `gitleaks` di CI** — wajib karena repo publik.
6. Rotasi segera bila ada indikasi kebocoran.

---

## 4. Security Headers

> Bagian baru. Sebelumnya tidak ada sama sekali.

Di-set lewat `headers()` di `next.config.ts` (bukan Nginx) supaya ikut versi kode:

```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

### 4.1 Content Security Policy

Allowlist yang dibutuhkan stack ini — dicatat di muka supaya tidak trial-and-error:

| Direktif | Nilai |
|---|---|
| `default-src` | `'self'` |
| `script-src` | `'self'` `www.googletagmanager.com` `pagead2.googlesyndication.com` `challenges.cloudflare.com` |
| `frame-src` | `www.youtube-nocookie.com` `challenges.cloudflare.com` `googleads.g.doubleclick.net` |
| `img-src` | `'self' data: blob:` `*.googlesyndication.com` `i.ytimg.com` |
| `connect-src` | `'self'` `*.google-analytics.com` `*.sentry.io` |
| `style-src` | `'self' 'unsafe-inline'` |
| `font-src` | `'self' data:` |

**Jalankan `Content-Security-Policy-Report-Only` dulu di Fase 7**, baru ditegakkan di Fase 9. CSP + AdSense hampir selalu butuh iterasi.

---

## 5. Konfigurasi Cloudflare & Nginx

Proxy Cloudflare **aktif**. Empat syarat wajib:

| # | Konfigurasi | Kalau terlewat |
|---|---|---|
| 1 | SSL mode **Full (strict)** + Origin Certificate di Nginx | Mode "Flexible" membuat hop Cloudflare→VPS **tidak terenkripsi** |
| 2 | Nginx `set_real_ip_from` (range CF) + `real_ip_header CF-Connecting-IP` | Rate limiting & log melihat semua orang sebagai IP Cloudflare |
| 3 | ufw izinkan 80/443 **hanya dari range IP Cloudflare** | Penyerang bypass Cloudflare lewat IP VPS langsung — menghapus alasan utama memakai proxy |
| 4 | Cache rules: bypass `/admin/*` & `/api/*`; cache `/media/*` & `/_next/static/*` | Admin rusak; kuota bandwidth Lighthouse cepat habis |

Sediakan cron untuk memperbarui daftar range IP Cloudflare.

**Bot Fight Mode** diaktifkan (gratis) — sekarang relevan karena proxy aktif.

---

## 6. CORS & API Route Protection

1. `/api/contact` hanya menerima request dari origin `https://oktav.id` (plus `localhost` saat development). Ini lapisan tambahan, bukan proteksi utama — header `Origin` bisa dipalsukan oleh klien non-browser, jadi Turnstile dan rate limit tetap yang menanggung beban.
2. Payload REST/GraphQL untuk collection publik: read-only (GET). Write hanya admin terautentikasi.
3. `Submissions` tidak punya endpoint publik sama sekali.
4. `/api/preview` divalidasi dengan `PREVIEW_SECRET`.

---

## 7. Validasi & Sanitasi Konten

1. Field `richText` memakai sanitasi bawaan Payload untuk mencegah XSS.
2. Upload dibatasi `image/jpeg`, `image/png`, `image/webp`, maksimum 5MB.
3. **SVG tidak diizinkan** — bisa memuat `<script>` dan tidak disanitasi Payload secara default. Sprite pixel-art semuanya statis di `public/`, jadi upload SVG memang tidak dibutuhkan.
4. Query frontend wajib memfilter `_status: 'published'` kecuali `draftMode()` aktif.

---

## 8. Privasi Data Pengguna

1. Data form contact hanya dipakai untuk merespons pengunjung.
2. Dijelaskan eksplisit di `/privacy-policy`, termasuk cookie GA4 dan AdSense.
3. **Retensi konkret: purge otomatis `Submissions` > 12 bulan** lewat cron. "Dihapus manual berkala" dalam praktiknya berarti tidak pernah.
4. **UU PDP No. 27/2022** berlaku untuk audiens utama. Privacy Policy wajib memuat: identitas & kontak pengendali data, dasar pemrosesan, jenis data yang dikumpulkan, retensi, hak pengguna dan cara menggunakannya.
5. **Google Consent Mode v2** dengan default `denied` untuk `ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`. Skrip consent dimuat **sebelum** GA4.
6. Banner consent punya tiga aksi: Accept all / Reject all / Preferences. Tombol reject sama menonjolnya dengan accept.

---

## 9. Hardening Server (baru)

> Ini bagian yang sepenuhnya baru sejak pindah ke VPS. Sebelumnya semuanya ditangani platform.

### 9.1 aaPanel

1. **Ganti port default 8888** ke port acak di rentang tinggi. Port default adalah risiko yang diakui vendornya sendiri.
2. **Batasi akses panel ke IP-mu saja** lewat aturan firewall. Panel tidak boleh dapat dijangkau publik.
3. Aktifkan **SSL panel** dan **2FA**.
4. Pertahankan entry path acak bawaan — jangan disederhanakan.
5. Update aaPanel dan OS secara berkala.
6. **Jangan install stack LNMP one-click** — itu memasang PHP dan MySQL yang tidak dipakai, pemborosan nyata di box 2GB.

### 9.2 SSH

1. **Key-only**, `PasswordAuthentication no`.
2. `PermitRootLogin no`.
3. **fail2ban** aktif untuk SSH dan Nginx.

### 9.3 Firewall (ufw)

1. Default **deny incoming**.
2. Izinkan SSH hanya dari IP-mu (atau lewat fail2ban kalau IP dinamis).
3. Izinkan 80/443 **hanya dari range IP Cloudflare**.
4. Port panel aaPanel hanya dari IP-mu.
5. PostgreSQL **tidak pernah** di-publish keluar.
6. **Tencent Lighthouse punya Security Group terpisah dari `ufw`, di level cloud/hypervisor.** `ufw allow` saja tidak cukup — port yang sama juga harus dibuka di console Tencent (Instance → Firewall). Gejala kalau terlewat: Cloudflare balas 522 (origin unreachable) padahal `ufw status` dan Nginx sudah benar. Ditemukan saat Task 0.9 (2026-08-04).

### 9.4 Docker — jebakan yang wajib diketahui

**Docker menulis aturan iptables sendiri dan mengabaikan ufw.** Port yang di-publish tanpa prefix localhost terbuka ke internet meskipun ufw menolaknya.

- Selalu bind ke localhost: `-p 127.0.0.1:3000:3000`.
- Jangan pernah `docker compose down -v` (menghapus volume beserta isinya).
- Media wajib **bind mount** dari host — kalau di dalam container, setiap deploy menghapus semua gambar yang di-upload.

### 9.5 Sistem

1. **`unattended-upgrades`** aktif untuk security patch otomatis. **Jangan percaya `systemctl is-enabled` saja** — di image VPS yang dipakai proyek ini, `/etc/apt/apt.conf.d/50unattended-upgrades` defaultnya punya origin `-security` ter-comment meski service aktif, artinya security patch **tidak** benar-benar ter-install otomatis. Wajib buka file itu dan pastikan baris `"${distro_id}:${distro_codename}-security"` tidak diawali `//`. Ditemukan saat Task 0.8 (2026-08-04).
2. **Swap 2GB** sebagai asuransi OOM di box 2GB.
3. **Log rotation** aktif, dan `docker image prune` terjadwal.
4. **Monitoring disk, alert di 80%.** Disk penuh adalah cara paling umum server self-hosted mati diam-diam — Postgres berhenti menerima write dan situs error tanpa penjelasan.
5. Ubuntu 22.04 habis dukungan standar **April 2027**. Karena aplikasi dalam container, migrasi nanti murah: provision server baru, `docker pull`.

---

## 10. Backup (baru — prioritas tertinggi)

Dengan database managed masih ada jaring pengaman bawaan. Di VPS **nol**. Satu disk korup atau satu perintah salah, seluruh konten hilang permanen.

| Aspek | Konfigurasi |
|---|---|
| Jadwal | Cron harian 03:00 di host |
| Isi | `pg_dump -Fc` + `rsync` `/var/lib/oktav/media` |
| Tujuan lokal | `/var/backups/oktav`, retensi **14 hari** |
| Salinan kedua | Windows Task Scheduler menarik ke `D:\` setiap PC menyala, retensi jangka panjang |
| Ikut di-backup | `docker-compose.yml` + `.env` (dienkripsi `age`) |
| Deteksi gagal | Ping `HEALTHCHECK_BACKUP_URL` saat sukses — kalau ping tidak datang, email masuk |
| Uji restore | **Sekali, sebelum konten asli pertama masuk** |

**Dipasang di ROADMAP 3.9**, sebelum Fase 4 — bukan di fase akhir. Backup yang belum pernah di-restore bukan backup.

Risiko sisa yang diterima sadar: kalau VPS mati saat PC lama tidak menyala, yang hilang adalah selisih waktu itu.

---

## 11. Monitoring & Dependency

1. **Sentry** (free tier) via `@sentry/nextjs` — menangkap error render ISR dan kegagalan koneksi database yang sulit dideteksi manual.
2. **Uptime monitoring** gratis, ping `/` tiap 5 menit.
3. **Dependabot** mode security-updates saja (agar tidak berisik).
4. `pnpm audit` di CI dengan `--audit-level=high`.
5. Update Next.js dan Payload berkala, cek changelog untuk security patch.

---

## 12. Checklist Sebelum Go-Live

- [ ] Semua environment variable produksi terisi, tidak ada placeholder tertinggal
- [ ] `.env` tidak pernah ada di riwayat Git (`git log --all --full-history -- .env`)
- [ ] `gitleaks` dan secret scanning bersih
- [ ] Turnstile, honeypot, dan rate limiting aktif dan diuji (submit ke-6 dalam 1 jam ditolak)
- [ ] Nginx meneruskan `CF-Connecting-IP` — diverifikasi dengan melihat log IP asli
- [ ] Cloudflare SSL mode **Full (strict)**, Origin Certificate terpasang
- [ ] ufw: 80/443 hanya dari range Cloudflare, panel aaPanel hanya dari IP sendiri
- [ ] Semua port Docker bind ke `127.0.0.1`
- [ ] Password admin Payload kuat dan bukan default
- [ ] SSH key-only, root login mati, fail2ban aktif
- [ ] Security headers aktif, CSP sudah lulus fase Report-Only
- [ ] `/admin` mengirim `X-Robots-Tag: noindex`
- [ ] **Backup otomatis berjalan dan restore sudah diuji sekali**
- [ ] Swap aktif, monitoring disk aktif
- [ ] `pnpm audit` bersih dari kerentanan tinggi/kritis
- [ ] Privacy Policy live sebelum submit AdSense
- [ ] Consent Mode v2 aktif dan diuji
- [ ] Asset bertema Nintendo sudah diganti — atau repo dijadikan privat (lihat `DECISIONS.md` D-16)
