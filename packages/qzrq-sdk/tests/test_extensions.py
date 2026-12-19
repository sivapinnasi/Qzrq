import unittest
from typing import Any, Dict, List
from qzrq.extensions import ExtensionRegistry, QuantumProvider, validate_manifest


class _FixtureProvider(QuantumProvider):
    provider_id = "fixture-provider"
    provider_name = "Fixture Provider"

    def authenticate(self, credentials: Dict[str, str]) -> bool:
        return bool(credentials.get("api_key"))

    def list_backends(self) -> List[Dict[str, Any]]:
        return []

    def get_backend(self, backend_id: str) -> Dict[str, Any]:
        return {"id": backend_id}

    def submit(self, circuit: str, backend: str, shots: int) -> Dict[str, Any]:
        return {"job_id": "fixture-001"}

    def get_job(self, job_id: str) -> Dict[str, Any]:
        return {"job_id": job_id, "status": "COMPLETED"}

    def get_result(self, job_id: str) -> Dict[str, Any]:
        return {"counts": {}}


class TestExtensions(unittest.TestCase):
    def test_registry_and_manifest(self) -> None:
        reg = ExtensionRegistry()
        reg.register(_FixtureProvider())
        self.assertEqual(reg.list_providers(), ["fixture-provider"])
        with self.assertRaises(ValueError):
            reg.register(_FixtureProvider())

        valid = {
            "manifest_version": "1.0",
            "provider_id": "fixture-provider",
            "provider_name": "Fixture Provider",
            "extension_version": "1.0.0",
            "qzrq_api_version": "1.0",
            "supported_formats": ["openqasm2"],
        }
        self.assertEqual(validate_manifest(valid), [])
        self.assertTrue(len(validate_manifest({})) > 0)


if __name__ == "__main__":
    unittest.main()
