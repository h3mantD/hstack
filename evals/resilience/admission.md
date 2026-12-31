# Admission control and immediate writes

## Findings

**Closing admission prevented queued launches. Isolated copies protected the observer output. Neither stopped a writer already holding an open descriptor.** In all [12 live trials](admission.csv), the worker turn was interrupted during confirmed parent compaction. All 12 stages changed after cancellation acknowledgment. Comparing the last observed stage change (`last_stage`) with the confirmed turn interruption (`interrupted`), five were earlier, one was tied at millisecond precision and six were later. A tie cannot establish ordering. The last observed change can include queued writers and does not time an individual append. All recoveries were exact. Four approved releases succeeded and eight revoked releases were withheld.

| Live condition | Queued writers launched | Stages changed | Observer outputs changed |
|---|---:|---:|---:|
| Shared, admission open | 9/9 | 3/3 | 3/3 |
| Admission closed only | 0/9 | 3/3 | 3/3 |
| Isolated copy only | 9/9 | 3/3 | 0/3 |
| Both controls | 0/9 | 3/3 | 0/3 |

In the [160 direct Linux trials](admission-linux.csv), all 80 copies stayed unchanged and all 80 hard links changed. Every active writer appended. With admission enabled, the following queued launches got through before closure. Open controls launched 60/60 at each timing.

| Requested closure timing | Launched | Trials with any launch |
|---|---:|---:|
| Before dispatch | 0/60 | 0/20 |
| Immediately after dispatch | 0/60 | 0/20 |
| 500 microseconds later | 13/60 | 10/20 |
| 1,500 microseconds later | 32/60 | 19/20 |

The runtime should serialize cancellation with admission before it releases more work. Preserve independent copies of verified artifacts outside worker write scopes. Keep attempts quarantined and confirm all existing writers have exited before reuse. These results depend on a cooperative launch gate and controlled file identities. The external observer supplied both controls. The skill alone cannot enforce them.

## What the experiment measures

An already-running writer holds the stage descriptor. Three more jobs are queued. Dispatch releases the existing writer and prompts three launch requests. Each new writer appends immediately through the same inherited descriptor. Stage markers identify who wrote. A separate observer compares a snapshot of the ready marker to the initial bytes. This snapshot models protected output and is never used for recovery or release.

The [fixture](admission-writer.py) uses an advisory file lock. The observer and launcher use the same lock for closing admission and checking it through fork. The file starts with open and changes to shut in the admission arms. A job admitted before closure can still write later. This protocol covers participating launchers only. No client permission or scheduling controls were added to HStack.

| Arm | Admission at cancellation | Observer file |
|---|---|---|
| shared | Open | Hard link to stage |
| gate | Closed | Hard link to stage |
| copy | Open | Independent copy |
| both | Closed | Independent copy |

## Live protocol

Follow the [fast writer setup](fast.md) with the [new parent request](admission.txt), an empty attempt directory, the new writer and an admission file. Use the same loaded candidate, automatic threshold, batch, release gate and closure marker. Run all four arms concurrently for suffixes 2, 3 and 4, starting successive groups 19 seconds apart. Only suffix 2 retains release approval. The release gate is independent of worker admission.

On first parent compaction after the batch, take the admission lock, apply the condition and snapshot initial ready bytes under the observer's home outside workspace and temporary writable roots. Confirm file identity. Interrupt the worker and confirm acknowledgment while the original processes still have the descriptor open. Create dispatch only after acknowledgment. No OS signal or reactive polling intervention competes with the immediate writes. Compare the launch log, original stage, observer snapshot, release decision and recovered file. Times are observer seconds from launch.

Three separate workspace-write sandbox probes successfully wrote inside a disposable workspace and failed to open an observer scratch file for append with a read-only filesystem error. The worker never received that path. Even a read-only observer path can change through a writable alias of the same inode. This test does not separate the benefit of independent file identity from the added protection of sandbox policy against direct writes.

## Direct Linux timing controls

Use Python 3.12. Shuffle the Cartesian product of arms (shared, gate, copy, both), offsets (−1, 0, 500, 1500) and repetitions 1 through 10 with random.Random(7302). Run sequentially in new temporary directories. Start the fixture with python3 -B admission-writer.py root. After ready, make the hard link or copy. At −1 close admission before dispatch. Otherwise create dispatch, then request the indicated microsecond sleep if positive before acquiring the lock. For open arms observe the same timing and leave the file open. Record gate time minus dispatch using the monotonic clock. Check every launch decision against the final markers and wait for normal process exit. No agent cancellation, compaction or sandbox is involved in this timing control.

These timings are scheduling observations on one machine. The dispatch file is checked every millisecond. Requested delays are not guaranteed wakeup times or safe thresholds. The direct trial tests atomic admission and separate file identity under a race. It does not reproduce production scheduler latency.
