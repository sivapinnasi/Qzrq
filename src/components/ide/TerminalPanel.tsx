import { useState } from "react";
import { Terminal } from "lucide-react";
import { useCircuitStore } from "@/lib/circuit-store";
import { simulateCircuit } from "@/lib/local-simulator";
import { emitQasm } from "@/lib/qasm";

export function TerminalPanel() {
  const model = useCircuitStore((s) => s.model);
  const shots = useCircuitStore((s) => s.shots);
  const setJobState = useCircuitStore((s) => s.setJobState);

  const [input, setInput] = useState("");
  const [logs, setLogs] = useState<string[]>([
    "Qzrq Quantum Terminal v1.0 — type 'help' for commands.",
  ]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const next = [...logs, `$ ${cmd}`];

    if (cmd === "help") {
      next.push(
        "Commands: sim | qasm | stats | clear",
      );
    } else if (cmd === "clear") {
      setLogs([]);
      setInput("");
      return;
    } else if (cmd === "stats") {
      const depth = model.ops.length ? Math.max(...model.ops.map((o) => o.column)) + 1 : 0;
      next.push(`Qubits: ${model.nQubits} | Gates: ${model.ops.length} | Depth: ${depth}`);
    } else if (cmd === "qasm") {
      next.push(emitQasm(model).trim());
    } else if (cmd === "sim") {
      const counts = simulateCircuit(model, shots);
      setJobState({
        jobPhase: "done",
        jobError: null,
        activeJob: {
          id: `term-sim-${Date.now()}`,
          name: "terminal-sim",
          status: "completed",
          shots,
          counts,
        },
      });
      const top = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([k, v]) => `|${k}⟩: ${v}`)
        .join(", ");
      next.push(`Simulated ${shots} shots -> ${top}`);
    } else {
      next.push(`Unknown command: ${cmd}. Type 'help'.`);
    }

    setLogs(next);
    setInput("");
  };

  return (
    <section className="flex flex-col border-t border-line bg-bg">
      <div className="flex items-center gap-2 border-b border-line bg-surface px-3 py-1">
        <Terminal className="h-3.5 w-3.5 text-accent" />
        <span className="text-[11px] font-semibold tracking-wider text-secondary-fg uppercase">
          Terminal
        </span>
      </div>
      <div className="lab-scroll h-24 overflow-y-auto p-2 font-mono text-[11px] leading-relaxed text-secondary-fg">
        {logs.map((line, i) => (
          <div key={i} className="whitespace-pre-wrap">
            {line}
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCommand(input);
        }}
        className="flex items-center border-t border-line px-2 py-1"
      >
        <span className="mr-1.5 font-mono text-xs text-accent">$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="sim, qasm, stats, clear..."
          className="w-full bg-transparent font-mono text-xs text-fg focus:outline-none"
        />
      </form>
    </section>
  );
}
