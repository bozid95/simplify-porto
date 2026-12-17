import { Skeleton } from "@/components/ui/skeleton";

export default function NotesLoading() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/80">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-5 sm:px-6">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-40" />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-12 sm:px-6 sm:py-16">
        <div className="mb-10 space-y-2">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-4 w-80" />
        </div>

        <div className="divide-y divide-border/80 border-y border-border/80">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex flex-col gap-2 py-5 sm:flex-row sm:gap-8"
            >
              <Skeleton className="h-4 w-24 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-64" />
                <Skeleton className="h-4 w-full max-w-md" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
