import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Check, ExternalLink, Heart, Menu, Redo2, Save, Undo2, X } from "lucide-react";
import { useCircuitStore } from "@/lib/circuit-store";

export function TopNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isBench = pathname === "/bench";
  const isDesktop = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
  const [mobileOpen, setMobileOpen] = useState(false);

  const apiKey = useCircuitStore((s) => s.apiKey);
  const pastCount = useCircuitStore((s) => s.past.length);
  const futureCount = useCircuitStore((s) => s.future.length);
  const savedAt = useCircuitStore((s) => s.savedAt);
  const undo = useCircuitStore((s) => s.undo);
  const redo = useCircuitStore((s) => s.redo);
  const saveCircuit = useCircuitStore((s) => s.saveCircuit);

  const connected = apiKey.trim().length > 0;

  const navLinkClass =
    "rounded px-2.5 py-1.5 text-xs font-medium text-secondary-fg transition-colors hover:bg-raised hover:text-fg whitespace-nowrap";
  const activeClass = "bg-accent/15 text-accent hover:bg-accent/20 hover:text-accent";

  const links = [
    { to: "/", label: "Home" },
    { to: "/bench", label: "Bench (Demo)" },
    { to: "/how-to-use", label: "How to Use" },
    { to: "/learn", label: "Learn" },
    { to: "/docs", label: "API Providers" },
    { to: "/about", label: "About Us" },
  ] as const;

  return (
    <header className="relative shrink-0 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-4 px-3 sm:px-5">
        {/* Left: Brand */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="ide-icon-btn lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <Link to="/" className="flex flex-col leading-none">
            <span className="font-mono text-lg font-bold tracking-wider text-accent uppercase">
              Qzrq
            </span>
            <span className="text-[10px] font-medium tracking-wide text-secondary-fg">
              Quantum Circuit Builder &amp; IDE
            </span>
          </Link>
        </div>

        {/* Center: Navigation Links (Web only) */}
        {!isDesktop && (
          <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
            {links.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={navLinkClass}
                activeProps={{ className: activeClass }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {isDesktop && (
            <a
              href="https://github.com/sivapinnasi/Qzrq"
              target="_blank"
              rel="noreferrer"
              className="ide-btn"
              title="Open Qzrq Website"
            >
              <ExternalLink className="h-3.5 w-3.5 text-accent" />
              <span>Website</span>
            </a>
          )}
          <a
            href="https://justathanks.com/pinnasisivakumar"
            target="_blank"
            rel="noreferrer"
            className="hidden h-7 shrink-0 items-center gap-1.5 rounded border border-accent/50 bg-accent/15 px-2.5 text-xs font-semibold text-accent transition-colors hover:bg-accent/25 xl:inline-flex"
            title="Support via JustAThanks (India)"
          >
            <Heart className="h-3.5 w-3.5 fill-accent text-accent" />
            <span>Say Thanks</span>
          </a>

          <a
            href="https://www.buymeacoffee.com/sivakumarpinnasi"
            target="_blank"
            rel="noreferrer"
            className="hidden shrink-0 xl:inline-flex"
          >
            <img
              src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png"
              alt="Buy Me a Coffee"
              className="h-7 w-auto rounded"
            />
          </a>

          {isBench && (
            <div className="hidden items-center gap-1.5 text-xs sm:flex">
              <span className={`h-2 w-2 rounded-full ${connected ? "bg-success" : "bg-danger"}`} />
              <span className={connected ? "text-success" : "text-danger"}>
                {connected ? "Connected to Hardware" : "Not Connected"}
              </span>
            </div>
          )}

          {isBench && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={undo}
                disabled={pastCount === 0}
                className="ide-icon-btn"
                title="Undo (Ctrl+Z)"
                aria-label="Undo"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={futureCount === 0}
                className="ide-icon-btn"
                title="Redo (Ctrl+Shift+Z)"
                aria-label="Redo"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={saveCircuit}
                className="ide-btn"
                title="Save (Ctrl+S)"
              >
                {savedAt ? (
                  <Check className="h-3.5 w-3.5 text-success" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">{savedAt ? "Saved" : "Save"}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-line bg-surface px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
                activeProps={{ className: activeClass }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
            <a
              href="https://justathanks.com/pinnasisivakumar"
              target="_blank"
              rel="noreferrer"
              className="ide-btn border-accent/50 bg-accent/15 text-accent"
            >
              <Heart className="h-3.5 w-3.5 fill-accent text-accent" />
              <span>Say Thanks</span>
            </a>
            <a
              href="https://www.buymeacoffee.com/sivakumarpinnasi"
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0"
            >
              <img
                src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png"
                alt="Buy Me a Coffee"
                className="h-7 w-auto rounded"
              />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
