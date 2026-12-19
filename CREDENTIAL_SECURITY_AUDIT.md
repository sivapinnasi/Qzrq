# QZRQ — Credential Security Audit

- **No Hardcoded Secrets:** Zero API keys or tokens exist in source control.
- **UI Masking:** `HardwarePanel.tsx` uses `type="password"` by default with an explicit show/hide toggle.
- **Local Persistence:** Keys are stored per-provider in WebView `localStorage` (`planck-bench-v1`) and are never included in `.qasm` exports or JSON/CSV result exports.
- **Recommendation:** For future hardened desktop releases, migrate `localStorage` API keys to OS-backed credential storage (e.g., Windows Credential Manager via `keyring` crate in Tauri).
