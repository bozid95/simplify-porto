"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AtSign,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Mail,
  RotateCcw,
  Save,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

interface SocialLinks {
  github: string;
  linkedin: string;
  threads: string;
  email: string;
}

interface Profile {
  id: string;
  name: string;
  tagline: string;
  bio: string;
  avatar_url: string;
  social_links: SocialLinks;
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "W"
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-9 w-28" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-border/60">
            <CardHeader>
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-4 w-56" />
            </CardHeader>
            <CardContent className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
        <Card className="border-border/60">
          <CardHeader>
            <Skeleton className="h-5 w-28" />
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <Skeleton className="h-20 w-20 rounded-full" />
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-16 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [initialSnapshot, setInitialSnapshot] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase.from("profiles").select("*").single();
    if (data) {
      const defaultSocialLinks: SocialLinks = {
        github: "",
        linkedin: "",
        threads: "",
        email: "",
      };

      const normalized: Profile = {
        ...data,
        name: data.name || "",
        tagline: data.tagline || "",
        bio: data.bio || "",
        avatar_url: data.avatar_url || "",
        social_links: {
          ...defaultSocialLinks,
          ...(data.social_links || {}),
        },
      };

      setProfile(normalized);
      setInitialSnapshot(JSON.stringify(normalized));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadProfile();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadProfile]);

  const hasChanges = useMemo(() => {
    if (!profile || !initialSnapshot) return false;
    return JSON.stringify(profile) !== initialSnapshot;
  }, [profile, initialSnapshot]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        name: profile.name,
        tagline: profile.tagline,
        bio: profile.bio,
        avatar_url: profile.avatar_url,
        social_links: profile.social_links,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id);

    setSaving(false);
    if (error) {
      toast.error("Failed to save profile");
    } else {
      setInitialSnapshot(JSON.stringify(profile));
      toast.success("Profile updated successfully!");
    }
  }

  function handleReset() {
    if (!initialSnapshot) return;
    setProfile(JSON.parse(initialSnapshot) as Profile);
    toast.info("Changes reverted");
  }

  function updateSocialLink(key: keyof SocialLinks, value: string) {
    if (!profile) return;
    setProfile({
      ...profile,
      social_links: { ...profile.social_links, [key]: value },
    });
  }

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!profile) {
    return (
      <Card className="border-dashed border-border/60 py-16 text-center">
        <CardContent className="flex flex-col items-center gap-2">
          <User className="h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm font-medium">No profile found</p>
          <p className="text-xs text-muted-foreground">
            Please ensure the profiles table has an initial row in Supabase.
          </p>
        </CardContent>
      </Card>
    );
  }

  const activeSocials = [
    { label: "GitHub", href: profile.social_links.github, icon: Github },
    { label: "LinkedIn", href: profile.social_links.linkedin, icon: Linkedin },
    { label: "Threads", href: profile.social_links.threads, icon: AtSign },
    {
      label: "Email",
      href: profile.social_links.email
        ? `mailto:${profile.social_links.email}`
        : "",
      icon: Mail,
    },
  ].filter((item) => Boolean(item.href?.trim()));

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Settings
          </p>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Profile
            </h1>
            {hasChanges && (
              <Badge
                variant="secondary"
                className="border border-amber-500/30 bg-amber-500/10 text-xs text-amber-600 dark:text-amber-400"
              >
                Unsaved changes
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your public identity, biography, and social links shown on
            your portfolio.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasChanges && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={handleReset}
              disabled={saving}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}
          <Button
            type="submit"
            size="sm"
            className="gap-2"
            disabled={saving || !hasChanges}
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Form sections */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-border/60 shadow-xs">
            <CardHeader>
              <CardTitle className="text-base">Basic Information</CardTitle>
              <CardDescription>
                Core details displayed on your homepage header and metadata.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Display Name</Label>
                  <Input
                    id="name"
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                    placeholder="e.g. Widodo"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tagline">Role / Tagline</Label>
                  <Input
                    id="tagline"
                    value={profile.tagline}
                    onChange={(e) =>
                      setProfile({ ...profile, tagline: e.target.value })
                    }
                    placeholder="e.g. Backend Developer"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="bio">Biography</Label>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {profile.bio.length} chars
                  </span>
                </div>
                <Textarea
                  id="bio"
                  value={profile.bio}
                  onChange={(e) =>
                    setProfile({ ...profile, bio: e.target.value })
                  }
                  rows={5}
                  placeholder="Write a concise summary of your engineering background..."
                  className="leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="avatar_url">Avatar Image URL</Label>
                <div className="relative">
                  <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="avatar_url"
                    value={profile.avatar_url}
                    onChange={(e) =>
                      setProfile({ ...profile, avatar_url: e.target.value })
                    }
                    placeholder="https://example.com/avatar.jpg"
                    className="pl-9"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Direct link to a square profile photo (PNG, JPG, or WebP).
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader>
              <CardTitle className="text-base">Social Links</CardTitle>
              <CardDescription>
                Connect your developer profiles and contact email.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="github">GitHub</Label>
                <div className="relative">
                  <Github className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="github"
                    value={profile.social_links.github}
                    onChange={(e) => updateSocialLink("github", e.target.value)}
                    placeholder="https://github.com/username"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn</Label>
                <div className="relative">
                  <Linkedin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="linkedin"
                    value={profile.social_links.linkedin}
                    onChange={(e) =>
                      updateSocialLink("linkedin", e.target.value)
                    }
                    placeholder="https://linkedin.com/in/username"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="threads">Threads</Label>
                <div className="relative">
                  <AtSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="threads"
                    value={profile.social_links.threads}
                    onChange={(e) =>
                      updateSocialLink("threads", e.target.value)
                    }
                    placeholder="https://threads.net/@username"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={profile.social_links.email}
                    onChange={(e) => updateSocialLink("email", e.target.value)}
                    placeholder="you@example.com"
                    className="pl-9"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Sticky Live Preview */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 space-y-4">
            <Card className="border-border/60 shadow-xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Live Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-col items-center text-center">
                  <Avatar className="h-20 w-20 border-2 border-border shadow-xs">
                    <AvatarImage
                      src={profile.avatar_url || undefined}
                      alt={profile.name || "Avatar"}
                      className="object-cover"
                    />
                    <AvatarFallback className="text-lg font-semibold">
                      {getInitials(profile.name)}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="mt-3 text-lg font-semibold tracking-tight">
                    {profile.name || "Your Name"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {profile.tagline || "Software Developer"}
                  </p>
                </div>

                <Separator />

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {profile.bio || "Your biography will appear here."}
                </p>

                {activeSocials.length > 0 && (
                  <>
                    <Separator />
                    <div className="flex flex-wrap justify-center gap-2">
                      {activeSocials.map((item) => {
                        const Icon = item.icon;
                        return (
                          <a
                            key={item.label}
                            href={item.href}
                            target={
                              item.label === "Email" ? undefined : "_blank"
                            }
                            rel={
                              item.label === "Email"
                                ? undefined
                                : "noopener noreferrer"
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                          >
                            <Icon className="h-3 w-3" />
                            {item.label}
                            <ExternalLink className="h-2.5 w-2.5 opacity-50" />
                          </a>
                        );
                      })}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </form>
  );
}
