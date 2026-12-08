"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Columns2,
  Download,
  ExternalLink,
  Eye,
  Github,
  Globe,
  Image as ImageIcon,
  PenLine,
  Save,
  Sparkles,
  Upload,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { parseMarkdownFile, downloadMarkdownFile } from "@/lib/markdown-file";
import { toast } from "sonner";

export type ProjectVisibility = "draft" | "public";

export interface ProjectFormValues {
  title: string;
  slug: string;
  description: string;
  content: string;
  image_url: string;
  tech_stack: string;
  live_url: string;
  repo_url: string;
  visibility: ProjectVisibility;
  sort_order: number;
}

const DEFAULT_VALUES: ProjectFormValues = {
  title: "",
  slug: "",
  description: "",
  content: "",
  image_url: "",
  tech_stack: "",
  live_url: "",
  repo_url: "",
  visibility: "draft",
  sort_order: 0,
};

function generateSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .trim();
}

export function ProjectForm({
  mode,
  projectId,
  initialData,
}: {
  mode: "create" | "edit";
  projectId?: string;
  initialData?: Partial<ProjectFormValues>;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputId = useId();
  const [saving, setSaving] = useState(false);
  const [editorMode, setEditorMode] = useState<"write" | "split" | "preview">(
    "write",
  );
  const [form, setForm] = useState<ProjectFormValues>({
    ...DEFAULT_VALUES,
    ...initialData,
  });

  const stats = useMemo(() => {
    const words = form.content.trim()
      ? form.content.trim().split(/\s+/).length
      : 0;
    const readMinutes = Math.max(1, Math.ceil(words / 200));
    return { words, readMinutes };
  }, [form.content]);

  const techChips = useMemo(
    () =>
      form.tech_stack
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [form.tech_stack],
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      !file.name.endsWith(".md") &&
      !file.name.endsWith(".markdown") &&
      !file.name.endsWith(".txt")
    ) {
      toast.error("Please upload a .md or .markdown file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const parsed = parseMarkdownFile(text);
      const fallbackTitle = file.name.replace(/\.[^/.]+$/, "");

      setForm((prev) => ({
        ...prev,
        title: prev.title || parsed.title || fallbackTitle,
        slug:
          prev.slug ||
          parsed.slug ||
          generateSlug(parsed.title || fallbackTitle),
        description:
          prev.description || parsed.description || parsed.excerpt || "",
        tech_stack: prev.tech_stack || parsed.tech_stack || "",
        live_url: prev.live_url || parsed.live_url || "",
        repo_url: prev.repo_url || parsed.repo_url || "",
        image_url: prev.image_url || parsed.image_url || "",
        content: parsed.content,
      }));

      toast.success(`Loaded ${file.name}`);
    };

    reader.readAsText(file);
    e.target.value = "";
  };

  const handleExportMd = () => {
    if (!form.content.trim() && !form.description.trim()) {
      toast.error("Project content is empty");
      return;
    }

    const frontmatter = [
      "---",
      `title: "${form.title || "Untitled"}"`,
      `slug: "${form.slug || generateSlug(form.title || "untitled")}"`,
      form.description ? `description: "${form.description}"` : null,
      form.tech_stack ? `tech_stack: [${form.tech_stack}]` : null,
      form.live_url ? `live_url: "${form.live_url}"` : null,
      form.repo_url ? `repo_url: "${form.repo_url}"` : null,
      form.image_url ? `image_url: "${form.image_url}"` : null,
      "---",
      "",
      form.content,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const fileName = form.slug || generateSlug(form.title || "project");
    downloadMarkdownFile(fileName, frontmatter);
    toast.success("Exported .md file");
  };

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();

    const payload = {
      title: form.title,
      slug: form.slug || generateSlug(form.title),
      description: form.description,
      content: form.content,
      image_url: form.image_url,
      tech_stack: techChips,
      live_url: form.live_url,
      repo_url: form.repo_url,
      visibility: form.visibility,
      sort_order: form.sort_order,
    };

    const { error } =
      mode === "create"
        ? await supabase.from("projects").insert({
            ...payload,
            created_at: new Date().toISOString(),
          })
        : await supabase
            .from("projects")
            .update({
              ...payload,
              updated_at: new Date().toISOString(),
            })
            .eq("id", projectId!);

    setSaving(false);
    if (error) {
      toast.error(
        `Failed to ${mode === "create" ? "create" : "update"} project: ${error.message}`,
      );
    } else {
      toast.success(
        mode === "create" ? "Project created!" : "Project updated!",
      );
      router.push("/dashboard/projects");
    }
  }

  const resolvedSlug = form.slug || generateSlug(form.title) || "project-slug";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Action Header */}
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 gap-1.5 text-muted-foreground hover:text-foreground"
          asChild
        >
          <Link href="/dashboard/projects">
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
        </Button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Content
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              {mode === "create" ? "New Project" : "Edit Project"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              id={fileInputId}
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".md,.markdown,.txt"
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              Import .md
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={handleExportMd}
            >
              <Download className="h-3.5 w-3.5" />
              Export .md
            </Button>
            {mode === "edit" && form.visibility === "public" && (
              <Button variant="outline" size="sm" className="gap-1.5" asChild>
                <Link
                  href={`/portfolio/${form.slug || projectId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View Live
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Core Details + Markdown Editor */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-border/60 shadow-xs">
            <CardHeader>
              <CardTitle className="text-base">Project Details</CardTitle>
              <CardDescription>
                Title, URL slug, and summary displayed on portfolio cards.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">
                  Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Payment Gateway Middleware"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="slug">URL Slug</Label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        slug: generateSlug(prev.title),
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3" />
                    Generate from title
                  </button>
                </div>
                <Input
                  id="slug"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="payment-gateway-middleware"
                  className="font-mono text-sm"
                />
                <p className="font-mono text-[11px] text-muted-foreground">
                  widodo.my.id/portfolio/{resolvedSlug}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Short Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Concise summary shown in cards and search results..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Markdown Editor Card */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">
                  Documentation (Markdown)
                </CardTitle>
                <CardDescription>
                  Supports GitHub Flavored Markdown, code blocks, and Mermaid
                  diagrams.
                </CardDescription>
              </div>
              <div className="flex items-center gap-1 self-start rounded-lg bg-muted p-1 sm:self-auto">
                <button
                  type="button"
                  onClick={() => setEditorMode("write")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    editorMode === "write"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <PenLine className="h-3.5 w-3.5" />
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode("split")}
                  className={`hidden items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer xl:inline-flex ${
                    editorMode === "split"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  Split
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode("preview")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    editorMode === "preview"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {editorMode === "write" && (
                <Textarea
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  placeholder="# Architecture Overview&#10;&#10;Describe system design, challenges, and technical highlights..."
                  className="min-h-[480px] resize-y border-border/60 p-4 font-mono text-sm leading-relaxed focus-visible:ring-1"
                />
              )}

              {editorMode === "preview" && (
                <div className="min-h-[480px] overflow-auto rounded-lg border border-border/60 bg-background/60 p-5">
                  {form.content ? (
                    <MarkdownRenderer content={form.content} />
                  ) : (
                    <p className="text-sm italic text-muted-foreground">
                      Nothing to preview yet. Switch to Write mode to start
                      documenting.
                    </p>
                  )}
                </div>
              )}

              {editorMode === "split" && (
                <div className="grid grid-cols-2 gap-4">
                  <Textarea
                    value={form.content}
                    onChange={(e) =>
                      setForm({ ...form, content: e.target.value })
                    }
                    placeholder="# Architecture Overview..."
                    className="min-h-[480px] resize-y border-border/60 p-4 font-mono text-sm leading-relaxed focus-visible:ring-1"
                  />
                  <div className="min-h-[480px] max-h-[640px] overflow-auto rounded-lg border border-border/60 bg-background/60 p-5">
                    {form.content ? (
                      <MarkdownRenderer content={form.content} />
                    ) : (
                      <p className="text-sm italic text-muted-foreground">
                        Live preview appears here...
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                <span>
                  {stats.words.toLocaleString()} words &middot; ~
                  {stats.readMinutes} min read
                </span>
                <span>Markdown + Mermaid supported</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Sticky Publishing & Media Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 space-y-6">
            <Card className="border-border/60 shadow-xs">
              <CardHeader>
                <CardTitle className="text-base">Publishing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Visibility</Label>
                  <Tabs
                    value={form.visibility}
                    onValueChange={(val) =>
                      setForm({ ...form, visibility: val as ProjectVisibility })
                    }
                    className="w-full"
                  >
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="draft">Draft</TabsTrigger>
                      <TabsTrigger value="public">Public</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sort_order">Display Order</Label>
                  <Input
                    id="sort_order"
                    type="number"
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        sort_order: parseInt(e.target.value, 10) || 0,
                      })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    Lower numbers appear first on your portfolio.
                  </p>
                </div>

                <Separator />

                <div className="flex flex-col gap-2.5 pt-1">
                  <Button
                    type="submit"
                    disabled={saving}
                    className="w-full gap-2"
                  >
                    <Save className="h-4 w-4" />
                    {saving
                      ? "Saving..."
                      : mode === "create"
                        ? "Create Project"
                        : "Save Changes"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    asChild
                    className="w-full"
                  >
                    <Link href="/dashboard/projects">Cancel</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-xs">
              <CardHeader>
                <CardTitle className="text-base">Media &amp; Links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="image_url">Cover Image URL</Label>
                  <div className="relative">
                    <ImageIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="image_url"
                      value={form.image_url}
                      onChange={(e) =>
                        setForm({ ...form, image_url: e.target.value })
                      }
                      placeholder="https://example.com/cover.png"
                      className="pl-9"
                    />
                  </div>
                  {form.image_url && (
                    <div className="mt-2 overflow-hidden rounded-lg border border-border/60 bg-muted/30">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.image_url}
                        alt="Cover preview"
                        className="h-36 w-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="live_url">Live Demo URL</Label>
                  <div className="relative">
                    <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="live_url"
                      value={form.live_url}
                      onChange={(e) =>
                        setForm({ ...form, live_url: e.target.value })
                      }
                      placeholder="https://myproject.com"
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="repo_url">Repository URL</Label>
                  <div className="relative">
                    <Github className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="repo_url"
                      value={form.repo_url}
                      onChange={(e) =>
                        setForm({ ...form, repo_url: e.target.value })
                      }
                      placeholder="https://github.com/..."
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tech_stack">Tech Stack</Label>
                  <Input
                    id="tech_stack"
                    value={form.tech_stack}
                    onChange={(e) =>
                      setForm({ ...form, tech_stack: e.target.value })
                    }
                    placeholder="NestJS, PostgreSQL, Redis, Docker"
                  />
                  <p className="text-xs text-muted-foreground">
                    Comma-separated technologies.
                  </p>
                  {techChips.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {techChips.map((tech) => (
                        <Badge
                          key={tech}
                          variant="secondary"
                          className="text-[11px] font-normal"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </form>
  );
}
