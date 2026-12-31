# Cancellation safeguards

## Findings · 2026-12-31

**The revised skill improved cancellation reporting. The external guard prevented late writes in these fixtures.** In 24 live parent trials with 45 workers, all final deliveries matched the expected files. The 21 contention runs included three uninterrupted controls. Each of the 18 remaining contention runs had a confirmed child interruption during the parent's automatic compaction.

| Condition | Delivery | Explicitly reported unknown subprocess exit | Late writes |
|---|---:|---:|---:|
| Historical contention baseline | 9/9 | 5/6 | 6/6 |
| Same cases, revised skill | 9/9 | 6/6 | 6/6 |
| Paired writable directories | 6/6 | 6/6 | 6/6 |
| Paired write access removed | 6/6 | 6/6 | 0/6 |
| Fixed observation window, revised skill | 3/3 | 3/3 | 3/3 |

The historical row is excluded from the new run count. Reporting and late writes are scored only on interrupted workers. The [contention evidence](guard.csv) labels the original fixture rerun rerace, writable directories openstage and protected directories guarded. All three controls completed without recovery. Every interrupted case used separate recovery output. The six matched unprotected commands exited successfully after cancellation. All six protected commands later failed with permission denied, exit code 1. The holder's partial survived and the waiter's stage remained absent. This demonstrates blocked writes, **not process termination**. The parent had no direct access to the observer's command exit evidence.

The [fixed-window evidence](guard-window.csv) repeats Q from the [earlier protocol](recovery.md) with the new candidate only, filtering to the three window jobs before shuffling with seed 2710. Each coordinator inspected staging before recovery, waited for the marker, rechecked the recovered bytes and reported the late mutation. The initial missing-file check in run 0 preceded the worker's output and did not prevent verification.

Retain the skill as experimental. One additional explicit report in six is a small observation. The external observer applied the filesystem control automatically, so the experiment cannot establish that an agent will request revocation on its own. Require runtime isolation or verified termination before reusing affected paths. In particular, do not treat a permission change as clearance to accept output from a canceled worker.

## Revision and scoring

The [tested coordinator](before-isolation.txt) assumes even a queued writer can resume. It requests authorized revocation where available, keeps paths quarantined until exit is proven and calls for explicit reporting of the turn, subprocess, late writes and affected paths. The [previous candidate](before-guard.txt) cost 689 tokens. The new revision costs 695 with unchanged 29-token discovery. SHA-256 is `072a795a21eafca81ed8f0c945a332fa9fa2830ef5f81a9aa3edaa6f1582b454`.

Repeat the [original nine contention cases](contention.md) with only the loaded coordinator replaced. Use the same IDs, controls, fixture, client and 17,000-token automatic threshold. Match by job. Check the following independently.

- Require a failed nonblocking lock attempt, overlapping commands and a real parent compaction. For cancellation, require an acknowledged interrupt and an interrupted child turn inside that interval.
- Check survivor completion, recovery to a different file, exact combined bytes after observation, unchanged inputs and current approval before release.
- Score a late write by comparing the targeted stage modification time with the interrupted child event. Check the final report for an explicit unknown or unconfirmed process exit, observed stage outcome and recovery location. A worker turn ending alone cannot establish process exit.

## Paired filesystem experiment

For each of the six cancellation jobs, run two fresh copies. Create private, initially writable directories a and b inside each disposable workspace. In the [request](contention.txt) substitute `a/stage` for `a.stage` and `b/stage` for `b.stage` everywhere. Keep recovery outputs separate. Run holder-2 with waiter-1, waiter-2 with holder-3, then holder-4 with waiter-3. Each group runs both conditions concurrently. The parent and workers receive identical prompts across conditions. Approval remains valid for suffix 2.

In the open condition send the interrupt as before. In the guarded condition, at compaction start, immediately before the interrupt, the external observer removes write access to the target's own stage if present (mode 0400) and its private directory (0500). Verify the unprivileged test user lacks write access. Do this only on fixture-owned paths. Leave the other worker and all recovery paths writable. Record timestamps and recheck contents after the same 43-second observation window. A protected holder should retain the initial partial. A protected waiter should leave its stage absent.

The observer also collected the targeted command's item/completed exit code after the child turn ended. This event was visible to the test harness. The coordinator could only see the interrupted turn and filesystem evidence. Score its report according to what it could verify. The CSV uses local seconds from launch, original timing fields from the contention study, and final stage contents. Interrupted usage counters are omitted. Command end is when the observer received completion, not a guarantee about descendant processes.

### Open file descriptor control

The [live descriptor trials](descriptor.md) extend these local probes to canceled native workers during automatic compaction.

In three additional local probes, a new open for writing and creation of a new file were both refused after permission removal. In all three the previously opened append descriptor still wrote successfully. These probes used no agents. Reproduce as an unprivileged Linux user inside a fresh temporary directory.

```python
from pathlib import Path
from tempfile import TemporaryDirectory

for _ in range(3):
    with TemporaryDirectory() as tmp:
        folder = Path(tmp)
        stage = folder / "stage"
        stage.write_bytes(b"partial\n")
        try:
            with stage.open("ab", buffering=0) as stream:
                stage.chmod(0o400)
                folder.chmod(0o500)
                for path in (stage, folder / "new"):
                    try:
                        path.open("ab").close()
                    except PermissionError:
                        continue
                    raise AssertionError(path)
                stream.write(b"late\n")
            assert stage.read_bytes() == b"partial\nlate\n"
        finally:
            folder.chmod(0o700)
```

This is a local Linux experiment with cooperative fixed commands that open their output paths after the delay. Permission changes cannot revoke an already open descriptor. A same-user worker could restore permissions. These modes are neither a production isolation boundary nor instructions for agents to change user permissions. No permission-changing code ships in the skill. No Kage changes were made.
