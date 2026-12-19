# QZRQ — M24 Conformance Architecture
`src/lib/provider-conformance.ts` separates `PASS`, `FAIL`, `SKIPPED`, `UNSUPPORTED`, and `INCONCLUSIVE` outcomes and never certifies a profile if any mandatory test is not `PASS`.
