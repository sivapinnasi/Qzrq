# QZRQ — M24 Implementation Plan
1. `src/lib/provider-conformance.ts`: Versioned conformance profiles (`QZRQ-PROVIDER-API-1.0`, `QZRQ-BACKEND-CAPABILITIES-1.0`, `QZRQ-OPENQASM-2.0`, `QZRQ-HARDWARE-EXECUTION-1.0`) and `evaluateConformanceProfile`.
2. `src/lib/provider-conformance.test.ts`: Automated tests verifying mandatory test enforcement and `SKIPPED` non-passing behavior.
