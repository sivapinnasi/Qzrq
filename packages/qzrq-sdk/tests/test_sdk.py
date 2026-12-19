import unittest
from qzrq import QZRQ, __version__
from qzrq.cli import main as cli_main
from qzrq.client import normalize_status


class TestQzrqSdk(unittest.TestCase):
    def test_bell_circuit_validate_and_compile(self) -> None:
        client = QZRQ()
        qc = client.circuit(2).h(0).cx(0, 1).measure_all()
        res = client.validate(qc)
        self.assertTrue(res.success)
        rep = client.compile(qc, backend="auto")
        self.assertTrue(rep.success)
        self.assertIn("cx q[0], q[1];", rep.qasm)

    def test_status_normalization(self) -> None:
        self.assertEqual(normalize_status("done"), "COMPLETED")
        self.assertEqual(normalize_status("pending"), "QUEUED")
        self.assertEqual(normalize_status("in_progress"), "RUNNING")
        self.assertEqual(normalize_status("error"), "FAILED")

    def test_cli_version(self) -> None:
        code = cli_main(["--version"])
        self.assertEqual(code, 0)
        self.assertEqual(__version__, "1.0.0")


if __name__ == "__main__":
    unittest.main()
