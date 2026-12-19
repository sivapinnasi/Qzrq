# QZRQ — M31 Implementation Plan
1. Extend `src/lib/circuit-analyzer.ts` with `verifyCircuit` and `CircuitVerificationReport` (`VALID | VALID_WITH_WARNINGS | INVALID | INCONCLUSIVE`).
2. Add unit tests for `INCONCLUSIVE` capability provenance in `src/lib/circuit-analyzer.test.ts`.
