import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Eye, EyeOff, Loader2, Play } from "lucide-react";
import { useCircuitStore } from "@/lib/circuit-store";
import { emitQasm } from "@/lib/qasm";
import { OjanvuError, listJobs } from "@/lib/ojanvu-api";
import {
  QUANTUM_PROVIDERS,
  extractCounts,
  getProvider,
  ojanvuJobError,
  pollProviderJob,
  submitToProvider,
  type ProviderId,
} from "@/lib/quantum-providers";

export function HardwarePanel() {
  const model = useCircuitStore((s) => s.model);
  const qasmDraft = useCircuitStore((s) => s.qasmDraft);
  const providerId = useCircuitStore((s) => s.providerId);
  const setProviderId = useCircuitStore((s) => s.setProviderId);
  const customUrl = useCircuitStore((s) => s.customUrl);
  const setCustomUrl = useCircuitStore((s) => s.setCustomUrl);
  const customHeader = useCircuitStore((s) => s.customHeader);
  const setCustomHeader = useCircuitStore((s) => s.setCustomHeader);
  const apiKey = useCircuitStore((s) => s.apiKey);
  const setApiKey = useCircuitStore((s) => s.setApiKey);
  const jobName = useCircuitStore((s) => s.jobName);
  const shots = useCircuitStore((s) => s.shots);
  const setShots = useCircuitStore((s) => s.setShots);
  const deviceId = useCircuitStore((s) => s.deviceId);
  const setDeviceId = useCircuitStore((s) => s.setDeviceId);
  const devices = useCircuitStore((s) => s.devices);
  const activeJob = useCircuitStore((s) => s.activeJob);
  const jobPhase = useCircuitStore((s) => s.jobPhase);
  const jobError = useCircuitStore((s) => s.jobError);
  const history = useCircuitStore((s) => s.history);
  const setJobState = useCircuitStore((s) => s.setJobState);

  const [showKey, setShowKey] = useState(false);
  const pollRef = useRef<number | null>(null);

  const provider = getProvider(providerId);
  const deviceOptions =
    providerId === "ojanvu"
      ? devices.map((d) => ({ id: d.id, name: d.name }))
      : provider.defaultDevices;

  const counts = useMemo(() => (activeJob ? extractCounts(activeJob) : null), [activeJob]);
  const totalCounts = useMemo(
    () => (counts ? Object.values(counts).reduce((a, b) => a + b, 0) : 0),
    [counts],
  );

  useEffect(() => {
    const exportResults = (format: "json" | "csv") => {
    if (!activeJob || !counts) return;
    let content = "";
    let mime = "application/json";
    if (format === "json") {
      content = JSON.stringify(
        {
          id: activeJob.job_id ?? activeJob.id,
          name: activeJob.name,
          status: activeJob.status,
          shots: totalCounts,
          counts,
          probabilities: Object.fromEntries(
            Object.entries(counts).map(([k, v]) => [k, v / (totalCounts || 1)]),
          ),
        },
        null,
        2,
      );
    } else {
      mime = "text/csv";
      const rows = ["bitstring,count,probability"];
      for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
        rows.push(`${k},${v},${(v / (totalCounts || 1)).toFixed(6)}`);
      }
      content = rows.join("\n");
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeJob.name || "qzrq-results"}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return () => {
      if (pollRef.current) window.clearInterval(pollRef.current);
    };
  }, []);

  const handleRun = async () => {
    if (!apiKey.trim()) {
      setJobState({ jobPhase: "error", jobError: `Enter your ${provider.name} API key.` });
      return;
    }
    if (model.ops.length === 0 && !qasmDraft?.trim()) {
      setJobState({ jobPhase: "error", jobError: "Add gates to the circuit first." });
      return;
    }

    if (pollRef.current) window.clearInterval(pollRef.current);
    setJobState({ jobPhase: "submitting", jobError: null });

    try {
      const created = await submitToProvider({
        providerId,
        apiKey: apiKey.trim(),
        circuit: qasmDraft ?? emitQasm(model),
        shots,
        name: jobName.trim() || "planck-bench",
        deviceId: deviceId === "auto" ? null : deviceId,
        customUrl,
        customHeader,
      });

      const id = created.job_id ?? created.id;
      setJobState({ activeJob: created, jobPhase: id ? "polling" : "done" });
      if (!id) return;

      pollRef.current = window.setInterval(async () => {
        try {
          const updated = await pollProviderJob({
            providerId,
            apiKey: apiKey.trim(),
            jobId: id,
            customUrl,
            customHeader,
          });
          const status = (updated.status ?? "").toLowerCase();
          if (status === "completed" || status === "done" || status === "succeeded") {
            if (pollRef.current) window.clearInterval(pollRef.current);
            setJobState({ activeJob: updated, jobPhase: "done", jobError: null });
            if (providerId === "ojanvu") {
              listJobs(apiKey.trim())
                .then((jobs) => setJobState({ history: jobs }))
                .catch(() => {});
            }
          } else if (status === "failed" || status === "error" || status === "cancelled") {
            if (pollRef.current) window.clearInterval(pollRef.current);
            setJobState({
              activeJob: updated,
              jobPhase: "error",
              jobError: ojanvuJobError(updated),
            });
          } else {
            setJobState({ activeJob: updated });
          }
        } catch (err) {
          if (pollRef.current) window.clearInterval(pollRef.current);
          setJobState({
            jobPhase: "error",
            jobError: err instanceof OjanvuError ? err.message : "Polling failed.",
          });
        }
      }, 2000);
    } catch (err) {
      setJobState({
        jobPhase: "error",
        jobError: err instanceof Error ? err.message : "Submission failed.",
      });
    }
  };

  const exportResults = (format: "json" | "csv") => {
    if (!activeJob || !counts) return;
    let content = "";
    let mime = "application/json";
    if (format === "json") {
      content = JSON.stringify(
        {
          id: activeJob.job_id ?? activeJob.id,
          name: activeJob.name,
          status: activeJob.status,
          shots: totalCounts,
          counts,
          probabilities: Object.fromEntries(
            Object.entries(counts).map(([k, v]) => [k, v / (totalCounts || 1)]),
          ),
        },
        null,
        2,
      );
    } else {
      mime = "text/csv";
      const rows = ["bitstring,count,probability"];
      for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
        rows.push(`${k},${v},${(v / (totalCounts || 1)).toFixed(6)}`);
      }
      content = rows.join("\n");
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeJob.name || "qzrq-results"}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside className="lab-scroll flex h-full flex-col gap-4 overflow-y-auto bg-surface p-3">
      <div className="space-y-2.5">
        <h2 className="text-xs font-semibold tracking-wider text-secondary-fg uppercase">
          Run on Hardware
        </h2>

        <select
          value={providerId}
          onChange={(e) => setProviderId(e.target.value as ProviderId)}
          aria-label="Quantum Provider"
          className="ide-input font-medium"
        >
          {QUANTUM_PROVIDERS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        {providerId === "custom" && (
          <div className="space-y-2">
            <input
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://api.example.com/v1"
              aria-label="Custom API Base URL"
              className="ide-input font-mono"
            />
            <select
              value={customHeader}
              onChange={(e) => setCustomHeader(e.target.value as "X-API-Key" | "Bearer")}
              aria-label="Auth Header"
              className="ide-input font-mono"
            >
              <option value="Bearer">Authorization: Bearer</option>
              <option value="X-API-Key">X-API-Key</option>
            </select>
          </div>
        )}

        <div className="relative">
          <input
            type={showKey ? "text" : "password"}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={provider.keyPlaceholder}
            aria-label={`${provider.name} API Key`}
            className="ide-input pr-8 font-mono"
          />
          <button
            type="button"
            onClick={() => setShowKey((v) => !v)}
            className="absolute top-1/2 right-2 -translate-y-1/2 text-muted hover:text-fg"
            aria-label={showKey ? "Hide API key" : "Show API key"}
          >
            {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
            aria-label="Target device"
            className="ide-input font-mono"
          >
            <option value="auto">Auto Device</option>
            {deviceOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1}
            max={100000}
            value={shots}
            onChange={(e) => setShots(Math.max(1, Number(e.target.value) || 1000))}
            aria-label="Shots"
            className="ide-input font-mono"
          />
        </div>

        {jobError && <p className="text-xs text-danger">{jobError}</p>}

        <button
          type="button"
          onClick={handleRun}
          disabled={jobPhase === "submitting" || jobPhase === "polling"}
          className="ide-primary-btn w-full"
        >
          {jobPhase === "submitting" || jobPhase === "polling" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{jobPhase === "submitting" ? "Submitting..." : "Running..."}</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              <span>Run on {provider.name}</span>
            </>
          )}
        </button>
      </div>

      {/* Results */}
      {counts && totalCounts > 0 && (
        <div className="space-y-2 border-t border-line pt-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold tracking-wider text-secondary-fg uppercase">
              Results
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => exportResults("json")}
                className="ide-btn h-6 px-1.5 text-[10px]"
                title="Export JSON"
              >
                <Download className="h-3 w-3" />
                <span>JSON</span>
              </button>
              <button
                type="button"
                onClick={() => exportResults("csv")}
                className="ide-btn h-6 px-1.5 text-[10px]"
                title="Export CSV"
              >
                <Download className="h-3 w-3" />
                <span>CSV</span>
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            {Object.entries(counts)
              .sort((a, b) => b[1] - a[1])
              .map(([bitstring, count]) => {
                const pct = (count / totalCounts) * 100;
                const exportResults = (format: "json" | "csv") => {
    if (!activeJob || !counts) return;
    let content = "";
    let mime = "application/json";
    if (format === "json") {
      content = JSON.stringify(
        {
          id: activeJob.job_id ?? activeJob.id,
          name: activeJob.name,
          status: activeJob.status,
          shots: totalCounts,
          counts,
          probabilities: Object.fromEntries(
            Object.entries(counts).map(([k, v]) => [k, v / (totalCounts || 1)]),
          ),
        },
        null,
        2,
      );
    } else {
      mime = "text/csv";
      const rows = ["bitstring,count,probability"];
      for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
        rows.push(`${k},${v},${(v / (totalCounts || 1)).toFixed(6)}`);
      }
      content = rows.join("\n");
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeJob.name || "qzrq-results"}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
                  <div key={bitstring} className="space-y-0.5">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-fg">|{bitstring}⟩</span>
                      <span className="text-secondary-fg">
                        {count} ({pct.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-raised">
                      <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Recent Jobs */}
      {history.length > 0 && (
        <div className="space-y-1.5 border-t border-line pt-3">
          <h3 className="text-xs font-semibold tracking-wider text-secondary-fg uppercase">
            Recent Jobs
          </h3>
          {history.slice(0, 5).map((job, idx) => (
            <button
              key={job.job_id ?? job.id ?? idx}
              type="button"
              onClick={() => setJobState({ activeJob: job, jobPhase: "done", jobError: null })}
              className="flex w-full items-center justify-between rounded border border-line bg-bg/60 px-2.5 py-1.5 text-left text-xs hover:border-accent/50"
            >
              <span className="truncate font-mono text-fg">{job.name || job.job_id || job.id}</span>
              <span className="font-mono text-[10px] uppercase text-muted">{job.status}</span>
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
