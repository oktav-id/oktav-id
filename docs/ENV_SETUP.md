# ENV_SETUP — Environment Variables

Status: v2.0 · Diperbarui 2026-08-02

> Dokumen ini hanya berisi **nama variabel dan keterangan**, bukan nilai rahasia.
> Nilai asli: `.env.local` (development, tidak di-commit) dan `.env` di VPS (produksi).

---

## 1. Database

| Variable | Keterangan |
|---|---|
| `DATABASE_URI` | Connection string PostgreSQL. Karena Postgres di host dan aplikasi di container, gunakan `host.docker.internal` atau IP bridge Docker — **bukan** `localhost` (localhost di dalam container menunjuk ke container itu sendiri) |
| `PAYLOAD_SECRET` | Secret untuk enkripsi sesi & token Payload. Minimal 32 karakter acak |

---

## 2. Server & Payload

| Variable | Keterangan |
|---|---|
| `NEXT_PUBLIC_SERVER_URL` | `https://oktav.id` — dipakai Payload untuk generate link media/admin, **dan** untuk sitemap serta OG tags |
| `PREVIEW_SECRET` | Validasi route `/api/preview` sebelum mengaktifkan `draftMode()` |

**Dua koreksi dari versi lama:**

- `PAYLOAD_PUBLIC_SERVER_URL` **dihapus.** Itu konvensi Payload 2.x — di Payload 3 tidak dibaca siapa pun, dan link media di admin akan rusak dengan gejala membingungkan.
- `NEXT_PUBLIC_SITE_URL` **dihapus**, digabung ke `NEXT_PUBLIC_SERVER_URL`. Dua variabel untuk satu nilai pasti akan divergen suatu hari.

---

## 3. Media

Tidak ada variabel. Media disimpan di disk host `/var/lib/oktav/media` yang di-bind mount ke `/app/media` di container, disajikan Nginx di `/media/*`.

**Seluruh variabel R2 dihapus** (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_ENDPOINT`, `R2_PUBLIC_URL`, `R2_REGION`) — R2 dibatalkan dari proyek (DECISIONS D-08).

---

## 4. Email

| Variable | Keterangan |
|---|---|
| `RESEND_API_KEY` | API key Resend |
| `CONTACT_EMAIL_FROM` | `noreply@send.oktav.id` — **subdomain**, agar MX Resend tidak bertabrakan dengan Cloudflare Email Routing di apex |
| `CONTACT_EMAIL_TO` | `contact@oktav.id` |

---

## 5. Analytics & SEO

| Variable | Keterangan |
|---|---|
| `NEXT_PUBLIC_GA4_MEASUREMENT_ID` | Measurement ID GA4 |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | Client ID AdSense (diisi setelah approve) |

---

## 6. Kontak Cepat

| Variable | Keterangan |
|---|---|
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Nomor WA format internasional untuk `wa.me` |

Catatan: nomor WA juga ada di `SiteSettings` CMS. Yang dipakai frontend adalah **nilai dari CMS**; env var ini hanya fallback saat CMS belum terisi.

---

## 7. Feature Flags

Tidak ada. Flag GeoLab memakai `SiteSettings.geolabEnabled` di CMS, bukan env var — supaya bisa dimatikan dari admin tanpa redeploy (DECISIONS D-15 #2).

`NEXT_PUBLIC_GEOLAB_ENABLED` **dihapus.**

---

## 8. Keamanan Form

| Variable | Keterangan |
|---|---|
| `CONTACT_FORM_RATE_LIMIT` | Batas submission per IP per jam (default `5`) |
| `TURNSTILE_SECRET_KEY` | Secret Cloudflare Turnstile |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Site key publik Turnstile |

`HCAPTCHA_SECRET` **dihapus** — captcha sudah final Turnstile (DECISIONS D-15 #1). Variabel hantu di `.env.example` adalah penyebab paling umum salah isi env produksi.

Rate limiting disimpan **in-memory** — cukup karena proses Node persisten. Dua syarat: aplikasi berjalan **satu instance** (bukan cluster), dan Nginx meneruskan `CF-Connecting-IP`.

---

## 9. Monitoring

| Variable | Keterangan |
|---|---|
| `SENTRY_DSN` | Error monitoring (free tier) |
| `HEALTHCHECK_BACKUP_URL` | URL ping healthchecks.io, dipanggil script backup saat sukses |

---

## 10. Pengelolaan Secret

1. Semua variabel didaftarkan di `.env.example` dengan nilai kosong/placeholder.
2. `.env*` masuk `.gitignore` sejak commit pertama. **Repo ini publik** — tidak ada toleransi.
3. Di produksi, `.env` adalah file biasa di disk VPS (tidak lagi terenkripsi otomatis seperti di Vercel). Wajib:
   - `chmod 600`
   - Owner user aplikasi
   - **Di luar web root**
   - **Tidak pernah ikut masuk ke dalam image Docker** — pakai `env_file` di `docker-compose.yml`, jangan `COPY .env`
   - Pastikan file manager aaPanel tidak mengeksposnya lewat direktori yang di-serve statis
4. `.env` ikut di-backup dalam keadaan terenkripsi (`age`) — tanpa itu, dump database saja tidak cukup untuk membangun ulang server.
5. Rotasi segera bila ada indikasi kebocoran: generate ulang di provider, update di VPS, restart container.

---

## 11. Variabel Build-time vs Runtime

Karena aplikasi berjalan di Docker, perhatikan bedanya:

- **`NEXT_PUBLIC_*`** di-inline saat `next build` di PC. Kalau nilainya berubah, image **harus di-build ulang** — mengubah `.env` di VPS tidak berpengaruh.
- **Variabel server** (tanpa `NEXT_PUBLIC_`) dibaca saat runtime dari `env_file`. Bisa diubah tanpa rebuild, cukup restart container.

Ini sumber kebingungan yang umum — catat saat mengubah konfigurasi.
