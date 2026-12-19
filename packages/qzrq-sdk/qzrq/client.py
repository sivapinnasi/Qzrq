"""Qzrq Python SDK client and OpenQASM 2.0 circuit builder."""
import json
import os
import urllib.request
from typing import Any, Dict, List, Optional


class Circuit:
    def __init__(self, qubits: int) -> None:
        if qubits < 1:
            raise ValueError("Circuit must have at least 1 qubit.")
        self.qubits = qubits
        self._ops: List[str] = []

    def h(self, q: int) -> "Circuit":
        self._ops.append(f"h q[{q}];")
        return self

    def x(self, q: int) -> "Circuit":
        self._ops.append(f"x q[{q}];")
        return self

    def y(self, q: int) -> "Circuit":
        self._ops.append(f"y q[{q}];")
        return self

    def z(self, q: int) -> "Circuit":
        self._ops.append(f"z q[{q}];")
        return self

    def cx(self, control: int, target: int) -> "Circuit":
        if control == target:
            raise ValueError("Control and target qubits must be distinct.")
        self._ops.append(f"cx q[{control}], q[{target}];")
        return self

    def measure_all(self) -> "Circuit":
        for q in range(self.qubits):
            self._ops.append(f"measure q[{q}] -> c[{q}];")
        return self

    def to_qasm(self) -> str:
        header = [
            "OPENQASM 2.0;",
            'include "qelib1.inc";',
            f"qreg q[{self.qubits}];",
            f"creg c[{self.qubits}];",
        ]
        return "\n".join(header + self._ops) + "\n"


class QZRQ:
    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: str = "https://api.ojanvu.com",
    ) -> None:
        self._api_key = api_key or os.environ.get("OJANVU_API_KEY", "")
        self.base_url = base_url.rstrip("/")

    def circuit(self, qubits: int) -> Circuit:
        return Circuit(qubits)

    def validate(self, qasm_or_circuit: Any) -> Dict[str, Any]:
        qasm = (
            qasm_or_circuit.to_qasm()
            if isinstance(qasm_or_circuit, Circuit)
            else str(qasm_or_circuit)
        )
        errors: List[str] = []
        if "OPENQASM 2.0;" not in qasm:
            errors.append("Missing 'OPENQASM 2.0;' header.")
        if "qreg " not in qasm:
            errors.append("Missing 'qreg' declaration.")
        return {"valid": len(errors) == 0, "errors": errors}

    def submit(
        self,
        qasm_or_circuit: Any,
        backend: Optional[str] = None,
        shots: int = 1000,
        name: str = "qzrq-sdk-job",
    ) -> Dict[str, Any]:
        if not self._api_key:
            raise RuntimeError("API key is required. Set OJANVU_API_KEY or pass api_key=...")
        qasm = (
            qasm_or_circuit.to_qasm()
            if isinstance(qasm_or_circuit, Circuit)
            else str(qasm_or_circuit)
        )
        payload: Dict[str, Any] = {"name": name, "circuit": qasm, "shots": shots}
        if backend:
            payload["device_id"] = backend
        req = urllib.request.Request(
            f"{self.base_url}/v1/jobs",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "X-API-Key": self._api_key},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
