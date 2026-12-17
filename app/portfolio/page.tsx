import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { WikiHeader } from "@/components/layout/wiki-header";
import { DEFAULT_AUTHOR, SITE_URL } from "@/lib/config/site";
import { normalizeExternalUrl, truncateText } from "@/lib/format";
import { buildSocialMetadata } from "@/lib/seo";

const PORTFOLIO_DESCRIPTION =
  "Showcase of backend systems, cloud architectures, client projects, and open-source applications built by Widodo.";

export const metadata: Metadata = {
  title: "Engineering Portfolio & Projects",
  description: PORTFOLIO_DESCRIPTION,
  alternates: {
    canonical: "/portfolio",
  },
  ...buildSocialMetadata({
    title: `Engineering Portfolio & Projects — ${DEFAULT_AUTHOR}`,
    description: PORTFOLIO_DESCRIPTION,
    url: "/portfolio",
  }),
};

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const supabase = createPublicClient();
  const { data: projects } = await supabase
    .from("projects")
    .select("id, slug, title, description, image_url, tech_stack, live_url, repo_url")
    .eq("visibility", "public")
    .order("sort_order", { ascending: true });

  const portfolioJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `Engineering Portfolio & Projects — ${DEFAULT_AUTHOR}`,
      description: PORTFOLIO_DESCRIPTION,
      url: `${SITE_URL}/portfolio`,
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
          name: "Portfolio",
          item: `${SITE_URL}/portfolio`,
        },
      ],
    },
  ];

  if (mode !== "modern") {
    return (
      <main data-mode="nostalgia">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(portfolioJsonLd) }}
        />
        <WikiHeader
          title="Portfolio"
          active="projects"
          modernHref="/portfolio?mode=modern"
        />

        <h1>Engineering Portfolio</h1>
        <p className="wiki-site-sub">
          Directory of software engineering systems, client projects, and
          open-source works.
        </p>

        {projects && projects.length > 0 ? (
          <div className="my-4 space-y-3">
            {projects.map((project) => {
              const liveUrl = normalizeExternalUrl(project.live_url);
              const repoUrl = normalizeExternalUrl(project.repo_url);

              return (
                <article key={project.id} className="wiki-entry">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    {project.image_url && (
                      <Link
                        href={`/portfolio/${project.slug || project.id}`}
                        className="shrink-0 overflow-hidden rounded border border-[var(--wiki-border-light)] bg-[var(--wiki-bg)]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={project.image_url}
                          alt={project.title}
                          width={128}
                          height={80}
                          loading="lazy"
                          decoding="async"
                          className="h-32 w-full object-cover sm:h-20 sm:w-32"
                        />
                      </Link>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="wiki-entry-title">
                          <Link
                            href={`/portfolio/${project.slug || project.id}`}
                          >
                            {project.title}
                          </Link>
                        </h2>
                        <span className="text-xs text-[var(--wiki-muted)]">
                          <Link
                            href={`/portfolio/${project.slug || project.id}`}
                          >
                            Details &rarr;
                          </Link>
                        </span>
                      </div>

                      {project.description && (
                        <p className="my-1.5 text-sm text-[var(--wiki-muted)]">
                          {truncateText(project.description, 200)}
                        </p>
                      )}

                      <div className="wiki-entry-meta mt-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1">
                          {project.tech_stack?.map((tech: string) => (
                            <span key={tech} className="wiki-tag">
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                          {liveUrl && (
                            <a
                              href={liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium"
                            >
                              Visit site ↗
                            </a>
                          )}
                          {liveUrl && repoUrl && <span>&bull;</span>}
                          {repoUrl && (
                            <a
                              href={repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium"
                            >
                              Source code ↗
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p>No projects documented yet.</p>
        )}

        <footer className="wiki-footer">
          <div>
            <Link href="/">&larr; Back to Home Article</Link>
          </div>
          <div>All engineering projects catalogued chronologically.</div>
        </footer>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(portfolioJsonLd) }}
      />
      <SiteHeader active="projects" wikiHref="/portfolio" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-6 sm:py-16">
        <header className="mb-10">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Work
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-[1.875rem] sm:leading-tight">
            Projects
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted-foreground">
            Backend systems, APIs, client applications, and open-source tools.
          </p>
        </header>

        {projects && projects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((project, index) => (
              <Link
                key={project.id}
                href={`/portfolio/${project.slug || project.id}?mode=modern`}
                className="group flex flex-col overflow-hidden rounded-lg border border-border/80 bg-card transition-colors hover:border-foreground/25"
              >
                {project.image_url && (
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-border/80 bg-muted/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.image_url}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-muted-foreground/60">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                    </div>

                    <h2 className="text-base font-semibold tracking-tight text-foreground group-hover:underline group-hover:underline-offset-4">
                      {project.title}
                    </h2>

                    {project.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
                        {project.description}
                      </p>
                    )}
                  </div>

                  {project.tech_stack && project.tech_stack.length > 0 && (
                    <p className="mt-4 border-t border-border/60 pt-3 font-mono text-[11px] text-muted-foreground/80">
                      {project.tech_stack.slice(0, 4).join(" · ")}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-border/80 bg-card px-5 py-8 text-sm text-muted-foreground">
            No projects published yet.
          </p>
        )}
      </main>

      <SiteFooter wikiHref="/portfolio" />
    </div>
  );
}
