import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Download } from "lucide-react";
import { TopNav } from "@/components/ide/TopNav";

export const Route = createFileRoute("/how-to-use")({ component: HowToUsePage });

function HowToUsePage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-10 px-4 py-8">
        <header className="space-y-2 border-b border-line pb-6">
          <p className="font-mono text-xs tracking-widest text-accent uppercase">
            User Guide
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">How to Download &amp; Use Qzrq</h1>
          <p className="text-sm text-secondary-fg">
            Step-by-step instructions to install Qzrq on your computer and build your first quantum circuit.
          </p>
        </header>

        {/* Step 1: Download */}
        <section className="space-y-4">
          <h2 className="text-base font-semibold text-fg">Part 1: Download &amp; Install</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="ide-panel space-y-1.5 p-4">
              <span className="font-mono text-xs text-accent">Step 1</span>
              <h3 className="text-sm font-semibold text-fg">Download Installer</h3>
              <p className="text-xs text-secondary-fg">
                Go to the Home page and download the installer for Windows (.exe), macOS (.dmg), or Linux (.AppImage).
              </p>
            </div>
            <div className="ide-panel space-y-1.5 p-4">
              <span className="font-mono text-xs text-accent">Step 2</span>
              <h3 className="text-sm font-semibold text-fg">Install Locally</h3>
              <p className="text-xs text-secondary-fg">
                Run the installer. Qzrq runs 100% locally on your machine with no background server required.
              </p>
            </div>
            <div className="ide-panel space-y-1.5 p-4">
              <span className="font-mono text-xs text-accent">Step 3</span>
              <h3 className="text-sm font-semibold text-fg">Launch Qzrq</h3>
              <p className="text-xs text-secondary-fg">
                Open Qzrq from your desktop or applications menu to start building quantum circuits.
              </p>
            </div>
          </div>
          <Link to="/" className="ide-btn inline-flex">
            <Download className="h-3.5 w-3.5 text-accent" />
            <span>Go to Download Page</span>
          </Link>
        </section>

        {/* Visual Bench Diagram */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-fg">Bench Workspace Overview</h2>
          <div className="ide-panel overflow-hidden p-4">
            <div className="grid gap-2 rounded border border-line bg-bg p-3 font-mono text-[11px] md:grid-cols-[10rem_1fr_12rem]">
              {/* Left */}
              <div className="rounded border border-line bg-surface p-2.5">
                <p className="mb-2 font-semibold text-accent">1. Gate Library</p>
                <div className="grid grid-cols-3 gap-1 text-center text-[10px]">
                  <span className="rounded bg-[#233C52] py-1 text-[#73C4FF]">H</span>
                  <span className="rounded bg-[#3B3155] py-1 text-[#C5A1FF]">X</span>
                  <span className="rounded bg-[#482B32] py-1 text-[#FF8C9D]">CX</span>
                  <span className="rounded bg-[#244437] py-1 text-[#73DCA6]">Z</span>
                  <span className="rounded bg-[#21433F] py-1 text-[#73D9CA]">S</span>
                  <span className="rounded bg-[#232927] py-1 text-[#D1D9D4]">M</span>
                </div>
                <p className="mt-2 font-sans text-[11px] text-secondary-fg">
                  Drag or click gates to place them.
                </p>
              </div>

              {/* Center */}
              <div className="flex flex-col gap-2">
                <div className="rounded border border-line bg-surface p-2.5">
                  <p className="mb-2 font-semibold text-accent">2. Circuit Canvas</p>
                  <div className="space-y-2 py-1">
                    <div className="flex items-center gap-2">
                      <span className="text-muted">q0</span>
                      <div className="h-px flex-1 bg-line" />
                      <span className="rounded bg-[#233C52] px-1.5 py-0.5 text-[#73C4FF]">H</span>
                      <div className="h-px flex-1 bg-line" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted">q1</span>
                      <div className="h-px flex-1 bg-line" />
                      <span className="rounded bg-[#482B32] px-1.5 py-0.5 text-[#FF8C9D]">⊕</span>
                      <div className="h-px flex-1 bg-line" />
                    </div>
                  </div>
                </div>
                <div className="rounded border border-line bg-surface p-2.5">
                  <p className="mb-1 font-semibold text-info">3. OpenQASM 2.0 Editor</p>
                  <p className="text-[10px] text-secondary-fg">
                    OPENQASM 2.0; qreg q[2]; h q[0]; cx q[0], q[1];
                  </p>
                </div>
              </div>

              {/* Right */}
              <div className="rounded border border-line bg-surface p-2.5">
                <p className="mb-2 font-semibold text-accent">4. Hardware Panel</p>
                <div className="space-y-1.5 font-sans text-[11px] text-secondary-fg">
                  <div className="rounded border border-line bg-bg px-2 py-1">Select Provider</div>
                  <div className="rounded border border-line bg-bg px-2 py-1">Paste API Key</div>
                  <div className="rounded bg-accent px-2 py-1 text-center font-semibold text-accent-fg">
                    Run on Hardware
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Step 2: How to Use */}
        <section className="space-y-4">
          <h2 className="text-base font-semibold text-fg">Part 2: Building &amp; Running Circuits</h2>
          <div className="space-y-3">
            <div className="ide-panel p-4">
              <h3 className="text-sm font-semibold text-fg">1. Place Gates on Qubit Wires</h3>
              <p className="mt-1 text-xs text-secondary-fg">
                Drag any gate from the left Gate Library onto a qubit wire (q0, q1, ...), or click a gate and click an empty cell.
              </p>
            </div>
            <div className="ide-panel p-4">
              <h3 className="text-sm font-semibold text-fg">2. Edit Parameters &amp; OpenQASM</h3>
              <p className="mt-1 text-xs text-secondary-fg">
                Click any placed gate to change its target qubit or rotation angle. The OpenQASM 2.0 code updates automatically below.
              </p>
            </div>
            <div className="ide-panel p-4">
              <h3 className="text-sm font-semibold text-fg">3. Configure Your API Key &amp; Run</h3>
              <p className="mt-1 text-xs text-secondary-fg">
                In the right Hardware Panel, choose your quantum provider (Ojanvu, IBM Quantum, IonQ, Rigetti, or Custom), paste your API key, set shots, and click Run.
              </p>
            </div>
          </div>

          <Link to="/bench" className="ide-primary-btn inline-flex">
            <span>Try the Bench Demo</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}
