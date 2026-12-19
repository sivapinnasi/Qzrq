# QZRQ — M25 Validation Report

- **TypeScript Typecheck:** `npm run typecheck` (`0` errors)
- **Desktop SPA Build:** `npx vite build --config vite.spa.config.ts` (`dist/index.html` built)
- **TypeScript Unit Tests:** `18/18` pass across 10 suites
- **Python SDK & Conformance Tests:** `7/7` pass
- **Live Hardware Proof (M18):** Ojanvu Planck 2 (`alpha`), Job ID `oj_job_02a409b381f14287`, `100` shots (`{'11': 60, '00': 40}`)
- **Release Workflows:** `.github/workflows/release.yml` (Desktop) and `.github/workflows/publish.yml` (PyPI)
