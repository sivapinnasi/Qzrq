import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KeyRound, Play, RefreshCw } from "lucide-react";
import { emitQasm } from "@/lib/qasm";
import { useCircuitStore } from "@/lib/circuit-store";
import {
  extractCounts,
  fetchAccount,
  fetchJob,
  jobError,
  jobIdOf,
  jobStatus,
  listJobs,
  OjanvuError,
  submitCircuit,
  type OjanvuJob,
} from "@/lib/ojanvu-api";

const SHOTS = [100, 500, 1000, 5000, 10000];

export function RunPanel() {
  const apiKey = useCircuitStore((s) => s.apiKey);
  const setApiKey = useCircuitStore((s) => s.setApiKey);
  const jobName = useCircuitStore((s) => s.jobName);
  const setJobName = useCircuitStore((s) => s.setJobName);
  const shots = useCircuitStore((s) => s.shots);
  const setShots = useCircuitStore((s) => s.setShots);
  const deviceId = useCircuitStore((s) => s.deviceId);
  const setDeviceId = useCircuitStore((s) => s.setDeviceId);
  const devices = useCircuitStore((s) => s.devices);
  const devicesError = useCircuitStore((s) => s.devicesError);
  const model = useCircuitStore((s) => s.model);
  const qasmDraft = useCircuitStore((s) => s.qasmDraft);
  const account = useCircuitStore((s) => s.account);
  const accountError = useCircuitStore((s) => s.accountError);
  const setAccount = useCircuitStore((s) => s.setAccount);
  const activeJob = useCircuitStore((s) => s.activeJob);
  const jobPhase = useCircuitStore((s) => s.jobPhase);
  const runError = useCircuitStore((s) => s.jobError);
  const history = useCircuitStore((s) => s.history);
  const setJobState = useCircuitStore((s) => s.setJobState);
  const [showKey, setShowKey] = useState(false);
  const [checking, setChecking] = useState(false);

  const qasm = qasmDraft ?? emitQasm(model);
  const activeId = jobIdOf(activeJob);
  const counts = extractCounts(activeJob);
  const status = jobStatus(activeJob);

  useEffect(() => {
    if (jobPhase !== "polling" || !activeId || !apiKey.trim()) return;
    let stopped = false;
    const poll = async () => {
      try {
        const job = await fetchJob(apiKey.trim(), activeId);
        if (stopped) return;
        const next = jobStatus(job);
        if (next === "COMPLETED") {
          setJobState({ activeJob: job, jobPhase: "done", jobError: null });
          const jobs = await listJobs(apiKey.trim()).catch(() => null);
          if (!stopped && jobs) setJobState({ history: jobs });
          return;
        }
        if (next === "FAILED" || next === "CANCELLED") {
          setJobState({ activeJob: job, jobPhase: "error", jobError: jobError(job) });
          return;
        }
        setJobState({ activeJob: job, jobPhase: "polling", jobError: null });
      } catch (error) {
        if (stopped) return;
        setJobState({
          jobPhase: "error",
          jobError: error instanceof Error ? error.message : "Lost contact with the job.",
        });
      }
    };
    const timer = window.setInterval(() => void poll(), 1600);
    void poll();
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [jobPhase, activeId, apiKey, setJobState]);

  const chart = useMemo(() => {
    if (!counts) return [];
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 12)
      .map(([state, count]) => ({ state, count }));
  }, [counts]);

  async function checkKey() {
    if (!apiKey.trim()) {
      setAccount(null, "Paste the API key from cloud.ojanvu.com.");
      return;
    }
    setChecking(true);
    try {
      const snapshot = await fetchAccount(apiKey.trim());
      setAccount(snapshot, null);
      const jobs = await listJobs(apiKey.trim());
      setJobState({ history: jobs });
    } catch (error) {
      setAccount(null, error instanceof Error ? error.message : "Key was rejected.");
    } finally {
      setChecking(false);
    }
  }

  async function run() {
    if (!apiKey.trim()) {
      setJobState({ jobPhase: "error", jobError: "Add your Ojanvu API key. This bench does not simulate shots." });
      return;
    }
    if (!/measure\s/i.test(qasm)) {
      setJobState({
        jobPhase: "error",
        jobError: "Add at least one measure. Hardware returns counts only for measured wires.",
      });
      return;
    }
    setJobState({ jobPhase: "submitting", jobError: null, activeJob: null });
    try {
      const job = await submitCircuit({
        apiKey: apiKey.trim(),
        name: jobName.trim() || "planck-bench",
        circuit: qasm,
        shots,
        deviceId: deviceId === "auto" ? null : deviceId,
      });
      const id = jobIdOf(job);
      if (!id) throw new OjanvuError("The API accepted the call but did not return a job id.", 200);
      const next = jobStatus(job);
      if (next === "COMPLETED") setJobState({ activeJob: job, jobPhase: "done", jobError: null });
      else if (next === "FAILED" || next === "CANCELLED") {
        setJobState({ activeJob: job, jobPhase: "error", jobError: jobError(job) });
      } else setJobState({ activeJob: job, jobPhase: "polling", jobError: null });
    } catch (error) {
      setJobState({
        jobPhase: "error",
        jobError: error instanceof Error ? error.message : "Submission failed.",
      });
    }
  }

  const busy = jobPhase === "submitting" || jobPhase === "polling";
  const totalCounts = counts ? Object.values(counts).reduce((sum, value) => sum + value, 0) : 0;
  const hidden = counts ? Math.max(0, Object.keys(counts).length - chart.length) : 0;

  return (
    <aside className="flex min-w-0 flex-col gap-3">
      <section className="lab-panel flex flex-col gap-3 p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs tracking-widest text-muted uppercase">Hardware</p>
            <p className="mt-1 text-sm text-fg">Run on Planck via your key</p>
          </div>
          <DevicePill />
        </div>

        <label className="flex flex-col gap-1 text-xs text-muted">
          API key
          <span className="flex gap-1.5">
            <input
              className="field"
              type={showKey ? "text" : "password"}
              autoComplete="off"
              spellCheck={false}
              placeholder="oj_live_…"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              aria-label="Ojanvu API key"
            />
            <button type="button" className="text-btn" onClick={() => setShowKey((value) => !value)}>
              {showKey ? "Hide" : "Show"}
            </button>
          </span>
        </label>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className="text-btn" onClick={() => void checkKey()} disabled={checking}>
            <KeyRound className="size-4" />
            {checking ? "Checking" : "Check key"}
          </button>
          <a className="text-btn" href="https://cloud.ojanvu.com" target="_blank" rel="noreferrer">
            Get a key
          </a>
        </div>
        {account ? (
          <p className="text-sm text-fg">
            {account.label}
            {account.usedShots !== null && account.quotaShots !== null
              ? ` · ${account.usedShots.toLocaleString()} / ${account.quotaShots.toLocaleString()} shots`
              : ""}
          </p>
        ) : null}
        {accountError ? <p className="text-sm text-danger">{accountError}</p> : null}
        {devicesError ? <p className="text-sm text-danger">{devicesError}</p> : null}

        <label className="flex flex-col gap-1 text-xs text-muted">
          Job name
          <input className="field" value={jobName} onChange={(event) => setJobName(event.target.value)} />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-xs text-muted">
            Shots
            <select className="field" value={shots} onChange={(event) => setShots(Number(event.target.value))}>
              {SHOTS.map((value) => (
                <option key={value} value={value}>
                  {value.toLocaleString()}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            Routing
            <select className="field" value={deviceId} onChange={(event) => setDeviceId(event.target.value)}>
              <option value="auto">Auto · lowest queue</option>
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.name} · {device.status ?? "unknown"}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="button" className="primary-btn" onClick={() => void run()} disabled={busy}>
          <Play className="size-4" />
          {jobPhase === "submitting" ? "Dispatching" : jobPhase === "polling" ? "On hardware…" : "Run on hardware"}
        </button>
        <p className="text-xs text-muted">
          POST /v1/jobs on api.ojanvu.com. Counts below are the payload that comes back. Nothing is filled in locally.
        </p>
      </section>

      <section className="lab-panel flex flex-col gap-3 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-xs tracking-widest text-muted uppercase">Result</p>
          {activeId ? <span className="font-mono text-xs text-muted">{activeId}</span> : null}
        </div>
        {busy ? (
          <p className="text-sm text-fg">
            {status || "QUEUED"} · waiting on Planck. Shots are consumed on the device, not estimated here.
          </p>
        ) : null}
        {runError ? <p className="text-sm text-danger">{runError}</p> : null}
        {jobPhase === "done" && counts ? (
          <>
            <p className="text-sm text-muted">
              {totalCounts.toLocaleString()} counts
              {activeJob?.target_device || activeJob?.device_name
                ? ` · ${activeJob.target_device || activeJob.device_name}`
                : ""}
              {typeof activeJob?.execution_time === "number" ? ` · ${activeJob.execution_time.toFixed(3)}s on QPU` : ""}
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ top: 8, right: 4, left: 0, bottom: 24 }}>
                  <XAxis dataKey="state" tick={{ fill: "var(--color-muted)", fontSize: 11 }} interval={0} angle={-35} textAnchor="end" height={48} />
                  <YAxis tick={{ fill: "var(--color-muted)", fontSize: 11 }} width={36} allowDecimals={false} />
                  <Tooltip
                    cursor={{ fill: "var(--color-raised)" }}
                    contentStyle={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-line)",
                      borderRadius: 8,
                      color: "var(--color-fg)",
                    }}
                  />
                  <Bar dataKey="count" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {hidden > 0 ? (
              <p className="text-xs text-muted">Chart shows the 12 strongest states. {hidden} more came back from hardware.</p>
            ) : null}
            <div className="lab-scroll max-h-48 overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-muted">
                  <tr>
                    <th className="py-1 font-medium">State</th>
                    <th className="py-1 text-right font-medium">Counts</th>
                    <th className="py-1 text-right font-medium">Share</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {Object.entries(counts)
                    .sort((a, b) => b[1] - a[1])
                    .map(([state, count]) => (
                      <tr key={state} className="border-t border-line">
                        <td className="py-1.5">{state}</td>
                        <td className="py-1.5 text-right">{count.toLocaleString()}</td>
                        <td className="py-1.5 text-right">
                          {totalCounts ? `${((count / totalCounts) * 100).toFixed(1)}%` : "—"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
        {jobPhase === "done" && !counts ? (
          <pre className="lab-scroll max-h-64 overflow-auto font-mono text-xs text-muted">
            {JSON.stringify(activeJob, null, 2)}
          </pre>
        ) : null}
        {jobPhase === "idle" ? (
          <p className="text-sm text-muted">No hardware result yet. A blank chart is intentional until Planck returns shots.</p>
        ) : null}
      </section>

      <JobHistory
        jobs={history}
        onOpen={async (job) => {
          const id = jobIdOf(job);
          if (!id || !apiKey.trim()) return;
          try {
            const full = await fetchJob(apiKey.trim(), id);
            const next = jobStatus(full);
            if (next === "FAILED" || next === "CANCELLED") {
              setJobState({ activeJob: full, jobPhase: "error", jobError: jobError(full) });
            } else if (next === "COMPLETED") {
              setJobState({ activeJob: full, jobPhase: "done", jobError: null });
            } else setJobState({ activeJob: full, jobPhase: "polling", jobError: null });
          } catch (error) {
            setJobState({
              jobPhase: "error",
              jobError: error instanceof Error ? error.message : "Could not load that job.",
            });
          }
        }}
        onRefresh={() => void checkKey()}
      />
    </aside>
  );
}

function DevicePill() {
  const devices = useCircuitStore((s) => s.devices);
  const error = useCircuitStore((s) => s.devicesError);
  const device = devices[0];
  if (!device && !error) return <span className="font-mono text-xs text-muted">Contacting QPU…</span>;
  if (!device) return <span className="font-mono text-xs text-danger">Devices offline</span>;
  const online = (device.status || "").toUpperCase() === "ONLINE";
  return (
    <span className="rounded-full border border-line bg-bg px-2.5 py-1 font-mono text-xs text-fg">
      <span className={online ? "text-accent" : "text-danger"}>{device.status ?? "UNKNOWN"}</span>
      {" · "}
      {device.device_model ?? device.name}
      {device.qubits ? ` · ${device.qubits}q` : ""}
    </span>
  );
}

function JobHistory({
  jobs,
  onOpen,
  onRefresh,
}: {
  jobs: OjanvuJob[];
  onOpen: (job: OjanvuJob) => void;
  onRefresh: () => void;
}) {
  return (
    <section className="lab-panel p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-mono text-xs tracking-widest text-muted uppercase">Your jobs</p>
        <button type="button" className="icon-btn" aria-label="Refresh jobs" onClick={onRefresh}>
          <RefreshCw className="size-4" />
        </button>
      </div>
      {jobs.length === 0 ? (
        <p className="text-sm text-muted">Job history loads after the key checks out.</p>
      ) : (
        <ul className="flex flex-col">
          {jobs.slice(0, 8).map((job) => {
            const id = jobIdOf(job);
            return (
              <li key={id || job.name} className="border-t border-line">
                <button type="button" className="flex w-full items-center justify-between gap-2 py-2 text-left" onClick={() => onOpen(job)}>
                  <span className="min-w-0">
                    <span className="block truncate text-sm">{job.name || "untitled"}</span>
                    <span className="block truncate font-mono text-xs text-muted">{id}</span>
                  </span>
                  <span className="font-mono text-xs text-accent">{jobStatus(job) || "—"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
