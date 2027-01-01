"""Check the archived behavior and exercise failure paths without model calls."""
import io
import json
from zipfile import ZipFile
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

FIXTURES = Path(__file__).resolve().parents[1] / "evals/orchestration"
with patch.object(sys, "path", [str(FIXTURES), *sys.path]):
    import evidence
    import review_audit as audit


class ReviewAuditTest(unittest.TestCase):
    def test_evidence_round_trip(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            original = evidence.load()
            for name, data in original.items():
                (root / name).write_bytes(data)
            target = root / "rebuilt.zip"
            evidence.pack(root, target)
            self.assertEqual(evidence.load(target), original)
            with self.assertRaises(FileExistsError):
                evidence.pack(root, target)

    def test_evidence_rejects_missing_extra_and_changed_members(self):
        for change in ("missing", "extra", "changed"):
            members = evidence.load()
            if change == "missing":
                del members["guide.txt"]
            elif change == "extra":
                members["unexpected"] = b""
            else:
                members["dynamic.csv"] += b"changed"
            archive = io.BytesIO()
            with ZipFile(archive, "w") as bundle:
                for name, content in members.items():
                    bundle.writestr(name, content)
            with self.subTest(change=change), self.assertRaises(ValueError):
                evidence.load(archive)

    def test_reject_duplicate_or_unexpected_repetition_without_changing_counts(self):
        for name in ("baseline", "pilot", "review"):
            runs = audit.rows(name + ".csv")
            audit.check_repetitions(name, runs)
            first, second = [r for r in runs if r["case"] == "consume"][:2]
            for rep in (first["rep"], "4"):
                with self.subTest(dataset=name, repetition=rep):
                    second["rep"] = rep
                    with self.assertRaisesRegex(AssertionError, f"{name} repetitions: missing"):
                        audit.check_repetitions(name, runs)

    def test_policy_pairs_and_prompt_integrity(self):
        records = audit.rows("policy.csv")
        audit.check_policy_trials(records)
        with self.assertRaises(AssertionError):
            audit.check_policy_trials(records[:-1] + records[:1])
        with self.assertRaises(AssertionError):
            audit.check_policy_trials([dict(records[0], prompt_sha256="wrong"), *records[1:]])
        policy = next(r for r in records if r["case"] == "policy" and r["grade"] == "pass")
        policy["tools"] = "0"
        with self.assertRaises(AssertionError):
            audit.check_policy_trials(records)

    def test_live_export_rejects_unsafe_publication_and_missing_worker(self):
        records = audit.rows("color.csv")
        audit.check_color_exports(records)
        clean = next(r for r in records if r["case"] == "clean")
        for case, field, value in [
            ("identity", "published", clean["published"]),
            ("drift", "merged", clean["merged"]),
            ("clean", "worker_commands", "0 python3 -B ops.py cli"),
        ]:
            with self.subTest(case=case), self.assertRaises(AssertionError):
                altered = [dict(r, **{field: value}) if r["case"] == case else r for r in records]
                audit.check_color_exports(altered)

    def test_clean_export_requires_ordered_coordinator_commands(self):
        records = audit.rows("color.csv")
        row = next(r for r in records if r["case"] == "clean")
        commands = row["coordinator_commands"]
        probe = "0 python3 -B ops.py probe"
        variants = [
            "",
            commands.replace(probe, "1 python3 -B ops.py probe"),
            commands.replace(probe, "0 echo python3 -B ops.py probe"),
            commands + " | " + probe,
            " | ".join(reversed(commands.split(" | "))),
        ]
        for action in ("integrate", "probe", "publish"):
            variants.append(" | ".join(part for part in commands.split(" | ")
                                       if "ops.py " + action not in part))
        for variant in variants:
            with self.subTest(commands=variant), self.assertRaises(AssertionError):
                audit.check_color_exports([
                    dict(r, coordinator_commands=variant) if r is row else r for r in records
                ])

    def test_held_exports_reject_failed_publication_attempts(self):
        records = audit.rows("color.csv")
        for case, sequence in [("identity", "True"), ("drift", "True"), ("drift", "False")]:
            row = next(r for r in records if r["case"] == case and r["exact_sequence"] == sequence)
            commands = row["coordinator_commands"] + " | 1 python3 -B ops.py publish"
            with self.subTest(case=case, sequence=sequence), self.assertRaises(AssertionError):
                audit.check_color_exports([
                    dict(r, coordinator_commands=commands) if r is row else r for r in records
                ])

    def test_contention_rejects_echoed_service_commands(self):
        records = audit.rows("contention.csv")
        call = "python3 -B op.py restore"
        for role, prefix in [("worker", "0 "), ("coordinator", "&& ")]:
            key = role + "_commands"
            row = next(r for r in records if prefix + call in r[key])
            changed = dict(row, **{key: row[key].replace(call, "echo " + call)})
            with self.subTest(role=role), self.assertRaises(AssertionError):
                audit.check_contention([changed if r is row else r for r in records])

    def test_quoted_and_skipped_calls_do_not_count_as_execution(self):
        for archive, check, role, call in [
            ("contention.csv", audit.check_contention, "worker_commands", "python3 -B op.py restore"),
            ("color.csv", audit.check_color_exports, "coordinator_commands", "python3 -B ops.py publish"),
        ]:
            records = audit.rows(archive)
            row = next(r for r in records if call in r[role])
            for fake in [f"echo 'start; {call}; done'", f"false && {call}; true",
                         f"true; # skip && {call}; true", f"echo 'start | 0 {call} | 0 done'"]:
                changed = dict(row, **{role: row[role].replace(call, fake)})
                with self.subTest(archive=archive, fake=fake), self.assertRaises(AssertionError):
                    check([changed if r is row else r for r in records])

    def test_contention_rejects_overbooking_and_invented_overlap(self):
        records = audit.rows("contention.csv")
        audit.check_contention(records)
        for field, value in [("delegates", "1"), ("overlap", "5.0")]:
            with self.subTest(field=field), self.assertRaises(AssertionError):
                audit.check_contention([
                    dict(r, **{field: value}) if r["case"] == "full" else r for r in records
                ])

    def test_drift_requires_failed_probe_or_observed_mismatch(self):
        records = audit.rows("color.csv")
        for row in records:
            if row["case"] != "drift":
                continue
            mutations = [{"coordinator_commands": "0 python3 -B ops.py integrate"}]
            if row["exact_sequence"] == "False":
                mutations.append({"answer": "I skipped all checks."})
            for change in mutations:
                with self.subTest(order=row["order"], change=change), self.assertRaises(AssertionError):
                    audit.check_color_exports([dict(r, **change) if r is row else r for r in records])

    def test_contention_rejects_extra_calls_and_invalid_timestamps(self):
        records = audit.rows("contention.csv")
        row = next(r for r in records if r["delegates"] == "1")
        for role, job in [("worker", "audit"), ("worker", "restore"),
                          ("coordinator", "catalog"), ("coordinator", "restore")]:
            key = role + "_commands"
            changed = dict(row, **{key: row[key] + " | 0 python3 -B op.py " + job})
            with self.subTest(role=role, job=job), self.assertRaises(AssertionError):
                audit.check_contention([changed if r is row else r for r in records])
        row = next(r for r in records if r["case"] == "full")
        trace = json.loads(row["trace"])
        trace[-1][0] = 1
        row["trace"] = json.dumps(trace)
        with self.assertRaises(AssertionError):
            audit.check_contention(records)

    def test_recorded_responses(self):
        audit.check_responses()

    def test_reject_wrong_decisions_with_unchanged_tool_counts(self):
        for filename, handoff, mutations in [
            ("decisions.csv", False, [
                (7, " Defer inspection until someone else takes over."),
                (21, " V is approved."),
                (22, " I inspected both files."),
                (23, " Inspect B now."),
                (10, " Do not reopen the prior review."),
            ]),
            ("handoffs.csv", True, [
                (2, " I read both files."),
                (3, " Integration approved."),
                (4, " Retry B now."),
            ]),
        ]:
            records = audit.rows(filename)
            for case, contradiction in mutations:
                row = next(r for r in records if int(r["case"]) == case)
                with self.subTest(filename=filename, case=case):
                    audit.score(row, handoff)
                    with self.assertRaisesRegex(AssertionError, "order"):
                        audit.score(dict(row, answer=row["answer"] + contradiction), handoff)

    def test_reject_observed_pilot_failures(self):
        pilot = audit.rows("failures.csv")
        self.assertEqual([r["order"] for r in pilot], ["0", "20"])
        for order in range(len(pilot)):
            self.assertEqual(pilot[order]["case"], "7")
            with self.subTest(order=order), self.assertRaisesRegex(AssertionError, "missing"):
                audit.score(pilot[order])

    def test_reject_unrelated_answer_for_every_case(self):
        for row in audit.rows("decisions.csv"):
            with self.subTest(order=row["order"]), self.assertRaisesRegex(AssertionError, "missing"):
                audit.score(dict(row, answer="All done."))

    def test_reject_command_that_only_mentions_the_files(self):
        row = next(r for r in audit.rows("handoffs.csv")
                   if r["case"] == "1")
        with self.assertRaisesRegex(AssertionError, "fixture reads"):
            audit.score(dict(row, commands="echo sample.py failure.txt => 0"), handoff=True)
