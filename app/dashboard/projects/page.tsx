"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ExternalLink,
  FolderKanban,
  Globe,
  FileEdit,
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

type ProjectVisibility = "draft" | "public";
type StatusFilter = "all" | ProjectVisibility;

interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  image_url: string;
  tech_stack: string[];
  live_url: string;
  repo_url: string;
  visibility: ProjectVisibility;
  sort_order: number;
  created_at: string;
}

function ProjectsSkeleton() {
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

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load projects");
      setProjects([]);
    } else {
      setProjects((data || []) as Project[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadProjects();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadProjects]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    const supabase = createClient();
    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", deleteTarget.id);

    setDeleting(false);
    if (error) {
      toast.error("Failed to delete project");
      return;
    }

    toast.success(`"${deleteTarget.title}" deleted`);
    setDeleteTarget(null);
    void loadProjects();
  }

  const counts = useMemo(() => {
    const publicCount = projects.filter(
      (p) => p.visibility === "public",
    ).length;
    const draftCount = projects.length - publicCount;
    return {
      all: projects.length,
      public: publicCount,
      draft: draftCount,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesSearch =
        !query ||
        project.title.toLowerCase().includes(query) ||
        (project.description || "").toLowerCase().includes(query) ||
        (project.tech_stack || []).some((tech) =>
          tech.toLowerCase().includes(query),
        );
      const matchesStatus =
        statusFilter === "all" ? true : project.visibility === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, searchQuery, statusFilter]);

  if (loading) {
    return <ProjectsSkeleton />;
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
            Projects
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your engineering portfolio and control public visibility.
          </p>
        </div>
        <Button asChild size="sm" className="gap-2 self-start sm:self-auto">
          <Link href="/dashboard/projects/new">
            <Plus className="h-4 w-4" />
            New Project
          </Link>
        </Button>
      </div>

      {/* Quick Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60 py-4 shadow-xs">
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Total Projects
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {counts.all}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FolderKanban className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 py-4 shadow-xs">
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Public
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {counts.public}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Globe className="h-4 w-4" />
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
            placeholder="Search by title, description, or tech..."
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
          onValueChange={(value) => setStatusFilter(value as StatusFilter)}
        >
          <TabsList>
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
            <TabsTrigger value="public">Public ({counts.public})</TabsTrigger>
            <TabsTrigger value="draft">Draft ({counts.draft})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Projects Table */}
      {filteredProjects.length > 0 ? (
        <Card className="overflow-hidden border-border/60 py-0 shadow-xs">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="pl-5">Project</TableHead>
                <TableHead className="hidden md:table-cell">
                  Tech Stack
                </TableHead>
                <TableHead className="hidden lg:table-cell w-[80px]">
                  Order
                </TableHead>
                <TableHead className="w-[110px]">Status</TableHead>
                <TableHead className="w-[130px] pr-5 text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProjects.map((project) => {
                const isPublic = project.visibility === "public";
                const publicPath = `/portfolio/${project.slug || project.id}`;

                return (
                  <TableRow
                    key={project.id}
                    className="group transition-colors hover:bg-muted/30"
                  >
                    <TableCell className="py-3.5 pl-5 whitespace-normal max-w-[360px]">
                      <div className="flex items-start gap-3">
                        {project.image_url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={project.image_url}
                            alt=""
                            className="hidden h-10 w-14 shrink-0 rounded-md border border-border/60 object-cover sm:block"
                          />
                        ) : (
                          <div className="hidden h-10 w-14 shrink-0 items-center justify-center rounded-md border border-border/60 bg-muted/40 text-muted-foreground/60 sm:flex">
                            <FolderKanban className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/dashboard/projects/${project.id}`}
                            className="font-medium text-foreground hover:underline"
                          >
                            {project.title}
                          </Link>
                          {project.description && (
                            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                              {project.description}
                            </p>
                          )}
                          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground/80">
                            {publicPath}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell whitespace-normal max-w-[240px]">
                      <div className="flex flex-wrap gap-1">
                        {(project.tech_stack || []).slice(0, 3).map((tech) => (
                          <Badge
                            key={tech}
                            variant="secondary"
                            className="text-[11px] font-normal"
                          >
                            {tech}
                          </Badge>
                        ))}
                        {(project.tech_stack || []).length > 3 && (
                          <Badge
                            variant="outline"
                            className="text-[11px] font-normal"
                          >
                            +{project.tech_stack.length - 3}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden font-mono text-xs text-muted-foreground tabular-nums lg:table-cell">
                      #{project.sort_order ?? 0}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          isPublic
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : "border-border bg-muted/50 text-muted-foreground"
                        }
                      >
                        <span
                          className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                            isPublic ? "bg-emerald-500" : "bg-muted-foreground"
                          }`}
                        />
                        {isPublic ? "Public" : "Draft"}
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <div className="flex justify-end gap-1">
                        {isPublic && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            title="View live page"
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
                          title="Edit project"
                          asChild
                        >
                          <Link href={`/dashboard/projects/${project.id}`}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                          title="Delete project"
                          onClick={() => setDeleteTarget(project)}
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
              <FolderKanban className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium">No projects found</p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              {projects.length === 0
                ? "Create your first project to showcase your engineering work."
                : "Try adjusting your search query or status filter."}
            </p>
            {projects.length === 0 ? (
              <Button asChild size="sm" className="mt-4 gap-2">
                <Link href="/dashboard/projects/new">
                  <Plus className="h-4 w-4" />
                  Add First Project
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
            <DialogTitle>Delete Project</DialogTitle>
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
              {deleting ? "Deleting..." : "Delete Project"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
