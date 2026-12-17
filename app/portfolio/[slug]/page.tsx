import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { WikiTableOfContents } from "@/components/wiki-toc";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { WikiHeader } from "@/components/layout/wiki-header";
import { GithubIcon } from "@/components/icons";
import { DEFAULT_AUTHOR, SITE_URL } from "@/lib/config/site";
import { normalizeExternalUrl } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  let { data: project } = await supabase
    .from("projects")
    .select("id, slug, title, description, image_url")
    .eq("slug", slug)
    .eq("visibility", "public")
    .single();

  if (
    !project &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug)
  ) {
    const { data: projectById } = await supabase
      .from("projects")
      .select("id, slug, title, description, image_url")
      .eq("id", slug)
      .eq("visibility", "public")
      .single();
    project = projectById;
  }

  if (!project) {
    return {
      title: `Portfolio — ${DEFAULT_AUTHOR}`,
    };
  }

  const canonicalPath = `/portfolio/${project.slug || project.id}`;

  return {
    title: project.title,
    description:
      project.description ||
      `Project case study: ${project.title} by ${DEFAULT_AUTHOR}`,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: project.title,
      description:
        project.description ||
        `Project case study: ${project.title} by ${DEFAULT_AUTHOR}`,
      url: canonicalPath,
      type: "website",
      images: project.image_url ? [project.image_url] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description:
        project.description ||
        `Project case study: ${project.title} by ${DEFAULT_AUTHOR}`,
      images: project.image_url ? [project.image_url] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { slug } = await params;
  const { mode } = await searchParams;
  const supabase = await createClient();

  let { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("visibility", "public")
    .single();

  if (
    !project &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug)
  ) {
    const { data: projectById } = await supabase
      .from("projects")
      .select("*")
      .eq("id", slug)
      .eq("visibility", "public")
      .single();
    project = projectById;
  }

  if (!project) notFound();

  const liveUrl = normalizeExternalUrl(project.live_url);
  const repoUrl = normalizeExternalUrl(project.repo_url);
  const projectPath = `/portfolio/${project.slug || project.id}`;
  const projectCanonicalUrl = `${SITE_URL}${projectPath}`;

  const projectJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: project.title,
      description: project.description || project.title,
      url: projectCanonicalUrl,
      image: project.image_url || undefined,
      dateCreated: project.created_at,
      dateModified: project.updated_at || project.created_at,
      author: {
        "@type": "Person",
        name: DEFAULT_AUTHOR,
        url: SITE_URL,
      },
      keywords: project.tech_stack?.join(", "),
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
        {
          "@type": "ListItem",
          position: 3,
          name: project.title,
          item: projectCanonicalUrl,
        },
      ],
    },
  ];

  if (mode !== "modern") {
    return (
      <main data-mode="nostalgia">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd) }}
        />
        <WikiHeader
          title="Projects"
          active="projects"
          modernHref={`${projectPath}?mode=modern`}
        />

        <h1>{project.title}</h1>

        <div className="wiki-article-layout my-6">
          {project.content && (
            <aside className="wiki-toc-aside">
              <WikiTableOfContents
                content={project.content}
                pageTitle={project.title}
              />
            </aside>
          )}

          <article className="w-full min-w-0">
            {project.image_url && (
              <figure className="wiki-thumb-right">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={project.image_url} alt={project.title} />
                <figcaption className="wiki-thumb-caption">
                  {project.title}
                </figcaption>
              </figure>
            )}

            {project.description && (
              <p className="mb-4 text-[1.05em] font-medium leading-relaxed">
                {project.description}
              </p>
            )}

            {(liveUrl || repoUrl || project.tech_stack?.length > 0) && (
              <div className="wiki-entry my-3">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                  {project.tech_stack?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="font-medium text-(--wiki-muted)">
                        Technologies:
                      </span>
                      {project.tech_stack.map((tech: string) => (
                        <span key={tech} className="wiki-tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {liveUrl && (
                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-(--wiki-link)"
                    >
                      Visit site ↗
                    </a>
                  )}

                  {repoUrl && (
                    <a
                      href={repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-(--wiki-link)"
                    >
                      Source code ↗
                    </a>
                  )}
                </div>
              </div>
            )}

            {project.content ? (
              <div className="my-4">
                <MarkdownRenderer content={project.content} />
              </div>
            ) : null}
          </article>
        </div>

        <footer className="wiki-footer">
          <div>
            <Link href="/portfolio">&larr; Back to all projects</Link>
          </div>
          <div>{project.title}</div>
        </footer>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd) }}
      />

      <SiteHeader active="projects" wikiHref={projectPath} />

      <article className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-6 sm:py-16">
        <Link
          href="/portfolio?mode=modern"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Projects</span>
        </Link>

        <header className="border-b border-border/80 pb-8">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Case Study
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-[1.875rem] sm:leading-tight">
            {project.title}
          </h1>

          {project.description && (
            <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
              {project.description}
            </p>
          )}

          {(liveUrl || repoUrl) && (
            <div className="mt-6 flex flex-wrap gap-2.5">
              {liveUrl && (
                <Button
                  size="sm"
                  className="gap-1.5 rounded-md text-xs font-medium"
                  asChild
                >
                  <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Visit Site
                  </a>
                </Button>
              )}
              {repoUrl && (
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 rounded-md text-xs font-medium"
                  asChild
                >
                  <a href={repoUrl} target="_blank" rel="noopener noreferrer">
                    <GithubIcon className="h-3.5 w-3.5" />
                    View Code
                  </a>
                </Button>
              )}
            </div>
          )}

          {project.tech_stack?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-1.5">
              {project.tech_stack.map((tech: string) => (
                <span
                  key={tech}
                  className="rounded-md border border-border/80 bg-card px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </header>

        {project.image_url && (
          <div className="my-8 overflow-hidden rounded-lg border border-border/80 bg-muted/30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.image_url}
              alt={project.title}
              className="h-auto max-h-[460px] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-8">
          {project.content ? (
            <MarkdownRenderer content={project.content} />
          ) : (
            <p className="text-sm italic text-muted-foreground">
              No detailed description available for this project.
            </p>
          )}
        </div>
      </article>

      <SiteFooter wikiHref={projectPath} />
    </div>
  );
}
