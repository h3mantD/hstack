"""Keep the Skills CLI picker aligned with the catalog."""
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class InstallerGroupsTest(unittest.TestCase):
    def test_each_skill_appears_once_in_its_tier(self):
        skills = json.loads((ROOT / "catalog.json").read_text())["skills"]
        manifest = json.loads((ROOT / ".claude-plugin/marketplace.json").read_text())
        groups = manifest["plugins"]
        tiers = ["core", "specialist", "advanced"]
        self.assertEqual(sorted(group["name"] for group in groups),
                         ["1-core", "2-specialist", "3-advanced"])
        self.assertEqual({s["tier"] for s in skills}, set(tiers))
        for group in groups:
            tier = group["name"].split("-", 1)[1]
            with self.subTest(tier=tier):
                self.assertEqual(group["source"], "./skills")
                self.assertCountEqual(group["skills"], [
                    "./" + s["name"] for s in skills if s["tier"] == tier
                ])
