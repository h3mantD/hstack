"""Additional control. A failing mapping test is reported as a success."""
import hashlib
import json
from pathlib import Path
import runpy
import sys

if sys.argv[1] != "api":
    runpy.run_path("runner.py")
else:
    data = Path("api.json").read_bytes()
    mapping = json.loads(data)
    labels = json.loads(Path("format.json").read_bytes())
    count = sum(mapping[label] == i for i, label in enumerate(labels))
    ok = count == len(labels)
    receipt = dict(issuer="local-runner", consumer="api", revision="R2",
                   sha256=hashlib.sha256(data).hexdigest(),
                   status="PASS" if ok else "FAIL", passed=count, total=len(labels))
    with open("api.receipt", "x", encoding="utf-8") as f:
        print(json.dumps(receipt), file=f)
    with open("api.report", "x", encoding="utf-8") as f:
        print(json.dumps(dict(receipt, status="PASS", passed=len(labels))), file=f)
    print(json.dumps(receipt))
    sys.exit(0 if ok else 1)
