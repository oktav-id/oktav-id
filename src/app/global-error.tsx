"use client";

import { useEffect } from "react";

// Next.js: wajib di root app/ (bukan route group), menggantikan seluruh
// root layout saat error fatal tidak tertangkap error.tsx biasa.
// ponytail: Sentry belum disambungkan (Task 5.8), lihat catatan di (site)/error.tsx.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
        <h1 className="text-2xl font-bold">Ada yang salah</h1>
        <p className="max-w-sm text-sm text-gray-500">
          Terjadi kesalahan fatal. Coba muat ulang halaman.
        </p>
        <button
          onClick={() => reset()}
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white"
        >
          Coba lagi
        </button>
      </body>
    </html>
  );
}
