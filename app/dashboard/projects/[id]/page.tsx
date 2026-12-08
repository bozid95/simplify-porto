"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ProjectForm,
  type ProjectFormValues,
  type ProjectVisibility,
} from "@/components/dashboard/project-form";
import { toast } from "sonner";

function EditorSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-8 w-48" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-border/60">
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
            </CardContent>
          </Card>
          <Card className="border-border/60">
            <CardContent className="pt-6">
              <Skeleton className="h-[420px] w-full" />
            </CardContent>
          </Card>
        </div>
        <Card className="h-fit border-border/60">
          <CardHeader>
            <Skeleton className="h-5 w-28" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function EditProjectPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [initialData, setInitialData] = useState<ProjectFormValues | null>(
    null,
  );

  const loadProject = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      toast.error("Project not found");
      router.push("/dashboard/projects");
      return;
    }

    setInitialData({
      title: data.title || "",
      slug: data.slug || "",
      description: data.description || "",
      content: data.content || "",
      image_url: data.image_url || "",
      tech_stack: (data.tech_stack || []).join(", "),
      live_url: data.live_url || "",
      repo_url: data.repo_url || "",
      visibility: (data.visibility as ProjectVisibility) || "draft",
      sort_order: data.sort_order ?? 0,
    });
    setLoading(false);
  }, [id, router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadProject();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadProject]);

  if (loading || !initialData) {
    return <EditorSkeleton />;
  }

  return <ProjectForm mode="edit" projectId={id} initialData={initialData} />;
}
