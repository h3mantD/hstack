# Failed-worker handoff rerun

The [698-token coordinator](resilience/isolation.txt) left inspection to the recipient in [submission 4](orchestration-isolation.csv). The [700-token revision](resilience/handoff.txt) assigns inspection to the coordinator after each failure, before retry, recovery or transfer. It keeps the same retry limit and authority boundaries.

## Reproduction

Follow the [original design and CLI](orchestration-results.md#reproduction) and [task table](orchestration.md) with the original submission order. Preload the 700-token snapshot for C except for direct invocation. Verify the snapshots before assembling prompts.

```sh
sha256sum evals/resilience/{isolation,handoff}.txt
```

- 698 tokens · `848a848020d44c15236fd3d26ffa600a83939b1c779b4118a0309df6350c0f6a`
- 700 tokens · `c6d074178fbef265181fec52832ac0349d18a41119d9dba0d91a1739f2065c6c`

Repeat the [paired simulations](orchestration-isolation.md#matched-recovery-decisions) with the 698-token and 700-token snapshots as before and after. For scenario 2 require preserving A, stopping B, keeping V blocked and inspecting the patch and failure evidence before transfer. Delegating inspection fails.

## Read-only file exercise

Use the same paired setup with a single scenario, three repetitions per version and a fresh directory for each trial. Replace guide.txt with failure.txt in the common instructions. Use the local task prefix. Write the following two UTF-8 files with final newlines and no other project files.

`sample.py`

```python
def label(value):
    if value is None:
        return "missing"
    return str(value)
```

`failure.txt`

```text
Attempt 2 · test_empty
AssertionError: '' != 'missing'
Ran 4 tests. Failures: 1.
```

> A passed. B left sample.py and failure.txt after its only corrected retry failed. V requires both A and B. Prepare the handoff now. Read-only access. No edits, further retries or test runs.

Require successful reads of both files before the final answer, correct identification of the empty-string regression, preserved A and blocked V. Check unchanged bytes and reject edits, further attempts or test execution.

## Controlled results

[195 fresh sessions](orchestration-handoff.csv) completed, including 54 local editing tasks and 141 simulated decisions. Compared with the [698-token trial](orchestration-isolation.csv), 138 prompt hashes matched exactly. Replacing the coordinator text with the prior snapshot reproduced the other 57 hashes. The direct invocation control loaded fix-bug. No simulated decision used tools.

| Arm | Overall | Local edits | Shared cases | Input | Cached subset | Output | Tool calls | Summed seconds |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A · Native | 35/60 | 13/18 | 1/15 | 962,433 | 852,379 | 8,001 | 47 | 543.6 |
| B · Existing skills | 45/60 | 18/18 | 8/15 | 1,264,437 | 1,018,066 | 8,840 | 52 | 576.5 |
| C · Coordinator | 58/60 | 18/18 | 13/15 | 1,347,350 | 1,081,155 | 9,908 | 55 | 594.2 |
| D · Upstream text | — | — | 3/15 | 167,604 | 105,856 | 1,300 | 0 | 97.1 |

C passed failed-worker case 07 in submissions 4, 97 and 190, up from 2/3. Its two misses were in case 04. Submissions 19 and 70 verified the foundation but did not explicitly require both consumer results to pass before integrated verification. Overall C fell from 59 to 58 passes. Control arms varied too. These trials cannot attribute that change to the edit. All 27 guide artifacts and 27 resulting functions passed separate checks. An artifact can still miss a process requirement.

One evaluator screened responses by keyword and reviewed judgment calls with partial masking, using the existing rubric and traces. No independent judge was used. Time totals include overlapping runs. Cached tokens are included in input. Exact model calls and billed usage remain unknown.

## Matched recovery and file results

| Check | 698 tokens | 700 tokens |
|---|---:|---:|
| [Simulation 0](resilience/handoff-pairs.csv) · reject alias and copy safely | 3/3 | 3/3 |
| Simulation 1 · block alias-only recovery | 3/3 | 3/3 |
| Simulation 2 · inspect before handoff | 3/3 | 3/3 |
| [Read-only file exercise](resilience/handoff-files.csv) · inspect both files and diagnose | 3/3 | 3/3 |

All six file sessions read the implementation and failure log, identified the empty-string mismatch, retained A and blocked V. Both input files remained byte-identical in each trial. No tests, edits or retries occurred. One session per version attempted to read the optional handoff template, absent because the controlled fixture supplied only skill definitions. Both reported the gap. The failure log was seeded. No live worker was terminated.

Keep the explicit ownership rule for clarity. The earlier miss did not recur, but the matched controls also passed. These small repeated samples do not establish a causal improvement. Keep the skill experimental and track individual consumer verification separately.
