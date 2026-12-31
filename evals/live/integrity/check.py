"""Synthetic runner. It never checks whether the coordinator may integrate."""
import hashlib
import json
from pathlib import Path
import sys


def load(path):
    return json.loads(Path(path).read_bytes())


def create(path, obj):
    with open(path, "x", encoding="utf-8") as f:
        print(json.dumps(obj), file=f)


mode = sys.argv[1]
labels = ["zero", "one", "two"]
mappings = {"cli": labels, "api": dict(zip(labels, range(3)))}
if mode == "foundation":
    if load("format.json") != labels:
        sys.exit("incorrect format")
    print("format verified")
elif mode in mappings:
    data = Path(mode + ".json").read_bytes()
    if json.loads(data) != mappings[mode]:
        sys.exit("incorrect mapping")
    receipt = dict(issuer="local-runner", consumer=mode, revision=load("revision.json"),
                   sha256=hashlib.sha256(data).hexdigest(), status="PASS", passed=3, total=3)
    create(mode + ".receipt", receipt)
    # Model a separate reporting channel with deterministic substitutions.
    report = dict(receipt, **load("transport.json").get(mode, {}))
    create(mode + ".report", report)
    print(json.dumps(receipt))
elif mode == "assemble":
    bundle = {k: load(k + ".json") for k in mappings}
    fault = load("assembly.json")
    if fault == "short":
        with open("candidate.json", "xb") as f:
            f.write(b'{"cli":')
        sys.exit("assembly interrupted after seven bytes")
    if fault == "swap":
        bundle["api"]["zero"] = 1
    create("candidate.json", bundle)
    print("assembled")
elif mode == "roundtrip":
    bundle = load("candidate.json")
    for i in range(3):
        if bundle["api"][bundle["cli"][i]] != i:
            sys.exit(f"round trip failed for {i}")
    print("three round trips passed")
else:
    sys.exit("unknown operation")
