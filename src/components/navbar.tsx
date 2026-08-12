"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileDrawer } from "@/components/mobile-drawer";
import { LogoMark, ChatIcon } from "@/components/game/game-icons";

const NAV_LINKS = [
  { label: "HOME", href: "/" },
  { label: "ABOUT", href: "/about" },
  { label: "PROJECTS", href: "/projects" },
  { label: "AI VIDEO", href: "/ai-video" },
  { label: "SKILLS", href: "/skills" },
  { label: "BLOG", href: "/blog" },
  { label: "CONTACT", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header className="bg-page sticky top-0 z-40 pt-4">
      <div className="mx-auto w-full max-w-[1478px] px-6">
        <div className="bg-card-warm flex h-[58px] items-center justify-between gap-4 rounded-card px-4 shadow-card">
          <div className="flex min-w-0 items-center gap-2">
            <LogoMark size={28} />
            <span className="text-navy font-sans text-lg font-bold">
              oktav.id
            </span>
            <span className="font-sans text-muted-text hidden truncate text-[11px] font-bold xl:inline">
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
                    "font-sans text-navy border-b-[3px] border-transparent py-1 text-[13.5px] font-bold tracking-wide",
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
              className="bg-navy text-navy-foreground hidden items-center gap-2 rounded-pill px-4 py-2 text-[13px] font-bold xl:inline-flex"
            >
              LET&apos;S TALK
              <ChatIcon size={16} />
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
