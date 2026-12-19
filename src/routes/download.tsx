import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Code2,
  Cpu,
  Download,
  Github,
  Heart,
  Lock,
  Mail,
  Workflow,
} from "lucide-react";
import { TopNav } from "@/components/ide/TopNav";

export const Route = createFileRoute("/download")({ component: DownloadPage });

const RELEASES_URL = "https://github.com/sivapinnasi/qzrq/releases";

function DownloadPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-12 px-4 py-10">
        {/* Hero */}
        <section className="space-y-5 border-b border-line pb-10">
          <p className="font-mono text-xs tracking-widest text-accent uppercase">
            Desktop &amp; Web Quantum IDE
          </p>
          <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Qzrq: Quantum Circuit Builder
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-secondary-fg">
            Design quantum circuits visually with drag-and-drop gates, edit OpenQASM 2.0 in real
            time, and run directly on quantum hardware using your own API keys. Lightweight
            native desktop app powered by Tauri (~8 MB).
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="ide-primary-btn"
            >
              <Download className="h-4 w-4" />
              <span>Download for Windows (.exe)</span>
            </a>
            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="ide-btn h-9 px-3.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span>macOS (.dmg)</span>
            </a>
            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="ide-btn h-9 px-3.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Linux (.AppImage)</span>
            </a>
            <Link to="/" className="ide-btn h-9 px-3.5 border-accent/40 text-accent">
              <span>Open Web IDE</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold tracking-wider text-secondary-fg uppercase">
            Why Qzrq
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="ide-panel space-y-2 p-4">
              <Workflow className="h-5 w-5 text-accent" />
              <h3 className="text-sm font-semibold text-fg">Visual Composer</h3>
              <p className="text-xs leading-relaxed text-secondary-fg">
                Drag and drop single-qubit, rotation, phase, and multi-qubit gates onto wires.
              </p>
            </div>
            <div className="ide-panel space-y-2 p-4">
              <Code2 className="h-5 w-5 text-info" />
              <h3 className="text-sm font-semibold text-fg">OpenQASM 2.0</h3>
              <p className="text-xs leading-relaxed text-secondary-fg">
                Live two-way sync between the visual circuit canvas and OpenQASM 2.0 code.
              </p>
            </div>
            <div className="ide-panel space-y-2 p-4">
              <Cpu className="h-5 w-5 text-success" />
              <h3 className="text-sm font-semibold text-fg">All Providers</h3>
              <p className="text-xs leading-relaxed text-secondary-fg">
                Connect Ojanvu, IBM Quantum, IonQ, Rigetti QCS, or any custom REST endpoint.
              </p>
            </div>
            <div className="ide-panel space-y-2 p-4">
              <Lock className="h-5 w-5 text-accent" />
              <h3 className="text-sm font-semibold text-fg">Local &amp; Private</h3>
              <p className="text-xs leading-relaxed text-secondary-fg">
                Runs locally on your system with no backend server. API keys stay on your device.
              </p>
            </div>
          </div>
        </section>

        {/* Developer & Support */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="ide-panel space-y-3 p-5">
            <h2 className="text-sm font-semibold text-fg">Developer &amp; Credits</h2>
            <p className="text-xs text-secondary-fg">
              Developed by <strong className="text-fg">Pinnasi Siva Kumar</strong>
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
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
            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded border border-line bg-bg/60 px-3 py-2">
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
              <div className="flex items-center justify-between rounded border border-line bg-bg/60 px-3 py-2">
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
        </section>
      </main>
    </div>
  );
}
