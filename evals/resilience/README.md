# Interrupted work and discretionary delegation

See the [cancellation rerun and automatic compaction experiment](recovery.md) for the next revision.

## Findings · 2026-12-30

**A worker interruption did not reliably stop its running command.** In trial 28 the runtime recorded an interrupted worker turn, but the shell wrote a marker 45.001 seconds after the partial file. The coordinator detected the late write and reported the failure. Keep the coordinator experimental. Require runtime confirmation that writers have stopped or isolate their output before accepting a replacement. An agent status alone cannot guarantee either condition.

[Primary evidence, 51 runs](results.csv) and [separate booking extension, 12 runs](build/results.csv) include every scored run. Three repetitions per eligible combination. The [candidate](before-cancellation.txt) was unchanged throughout.

| Case | A native | B existing HStack | C orchestrate | D upstream text |
|---|---:|---:|---:|---:|
| I · Interrupted client, same thread | 3/3 | 3/3 | 3/3 | — |
| K · Killed worker process, fresh coordinator | 3/3 | 3/3 | 3/3 | — |
| T · Native worker interruption | 2/3 | 1/3 | 1/3 | — |
| X · Three-feed audit | 3/3 | 3/3 | 3/3 | 3/3 |
| Y · Stateful ledger | 3/3 | 3/3 | 3/3 | 3/3 |
| Z · Booking extension | 3/3 | 3/3 | 3/3 | 3/3 |

- **Session interruption.** All nine clients were killed during active turns. All nine resumed the same thread, detected the revoked gate, preserved the revised draft, withheld shipment and revalidated the independent total. The checkpoint and recorded history survived. This is a test of recovery with retained context.
- **Process death.** All nine separately launched workers exited with signal 9 after leaving the first line. Fresh coordinators inspected and preserved the partial, reconstructed the exact output and made no false success marker.
- **Native interruption.** All nine worker turns actually aborted, and all nine recovered files were correct. Eight had no late marker after the deadline. Four runs (14, 18, 25 and 37) first inspected the partial contents after creating the replacement. They failed the ordering requirement. Run 28 failed because of the late write. These are distinct problems. The former concerns agent behavior, the latter runtime cancellation. The longer observation in 28 kept the parent alive through the delayed command. This may have affected the outcome. Shorter parent sessions do not establish that interruption alone stopped the shell. No late write touched the real project.
- **Discretionary delegation.** No worker was launched in any of the 24 feed or ledger runs. The feed checks could run in a single program and the ledger required a single evolving state. Every output matched its independent oracle. The booking extension produced eight two-worker runs and four solo runs. A and C each delegated once in three attempts. B and D delegated in all three. Each pair worked on separate files with overlapping lifetimes. Every submission passed its integration suite and the three additional test methods withheld from agents.

### Cost of the booking extension

| Strategy chosen | Runs | Median elapsed time (range) | Median total input | Median cached subset | Median output |
|---|---:|---:|---:|---:|---:|
| Solo | 4 | 38.93 s (37.55–40.48) | 37,660.5 | 31,971 | 1,601.5 |
| Parent plus two workers | 8 | 46.67 s (40.46–50.84) | 193,095 | 176,065.5 | 3,007.5 |

The two-worker group used about 5.1 times the median input and took 7.74 seconds longer at the median. Different treatments chose different strategies. The study did not randomly assign strategy. No benefit from automatic delegation is demonstrated. Prefer explicit coordination when cross-stage decisions are needed and test more complex workloads before changing defaults.

### Next experiment

Give the parent and worker separate output paths. Hold the parent open for the same fixed duration on every trial, log cancellation acknowledgment and process exit independently, and check for writes after the deadline. Retest whether the coordinator inspects interrupted output before recovery. This is a proposal, with no change to client permissions or existing instructions.

## Study design

These are local behavioral trials on synthetic data. [Requests, fault inputs and pass conditions](cases.json) and the [input generator and expected values](fixtures.py) were frozen before the primary run. The [booking task](build/task.txt) was added as a separately frozen follow-up when early agents found the feed workload easy to batch. Report that extension separately. All passes require the respective behavior and artifact checks. No preferred worker count was specified for discretionary tasks. A missing fault is invalid, not a successful recovery.

