import { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { SITE_URL } from "@/lib/config/site";

export const dynamic = "force-dynamic";

function toValidDate(value?: string | null): Date {
  if (!value) return new Date();
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient();

  const [{ data: articles }, { data: projects }] = await Promise.all([
    supabase
      .from("articles")
      .select("slug, updated_at, created_at")
      .eq("published", true),
    supabase
      .from("projects")
      .select("slug, id, created_at")
      .eq("visibility", "public"),
  ]);

  const articleEntries: MetadataRoute.Sitemap = (articles || []).map(
    (article) => ({
      url: `${SITE_URL}/notes/${article.slug}`,
      lastModified: toValidDate(article.updated_at || article.created_at),
      changeFrequency: "weekly",
      priority: 0.8,
    }),
  );

  const projectEntries: MetadataRoute.Sitemap = (projects || []).map(
    (project) => ({
      url: `${SITE_URL}/portfolio/${project.slug || project.id}`,
      lastModified: toValidDate(project.created_at),
      changeFrequency: "monthly",
      priority: 0.8,
    }),
  );

  const latestArticleDate = articleEntries.reduce<Date | undefined>(
    (latest, entry) => {
      const d = entry.lastModified ? new Date(entry.lastModified) : undefined;
      if (!d) return latest;
      return !latest || d > latest ? d : latest;
    },
    undefined,
  );

  const latestProjectDate = projectEntries.reduce<Date | undefined>(
    (latest, entry) => {
      const d = entry.lastModified ? new Date(entry.lastModified) : undefined;
      if (!d) return latest;
      return !latest || d > latest ? d : latest;
    },
    undefined,
  );

  const latestOverallDate =
    latestArticleDate && latestProjectDate
      ? latestArticleDate > latestProjectDate
        ? latestArticleDate
        : latestProjectDate
      : latestArticleDate || latestProjectDate || new Date();

  return [
    {
      url: SITE_URL,
      lastModified: latestOverallDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/portfolio`,
      lastModified: latestProjectDate || latestOverallDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/notes`,
      lastModified: latestArticleDate || latestOverallDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...projectEntries,
    ...articleEntries,
  ];
}
