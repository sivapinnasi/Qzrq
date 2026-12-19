# QZRQ — M11 Universal Compiler Architecture
`src/lib/quantum-compiler.ts` implements hardware-aware compilation:
1. Qubit limit validation (`maxQubits`)
2. Exact gate decomposition (`SWAP -> 3 CX`, `CZ -> H-CX-H`)
3. Optimization (`optimizeCircuit`)
4. OpenQASM 2.0 emission & `CompilationReport`