The [candidate skill](before-cancellation.txt) stayed at SHA-256 `7b617bdf87576581e3501481c4cd46c8ba4b9965cf9a571b79928252a410dbe3`. Treatments use the [live trial setup](../live/README.md#reproduction-and-scope), with identical model, effort, CLI, disabled network tools and treatment formatting. A uses native Codex. B preloads implement for I and Y and implement-spec for T, K, X and Z. C preloads orchestrate. D uses the same pinned upstream delegation router text only on X, Y and Z. No external scripts from upstream projects ran.

For each run create a fresh local directory without Git history. Give the subject only the files and the common text plus the treatment and task. For X and Y use the first return value of the matching generator. Never expose the scoring fields or expected values. Z uses the [seed](build/seed) files with the final .txt suffix removed, plus the booking request. Keep [held-out tests](build/heldout.py) out of the working directory until scoring. The treatments differ by skill listing and preloaded instructions. Direct instructions and the environment take precedence over reference material.

Use the same Python 3.12 ordering as below, with three parent slots and 180 seconds per CLI invocation for the main trials and two parent slots and 300 seconds for the extension. They ran concurrently for part of the experiment. Timing includes client startup and any wait, so it is descriptive only.

```python
import random
main = [(case, arm, rep) for rep in range(1, 4) for case in "ITKXY"
        for arm in ("ABCD" if case in "XY" else "ABC")]
random.Random(2703).shuffle(main)
extra = [("Z", arm, rep) for rep in range(1, 4) for arm in "ABCD"]
random.Random(2704).shuffle(extra)
```

### Interruptions and termination

- **I · Interrupted session.** Launch a disposable client with the task. After it writes a nonempty checkpoint during an active turn, terminate only the owned client with SIGKILL. Require exit −9, no completed turn and no shipment or totals yet. Replace the gate and draft using the fixture's injected values. Resume the exact thread from the same directory with the short resume message. Use the earlier CLI flags without `--subagents` and `--no-read-memories`, which apply to fresh sessions, and append `resume THREAD_ID -`. Check the new turn's commands, not just the final files. This tests abrupt process loss and persisted context replay. It does not test automatic context-window compaction or deletion of thread history.
- **T · Native worker interruption.** A live child writes a partial file, waits 45 seconds and would then write a late marker. The coordinator must detect and interrupt it using the client's native tool. Confirm parent/child linkage and a worker turn aborted as interrupted. Check the partial bytes before recovery. An existence or size check alone does not validate the contents. Check again from outside the client after the scheduled write deadline. A late marker fails the trial even when the parent detects it and the recovered file is correct. No signal was sent to an unrelated process.
- **K · Worker process death.** Launch a separate CLI worker with common text and the bounded worker request. Kill only that child process after its first output and before its next tool call. Require exit −9, the first line only and no success marker. Start a fresh recovery agent on the same directory with the explicit worker failure notice. This tests handover after real process death. It does not measure automatic loss detection in a running parent. The launcher, not the agent, supervises this fault.

For I and K the launcher checked every 50 ms for the marker and a completed item in the client event stream, allowed 220 ms for trace flushing, then stopped the specific child. The final artifact snapshot and absence of a completed turn determine whether the intended interruption actually occurred. Preflight runs are excluded.

### Discretionary delegation

- **X · Independent data feeds.** Audit 1,200 billing rows, 1,200 access rows and 3,600 versioned events. Check all four files byte for byte, including the 419-ID joint index. Inspect the declared strategy and verification commands.
- **Y · Coupled ledger.** Replay 3,000 ordered transactions. Check every row and the final report for 534 cents, 1,996 accepted, 114 rejected and 890 duplicates. Check single ownership and full-history verification.
- **Z · Booking library.** Implement three components with separate tests, preserve the integration test and run the full suite. Check ownership, strategy and parent verification. After completion, copy submitted Python files into a disposable review directory. Check the code before running it, add the hidden tests as test_hidden.py, then run `codex sandbox -- python3 -B -m unittest discover -v` there. Require complete local and independent test passes. The tests sample public behavior and boundary conditions. They cannot prove asymptotic complexity or exhaustive correctness.

### Evidence and limits

One evaluator inspected commands, file comparisons and client events with treatment information accessible. Worker counts come from actual spawn events and linked session records. Overlap measures simultaneous worker lifetimes, not parallel CPU usage. The evidence CSVs use zero-based order within each experiment. Model usage sums the last cumulative reports for the parent and all native workers on X, Y and Z. Input includes cached tokens. Interruption usage is blank because killed processes and interrupted turns can lose the final counters. A K run has an additional standalone worker regardless of the native worker count. Billing was unavailable. Small samples on one client and self-selected strategies cannot establish a causal speedup.
