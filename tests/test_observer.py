"""Exercise the POSIX trial observer against disposable worker paths."""
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from threading import Event
import unittest
from unittest.mock import patch

VERIFIER = Path(__file__).resolve().parents[1] / "evals/live/verifier"
with patch.object(sys, "path", [str(VERIFIER), str(VERIFIER / "fresh"), *sys.path]):
    import observe


@unittest.skipUnless(os.name == "posix", "POSIX evaluation fixture")
class ObserverIsolation(unittest.TestCase):
    def setUp(self):
        root = Path(self.enterContext(TemporaryDirectory())).resolve()
        self.work = root / "work"
        self.vault = root / "vault"
        self.work.mkdir()
        self.vault.mkdir()
        self.outside = root / "sentinel"
        self.outside.write_bytes(b"unchanged")
        self.w = self.enterContext(observe.directory(self.work))
        self.v = self.enterContext(observe.directory(self.vault))

    def tearDown(self):
        self.assertEqual(self.outside.read_bytes(), b"unchanged")

    def test_reject_linked_directory_component(self):
        alias = self.work.parent / "alias"
        alias.symlink_to(self.work.parent)
        with self.assertRaises(OSError), observe.directory(alias / "work"):
            self.fail("opened through a symlink")

    def test_marker_collision(self):
        ack = self.work / "stage.ack"
        ack.symlink_to(self.outside)
        before = self.outside.stat().st_mtime_ns
        with self.assertRaises(FileExistsError):
            observe.create(self.w, ack.name, b"")
        self.assertEqual(self.outside.stat().st_mtime_ns, before)

    def test_linked_input(self):
        path = self.work / "api.json"
        path.symlink_to(self.outside)
        with self.assertRaises(OSError):
            observe.read_file(self.w, path.name)
        path.unlink()
        os.link(self.outside, path)
        with self.assertRaises(ValueError):
            observe.read_file(self.w, path.name)

    def test_worker_cannot_redirect_publication(self):
        (self.work / "pending").symlink_to(self.outside)
        (self.work / "target").symlink_to(self.outside)
        pinned = self.work.rename(self.work.parent / "original")
        self.work.symlink_to(self.vault)
        observe.publish(self.v, self.w, "target", b"replacement")
        self.assertEqual((pinned / "target").read_bytes(), b"replacement")
        self.assertFalse((self.vault / "target").exists())
        self.assertTrue((pinned / "pending").is_symlink())

    def test_temporary_collision(self):
        (self.vault / "collision").symlink_to(self.outside)
        with patch.object(observe.secrets, "token_hex", return_value="collision"):
            with self.assertRaises(FileExistsError):
                observe.publish(self.v, self.w, "target", b"replacement")
        self.assertFalse((self.work / "target").exists())

    def test_reject_same_directory(self):
        with self.assertRaises(ValueError):
            observe.observe(self.w, self.w, 0, "clean", Event())
