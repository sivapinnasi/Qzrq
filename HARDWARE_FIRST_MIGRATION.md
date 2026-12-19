# QZRQ — Hardware-First Migration

## Summary
QZRQ is an independent **Quantum Hardware Development IDE** — not a local quantum simulator.

## Removed
- `quantum-engine/` (Qiskit Aer statevector/shot/density simulators and Stim stabilizer simulator).

## Preserved & Active
- **Tauri v2 Desktop & PTY Terminal**: `src-tauri/` (`portable-pty` real OS shell).
- **Canonical Circuit IR & Optimizer**: `src/lib/circuit-ir.ts`, `src/lib/circuit-optimizer.ts`.
- **OpenQASM 2.0 Editor & Visual Composer**: `src/lib/qasm.ts`, `src/components/ide/`.
- **Hardware Providers**: `src/lib/ojanvu-api.ts`, `src/lib/quantum-providers.ts` (Ojanvu Planck 2, IBM Quantum, IonQ, Rigetti QCS, Custom QASM Endpoint).
- **Results & Export**: `src/components/ide/HardwarePanel.tsx` (actual hardware measurement histograms + JSON/CSV export).
