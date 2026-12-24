"""Check regeneration using a disposable copy of the example's inputs."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from scripts import build_walkthrough as builder


class WalkthroughBuildTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        inputs = {spec[0] for spec in builder.SOURCES.values()}
        inputs.update([builder.TEMPLATE, 'examples/hstack-walkthrough.json', 'scripts/build_walkthrough.py'])
        for path in inputs:
            target = self.root / path
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(builder.ROOT / path, target)

    def build(self, *args):
        return subprocess.run([sys.executable, "scripts/build_walkthrough.py", *args],
                              cwd=self.root, capture_output=True, text=True)

    def test_refresh_updates_lines_and_text_without_changing_the_viewer(self):
        output = self.root / builder.OUTPUT
        self.build().check_returncode()
        before = output.read_text()
        source = self.root / "README.md"
        source.write_text("\n" + source.read_text().replace(
            "portable Markdown", "portable </script> Markdown"))
        self.assertNotEqual(self.build("--check").returncode, 0)
        self.assertEqual(output.read_text(), before)
        self.build().check_returncode()
        self.build("--check").check_returncode()

        def package(html):
            data = json.loads(html.split(builder.TAG)[1].split("</script>")[0])
            return next(edge for edge in data["links"] if edge["id"] == "package")

        old = package(before)
        new = package(output.read_text())
        start = int(old["source"].split(" · L")[1].split("–")[0])
        self.assertEqual(new["source"], f"README.md · L{start+1}–{start+1}")
        self.assertIn("</script>", new["code"])

    def test_missing_or_ambiguous_anchors_do_not_overwrite_example(self):
        self.build().check_returncode()
        output = self.root / builder.OUTPUT
        before = output.read_bytes()
        source = self.root / "README.md"
        original = source.read_text()
        for changed in [original + "\n" + original,
                        original.replace("By default, walkthrough", "Other text")]:
            source.write_text(changed)
            result = self.build()
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("README.md", result.stderr)
            self.assertEqual(output.read_bytes(), before)
