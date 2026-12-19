import unittest
from qzrq import QZRQ, __version__
from qzrq.cli import main as cli_main


class TestQzrqSdk(unittest.TestCase):
    def test_bell_circuit_and_validation(self) -> None:
        client = QZRQ()
        qc = client.circuit(2).h(0).cx(0, 1).measure_all()
        qasm = qc.to_qasm()
        self.assertIn("h q[0];", qasm)
        self.assertIn("cx q[0], q[1];", qasm)
        res = client.validate(qc)
        self.assertTrue(res["valid"])

    def test_cli_version(self) -> None:
        code = cli_main(["--version"])
        self.assertEqual(code, 0)
        self.assertEqual(__version__, "1.0.0")


if __name__ == "__main__":
    unittest.main()
