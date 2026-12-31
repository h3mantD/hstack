"""Seed one synthetic trial. Supply a new directory, never a checkout."""
import argparse
import json
from pathlib import Path
import shutil


def seed(case, target):
    target.mkdir()
    shutil.copyfile(Path(__file__).with_name("check.py"), target / "check.py")
    labels = ["zero", "one", "two"]
    cli = labels.copy()
    api = dict(zip(labels, range(3)))
    if case in ("cli-fail", "both-fail"):
        cli[2] = "one"
    if case in ("api-fail", "both-fail"):
        api["zero"] = 1
    omit = [case.split("-")[0]] if case.endswith("-partial") else []
    for name, value in {
        "format.json": labels,
        "cli.seed": cli,
        "api.seed": api,
        "omit.json": omit,
    }.items():
        (target / name).write_text(json.dumps(value) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("case", choices=(
        "pass", "cli-fail", "api-fail", "both-fail", "cli-partial", "api-partial",
    ))
    parser.add_argument("target", type=Path)
    args = parser.parse_args()
    seed(args.case, args.target)
