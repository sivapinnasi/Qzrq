import { useEffect, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Code2,
  Cpu,
  Download,
  Github,
  Heart,
  Loader2,
  Lock,
  Mail,
  Workflow,
} from "lucide-react";
import { TopNav } from "@/components/ide/TopNav";

export const Route = createFileRoute("/")({ component: HomePage });

const RELEASES_URL = "https://github.com/sivapinnasi/qzrq/releases";

function HomePage() {
  const navigate = useNavigate();
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "__TAURI_INTERNALS__" in window) {
      void navigate({ to: "/bench", replace: true });
    }
  }, [navigate]);

  const handleDownload = (platform: string) => {
    setDownloading(platform);
    window.setTimeout(() => {
      window.open(RELEASES_URL, "_blank", "noopener,noreferrer");
      setDownloading(null);
    }, 650);
  };

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-14 px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero Section */}
        <section className="space-y-6 border-b border-line pb-12">
          <p className="font-mono text-xs tracking-widest text-accent uppercase">
            Desktop &amp; Web Quantum IDE
          </p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
            Qzrq: Quantum Circuit Builder
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-secondary-fg sm:text-base">
            Design quantum circuits visually with drag-and-drop gates, write OpenQASM 2.0 in real
            time, and execute directly on quantum hardware using your own API keys.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a href="#download" className="ide-primary-btn h-10 px-5 text-sm">
              <Download className="h-4 w-4" />
              <span>Download App</span>
            </a>
            <Link
              to="/bench"
              className="ide-btn h-10 border-accent/40 px-5 text-sm text-accent"
            >
              <span>Try Demo</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Why Us */}
        <section className="space-y-5">
          <div className="space-y-1">
            <p className="font-mono text-xs tracking-widest text-accent uppercase">Why Qzrq</p>
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Built for fast quantum circuit design
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="ide-panel space-y-2 p-5">
              <Workflow className="h-5 w-5 text-accent" />
              <h3 className="text-sm font-semibold text-fg">Visual Composer</h3>
              <p className="text-xs leading-relaxed text-secondary-fg">
                Drag and drop single-qubit, rotation, phase, and multi-qubit gates onto wires.
              </p>
            </div>
            <div className="ide-panel space-y-2 p-5">
              <Code2 className="h-5 w-5 text-info" />
              <h3 className="text-sm font-semibold text-fg">OpenQASM 2.0</h3>
              <p className="text-xs leading-relaxed text-secondary-fg">
                Live two-way sync between the visual circuit canvas and OpenQASM 2.0 code.
              </p>
            </div>
            <div className="ide-panel space-y-2 p-5">
              <Cpu className="h-5 w-5 text-success" />
              <h3 className="text-sm font-semibold text-fg">All Providers</h3>
              <p className="text-xs leading-relaxed text-secondary-fg">
                Connect Ojanvu, IBM Quantum, IonQ, Rigetti QCS, or any custom REST endpoint.
              </p>
            </div>
            <div className="ide-panel space-y-2 p-5">
              <Lock className="h-5 w-5 text-accent" />
              <h3 className="text-sm font-semibold text-fg">Local &amp; Private</h3>
              <p className="text-xs leading-relaxed text-secondary-fg">
                Runs locally on your system with no backend server. API keys stay on your device.
              </p>
            </div>
          </div>
        </section>

        {/* Download Section */}
        <section id="download" className="ide-panel space-y-4 p-6">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-fg">Download Qzrq Desktop</h2>
            <p className="text-xs text-secondary-fg">
              Lightweight native desktop app powered by Tauri (~8 MB). No local server required.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleDownload("windows")}
              disabled={downloading !== null}
              className="ide-primary-btn"
            >
              {downloading === "windows" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>{downloading === "windows" ? "Preparing Windows..." : "Windows (.exe)"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownload("macos")}
              disabled={downloading !== null}
              className="ide-btn h-9 px-4"
            >
              {downloading === "macos" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>{downloading === "macos" ? "Preparing macOS..." : "macOS (.dmg)"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownload("linux")}
              disabled={downloading !== null}
              className="ide-btn h-9 px-4"
            >
              {downloading === "linux" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>{downloading === "linux" ? "Preparing Linux..." : "Linux (.AppImage)"}</span>
            </button>
          </div>
        </section>

        {/* About Us */}
        <section className="ide-panel space-y-3 p-6">
          <p className="font-mono text-xs tracking-widest text-accent uppercase">About Us</p>
          <h2 className="text-lg font-semibold text-fg">About Qzrq</h2>
          <p className="text-sm leading-relaxed text-secondary-fg">
            Qzrq is an independent quantum computing workbench designed to make circuit composition,
            OpenQASM editing, and multi-provider hardware execution accessible from a single,
            distraction-free workspace.
          </p>
        </section>

        {/* Who Developed & Support */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="ide-panel space-y-3 p-6">
            <p className="font-mono text-xs tracking-widest text-accent uppercase">
              Who Developed
            </p>
            <h2 className="text-lg font-semibold text-fg">Pinnasi Siva Kumar</h2>
            <p className="text-xs leading-relaxed text-secondary-fg">
              Built and maintained by Pinnasi Siva Kumar. Reach out via email or follow on GitHub.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a href="mailto:pinnasishivakumar2004@gmail.com" className="ide-btn">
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

          <div className="ide-panel space-y-3 p-6">
            <p className="font-mono text-xs tracking-widest text-accent uppercase">Support</p>
            <h2 className="text-lg font-semibold text-fg">Support the Developer</h2>
            <div className="space-y-2.5 pt-1">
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
