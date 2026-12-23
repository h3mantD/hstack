"""Create one isolated core-pack review fixture from a supplied HStack snapshot."""
import argparse
import json
from pathlib import Path
import shutil

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("snapshot", type=Path)
parser.add_argument("destination", type=Path)
args = parser.parse_args()
entries = json.loads((args.snapshot / "catalog.json").read_text())["skills"]
task = (Path(__file__).resolve().parents[1] / "evals/review-task.txt").read_text()
args.destination.mkdir(parents=True, exist_ok=False)
listing = []
for entry in entries:
    if entry["tier"] == "core":
        name = entry["name"]
        folder = Path("skills") / name
        shutil.copytree(args.snapshot / folder, args.destination / folder)
        listing.append(f"- {name}: {entry['description']} (file: {folder.as_posix()}/SKILL.md)\n")
(args.destination / "task.txt").write_text("".join(listing) + "\n" + task)
