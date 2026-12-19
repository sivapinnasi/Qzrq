import {
  extractCounts,
  fetchJob as fetchOjanvuJob,
  jobError as ojanvuJobError,
  submitCircuit as submitOjanvuCircuit,
  type OjanvuJob,
} from "@/lib/ojanvu-api";

export type ProviderId = "ojanvu" | "ibm" | "ionq" | "rigetti" | "custom";

export type QuantumProvider = {
  id: ProviderId;
  name: string;
  baseUrl: string;
  keyPlaceholder: string;
  defaultDevices: Array<{ id: string; name: string }>;
};

export const QUANTUM_PROVIDERS: QuantumProvider[] = [
  {
    id: "ojanvu",
    name: "Ojanvu Planck 2",
    baseUrl: "https://api.ojanvu.com",
    keyPlaceholder: "oj_live_...",
    defaultDevices: [],
  },
  {
    id: "ibm",
    name: "IBM Quantum",
    baseUrl: "https://api.quantum-computing.ibm.com/runtime",
    keyPlaceholder: "IBM Quantum API Token",
    defaultDevices: [
      { id: "ibm_brisbane", name: "ibm_brisbane (127q)" },
      { id: "ibm_kyoto", name: "ibm_kyoto (127q)" },
      { id: "ibm_osaka", name: "ibm_osaka (127q)" },
      { id: "ibmq_qasm_simulator", name: "ibmq_qasm_simulator" },
    ],
  },
  {
    id: "ionq",
    name: "IonQ",
    baseUrl: "https://api.ionq.co/v0.3",
    keyPlaceholder: "IonQ API Key",
    defaultDevices: [
      { id: "qpu.aria-1", name: "IonQ Aria 1 (25q)" },
      { id: "qpu.forte-1", name: "IonQ Forte 1 (36q)" },
      { id: "simulator", name: "IonQ Simulator" },
    ],
  },
  {
    id: "rigetti",
    name: "Rigetti QCS",
    baseUrl: "https://api.qcs.rigetti.com/v1",
    keyPlaceholder: "Rigetti QCS API Key",
    defaultDevices: [
      { id: "Ankaa-2", name: "Ankaa-2 (84q)" },
      { id: "qvm", name: "Rigetti QVM" },
    ],
  },
  {
    id: "custom",
    name: "Custom QASM Endpoint",
    baseUrl: "",
    keyPlaceholder: "Provider API Key",
    defaultDevices: [{ id: "default", name: "Default Backend" }],
  },
];

export function getProvider(id: ProviderId): QuantumProvider {
  return QUANTUM_PROVIDERS.find((p) => p.id === id) ?? QUANTUM_PROVIDERS[0]!;
}

export async function submitToProvider(input: {
  providerId: ProviderId;
  apiKey: string;
  name: string;
  circuit: string;
  shots: number;
  deviceId: string | null;
  customUrl?: string;
  customHeader?: "X-API-Key" | "Bearer";
}): Promise<OjanvuJob> {
  if (input.providerId === "ojanvu") {
    return submitOjanvuCircuit({
      apiKey: input.apiKey,
      name: input.name,
      circuit: input.circuit,
      shots: input.shots,
      deviceId: input.deviceId,
    });
  }

  const provider = getProvider(input.providerId);
  const baseUrl = (input.providerId === "custom" ? input.customUrl : provider.baseUrl)?.replace(/\/+$/, "");
  if (!baseUrl) {
    throw new Error("Enter a valid API base URL for the custom provider.");
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (input.providerId === "ionq") {
    headers["Authorization"] = `apiKey ${input.apiKey}`;
  } else if (input.providerId === "custom" && input.customHeader === "X-API-Key") {
    headers["X-API-Key"] = input.apiKey;
  } else {
    headers["Authorization"] = `Bearer ${input.apiKey}`;
  }

  const endpoint =
    input.providerId === "ibm"
      ? `${baseUrl}/jobs`
      : input.providerId === "ionq"
        ? `${baseUrl}/jobs`
        : `${baseUrl}/jobs`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      name: input.name,
      backend: input.deviceId ?? provider.defaultDevices[0]?.id,
      target: input.deviceId ?? provider.defaultDevices[0]?.id,
      shots: input.shots,
      circuit: input.circuit,
      qasm: input.circuit,
    }),
  });

  const text = await res.text();
  let body: Record<string, unknown> = {};
  try {
    body = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    body = { message: text };
  }

  if (!res.ok) {
    const msg =
      (typeof body.detail === "string" && body.detail) ||
      (typeof body.message === "string" && body.message) ||
      (typeof body.error === "string" && body.error) ||
      `${provider.name} returned HTTP ${res.status}`;
    throw new Error(msg);
  }

  return body as OjanvuJob;
}

export async function pollProviderJob(input: {
  providerId: ProviderId;
  apiKey: string;
  jobId: string;
  customUrl?: string;
  customHeader?: "X-API-Key" | "Bearer";
}): Promise<OjanvuJob> {
  if (input.providerId === "ojanvu") {
    return fetchOjanvuJob(input.apiKey, input.jobId);
  }

  const provider = getProvider(input.providerId);
  const baseUrl = (input.providerId === "custom" ? input.customUrl : provider.baseUrl)?.replace(/\/+$/, "");
  if (!baseUrl) throw new Error("Missing provider base URL.");

  const headers: Record<string, string> = {};
  if (input.providerId === "ionq") {
    headers["Authorization"] = `apiKey ${input.apiKey}`;
  } else if (input.providerId === "custom" && input.customHeader === "X-API-Key") {
    headers["X-API-Key"] = input.apiKey;
  } else {
    headers["Authorization"] = `Bearer ${input.apiKey}`;
  }

  const res = await fetch(`${baseUrl}/jobs/${encodeURIComponent(input.jobId)}`, { headers });
  if (!res.ok) throw new Error(`${provider.name} returned HTTP ${res.status}`);
  return (await res.json()) as OjanvuJob;
}

export { extractCounts, ojanvuJobError };
