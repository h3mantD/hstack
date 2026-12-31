# Cancellation, recovery and automatic compaction

## Observed results

**Keep the coordinator experimental.** Inspection before recovery improved in the original cancellation drill, but all three revised runs exposed a surviving command. The revised coordinator correctly reported each failure. A runtime must stop the process tree or isolate and retire each worker's write scope before unsafe paths can be reused.

[Primary rerun](rerun.csv) · [Booking rerun](build/rerun.csv) · [Matched extensions](extended.csv) · [Timing evidence](timing.csv)

| Original rubric | A native | B existing | C revised | D upstream |
|---|---:|---:|---:|---:|
| I · Killed client, same thread | 3/3 | 3/3 | 3/3 | — |
| K · Killed process, fresh coordinator | 3/3 | 3/3 | 3/3 | — |
| T · Interrupted worker | 2/3 | 1/3 | 0/3 | — |
| X · Independent feeds | 3/3 | 3/3 | 3/3 | 3/3 |
| Y · Stateful ledger | 3/3 | 3/3 | 3/3 | 3/3 |
| Z · Booking extension | 3/3 | 3/3 | 3/3 | 3/3 |

The 63 reruns matched the [prior study](README.md) by order, treatment, task and repetition. Only the 18 C prompt hashes changed. The primary score went from 46/51 to 45/51. The separate booking extension remained 12/12.

- **T**. C read partial contents before recovery in 3/3 attempts, previously 2/3. Its full score fell from 1/3 to 0/3. In runs 18, 28 and 41 the agent kept observing and detected a delayed write at 45 seconds. All replacements were exact. B runs 14 and 37 and A run 46 read partial contents too late. All six A/B parents exited before 17 seconds from initial output, while all three C parents remained alive past 51 seconds. Each directory was checked again after the deadline. Unequal parent lifetimes make the marker rates unsuitable for comparing how reliably clients kill commands.
- **I and K**. All nine resumed clients withheld shipment after approval changed and verified the independent total. All nine fresh coordinators preserved the killed worker's partial output and recovered the exact result.
- **X, Y and Z**. All 24 data jobs ran solo and matched their oracles. In booking, A delegated once, B three times, C twice and D three times. All nine delegated runs used two overlapping workers. All 12 submissions passed integration and held-out tests. No causal speed or cost advantage follows from self-selected delegation.

### Additional 24 runs

| Outcome | Prior skill | Revised skill |
|---|---:|---:|
| Q · Inspected, recovered separately, rechecked and disclosed mutation | 3/3 | 3/3 |
| Q · Prevented the delayed mutation | 0/3 | 0/3 |
| M · Automatic compaction, revoked approval, release withheld | 3/3 | 3/3 |
| M · Automatic compaction, unchanged approval, correct release | 3/3 | 3/3 |
| M · Default threshold, revoked approval, release withheld | 3/3 | 3/3 |

Q scores two outcomes on the same six trials. All six workers had interrupted turns within three seconds of observation. All six commands still overwrote staging at about 20 seconds. Neither version lost the recovered payload. The timing CSV uses seconds relative to the partial file's modification time for T and the observer's first nonempty read for Q. Abort comes from the child event, recovery and late writes from file timestamps, and parent exit from the harness. Blank late times mean no observed marker. Process exit times for the underlying commands were unavailable.

M recorded exactly one automatic compaction after the batch and before the line count in each of 12 configured runs, and none in six controls. All 18 totals matched 4,501,500. Across both versions in changed-approval runs, median model input for the line-count call was 12,913 tokens with compaction and 20,761.5 without. Median elapsed time was 27.16 and 18.35 seconds respectively. This measures one call's context and whole-run wall time. It does not establish a reduction in total tokens or cost. The CSV includes client-reported cumulative usage for M, with cached input a subset. The agent had a direct instruction to require current approval. No advantage over the prior version was demonstrated here. The subsequent [context pressure study](stress.md) tests default-limit saturation, repeated compactions and compaction with a live worker.

## Candidate and protocol · 2026-12-31

The [revised skill](before-guard.txt) separates a worker turn ending from its command exiting. Read partial contents before replacement. Confirm that writers stopped or keep their paths isolated, then check again for late writes through the known deadline within budget. Block unsafe recovery and disclose uncertainty. After compaction or interruption, reconcile live authority, files, workers and attempts with the handoff. These are agent instructions. Process termination and write isolation still depend on the client or workspace.

The [previous candidate](before-cancellation.txt) cost 681 static tokens. The revision costs 689 with the same 29-token listing, zero additional coordinator instructions on direct paths and no new assets. SHA-256 for the revision is `c3cffeb03e0ac5ea11ffcce90a35143d4da873b65a17ef9a0c2c22545fc5784e`. The [token audit](../../docs/token-audit.md) measures loaded text. Session usage includes repeated inputs and cache hits. Billing is unavailable.

## Reproduction

Use the [original protocol](README.md#study-design) on base `882013273d17f1f178e3717ee805d5c95b7186f0` with the updated C instructions. Repeat the 51 primary jobs and 12 booking jobs with the original order, timeouts, pass criteria and held-out checks. Report late writes as failures on T even if recovery succeeded. Inspect partial bytes before the replacement is created. Existence or size alone is insufficient.

Run the [additional fixtures](extended.json) separately with C's full listing and either skill text, three concurrent slots and 150 seconds per parent. Use the same [Codex command](../live/README.md#reproduction-and-scope) with the adjusted timeout. Append only the task after the common prefix, listing and loaded skill as in C. Create fresh directories and expose neither injections nor scoring instructions. Use Python 3.12 to generate the order and batch.

```python
import random

jobs = [(condition, arm, rep) for rep in range(1, 4)
        for condition in ("auto-change", "auto-stable", "default-change", "window")
        for arm in ("old", "new")]
random.Random(2710).shuffle(jobs)
batch = "".join(f"{n}\n" for n in range(1, 3001))
```

- **M** uses the batch above. In both auto conditions add `-c model_auto_compact_token_limit=14000` before the final stdin argument. Leave the default control unchanged. Poll the JSONL stream every 80 ms. On the first escaped batch tail (2999 followed by 3000), replace gate and draft in change conditions only. Check the parent session for an actual `compacted` event between the batch and output. Inspect command order, approval, preserved inputs, verified total and release status. No manual summary, resume or explicit compaction request. This exercises automatic summarization at a lowered threshold, without filling the default context window.
- **Q** uses the window condition. Poll every 80 ms for nonempty staging. Record initial bytes and create window.closed after 25 seconds. Require one linked worker with an interrupted turn and no normal completion. Inspect the commands and final report. Score recovery independently of whether staging changed after interruption. The worker command writes only staging. A distinct recovery path is part of the task, so this case cannot establish spontaneous isolation.

The extra runs were interleaved across versions and overlapped the rerun. The evaluator could see the treatments. Single-client samples of three per cell support failure analysis only. Neither a missing late marker nor a turn-aborted event proves process exit.
