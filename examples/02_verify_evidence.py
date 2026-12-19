"""Example 02: Build and verify a SHA-256 execution evidence record."""
from qzrq.evidence import build_evidence_record, verify_evidence_integrity

record = build_evidence_record(
    sdk_version="1.0.0",
    provider="ojanvu",
    backend="alpha",
    job_id="oj_job_02a409b381f14287",
    qasm_source="OPENQASM 2.0;\ninclude \"qelib1.inc\";\nqreg q[2];\ncreg c[2];\nh q[0];\ncx q[0], q[1];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\n",
    shots=100,
    counts={"11": 60, "00": 40},
    status="COMPLETED",
)

print("Integrity verified:", verify_evidence_integrity(record))
print("Integrity hash:", record["integrity_hash"])
