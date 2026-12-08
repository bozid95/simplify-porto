"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArticleForm,
  type ArticleFormValues,
} from "@/components/dashboard/article-form";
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
              <Skeleton className="h-20 w-full" />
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

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [initialData, setInitialData] = useState<ArticleFormValues | null>(
    null,
  );

  const loadArticle = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      toast.error("Article not found");
      router.push("/dashboard/articles");
      return;
    }

    setInitialData({
      title: data.title || "",
      slug: data.slug || "",
      excerpt: data.excerpt || "",
      content: data.content || "",
      tags: (data.tags || []).join(", "),
      published: Boolean(data.published),
    });
    setLoading(false);
  }, [id, router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadArticle();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadArticle]);

  if (loading || !initialData) {
    return <EditorSkeleton />;
  }

  return <ArticleForm mode="edit" articleId={id} initialData={initialData} />;
}
