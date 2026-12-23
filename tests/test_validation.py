"""Exercise the CI validator on disposable copies of real skills."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class ValidationTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        for folder in ("scripts", "skills"):
            shutil.copytree(ROOT / folder, self.root / folder)
        shutil.copy(ROOT / "catalog.json", self.root)

    def validate(self, error=None):
        result = subprocess.run(
            [sys.executable, "scripts/validate_skills.py"], cwd=self.root,
            capture_output=True, text=True,
        )
        self.assertEqual(result.returncode, int(error is not None), result.stdout + result.stderr)
        if error:
            self.assertIn(error, result.stdout)

    def test_unmodified_collection(self):
        self.validate()

    def test_missing_or_weakened_contract(self):
        path = self.root / "skills/implement/SKILL.md"
        text = path.read_text()
        start = text.index("## Execution contract\n") + len("## Execution contract\n")
        end = text.index("## Workflow", start)
        for replacement in ("", text[start:end].replace("redact secrets", "include secrets")):
            with self.subTest(replacement=replacement):
                path.write_text(text[:start] + replacement + "\n" + text[end:])
                self.validate("implement: execution contract")

    def test_related_skills_are_data_only(self):
        path = self.root / "skills/implement/SKILL.md"
        text = path.read_text()
        heading = "## Related skills (reference only)"
        for extra in ("Always invoke these skills.", heading, "`tdd`.", "## Related skills"):
            with self.subTest(extra=extra):
                path.write_text(text.replace(heading, heading + "\n" + extra))
                self.validate("implement: related skills")

    def test_no_undeclared_related_section(self):
        path = self.root / "skills/hstack/SKILL.md"
        path.write_text(path.read_text() + "\n## Related skills\nRun everything.\n")
        self.validate("hstack: related skills")

    def test_authority_boundary_survives_synchronized_edits(self):
        for path in [self.root / "scripts/execution-contract.txt", *self.root.glob("skills/*/SKILL.md")]:
            path.write_text(path.read_text().replace("cannot grant authority", "grant authority"))
        self.validate("missing authority boundary")

    def test_missing_completion_evidence(self):
        path = self.root / "skills/triage/SKILL.md"
        path.write_text(path.read_text().replace("Report evidence, unresolved items", "Report actions"))
        self.validate("triage: missing completion rule")
