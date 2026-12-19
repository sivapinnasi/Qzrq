import { createFileRoute } from "@tanstack/react-router";
import { TopNav } from "@/components/ide/TopNav";

export const Route = createFileRoute("/docs")({ component: DocsPage });

const PROVIDERS_DOCS = [
  {
    name: "Ojanvu Planck 2",
    baseUrl: "https://api.ojanvu.com",
    authHeader: "X-API-Key: oj_live_...",
    endpoints: [
      { method: "GET", path: "/v1/devices", desc: "List available quantum processors" },
      { method: "GET", path: "/v1/auth/me", desc: "Verify API key & shot quota" },
      { method: "POST", path: "/v1/jobs", desc: "Submit an OpenQASM 2.0 circuit job" },
      { method: "GET", path: "/v1/jobs/:id", desc: "Poll job status and measurement counts" },
    ],
    snippet: `pip install ojanvu

from ojanvu import OjanvuClient
client = OjanvuClient(api_key="oj_live_...")
res = client.run(qasm, shots=1000, name="Bell-State").result()
print(res.counts)`,
  },
  {
    name: "IBM Quantum (Runtime)",
    baseUrl: "https://api.quantum-computing.ibm.com/runtime",
    authHeader: "Authorization: Bearer <IBM_QUANTUM_TOKEN>",
    endpoints: [
      { method: "POST", path: "/jobs", desc: "Submit OpenQASM circuit to ibm_brisbane, ibm_kyoto, etc." },
      { method: "GET", path: "/jobs/:id", desc: "Retrieve job status and measurement results" },
    ],
    snippet: `curl -X POST https://api.quantum-computing.ibm.com/runtime/jobs \\
  -H "Authorization: Bearer <IBM_QUANTUM_TOKEN>" \\
  -H "Content-Type: application/json" \\
  -d '{"backend": "ibm_brisbane", "shots": 1000, "qasm": "..."}'`,
  },
  {
    name: "IonQ",
    baseUrl: "https://api.ionq.co/v0.3",
    authHeader: "Authorization: apiKey <IONQ_API_KEY>",
    endpoints: [
      { method: "POST", path: "/jobs", desc: "Submit circuit to qpu.aria-1, qpu.forte-1, or simulator" },
      { method: "GET", path: "/jobs/:id", desc: "Poll job status and probability histogram" },
    ],
    snippet: `curl -X POST https://api.ionq.co/v0.3/jobs \\
  -H "Authorization: apiKey <IONQ_API_KEY>" \\
  -H "Content-Type: application/json" \\
  -d '{"target": "simulator", "shots": 1000, "circuit": "..."}'`,
  },
  {
    name: "Rigetti QCS",
    baseUrl: "https://api.qcs.rigetti.com/v1",
    authHeader: "Authorization: Bearer <RIGETTI_API_KEY>",
    endpoints: [
      { method: "POST", path: "/jobs", desc: "Submit circuit to Ankaa-2 or Rigetti QVM" },
      { method: "GET", path: "/jobs/:id", desc: "Poll job status and readout counts" },
    ],
    snippet: `curl -X POST https://api.qcs.rigetti.com/v1/jobs \\
  -H "Authorization: Bearer <RIGETTI_API_KEY>" \\
  -H "Content-Type: application/json" \\
  -d '{"backend": "Ankaa-2", "shots": 1000, "qasm": "..."}'`,
  },
  {
    name: "Custom QASM Endpoint",
    baseUrl: "https://your-quantum-api.example.com/v1",
    authHeader: "Authorization: Bearer <KEY> or X-API-Key: <KEY>",
    endpoints: [
      { method: "POST", path: "/jobs", desc: "Accepts { name, backend, shots, circuit, qasm }" },
      { method: "GET", path: "/jobs/:id", desc: "Returns { status, counts } when completed" },
    ],
    snippet: `// Configure any REST-compatible quantum backend in the Hardware Panel:
// 1. Select "Custom QASM Endpoint"
// 2. Enter Base URL and Auth Header type
// 3. Paste your API key and click Run`,
  },
];

function DocsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-8">
        <header className="space-y-2 border-b border-line pb-6">
          <p className="font-mono text-xs tracking-widest text-accent uppercase">
            Multi-Provider Quantum Cloud
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">API Support Providers</h1>
          <p className="text-sm text-secondary-fg">
            API documentation, base URLs, auth headers, and endpoints for all supported quantum providers.
          </p>
        </header>

        <div className="space-y-6">
          {PROVIDERS_DOCS.map((p) => (
            <section key={p.name} className="ide-panel space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <h2 className="text-base font-semibold text-fg">{p.name}</h2>
                <code className="rounded bg-bg px-2 py-0.5 font-mono text-xs text-accent">
                  {p.baseUrl}
                </code>
              </div>

              <p className="text-xs text-secondary-fg">
                <span className="font-semibold text-fg">Auth Header: </span>
                <code className="font-mono text-info">{p.authHeader}</code>
              </p>

              <div className="overflow-hidden rounded border border-line">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-line bg-raised text-secondary-fg">
                    <tr>
                      <th className="px-3 py-1.5 font-mono">Method</th>
                      <th className="px-3 py-1.5 font-mono">Endpoint</th>
                      <th className="px-3 py-1.5">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line font-mono">
                    {p.endpoints.map((ep) => (
                      <tr key={ep.path + ep.method}>
                        <td className="px-3 py-1.5 text-success">{ep.method}</td>
                        <td className="px-3 py-1.5 text-fg">{ep.path}</td>
                        <td className="px-3 py-1.5 font-sans text-secondary-fg">{ep.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <pre className="overflow-x-auto rounded border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-secondary-fg">
                {p.snippet}
              </pre>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
