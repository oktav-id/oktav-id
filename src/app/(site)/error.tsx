"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

// ponytail: pelaporan ke Sentry belum disambungkan (Task 5.8 belum jalan).
// Upgrade: ganti console.error dengan Sentry.captureException(error).
export default function Error({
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
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-navy font-sans text-2xl font-bold">
        Ada yang salah
      </h1>
      <p className="text-muted-text max-w-sm text-sm">
        Terjadi kesalahan tak terduga. Coba lagi, atau kembali beberapa saat
        lagi.
      </p>
      <Button onClick={() => reset()}>Coba lagi</Button>
    </div>
  );
}
