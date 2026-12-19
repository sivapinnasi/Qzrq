# Qzrq — Project Audit Report

## 1. Desktop & Web Architecture
- **Desktop Foundation**: Tauri v2 (`src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `src-tauri/src/main.rs`)
- **Frontend**: React 19 + TypeScript + TanStack Router (`src/main.tsx`, `src/router.tsx`, `vite.spa.config.ts`)
- **State Management**: Zustand (`src/lib/circuit-store.ts`)
- **Canonical IR & Analysis**: `src/lib/circuit-ir.ts`, `src/lib/circuit-optimizer.ts`
- **OpenQASM 2.0**: `src/lib/qasm.ts` (`emitQasm`, `parseQasm`)
- **Gate Definitions**: `src/lib/gates.ts`
- **Hardware Providers**: `src/lib/ojanvu-api.ts`, `src/lib/quantum-providers.ts`

## 2. UI Components & Status
- `TopNav.tsx`: Implemented (desktop IDE mode, Undo/Redo, Save, hardware status).
- `FileExplorer.tsx`: Implemented (Open Folder via `showDirectoryPicker`, New File, Delete File, SDKs tab).
- `GateLibrary.tsx`: Implemented (drag-and-drop + click-to-select gates).
- `CircuitToolbar.tsx`: Implemented (qubit +/-, gate/depth stats, Measure All, Clear).
- `CircuitCanvas.tsx`: Implemented (drag-and-drop placement, move, multi-qubit connectors, selection).
- `GateInspector.tsx`: Implemented (target/control qubit editing, angle editing, delete).
- `QasmEditorPanel.tsx`: Implemented (live OpenQASM 2.0 sync, Copy, Apply).
- `TerminalPanel.tsx`: Implemented (Tauri `portable-pty` `spawn_shell`, `write_shell`, `read_shell`).
- `HardwarePanel.tsx`: Implemented (Ojanvu, IBM Quantum, IonQ, Rigetti QCS, Custom endpoint).

## 3. Gaps Identified
- **Local Quantum Simulator**: Removed in `476b624`; needs a real Python (Qiskit Aer / Stim) or verified local engine if offline simulation is required.
- **SDK Install Button**: Currently UI-only state in `FileExplorer.tsx` (should invoke real `pip install` in desktop terminal).
- **Automated Tests**: `src/lib/circuit-ir.test.ts` covers IR & optimizer (`pass 2, fail 0`); needs broader E2E/QASM round-trip tests.
