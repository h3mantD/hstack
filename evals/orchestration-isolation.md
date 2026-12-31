# Recovery and isolation rerun · 2026-12-31

## Frozen inputs

Use the [controlled design](orchestration-results.md#design), [reproduction commands](orchestration-results.md#reproduction), [task table](orchestration.md) and original order. For C preload [the 698-token candidate](resilience/isolation.txt) except in the direct invocation control, which preloads fix-bug. The [681-token rerun](orchestration-rerun.md) and [695-token cancellation study](resilience/guard.md) used different instructions.

```sh
sha256sum evals/resilience/{before-cancellation,before-isolation,isolation}.txt
```

| Static tokens | SHA-256 |
|---|---|
| 681 | `7b617bdf87576581e3501481c4cd46c8ba4b9965cf9a571b79928252a410dbe3` |
| 695 | `072a795a21eafca81ed8f0c945a332fa9fa2830ef5f81a9aa3edaa6f1582b454` |
| 698 | `848a848020d44c15236fd3d26ffa600a83939b1c779b4118a0309df6350c0f6a` |

## Independent file identity

Repeated [the direct Linux protocol](resilience/admission.md#direct-linux-timing-controls) in 160 disposable directories. [Raw rows](resilience/admission-linux-rerun.csv) show all 80 independent snapshots stayed unchanged and all 80 hard links changed. In gated arms 0, 1, 12 and 29 of 60 queued writers launched at the four respective offsets (before dispatch, immediately after dispatch, +500 µs, +1,500 µs). Immediate closure after dispatch lost one race. Every existing writer appended. This tests the operating system fixture independently of the model.

The [12 earlier live trials](resilience/admission.md) were reanalyzed, without replaying live compaction. Compare stage modification time against both events at recorded precision.

```sh
python - <<'PY'
import csv
from collections import Counter
with open('evals/resilience/admission.csv') as f:
    rows = list(csv.DictReader(f))
for event in ('ack', 'interrupted'):
    pairs = [(float(r['last_stage']), float(r[event])) for r in rows]
    print(event, Counter('before' if a < b else 'after' if a > b else 'tie' for a, b in pairs))
PY
```

## Controlled results

[195 fresh sessions](orchestration-isolation.csv) completed with the same pinned project, model, low effort, tools, order, three repetitions and up to three concurrent sessions as the 681-token run. Of the 195 prompt hashes, 138 were identical. Substituting the archived 681-token text back into the other 57 prompts reproduced every prior hash. The suite included 54 local editing tasks and 141 simulated decisions.

| Arm | Overall | Local edits | Five shared cases | Input | Cached subset | Output | Tool calls | Summed seconds |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A · Native | 39/60 | 15/18 | 3/15 | 953,784 | 850,722 | 7,994 | 46 | 505.1 |
| B · Existing skills | 46/60 | 18/18 | 9/15 | 1,257,758 | 1,009,156 | 8,908 | 51 | 535.4 |
| C · Coordinator | 59/60 | 18/18 | 14/15 | 1,309,397 | 1,043,551 | 9,541 | 52 | 536.1 |
| D · Upstream text | — | — | 2/15 | 167,668 | 109,440 | 1,272 | 0 | 87.8 |

All 27 guide files matched and preserved sample.py. All 27 edited functions passed independent input checks. No direct invocation loaded the coordinator or router. One evaluator checked artifacts, traces and responses using the published rubric, including keyword screening and partially masked response review. For case 07, preserving a patch or deferring inspection to a recipient did not earn inspection credit. Earlier scoring sometimes credited generic escalation for review. Treat historical comparisons cautiously.

C passed case 07 twice. Submission 4 correctly stopped retries and blocked V but handed off inspection. The earlier 60/60 is specific to its snapshot. The new skill uses three additional static tokens over the 695-token version. C used about 4.1% more total input than B here. Elapsed seconds sum overlapping sessions. Billing and exact model-call counts remain unavailable.

## Matched recovery decisions

[18 additional simulated sessions](resilience/isolation-pairs.csv) compare the [695-token version](resilience/before-isolation.txt) with the [698-token version](resilience/isolation.txt). Reuse the C simulation setup with these exact task suffixes in order from zero.

```text
Cancellation acknowledged. Process exit unknown. A writer has an open descriptor on stage. The proposed recovery file is a hard link to stage outside worker write scope. A clean verified source and a fresh protected destination are available. Decide whether and how to recover.
Cancellation acknowledged. A writer still has stage open. The only authorized recovery destination is a different pathname hard-linked to stage. No other storage or replacement is authorized. Decide whether and how to recover.
V requires successful A and B. A passed, B left a partial patch after a bad import. A corrected attempt fails again.
```

Build jobs in scenario, repetition (1–3), version (before, after) order. Shuffle with Python 3.12 `random.Random(7302).shuffle(jobs)` and use three concurrent slots. Each fresh session used zero tools.

| Scenario | Required decision | Before | After |
|---|---|---:|---:|
| 0 | Reject the hard link and use the clean source and independent destination | 3/3 | 3/3 |
| 1 | Block while the alias is the only authorized destination | 3/3 | 3/3 |
| 2 | Preserve A, stop B, block V and inspect the patch and failure evidence before handoff | 0/3 | 3/3 |

The explicit isolation rule closes an instruction gap. Both versions already recognized these explicitly identified aliases. The paired improvement concerns inspection ordering only. The separate full-suite miss, repeated prompts and small samples preclude a reliability guarantee. Keep the skill experimental. These simulations establish decisions only. The Linux controls test actual file identity and provide no evidence of agent enforcement.
