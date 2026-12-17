import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader wikiHref="/" />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-5 py-16 sm:px-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          404 &middot; Not Found
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
          Page not found
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-7 text-muted-foreground">
          The page or note you are looking for does not exist or may have been
          moved.
        </p>

        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link
            href="/"
            className="inline-flex items-center rounded-md border border-border/80 bg-card px-4 py-2 font-medium transition-colors hover:border-foreground/30"
          >
            Home
          </Link>
          <Link
            href="/portfolio"
            className="inline-flex items-center rounded-md border border-border/80 bg-card px-4 py-2 font-medium transition-colors hover:border-foreground/30"
          >
            Portfolio
          </Link>
          <Link
            href="/notes"
            className="inline-flex items-center rounded-md border border-border/80 bg-card px-4 py-2 font-medium transition-colors hover:border-foreground/30"
          >
            Notes
          </Link>
        </div>
      </main>

      <SiteFooter wikiHref="/" />
    </div>
  );
}
