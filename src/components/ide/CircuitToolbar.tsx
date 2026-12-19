import { Activity, Minus, Plus, Trash2 } from "lucide-react";
import { useCircuitStore } from "@/lib/circuit-store";

export function CircuitToolbar() {
  const model = useCircuitStore((s) => s.model);
  const setQubits = useCircuitStore((s) => s.setQubits);
  const measureAll = useCircuitStore((s) => s.measureAll);
  const clearCircuit = useCircuitStore((s) => s.clearCircuit);

  const depth = model.ops.length
    ? Math.max(...model.ops.map((op) => op.column)) + 1
    : 0;

  return (
    <div className="flex items-center justify-between border-b border-line bg-surface px-3 py-1.5">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 rounded border border-line bg-bg px-1.5 py-0.5">
          <span className="text-[11px] text-secondary-fg">Qubits</span>
          <button
            type="button"
            onClick={() => setQubits(model.nQubits - 1)}
            disabled={model.nQubits <= 1}
            className="flex h-5 w-5 items-center justify-center rounded text-secondary-fg hover:text-fg disabled:opacity-40"
            aria-label="Remove Qubit"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="min-w-[1.25rem] text-center font-mono text-xs font-semibold text-fg">
            {model.nQubits}
          </span>
          <button
            type="button"
            onClick={() => setQubits(model.nQubits + 1)}
            disabled={model.nQubits >= 16}
            className="flex h-5 w-5 items-center justify-center rounded text-secondary-fg hover:text-fg disabled:opacity-40"
            aria-label="Add Qubit"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        <span className="whitespace-nowrap font-mono text-[11px] text-muted">
          {model.ops.length} gates · depth {depth}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button type="button" onClick={measureAll} className="ide-btn whitespace-nowrap">
          <Activity className="h-3.5 w-3.5" />
          <span>Measure All</span>
        </button>
        <button
          type="button"
          onClick={clearCircuit}
          disabled={model.ops.length === 0}
          className="ide-btn text-danger"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      </div>
    </div>
  );
}
