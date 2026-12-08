import Link from "next/link";
import { FilePlus2, FolderPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnalyticsCharts } from "./analytics-charts";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Overview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor portfolio traffic, visitor engagement, and top performing
            pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2" asChild>
            <Link href="/dashboard/projects/new">
              <FolderPlus className="h-4 w-4" />
              New Project
            </Link>
          </Button>
          <Button size="sm" className="gap-2" asChild>
            <Link href="/dashboard/articles/new">
              <FilePlus2 className="h-4 w-4" />
              New Article
            </Link>
          </Button>
        </div>
      </div>

      <AnalyticsCharts />
    </div>
  );
}
