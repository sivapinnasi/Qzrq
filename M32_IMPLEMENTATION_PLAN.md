# QZRQ — M32 Implementation Plan
1. `src/lib/hardware-execution-orchestrator.ts`: Centralized state machine (`ALLOWED_TRANSITIONS`, `transitionExecution`, `prepareHardwareExecution`) requiring explicit `AWAITING_APPROVAL` before hardware submission.
2. `src/lib/hardware-execution-orchestrator.test.ts`: Automated tests for lifecycle transitions, terminal-state protection, and approval gating.
