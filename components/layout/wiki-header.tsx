import Link from "next/link";

interface WikiHeaderProps {
  title: string;
  active?: "home" | "projects" | "notes";
  modernHref: string;
}

export function WikiHeader({
  title,
  active = "home",
  modernHref,
}: WikiHeaderProps) {
  return (
    <header className="wiki-header">
      <Link href="/" className="wiki-logo">
        <span className="wiki-logo-mark">W</span>
        <span>{title}</span>
      </Link>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <nav className="wiki-nav flex-wrap">
          <Link
            href="/"
            className={`wiki-nav-item${active === "home" ? " active" : ""}`}
          >
            Home
          </Link>
          <Link
            href="/portfolio"
            className={`wiki-nav-item${active === "projects" ? " active" : ""}`}
          >
            Projects
          </Link>
          <Link
            href="/notes"
            className={`wiki-nav-item${active === "notes" ? " active" : ""}`}
          >
            Notes
          </Link>
        </nav>
        <Link href={modernHref} className="wiki-switch-mode">
          Modern Mode &rarr;
        </Link>
      </div>
    </header>
  );
}
