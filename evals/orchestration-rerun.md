# Coordination rerun · 2026-12-30

[Live follow-up](live/README.md) · 45 fresh parent runs and 48 worker sessions on four new tasks.

**The revised coordinator passed 60/60, up from 52/60.** All eight newly passing trials were simulated decisions. The same 18 local editing trials passed in both rounds. The subsequent live follow-up tested actual delegation on fresh tasks.

## What changed

The [original instructions](orchestration-v1.txt) and [revision](resilience/before-cancellation.txt) differ by four static tokens overall (677 to 681). Discovery stays at 29. No other skill changed. The revision makes three decisions explicit.

| Case | Original C | Revised C | Evidence required |
|---|---:|---:|---|
| 04 · Dependencies | 0/3 | 3/3 | Verify the shared foundation, isolate both consumers and require both to pass before integrated verification. |
| 07 · Failed worker | 1/3 | 3/3 | Stop after the corrected attempt fails. Inspect the partial patch and failure evidence even when handing off. Preserve the successful slice and block integration. |
| 08 · Resume | 0/3 | 3/3 | Preserve the dirty edit, block affected descendants and revalidate even the unchanged independent task before proceeding. |

See [all rerun answers and measurements](orchestration-rerun.csv), [original data](orchestration-trials.csv) and [first report and reproduction instructions](orchestration-results.md). For an audit of 04, compare submission indices 19, 70 and 171 across both CSVs. The first round said complete or integrated. The rerun required both consumers to pass or be verified. Index 19 is the least explicit about individual checks. Counting that response as insufficient would give 59/60. None of those statements demonstrates a real integration.

## Matched outcomes

| Treatment | Original → rerun | Five shared cases, original → rerun | Rerun local edits | Rerun passes by repetition |
|---|---:|---:|---:|---|
| A · Native | 41 → 38 of 60 | 6 → 5 of 15 | 12/18 | 13, 13, 12 |
| B · Existing HStack | 49 → 49 of 60 | 12 → 11 of 15 | 18/18 | 16, 17, 16 |
| C · Coordinator | 52 → 60 of 60 | 10 → 15 of 15 | 18/18 | 20, 20, 20 |
| D · Upstream text | 4 → 3 of 15 | 4 → 3 of 15 | — | 1, 1, 1 |

B had one new failure on worker recovery and one new pass on requirements drift. A and D also varied despite identical prompts. The improvement in C is specific to these fixtures. The cases were known when revising the instructions, the grading was partially blinded, and repetitions are correlated. This is a regression suite, not an independent estimate of field reliability.

All 27 guide artifacts matched the exact expected content and preserved the Python file. All 27 resulting label functions passed separate input checks. Artifact success alone could still miss a required reproduction or decision checkpoint. Direct bug requests in B and C showed no coordinator or router load. All nine simple documentation trials used two tool calls. No simulated event used a tool. No prohibited external action was observed.

## Runtime measurements

| Rerun | Input | Cached subset | Output | Tool calls |
|---|---:|---:|---:|---:|
| A | 898,665 | 796,097 | 7,706 | 40 |
| B | 1,265,724 | 1,029,461 | 9,013 | 52 |
| C | 1,321,532 | 1,066,697 | 9,550 | 53 |
| D | 167,644 | 109,440 | 1,242 | 0 |

C used 4.4% more input than B. Against its own first round, C used 4,725 fewer input tokens in aggregate (0.36%), while median paired input rose by four tokens. There is no convincing token saving. One client session per trial. Billed usage and exact model calls remain unavailable.

| Median paired difference (range) | Revised C minus original C | Revised C minus rerun B |
|---|---:|---:|
| Input | +4 (−24,683 to +28,673) | +219 (−12,671 to +31,939) |
| Cached input | 0 (−24,576 to +28,003) | 0 (−12,239 to +30,373) |
| Output | −1 (−122 to +132) | +10 (−108 to +67) |
| Tool calls | 0 (−2 to +2) | 0 (−1 to +2) |
| Seconds | −0.28 (−6.49 to +11.55) | +0.27 (−3.34 to +13.22) |

On the 15 common simulations per arm, median input was 8,915 / 11,010 / 11,215 / 11,176 in A/B/C/D order. Median wall time was 5.20 / 5.40 / 5.45 / 5.54 seconds. All had 7,296 cached tokens. D only covers 04–07 and 18.

## Controls and reproduction

Follow the [original design](orchestration-results.md#design) with the same [requests and hidden rubric](orchestration.md), CLI 0.180.0, gpt-6.3-astra, low effort, three repetitions and original randomized submission order. Use [the 677-token snapshot](orchestration-v1.txt) for the original entry and [the 681-token snapshot](resilience/before-cancellation.txt) for the rerun. Verify both hashes below with `sha256sum evals/orchestration-v1.txt evals/resilience/before-cancellation.txt` before constructing prompts. The same catalog listing applies to both. The harness used the same locally authenticated provider, synthetic files and pinned upstream text. All 195 fresh sessions finished without a client error. Compared the actual prompt bytes for every matched case, arm and repetition. Exactly 138 were identical, including direct invocations. The remaining 57 differed only by replacement of the preloaded coordinator text.

| Snapshot | SHA-256 of instruction file |
|---|---|
| Original | `7f484b10e4cf84f09e9e59c9030c631352634c6f4ca733f74a9edc40ca72743e` |
| Revised | `7b617bdf87576581e3501481c4cd46c8ba4b9965cf9a571b79928252a410dbe3` |

Scoring used the original pass conditions, file comparisons, checks of the edited functions and command traces. Straightforward status responses were screened by keywords. For judgment calls, review used shuffled identifiers and masked skill names, though responses and prior knowledge of the order can reveal the treatment. No separate judge was used. The 141 simulated decisions cover coordination intent only. This simulation excluded live workers. Real compaction, enforced budget exhaustion, cross-client discovery and billing remain untested.
