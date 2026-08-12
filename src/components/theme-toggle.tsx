"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";

// ponytail: ikon lucide sementara — DESIGN_SYSTEM §6 minta sprite pixel-art
// (ic-heart.png/ic-heart-dark.png), tapi lapisan components/game/ belum ada
// (baru dibangun di Task 1.7). Ganti begitu lapisan itu tersedia.
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Ganti tema"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Heart
        className={
          mounted && resolvedTheme === "dark"
            ? "fill-text text-text"
            : "fill-red text-red"
        }
      />
    </Button>
  );
}
