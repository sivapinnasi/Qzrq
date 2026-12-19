# QZRQ — M30 OpenQASM 3.0 Architecture
`src/lib/qasm3.ts` adds `detectQasmVersion`, `parseQasm3`, and `emitQasm3` supporting `OPENQASM 3.0;`, `qubit[N] q;`, `bit[N] c;`, gate invocations, and `c[i] = measure q[i];` while preserving OpenQASM 2.0 (`src/lib/qasm.ts`).
