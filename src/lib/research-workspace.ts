import { compareDistributions, type DistributionComparison } from "./experiment-comparison.ts";

export type ResearchProject = {
  id: string;
  name: string;
  objective: string;
  createdAt: string;
  status: "active" | "archived";
};

export type CircuitRevision = {
  revisionId: string;
  qasmSource: string;
  circuitHash: string;
  qubits: number;
  gateCount: number;
  createdAt: string;
};

export type ResearchExperiment = {
  experimentId: string;
  projectId: string;
  name: string;
  revisionId: string;
  circuitHash: string;
  provider: string;
  backend: string;
  shots: number;
  jobId: string | null;
  counts: Record<string, number> | null;
  createdAt: string;
};

export function createProject(name: string, objective: string): ResearchProject {
  return {
    id: `proj-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    name,
    objective,
    createdAt: new Date().toISOString(),
    status: "active",
  };
}

export function createCircuitRevision(input: {
  qasmSource: string;
  circuitHash: string;
  qubits: number;
  gateCount: number;
}): CircuitRevision {
  return {
    revisionId: `rev-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    qasmSource: input.qasmSource,
    circuitHash: input.circuitHash,
    qubits: input.qubits,
    gateCount: input.gateCount,
    createdAt: new Date().toISOString(),
  };
}

export function createExperiment(input: {
  projectId: string;
  name: string;
  revision: CircuitRevision;
  provider: string;
  backend: string;
  shots: number;
  jobId?: string | null;
  counts?: Record<string, number> | null;
}): ResearchExperiment {
  return {
    experimentId: `exp-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    projectId: input.projectId,
    name: input.name,
    revisionId: input.revision.revisionId,
    circuitHash: input.revision.circuitHash,
    provider: input.provider,
    backend: input.backend,
    shots: input.shots,
    jobId: input.jobId ?? null,
    counts: input.counts ?? null,
    createdAt: new Date().toISOString(),
  };
}

export function compareExperiments(
  a: ResearchExperiment,
  b: ResearchExperiment,
): { compatible: boolean; warnings: string[]; metrics: DistributionComparison | null } {
  const warnings: string[] = [];
  if (a.circuitHash !== b.circuitHash) {
    warnings.push("Experiments use different circuit revisions.");
  }
  if (a.shots !== b.shots) {
    warnings.push(`Shot counts differ (${a.shots} vs ${b.shots}).`);
  }
  if (!a.counts || !b.counts) {
    return { compatible: false, warnings: [...warnings, "Missing measurement counts."], metrics: null };
  }
  return {
    compatible: warnings.length === 0,
    warnings,
    metrics: compareDistributions(a.counts, b.counts),
  };
}
