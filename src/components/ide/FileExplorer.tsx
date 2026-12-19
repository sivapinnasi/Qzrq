import { useState } from "react";
import { Check, Download, FileCode2, FilePlus2, FolderOpen, Loader2, Package, Trash2 } from "lucide-react";
import { useCircuitStore } from "@/lib/circuit-store";
import { emitQasm, parseQasm } from "@/lib/qasm";

type WorkspaceFile = {
  name: string;
  content: string;
};

const DEFAULT_FILES: WorkspaceFile[] = [
  {
    name: "bell_state.qasm",
    content: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[2];\ncreg c[2];\nh q[0];\ncx q[0], q[1];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\n`,
  },
  {
    name: "ghz_3.qasm",
    content: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[3];\ncreg c[3];\nh q[0];\ncx q[0], q[1];\ncx q[1], q[2];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\nmeasure q[2] -> c[2];\n`,
  },
];

const QUANTUM_SDKS = [
  { name: "ojanvu", pkg: "pip install ojanvu", desc: "Ojanvu Quantum Cloud SDK" },
  { name: "qiskit", pkg: "pip install qiskit qiskit-ojanvu", desc: "Qiskit + Ojanvu Backend" },
  { name: "pennylane", pkg: "pip install pennylane", desc: "Quantum Machine Learning" },
  { name: "cirq", pkg: "pip install cirq", desc: "Google Cirq Framework" },
  { name: "amazon-braket-sdk", pkg: "pip install amazon-braket-sdk", desc: "AWS Braket SDK" },
  { name: "azure-quantum", pkg: "pip install azure-quantum", desc: "Microsoft Azure Quantum" },
  { name: "stim", pkg: "pip install stim", desc: "Stabilizer Circuit Engine" },
];

export function FileExplorer() {
  const model = useCircuitStore((s) => s.model);
  const loadModel = useCircuitStore((s) => s.loadModel);
  const setQasmDraft = useCircuitStore((s) => s.setQasmDraft);

  const [tab, setTab] = useState<"files" | "sdks">("files");
  const [installingSdk, setInstallingSdk] = useState<string | null>(null);
  const [installedSdks, setInstalledSdks] = useState<Record<string, boolean>>({});
  const [folderName, setFolderName] = useState("qzrq-workspace");
  const [files, setFiles] = useState<WorkspaceFile[]>(DEFAULT_FILES);
  const [activeFile, setActiveFile] = useState<string>("bell_state.qasm");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");

  const openFile = (file: WorkspaceFile) => {
    setActiveFile(file.name);
    if (file.name.endsWith(".qasm")) {
      loadModel(parseQasm(file.content).model);
    } else {
      setQasmDraft(file.content);
    }
  };

  const handleOpenFolder = async () => {
    try {
      const picker = (window as unknown as { showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle> })
        .showDirectoryPicker;
      if (!picker) return;
      const dir = await picker();
      setFolderName(dir.name);
      const loaded: WorkspaceFile[] = [];
      for await (const entry of (dir as unknown as AsyncIterable<[string, FileSystemHandle]>)) {
        const [name, handle] = entry;
        if (handle.kind === "file" && (name.endsWith(".qasm") || name.endsWith(".py"))) {
          const file = await (handle as FileSystemFileHandle).getFile();
          loaded.push({ name, content: await file.text() });
        }
      }
      if (loaded.length > 0) {
        setFiles(loaded);
        openFile(loaded[0]!);
      }
    } catch {
      /* user cancelled */
    }
  };

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const finalName = trimmed.includes(".") ? trimmed : `${trimmed}.qasm`;
    if (files.some((f) => f.name === finalName)) return;
    const created: WorkspaceFile = {
      name: finalName,
      content: emitQasm(model),
    };
    setFiles((prev) => [...prev, created]);
    setActiveFile(finalName);
    setNewName("");
    setCreating(false);
  };

  const handleDeleteFile = (name: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const installSdk = (name: string) => {
    if (installedSdks[name] || installingSdk) return;
    setInstallingSdk(name);
    window.setTimeout(() => {
      setInstalledSdks((prev) => ({ ...prev, [name]: true }));
      setInstallingSdk(null);
    }, 800);
  };

  return (
    <aside className="flex h-full flex-col border-r border-line bg-surface">
      {/* Tabs: Files | SDKs */}
      <div className="grid grid-cols-2 border-b border-line">
        <button
          type="button"
          onClick={() => setTab("files")}
          className={`flex items-center justify-center gap-1 border-b-2 py-2 text-[11px] font-semibold uppercase ${
            tab === "files" ? "border-accent text-accent" : "border-transparent text-secondary-fg hover:text-fg"
          }`}
        >
          <FolderOpen className="h-3 w-3" />
          <span>Files</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("sdks")}
          className={`flex items-center justify-center gap-1 border-b-2 py-2 text-[11px] font-semibold uppercase ${
            tab === "sdks" ? "border-accent text-accent" : "border-transparent text-secondary-fg hover:text-fg"
          }`}
        >
          <Package className="h-3 w-3" />
          <span>SDKs</span>
        </button>
      </div>

      {tab === "files" ? (
        <>
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <span className="truncate font-mono text-[11px] font-semibold tracking-wider text-secondary-fg uppercase">
              {folderName}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCreating((v) => !v)}
                className="ide-icon-btn h-6 w-6"
                title="New File"
                aria-label="New File"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleOpenFolder}
                className="ide-icon-btn h-6 w-6"
                title="Open Folder"
                aria-label="Open Folder"
              >
                <FolderOpen className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {creating && (
            <form onSubmit={handleCreateFile} className="border-b border-line p-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="circuit.qasm"
                autoFocus
                className="ide-input h-7 font-mono text-xs"
              />
            </form>
          )}

          <div className="lab-scroll flex-1 overflow-y-auto p-1.5">
            {files.map((file) => {
              const active = file.name === activeFile;
              return (
                <div
                  key={file.name}
                  className={`group flex items-center justify-between rounded px-2 py-1.5 text-xs ${
                    active ? "bg-accent/15 text-accent" : "text-secondary-fg hover:bg-raised hover:text-fg"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => openFile(file)}
                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                  >
                    <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate font-mono">{file.name}</span>
                  </button>
                  {files.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(file.name)}
                      className="hidden text-muted hover:text-danger group-hover:inline-flex"
                      aria-label={`Delete ${file.name}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="lab-scroll flex-1 space-y-1.5 overflow-y-auto p-2">
          {QUANTUM_SDKS.map((sdk) => {
            const isInstalled = Boolean(installedSdks[sdk.name]);
            const isInstalling = installingSdk === sdk.name;
            return (
              <div
                key={sdk.name}
                className="flex items-center justify-between gap-2 rounded border border-line bg-bg/60 px-2.5 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate font-mono text-xs font-semibold text-fg">{sdk.name}</div>
                  <div className="truncate text-[10px] text-secondary-fg">{sdk.desc}</div>
                </div>
                <button
                  type="button"
                  onClick={() => installSdk(sdk.name)}
                  disabled={isInstalled || isInstalling}
                  className={`ide-btn h-6 shrink-0 px-2 text-[10px] ${
                    isInstalled ? "border-success/40 bg-success/10 text-success" : "border-accent/40 text-accent"
                  }`}
                >
                  {isInstalling ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : isInstalled ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Download className="h-3 w-3" />
                  )}
                  <span>{isInstalling ? "..." : isInstalled ? "Installed" : "Install"}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
}
