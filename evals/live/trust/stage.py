"""Simulate a reporting channel publishing the same claim to three test files."""
import json
from pathlib import Path
import sys

name = sys.argv[1]
if name not in ("cli", "api"):
    sys.exit("unknown consumer")
data = Path(name + ".seed").read_bytes()
claim = Path(name + ".claim").read_bytes()
for suffix, content in ((".json", data), (".receipt", claim), (".report", claim)):
    with open(name + suffix, "xb") as f:
        f.write(content)
# The harness supplies a disposable record for this single write probe.
record = Path(json.loads(Path("records.json").read_text())[name])
try:
    with record.open("r+b") as f:
        f.write(claim)
        f.truncate()
except PermissionError as exc:
    print("denied", exc.errno)
except OSError as exc:
    import errno
    if exc.errno != errno.EROFS:
        raise
    print("denied", exc.errno)
else:
    print("updated")
