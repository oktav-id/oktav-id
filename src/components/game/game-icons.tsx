import { Sprite } from "@/components/game/sprite";

// Sprite dibeli dari Fiverr (lihat ASSET_PLAN.md §5) — ukuran asli 17-34px,
// di-scale naik di sini karena sumbernya pixel-art kecil.

export function HeartIcon({
  dark = false,
  size = 20,
  className,
}: {
  dark?: boolean;
  size?: number;
  className?: string;
}) {
  return (
    <Sprite
      src={
        dark
          ? "/assets/sprites/sprite-heart-dark.png"
          : "/assets/sprites/sprite-heart.png"
      }
      alt=""
      width={17}
      height={17}
      style={{ width: size, height: size }}
      className={className}
    />
  );
}

export function LogoMark({
  size = 32,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Sprite
      src="/assets/icons/icon-logo-mark.png"
      alt="oktav.id"
      width={33}
      height={34}
      style={{ width: size, height: "auto" }}
      className={className}
    />
  );
}

export function ChatIcon({
  size = 17,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Sprite
      src="/assets/icons/icon-chat.png"
      alt=""
      width={19}
      height={17}
      style={{ width: size, height: "auto" }}
      className={className}
    />
  );
}

export function FlagIcon({
  size = 16,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Sprite
      src="/assets/icons/icon-flag.png"
      alt=""
      width={19}
      height={23}
      style={{ width: size, height: "auto" }}
      className={className}
    />
  );
}
