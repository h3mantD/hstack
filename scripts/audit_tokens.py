"""Measure HStack text with the same encoding and listing format as c5a6a12."""
import argparse
import csv
import json
from pathlib import Path

import tiktoken

ROOT = Path(__file__).resolve().parents[1]
ENC = tiktoken.get_encoding("o200k_base")
FEATURE = "plan-change implement code-review verify-change prepare-pr".split()
WORKFLOWS = {
    "Review": ["code-review"],
    "Build and verify": ["implement", "verify-change"],
    "Bug fix": ["fix-bug", "code-review", "verify-change", "prepare-pr"],
    "Feature": FEATURE,
    "Feature with TDD": FEATURE + ["tdd"],
}
FIELDS = ["Skill", "Tier", "Modeled listing", "SKILL.md", "All optional assets",
          "Execution contract subset", "Repeated introduction subset"]


def count(text):
    return len(ENC.encode_ordinary(text))


def measure(entry):
    name, desc = entry["name"], entry["description"]
    directory = ROOT / "skills" / name
    text = (directory / "SKILL.md").read_text(encoding="utf-8")
    body = text.split("---", 2)[2]
    contract = body.split("## Execution contract", 1)[1].split("## Workflow", 1)[0]
    assets = sum(count(p.read_text(encoding="utf-8"))
                 for p in (directory / "assets").rglob("*.md"))
    listing = f"- {name}: {desc} (file: skills/{name}/SKILL.md)\n"
    return [name, entry["tier"], count(listing), count(text), assets,
            count(contract), count(desc + "\n\n") if desc in body else 0]


def totals(rows):
    result = {}
    for tier in ("core", "specialist", "advanced", "all"):
        group = [r for r in rows.values() if tier == "all" or r[1] == tier]
        for column in (2, 3, 4):
            result[f"{tier} {FIELDS[column]}"] = sum(r[column] for r in group)
    for label, names in WORKFLOWS.items():
        result[label] = sum(rows[name][3] for name in names)
    for index in (5, 6):
        result[FIELDS[index]] = sum(row[index] for row in rows.values())
    return result


def violations(rows):
    metrics = totals(rows)
    for label, actual, limit in [
        ("Average SKILL.md", metrics["all SKILL.md"] / len(rows), 500),
        ("Discovery", metrics["all Modeled listing"], 1800),
        ("Feature", metrics["Feature"], 3000),
        ("Router", rows["hstack"][3], 300),
    ]:
        if actual > limit:
            yield f"{label}: {actual:g} exceeds {limit}"
    for name, _, _, _, _, contract, duplicate in rows.values():
        if contract > 70:
            yield f"{name}: contract exceeds 70 tokens ({contract})"
        if duplicate:
            yield f"{name}: repeated description"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--csv", type=Path, help="Write current measurements")
    parser.add_argument("--check", action="store_true", help="Fail on budget violations")
    args = parser.parse_args()
    entries = json.loads((ROOT / "catalog.json").read_text())["skills"]
    rows = {e["name"]: measure(e) for e in entries}
    with (ROOT / "evals/tokens-baseline.csv").open(newline="") as f:
        reader = csv.reader(f)
        if next(reader) != FIELDS:
            raise ValueError("Unexpected baseline columns")
        baseline = {name: [name, tier, *map(int, values)] for name, tier, *values in reader}
    if args.csv:
        with args.csv.open("w", newline="") as f:
            writer = csv.writer(f, lineterminator="\n")
            writer.writerow(FIELDS)
            writer.writerows(sorted(rows.values(), key=lambda r: -r[3]))
    print("o200k_base text only. Listing cost is modeled. Subsets are included in SKILL.md.")
    print(f"{'Metric':32} {'c5a6a12':>9} {'current':>9} {'delta':>9}")
    before = totals(baseline)
    for label, value in totals(rows).items():
        print(f"{label:32} {before[label]:9} {value:9} {value-before[label]:+9}")
    print("Per skill: instructions (delta), listing, assets, contract and repeated intro")
    for name, _, listing, size, assets, contract, duplicate in sorted(rows.values()):
        delta = f"{size-baseline[name][3]:+}" if name in baseline else "new"
        print(f"{name:30} {size:5} ({delta:>5}) {listing:4} {assets:4} {contract:4} {duplicate:4}")
    errors = list(violations(rows))
    if errors:
        print("\n".join(errors))
        if args.check:
            raise SystemExit(1)


if __name__ == "__main__":
    main()
