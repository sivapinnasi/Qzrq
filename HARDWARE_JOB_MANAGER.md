# QZRQ — Hardware Job Manager
`src/lib/job-manager.ts` normalizes provider-specific job statuses into `CREATED → VALIDATING → READY → SUBMITTED → QUEUED → RUNNING → COMPLETED` (plus `FAILED`, `CANCELLED`, `TIMED_OUT`) while preserving `rawStatus`.
