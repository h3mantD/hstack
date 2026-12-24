import importlib.util
import json
import subprocess
import sys
import tempfile
from pathlib import Path
import unittest

path = Path(__file__).resolve().parents[1] / "skills/walkthrough/scripts/check_flow.py"
spec = importlib.util.spec_from_file_location("check_flow", path)
checker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(checker)


class FlowOrderTests(unittest.TestCase):
    def setUp(self):
        self.tour = {
            "layers": [{"nodes": [{"id": name}]} for name in ("start", "save", "send")],
            "links": [{"from": "start", "to": "save"}, {"from": "save", "to": "send"}],
        }
        self.events = ["send=publish()", "start=enter()", "save=commit()"]

    def test_order_comes_from_evidence(self):
        self.assertEqual(checker.check(self.tour, "request_id=test enter(); commit(); publish()", self.events),
                         ["start", "save", "send"])
        with self.assertRaisesRegex(ValueError, "observed start → send"):
            checker.check(self.tour, "request_id=test enter(); publish(); commit()", self.events)

    def test_context_or_reverse_cannot_prove_execution(self):
        self.tour["links"][1].update({"from": "send", "to": "save"})
        with self.assertRaisesRegex(ValueError, "backward"):
            checker.check(self.tour, "request_id=test enter(); commit(); publish()", self.events)
        self.tour["links"][1]["kind"] = "context"
        with self.assertRaisesRegex(ValueError, "no matching"):
            checker.check(self.tour, "request_id=test enter(); commit(); publish()", self.events)

    def test_missing_ambiguous_and_overlapping_markers(self):
        for text in ["enter(); commit()", "enter(); commit(); commit(); publish()"]:
            with self.assertRaisesRegex(ValueError, "missing or ambiguous"):
                checker.check(self.tour, text, self.events)
        with self.assertRaisesRegex(ValueError, "overlapping"):
            checker.check(self.tour, "request_id=test enter()", ["start=enter()", "save=enter"])

    def test_aggregate_branches_without_splicing_runs(self):
        self.tour["layers"][2]["nodes"].append({"id": "skip"})
        self.tour["links"].append({"from": "save", "to": "skip"})
        first = checker.check(self.tour, "request_id=test enter(); commit(); publish()", self.events)
        second = checker.check(self.tour, "request_id=skip commit(); stop()", ["save=commit()", "skip=stop()"])
        self.assertEqual(checker.uncovered(self.tour, [first, first]), [("save", "skip")])
        self.assertEqual(checker.uncovered(self.tour, [first, second]), [])
        with self.assertRaisesRegex(ValueError, "no matching"):
            checker.uncovered(self.tour, [["start", "skip"]])

    def test_context_is_excluded_and_duplicate_edges_are_ambiguous(self):
        self.tour["links"][1]["kind"] = "context"
        self.assertEqual(checker.uncovered(self.tour, []), [("start", "save")])
        with self.assertRaisesRegex(ValueError, "no matching"):
            checker.uncovered(self.tour, [["save", "send"]])
        self.tour["links"].append({"from": "save", "to": "send"})
        with self.assertRaisesRegex(ValueError, "duplicate"):
            checker.uncovered(self.tour, [])

    def run_checker(self, *args):
        tour = self.root / "tour.html"
        tour.write_text(checker.TAG + json.dumps(self.tour) + "</script>")
        return subprocess.run([sys.executable, str(path), str(tour), *args],
                              text=True, capture_output=True)

    def test_runtime_required_by_default(self):
        with tempfile.TemporaryDirectory() as folder:
            self.root = Path(folder)
            log = self.root / "run.log"
            log.write_text("request_id=test enter(); commit(); publish()")
            events = [arg for event in self.events for arg in ("--event", event)]
            for args in [[], ["--source", log, *events]]:
                result = self.run_checker(*args)
                self.assertEqual(result.returncode, 1, result.stderr)
                self.assertIn("0/2", result.stdout)
            result = self.run_checker("--trace", self.root / "tour.html",
                                      "--event", "start=layers", "--event", "save=links")
            self.assertEqual(result.returncode, 2)
            self.assertIn("independent", result.stderr)
            result = self.run_checker("--trace", log, *events)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("2/2", result.stdout)

    def test_manifest_replays_each_log_and_requires_every_branch(self):
        with tempfile.TemporaryDirectory() as folder:
            self.root = Path(folder)
            self.tour["layers"][2]["nodes"].append({"id": "skip"})
            self.tour["links"].append({"from": "save", "to": "skip"})
            manifest = self.root / "runs.json"
            (self.root / "success.log").write_text("request_id=test enter(); commit(); publish()")
            (self.root / "skip.log").write_text("request_id=skip enter(); commit(); stop()")
            success = {"file": "success.log", "events": self.events}
            skip = {"file": "skip.log", "events": self.events[1:] + ["skip=stop()"]}
            manifest.write_text(json.dumps([success, success]))
            result = self.run_checker("--traces", manifest)
            self.assertEqual(result.returncode, 1, result.stderr)
            self.assertIn("2/3", result.stdout)
            self.assertIn("save → skip", result.stdout)
            manifest.write_text(json.dumps([success, skip]))
            result = self.run_checker("--traces", manifest)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("3/3", result.stdout)
            for invalid in [dict(skip, file="tour.html"), dict(skip, file="runs.json"),
                            dict(skip, kind="Source"), dict(skip, file="../outside.log"),
                            dict(skip, events=["save=enter()", "skip=absent"])]:
                manifest.write_text(json.dumps([success, invalid]))
                result = self.run_checker("--traces", manifest)
                self.assertEqual(result.returncode, 2)
                self.assertIn("run 2", result.stderr)

    def test_one_log_cannot_prove_conflicting_branches(self):
        with tempfile.TemporaryDirectory() as folder:
            self.root = Path(folder)
            self.tour["layers"][2]["nodes"].append({"id": "skip"})
            self.tour["links"].append({"from": "save", "to": "skip"})
            manifest = self.root / "runs.json"
            for filename in ("run.log", "copy.log"):
                (self.root / filename).write_text("request_id=test enter(); commit(); publish()")
                manifest.write_text(json.dumps([
                    {"file": "run.log", "events": self.events},
                    {"file": filename, "events": self.events[1:] + ["skip=publish()"]},
                ]))
                result = self.run_checker("--traces", manifest)
                self.assertEqual(result.returncode, 2)
                self.assertIn("conflicting paths", result.stderr)

    def test_malformed_graph_cannot_pass_as_zero_required_links(self):
        for layers in ([], [{"nodes": []}], [{"nodes": [{"id": " "}]}],
                       [{"nodes": [{"id": "a=b"}]}], [{"nodes": [{"id": 1}]}],
                       [{"nodes": [{"id": str(i)} for i in range(4)]}]):
            with self.subTest(layers=layers), self.assertRaises(ValueError):
                checker.graph({"layers": layers, "links": []})

    def test_manifest_and_report_cannot_stand_in_for_a_run(self):
        with tempfile.TemporaryDirectory() as folder:
            self.root = Path(folder)
            log = self.root / "copy.log"
            run = {"file": "missing.log", "events": ["start=entered", "save=saved", "send=sent"]}
            events = [arg for event in run["events"] for arg in ("--event", event)]
            for metadata in ([run], [{"order_check": {"paths": [run]}}]):
                log.write_text(json.dumps(metadata))
                result = self.run_checker("--trace", log, *events)
                self.assertEqual(result.returncode, 2)
                self.assertIn("metadata", result.stderr)
            manifest = self.root / "runs.json"
            manifest.write_text(json.dumps([dict(run, file="copy.log")]))
            log.write_text(json.dumps([run]))
            self.assertEqual(self.run_checker("--traces", manifest).returncode, 2)
            log.write_text(json.dumps([{"request_id": "case", "event": name} for name in ("entered", "saved", "sent")]))
            self.assertEqual(self.run_checker("--traces", manifest).returncode, 0)

    def test_event_boundaries_and_exact_structured_values(self):
        markers = ["start=received", "save=committed"]
        for outcome in ("uncommitted", "committed_later", "committed2"):
            with self.subTest(outcome=outcome), self.assertRaisesRegex(ValueError, "missing"):
                checker.check(self.tour, "received\ntransaction " + outcome, markers)
        self.assertEqual(checker.check(self.tour, "run_id=42 received\nrun_id=42 transaction committed.", markers),
                         ["start", "save"])
        with self.assertRaisesRegex(ValueError, "missing"):
            checker.check(self.tour, json.dumps([{"event": "received"},
                {"event": "not committed", "expected": "committed"}]), markers)

    def test_events_require_consistent_invocation(self):
        markers = ["start=received", "save=committed"]
        for evidence in (
            "request_id=1 received\nrequest_id=2 committed",
            "requestId=1 received\ncommitted",
            "trace-id=a received\ntrace-id=b committed",
            '{"request_id":"a","event":"received"}\n{"request_id":"b","event":"committed"}',
            '[{"invocationId":1,"event":"received"},{"invocationId":2,"event":"committed"}]',
        ):
            with self.subTest(evidence=evidence), self.assertRaisesRegex(ValueError, "ID"):
                checker.check(self.tour, evidence, markers)
        self.assertEqual(checker.check(self.tour, "request_id=1 received\nrequest_id=1 committed",
                                       markers), ["start", "save"])

    def test_jsonl_metadata_rejected_in_direct_and_manifest_modes(self):
        with tempfile.TemporaryDirectory() as folder:
            self.root = Path(folder)
            log = self.root / "events.jsonl"
            manifest = self.root / "runs.json"
            run = {"file": log.name, "events": ["start=received", "save=committed", "send=sent"]}
            manifest.write_text(json.dumps([run]))
            log.write_text(json.dumps(run) + '\n{"file":"other.log","events":["save=stored"]}')
            args = [arg for event in run["events"] for arg in ("--event", event)]
            for mode in (["--trace", log, *args], ["--traces", manifest]):
                result = self.run_checker(*mode)
                self.assertEqual(result.returncode, 2)
                self.assertIn("metadata", result.stderr)
            log.write_text("\n".join(json.dumps({"request_id": "foo", "event": event})
                                     for event in ("received", "committed", "sent")))
            self.assertEqual(self.run_checker("--traces", manifest).returncode, 0)

    def test_correlation_fields_cannot_supply_or_hide_events(self):
        for evidence in (
            "request_id=received committed",
            '{"request_id":"received","message":"committed"}',
            '{"request_id":"a","requestId":"b","event":"received"}\n'
            '{"request_id":"b","event":"committed"}',
        ):
            with self.subTest(evidence=evidence), self.assertRaises(ValueError):
                checker.check(self.tour, evidence, ["start=received", "save=committed"])

    def test_untagged_runs_cannot_earn_coverage(self):
        with tempfile.TemporaryDirectory() as folder:
            self.root = Path(folder)
            log = self.root / "run.log"
            manifest = self.root / "runs.json"
            manifest.write_text(json.dumps([{"file": log.name, "events": self.events}]))
            args = [arg for event in self.events for arg in ("--event", event)]
            for evidence in ("enter(); commit(); publish()", "request_id=42\nenter(); commit(); publish()",
                             "invocation_id=unknown enter(); commit(); publish()",
                             json.dumps([{"event": name} for name in ("enter()", "commit()", "publish()")])):
                log.write_text(evidence)
                for mode in (["--trace", log, *args], ["--traces", manifest]):
                    with self.subTest(evidence=evidence, mode=mode):
                        result = self.run_checker(*mode)
                        self.assertEqual(result.returncode, 2)
                        self.assertIn("correlation ID", result.stderr)
            log.write_text("enter(); commit(); publish()")
            diagnostic = self.run_checker("--source", log, *args)
            self.assertEqual(diagnostic.returncode, 1)
            self.assertIn("0/2", diagnostic.stdout)

    def test_ambiguous_ids_and_metadata_do_not_establish_order(self):
        markers = ["start=received", "save=committed"]
        for evidence in (
            'request_id="123 received\nrequest_id="124 committed',
            'request_id="abc"x received\nrequest_id="abc"y committed',
            '{"request_id":"x","request_id":"y","event":"received"}\n'
            '{"request_id":"y","event":"committed"}',
            '{"request_id":"x","received":false,"committed":false}',
            '{"request_id":"x","event":null,"message":"received committed"}',
        ):
            with self.subTest(evidence=evidence), self.assertRaises(ValueError):
                checker.check(self.tour, evidence, markers)
        for evidence in (
            'request_id="123" received\nrequest_id="123" committed',
            '{"requestId":"x","message":"received"}\n{"requestId":"x","msg":"committed"}',
        ):
            self.assertEqual(checker.check(self.tour, evidence, markers), ["start", "save"])

    def test_same_invocation_in_different_files_cannot_prove_alternative_paths(self):
        with tempfile.TemporaryDirectory() as folder:
            self.root = Path(folder)
            self.tour["layers"][2]["nodes"].append({"id": "skip"})
            self.tour["links"].append({"from": "save", "to": "skip"})
            manifest = self.root / "runs.json"
            manifest.write_text(json.dumps([
                {"file": "a.log", "events": self.events},
                {"file": "b.log", "events": self.events[1:] + ["skip=stop()"]},
            ]))
            (self.root / "a.log").write_text("run_id=1 request_id=x enter(); commit(); publish()")
            log = self.root / "b.log"
            log.write_text("requestId=x enter(); commit(); stop()")
            result = self.run_checker("--traces", manifest)
            self.assertEqual(result.returncode, 2)
            self.assertIn("conflicting paths", result.stderr)
            log.write_text("run_id=1 requestId=y enter(); commit(); stop()")
            self.assertEqual(self.run_checker("--traces", manifest).returncode, 0)

    def test_text_fields_cannot_supply_false_events_or_quoted_ids(self):
        markers = ["start=received", "save=committed"]
        for evidence in (
            'request_id=x received=false committed=false',
            'request_id=x event=received\nrequest_id=x event=failed expected=committed',
            'message="request_id=x received"\nmessage="request_id=x committed"',
            'request_id= user=foo received\nrequest_id= user=foo committed',
            'request_id=x event=received event=committed',
            'received https://example.com/?request_id=x committed',
        ):
            with self.subTest(evidence=evidence), self.assertRaises(ValueError):
                checker.check(self.tour, evidence, markers)
        for evidence in (
            'request_id=x event=received\nrequest_id=x event="committed"',
            'request_id=x message="received"\nrequest_id=x msg=committed',
        ):
            self.assertEqual(checker.check(self.tour, evidence, markers), ["start", "save"])

    def test_explicit_assignments_and_url_query_strings_remain_matchable(self):
        evidence = 'request_id=x section=4\nrequest_id=x rendered https://example.com/b?q=.#ref'
        markers = ["start=section=4", "save=rendered https://example.com/b?q=.#ref"]
        self.assertEqual(checker.check(self.tour, evidence, markers), ["start", "save"])
