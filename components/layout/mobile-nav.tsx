"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  active?: "home" | "projects" | "notes";
  wikiHref: string;
  brandName: string;
}

const navItems = [
  { key: "home", label: "Home", href: "/?mode=modern" },
  { key: "projects", label: "Projects", href: "/portfolio?mode=modern" },
  { key: "notes", label: "Notes", href: "/notes?mode=modern" },
] as const;

export function MobileNav({
  active = "home",
  wikiHref,
  brandName,
}: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-md border border-border/80 text-muted-foreground hover:bg-secondary/70 hover:text-foreground sm:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-64 px-5 py-6">
        <SheetHeader className="border-b border-border/80 pb-4 text-left">
          <SheetTitle className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {brandName}
          </SheetTitle>
        </SheetHeader>

        <nav className="mt-5 flex flex-col gap-1" aria-label="Mobile">
          {navItems.map((item) => {
            const isActive = active === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex min-h-10 items-center rounded-md px-3 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-border/80 pt-4">
          <Link
            href={wikiHref}
            onClick={() => setOpen(false)}
            className="flex min-h-10 items-center justify-between rounded-md border border-border/80 px-3 font-mono text-xs text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
          >
            <span>Switch to Wiki Mode</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
