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
  PenLine,
  Save,
  Sparkles,
  Tag,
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

export interface ArticleFormValues {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string;
  published: boolean;
}

const DEFAULT_VALUES: ArticleFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  tags: "",
  published: false,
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

export function ArticleForm({
  mode,
  articleId,
  initialData,
}: {
  mode: "create" | "edit";
  articleId?: string;
  initialData?: Partial<ArticleFormValues>;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputId = useId();
  const [saving, setSaving] = useState(false);
  const [editorMode, setEditorMode] = useState<"write" | "split" | "preview">(
    "write",
  );
  const [form, setForm] = useState<ArticleFormValues>({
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

  const tagChips = useMemo(
    () =>
      form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [form.tags],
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
        excerpt: prev.excerpt || parsed.excerpt || "",
        tags: prev.tags || parsed.tags || "",
        content: parsed.content,
      }));

      toast.success(`Loaded ${file.name}`);
    };

    reader.readAsText(file);
    e.target.value = "";
  };

  const handleExportMd = () => {
    if (!form.content.trim()) {
      toast.error("Article content is empty");
      return;
    }

    const frontmatter = [
      "---",
      `title: "${form.title || "Untitled"}"`,
      `slug: "${form.slug || generateSlug(form.title || "untitled")}"`,
      form.excerpt ? `excerpt: "${form.excerpt}"` : null,
      form.tags ? `tags: [${form.tags}]` : null,
      "---",
      "",
      form.content,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const fileName = form.slug || generateSlug(form.title || "article");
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
      excerpt: form.excerpt,
      content: form.content,
      tags: tagChips,
      published: form.published,
      updated_at: new Date().toISOString(),
    };

    const { error } =
      mode === "create"
        ? await supabase.from("articles").insert({
            ...payload,
            created_at: new Date().toISOString(),
          })
        : await supabase.from("articles").update(payload).eq("id", articleId!);

    setSaving(false);
    if (error) {
      toast.error(
        `Failed to ${mode === "create" ? "create" : "update"} article: ${error.message}`,
      );
    } else {
      toast.success(
        mode === "create" ? "Article created!" : "Article updated!",
      );
      router.push("/dashboard/articles");
    }
  }

  const resolvedSlug = form.slug || generateSlug(form.title) || "article-slug";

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
          <Link href="/dashboard/articles">
            <ArrowLeft className="h-4 w-4" />
            Back to Articles
          </Link>
        </Button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Content
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              {mode === "create" ? "New Article" : "Edit Article"}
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
            {mode === "edit" && form.published && form.slug && (
              <Button variant="outline" size="sm" className="gap-1.5" asChild>
                <Link
                  href={`/notes/${form.slug}`}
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
              <CardTitle className="text-base">Article Details</CardTitle>
              <CardDescription>
                Title, URL slug, and SEO excerpt shown in listings and search
                results.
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
                  placeholder="e.g. Preventing Race Conditions in PostgreSQL"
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
                  placeholder="preventing-race-conditions-postgresql"
                  className="font-mono text-sm"
                />
                <p className="font-mono text-[11px] text-muted-foreground">
                  widodo.my.id/notes/{resolvedSlug}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="excerpt">Excerpt</Label>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {form.excerpt.length} / 160 chars
                  </span>
                </div>
                <Textarea
                  id="excerpt"
                  value={form.excerpt}
                  onChange={(e) =>
                    setForm({ ...form, excerpt: e.target.value })
                  }
                  placeholder="Brief summary of the article (recommended 120–160 characters for SEO)..."
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* Markdown Editor Card */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Content (Markdown)</CardTitle>
                <CardDescription>
                  Supports GitHub Flavored Markdown, syntax highlighting, and
                  Mermaid diagrams.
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
                  placeholder="# Introduction&#10;&#10;Write your engineering note in Markdown..."
                  className="min-h-[500px] resize-y border-border/60 p-4 font-mono text-sm leading-relaxed focus-visible:ring-1"
                />
              )}

              {editorMode === "preview" && (
                <div className="min-h-[500px] overflow-auto rounded-lg border border-border/60 bg-background/60 p-5">
                  {form.content ? (
                    <MarkdownRenderer content={form.content} />
                  ) : (
                    <p className="text-sm italic text-muted-foreground">
                      Nothing to preview yet. Switch to Write mode to start
                      writing.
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
                    placeholder="# Introduction..."
                    className="min-h-[500px] resize-y border-border/60 p-4 font-mono text-sm leading-relaxed focus-visible:ring-1"
                  />
                  <div className="min-h-[500px] max-h-[640px] overflow-auto rounded-lg border border-border/60 bg-background/60 p-5">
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

        {/* Right: Sticky Publishing & Metadata Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 space-y-6">
            <Card className="border-border/60 shadow-xs">
              <CardHeader>
                <CardTitle className="text-base">Publishing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Tabs
                    value={form.published ? "published" : "draft"}
                    onValueChange={(val) =>
                      setForm({ ...form, published: val === "published" })
                    }
                    className="w-full"
                  >
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="draft">Draft</TabsTrigger>
                      <TabsTrigger value="published">Published</TabsTrigger>
                    </TabsList>
                  </Tabs>
                  <p className="text-xs text-muted-foreground">
                    {form.published
                      ? "Visible publicly on your Notes page and indexed in sitemap."
                      : "Saved privately as a draft in your CMS."}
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
                        ? "Create Article"
                        : "Save Changes"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    asChild
                    className="w-full"
                  >
                    <Link href="/dashboard/articles">Cancel</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-xs">
              <CardHeader>
                <CardTitle className="text-base">Metadata</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="tags">Tags</Label>
                  <div className="relative">
                    <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="tags"
                      value={form.tags}
                      onChange={(e) =>
                        setForm({ ...form, tags: e.target.value })
                      }
                      placeholder="nestjs, postgresql, architecture"
                      className="pl-9"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Comma-separated keywords for topics &amp; SEO.
                  </p>
                  {tagChips.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {tagChips.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="font-mono text-[11px] font-normal"
                        >
                          #{tag}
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
