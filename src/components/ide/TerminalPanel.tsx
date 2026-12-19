import { useEffect, useRef, useState } from "react";
import { Terminal } from "lucide-react";

type TauriInternals = {
  invoke?: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
};

export function TerminalPanel() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState<string>("");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isDesktop = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

  useEffect(() => {
    if (!isDesktop) {
      setOutput("System terminal is available in the Qzrq Desktop App.");
      return;
    }

    const tauri = (window as unknown as { __TAURI_INTERNALS__?: TauriInternals }).__TAURI_INTERNALS__;
    let timer: number | undefined;

    const setup = async () => {
      try {
        await tauri?.invoke?.("spawn_shell");
        timer = window.setInterval(async () => {
          try {
            const chunk = (await tauri?.invoke?.("read_shell")) as string | undefined;
            if (chunk) {
              setOutput((prev) => (prev + chunk).slice(-16000));
            }
          } catch {
            /* ignore */
          }
        }, 100);
      } catch (err) {
        setOutput(`Failed to start system shell: ${String(err)}`);
      }
    };

    void setup();
    return () => {
      if (timer) window.clearInterval(timer);
    };
  }, [isDesktop]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [output]);

  const sendCommand = async (raw: string) => {
    if (!isDesktop) return;
    const tauri = (window as unknown as { __TAURI_INTERNALS__?: TauriInternals }).__TAURI_INTERNALS__;
    try {
      await tauri?.invoke?.("write_shell", { data: `${raw}\r\n` });
    } catch (err) {
      setOutput((prev) => `${prev}\n${String(err)}`);
    }
    setInput("");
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
        {isDesktop && (
          <button
            type="button"
            onClick={() => setOutput("")}
            className="font-mono text-[10px] text-muted hover:text-fg"
          >
            Clear
          </button>
        )}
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
          disabled={!isDesktop}
          placeholder={
            isDesktop
              ? "Enter shell command (python, pip, dir, ls...)"
              : "Desktop App required for system shell"
          }
          className="w-full bg-transparent font-mono text-xs text-fg focus:outline-none disabled:opacity-50"
        />
      </form>
    </section>
  );
}
