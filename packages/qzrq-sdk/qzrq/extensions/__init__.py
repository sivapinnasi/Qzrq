"""Qzrq Third-Party Provider Extension SDK."""
from abc import ABC, abstractmethod
from typing import Any, Dict, List


class QuantumProvider(ABC):
    provider_id: str = ""
    provider_name: str = ""
    extension_version: str = "1.0.0"

    @abstractmethod
    def authenticate(self, credentials: Dict[str, str]) -> bool:
        ...

    @abstractmethod
    def list_backends(self) -> List[Dict[str, Any]]:
        ...

    @abstractmethod
    def get_backend(self, backend_id: str) -> Dict[str, Any]:
        ...

    @abstractmethod
    def submit(self, circuit: str, backend: str, shots: int) -> Dict[str, Any]:
        ...

    @abstractmethod
    def get_job(self, job_id: str) -> Dict[str, Any]:
        ...

    @abstractmethod
    def get_result(self, job_id: str) -> Dict[str, Any]:
        ...


REQUIRED_MANIFEST_FIELDS = (
    "manifest_version",
    "provider_id",
    "provider_name",
    "extension_version",
    "qzrq_api_version",
    "supported_formats",
)


def validate_manifest(manifest: Dict[str, Any]) -> List[str]:
    errors: List[str] = []
    for field in REQUIRED_MANIFEST_FIELDS:
        if not manifest.get(field):
            errors.append(f"Missing required manifest field: {field}")
    return errors


class ExtensionRegistry:
    def __init__(self) -> None:
        self._providers: Dict[str, QuantumProvider] = {}

    def register(self, provider: QuantumProvider) -> None:
        if not provider.provider_id:
            raise ValueError("Provider must define provider_id.")
        if provider.provider_id in self._providers:
            raise ValueError(f"Duplicate provider_id: {provider.provider_id}")
        self._providers[provider.provider_id] = provider

    def get(self, provider_id: str) -> QuantumProvider:
        if provider_id not in self._providers:
            raise KeyError(f"Provider not registered: {provider_id}")
        return self._providers[provider_id]

    def list_providers(self) -> List[str]:
        return list(self._providers.keys())
