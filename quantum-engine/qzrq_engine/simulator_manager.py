"""Simulator manager for Qiskit Aer (statevector, shots, density) and Stim."""
import math
from typing import Any, Dict, List


def get_engine_info() -> Dict[str, Any]:
    aer_available = False
    stim_available = False
    try:
        import qiskit_aer  # noqa: F401
        aer_available = True
    except ImportError:
        pass
    try:
        import stim  # noqa: F401
        stim_available = True
    except ImportError:
        pass
    return {
        "aer_available": aer_available,
        "stim_available": stim_available,
        "supported_modes": ["statevector", "shots", "density_matrix", "stabilizer"],
    }


def _build_qiskit_circuit(ir: Dict[str, Any], include_measurements: bool = True) -> Any:
    from qiskit import QuantumCircuit

    qregs = ir.get("qregs", [])
    n_qubits = sum(r.get("size", 0) for r in qregs) or 1
    qc = QuantumCircuit(n_qubits, n_qubits)

    for op in sorted(ir.get("ops", []), key=lambda o: o.get("column", 0)):
        gate = op.get("gate", "").lower()
        targets: List[int] = op.get("targets", [])
        controls: List[int] = op.get("controls", [])
        params: List[float] = op.get("params", [])

        if gate == "id":
            qc.id(targets[0])
        elif gate == "h":
            qc.h(targets[0])
        elif gate == "x":
            qc.x(targets[0])
        elif gate == "y":
            qc.y(targets[0])
        elif gate == "z":
            qc.z(targets[0])
        elif gate == "s":
            qc.s(targets[0])
        elif gate == "sdg":
            qc.sdg(targets[0])
        elif gate == "t":
            qc.t(targets[0])
        elif gate == "tdg":
            qc.tdg(targets[0])
        elif gate == "sx":
            qc.sx(targets[0])
        elif gate == "sxdg":
            qc.sxdg(targets[0])
        elif gate == "rx":
            qc.rx(params[0], targets[0])
        elif gate == "ry":
            qc.ry(params[0], targets[0])
        elif gate == "rz":
            qc.rz(params[0], targets[0])
        elif gate in ("p", "u1"):
            qc.p(params[0], targets[0])
        elif gate == "u2":
            qc.u(math.pi / 2, params[0], params[1], targets[0])
        elif gate == "u3":
            qc.u(params[0], params[1], params[2], targets[0])
        elif gate == "cx":
            qc.cx(controls[0], targets[0])
        elif gate == "cz":
            qc.cz(controls[0], targets[0])
        elif gate == "swap":
            qc.swap(targets[0], targets[1])
        elif gate in ("cp", "cu1"):
            qc.cp(params[0], controls[0], targets[0])
        elif gate == "crz":
            qc.crz(params[0], controls[0], targets[0])
        elif gate == "rzz":
            qc.rzz(params[0], targets[0], targets[1])
        elif gate == "measure" and include_measurements:
            qc.measure(targets[0], targets[0])
        elif gate != "measure":
            raise ValueError(f"Unsupported gate '{gate}' in operation {op.get('id')}")

    return qc


def run_simulation(params: Dict[str, Any]) -> Dict[str, Any]:
    ir = params.get("ir")
    if not ir:
        raise ValueError("Missing 'ir' payload.")

    mode = params.get("mode", "shots")
    shots = int(params.get("shots", 1000))
    seed = params.get("seed")
    n_qubits = sum(r.get("size", 0) for r in ir.get("qregs", [])) or 1

    if mode in ("statevector", "density_matrix") and n_qubits > 16:
        raise MemoryError(f"Statevector/density simulation capped at 16 qubits (got {n_qubits}).")

    if mode == "stabilizer":
        try:
            import stim
        except ImportError as exc:
            raise RuntimeError("Stim is not installed. Run: pip install stim") from exc

        circuit = stim.Circuit()
        for op in sorted(ir.get("ops", []), key=lambda o: o.get("column", 0)):
            g = op.get("gate", "").upper()
            t = op.get("targets", [])
            c = op.get("controls", [])
            if g in ("H", "X", "Y", "Z", "S"):
                circuit.append(g, t)
            elif g == "CX":
                circuit.append("CNOT", [c[0], t[0]])
            elif g == "CZ":
                circuit.append("CZ", [c[0], t[0]])
            elif g == "SWAP":
                circuit.append("SWAP", t)
            elif g == "MEASURE":
                circuit.append("M", t)
            elif g != "ID":
                raise ValueError(f"Gate '{g}' is not supported by Stim stabilizer simulator.")
        sampler = circuit.compile_sampler(seed=seed)
        samples = sampler.sample(shots=shots)
        counts: Dict[str, int] = {}
        for row in samples:
            bits = "".join("1" if b else "0" for b in row)
            counts[bits] = counts.get(bits, 0) + 1
        return {"mode": mode, "shots": shots, "counts": counts}

    try:
        from qiskit_aer import AerSimulator
    except ImportError as exc:
        raise RuntimeError("Qiskit Aer is not installed. Run: pip install qiskit qiskit-aer") from exc

    if mode == "statevector":
        qc = _build_qiskit_circuit(ir, include_measurements=False)
        qc.save_statevector()
        sim = AerSimulator(method="statevector")
        res = sim.run(qc, seed_simulator=seed).result()
        sv = res.get_statevector(qc).data
        probs = {
            format(i, f"0{n_qubits}b"): float(abs(amp) ** 2)
            for i, amp in enumerate(sv)
            if abs(amp) ** 2 > 1e-12
        }
        return {
            "mode": mode,
            "statevector": [[float(a.real), float(a.imag)] for a in sv],
            "probabilities": probs,
        }

    qc = _build_qiskit_circuit(ir, include_measurements=True)
    if not any(op.get("gate") == "measure" for op in ir.get("ops", [])):
        qc.measure_all(add_bits=False)
    sim = AerSimulator()
    res = sim.run(qc, shots=shots, seed_simulator=seed).result()
    counts = {str(k): int(v) for k, v in res.get_counts().items()}
    total = sum(counts.values()) or 1
    probs = {k: v / total for k, v in counts.items()}
    return {"mode": mode, "shots": shots, "counts": counts, "probabilities": probs}
