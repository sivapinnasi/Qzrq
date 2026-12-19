import { useState } from "react";
import { Gauge } from "lucide-react";
import { useCircuitStore } from "@/lib/circuit-store";
import { GATE_BY_ID, formatAngle } from "@/lib/gates";
import type { CircuitOp } from "@/lib/qasm";

function CircuitGateNode({
  op,
  qubit,
  selected,
  onSelect,
  onDragStartOp,
}: {
  op: CircuitOp;
  qubit: number;
  selected: boolean;
  onSelect: () => void;
  onDragStartOp: (e: React.DragEvent) => void;
}) {
  const gate = GATE_BY_ID[op.gate];
  if (!gate) return null;

  const isControl = op.qubits.length === 2 && op.qubits[0] === qubit;
  const isTarget = op.qubits.length === 2 && op.qubits[1] === qubit;

  const outlineClass = selected ? "ring-2 ring-accent ring-offset-1 ring-offset-bg" : "";

  // Control dot for CX, CZ, CP, CU1, CRZ
  if (isControl && op.gate !== "swap" && op.gate !== "rzz") {
    return (
      <div
        draggable
        onDragStart={onDragStartOp}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        role="button"
        tabIndex={0}
        title={`${gate.name} Control (q${qubit})`}
        className={`relative z-20 flex h-5 w-5 cursor-grab items-center justify-center rounded-full border active:cursor-grabbing ${outlineClass}`}
        style={{
          backgroundColor: gate.color.text,
          borderColor: gate.color.border,
        }}
      />
    );
  }

  // Target for CX (⊕)
  if (isTarget && op.gate === "cx") {
    return (
      <div
        draggable
        onDragStart={onDragStartOp}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        role="button"
        tabIndex={0}
        title={`CNOT Target (q${qubit})`}
        className={`relative z-20 flex h-8 w-8 cursor-grab items-center justify-center rounded-full border-2 font-mono text-base font-bold active:cursor-grabbing ${outlineClass}`}
        style={{
          backgroundColor: gate.color.bg,
          color: gate.color.text,
          borderColor: gate.color.text,
        }}
      >
        ⊕
      </div>
    );
  }

  // SWAP nodes (×)
  if (op.gate === "swap") {
    return (
      <div
        draggable
        onDragStart={onDragStartOp}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        role="button"
        tabIndex={0}
        title={`SWAP (q${op.qubits[0]} ↔ q${op.qubits[1]})`}
        className={`relative z-20 flex h-7 w-7 cursor-grab items-center justify-center rounded border font-mono text-sm font-bold active:cursor-grabbing ${outlineClass}`}
        style={{
          backgroundColor: gate.color.bg,
          color: gate.color.text,
          borderColor: gate.color.border,
        }}
      >
        ×
      </div>
    );
  }

  // Measurement gate
  if (op.gate === "measure") {
    return (
      <div
        draggable
        onDragStart={onDragStartOp}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        role="button"
        tabIndex={0}
        title={`Measure q${qubit} → c${qubit}`}
        className={`relative z-20 flex h-9 w-10 cursor-grab flex-col items-center justify-center rounded border active:cursor-grabbing ${outlineClass}`}
        style={{
          backgroundColor: gate.color.bg,
          color: gate.color.text,
          borderColor: gate.color.border,
        }}
      >
        <Gauge className="h-4 w-4" />
        <span className="font-mono text-[9px] leading-none">c{qubit}</span>
      </div>
    );
  }

  // Standard single-qubit or parametric target box
  const paramText = op.params.length > 0 ? formatAngle(op.params[0]!) : null;
  return (
    <div
      draggable
      onDragStart={onDragStartOp}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      role="button"
      tabIndex={0}
      title={`${gate.name}${paramText ? ` (${paramText})` : ""}`}
      className={`relative z-20 flex h-9 min-w-[2.5rem] cursor-grab flex-col items-center justify-center rounded border px-1.5 font-mono active:cursor-grabbing ${outlineClass}`}
      style={{
        backgroundColor: gate.color.bg,
        color: gate.color.text,
        borderColor: gate.color.border,
      }}
    >
      <span className="text-xs font-semibold leading-none">{gate.label}</span>
      {paramText && (
        <span className="mt-0.5 text-[9px] leading-none opacity-90">{paramText}</span>
      )}
    </div>
  );
}

