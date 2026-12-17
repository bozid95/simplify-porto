import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileNav } from "@/components/layout/mobile-nav";
import { cn } from "@/lib/utils";
import { DEFAULT_AUTHOR } from "@/lib/config/site";

interface SiteHeaderProps {
  active?: "home" | "projects" | "notes";
  wikiHref: string;
  brandName?: string;
}

const navItems = [
  { key: "home", label: "Home", href: "/?mode=modern" },
  { key: "projects", label: "Projects", href: "/portfolio?mode=modern" },
  { key: "notes", label: "Notes", href: "/notes?mode=modern" },
] as const;

export function SiteHeader({
  active = "home",
  wikiHref,
  brandName = DEFAULT_AUTHOR,
}: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-5 sm:px-6">
        <Link
          href="/?mode=modern"
          className="group flex min-w-0 items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground"
        >
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-foreground font-mono text-[11px] font-semibold text-background transition-transform duration-200 group-hover:scale-105">
            {brandName.slice(0, 1).toUpperCase()}
          </span>
          <span className="truncate tracking-[-0.015em]">{brandName}</span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
            {navItems.map((item) => {
              const isActive = active === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={cn(
                    "inline-flex min-h-9 items-center rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <span
            className="mx-1 hidden h-4 w-px bg-border sm:inline-block"
            aria-hidden="true"
          />

          <Link
            href={wikiHref}
            className="hidden min-h-9 items-center rounded-md border border-border/80 px-2.5 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground sm:inline-flex"
            title="Switch to Wiki Mode"
          >
            Wiki
          </Link>

          <ThemeToggle className="h-9 w-9 rounded-md border-border/80 bg-transparent shadow-none" />

          <MobileNav
            active={active}
            wikiHref={wikiHref}
            brandName={brandName}
          />
        </div>
      </div>
    </header>
  );
}
