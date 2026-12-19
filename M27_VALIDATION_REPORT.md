# QZRQ — M27 Validation Report

- **TypeScript Typecheck:** `npm run typecheck` (`0` errors)
- **Desktop SPA Build:** `npx vite build --config vite.spa.config.ts` (`dist/index.html` built)
- **TypeScript Unit Tests (`src/lib/*.test.ts`):** `22/22` pass (18 top-level tests + 4 subtests in `preview-path-prefix.test.ts`)
- **Python SDK & Conformance Tests:** `7/7` pass (`python -m unittest discover -s packages/qzrq-sdk/tests`)
- **PyPI & GitHub Release Tags:** Prepared in `.github/workflows/publish.yml` and `.github/workflows/release.yml`, not pushed automatically.
