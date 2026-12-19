# QZRQ — Provider Compatibility Matrix

| Provider | API Integration | Auth Header | Backend Discovery | Job Submission | Result Retrieval | Live Hardware Verified |
| :--- | :---: | :--- | :---: | :---: | :---: | :--- |
| **Ojanvu Planck 2** | Implemented | `X-API-Key` | Implemented (`/v1/devices`) | Implemented (`/v1/jobs`) | Implemented (`/v1/jobs/:id`) | Requires user API key |
| **IBM Quantum** | Implemented | `Authorization: Bearer` | Preset backends | Implemented (`/jobs`) | Implemented (`/jobs/:id`) | Requires user token |
| **IonQ** | Implemented | `Authorization: apiKey` | Preset backends | Implemented (`/jobs`) | Implemented (`/jobs/:id`) | Requires user API key |
| **Rigetti QCS** | Implemented | `Authorization: Bearer` | Preset backends | Implemented (`/jobs`) | Implemented (`/jobs/:id`) | Requires user API key |
| **Custom QASM** | Implemented | `Bearer` or `X-API-Key` | Default | Implemented (`/jobs`) | Implemented (`/jobs/:id`) | User-configured |
