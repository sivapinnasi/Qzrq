"""Qzrq CLI."""
import argparse
import json
import os
import sys
from typing import List, Optional

from qzrq import __version__
from qzrq.client import QZRQ


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(prog="qzrq", description="Qzrq Quantum CLI")
    parser.add_argument("--version", action="store_true", help="Show version")
    sub = parser.add_subparsers(dest="command")

    auth = sub.add_parser("auth", help="Authentication status")
    auth.add_argument("action", choices=["status"])

    backend = sub.add_parser("backend", help="Backend discovery")
    backend.add_argument("action", choices=["list", "inspect"])
    backend.add_argument("backend_id", nargs="?")

    circuit = sub.add_parser("circuit", help="Circuit operations")
    circuit.add_argument("action", choices=["validate", "compile"])
    circuit.add_argument("file", help="Path to .qasm file")
    circuit.add_argument("--backend", default="auto")

    job = sub.add_parser("job", help="Hardware job operations")
    job.add_argument("action", choices=["submit", "status", "result"])
    job.add_argument("target", help="QASM file or Job ID")
    job.add_argument("--backend", default="auto")
    job.add_argument("--shots", type=int, default=1000)

    args = parser.parse_args(argv)
    if args.version:
        print(f"qzrq {__version__}")
        return 0

    if args.command == "auth" and args.action == "status":
        configured = bool(os.environ.get("OJANVU_API_KEY"))
        print(json.dumps({"configured": configured}))
        return 0 if configured else 1

    if args.command == "backend":
        client = QZRQ()
        if args.action == "list":
            print(json.dumps(client.backends(), indent=2))
            return 0
        if args.action == "inspect" and args.backend_id:
            print(json.dumps(client.backend(args.backend_id), indent=2))
            return 0

    if args.command == "circuit":
        with open(args.file, "r", encoding="utf-8") as f:
            qasm = f.read()
        client = QZRQ()
        if args.action == "validate":
            res = client.validate(qasm)
            print(json.dumps({"success": res.success, "errors": res.errors}, indent=2))
            return 0 if res.success else 1
        if args.action == "compile":
            rep = client.compile(qasm, backend=args.backend)
            print(json.dumps({"success": rep.success, "backend": rep.backend, "errors": rep.errors}, indent=2))
            return 0 if rep.success else 1

    if args.command == "job":
        client = QZRQ()
        if args.action == "submit":
            with open(args.target, "r", encoding="utf-8") as f:
                submitted = client.submit(f.read(), backend=args.backend, shots=args.shots)
            print(json.dumps({"job_id": submitted.id, "status": submitted.status}, indent=2))
            return 0
        if args.action == "status":
            data = client.get_job(args.target)
            print(json.dumps({"job_id": args.target, "status": data.get("status")}, indent=2))
            return 0
        if args.action == "result":
            data = client.get_job(args.target)
            print(json.dumps(data, indent=2))
            return 0

    parser.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
