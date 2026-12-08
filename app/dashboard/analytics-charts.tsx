"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Activity,
  ExternalLink,
  Eye,
  Layers,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { format, startOfDay, subDays } from "date-fns";

const DEVICE_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];
const ANALYTICS_PAGE_SIZE = 1000;

type RangeDays = "7" | "14" | "30";

type RawAnalyticsRow = {
  path: string;
  device_type: string | null;
  session_id: string | null;
  created_at: string;
};

type ChartPoint = {
  date: string;
  views: number;
  visitors: number;
};

type NamedValue = {
  name: string;
  value: number;
};

type AnalyticsState = {
  dailyViews: ChartPoint[];
  topPages: NamedValue[];
  devices: NamedValue[];
  totalViews: number;
  uniqueVisitors: number;
  publishedProjects: number;
  publishedArticles: number;
  loading: boolean;
  refreshing: boolean;
};

function formatChartDate(date: Date) {
  return format(date, "MMM dd");
}

function normalizePublicPath(path: string) {
  const withoutQuery = path.split("?")[0] || "/";
  if (withoutQuery === "/blog") return "/notes";
  if (withoutQuery.startsWith("/blog/")) {
    return withoutQuery.replace(/^\/blog/, "/notes");
  }
  return withoutQuery;
}

function getDeviceIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("mobile") || lower.includes("phone")) {
    return Smartphone;
  }
  if (lower.includes("tablet")) {
    return Tablet;
  }
  return Monitor;
}

