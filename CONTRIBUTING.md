# Contributing to QZRQ

Thank you for contributing to **QZRQ — Independent Quantum Software Development Environment (QSDE)**!

## Development Setup
- **Frontend & Desktop:** `npm install` then `npm run dev` (or `npx @tauri-apps/cli dev`)
- **Typecheck:** `npm run typecheck`
- **TypeScript Tests:** `node --experimental-strip-types --test src/lib/*.test.ts`
- **Python SDK Tests:** `python -m unittest discover -s packages/qzrq-sdk/tests`

## Areas
- `src/components/ide/`: React + TypeScript IDE UI
- `src/lib/`: Canonical IR, Compiler, Static Analyzer, Analytics, Research, Conformance
- `src-tauri/`: Tauri v2 Rust backend (`portable-pty`, `keyring`)
- `packages/qzrq-sdk/`: Zero-dependency Python SDK & CLI
