import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Boxes, Code2, Cpu, Workflow } from "lucide-react";
import { TopNav } from "@/components/ide/TopNav";
import { FileExplorer } from "@/components/ide/FileExplorer";
import { GateLibrary } from "@/components/ide/GateLibrary";
import { CircuitToolbar } from "@/components/ide/CircuitToolbar";
import { CircuitCanvas } from "@/components/ide/CircuitCanvas";
import { GateInspector } from "@/components/ide/GateInspector";
import { QasmEditorPanel } from "@/components/ide/QasmEditorPanel";
import { TerminalPanel } from "@/components/ide/TerminalPanel";
import { HardwarePanel } from "@/components/ide/HardwarePanel";
import { useCircuitStore } from "@/lib/circuit-store";
import { fetchDevices } from "@/lib/ojanvu-api";

export const Route = createFileRoute("/bench")({ component: Home });

type MobileTab = "gates" | "circuit" | "code" | "hardware";

function Home() {
  const hydrate = useCircuitStore((s) => s.hydrate);
  const setDevices = useCircuitStore((s) => s.setDevices);
  const undo = useCircuitStore((s) => s.undo);
  const redo = useCircuitStore((s) => s.redo);
  const copySelected = useCircuitStore((s) => s.copySelected);
  const pasteOp = useCircuitStore((s) => s.pasteOp);
  const duplicateOp = useCircuitStore((s) => s.duplicateOp);
  const deleteSelected = useCircuitStore((s) => s.deleteSelected);
  const selectOp = useCircuitStore((s) => s.selectOp);
  const saveCircuit = useCircuitStore((s) => s.saveCircuit);
  const selectedOpId = useCircuitStore((s) => s.selectedOpId);

  const [mobileTab, setMobileTab] = useState<MobileTab>("circuit");

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    let stopped = false;
    const load = async () => {
      try {
        const devices = await fetchDevices();
        if (!stopped) {
          setDevices(
            devices,
            devices.length ? null : "The device endpoint returned an empty fleet.",
          );
        }
      } catch (error) {
        if (!stopped) {
          setDevices(
            [],
            error instanceof Error ? error.message : "Could not reach api.ojanvu.com/v1/devices.",
          );
        }
      }
    };
    void load();
    const timer = window.setInterval(() => void load(), 30000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [setDevices]);

  // Global IDE keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveCircuit();
        return;
      }

      if (e.key === "Escape") {
        selectOp(null);
        return;
      }

      if (isEditingText) return;

      if (mod && e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        redo();
      } else if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      } else if (mod && e.key.toLowerCase() === "c") {
        e.preventDefault();
        copySelected();
      } else if (mod && e.key.toLowerCase() === "v") {
        e.preventDefault();
        pasteOp();
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        if (selectedOpId) duplicateOp(selectedOpId);
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedOpId) {
          e.preventDefault();
          deleteSelected();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo, copySelected, pasteOp, duplicateOp, deleteSelected, selectOp, saveCircuit, selectedOpId]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-bg text-fg">
      <TopNav />

      {/* Desktop IDE */}
      <div className="hidden min-h-0 flex-1 lg:flex">
        <div className="w-48 shrink-0">
          <FileExplorer />
        </div>
        <div className="w-52 shrink-0 border-r border-line">
          <GateLibrary />
        </div>

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <CircuitToolbar />
          <CircuitCanvas />
          <GateInspector />
          <QasmEditorPanel />
          <TerminalPanel />
        </main>

        <div className="w-72 shrink-0 border-l border-line">
          <HardwarePanel />
        </div>
      </div>

      {/* Mobile / Tablet Tabbed IDE */}
      <div className="flex min-h-0 flex-1 flex-col lg:hidden">
        <div className="min-h-0 flex-1 overflow-hidden">
          {mobileTab === "gates" && <GateLibrary />}
          {mobileTab === "circuit" && (
            <div className="flex h-full flex-col overflow-hidden">
              <CircuitToolbar />
              <CircuitCanvas />
              <GateInspector />
            </div>
          )}
          {mobileTab === "code" && (
            <div className="h-full overflow-y-auto bg-surface">
              <QasmEditorPanel />
            </div>
          )}
          {mobileTab === "hardware" && <HardwarePanel />}
        </div>

        <nav className="grid grid-cols-4 border-t border-line bg-surface">
          {(
            [
              { id: "gates", label: "Gates", icon: Boxes },
              { id: "circuit", label: "Circuit", icon: Workflow },
              { id: "code", label: "QASM", icon: Code2 },
              { id: "hardware", label: "Hardware", icon: Cpu },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = mobileTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMobileTab(id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium ${
                  active ? "text-accent" : "text-secondary-fg"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
