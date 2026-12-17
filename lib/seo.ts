import { cache } from "react";
import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { DEFAULT_AUTHOR, SITE_URL } from "@/lib/config/site";
import { truncateText } from "@/lib/format";

export interface PublicProfile {
  name: string;
  tagline: string;
  bio: string;
  avatar_url: string;
  social_links: Record<string, string | undefined>;
}

export const DEFAULT_PROFILE: PublicProfile = {
  name: DEFAULT_AUTHOR,
  tagline: "Backend Developer",
  bio: "Personal portfolio and engineering notes of Widodo, a Backend Developer specializing in scalable backend systems, APIs, NestJS, Go, and PostgreSQL.",
  avatar_url: "",
  social_links: {},
};

export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${DEFAULT_AUTHOR} — Backend Developer`,
};

export const getPublicProfile = cache(async (): Promise<PublicProfile> => {
  try {
    const supabase = createPublicClient();
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("name, tagline, bio, avatar_url, social_links")
      .limit(1)
      .maybeSingle();

    if (error || !profile) {
      return DEFAULT_PROFILE;
    }

    return {
      name: profile.name?.trim() || DEFAULT_PROFILE.name,
      tagline: profile.tagline?.trim() || DEFAULT_PROFILE.tagline,
      bio: profile.bio?.trim() || DEFAULT_PROFILE.bio,
      avatar_url: profile.avatar_url?.trim() || "",
      social_links:
        (profile.social_links as Record<string, string | undefined>) || {},
    };
  } catch {
    return DEFAULT_PROFILE;
  }
});

export function buildSocialMetadata({
  title,
  description,
  url,
  type = "website",
  images,
  publishedTime,
  modifiedTime,
  authors,
  tags,
}: {
  title: string;
  description: string;
  url: string;
  type?: "website" | "article";
  images?: string[];
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
}): Pick<Metadata, "openGraph" | "twitter"> {
  const cleanDescription = truncateText(description, 160);
  const resolvedImages =
    images && images.length > 0 ? images : [DEFAULT_OG_IMAGE];

  return {
    openGraph: {
      type,
      locale: "en_US",
      url,
      siteName: `${DEFAULT_AUTHOR} Portfolio & Notes`,
      title,
      description: cleanDescription,
      images: resolvedImages,
      ...(type === "article"
        ? {
            publishedTime,
            modifiedTime,
            authors,
            tags,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: cleanDescription,
      images:
        images && images.length > 0 ? images : [`${SITE_URL}/opengraph-image`],
    },
  };
}
