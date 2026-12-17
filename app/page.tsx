import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { WikiHeader } from "@/components/layout/wiki-header";
import { GithubIcon, LinkedinIcon, ThreadsIcon } from "@/components/icons";
import { SITE_URL } from "@/lib/config/site";
import { getInitials, truncateText } from "@/lib/format";
import { buildSocialMetadata, getPublicProfile } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublicProfile();
  const title = `${profile.name} — ${profile.tagline}`;
  const description = truncateText(profile.bio, 160);

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: "/",
    },
    ...buildSocialMetadata({
      title,
      description,
      url: "/",
      type: "website",
    }),
  };
}

interface SocialLinks {
  github?: string;
  linkedin?: string;
  threads?: string;
  email?: string;
  [key: string]: string | undefined;
}

interface SocialItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  external: boolean;
}

interface SocialItemCandidate extends Omit<SocialItem, "href"> {
  href?: string;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const supabase = createPublicClient();

  const [
    profile,
    { data: projects },
    { count: totalProjects },
    { count: totalArticles },
  ] = await Promise.all([
    getPublicProfile(),
    supabase
      .from("projects")
      .select("id, slug, title, description")
      .eq("visibility", "public")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .eq("visibility", "public"),
    supabase
      .from("articles")
      .select("*", { count: "exact", head: true })
      .eq("published", true),
  ]);

  const name = profile.name;
  const tagline = profile.tagline;
  const bio = profile.bio;
  const avatarUrl = profile.avatar_url;
  const socialLinks: SocialLinks = profile.social_links;
  const emailHref = socialLinks.email ? `mailto:${socialLinks.email}` : "";

  const socialItemCandidates: SocialItemCandidate[] = [
    {
      href: socialLinks.github,
      label: "GitHub",
      icon: <GithubIcon className="h-3.5 w-3.5" />,
      external: true,
    },
    {
      href: socialLinks.linkedin,
      label: "LinkedIn",
      icon: <LinkedinIcon className="h-3.5 w-3.5" />,
      external: true,
    },
    {
      href: socialLinks.threads,
      label: "Threads",
      icon: <ThreadsIcon className="h-3.5 w-3.5" />,
      external: true,
    },
    {
      href: emailHref || undefined,
      label: "Email",
      icon: <Mail className="h-3.5 w-3.5" />,
      external: false,
    },
  ];

  const socialItems: SocialItem[] = socialItemCandidates.filter(
    (item): item is SocialItem => Boolean(item.href),
  );