export function CircuitCanvas() {
  const model = useCircuitStore((s) => s.model);
  const zoom = useCircuitStore((s) => s.zoom);
  const selectedOpId = useCircuitStore((s) => s.selectedOpId);
  const pending = useCircuitStore((s) => s.pending);
  const notice = useCircuitStore((s) => s.notice);
  const clickCell = useCircuitStore((s) => s.clickCell);
  const placeGate = useCircuitStore((s) => s.placeGate);
  const moveOp = useCircuitStore((s) => s.moveOp);
  const selectOp = useCircuitStore((s) => s.selectOp);
  const setNotice = useCircuitStore((s) => s.setNotice);

  const [dropTarget, setDropTarget] = useState<{ qubit: number; column: number } | null>(null);

  const colWidth = Math.round(64 * zoom);
  const rowHeight = Math.round(52 * zoom);
  const labelWidth = 56;

  const columns = Array.from({ length: model.nColumns }, (_, i) => i);
  const qubits = Array.from({ length: model.nQubits }, (_, i) => i);

  // Multi-qubit vertical connectors
  const multiOps = model.ops.filter((op) => op.qubits.length === 2);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-bg">
      {notice && (
        <div className="flex items-center justify-between border-b border-accent/30 bg-accent/10 px-3 py-1.5 text-xs text-accent">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="ml-2 font-mono text-[11px] underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div
        className="lab-scroll relative flex-1 overflow-auto p-4"
        onClick={() => selectOp(null)}
      >
        <div
          className="relative inline-block min-w-full select-none"
          style={{
            minWidth: labelWidth + model.nColumns * colWidth + 24,
          }}
        >
          {/* Column headers */}
          <div className="mb-1 flex" style={{ paddingLeft: labelWidth }}>
            {columns.map((col) => (
              <div
                key={col}
                style={{ width: colWidth }}
                className="text-center font-mono text-[10px] text-muted"
              >
                c{col + 1}
              </div>
            ))}
          </div>

          {/* Grid + Wires */}
          <div className="relative">
            {/* Vertical multi-qubit connectors */}
            {multiOps.map((op) => {
              const gate = GATE_BY_ID[op.gate];
              const qMin = Math.min(...op.qubits);
              const qMax = Math.max(...op.qubits);
              const top = qMin * rowHeight + rowHeight / 2;
              const height = (qMax - qMin) * rowHeight;
              const left = labelWidth + op.column * colWidth + colWidth / 2;
              return (
                <div
                  key={`conn-${op.id}`}
                  className="pointer-events-none absolute z-10 w-0.5 -translate-x-1/2"
                  style={{
                    top,
                    height,
                    left,
                    backgroundColor: gate?.color.text ?? "#73C4FF",
                    opacity: 0.75,
                  }}
                />
              );
            })}

            {qubits.map((q) => (
              <div
                key={q}
                className="relative flex items-center"
                style={{ height: rowHeight }}
              >
                {/* Qubit label */}
                <div
                  style={{ width: labelWidth }}
                  className="flex shrink-0 items-center justify-end pr-3 font-mono text-xs font-medium text-secondary-fg"
                >
                  q{q}
                </div>

                {/* Horizontal wire */}
                <div
                  className="pointer-events-none absolute right-0 h-px bg-line"
                  style={{ left: labelWidth }}
                />

                {/* Cells */}
                {columns.map((col) => {
                  const op = model.ops.find(
                    (o) => o.column === col && o.qubits.includes(q),
                  );
                  const isPending = pending?.qubit === q && pending?.column === col;
                  const isDrop = dropTarget?.qubit === q && dropTarget?.column === col;

                  return (
                    <div
                      key={col}
                      style={{ width: colWidth, height: rowHeight }}
                      onClick={(e) => {
                        e.stopPropagation();
                        clickCell(q, col);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "copy";
                        if (dropTarget?.qubit !== q || dropTarget?.column !== col) {
                          setDropTarget({ qubit: q, column: col });
                        }
                      }}
                      onDragLeave={() => {
                        if (dropTarget?.qubit === q && dropTarget?.column === col) {
                          setDropTarget(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDropTarget(null);
                        const opId = e.dataTransfer.getData("application/x-planck-op");
                        if (opId) {
                          moveOp(opId, q, col);
                          return;
                        }
                        const gateId =
                          e.dataTransfer.getData("application/x-planck-gate") ||
                          e.dataTransfer.getData("text/plain");
                        if (gateId && GATE_BY_ID[gateId]) {
                          placeGate(gateId, q, col);
                        }
                      }}
                      className={`relative flex items-center justify-center border-r border-line/30 transition-colors ${
                        isDrop
                          ? "bg-accent/20 outline-1 outline-dashed outline-accent"
                          : isPending
                            ? "bg-accent/15 ring-1 ring-accent"
                            : "hover:bg-raised/40"
                      }`}
                    >
                      {op && (
                        <CircuitGateNode
                          op={op}
                          qubit={q}
                          selected={selectedOpId === op.id}
                          onSelect={() => selectOp(op.id)}
                          onDragStartOp={(e) => {
                            e.dataTransfer.setData("application/x-planck-op", op.id);
                            e.dataTransfer.effectAllowed = "move";
                            selectOp(op.id);
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
