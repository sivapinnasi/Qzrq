import { GATE_CATALOG, GROUP_LABEL, type GateDef } from "@/lib/gates";
import { useCircuitStore } from "@/lib/circuit-store";

const GROUPS: GateDef["group"][] = ["clifford", "rotation", "entangle", "readout"];

export function GateLibrary() {
  const selectedGate = useCircuitStore((s) => s.selectedGate);
  const setSelectedGate = useCircuitStore((s) => s.setSelectedGate);

  return (
    <aside className="lab-scroll flex h-full flex-col overflow-y-auto bg-surface p-3">
      <h2 className="mb-2 text-xs font-semibold tracking-wider text-secondary-fg uppercase">
        Gates
      </h2>

      <div className="space-y-3">
        {GROUPS.map((group) => {
          const gates = GATE_CATALOG.filter((g) => g.group === group);
          return (
            <div key={group}>
              <p className="mb-1.5 text-[11px] font-medium text-muted">
                {GROUP_LABEL[group]}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {gates.map((gate) => {
                  const active = selectedGate === gate.id;
                  return (
                    <button
                      key={gate.id}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("application/x-planck-gate", gate.id);
                        e.dataTransfer.setData("text/plain", gate.id);
                        e.dataTransfer.effectAllowed = "copy";
                        setSelectedGate(gate.id);
                      }}
                      onClick={() => setSelectedGate(gate.id)}
                      title={`${gate.name}: ${gate.blurb}`}
                      className={`flex h-9 items-center justify-center rounded border font-mono text-xs font-semibold transition-colors ${
                        active ? "ring-2 ring-accent ring-offset-1 ring-offset-surface" : ""
                      }`}
                      style={{
                        backgroundColor: gate.color.bg,
                        color: gate.color.text,
                        borderColor: gate.color.border,
                      }}
                    >
                      {gate.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
