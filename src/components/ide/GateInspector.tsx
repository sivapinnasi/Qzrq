import { Trash2, X } from "lucide-react";
import { useCircuitStore } from "@/lib/circuit-store";
import { GATE_BY_ID, formatAngle } from "@/lib/gates";

export function GateInspector() {
  const model = useCircuitStore((s) => s.model);
  const selectedOpId = useCircuitStore((s) => s.selectedOpId);
  const selectOp = useCircuitStore((s) => s.selectOp);
  const updateParam = useCircuitStore((s) => s.updateParam);
  const updateOpQubits = useCircuitStore((s) => s.updateOpQubits);
  const deleteSelected = useCircuitStore((s) => s.deleteSelected);

  const op = model.ops.find((o) => o.id === selectedOpId);
  if (!op) return null;
  const gate = GATE_BY_ID[op.gate];
  if (!gate) return null;

  const qubitOptions = Array.from({ length: model.nQubits }, (_, i) => i);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface px-3 py-2">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-xs font-semibold text-accent">{gate.name}</span>

        {gate.arity === 1 ? (
          <label className="flex items-center gap-1.5 text-xs text-secondary-fg">
            <span>Qubit:</span>
            <select
              value={op.qubits[0]}
              onChange={(e) => updateOpQubits(op.id, [Number(e.target.value)])}
              className="h-7 rounded border border-line bg-bg px-2 font-mono text-xs text-fg"
            >
              {qubitOptions.map((q) => (
                <option key={q} value={q}>
                  q{q}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <>
            <label className="flex items-center gap-1.5 text-xs text-secondary-fg">
              <span>From:</span>
              <select
                value={op.qubits[0]}
                onChange={(e) => updateOpQubits(op.id, [Number(e.target.value), op.qubits[1]!])}
                className="h-7 rounded border border-line bg-bg px-2 font-mono text-xs text-fg"
              >
                {qubitOptions.map((q) => (
                  <option key={q} value={q} disabled={q === op.qubits[1]}>
                    q{q}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5 text-xs text-secondary-fg">
              <span>To:</span>
              <select
                value={op.qubits[1]}
                onChange={(e) => updateOpQubits(op.id, [op.qubits[0]!, Number(e.target.value)])}
                className="h-7 rounded border border-line bg-bg px-2 font-mono text-xs text-fg"
              >
                {qubitOptions.map((q) => (
                  <option key={q} value={q} disabled={q === op.qubits[0]}>
                    q{q}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}

        {gate.params.map((paramName, idx) => {
          const val = op.params[idx] ?? 0;
          return (
            <label key={paramName} className="flex items-center gap-1.5 text-xs text-secondary-fg">
              <span className="font-mono">{paramName}:</span>
              <input
                type="number"
                step="0.1"
                value={Number.isFinite(val) ? Number(val.toFixed(3)) : 0}
                onChange={(e) => {
                  const parsed = parseFloat(e.target.value);
                  if (Number.isFinite(parsed)) updateParam(op.id, idx, parsed);
                }}
                className="h-7 w-20 rounded border border-line bg-bg px-2 font-mono text-xs text-fg"
              />
              <span className="font-mono text-[11px] text-muted">({formatAngle(val)})</span>
            </label>
          );
        })}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={deleteSelected}
          className="ide-icon-btn text-danger"
          title="Delete (Del)"
          aria-label="Delete"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => selectOp(null)}
          className="ide-icon-btn"
          title="Close"
          aria-label="Close"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
