import unittest
from qzrq_engine.main import handle_request


class TestQzrqEngine(unittest.TestCase):
    def test_health_and_info(self) -> None:
        h = handle_request({"id": "1", "method": "health"})
        self.assertTrue(h["ok"])
        self.assertEqual(h["result"]["status"], "ready")

        info = handle_request({"id": "2", "method": "info"})
        self.assertTrue(info["ok"])
        self.assertIn("statevector", info["result"]["supported_modes"])


if __name__ == "__main__":
    unittest.main()
