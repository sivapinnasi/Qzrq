import unittest
from qzrq.conformance import ERROR_CATEGORIES, PROVIDER_REGISTRY, redact_secrets


class TestConformance(unittest.TestCase):
    def test_provider_registry(self) -> None:
        self.assertEqual(len(PROVIDER_REGISTRY), 5)
        self.assertEqual(PROVIDER_REGISTRY["ojanvu"].backend_discovery, "Implemented")
        self.assertIn("AUTHENTICATION_ERROR", ERROR_CATEGORIES)

    def test_redact_secrets(self) -> None:
        msg = "Failed with key oj_live_secret123"
        self.assertEqual(redact_secrets(msg, "oj_live_secret123"), "Failed with key [REDACTED]")


if __name__ == "__main__":
    unittest.main()
