import unittest
from qzrq.evidence import build_evidence_record, verify_evidence_integrity


class TestEvidence(unittest.TestCase):
    def test_synthetic_evidence_integrity(self) -> None:
        rec = build_evidence_record(
            sdk_version="1.0.0",
            provider="ojanvu",
            backend="planck2",
            job_id="fixture-job-001",
            qasm_source="OPENQASM 2.0;\nqreg q[2];\n",
            shots=1000,
            counts={"00": 500, "11": 500},
            status="COMPLETED",
        )
        self.assertTrue(verify_evidence_integrity(rec))
        rec["counts"]["00"] = 999
        self.assertFalse(verify_evidence_integrity(rec))


if __name__ == "__main__":
    unittest.main()
