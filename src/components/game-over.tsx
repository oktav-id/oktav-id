import Link from "next/link";

import { Button } from "@/components/ui/button";

// UX_FLOW.md §3: tema "Game Over" untuk not-found.tsx. Dipakai di dua
// tempat: app/not-found.tsx (URL sama sekali tak dikenal, butuh boundary
// root) dan app/(site)/not-found.tsx (notFound() dari dalam route group).
export function GameOver() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="text-red font-sans text-sm font-bold tracking-widest">
        WORLD 0-1
      </p>
      <h1 className="text-navy font-sans text-4xl font-bold">GAME OVER</h1>
      <p className="text-muted-text max-w-sm text-sm">
        Halaman yang kamu cari tidak ditemukan.
      </p>
      <Button asChild>
        <Link href="/">Continue?</Link>
      </Button>
    </div>
  );
}
