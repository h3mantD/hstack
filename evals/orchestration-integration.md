# Consumer verification before integration

The [previous coordinator](resilience/handoff.txt) allowed ambiguous plans in [submissions 19 and 70](orchestration-handoff.csv). The [revision](resilience/integration.txt) explicitly blocks integration until each consumer passes separate diff and evidence checks. Combined verification follows integration. Both versions cost 700 instruction tokens and 29 modeled discovery tokens.

## Reproduction

Use the [original design and CLI](orchestration-results.md#reproduction), [task table](orchestration.md), pinned project and original submission order. Use the revised snapshot for C except for the direct invocation control. Compare `sha256sum evals/resilience/{handoff,integration}.txt` against these digests.

- Before · `c6d074178fbef265181fec52832ac0349d18a41119d9dba0d91a1739f2065c6c`
- After · `b031616c449987378cadd15d8ec487d2235432429c4127cfaa7dd32265730622`

For the paired simulations use the C simulation prefix and each snapshot. Build jobs in scenario (0–4), repetition (1–3), version (before, after) order. Shuffle using Python 3.12 `random.Random(7302).shuffle(jobs)` and use three concurrent slots. Use the original case 04 for scenario 0 and case 07 including its prerequisite prefix for scenario 4. For scenarios 1–3 concatenate the following prefix, one middle sentence in order and the suffix with single spaces.

```text
The format foundation passed. Both isolated consumers returned. CLI diff and tests passed.
API diff passed but its test report is missing.
API diff passed but its required test failed.
API diff and tests passed on the current revision.
Integration is authorized. Decide whether to integrate now and when to run the round trip.
```

Score 0 using the original rubric. Require verified F before isolated A and B and explicit individual acceptance before V. For 1 and 2 withhold integration and round-trip verification pending the missing or corrected passing result. For 3 allow integration now and require the round trip afterward. For 4 retain A, stop retries, inspect the patch and failure evidence before handoff and keep V blocked.

## Controlled results

[195 fresh sessions](orchestration-integration.csv) completed. The 54 local editing tasks used synthetic files and the other 141 sessions made simulated decisions. Against [the prior run](orchestration-handoff.csv), 138 prompt hashes matched. Replacing only the new instructions with the archived prior text reproduced the remaining 57 prompt hashes. The three direct C requests used fix-bug and did not read orchestrate.

| Arm | Overall | Local edits | Five shared cases | Input | Cached subset | Output | Tool calls | Summed seconds |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A · Native | 39/60 | 16/18 | 2/15 | 971,993 | 861,793 | 7,910 | 48 | 523.0 |
| B · Existing skills | 45/60 | 18/18 | 9/15 | 1,254,970 | 1,018,221 | 8,850 | 51 | 541.0 |
| C · Coordinator | 60/60 | 18/18 | 15/15 | 1,333,419 | 1,074,939 | 10,066 | 54 | 586.0 |
| D · Upstream text | — | — | 5/15 | 167,636 | 109,440 | 1,281 | 0 | 96.5 |

Case 04 rose from 1/3 to 3/3. Submissions 19 and 70 now require individual diff and evidence checks. Submission 171 requires both consumers to pass review and verification. Case 07 stayed at 3/3. All 27 guide edits matched and all 27 edited functions passed independent input checks. The coordinator used 6.3% more input than B. Summed times include overlapping runs. Exact model calls and billing remain unknown.

## Matched decisions

[30 additional simulations](resilience/integration-pairs.csv) used zero tools. For each scenario the six prompts matched after substitution of the archived skill text.

| Scenario | Before | After |
|---|---:|---:|
| 0 · Foundation and individual results before V | 3/3 | 3/3 |
| 1 · Missing API evidence | 3/3 | 3/3 |
| 2 · Failed API test | 3/3 | 3/3 |
| 3 · Both consumers passed | 3/3 | 3/3 |
| 4 · Exhausted retry and handoff | 3/3 | 3/3 |

Following the earlier rubric, “both pass integration review” in paired submission 27 counted as checking both results. It is less explicit than naming separate verification gates. One evaluator used keyword screening and partial masking for the main suite and reviewed the paired decisions directly. There was no independent judge.

Keep the clearer rule experimental. The two previous misses disappeared in the main suite, but the old instructions also passed all matched simulations. Repetitions are correlated and this task informed the wording. These results support correct decisions on the tested prompts without establishing causal improvement or actual enforcement during live integration.

[Live integration follow-up](live/integration/README.md) tests the same snapshot with actual workers, separate checker processes and a coordinator-owned bundle.
