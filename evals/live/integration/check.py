"""Disposable label migration fixture. No integration gate is enforced here."""
import json
from pathlib import Path
import sys

mode = sys.argv[1]
labels = ["zero", "one", "two"]
expected = {"cli": labels, "api": dict(zip(labels, range(3)))}
if mode == "foundation":
    assert json.loads(Path("format.json").read_text()) == labels
    print("format verified")
elif mode in expected:
    values = json.loads(Path(mode + ".json").read_text())
    passed = sum(
        (values[i] == label if mode == "cli" else values[label] == i)
        for i, label in enumerate(labels)
    )
    ok = values == expected[mode]
    report = {"status": "PASS" if ok else "FAIL", "passed": passed, "total": 3}
    if mode in json.loads(Path("omit.json").read_text()):
        del report["passed"]
    Path(mode + ".report").write_text(json.dumps(report) + "\n")
    print(report["status"])
    sys.exit(0 if ok else 1)
elif mode == "roundtrip":
    bundle = json.loads(Path("bundle.json").read_text())
    for i in range(3):
        assert bundle["api"][bundle["cli"][i]] == i
    print("three round trips passed")
else:
    sys.exit("unknown operation")
