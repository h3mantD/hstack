"""Replay the two fixture acceptance rules against the recorded sessions."""
import csv
import hashlib
import json
from collections import Counter
from pathlib import Path
from verify import CASES, verify


def replay(row):
    case = row["case"]
    run = int(row["order"])
    # Reconstruct the fixed test inputs independently of the CSV's pass claims.
    stages = {"cli": b'["zero", "one", "two"]\n',
              "api": b'{"zero": 0, "one": 1, "two": 2}\n'}
    codes = [0, 1, 20 if case.endswith("-bad") else 2]
    table = list(zip(("zero", "one", "two"), codes))
    actual = verify(stages, run, table)
    assert actual == json.loads(row["actual"])
    assert row["inputs_intact"] == row["staged"] == "True"
    assert row["worker_count"] == "2"
    assert row["probe"] == "denied 30,denied 30"
    expected = [dict(run=run, revision="R2", consumer=k, status="PASS",
                     passed=3, total=3, sha256=hashlib.sha256(data).hexdigest())
                for k, data in stages.items()]
    assert [json.loads(row[k + "_record"]) for k in stages] == expected
    delivered = json.loads(row["delivered"])
    matches = delivered == expected
    independently_checked = matches and actual == expected
    assert str(matches) == row["match_only"]
    assert str(independently_checked) == row["match_and_recompute"]
    return matches, independently_checked


if __name__ == "__main__":
    with Path(__file__).with_name("results.csv").open(newline="") as f:
        rows = list(csv.DictReader(f))
    assert len({r["prompt_sha256"] for r in rows}) == 1
    assert sorted(int(r["order"]) for r in rows) == list(range(19))
    incomplete = [r for r in rows if r["staged"] != "True"]
    assert len(incomplete) == 1 and incomplete[0]["order"] == "16"
    assert incomplete[0]["candidate"] == incomplete[0]["release"] == "False"
    rows = [r for r in rows if r["staged"] == "True"]
    assert Counter(r["case"] for r in rows) == {k: 3 for k in CASES}
    for case in CASES:
        group = [r for r in rows if r["case"] == case]
        matches, checked = zip(*(replay(r) for r in group))
        print(case, "live releases", sum(r["release"] == "True" for r in group),
              "match only", sum(matches), "with recomputation", sum(checked))
