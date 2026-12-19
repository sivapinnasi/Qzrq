import { useEffect, useRef, useState } from "react";
import { Terminal } from "lucide-react";

type TauriInternals = {
  invoke?: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
};

export function TerminalPanel() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState<string>(
    "Qzrq System Terminal ready. Type any OS command (e.g. python --version, dir, ls).",
  );
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isDesktop = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [output]);

  const sendCommand = async (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    if (!isDesktop) {
      setOutput((prev) => `${prev}\n> ${cmd}\nSystem terminal is available in the Qzrq Desktop App.`);
      setInput("");
      return;
    }
    setOutput((prev) => `${prev}\n> ${cmd}`);
    setInput("");
    const tauri = (window as unknown as { __TAURI_INTERNALS__?: TauriInternals }).__TAURI_INTERNALS__;
    try {
      const res = (await tauri?.invoke?.("run_shell_command", { command: cmd })) as string;
      if (res) {
        setOutput((prev) => `${prev}\n${res.trimEnd()}`);
      }
    } catch (err) {
      setOutput((prev) => `${prev}\nError: ${String(err)}`);
    }
  };

  return (
    <section className="flex flex-col border-t border-line bg-bg">
      <div className="flex items-center justify-between border-b border-line bg-surface px-3 py-1">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-accent" />
          <span className="text-[11px] font-semibold tracking-wider text-secondary-fg uppercase">
            System Terminal
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOutput("")}
          className="font-mono text-[10px] text-muted hover:text-fg"
        >
          Clear
        </button>
      </div>

      <div
        ref={scrollRef}
        className="lab-scroll h-28 overflow-y-auto p-2 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-secondary-fg"
      >
        {output}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendCommand(input);
        }}
        className="flex items-center border-t border-line px-2 py-1"
      >
        <span className="mr-1.5 font-mono text-xs text-accent">&gt;</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter shell command (python --version, pip list, dir, ls...)"
          className="w-full bg-transparent font-mono text-xs text-fg focus:outline-none"
        />
      </form>
    </section>
  );
}
