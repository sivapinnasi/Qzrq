"""Qzrq Python SDK client, OpenQASM 2.0 circuit builder, and hardware job lifecycle."""
import json
import math
import os
import time
import urllib.request
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional


def normalize_status(raw: Optional[str]) -> str:
    s = (raw or "").strip().lower()
    if s in ("completed", "done", "succeeded"):
        return "COMPLETED"
    if s in ("running", "in_progress", "executing"):
        return "RUNNING"
    if s in ("queued", "pending", "validating"):
        return "QUEUED"
    if s in ("cancelled", "canceled"):
        return "CANCELLED"
    if s in ("timed_out", "timeout"):
        return "TIMED_OUT"
    if s in ("failed", "error"):
        return "FAILED"
    return "SUBMITTED"


@dataclass
class ValidationResult:
    success: bool
    errors: List[str] = field(default_factory=list)


@dataclass
class CompilationReport:
    success: bool
    backend: str
    qasm: str
    errors: List[str] = field(default_factory=list)
    warnings: List[str] = field(default_factory=list)


@dataclass
class ExecutionResult:
    job_id: str
    backend: str
    shots: int
    counts: Dict[str, int]
    probabilities: Dict[str, float]
    shannon_entropy: float


class ExecutionJob:
    def __init__(
        self,
        client: "QZRQ",
        job_id: str,
        backend: str,
        status: str = "SUBMITTED",
        raw_status: Optional[str] = None,
    ) -> None:
        self._client = client
        self.id = job_id
        self.backend = backend
        self.status = status
        self.raw_status = raw_status
        self._raw_payload: Dict[str, Any] = {}

    def refresh(self) -> str:
        payload = self._client.get_job(self.id)
        self._raw_payload = payload
        self.raw_status = payload.get("status")
        self.status = normalize_status(self.raw_status)
        return self.status

    def result(self, timeout: float = 300.0, poll_interval: float = 2.0) -> ExecutionResult:
        deadline = time.monotonic() + timeout
        while True:
            self.refresh()
            if self.status == "COMPLETED":
                counts = (
                    self._raw_payload.get("counts")
                    or (self._raw_payload.get("result_data") or {}).get("counts")
                    or (self._raw_payload.get("result") or {}).get("counts")
                    or {}
                )
                total = sum(int(v) for v in counts.values()) or 1
                probs = {k: int(v) / total for k, v in counts.items()}
                entropy = -sum(p * math.log2(p) for p in probs.values() if p > 0)
                return ExecutionResult(
                    job_id=self.id,
                    backend=self.backend,
                    shots=int(self._raw_payload.get("shots") or total),
                    counts={str(k): int(v) for k, v in counts.items()},
                    probabilities=probs,
                    shannon_entropy=entropy,
                )
            if self.status in ("FAILED", "CANCELLED", "TIMED_OUT"):
                err = self._raw_payload.get("error") or f"Job ended with status {self.status}"
                raise RuntimeError(err)
            if time.monotonic() >= deadline:
                raise TimeoutError(f"Job {self.id} timed out after {timeout}s")
            time.sleep(poll_interval)


class Circuit:
    def __init__(self, qubits: int) -> None:
        if qubits < 1:
            raise ValueError("Circuit must have at least 1 qubit.")
        self.qubits = qubits
        self._ops: List[str] = []

    def h(self, q: int) -> "Circuit":
        self._ops.append(f"h q[{q}];")
        return self

    def x(self, q: int) -> "Circuit":
        self._ops.append(f"x q[{q}];")
        return self

    def y(self, q: int) -> "Circuit":
        self._ops.append(f"y q[{q}];")
        return self

    def z(self, q: int) -> "Circuit":
        self._ops.append(f"z q[{q}];")
        return self

    def cx(self, control: int, target: int) -> "Circuit":
        if control == target:
            raise ValueError("Control and target qubits must be distinct.")
        self._ops.append(f"cx q[{control}], q[{target}];")
        return self

    def measure_all(self) -> "Circuit":
        for q in range(self.qubits):
            self._ops.append(f"measure q[{q}] -> c[{q}];")
        return self

    def to_qasm(self) -> str:
        header = [
            "OPENQASM 2.0;",
            'include "qelib1.inc";',
            f"qreg q[{self.qubits}];",
            f"creg c[{self.qubits}];",
        ]
        return "\n".join(header + self._ops) + "\n"


class QZRQ:
    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: str = "https://api.ojanvu.com",
    ) -> None:
        self._api_key = api_key or os.environ.get("OJANVU_API_KEY", "")
        self.base_url = base_url.rstrip("/")

    def _request(self, path: str, method: str = "GET", body: Optional[Dict[str, Any]] = None) -> Any:
        headers: Dict[str, str] = {}
        data: Optional[bytes] = None
        if body is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(body).encode("utf-8")
        if self._api_key:
            headers["X-API-Key"] = self._api_key
        req = urllib.request.Request(f"{self.base_url}{path}", data=data, headers=headers, method=method)
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def circuit(self, qubits: int) -> Circuit:
        return Circuit(qubits)

    def validate(self, qasm_or_circuit: Any) -> ValidationResult:
        qasm = (
            qasm_or_circuit.to_qasm()
            if isinstance(qasm_or_circuit, Circuit)
            else str(qasm_or_circuit)
        )
        errors: List[str] = []
        if "OPENQASM 2.0;" not in qasm:
            errors.append("Missing 'OPENQASM 2.0;' header.")
        if "qreg " not in qasm:
            errors.append("Missing 'qreg' declaration.")
        return ValidationResult(success=len(errors) == 0, errors=errors)

    def backends(self) -> List[Dict[str, Any]]:
        res = self._request("/v1/devices")
        if isinstance(res, list):
            return res
        return res.get("devices", [])

    def backend(self, backend_id: str) -> Optional[Dict[str, Any]]:
        for b in self.backends():
            if b.get("id") == backend_id or b.get("name") == backend_id:
                return b
        return None

    def compile(self, qasm_or_circuit: Any, backend: str = "auto") -> CompilationReport:
        qasm = (
            qasm_or_circuit.to_qasm()
            if isinstance(qasm_or_circuit, Circuit)
            else str(qasm_or_circuit)
        )
        val = self.validate(qasm)
        return CompilationReport(
            success=val.success,
            backend=backend,
            qasm=qasm,
            errors=val.errors,
        )

    def get_job(self, job_id: str) -> Dict[str, Any]:
        if not self._api_key:
            raise RuntimeError("API key is required.")
        return self._request(f"/v1/jobs/{job_id}")

    def submit(
        self,
        qasm_or_circuit: Any,
        backend: Optional[str] = None,
        shots: int = 1000,
        name: str = "qzrq-sdk-job",
    ) -> ExecutionJob:
        if not self._api_key:
            raise RuntimeError("API key is required. Set OJANVU_API_KEY or pass api_key=...")
        qasm = (
            qasm_or_circuit.to_qasm()
            if isinstance(qasm_or_circuit, Circuit)
            else str(qasm_or_circuit)
        )
        payload: Dict[str, Any] = {"name": name, "circuit": qasm, "shots": shots}
        if backend and backend != "auto":
            payload["device_id"] = backend
        res = self._request("/v1/jobs", method="POST", body=payload)
        job_id = res.get("job_id") or res.get("id") or ""
        return ExecutionJob(
            client=self,
            job_id=job_id,
            backend=backend or "auto",
            status=normalize_status(res.get("status")),
            raw_status=res.get("status"),
        )