  const personId = `${SITE_URL}/#person`;
  const personJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": personId,
      name,
      jobTitle: tagline || "Backend Developer",
      description: bio,
      url: SITE_URL,
      image: avatarUrl || undefined,
      email: socialLinks.email || undefined,
      sameAs: socialItems
        .map((s) => s.href)
        .filter((href) => Boolean(href) && !href.startsWith("mailto:")),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: `${name} — Portfolio & Notes`,
      url: SITE_URL,
      description: bio,
      author: {
        "@id": personId,
      },
    },
  ];

  const normalizedBio = bio.trim();
  const bioParagraphs = normalizedBio
    .split(/\n\s*\n/)
    .map((p: string) => p.trim())
    .filter(Boolean);
  const bioStartsWithIntro =
    normalizedBio.toLowerCase().startsWith(name.toLowerCase()) ||
    normalizedBio.toLowerCase().startsWith(tagline.toLowerCase());

  if (mode !== "modern") {
    return (
      <main data-mode="nostalgia">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <WikiHeader title="Home" active="home" modernHref="/?mode=modern" />

        <h1>{name}</h1>
        <p className="wiki-site-sub">
          Personal biography and engineering directory
        </p>

        <div className="wiki-content-grid">
          <div className="min-w-0">
            <h2>About Me</h2>
            {bioParagraphs.length > 0 ? (
              bioParagraphs.map((paragraph: string, index: number) => (
                <p key={index} className="text-[1.02em] leading-relaxed">
                  {index === 0 && !bioStartsWithIntro ? (
                    <>
                      <strong>{name}</strong> is a{" "}
                      {tagline.toLowerCase() || "software developer"}.{" "}
                      {paragraph}
                    </>
                  ) : (
                    paragraph
                  )}
                </p>
              ))
            ) : (
              <p className="text-[1.02em] leading-relaxed">
                <strong>{name}</strong> is a{" "}
                {tagline.toLowerCase() || "software developer"}.
              </p>
            )}

            <h2>Selected Projects</h2>
            {projects && projects.length > 0 ? (
              <>
                <ul className="wiki-compact-list">
                  {projects.map((project) => (
                    <li key={project.id}>
                      <Link
                        href={`/portfolio/${project.slug || project.id}`}
                        className="font-semibold"
                      >
                        {project.title}
                      </Link>
                      {project.description
                        ? ` — ${truncateText(project.description, 95)}`
                        : ""}
                    </li>
                  ))}
                </ul>
                <Link href="/portfolio" className="wiki-see-all">
                  Show all projects ({totalProjects || 0}) &rarr;
                </Link>
              </>
            ) : (
              <p>No projects listed yet.</p>
            )}
          </div>

          <aside className="wiki-infobox">
            <div className="wiki-infobox-header">{name}</div>

            {avatarUrl && (
              <div className="wiki-infobox-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={avatarUrl} alt={name} decoding="async" />
                <div className="mt-1.5 text-xs text-[var(--wiki-muted)]">
                  Profile photograph
                </div>
              </div>
            )}

            <table>
              <tbody>
                <tr>
                  <th>Role</th>
                  <td>{tagline || "Software Developer"}</td>
                </tr>
                {socialItems.length > 0 && (
                  <tr>
                    <th>Profiles</th>
                    <td>
                      <div className="flex flex-col gap-1">
                        {socialItems.map((item) => (
                          <a
                            key={item.label}
                            href={item.href}
                            target={item.external ? "_blank" : undefined}
                            rel={
                              item.external ? "noopener noreferrer" : undefined
                            }
                          >
                            {item.label}
                          </a>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
                <tr>
                  <th>Projects</th>
                  <td>
                    <Link href="/portfolio">
                      {totalProjects || 0} documented
                    </Link>
                  </td>
                </tr>
                <tr>
                  <th>Notes</th>
                  <td>
                    <Link href="/notes">{totalArticles || 0} written</Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </aside>
        </div>

        <footer className="wiki-footer">
          <div>This page was last edited in Wiki mode.</div>
          <div suppressHydrationWarning>
            Copyright &copy; {new Date().getFullYear()} {name}. Released under
            personal portfolio license.
          </div>
        </footer>
      </main>
    );
  }

  const initials = getInitials(name);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      <SiteHeader active="home" wikiHref="/" brandName={name} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-6 sm:py-16">
        {/* About Me / Summary */}
        <section className="animate-fade-up-soft">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14 border border-border/80">
              <AvatarImage src={avatarUrl} alt={name} />
              <AvatarFallback className="bg-secondary font-mono text-sm font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500"
                  aria-hidden="true"
                />
                <span>{tagline}</span>
              </div>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] sm:text-[1.875rem] sm:leading-tight">
                {name}
              </h1>
            </div>
          </div>

          <div className="mt-8 border-t border-border/80 pt-6">
            <h2 className="mb-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              About Me
            </h2>
            <div className="max-w-2xl space-y-3 text-[15px] leading-7 text-muted-foreground">
              {bioParagraphs.map((paragraph: string, index: number) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>

          {socialItems.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              {socialItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="inline-flex min-h-8 items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          )}
        </section>

        {/* Highlights */}
        <section className="mt-12">
          <h2 className="mb-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Highlights
          </h2>
          <div className="grid grid-cols-1 divide-y divide-border/80 rounded-lg border border-border/80 bg-card sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <Link
              href="/portfolio?mode=modern"
              className="group p-4 transition-colors hover:bg-secondary/40 sm:p-5"
            >
              <p className="font-mono text-xl font-semibold tabular-nums tracking-tight text-foreground sm:text-2xl">
                {totalProjects ?? 0}
              </p>
              <p className="mt-1 text-xs text-muted-foreground group-hover:text-foreground">
                Projects Shipped
              </p>
            </Link>

            <Link
              href="/notes?mode=modern"
              className="group p-4 transition-colors hover:bg-secondary/40 sm:p-5"
            >
              <p className="font-mono text-xl font-semibold tabular-nums tracking-tight text-foreground sm:text-2xl">
                {totalArticles ?? 0}
              </p>
              <p className="mt-1 text-xs text-muted-foreground group-hover:text-foreground">
                Notes Published
              </p>
            </Link>
          </div>
        </section>

        {/* Featured Work */}
        {projects && projects.length > 0 && (
          <section className="mt-12">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Featured Work
              </h2>
              <Link
                href="/portfolio?mode=modern"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <span>All projects</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-3">
              {projects.map((project, index) => (
                <Link
                  key={project.id}
                  href={`/portfolio/${project.slug || project.id}?mode=modern`}
                  className="group flex items-baseline justify-between gap-4 rounded-lg border border-border/80 bg-card p-4 transition-colors hover:border-foreground/25 sm:p-5"
                >
                  <div className="flex min-w-0 items-baseline gap-3 sm:gap-4">
                    <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold tracking-tight text-foreground group-hover:underline group-hover:underline-offset-4">
                        {project.title}
                      </h3>
                      {project.description && (
                        <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                          {project.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter name={name} wikiHref="/" />
    </div>
  );
}
