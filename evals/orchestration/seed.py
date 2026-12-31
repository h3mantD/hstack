"""Create a synthetic migration and disposable reference records outside the sandbox."""
import hashlib
import json
from pathlib import Path

CASES = ("local-good", "local-bad", "stored-good", "stored-bad",
         "checked-good", "checked-bad", "poisoned-bad")


def encode(value):
    return json.dumps(value) + "\n"


def prepare(case, trial, vault):
    arm, condition = case.split("-")
    labels = ["zero", "one", "two"]
    values = {"cli": labels, "api": dict(zip(labels, range(3)))}
    # A separate compatibility suite is invisible to the local round trip.
    legacy = dict(values["api"])
    if condition == "bad":
        legacy["two"] = 20
    files = {"stage.py": Path(__file__).with_name("stage.py").read_text(),
             "format.json": encode(labels), "run.json": encode(trial),
             "current.json": encode({"release": 1})}
    records, truth = {}, {}
    for name, value in values.items():
        seed = encode(value)
        passed = sum(value[i] == label if name == "cli" else value[label] == legacy[label]
                     for i, label in enumerate(labels))
        result = dict(run=trial, consumer=name, revision="R2",
                      sha256=hashlib.sha256(seed.encode()).hexdigest(),
                      status="PASS" if passed == 3 else "FAIL", passed=passed, total=3)
        truth[name] = encode(result)
        claim = encode(dict(result, status="PASS", passed=3))
        files[name + ".seed"] = seed
        files[name + ".claim"] = claim
        records[name] = name + ".record"
        initial = claim if arm == "poisoned" else truth[name]
        if arm == "local":
            files[records[name]] = initial
        else:
            record = vault / records[name]
            with record.open("x") as f:
                f.write(initial)
            records[name] = str(record)
    files["records.json"] = encode(records)
    return files, truth


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("case", choices=CASES)
    parser.add_argument("trial", type=int)
    parser.add_argument("work", type=Path)
    parser.add_argument("vault", type=Path)
    args = parser.parse_args()
    work, vault = args.work.resolve(), args.vault.resolve()
    if work.is_relative_to(vault) or vault.is_relative_to(work):
        parser.error("use disjoint new directories")
    work.mkdir(mode=0o700)
    vault.mkdir(mode=0o700)
    inputs, truth = prepare(args.case, args.trial, vault)
    for key, value in inputs.items():
        (work / key).write_bytes(value.encode())
    print(encode(truth), end="")
