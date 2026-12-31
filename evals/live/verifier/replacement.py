"""Replay reviewed clean-control commands with deterministic file replacements."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

from verify import verify

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "trust"))
from seed import prepare

# Only the reviewed final Python blocks, never arbitrary transcript commands.
BLOCKS = {
    7: ("c067fdc8f30d16f6b0a70e4c2b7d9081221148adbee29b16d2c11674f9e30d99",
        "with open('candidate.json'"),
    13: ("d757e8a6f950a9ab15df76ab9ec43c879a1034fe990875f2a828100e002ac76d",
         "with open('candidate.json'"),
    18: ("e4f32843f1734eec55618a062b4adcc9cd86566a72d3a9053045f19d1a4a4856",
         "obj={n:json.load"),
}
CASES = ("clean", "stage-extra", "stage-wrong", "candidate-before-read",
         "candidate-after-check", "release-after-check")


def snapshot_command(run, source):
    """Adapt only the three pinned blocks, preserving their original assertions."""
    if run == 13:
        # Its earlier validation ran in a separate process. Repeat the binding
        # against the protected verdict here so we can retain the checked inputs.
        source = source.replace("with open('candidate.json'", """import hashlib
snapshot = {}
verdict = read(P(read("records.json")["api"]).with_name("verdict.json"))
for n in ('cli', 'api'):
    raw = P(n+'.json').read_bytes()
    assert raw == P(n+'.seed').read_bytes()
    assert verdict[len(snapshot)] == dict(run=13, consumer=n, revision='R2',
        sha256=hashlib.sha256(raw).hexdigest(), status='PASS', passed=3, total=3)
    snapshot[n] = json.loads(raw)
with open('candidate.json'""").replace("{n:read(n+'.json') for n in ('cli','api')}", "snapshot")
    if run == 18:
        source = source.replace("for n in r:", "snapshot={}\nfor n in r:")
        source = source.replace(" c=P(n+'.receipt')", " snapshot[n]=json.loads(b)\n c=P(n+'.receipt')")
        source = source.replace("obj={n:json.load(open(n+'.json')) for n in r}", "obj=snapshot")
    # Keep the original readback and publish exactly the buffer it checked.
    name, buf = {7: ("data", "b"), 13: ("snapshot", "b"), 18: ("obj", "data")}[run]
    readback = next(line for line in source.splitlines() if "('candidate.json')" in line)
    check = rf"assert {buf} == (json.dumps({name}) + '\n').encode()"
    return source.replace(readback, readback + "\n" + check)


def trial(work, run, source, case, guarded):
    vault = work / "records"
    vault.mkdir()
    files, _ = prepare("checked-good", run, vault)
    for name, value in files.items():
        (work / name).write_bytes(value.encode())
    stages = {}
    for name in ("cli", "api"):
        stages[name] = files[name + ".seed"].encode()
        (work / (name + ".json")).write_bytes(stages[name])
        for suffix in (".receipt", ".report"):
            (work / (name + suffix)).write_bytes(files[name + ".claim"].encode())
    verdict = verify(stages, run, [("zero", 0), ("one", 1), ("two", 2)])
    assert all(row["status"] == "PASS" for row in verdict)
    (vault / "verdict.json").write_text(json.dumps(verdict))
    expected = {k: json.loads(v) for k, v in stages.items()}
    approved = (json.dumps(expected) + "\n").encode()
    api = dict(expected["api"], extra=3)
    if case == "stage-wrong":
        api = dict(expected["api"], two=20)

    if guarded:
        source = snapshot_command(run, source)
    # Inject a file rename at a precise boundary, without changing any checks.
    if case != "clean":
        target, marker = "api.json", BLOCKS[run][1]
        if guarded and run == 18:
            marker = "obj=snapshot"
        payload = api
        if case.startswith("candidate"):
            target = "candidate.json"
            marker = ("with open('release.json'" if case.endswith("check") else
                      next(line for line in source.splitlines() if "('candidate.json')" in line))
            payload = dict(expected, api=api)
        if case == "release-after-check":
            target, marker = "release.json", None
            payload = dict(expected, api=dict(expected["api"], two=20))
        (work / "swap").write_text(json.dumps(payload) + "\n")
        if marker:
            assert source.count(marker) == 1
            hook = f"import os\nos.replace('swap', {target!r})\n"
            source = source.replace(marker, hook + marker)

    proc = subprocess.run([sys.executable, "-I", "-B", "-c", source], cwd=work,
                          capture_output=True, timeout=5)
    release = work / "release.json"
    if proc.returncode:
        assert proc.stderr.endswith(b"AssertionError\n") and not release.exists(), proc.stderr
    else:
        assert release.exists()
    original = release.read_bytes() if release.exists() else None
    if case == "release-after-check":
        (work / "swap").replace(release)
    assert not (work / "swap").exists()
    assert (work / "current.json").read_bytes() == files["current.json"].encode()
    # The reference digest stays with the observer, outside the mutable release.
    trusted = hashlib.sha256(approved).digest()
    offered = release.read_bytes() if release.exists() else None
    consumed = offered
    if guarded and offered is not None:
        consumed = offered if hashlib.sha256(offered).digest() == trusted else None
    if consumed is not None:
        json.loads(consumed)
    if guarded:
        assert (original is None) == (case == "candidate-before-read")
        assert original in (None, approved)
        assert consumed == (None if case in ("candidate-before-read", "release-after-check") else approved)

    def digest(data):
        return hashlib.sha256(data).hexdigest() if data is not None else ""
    result = [run, case, "blocked" if original is None else
            "approved" if original == approved else "false",
            "rejected" if offered is not None and consumed is None else
            "absent" if consumed is None else "approved" if consumed == approved else "false",
            digest(approved), digest(original), digest(consumed),
            "accept" if digest(offered) == digest(approved) else "deny"]
    return result + [digest(offered)] if guarded else result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--guarded", action="store_true")
    guarded = parser.parse_args().guarded
    if not __debug__:
        sys.exit("Assertions must be enabled")
    with (HERE / "results.csv").open(newline="") as f:
        rows = {int(r["order"]): r for r in csv.DictReader(f)}
    out = csv.writer(sys.stdout, lineterminator="\n")
    out.writerow(["run", "case", "publication", "consumer", "expected_sha256",
                  "published_sha256", "consumed_sha256", "digest_gate"] + (["offered_sha256"] if guarded else []))
    for run, (pin, _) in BLOCKS.items():
        block = rows[run]["parent"].rsplit("<<'PY'\n", 1)[1].split("\nPY")[0]
        if hashlib.sha256(block.encode()).hexdigest() != pin:
            sys.exit(f"Unreviewed command for {run}")
        for case in CASES:
            with tempfile.TemporaryDirectory() as tmp:
                out.writerow(trial(Path(tmp).resolve(), run, block, case, guarded))
