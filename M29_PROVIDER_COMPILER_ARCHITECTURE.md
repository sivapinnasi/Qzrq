# QZRQ — M29 Provider-Native Compiler Architecture
`src/lib/multi-backend-compiler.ts` introduces `ProviderTargetProfile` (with explicit `CapabilityProvenance`: `declared | api-verified | live-verified | unknown`) and `compileMultiBackend` to compile one logical circuit independently across multiple hardware targets.
