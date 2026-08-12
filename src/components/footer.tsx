import { Heart, Flag } from "lucide-react";

// ponytail: ikon lucide sementara — sprite asli (ic-heart.png/ic-flag.png)
// menyusul lapisan components/game/ di Task 1.7, sama seperti Navbar/ThemeToggle.
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="pb-3">
      <div className="mx-auto w-full max-w-[1478px] px-6">
        <div className="bg-navy text-navy-foreground flex h-14 items-center gap-4 rounded-card px-5">
          <div className="flex gap-1.5">
            <Heart className="size-5 fill-current" aria-hidden />
            <Heart className="size-5 fill-current" aria-hidden />
            <Heart className="size-5 fill-current" aria-hidden />
          </div>
          <p className="mx-auto text-[13.5px] opacity-90">
            {`© ${year} oktav.id – Crafted with code & creativity`}
          </p>
          <div className="font-sans flex items-center gap-2 text-base font-bold">
            WORLD 0-1
            <Flag className="size-4" aria-hidden />
          </div>
        </div>
      </div>
    </footer>
  );
}
