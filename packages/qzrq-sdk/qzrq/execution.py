"""Unified hardware execution orchestrator for Qzrq."""
import json
from typing import Any, Dict, Optional

from qzrq import __version__
from qzrq.client import QZRQ, ExecutionResult
from qzrq.evidence import build_evidence_record, verify_evidence_integrity


def execute_hardware_workflow(
    client: QZRQ,
    circuit_or_qasm: Any,
    *,
    backend: str = "auto",
    shots: int = 100,
    timeout: float = 300.0,
    evidence_path: Optional[str] = None,
) -> Dict[str, Any]:
    report = client.compile(circuit_or_qasm, backend=backend)
    if not report.success:
        raise RuntimeError(f"Compilation failed: {report.errors}")

    job = client.submit(report.qasm, backend=backend, shots=shots)
    result: ExecutionResult = job.result(timeout=timeout)

    evidence = build_evidence_record(
        sdk_version=__version__,
        provider="ojanvu",
        backend=result.backend,
        job_id=result.job_id,
        qasm_source=report.qasm,
        shots=result.shots,
        counts=result.counts,
        status=job.status,
    )
    if not verify_evidence_integrity(evidence):
        raise RuntimeError("Evidence integrity verification failed.")

    if evidence_path:
        with open(evidence_path, "w", encoding="utf-8") as f:
            json.dump(evidence, f, indent=2)

    return {"result": result, "evidence": evidence}
