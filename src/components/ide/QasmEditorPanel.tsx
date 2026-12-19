import { useMemo, useState } from "react";
import { Check, Copy, Play } from "lucide-react";
import { useCircuitStore } from "@/lib/circuit-store";
import { emitQasm, parseQasm } from "@/lib/qasm";

export function QasmEditorPanel() {
  const model = useCircuitStore((s) => s.model);
  const qasmDraft = useCircuitStore((s) => s.qasmDraft);
  const setQasmDraft = useCircuitStore((s) => s.setQasmDraft);
  const loadModel = useCircuitStore((s) => s.loadModel);

  const [copied, setCopied] = useState(false);
  const generated = useMemo(() => emitQasm(model), [model]);
  const code = qasmDraft ?? generated;
  const isDirty = qasmDraft !== null && qasmDraft !== generated;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <section className="flex flex-col border-t border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
        <span className="text-xs font-semibold tracking-wider text-secondary-fg uppercase">
          OpenQASM 2.0
        </span>
        <div className="flex items-center gap-1.5">
          {isDirty && (
            <button
              type="button"
              onClick={() => loadModel(parseQasm(code).model)}
              className="ide-btn border-accent/40 bg-accent/15 text-accent"
            >
              <Play className="h-3 w-3" />
              <span>Apply</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="ide-icon-btn"
            title="Copy QASM"
            aria-label="Copy QASM"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <textarea
        value={code}
        onChange={(e) => setQasmDraft(e.target.value)}
        spellCheck={false}
        aria-label="OpenQASM 2.0 code"
        className="lab-scroll h-36 w-full resize-none bg-bg p-3 font-mono text-xs leading-5 text-fg focus:outline-none"
      />
    </section>
  );
}
