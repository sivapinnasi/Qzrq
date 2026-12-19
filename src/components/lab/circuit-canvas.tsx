import { Minus, Plus, Redo2, Trash2, Undo2 } from "lucide-react";
import { formatAngle, GATE_BY_ID } from "@/lib/gates";
import type { CircuitOp } from "@/lib/qasm";
import { useCircuitStore } from "@/lib/circuit-store";

const CELL = 56;

export function CircuitCanvas() {
  const model = useCircuitStore((s) => s.model);
  const pending = useCircuitStore((s) => s.pending);
  const notice = useCircuitStore((s) => s.notice);
  const selectedOpId = useCircuitStore((s) => s.selectedOpId);
  const clickCell = useCircuitStore((s) => s.clickCell);
  const deleteSelected = useCircuitStore((s) => s.deleteSelected);
  const updateParam = useCircuitStore((s) => s.updateParam);
  const setQubits = useCircuitStore((s) => s.setQubits);
  const addColumn = useCircuitStore((s) => s.addColumn);
  const compact = useCircuitStore((s) => s.compact);
  const measureAll = useCircuitStore((s) => s.measureAll);
  const undo = useCircuitStore((s) => s.undo);
  const redo = useCircuitStore((s) => s.redo);
  const past = useCircuitStore((s) => s.past.length);
  const future = useCircuitStore((s) => s.future.length);
  const selected = model.ops.find((op) => op.id === selectedOpId) ?? null;
  const selectedGate = selected ? GATE_BY_ID[selected.gate] : null;

  return (
    <section className="lab-panel flex min-w-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        <p className="font-mono text-xs tracking-widest text-muted uppercase">Composer</p>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-xs text-muted">Qubits</span>
          <button type="button" className="icon-btn" onClick={() => setQubits(model.nQubits - 1)} aria-label="Remove qubit">
            <Minus className="size-4" />
          </button>
          <span className="w-6 text-center font-mono text-sm">{model.nQubits}</span>
          <button type="button" className="icon-btn" onClick={() => setQubits(model.nQubits + 1)} aria-label="Add qubit">
            <Plus className="size-4" />
          </button>
          <button type="button" className="text-btn" onClick={addColumn}>
            Moment
          </button>
          <button type="button" className="text-btn" onClick={compact}>
            Compact
          </button>
          <button type="button" className="text-btn" onClick={measureAll}>
            Measure all
          </button>
          <button type="button" className="icon-btn" onClick={undo} disabled={past === 0} aria-label="Undo">
            <Undo2 className="size-4" />
          </button>
          <button type="button" className="icon-btn" onClick={redo} disabled={future === 0} aria-label="Redo">
            <Redo2 className="size-4" />
          </button>
        </div>
      </div>

      {notice ? (
        <p className="border-b border-line bg-raised px-3 py-2 text-sm text-accent">{notice}</p>
      ) : null}

      <div className="lab-scroll overflow-x-auto p-3">
        <div className="min-w-max">
          <div className="mb-1 flex pl-12">
            {Array.from({ length: model.nColumns }, (_, column) => (
              <div key={column} className="w-14 text-center font-mono text-xs text-muted">
                {column}
              </div>
            ))}
          </div>
          <div className="relative">
            {Array.from({ length: model.nQubits }, (_, qubit) => (
              <div key={qubit} className="flex h-14 items-center">
                <div className="w-12 shrink-0 font-mono text-xs text-muted">q{qubit}</div>
                <div className="relative flex">
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-line" />
                  {Array.from({ length: model.nColumns }, (_, column) => {
                    const op = model.ops.find((item) => item.column === column && item.qubits.includes(qubit));
                    const armed = pending?.qubit === qubit && pending.column === column;
                    return (
                      <button
                        key={column}
                        type="button"
                        aria-label={op ? `${op.gate} on q${qubit}` : `Empty q${qubit} moment ${column}`}
                        onClick={() => clickCell(qubit, column)}
                        className={
                          "relative z-10 flex h-14 w-14 items-center justify-center " +
                          (armed ? "bg-accent/15" : "")
                        }
                      >
                        {op ? <GateGlyph op={op} qubit={qubit} selected={op.id === selectedOpId} /> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <Connectors ops={model.ops} />
          </div>
        </div>
      </div>

      {selected && selectedGate ? (
        <div className="flex flex-wrap items-end gap-3 border-t border-line px-3 py-3">
          <div>
            <p className="font-mono text-xs text-muted">Selected</p>
            <p className="text-sm font-medium">
              {selectedGate.blurb} · q{selected.qubits.join(", q")}
            </p>
          </div>
          {selectedGate.params.map((name, index) => (
            <label key={name} className="flex min-w-40 flex-1 flex-col gap-1 text-xs text-muted">
              <span className="font-mono">
                {name} {formatAngle(selected.params[index] ?? 0)}
              </span>
              <input
                type="range"
                min={-6.2832}
                max={6.2832}
                step={0.01}
                value={selected.params[index] ?? 0}
                onChange={(event) => updateParam(selected.id, index, Number(event.target.value))}
                className="accent-accent"
              />
            </label>
          ))}
          <button type="button" className="text-btn" onClick={deleteSelected}>
            <Trash2 className="size-4" />
            Remove
          </button>
        </div>
      ) : (
        <p className="border-t border-line px-3 py-2 text-xs text-muted">
          Pick a gate, then click a wire. Two-qubit gates: click control, then target. Click a placed gate to edit it.
        </p>
      )}
    </section>
  );
}

function GateGlyph({ op, qubit, selected }: { op: CircuitOp; qubit: number; selected: boolean }) {
  const gate = GATE_BY_ID[op.gate];
  if (!gate) return null;
  const ring = selected ? "ring-2 ring-accent" : "";
  if (gate.arity === 2) {
    const control = op.qubits[0] === qubit;
    if (gate.id === "swap") {
      return <span className={`grid size-7 place-items-center rounded-full border border-accent text-accent ${ring}`}>×</span>;
    }
    if (gate.id === "cx" && !control) {
      return (
        <span className={`grid size-7 place-items-center rounded-full border-2 border-accent text-sm text-accent ${ring}`}>
          +
        </span>
      );
    }
    if (gate.id === "cx" || gate.id === "cz" || control) {
      return <span className={`size-3 rounded-full bg-accent ${ring}`} />;
    }
    return (
      <span className={`grid h-8 min-w-8 place-items-center rounded-md border border-accent bg-raised px-1 font-mono text-xs text-accent ${ring}`}>
        {gate.label}
      </span>
    );
  }
  if (gate.id === "measure") {
    return (
      <span className={`grid h-8 w-8 place-items-center rounded-md bg-fg font-mono text-xs text-bg ${ring}`}>M</span>
    );
  }
  const param = gate.params.length ? formatAngle(op.params[0] ?? 0) : "";
  return (
    <span
      className={`flex h-9 min-w-9 flex-col items-center justify-center rounded-md border border-line bg-raised px-1 font-mono text-xs leading-none text-fg ${ring}`}
    >
      {gate.label}
      {param ? <span className="text-xs text-muted">{param}</span> : null}
    </span>
  );
}

function Connectors({ ops }: { ops: CircuitOp[] }) {
  return (
    <>
      {ops
        .filter((op) => (GATE_BY_ID[op.gate]?.arity ?? 1) === 2)
        .map((op) => {
          const topQ = Math.min(...op.qubits);
          const botQ = Math.max(...op.qubits);
          const top = topQ * CELL + CELL / 2;
          const height = (botQ - topQ) * CELL;
          const left = 48 + op.column * 56 + 28;
          return (
            <span
              key={op.id}
              className="pointer-events-none absolute z-0 w-px bg-accent"
              style={{ top, height, left }}
            />
          );
        })}
    </>
  );
}
