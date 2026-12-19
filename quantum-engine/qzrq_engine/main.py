"""JSON-Lines protocol & persistent stdin/stdout engine loop for Qzrq."""
import json
import sys
import time
import traceback
from typing import Any, Dict

from qzrq_engine import __version__
from qzrq_engine.simulator_manager import get_engine_info, run_simulation


def _write_response(payload: Dict[str, Any]) -> None:
    sys.stdout.write(json.dumps(payload) + "\n")
    sys.stdout.flush()


def handle_request(req: Dict[str, Any]) -> Dict[str, Any]:
    req_id = req.get("id", "unknown")
    method = req.get("method", "")
    params = req.get("params", {}) or {}

    if method == "health":
        return {"id": req_id, "ok": True, "result": {"status": "ready", "version": __version__}}

    if method == "info":
        return {"id": req_id, "ok": True, "result": get_engine_info()}

    if method == "simulate":
        t0 = time.perf_counter()
        result = run_simulation(params)
        result["duration_ms"] = round((time.perf_counter() - t0) * 1000, 3)
        return {"id": req_id, "ok": True, "result": result}

    return {
        "id": req_id,
        "ok": False,
        "error": {"code": "METHOD_NOT_FOUND", "message": f"Unknown method: {method}"},
    }


def main() -> None:
    sys.stderr.write(f"[qzrq-engine] v{__version__} started\n")
    sys.stderr.flush()
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            resp = handle_request(req)
        except Exception as exc:
            sys.stderr.write(f"[qzrq-engine] error: {traceback.format_exc()}\n")
            sys.stderr.flush()
            resp = {
                "id": None,
                "ok": False,
                "error": {"code": "ENGINE_ERROR", "message": str(exc)},
            }
        _write_response(resp)


if __name__ == "__main__":
    main()
