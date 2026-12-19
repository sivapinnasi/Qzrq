# QZRQ — Web-to-Desktop Hardware Execution Parity Report

## Architecture Comparison
Both **QZRQ Web** and **QZRQ Desktop (Tauri v2)** execute the exact same TypeScript provider layer:
- `src/lib/ojanvu-api.ts` (`fetchDevices`, `fetchAccount`, `submitCircuit`, `fetchJob`, `listJobs`, `extractCounts`)
- `src/lib/quantum-providers.ts` (`submitToProvider`, `pollProviderJob`)
- `src/components/ide/HardwarePanel.tsx` (API key management, device selection, shots, job polling, histogram, JSON/CSV export)

## Key Parity Points
| Aspect | Web | Desktop (Tauri v2) | Status |
| :--- | :--- | :--- | :--- |
| Provider Logic | Shared TS modules | Shared TS modules | Identical |
| Credential Storage | `localStorage` | WebView `localStorage` | Identical |
| Auth Headers | `X-API-Key`, `Bearer`, `apiKey` | Same | Identical |
| Result Normalization | `extractCounts()` | Same | Identical |
| JSON / CSV Export | Blob download | Blob download | Identical |
| Origin / CORS | Browser origin | `tauri://localhost` / `http://tauri.localhost` | Dependent on provider CORS |
