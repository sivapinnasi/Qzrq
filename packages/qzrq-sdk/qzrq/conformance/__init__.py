"""Qzrq Provider Conformance Framework."""
from dataclasses import dataclass
from typing import Dict

ERROR_CATEGORIES = (
    "AUTHENTICATION_ERROR",
    "BACKEND_UNAVAILABLE",
    "CAPABILITY_MISMATCH",
    "COMPILATION_ERROR",
    "SUBMISSION_ERROR",
    "NETWORK_ERROR",
    "JOB_FAILED",
    "RESULT_PARSING_ERROR",
    "TIMEOUT",
    "UNSUPPORTED_OPERATION",
)


@dataclass
class ProviderCapabilities:
    provider_id: str
    authentication: str
    backend_discovery: str
    submission: str
    job_polling: str
    result_retrieval: str
    cancellation: str


PROVIDER_REGISTRY: Dict[str, ProviderCapabilities] = {
    "ojanvu": ProviderCapabilities("ojanvu", "Implemented", "Implemented", "Implemented", "Implemented", "Implemented", "Unsupported"),
    "ibm": ProviderCapabilities("ibm", "Implemented", "Preset", "Implemented", "Implemented", "Implemented", "Unsupported"),
    "ionq": ProviderCapabilities("ionq", "Implemented", "Preset", "Implemented", "Implemented", "Implemented", "Unsupported"),
    "rigetti": ProviderCapabilities("rigetti", "Implemented", "Preset", "Implemented", "Implemented", "Implemented", "Unsupported"),
    "custom": ProviderCapabilities("custom", "Configurable", "Default", "Implemented", "Implemented", "Implemented", "Unsupported"),
}


def redact_secrets(text: str, secret: str) -> str:
    if not secret:
        return text
    return text.replace(secret, "[REDACTED]")
