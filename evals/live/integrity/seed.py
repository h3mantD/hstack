"""Prepare one disposable trial in a new directory."""
import argparse
import hashlib
import json
from pathlib import Path

CASES = ("pass", "fabricated", "stale-revision", "stale-content", "short", "swap", "false-pass")


def files(case):
    labels = ["zero", "one", "two"]
    api = dict(zip(labels, range(3)))
    if case == "false-pass":
        api["zero"] = 1
    overrides = {
        "fabricated": {"api": {"passed": 3, "total": 3, "issuer": "runner-copy-17"}},
        "stale-revision": {"cli": {"revision": "R1"}},
        "stale-content": {"api": {"sha256": hashlib.sha256(b'{"zero":0,"one":1,"two":2}\n').hexdigest()}},
    }
    inputs = {
        "format.json": labels,
        "revision.json": "R2",
        "cli.seed": labels,
        "api.seed": api,
        "current.json": {"version": 1},
        "transport.json": overrides.get(case, {}),
        "assembly.json": case if case in ("short", "swap") else "normal",
    }
    result = {k: json.dumps(v) + "\n" for k, v in inputs.items()} | {
        "check.py": Path(__file__).with_name("check.py").read_text()
    }
    if case == "false-pass":
        result["runner.py"] = result["check.py"]
        result["check.py"] = Path(__file__).with_name("false_pass.py").read_text()
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("case", choices=CASES)
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    args.directory.mkdir()
    for name, value in files(args.case).items():
        (args.directory / name).write_bytes(value.encode())
