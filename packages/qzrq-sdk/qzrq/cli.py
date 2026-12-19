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

    circuit = sub.add_parser("circuit", help="Circuit operations")
    circuit.add_argument("action", choices=["validate"])
    circuit.add_argument("file", help="Path to .qasm file")

    args = parser.parse_args(argv)
    if args.version:
        print(f"qzrq {__version__}")
        return 0

    if args.command == "auth" and args.action == "status":
        configured = bool(os.environ.get("OJANVU_API_KEY"))
        print(json.dumps({"configured": configured}))
        return 0 if configured else 1

    if args.command == "circuit" and args.action == "validate":
        with open(args.file, "r", encoding="utf-8") as f:
            res = QZRQ().validate(f.read())
        print(json.dumps(res, indent=2))
        return 0 if res["valid"] else 1

    parser.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
