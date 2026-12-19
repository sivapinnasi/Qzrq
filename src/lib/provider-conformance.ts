export type ConformanceStatus = "PASS" | "FAIL" | "SKIPPED" | "UNSUPPORTED" | "INCONCLUSIVE";

export type ConformanceProfileId =
  | "QZRQ-PROVIDER-API-1.0"
  | "QZRQ-BACKEND-CAPABILITIES-1.0"
  | "QZRQ-OPENQASM-2.0"
  | "QZRQ-HARDWARE-EXECUTION-1.0";

export type ConformanceTestResult = {
  testId: string;
  mandatory: boolean;
  status: ConformanceStatus;
  message: string;
};

export type ConformanceReport = {
  schemaVersion: "1.0.0";
  profileId: ConformanceProfileId;
  providerId: string;
  passedCount: number;
  failedCount: number;
  skippedCount: number;
  unsupportedCount: number;
  inconclusiveCount: number;
  certificationLabel: "API Conformant" | "Hardware Execution Verified" | "Incomplete Verification";
  createdAt: string;
  results: ConformanceTestResult[];
};

export const CONFORMANCE_PROFILES: ConformanceProfileId[] = [
  "QZRQ-PROVIDER-API-1.0",
  "QZRQ-BACKEND-CAPABILITIES-1.0",
  "QZRQ-OPENQASM-2.0",
  "QZRQ-HARDWARE-EXECUTION-1.0",
];

export function evaluateConformanceProfile(
  profileId: ConformanceProfileId,
  providerId: string,
  results: ConformanceTestResult[],
): ConformanceReport {
  const passedCount = results.filter((r) => r.status === "PASS").length;
  const failedCount = results.filter((r) => r.status === "FAIL").length;
  const skippedCount = results.filter((r) => r.status === "SKIPPED").length;
  const unsupportedCount = results.filter((r) => r.status === "UNSUPPORTED").length;
  const inconclusiveCount = results.filter((r) => r.status === "INCONCLUSIVE").length;

  const mandatoryIncomplete = results.some(
    (r) => r.mandatory && r.status !== "PASS",
  );

  let certificationLabel: ConformanceReport["certificationLabel"] = "Incomplete Verification";
  if (!mandatoryIncomplete && results.length > 0) {
    certificationLabel =
      profileId === "QZRQ-HARDWARE-EXECUTION-1.0"
        ? "Hardware Execution Verified"
        : "API Conformant";
  }

  return {
    schemaVersion: "1.0.0",
    profileId,
    providerId,
    passedCount,
    failedCount,
    skippedCount,
    unsupportedCount,
    inconclusiveCount,
    certificationLabel,
    createdAt: new Date().toISOString(),
    results,
  };
}
