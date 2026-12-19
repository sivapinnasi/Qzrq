import { useMemo, useState } from "react";
import { Copy, Download } from "lucide-react";
import { emitQasm, parseQasm } from "@/lib/qasm";
import { useCircuitStore } from "@/lib/circuit-store";

export function QasmEditor() {
  const model = useCircuitStore((s) => s.model);
  const draft = useCircuitStore((s) => s.qasmDraft);
  const setDraft = useCircuitStore((s) => s.setQasmDraft);
  const loadModel = useCircuitStore((s) => s.loadModel);
  const setNotice = useCircuitStore((s) => s.setNotice);
  const generated = useMemo(() => emitQasm(model), [model]);
  const text = draft ?? generated;
  const [warnings, setWarnings] = useState<string[]>([]);
  const dirty = draft !== null && draft !== generated;

  return (
    <section className="lab-panel flex min-w-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        <p className="font-mono text-xs tracking-widest text-muted uppercase">OpenQASM 2.0</p>
        {dirty ? <span className="font-mono text-xs text-accent">edited · this text is what will run</span> : null}
        <div className="ml-auto flex gap-1.5">
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              const parsed = parseQasm(text);
              setWarnings(parsed.warnings);
              loadModel(parsed.model);
              setNotice(parsed.warnings[0] ?? "OpenQASM loaded into the composer.");
            }}
          >
            Load into composer
          </button>
          {dirty ? (
            <button type="button" className="text-btn" onClick={() => setDraft(null)}>
              Revert
            </button>
          ) : null}
          <button
            type="button"
            className="icon-btn"
            aria-label="Copy OpenQASM"
            onClick={() => void navigator.clipboard.writeText(text)}
          >
            <Copy className="size-4" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Download OpenQASM"
            onClick={() => {
              const blob = new Blob([text], { type: "text/plain" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = "circuit.qasm";
              link.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Download className="size-4" />
          </button>
        </div>
      </div>
      <textarea
        value={text}
        spellCheck={false}
        onChange={(event) => setDraft(event.target.value)}
        className="lab-scroll min-h-40 w-full resize-y bg-bg px-3 py-3 font-mono text-sm leading-6 text-fg outline-none"
        aria-label="OpenQASM source"
      />
      {warnings.length > 0 ? (
        <ul className="border-t border-line px-3 py-2 text-xs text-danger">
          {warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
