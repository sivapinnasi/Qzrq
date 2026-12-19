import { createFileRoute } from "@tanstack/react-router";
import { Github, Heart, Mail } from "lucide-react";
import { TopNav } from "@/components/ide/TopNav";

export const Route = createFileRoute("/about")({ component: AboutPage });

function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-8">
        <header className="space-y-2 border-b border-line pb-6">
          <p className="font-mono text-xs tracking-widest text-accent uppercase">
            Qzrq
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            About Qzrq: Quantum Circuit Builder
          </h1>
        </header>

        <div className="ide-panel space-y-4 p-5 text-sm leading-relaxed text-secondary-fg">
          <p>
            <strong className="text-fg">Qzrq (Quantum Circuit Builder)</strong> is a browser-based
            quantum circuit IDE for designing circuits visually with drag-and-drop gates, editing
            OpenQASM 2.0 directly, and running jobs on quantum hardware providers using your own
            API keys.
          </p>
          <p>
            Your API keys stay in your browser and are sent directly to your selected quantum
            provider.
          </p>
        </div>

        <div className="ide-panel space-y-3 p-5">
          <h2 className="text-sm font-semibold text-fg">Developer</h2>
          <p className="text-sm text-secondary-fg">
            Developed by <strong className="text-fg">Pinnasi Siva Kumar</strong>
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs">
            <a
              href="mailto:pinnasishivakumar2004@gmail.com"
              className="ide-btn"
            >
              <Mail className="h-3.5 w-3.5 text-accent" />
              <span>pinnasishivakumar2004@gmail.com</span>
            </a>
            <a
              href="https://github.com/sivapinnasi"
              target="_blank"
              rel="noreferrer"
              className="ide-btn"
            >
              <Github className="h-3.5 w-3.5 text-accent" />
              <span>github.com/sivapinnasi</span>
            </a>
          </div>
        </div>

        <div className="ide-panel space-y-3 p-5">
          <h2 className="text-sm font-semibold text-fg">Support the Developer</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded border border-line bg-bg/60 p-3">
              <span className="text-xs text-secondary-fg">Support from India</span>
              <a
                href="https://justathanks.com/pinnasisivakumar"
                target="_blank"
                rel="noreferrer"
                className="ide-btn border-accent/50 bg-accent/15 text-accent"
              >
                <Heart className="h-3.5 w-3.5 fill-accent text-accent" />
                <span>Say Thanks</span>
              </a>
            </div>
            <div className="flex items-center justify-between rounded border border-line bg-bg/60 p-3">
              <span className="text-xs text-secondary-fg">Support Globally</span>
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
        </div>
      </main>
    </div>
  );
}
