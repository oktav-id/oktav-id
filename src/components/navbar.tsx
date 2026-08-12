"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileDrawer } from "@/components/mobile-drawer";

const NAV_LINKS = [
  { label: "HOME", href: "/" },
  { label: "ABOUT", href: "/about" },
  { label: "PROJECTS", href: "/projects" },
  { label: "AI VIDEO", href: "/ai-video" },
  { label: "SKILLS", href: "/skills" },
  { label: "BLOG", href: "/blog" },
  { label: "CONTACT", href: "/contact" },
];

// ponytail: logo sprite & ikon chat lucide sementara, sama seperti
// ThemeToggle Task 1.3 — sprite asli (logo-mark.png/ic-chat.png)
// menyusul lapisan components/game/ di Task 1.7.
export function Navbar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header className="bg-page sticky top-0 z-40 pt-4">
      <div className="mx-auto w-full max-w-[1478px] px-6">
        <div className="bg-card-warm flex h-[58px] items-center justify-between gap-4 rounded-card px-4 shadow-card">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="text-navy font-sans text-lg font-bold">
              oktav.id
            </span>
            <span className="font-nav text-muted-text hidden truncate text-[11px] font-bold xl:inline">
              // FULL STACK DEV &amp; AI VIDEO EDITOR
            </span>
          </div>

          <nav className="hidden items-center gap-4 xl:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "font-nav text-navy border-b-[3px] border-transparent py-1 text-[13.5px] font-bold tracking-wide",
                    active && "border-red"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/contact"
              className="bg-navy hidden items-center gap-2 rounded-pill px-4 py-2 text-[13px] font-bold text-white xl:inline-flex"
            >
              LET&apos;S TALK
              <MessageCircle className="size-4" />
            </Link>
            <ThemeToggle />
            <button
              type="button"
              aria-label="Buka menu"
              onClick={() => setDrawerOpen(true)}
              className="text-navy xl:hidden"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </div>

      <MobileDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
    </header>
  );
}
