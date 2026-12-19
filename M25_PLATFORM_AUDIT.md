# QZRQ — M25 Platform Audit

## Integrated & Verified
- **Desktop Foundation:** Tauri v2 (`src-tauri/`) with `portable-pty` real OS terminal and `keyring = "3"` OS credential storage.
- **Circuit IDE:** Visual drag-and-drop composer, OpenQASM 2.0 two-way sync, File Explorer (`Files` + `SDKs`), and Gate Inspector.
- **Compiler & Static Analyzer:** `quantum-compiler.ts` (SWAP/CZ decomposition, qubit limits) and `circuit-analyzer.ts` (`ERROR`/`WARNING`/`INFO` diagnostics).
- **Hardware Providers:** Ojanvu Planck 2 (live-verified `oj_job_02a409b381f14287`), IBM Quantum, IonQ, Rigetti QCS, Custom QASM Endpoint.
- **Research, Benchmarking & Conformance:** `research-workspace.ts`, `research-archive.ts`, `quantum-benchmark.ts`, `provider-conformance.ts`, `experiment-analytics.ts`, `experiment-comparison.ts`.
- **Python SDK & CLI:** `packages/qzrq-sdk/` (`qzrq` `1.0.0`) with `QZRQ`, `Circuit`, `ExecutionJob`, `execute_hardware_workflow`, `evidence.py`, `conformance/`, and `extensions/`.
