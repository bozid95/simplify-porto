import Link from "next/link";
import { DEFAULT_AUTHOR } from "@/lib/config/site";

interface SiteFooterProps {
  name?: string;
  wikiHref?: string;
}

export function SiteFooter({
  name = DEFAULT_AUTHOR,
  wikiHref = "/",
}: SiteFooterProps) {
  return (
    <footer className="border-t border-border/80">
      <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-3 px-5 py-7 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6">
        <p suppressHydrationWarning className="font-mono text-[11px]">
          &copy; {new Date().getFullYear()} {name} — Engineering &amp; Notes
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/portfolio?mode=modern"
            className="py-1 transition-colors hover:text-foreground"
          >
            Projects
          </Link>
          <Link
            href="/notes?mode=modern"
            className="py-1 transition-colors hover:text-foreground"
          >
            Notes
          </Link>
          <Link
            href={wikiHref}
            className="py-1 font-mono text-[11px] transition-colors hover:text-foreground"
          >
            Wiki Mode
          </Link>
        </div>
      </div>
    </footer>
  );
}
