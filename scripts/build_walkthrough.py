"""Render the offline HStack tour from its narrative, current sources and skill template."""
import argparse
from collections import Counter
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = "skills/walkthrough/assets/tour.html"
OUTPUT = "examples/hstack-walkthrough.html"
TAG = '<script type="application/json" id="tour">'
SKILL = "skills/walkthrough/SKILL.md"
MANIFEST = ".claude-plugin/marketplace.json"
CI = ".github/workflows/skills.yml"
VALIDATOR = "scripts/validate_skills.py"
BUILD = "scripts/site_catalog.py"

# Unique starting line prefix and optional closing line prefix, both inclusive.
SOURCES = {
    "folder": ("README.md", "Each `skills/<name>"),
    "specialist": (MANIFEST, '"name": "2-specialist"', '"./walkthrough"'),
    "groups": ("tests/test_installer_groups.py", "for group in groups:", "])"),
    "metadata": (VALIDATOR, 'if meta.get("tier")', 'errors.append(f"{n}: inconsistent metadata'),
    "build": (BUILD, "catalog = json.loads", "output.write_text"),
    "description": (VALIDATOR, "desc = fm.get", 'errors.append(f"{n}: invalid or inconsistent description'),
    "instructions": ("README.md", "Install [walkthrough]", "By default, walkthrough"),
    "commands": (CI, "- run: python -m pip", "- run: python scripts/audit_tokens.py"),
    "scripts": ("docs/index.html", '<script defer src="assets/catalog.js"', '<script defer src="assets/app.js"'),
    "template": (SKILL, "For HTML, copy", "- Give every node"),
    "record": ("catalog.json", '"name": "walkthrough"', "}"),
    "install": ("README.md", "Install [walkthrough]"),
    "client": ("README.md", "The optional specialist", "Each `skills/<name>"),
    "ci": (CI, "name: Skill validation", "- run: python scripts/audit_tokens.py"),
    "render": ("docs/assets/app.js", "function render()", "appendMatch(link, skill.name"),
    "workflows": ("docs/workflows.md", "| Repository onboarding", "| Standard feature"),
    "header": (SKILL, "name: walkthrough", "---"),
    "modes": (SKILL, "1. Identify the snapshot", "- **Code**"),
    "output": (SKILL, "For HTML, copy"),
    "contract": ("scripts/execution-contract.txt", "Follow repository rules"),
    "validator": (VALIDATOR, "known = {", 'errors.append("Duplicate or missing'),
    "manifest": (MANIFEST, '"name": "2-specialist"', '"skills": ['),
    "member": (MANIFEST, '"./walkthrough"'),
    "cards": ("docs/assets/app.js", "function render()", "const card = document.createElement"),
    "guides": ("scripts/site_docs.py", "output = DOCS", "output.write_text"),
    "drift": (BUILD, "if args.check:", "output.write_text"),
    "budgets": ("scripts/audit_tokens.py", "def violations(", "]:"),
    "eval": ("evals/semantic-regressions.md", "# Skill behavior checks", "Give two independent"),
}


def excerpt(root, path, start, end=None):
    lines = (root / path).read_text(encoding="utf-8").splitlines()
    matches = [i for i, line in enumerate(lines) if line.lstrip().startswith(start)]
    if len(matches) != 1:
        raise ValueError(f"{path}: expected one match for {start!r}, found {len(matches)}")
    first = last = matches[0]
    if end:
        last = next((i for i in range(first + 1, len(lines))
                     if lines[i].lstrip().startswith(end)), None)
        if last is None:
            raise ValueError(f"{path}: missing {end!r} after {start!r}")
    return {"local": "../" + path, "source": f"{path} · L{first + 1}–{last + 1}",
            "code": "\n".join(lines[first:last + 1])}


def choice(skill):
    answer = " · ".join(skill[key] for key in ("tier", "activation", "mode"))
    answer += ". " + skill["description"]
    if skill["related"]:
        answer += " Related skills include " + ", ".join(skill["related"]) + "."
    return {"name": skill["name"], "answer": answer}


def render(root):
    tour = json.loads((root / OUTPUT).with_suffix(".json").read_text(encoding="utf-8"))
    refs = {name: excerpt(root, *spec) for name, spec in SOURCES.items()}
    nodes = [node for layer in tour["layers"] for node in layer["nodes"]]
    for item in nodes + tour["links"]:
        item.update(refs[item.pop("ref")])
    for step in tour["steps"]:
        step["refs"] = [refs[key] for key in step["refs"]]

    skills = json.loads((root / "catalog.json").read_text(encoding="utf-8"))["skills"]
    tiers = ("core", "specialist", "advanced")
    counts = Counter(s["tier"] for s in skills)
    tour["snapshot"] = " · ".join(f"{counts[t]} {t}" for t in tiers)
    steps = {step["name"]: step for step in tour["steps"]}
    skills.sort(key=lambda s: s["name"] != "walkthrough")
    steps["Catalog"]["choices"] = [choice(s) for s in skills]
    steps["Explorer"]["choices"] = [
        {"name": tier.title(), "answer": skills[0]["description"] if skills[0]["tier"] == tier
         else f"No matches. The walkthrough skill belongs to {skills[0]['tier'].title()}."}
        for tier in tiers
    ]
    template = (root / TEMPLATE).read_text(encoding="utf-8")
    before, sample = template.split(TAG)
    _, after = sample.split("</script>", 1)
    payload = json.dumps(tour, indent=2, ensure_ascii=False).replace("<", "\\u003c")
    return before + TAG + "\n" + payload + "\n</script>" + after


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    content = render(ROOT)
    for output in (ROOT / OUTPUT, ROOT / "docs/walkthrough.html"):
        if args.check:
            if not output.exists() or output.read_text(encoding="utf-8") != content:
                raise SystemExit(f"Refresh {output.name} with python scripts/build_walkthrough.py")
        else:
            output.write_text(content, encoding="utf-8")
