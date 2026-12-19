# QZRQ — M28.1 Compiler Correctness & Mapping Invariants
- Logical-to-physical `mapping` is updated on every inserted SWAP so subsequent gates and measurements reference accurate physical qubits.
- `finalMapping` maintains a strict bijection over `[0, nQubits - 1]`.
- Compilation is deterministic across repeated invocations.
