import { useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, Lock, Play, Upload, X } from "lucide-react";
import { TopNav } from "@/components/ide/TopNav";
import { Footer } from "@/components/ide/Footer";
import {
  QUANTUM_PROVIDERS,
  extractCounts,
  pollProviderJob,
  submitToProvider,
  type ProviderId,
} from "@/lib/quantum-providers";

export const Route = createFileRoute("/")({ component: QasmEditorHome });

const DEFAULT_QASM = `OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
creg c[2];
h q[0];
cx q[0], q[1];
measure q[0] -> c[0];
measure q[1] -> c[1];
`;

type RunResult = {
  providerId: ProviderId;
  providerName: string;
  jobId: string;
  status: string;
  counts: Record<string, number> | null;
  error: string | null;
};

function QasmEditorHome() {
  const navigate = useNavigate();
  const [qasm, setQasm] = useState(DEFAULT_QASM);
  const [modalOpen, setModalOpen] = useState(false);
  const isSignedIn =
    typeof window !== "undefined" && Boolean(localStorage.getItem("qzrq-user"));
  const [expName, setExpName] = useState("bell-experiment");
  const [shots, setShots] = useState(1000);
  const [selectedProviders, setSelectedProviders] = useState<ProviderId[]>(["ojanvu"]);
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem("qzrq-keys");
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<RunResult[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const toggleProvider = (id: ProviderId) => {
    setSelectedProviders((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  };

  const updateKey = (id: ProviderId, val: string) => {
    const next = { ...apiKeys, [id]: val };
    setApiKeys(next);
    try {
      localStorage.setItem("qzrq-keys", JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQasm(await file.text());
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProviders.length === 0) return;
    setRunning(true);
    setModalOpen(false);

    const runOne = async (pid: ProviderId): Promise<RunResult> => {
      const provider = QUANTUM_PROVIDERS.find((p) => p.id === pid)!;
      const key = (apiKeys[pid] ?? "").trim();
      if (!key) {
        return {
          providerId: pid,
          providerName: provider.name,
          jobId: "-",
          status: "ERROR",
          counts: null,
          error: "API key is missing.",
        };
      }
      try {
        const created = await submitToProvider({
          providerId: pid,
          apiKey: key,
          name: expName.trim() || "qzrq-exp",
          circuit: qasm,
          shots,
          deviceId: null,
        });
        const jobId = created.job_id ?? created.id ?? "";
        if (!jobId) {
          return {
            providerId: pid,
            providerName: provider.name,
            jobId: "-",
            status: created.status ?? "DONE",
            counts: extractCounts(created),
            error: null,
          };
        }
        // Poll up to 60s
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => setTimeout(r, 2000));
          const updated = await pollProviderJob({ providerId: pid, apiKey: key, jobId });
          const st = (updated.status ?? "").toLowerCase();
          if (st === "completed" || st === "done" || st === "succeeded") {
            return {
              providerId: pid,
              providerName: provider.name,
              jobId,
              status: "COMPLETED",
              counts: extractCounts(updated),
              error: null,
            };
          }
          if (st === "failed" || st === "error" || st === "cancelled") {
            return {
              providerId: pid,
              providerName: provider.name,
              jobId,
              status: "FAILED",
              counts: null,
              error: updated.error ?? "Execution failed.",
            };
          }
        }
        return {
          providerId: pid,
          providerName: provider.name,
          jobId,
          status: "TIMEOUT",
          counts: null,
          error: "Polling timed out.",
        };
      } catch (err) {
        return {
          providerId: pid,
          providerName: provider.name,
          jobId: "-",
          status: "ERROR",
          counts: null,
          error: err instanceof Error ? err.message : "Submission failed.",
        };
      }
    };

    const all = await Promise.all(selectedProviders.map(runOne));
    setResults(all);
    setRunning(false);
  };

  // All unique bitstrings for comparison table
  const allBitstrings = Array.from(
    new Set(results.flatMap((r) => (r.counts ? Object.keys(r.counts) : []))),
  ).sort();

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-6">
        {/* Editor Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-fg">OpenQASM Editor</h1>
            <p className="text-xs text-secondary-fg">
              Write or import `.qasm` code, then run on one or multiple quantum computers.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".qasm,.txt"
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="ide-btn h-9 px-3.5"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import .qasm</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isSignedIn) {
                  void navigate({ to: "/login" });
                  return;
                }
                setModalOpen(true);
              }}
              disabled={running}
              className="ide-primary-btn"
            >
              {running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Running...</span>
                </>
              ) : !isSignedIn ? (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Sign in to Run</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Run</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Text Editor */}
        <textarea
          value={qasm}
          onChange={(e) => setQasm(e.target.value)}
          spellCheck={false}
          aria-label="OpenQASM code editor"
          className="lab-scroll h-72 w-full rounded border border-line bg-surface p-4 font-mono text-xs leading-6 text-fg focus:border-accent focus:outline-none"
        />

        {/* Results */}
        {results.length === 1 && (
          <section className="ide-panel space-y-3 p-4">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <h2 className="text-sm font-semibold text-fg">
                Result: {results[0]!.providerName}
              </h2>
              <span className="font-mono text-xs text-accent">
                {results[0]!.status} · {results[0]!.jobId}
              </span>
            </div>
            {results[0]!.error && <p className="text-xs text-danger">{results[0]!.error}</p>}
            {results[0]!.counts && (
              <div className="space-y-1.5">
                {Object.entries(results[0]!.counts)
                  .sort((a, b) => b[1] - a[1])
                  .map(([bits, count]) => (
                    <div key={bits} className="flex justify-between font-mono text-xs">
                      <span>|{bits}⟩</span>
                      <span className="text-secondary-fg">{count}</span>
                    </div>
                  ))}
              </div>
            )}
          </section>
        )}

        {results.length > 1 && (
          <section className="ide-panel overflow-x-auto p-4">
            <h2 className="mb-3 text-sm font-semibold text-fg">
              Multi-Computer Comparison ({expName})
            </h2>
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-line text-secondary-fg">
                <tr>
                  <th className="py-2 pr-4">Outcome</th>
                  {results.map((r) => (
                    <th key={r.providerId} className="py-2 pr-4">
                      {r.providerName} ({r.status})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {allBitstrings.map((bits) => (
                  <tr key={bits}>
                    <td className="py-1.5 pr-4 text-accent">|{bits}⟩</td>
                    {results.map((r) => (
                      <td key={r.providerId} className="py-1.5 pr-4 text-fg">
                        {r.counts?.[bits] ?? 0}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>

      {/* Run Configuration Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleSubmit}
            className="ide-panel w-full max-w-lg space-y-4 p-5"
          >
            <div className="flex items-center justify-between border-b border-line pb-2">
              <h2 className="text-sm font-semibold text-fg">Run Experiment</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="ide-icon-btn">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs text-secondary-fg">
                <span>Experiment Name</span>
                <input
                  type="text"
                  value={expName}
                  onChange={(e) => setExpName(e.target.value)}
                  className="ide-input font-mono"
                  required
                />
              </label>
              <label className="space-y-1 text-xs text-secondary-fg">
                <span>Shots</span>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={shots}
                  onChange={(e) => setShots(Math.max(1, Number(e.target.value) || 1000))}
                  className="ide-input font-mono"
                  required
                />
              </label>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-secondary-fg">
                Select Quantum Computers (one or many)
              </p>
              <div className="space-y-2">
                {QUANTUM_PROVIDERS.map((p) => {
                  const checked = selectedProviders.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className="space-y-1.5 rounded border border-line bg-bg/60 p-2.5"
                    >
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-fg">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProvider(p.id)}
                          className="accent-accent"
                        />
                        <span>{p.name}</span>
                      </label>
                      {checked && (
                        <input
                          type="password"
                          value={apiKeys[p.id] ?? ""}
                          onChange={(e) => updateKey(p.id, e.target.value)}
                          placeholder={p.keyPlaceholder}
                          className="ide-input font-mono"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="ide-btn">
                Cancel
              </button>
              <button
                type="submit"
                disabled={selectedProviders.length === 0}
                className="ide-primary-btn"
              >
                <Play className="h-4 w-4" />
                <span>Submit Job</span>
              </button>
            </div>
          </form>
        </div>
      )}
      <Footer />
    </div>
  );
}
