# QZRQ — Engineering History (M10–M32)

- **M10:** Hardware Job Manager (`src/lib/job-manager.ts`) — normalized lifecycle states.
- **M11–M29:** Hardware-Aware Compiler & Multi-Backend Transpilation (`src/lib/quantum-compiler.ts`, `src/lib/multi-backend-compiler.ts`) — SWAP/CZ decomposition, BFS routing, mapping bijection.
- **M30:** OpenQASM 3.0 Language Layer (`src/lib/qasm3.ts`) — version detection, `emitQasm3`, `parseQasm3`.
- **M31:** Static Verification Engine (`src/lib/circuit-analyzer.ts`) — `verifyCircuit`, `INCONCLUSIVE` provenance handling.
- **M32:** Cross-Provider Execution Orchestration (`src/lib/hardware-execution-orchestrator.ts`) — `ALLOWED_TRANSITIONS`, `prepareHardwareExecution` with explicit `AWAITING_APPROVAL`.
- **M14–M20:** Python SDK & CLI (`packages/qzrq-sdk/`), Conformance, Evidence (`evidence.py`), Extensions (`extensions/`), and Live Ojanvu Planck 2 proof (`oj_job_02a409b381f14287`).
- **M21–M27:** Research Workspace, Project Archive (`research-archive.ts`), Benchmarking (`quantum-benchmark.ts`), and Community Docs (`CONTRIBUTING.md`, `SECURITY.md`).
