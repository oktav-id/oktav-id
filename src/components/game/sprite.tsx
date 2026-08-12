import Image, { type ImageProps } from "next/image";

import { cn } from "@/lib/utils";

// ASSET_PLAN.md §4: sprite pixel-art wajib unoptimized + image-rendering:
// pixelated, kalau tidak Next.js image optimizer me-resample dan
// mengaburkan pixel-art.
export function Sprite({
  className,
  ...props
}: Omit<ImageProps, "unoptimized">) {
  return (
    <Image
      unoptimized
      className={cn("[image-rendering:pixelated]", className)}
      {...props}
    />
  );
}
