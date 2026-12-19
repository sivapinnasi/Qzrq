# QZRQ — Credential Storage Migration

- **Desktop OS Keyring (`keyring = "3"`):** `src-tauri/src/main.rs` exposes `save_provider_credential`, `get_provider_credential`, `has_provider_credential`, and `delete_provider_credential` backed by Windows Credential Manager / macOS Keychain / Linux Secret Service under service `com.sivapinnasi.qzrq`.
- **Web Behavior:** Web continues using browser `localStorage` (`planck-bench-v1`) so existing web workflows remain intact.
- **No Secret Leakage:** Credentials are never written to `.qasm` files, JSON/CSV exports, or logs.
