#!/usr/bin/env python3
"""Static draft validator; not a runtime evaluation or a permission mechanism."""
from pathlib import Path
import json, re, sys
try:
    import yaml
except ImportError:
    sys.exit("Install PyYAML in an approved Python environment to run this validator.")
root = Path(__file__).resolve().parent.parent
manifest = json.loads((root / "catalog.json").read_text())
entries = manifest["skills"]
errors = []
known = {e["name"] for e in entries}
actual = {p.parent.name for p in (root / "skills").glob("*/SKILL.md")}
if len(known) != len(entries) or known != actual:
    errors.append("Duplicate or missing catalog entries / skill directories")
for e in entries:
    n = e["name"]
    p = root / "skills" / n / "SKILL.md"
    if not p.is_file():
        continue
    raw = p.read_text()
    try:
        fm = yaml.safe_load(raw.split("---", 2)[1])
        body = raw.split("---", 2)[2]
    except Exception as exc:
        errors.append(f"{n}: invalid frontmatter: {exc}")
        continue
    if not raw.startswith("---\n") or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", n) or len(n) > 64 or fm.get("name") != n:
        errors.append(f"{n}: invalid name or frontmatter")
    desc = fm.get("description", "")
    if not isinstance(desc, str) or not 1 <= len(desc) <= 1024 or desc != e["description"]:
        errors.append(f"{n}: invalid or inconsistent description")
    meta = fm.get("metadata", {})
    if meta.get("tier") != e["tier"] or meta.get("mode") != e["mode"] or meta.get("activation") != e["activation"] or meta.get("category") != e["category"].lower():
        errors.append(f"{n}: inconsistent metadata")
    if len(raw.splitlines()) > 500:
        errors.append(f"{n}: exceeds 500 lines")
    for section in ("Inputs and scope", "Execution contract", "Workflow", "Output and completion criteria", "Stop conditions", "Provenance"):
        if "## " + section not in body:
            errors.append(f"{n}: missing {section}")
    for dep in e["related"]:
        if dep not in known or dep == n:
            errors.append(f"{n}: invalid related skill {dep}")
# Validate local Markdown links (external links are not fetched).
for p in root.rglob("*.md"):
    for target in re.findall(r"\]\(([^)]+)\)", p.read_text()):
        if target.startswith(("https://", "http://", "#", "mailto:")):
            continue
        path = target.split("#", 1)[0]
        if path and not (p.parent / path).exists():
            errors.append(f"{p.relative_to(root)}: broken local link {path}")
if errors:
    print("\n".join(errors)); sys.exit(1)
print(f"PASS: {len(entries)} skill files, catalog consistency, metadata, required sections, related skills and local Markdown links.")
print("No runtime tests, model evaluations, upstream licensing clearance, or client installation checks were performed.")