async function fetchAnalyticsRowsSince(startDate: Date) {
  const supabase = createClient();
  const rows: RawAnalyticsRow[] = [];
  let page = 0;

  while (true) {
    const from = page * ANALYTICS_PAGE_SIZE;
    const to = from + ANALYTICS_PAGE_SIZE - 1;
    const { data, error } = await supabase
      .from("analytics")
      .select("path, device_type, session_id, created_at")
      .gte("created_at", startDate.toISOString())
      .order("created_at", { ascending: true })
      .range(from, to);

    if (error) throw error;

    const batch = (data as RawAnalyticsRow[] | null) || [];
    rows.push(...batch);

    if (batch.length < ANALYTICS_PAGE_SIZE) break;
    page += 1;
  }

  return rows;
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="border-border/60 py-5">
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-8 rounded-lg" />
              </div>
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-7">
        <Card className="border-border/60 lg:col-span-4">
          <CardHeader>
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-56" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[280px] w-full rounded-lg" />
          </CardContent>
        </Card>
        <Card className="border-border/60 lg:col-span-3">
          <CardHeader>
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-44" />
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6">
            <Skeleton className="h-44 w-44 rounded-full" />
            <div className="w-full space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="border-border/60">
        <CardHeader>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-md" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function AnalyticsCharts() {
  const [range, setRange] = useState<RangeDays>("30");
  const [data, setData] = useState<AnalyticsState>({
    dailyViews: [],
    topPages: [],
    devices: [],
    totalViews: 0,
    uniqueVisitors: 0,
    publishedProjects: 0,
    publishedArticles: 0,
    loading: true,
    refreshing: false,
  });

  const loadAnalytics = useCallback(
    async (daysCount: number, isManualRefresh = false) => {
      setData((prev) => ({
        ...prev,
        loading: prev.loading && !isManualRefresh,
        refreshing: isManualRefresh || !prev.loading,
      }));

      try {
        const supabase = createClient();
        const startDate = subDays(startOfDay(new Date()), daysCount - 1);

        const [rows, projectsCountRes, articlesCountRes] = await Promise.all([
          fetchAnalyticsRowsSince(startDate),
          supabase
            .from("projects")
            .select("*", { count: "exact", head: true })
            .eq("visibility", "public"),
          supabase
            .from("articles")
            .select("*", { count: "exact", head: true })
            .eq("published", true),
        ]);

        const dailyMap = new Map<string, number>();
        const dailyVisitors = new Map<string, Set<string>>();
        for (let i = daysCount - 1; i >= 0; i -= 1) {
          const date = subDays(new Date(), i);
          const key = format(date, "yyyy-MM-dd");
          dailyMap.set(key, 0);
          dailyVisitors.set(key, new Set());
        }

        const pathMap = new Map<string, number>();
        const deviceMap = new Map<string, number>();
        const totalVisitors = new Set<string>();

        rows.forEach((row) => {
          const dateKey = format(new Date(row.created_at), "yyyy-MM-dd");
          const visitorId = row.session_id ? row.session_id.trim() : null;
          const path = normalizePublicPath(row.path || "/");
          const device = row.device_type || "Desktop";

          if (dailyMap.has(dateKey)) {
            dailyMap.set(dateKey, (dailyMap.get(dateKey) || 0) + 1);
          }
          if (visitorId) {
            dailyVisitors.get(dateKey)?.add(visitorId);
            totalVisitors.add(visitorId);
          }
          pathMap.set(path, (pathMap.get(path) || 0) + 1);
          deviceMap.set(device, (deviceMap.get(device) || 0) + 1);
        });

        const dailyViews = Array.from(dailyMap.entries()).map(
          ([rawDate, views]) => ({
            date: formatChartDate(new Date(`${rawDate}T00:00:00`)),
            views,
            visitors: dailyVisitors.get(rawDate)?.size || 0,
          }),
        );

        const totalViews = rows.length;
        const uniqueVisitors =
          totalVisitors.size > 0 ? totalVisitors.size : totalViews > 0 ? 1 : 0;

        const topPages = Array.from(pathMap.entries())
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 8);

        const devices = Array.from(deviceMap.entries())
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);

        setData({
          dailyViews,
          topPages,
          devices,
          totalViews,
          uniqueVisitors,
          publishedProjects: projectsCountRes.count || 0,
          publishedArticles: articlesCountRes.count || 0,
          loading: false,
          refreshing: false,
        });
      } catch (error) {
        console.error("Error fetching analytics summaries", error);
        setData((prev) => ({ ...prev, loading: false, refreshing: false }));
      }
    },
    [],
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadAnalytics(Number(range));
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [range, loadAnalytics]);

  if (data.loading) {
    return <AnalyticsSkeleton />;
  }

  const avgViewsPerVisitor =
    data.uniqueVisitors > 0
      ? (data.totalViews / data.uniqueVisitors).toFixed(1)
      : "0.0";
  const maxPageViews = data.topPages[0]?.value || 1;
  const totalDeviceViews = data.devices.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="space-y-6">
      {/* Toolbar: Time Range & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={range}
          onValueChange={(value) => setRange(value as RangeDays)}
        >
          <TabsList>
            <TabsTrigger value="7">Last 7 days</TabsTrigger>
            <TabsTrigger value="14">Last 14 days</TabsTrigger>
            <TabsTrigger value="30">Last 30 days</TabsTrigger>
          </TabsList>
        </Tabs>

        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          disabled={data.refreshing}
          onClick={() => void loadAnalytics(Number(range), true)}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${data.refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/60 py-5 shadow-xs">
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Total Views ({range}d)
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Eye className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tracking-tight tabular-nums">
              {data.totalViews.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Page views recorded in period
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 py-5 shadow-xs">
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Unique Visitors
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tracking-tight tabular-nums">
              {data.uniqueVisitors.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Distinct visitor sessions
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 py-5 shadow-xs">
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Avg. Views / Visitor
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tracking-tight tabular-nums">
              {avgViewsPerVisitor}
            </div>
            <p className="text-xs text-muted-foreground">
              Pages viewed per session
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 py-5 shadow-xs">
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Published Content
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Layers className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tracking-tight tabular-nums">
              {(
                data.publishedProjects + data.publishedArticles
              ).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {data.publishedProjects} projects &middot;{" "}
              {data.publishedArticles} articles
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-7">
        {/* Traffic Trend Area Chart */}
        <Card className="border-border/60 shadow-xs lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Visitor Trends</CardTitle>
            <CardDescription>
              Daily page views over the last {range} days
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-1">
            {data.totalViews === 0 ? (
              <div className="flex h-[280px] flex-col items-center justify-center text-center">
                <Activity className="mb-2 h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm font-medium text-muted-foreground">
                  No traffic recorded yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground/80">
                  Page views will appear here once visitors browse your site.
                </p>
              </div>
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data.dailyViews}
                    margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="viewsGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#3b82f6"
                          stopOpacity={0.28}
                        />
                        <stop
                          offset="95%"
                          stopColor="#3b82f6"
                          stopOpacity={0.0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="currentColor"
                      opacity={0.12}
                    />
                    <XAxis
                      dataKey="date"
                      stroke="currentColor"
                      opacity={0.5}
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={24}
                    />
                    <YAxis
                      stroke="currentColor"
                      opacity={0.5}
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                      width={36}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        borderColor: "var(--border)",
                        borderRadius: "10px",
                        fontSize: "12px",
                        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.15)",
                      }}
                      itemStyle={{ color: "var(--popover-foreground)" }}
                      labelStyle={{
                        color: "var(--muted-foreground)",
                        marginBottom: "4px",
                        fontWeight: 500,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="views"
                      name="Page Views"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#viewsGradient)"
                      activeDot={{ r: 5, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Device Distribution Donut Chart */}
        <Card className="border-border/60 shadow-xs lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Device Distribution</CardTitle>
            <CardDescription>
              Breakdown of visitors by device type
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.devices.length === 0 ? (
              <div className="flex h-[280px] flex-col items-center justify-center text-center">
                <Monitor className="mb-2 h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm font-medium text-muted-foreground">
                  No device data yet
                </p>
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-4">
                <div className="h-[190px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.devices}
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={78}
                        paddingAngle={4}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        {data.devices.map((entry, index) => (
                          <Cell
                            key={`cell-${entry.name}`}
                            fill={DEVICE_COLORS[index % DEVICE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          borderColor: "var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                        itemStyle={{ color: "var(--popover-foreground)" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2.5">
                  {data.devices.map((entry, index) => {
                    const Icon = getDeviceIcon(entry.name);
                    const pct =
                      totalDeviceViews > 0
                        ? Math.round((entry.value / totalDeviceViews) * 100)
                        : 0;
                    return (
                      <div
                        key={entry.name}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor:
                                DEVICE_COLORS[index % DEVICE_COLORS.length],
                            }}
                          />
                          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="font-medium">{entry.name}</span>
                        </div>
                        <div className="flex items-center gap-2 tabular-nums">
                          <span className="font-semibold">
                            {entry.value.toLocaleString()}
                          </span>
                          <span className="w-10 text-right text-xs text-muted-foreground">
                            {pct}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Pages Ranked List */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader>
          <CardTitle className="text-base">Top Pages</CardTitle>
          <CardDescription>
            Most visited routes in the last {range} days
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.topPages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-sm text-muted-foreground">
                No page views recorded in this period.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.topPages.map((page, index) => {
                const barWidth = Math.max(
                  4,
                  Math.round((page.value / maxPageViews) * 100),
                );
                const sharePct =
                  data.totalViews > 0
                    ? ((page.value / data.totalViews) * 100).toFixed(1)
                    : "0.0";

                return (
                  <div
                    key={page.name}
                    className="group relative overflow-hidden rounded-lg border border-border/50 bg-background/50 p-3 transition-colors hover:border-border"
                  >
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 bg-primary/6 transition-all"
                      style={{ width: `${barWidth}%` }}
                    />
                    <div className="relative flex items-center justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground tabular-nums">
                          {index + 1}
                        </span>
                        <Link
                          href={page.name}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-w-0 items-center gap-1.5 truncate font-mono text-xs font-medium text-foreground hover:underline sm:text-sm"
                        >
                          <span className="truncate">{page.name}</span>
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-60" />
                        </Link>
                      </div>
                      <div className="flex shrink-0 items-center gap-3 tabular-nums">
                        <span className="text-sm font-semibold">
                          {page.value.toLocaleString()}
                        </span>
                        <span className="w-12 text-right text-xs text-muted-foreground">
                          {sharePct}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
