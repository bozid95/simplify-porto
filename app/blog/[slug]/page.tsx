import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { WikiTableOfContents } from "@/components/wiki-toc";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { WikiHeader } from "@/components/layout/wiki-header";
import { DEFAULT_AUTHOR, SITE_URL } from "@/lib/config/site";
import { formatLongDate } from "@/lib/format";
import { buildSocialMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data: article } = await supabase
    .from("articles")
    .select("slug, title, excerpt, tags, created_at, updated_at")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (!article) {
    return {
      title: "Note Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description =
    article.excerpt ||
    `Technical note on ${article.title} by ${DEFAULT_AUTHOR}`;
  const notePath = `/notes/${article.slug}`;

  return {
    title: article.title,
    description,
    keywords: article.tags?.length ? article.tags : undefined,
    alternates: {
      canonical: notePath,
    },
    ...buildSocialMetadata({
      title: article.title,
      description,
      url: notePath,
      type: "article",
      publishedTime: article.created_at,
      modifiedTime: article.updated_at || article.created_at,
      authors: [DEFAULT_AUTHOR],
      tags: article.tags?.length ? article.tags : undefined,
    }),
  };
}

export default async function ArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { slug } = await params;
  const { mode } = await searchParams;
  const supabase = createPublicClient();
  const { data: article } = await supabase
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (!article) notFound();

  const notePath = `/notes/${article.slug}`;
  const noteCanonicalUrl = `${SITE_URL}${notePath}`;

  const articleJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: article.title,
      description: article.excerpt || article.title,
      url: noteCanonicalUrl,
      image: `${SITE_URL}/opengraph-image`,
      datePublished: article.created_at,
      dateModified: article.updated_at || article.created_at,
      author: {
        "@type": "Person",
        name: DEFAULT_AUTHOR,
        url: SITE_URL,
      },
      publisher: {
        "@type": "Person",
        name: DEFAULT_AUTHOR,
      },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": noteCanonicalUrl,
      },
      keywords: article.tags?.join(", "),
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
        {
          "@type": "ListItem",
          position: 3,
          name: article.title,
          item: noteCanonicalUrl,
        },
      ],
    },
  ];

  if (mode !== "modern") {
    return (
      <main data-mode="nostalgia">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
        <WikiHeader
          title="Notes"
          active="notes"
          modernHref={`${notePath}?mode=modern`}
        />

        <h1>{article.title}</h1>
        <div className="wiki-site-sub flex flex-wrap items-center justify-between gap-2">
          <span suppressHydrationWarning className="text-xs">
            Published: {formatLongDate(article.created_at)}
          </span>
          {article.tags?.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 text-xs text-[var(--wiki-muted)]">
                Categories:
              </span>
              {article.tags.map((tag: string) => (
                <span key={tag} className="wiki-tag">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="wiki-article-layout my-6">
          {article.content && (
            <aside className="wiki-toc-aside">
              <WikiTableOfContents
                content={article.content}
                pageTitle={article.title}
              />
            </aside>
          )}

          <article className="w-full min-w-0">
            {article.content ? (
              <MarkdownRenderer content={article.content} />
            ) : (
              <p>No note content yet.</p>
            )}
          </article>
        </div>

        <footer className="wiki-footer">
          <div>
            <Link href="/notes">&larr; Back to all notes</Link>
          </div>
          <div>{article.title}</div>
        </footer>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <SiteHeader active="notes" wikiHref={notePath} />

      <article className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-6 sm:py-16">
        <Link
          href="/notes?mode=modern"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Notes</span>
        </Link>

        <header className="border-b border-border/80 pb-8">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <span>Note</span>
            <span aria-hidden="true">&middot;</span>
            <time
              dateTime={article.created_at}
              suppressHydrationWarning
              className="tabular-nums normal-case tracking-normal"
            >
              {formatLongDate(article.created_at)}
            </time>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-[1.875rem] sm:leading-tight">
            {article.title}
          </h1>
          {article.tags?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {article.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="rounded-md border border-border/80 bg-card px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </header>

        <div className="mt-8">
          <MarkdownRenderer content={article.content} />
        </div>
      </article>

      <SiteFooter wikiHref={notePath} />
    </div>
  );
}
