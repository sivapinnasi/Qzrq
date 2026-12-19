# QZRQ — M18 Validation Report

## Live Hardware Execution (Ojanvu Planck 2)
- **Provider:** Ojanvu Planck 2 (`https://api.ojanvu.com`)
- **Backend Discovered:** `alpha`
- **Circuit:** 2-qubit Bell State (`H(0)`, `CX(0, 1)`, `measure_all`)
- **Shots:** `100`
- **Job ID:** `oj_job_02a409b381f14287`
- **Actual Counts:** `{"11": 60, "00": 40}`
- **Evidence Integrity Hash (prefix):** `99b7f2c817700064`
- **Status:** **LEVEL 6 — Evidence exported and integrity verified**

## PyPI Publishing
- Added `.github/workflows/publish.yml` to publish `packages/qzrq-sdk` (`qzrq`) to PyPI on `sdk-v*` tags or manual dispatch.
