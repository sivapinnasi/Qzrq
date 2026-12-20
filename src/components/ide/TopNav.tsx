import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";

export function TopNav() {
  const navLinkClass =
    "rounded px-2.5 py-1.5 text-xs font-medium text-secondary-fg transition-colors hover:bg-raised hover:text-fg whitespace-nowrap";
  const activeClass = "bg-accent/15 text-accent hover:bg-accent/20 hover:text-accent";

  return (
    <header className="shrink-0 border-b border-line bg-surface">
      <div className="mx-auto flex h-13 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex flex-col leading-none">
          <span className="font-mono text-lg font-bold tracking-wider text-accent uppercase">
            Qzrq
          </span>
          <span className="text-[10px] font-medium text-secondary-fg">
            OpenQASM Editor &amp; Quantum Runner
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link to="/" className={navLinkClass} activeProps={{ className: activeClass }}>
            Editor
          </Link>
          <Link to="/experiments" className={navLinkClass} activeProps={{ className: activeClass }}>
            Experiments
          </Link>
          <Link to="/learn" className={navLinkClass} activeProps={{ className: activeClass }}>
            Learn
          </Link>
          <Link to="/docs" className={navLinkClass} activeProps={{ className: activeClass }}>
            API Providers
          </Link>
          <Link to="/about" className={navLinkClass} activeProps={{ className: activeClass }}>
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/login" className="ide-btn border-accent/40 text-accent">
            Continue with Google
          </Link>
          <a
            href="https://justathanks.com/pinnasisivakumar"
            target="_blank"
            rel="noreferrer"
            className="hidden h-7 items-center gap-1.5 rounded border border-accent/50 bg-accent/15 px-2.5 text-xs font-semibold text-accent hover:bg-accent/25 sm:inline-flex"
          >
            <Heart className="h-3.5 w-3.5 fill-accent text-accent" />
            <span>Say Thanks</span>
          </a>
          <a
            href="https://www.buymeacoffee.com/sivakumarpinnasi"
            target="_blank"
            rel="noreferrer"
            className="hidden shrink-0 sm:inline-flex"
          >
            <img
              src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png"
              alt="Buy Me a Coffee"
              className="h-7 w-auto rounded"
            />
          </a>
        </div>
      </div>
    </header>
  );
}
