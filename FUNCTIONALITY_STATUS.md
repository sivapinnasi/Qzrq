# Qzrq — Functionality Status

| Component / Feature | Implemented | Real Handler | Updates State | Persists | Error Handling | Tested |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Gate Palette (`GateLibrary.tsx`) | Yes | Yes | Yes | Yes | Yes | Partial |
| Circuit Canvas (`CircuitCanvas.tsx`) | Yes | Yes | Yes | Yes | Yes | Partial |
| Gate Inspector (`GateInspector.tsx`) | Yes | Yes | Yes | Yes | Yes | No |
| OpenQASM Editor (`QasmEditorPanel.tsx`) | Yes | Yes | Yes | Yes | Yes | No |
| Undo / Redo / Save (`circuit-store.ts`) | Yes | Yes | Yes | Yes (`localStorage`) | Yes | No |
| File Explorer (`FileExplorer.tsx`) | Yes | Yes (`showDirectoryPicker`) | Yes | In-memory / FS | Yes | No |
| System Terminal (`TerminalPanel.tsx`) | Yes | Yes (`portable-pty`) | Yes | N/A | Yes | No |
| Hardware Panel (`HardwarePanel.tsx`) | Yes | Yes (REST APIs) | Yes | Yes (`localStorage`) | Yes | No |
| Canonical IR & Optimizer (`circuit-ir.ts`) | Yes | Yes | N/A | N/A | Yes | Yes (`2/2` pass) |
