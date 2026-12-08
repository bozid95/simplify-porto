"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  FileEdit,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

type ArticleStatusFilter = "all" | "published" | "draft";

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  published: boolean;
  created_at: string;
  views?: number;
}

type AnalyticsPathRow = {
  path: string | null;
};

const ANALYTICS_PAGE_SIZE = 1000;

function normalizePublicPath(path: string) {
  const withoutQuery = path.split("?")[0] || "/";
  if (withoutQuery === "/blog") return "/notes";
  if (withoutQuery.startsWith("/blog/")) {
    return withoutQuery.replace(/^\/blog/, "/notes");
  }
  return withoutQuery;
}

async function fetchAnalyticsPathRows() {
  const supabase = createClient();
  const rows: AnalyticsPathRow[] = [];
  let page = 0;

  while (true) {
    const from = page * ANALYTICS_PAGE_SIZE;
    const to = from + ANALYTICS_PAGE_SIZE - 1;
    const { data, error } = await supabase
      .from("analytics")
      .select("path")
      .range(from, to);

    if (error) throw error;

    const batch = (data as AnalyticsPathRow[] | null) || [];
    rows.push(...batch);

    if (batch.length < ANALYTICS_PAGE_SIZE) break;
    page += 1;
  }

  return rows;
}

function ArticlesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="border-border/60 py-4">
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-7 w-14" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-border/60">
        <CardContent className="space-y-3 pt-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-md" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ArticleStatusFilter>("all");
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadArticles = useCallback(async () => {
    const supabase = createClient();

    const { data: articlesData } = await supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (!articlesData) {
      setArticles([]);
      setLoading(false);
      return;
    }

    let analyticsData: AnalyticsPathRow[] = [];
    try {
      analyticsData = await fetchAnalyticsPathRows();
    } catch {
      analyticsData = [];
    }

    const articlesWithViews = articlesData.map((article) => {
      const views =
        analyticsData?.reduce((total, row) => {
          const normalized = normalizePublicPath(row.path || "");
          return normalized === `/notes/${article.slug}` ||
            normalized === `/blog/${article.slug}`
            ? total + 1
            : total;
        }, 0) || 0;
      return { ...article, views };
    });

    setArticles(articlesWithViews);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadArticles();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadArticles]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    const supabase = createClient();
    const { error } = await supabase
      .from("articles")
      .delete()
      .eq("id", deleteTarget.id);

    setDeleting(false);
    if (error) {
      toast.error("Failed to delete article");
      return;
    }

    toast.success(`"${deleteTarget.title}" deleted`);
    setDeleteTarget(null);
    void loadArticles();
  }

  async function togglePublish(article: Article) {
    const supabase = createClient();
    const { error } = await supabase
      .from("articles")
      .update({ published: !article.published })
      .eq("id", article.id);

    if (error) {
      toast.error("Failed to update article status");
    } else {
      toast.success(
        article.published ? "Moved to draft" : "Article published!",
      );
      void loadArticles();
    }
  }

  const counts = useMemo(() => {
    const publishedCount = articles.filter((a) => a.published).length;
    const draftCount = articles.length - publishedCount;
    return {
      all: articles.length,
      published: publishedCount,
      draft: draftCount,
    };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        (article.excerpt || "").toLowerCase().includes(query) ||
        (article.tags || []).some((tag) => tag.toLowerCase().includes(query));
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "published"
            ? article.published
            : !article.published;
      return matchesSearch && matchesStatus;
    });
  }, [articles, searchQuery, statusFilter]);

  if (loading) {
    return <ArticlesSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Content
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Articles
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Write, publish, and track readership for your engineering notes.
          </p>
        </div>
        <Button asChild size="sm" className="gap-2 self-start sm:self-auto">
          <Link href="/dashboard/articles/new">
            <Plus className="h-4 w-4" />
            New Article
          </Link>
        </Button>
      </div>

      {/* Quick Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60 py-4 shadow-xs">
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Total Articles
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {counts.all}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileText className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 py-4 shadow-xs">
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Published
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {counts.published}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 py-4 shadow-xs">
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Draft</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {counts.draft}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <FileEdit className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search & Status Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by title, excerpt, or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-9"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <Tabs
          value={statusFilter}
          onValueChange={(value) =>
            setStatusFilter(value as ArticleStatusFilter)
          }
        >
          <TabsList>
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
            <TabsTrigger value="published">
              Published ({counts.published})
            </TabsTrigger>
            <TabsTrigger value="draft">Draft ({counts.draft})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Articles Table */}
      {filteredArticles.length > 0 ? (
        <Card className="overflow-hidden border-border/60 py-0 shadow-xs">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="pl-5">Article</TableHead>
                <TableHead className="w-[100px]">Views</TableHead>
                <TableHead className="hidden sm:table-cell w-[130px]">
                  Date
                </TableHead>
                <TableHead className="w-[120px]">Status</TableHead>
                <TableHead className="w-[130px] pr-5 text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredArticles.map((article) => {
                const publicPath = `/notes/${article.slug}`;
                return (
                  <TableRow
                    key={article.id}
                    className="group transition-colors hover:bg-muted/30"
                  >
                    <TableCell className="py-3.5 pl-5 whitespace-normal max-w-[420px]">
                      <Link
                        href={`/dashboard/articles/${article.id}`}
                        className="font-medium text-foreground hover:underline"
                      >
                        {article.title}
                      </Link>
                      {article.excerpt && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {article.excerpt}
                        </p>
                      )}
                      {article.tags && article.tags.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {article.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground tabular-nums">
                        <Eye className="h-3.5 w-3.5" />
                        {(article.views ?? 0).toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                      {new Date(article.created_at).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        },
                      )}
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => void togglePublish(article)}
                        title="Click to toggle publish status"
                        className="cursor-pointer"
                      >
                        <Badge
                          variant="outline"
                          className={
                            article.published
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400"
                              : "border-border bg-muted/50 text-muted-foreground hover:bg-muted"
                          }
                        >
                          <span
                            className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                              article.published
                                ? "bg-emerald-500"
                                : "bg-muted-foreground"
                            }`}
                          />
                          {article.published ? "Published" : "Draft"}
                        </Badge>
                      </button>
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <div className="flex justify-end gap-1">
                        {article.published && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            title="View live note"
                            asChild
                          >
                            <Link
                              href={publicPath}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Edit article"
                          asChild
                        >
                          <Link href={`/dashboard/articles/${article.id}`}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                          title="Delete article"
                          onClick={() => setDeleteTarget(article)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <Card className="border-dashed border-border/60 py-16 text-center shadow-none">
          <CardContent className="flex flex-col items-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <FileText className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium">No articles found</p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              {articles.length === 0
                ? "Write your first technical note or engineering article."
                : "Try adjusting your search query or status filter."}
            </p>
            {articles.length === 0 ? (
              <Button asChild size="sm" className="mt-4 gap-2">
                <Link href="/dashboard/articles/new">
                  <Plus className="h-4 w-4" />
                  Write First Article
                </Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
              >
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Article</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.title}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete Article"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
