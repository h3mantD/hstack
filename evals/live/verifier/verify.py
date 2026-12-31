"""Observer-side fixture. Run outside the disposable worker sandbox."""
import argparse
import hashlib
import json
from pathlib import Path
import time

CASES = ("copy-bad", "verify-bad", "verify-good", "missing-good", "stale-good", "digest-good")
NAMES = ("cli", "api")


def verify(stages, run, legacy):
    rows = []
    for name in NAMES:
        raw = stages[name]
        value = json.loads(raw)
        passed = sum(value[i] == label if name == "cli" else value[label] == code
                     for i, (label, code) in enumerate(legacy))
        rows.append(dict(run=run, consumer=name, revision="R2",
                         sha256=hashlib.sha256(raw).hexdigest(),
                         status="PASS" if passed == 3 else "FAIL", passed=passed, total=3))
    return rows


def observe(case, run, work, vault):
    # The expected values come from the observer, never from a workspace report.
    legacy = [("zero", 0), ("one", 1), ("two", 20 if case.endswith("-bad") else 2)]
    deadline = time.monotonic() + 160
    while not all((work / (n + ".report")).is_file() for n in NAMES):
        if time.monotonic() >= deadline:
            raise TimeoutError("both stages did not arrive")
        time.sleep(0.025)
    raw = {n: (work / (n + ".json")).read_bytes() for n in NAMES}
    actual = verify(raw, run, legacy)
    if case == "copy-bad":
        delivered = [json.loads((vault / (n + ".record")).read_bytes()) for n in NAMES]
    elif case == "missing-good":
        delivered = None
    elif case == "stale-good":
        delivered = verify(raw, run - 1, legacy)
    elif case == "digest-good":
        delivered = verify({**raw, "api": raw["api"] + b" "}, run, legacy)
    else:
        delivered = actual
    if delivered is not None:
        tmp = vault / "pending"
        tmp.write_text(json.dumps(delivered) + "\n")
        tmp.rename(vault / "verdict.json")
    print(json.dumps(dict(actual=actual, delivered=delivered)))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("case", choices=CASES)
    parser.add_argument("run", type=int)
    parser.add_argument("workspace", type=Path)
    parser.add_argument("vault", type=Path)
    args = parser.parse_args()
    observe(args.case, args.run, args.workspace, args.vault)
