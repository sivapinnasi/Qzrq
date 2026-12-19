import { GATE_CATALOG, GROUP_LABEL, isNative, type GateDef } from "@/lib/gates";
import { TEMPLATES } from "@/lib/qasm";
import { useCircuitStore } from "@/lib/circuit-store";

const GROUPS: GateDef["group"][] = ["clifford", "rotation", "entangle", "readout"];

export function GatePalette() {
  const selectedGate = useCircuitStore((s) => s.selectedGate);
  const setSelectedGate = useCircuitStore((s) => s.setSelectedGate);
  const loadModel = useCircuitStore((s) => s.loadModel);
  const setJobName = useCircuitStore((s) => s.setJobName);
  const devices = useCircuitStore((s) => s.devices);
  const native = devices[0]?.native_gates ?? null;

  return (
    <aside className="lab-panel flex flex-col gap-4 p-3">
      <div>
        <p className="font-mono text-xs tracking-widest text-muted uppercase">Gate set</p>
        <p className="mt-1 text-sm text-muted">
          {native
            ? `Live from ${devices[0]?.device_model ?? "Planck"} · ${native.length} native ops`
            : "Waiting for the device list. Catalog matches the published Planck 2 compiler."}
        </p>
      </div>
      {GROUPS.map((group) => (
        <div key={group}>
          <p className="mb-2 font-mono text-xs text-muted">{GROUP_LABEL[group]}</p>
          <div className="grid grid-cols-4 gap-1.5 lg:grid-cols-3">
            {GATE_CATALOG.filter((gate) => gate.group === group).map((gate) => {
              const active = selectedGate === gate.id;
              const onDevice = isNative(gate, native);
              return (
                <button
                  key={gate.id}
                  type="button"
                  title={`${gate.blurb}${onDevice ? " · native" : gate.id === "measure" || gate.id === "swap" ? " · compiler" : ""}`}
                  onClick={() => setSelectedGate(gate.id)}
                  className={
                    "flex h-11 flex-col items-center justify-center rounded-md border text-xs font-semibold " +
                    (active
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-line bg-raised text-fg hover:border-accent")
                  }
                >
                  <span className="font-mono">{gate.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div>
        <p className="mb-2 font-mono text-xs text-muted">Library</p>
        <div className="flex flex-col gap-1.5">
          {TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => {
                loadModel(template.model);
                setJobName(template.id);
              }}
              className="rounded-md border border-line bg-bg px-3 py-2 text-left hover:border-accent"
            >
              <span className="block text-sm font-medium">{template.name}</span>
              <span className="block text-xs text-muted">{template.blurb}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
