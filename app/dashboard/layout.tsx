"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  BarChart3,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderKanban,
  LogOut,
  Menu,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
};

const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [
      {
        href: "/dashboard",
        label: "Analytics",
        icon: BarChart3,
        exact: true,
      },
    ],
  },
  {
    title: "Content",
    items: [
      {
        href: "/dashboard/projects",
        label: "Projects",
        icon: FolderKanban,
      },
      {
        href: "/dashboard/articles",
        label: "Articles",
        icon: FileText,
      },
    ],
  },
  {
    title: "Settings",
    items: [
      {
        href: "/dashboard/profile",
        label: "Profile",
        icon: User,
      },
    ],
  },
];

function Breadcrumb({ pathname }: { pathname: string }) {
  const segments = pathname.split("/").filter(Boolean);

  const items: { label: string; href?: string }[] = [
    {
      label: "Dashboard",
      href: segments.length > 1 ? "/dashboard" : undefined,
    },
  ];

  if (segments.length > 1) {
    const section = segments[1];
    const sectionLabel = section.charAt(0).toUpperCase() + section.slice(1);

    if (segments.length === 2) {
      items.push({ label: sectionLabel });
    } else {
      items.push({ label: sectionLabel, href: `/dashboard/${section}` });
      const sub = segments[2];
      items.push({ label: sub === "new" ? "New" : "Edit" });
    }
  }

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="flex items-center gap-1.5">
          {i > 0 && (
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
          )}
          {item.href ? (
            <Link
              href={item.href}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-foreground">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

function NavContent({
  pathname,
  onLogout,
  onNavigate,
}: {
  pathname: string;
  onLogout: () => void;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex h-14 items-center px-5">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <span className="text-sm font-bold tracking-tight">W</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-none tracking-tight">
              Porto CMS
            </span>
            <span className="mt-1 text-[11px] leading-none text-muted-foreground">
              widodo.my.id
            </span>
          </div>
        </Link>
      </div>

      <Separator className="opacity-60" />

      {/* Grouped Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              {group.title}
            </p>
            {group.items.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-primary-foreground"
                        : "text-muted-foreground group-hover:text-accent-foreground",
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <Separator className="opacity-60" />

      {/* Bottom utility actions */}
      <div className="space-y-1 p-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <span className="flex items-center gap-3">
            <ExternalLink className="h-4 w-4" />
            View Live Site
          </span>
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setMobileOpen(false);
    router.push("/login");
  }

  return (
    <div className="flex min-h-screen bg-muted/20">
      {/* Sticky Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border/60 bg-card/80 backdrop-blur-sm md:flex">
        <NavContent pathname={pathname} onLogout={handleLogout} />
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/60 bg-background/85 px-4 backdrop-blur-md md:px-8">
          {/* Mobile Menu Trigger */}
          <div className="md:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <SheetTitle className="sr-only">
                  Dashboard Navigation
                </SheetTitle>
                <NavContent
                  pathname={pathname}
                  onLogout={handleLogout}
                  onNavigate={() => setMobileOpen(false)}
                />
              </SheetContent>
            </Sheet>
          </div>

          {/* Breadcrumb */}
          <div className="flex-1 overflow-hidden">
            <Breadcrumb pathname={pathname} />
          </div>

          {/* Header Quick Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="hidden h-8 gap-1.5 text-xs sm:inline-flex"
              asChild
            >
              <Link href="/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" />
                Live Site
              </Link>
            </Button>
            <ThemeToggle />
          </div>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>

        {/* Subtle Footer */}
        <footer
          suppressHydrationWarning
          className="border-t border-border/50 px-4 py-4 text-center text-xs text-muted-foreground md:px-8"
        >
          &copy; {new Date().getFullYear()} Porto CMS &middot; widodo.my.id
        </footer>
      </div>
    </div>
  );
}
