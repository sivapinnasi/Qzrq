import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { TopNav } from "@/components/ide/TopNav";
import { useCircuitStore } from "@/lib/circuit-store";
import { parseQasm } from "@/lib/qasm";

export const Route = createFileRoute("/learn")({ component: LearnPage });

const EXAMPLES = [
  {
    title: "Bell State (Entanglement)",
    description: "Creates a maximally entangled 2-qubit state (|00⟩ + |11⟩) / √2.",
    qasm: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[2];\ncreg c[2];\nh q[0];\ncx q[0], q[1];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\n`,
  },
  {
    title: "GHZ-3 State",
    description: "Three-qubit Greenberger–Horne–Zeilinger entangled state.",
    qasm: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[3];\ncreg c[3];\nh q[0];\ncx q[0], q[1];\ncx q[1], q[2];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\nmeasure q[2] -> c[2];\n`,
  },
];

function LearnPage() {
  const navigate = useNavigate();
  const loadModel = useCircuitStore((s) => s.loadModel);

  const openInBench = (qasm: string) => {
    loadModel(parseQasm(qasm).model);
    void navigate({ to: "/" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-8">
        <header className="space-y-2 border-b border-line pb-6">
          <p className="font-mono text-xs tracking-widest text-accent uppercase">
            Quantum Computing Guide
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Learn Quantum Circuits</h1>
          <p className="text-sm text-secondary-fg">
            A concise introduction to qubits, quantum gates, entanglement, and OpenQASM 2.0.
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="ide-panel space-y-2 p-4">
            <h2 className="text-sm font-semibold text-fg">1. Qubits & Superposition</h2>
            <p className="text-xs leading-relaxed text-secondary-fg">
              Unlike a classical bit (0 or 1), a qubit can exist in a linear combination
              α|0⟩ + β|1⟩. Applying the <strong className="text-info">Hadamard (H)</strong> gate
              to |0⟩ puts the qubit into an equal superposition where measuring gives 0 or 1 with
              50% probability each.
            </p>
          </div>

          <div className="ide-panel space-y-2 p-4">
            <h2 className="text-sm font-semibold text-fg">2. Pauli & Phase Gates</h2>
            <p className="text-xs leading-relaxed text-secondary-fg">
              <strong className="text-fg">X</strong> flips |0⟩ ↔ |1⟩ (quantum NOT).{" "}
              <strong className="text-fg">Z</strong> flips the phase of |1⟩.{" "}
              <strong className="text-fg">RX, RY, RZ</strong> rotate the qubit state around the
              Bloch sphere axes by any angle θ.
            </p>
          </div>

          <div className="ide-panel space-y-2 p-4">
            <h2 className="text-sm font-semibold text-fg">3. Entanglement (CX / CNOT)</h2>
            <p className="text-xs leading-relaxed text-secondary-fg">
              The <strong className="text-fg">CNOT (CX)</strong> gate flips the target qubit if
              the control qubit is |1⟩. Combining <code className="font-mono">H</code> on q0
              followed by <code className="font-mono">CX q0, q1</code> creates a Bell pair, where measuring
              one qubit immediately determines the other.
            </p>
          </div>

          <div className="ide-panel space-y-2 p-4">
            <h2 className="text-sm font-semibold text-fg">4. Measurement & Shots</h2>
            <p className="text-xs leading-relaxed text-secondary-fg">
              Measuring a qubit collapses its superposition into a classical bit (0 or 1).
              Running a circuit for multiple <em>shots</em> (e.g., 1000) builds a probability
              distribution over bitstrings.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold tracking-wider text-secondary-fg uppercase">
            Try Example Circuits
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {EXAMPLES.map((ex) => (
              <div key={ex.title} className="ide-panel flex flex-col justify-between gap-3 p-4">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-fg">{ex.title}</h3>
                  <p className="text-xs text-secondary-fg">{ex.description}</p>
                  <pre className="mt-2 overflow-x-auto rounded border border-line bg-bg p-2.5 font-mono text-[11px] text-secondary-fg">
                    {ex.qasm.trim()}
                  </pre>
                </div>
                <button
                  type="button"
                  onClick={() => openInBench(ex.qasm)}
                  className="ide-btn self-start border-accent/40 bg-accent/15 text-accent"
                >
                  <span>Open in Bench</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
