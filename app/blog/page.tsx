import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { WikiHeader } from "@/components/layout/wiki-header";
import { DEFAULT_AUTHOR, SITE_URL } from "@/lib/config/site";
import { formatShortDate, truncateText } from "@/lib/format";
import { buildSocialMetadata } from "@/lib/seo";

const NOTES_DESCRIPTION =
  "Archive of engineering notes, system design patterns, and programming tutorials by Widodo.";

export const metadata: Metadata = {
  title: "Notes & Tech Articles",
  description: NOTES_DESCRIPTION,
  alternates: {
    canonical: "/notes",
  },
  ...buildSocialMetadata({
    title: `Notes & Tech Articles — ${DEFAULT_AUTHOR}`,
    description: NOTES_DESCRIPTION,
    url: "/notes",
  }),
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const supabase = createPublicClient();
  const { data: articles } = await supabase
    .from("articles")
    .select("id, slug, title, excerpt, tags, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false });

  const notesJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `Notes & Tech Articles — ${DEFAULT_AUTHOR}`,
      description: NOTES_DESCRIPTION,
      url: `${SITE_URL}/notes`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Notes",
          item: `${SITE_URL}/notes`,
        },
      ],
    },
  ];

  if (mode !== "modern") {
    return (
      <main data-mode="nostalgia">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(notesJsonLd) }}
        />
        <WikiHeader
          title="Notes & Articles"
          active="notes"
          modernHref="/notes?mode=modern"
        />

        <h1>Notes &amp; Articles</h1>
        <p className="wiki-site-sub">
          Archive of engineering notes, design patterns, and programming
          tutorials.
        </p>

        {articles && articles.length > 0 ? (
          <div className="my-4 space-y-3">
            {articles.map((article) => (
              <article key={article.id} className="wiki-entry">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="wiki-entry-title">
                    <Link href={`/notes/${article.slug}`}>{article.title}</Link>
                  </h2>
                  <span
                    suppressHydrationWarning
                    className="text-xs text-[var(--wiki-muted)]"
                  >
                    {formatShortDate(article.created_at)}
                  </span>
                </div>

                {article.excerpt && (
                  <p className="my-1.5 text-sm text-[var(--wiki-muted)]">
                    {truncateText(article.excerpt, 180)}
                  </p>
                )}

                <div className="wiki-entry-meta mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {article.tags?.map((tag: string) => (
                      <span key={tag} className="wiki-tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <Link href={`/notes/${article.slug}`}>
                    Read full note &rarr;
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p>No notes published yet.</p>
        )}

        <footer className="wiki-footer">
          <div>
            <Link href="/">&larr; Back to Home Article</Link>
          </div>
          <div>Text is available under the Wikipedia-nostalgia layout.</div>
        </footer>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(notesJsonLd) }}
      />
      <SiteHeader active="notes" wikiHref="/notes" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-6 sm:py-16">
        <header className="mb-10">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Writing
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-[1.875rem] sm:leading-tight">
            Notes
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted-foreground">
            Engineering notes, architecture patterns, and lessons from building
            backend systems.
          </p>
        </header>

        {articles && articles.length > 0 ? (
          <div className="grid gap-3">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/notes/${article.slug}?mode=modern`}
                className="group flex items-baseline justify-between gap-4 rounded-lg border border-border/80 bg-card p-4 transition-colors hover:border-foreground/25 sm:p-5"
              >
                <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-8">
                  <time
                    dateTime={article.created_at}
                    suppressHydrationWarning
                    className="w-28 shrink-0 font-mono text-xs tabular-nums text-muted-foreground"
                  >
                    {formatShortDate(article.created_at)}
                  </time>

                  <div className="min-w-0">
                    <h2 className="text-base font-semibold tracking-tight text-foreground group-hover:underline group-hover:underline-offset-4">
                      {article.title}
                    </h2>
                    {article.excerpt && (
                      <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                        {article.excerpt}
                      </p>
                    )}
                  </div>
                </div>

                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-border/80 bg-card px-5 py-8 text-sm text-muted-foreground">
            No notes published yet.
          </p>
        )}
      </main>

      <SiteFooter wikiHref="/notes" />
    </div>
  );
}
