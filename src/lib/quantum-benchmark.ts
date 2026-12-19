import { analyzeMeasurements } from "./experiment-analytics.ts";
import { compareDistributions } from "./experiment-comparison.ts";

export type BenchmarkWorkload = {
  id: string;
  version: string;
  name: string;
  description: string;
  qubits: number;
  qasm: string;
  defaultShots: number;
};

export type BenchmarkExecution = {
  runId: string;
  provider: string;
  backend: string;
  jobId: string | null;
  status: "COMPLETED" | "FAILED" | "CANCELLED" | "TIMED_OUT";
  shots: number;
  counts: Record<string, number> | null;
};

export type BenchmarkReport = {
  workloadId: string;
  workloadVersion: string;
  totalRuns: number;
  completedRuns: number;
  failedRuns: number;
  completionRate: number;
  meanEntropy: number | null;
  crossRunTvd: number | null;
};

export const BUILTIN_BENCHMARK_WORKLOADS: BenchmarkWorkload[] = [
  {
    id: "bell-state-readout",
    version: "1.0.0",
    name: "Bell State Readout",
    description: "2-qubit Bell pair (H + CX) for entangling gate and readout benchmarking.",
    qubits: 2,
    qasm: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[2];\ncreg c[2];\nh q[0];\ncx q[0], q[1];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\n`,
    defaultShots: 1000,
  },
  {
    id: "ghz-3-entanglement",
    version: "1.0.0",
    name: "GHZ-3 Entanglement",
    description: "3-qubit GHZ state for multi-qubit entangling depth benchmarking.",
    qubits: 3,
    qasm: `OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[3];\ncreg c[3];\nh q[0];\ncx q[0], q[1];\ncx q[1], q[2];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\nmeasure q[2] -> c[2];\n`,
    defaultShots: 1000,
  },
];

export function evaluateBenchmarkRun(
  workload: BenchmarkWorkload,
  executions: BenchmarkExecution[],
): BenchmarkReport {
  const totalRuns = executions.length;
  const completed = executions.filter((e) => e.status === "COMPLETED" && e.counts);
  const completedRuns = completed.length;
  const failedRuns = totalRuns - completedRuns;
  const completionRate = totalRuns > 0 ? completedRuns / totalRuns : 0;

  let meanEntropy: number | null = null;
  if (completedRuns > 0) {
    const entropies = completed.map((e) => analyzeMeasurements(e.counts!, e.shots).shannonEntropy);
    meanEntropy = entropies.reduce((a, b) => a + b, 0) / entropies.length;
  }

  let crossRunTvd: number | null = null;
  if (completedRuns >= 2) {
    crossRunTvd = compareDistributions(completed[0]!.counts!, completed[1]!.counts!).totalVariationDistance;
  }

  return {
    workloadId: workload.id,
    workloadVersion: workload.version,
    totalRuns,
    completedRuns,
    failedRuns,
    completionRate,
    meanEntropy,
    crossRunTvd,
  };
}
