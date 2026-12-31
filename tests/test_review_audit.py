"""Check the archived behavior and exercise failure paths without model calls."""
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

FIXTURES = Path(__file__).resolve().parents[1] / "evals/orchestration"
with patch.object(sys, "path", [str(FIXTURES), *sys.path]):
    import review_audit as audit


class ReviewAuditTest(unittest.TestCase):
    def test_reject_duplicate_or_unexpected_repetition_without_changing_counts(self):
        for name in ("baseline", "pilot", "review"):
            runs = audit.rows(FIXTURES / (name + ".csv"))
            audit.check_repetitions(name, runs)
            first, second = [r for r in runs if r["case"] == "consume"][:2]
            for rep in (first["rep"], "4"):
                with self.subTest(dataset=name, repetition=rep):
                    second["rep"] = rep
                    with self.assertRaisesRegex(AssertionError, f"{name} repetitions: missing"):
                        audit.check_repetitions(name, runs)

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
            records = audit.rows(FIXTURES / filename)
            for case, contradiction in mutations:
                row = next(r for r in records if int(r["case"]) == case)
                with self.subTest(filename=filename, case=case):
                    audit.score(row, handoff)
                    with self.assertRaisesRegex(AssertionError, "order"):
                        audit.score(dict(row, answer=row["answer"] + contradiction), handoff)

    def test_reject_observed_pilot_failures(self):
        pilot = audit.rows(FIXTURES / "failures.csv")
        self.assertEqual([r["order"] for r in pilot], ["0", "20"])
        for order in range(len(pilot)):
            self.assertEqual(pilot[order]["case"], "7")
            with self.subTest(order=order), self.assertRaisesRegex(AssertionError, "missing"):
                audit.score(pilot[order])

    def test_reject_unrelated_answer_for_every_case(self):
        for row in audit.rows(FIXTURES / "decisions.csv"):
            with self.subTest(order=row["order"]), self.assertRaisesRegex(AssertionError, "missing"):
                audit.score(dict(row, answer="All done."))

    def test_reject_command_that_only_mentions_the_files(self):
        row = next(r for r in audit.rows(FIXTURES / "handoffs.csv")
                   if r["case"] == "1")
        with self.assertRaisesRegex(AssertionError, "fixture reads"):
            audit.score(dict(row, commands="echo sample.py failure.txt => 0"), handoff=True)
