# QZRQ — Desktop Provider Diagnostics

Each provider (`ojanvu`, `ibm`, `ionq`, `rigetti`, `custom`) is tracked independently:
- **Credentials Configured:** Verified via `has_provider_credential` (Desktop) or `apiKey.trim().length > 0` (Web).
- **Authentication & Backend Discovery:** Verified against live provider endpoints (e.g. `GET /v1/auth/me` and `GET /v1/devices` for Ojanvu Planck 2).
- **No Fake Statuses:** Providers are never marked connected without an actual authenticated response.
