# QZRQ — M28 Compiler Architecture
`src/lib/quantum-compiler.ts` implements:
1. Qubit limit & native gate validation
2. Exact gate decomposition (`SWAP -> 3 CX`, `CZ -> H-CX-H`)
3. BFS shortest-path SWAP routing on `connectivity` graphs (with disconnected-graph rejection)
4. Optimization (`optimizeCircuit`) & OpenQASM 2.0 emission
