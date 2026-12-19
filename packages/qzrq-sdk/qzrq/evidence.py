"""Versioned hardware execution evidence and SHA-256 integrity verification."""
import hashlib
import json
from datetime import datetime, timezone
from typing import Any, Dict


def compute_evidence_hash(payload: Dict[str, Any]) -> str:
    clean = {k: v for k, v in payload.items() if k != "integrity_hash"}
    canonical = json.dumps(clean, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(canonical).hexdigest()


def build_evidence_record(
    *,
    sdk_version: str,
    provider: str,
    backend: str,
    job_id: str,
    qasm_source: str,
    shots: int,
    counts: Dict[str, int],
    status: str,
) -> Dict[str, Any]:
    record: Dict[str, Any] = {
        "schema_version": "1.0.0",
        "sdk_version": sdk_version,
        "provider": provider,
        "backend": backend,
        "job_id": job_id,
        "circuit_hash": hashlib.sha256(qasm_source.encode("utf-8")).hexdigest(),
        "shots": shots,
        "actual_shots": sum(counts.values()),
        "counts": counts,
        "status": status,
        "retrieved_at": datetime.now(timezone.utc).isoformat(),
    }
    record["integrity_hash"] = compute_evidence_hash(record)
    return record


def verify_evidence_integrity(record: Dict[str, Any]) -> bool:
    expected = record.get("integrity_hash")
    if not expected:
        return False
    return compute_evidence_hash(record) == expected
