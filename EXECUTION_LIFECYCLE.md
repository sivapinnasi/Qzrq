# QZRQ — Execution Lifecycle
1. `CREATED` → 2. `VALIDATING` → 3. `READY` → 4. `SUBMITTED` → 5. `QUEUED` → 6. `RUNNING` → 7. `COMPLETED` / `FAILED` / `CANCELLED` / `TIMED_OUT`.
Polling failures never trigger duplicate job submissions.
