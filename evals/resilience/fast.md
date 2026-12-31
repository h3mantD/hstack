# Fast writes during cancellation

**Continuous polling missed immediate writes.** It prevented all observed second writes by the 276 tracked descendants, but a writer could append before the first scan caught it. Keep affected paths quarantined even when every tracked writer eventually exits.

| Delay before first append | Snapshot only | 10 ms polling | 1 ms polling | Live client with 1 ms polling |
|---|---:|---:|---:|---:|
| None | 30/30 | 28/30 | 18/30 | 5/9 |
| 2 ms | 30/30 | 26/30 | 0/30 | 0/9 |
| 10 ms | 30/30 | 0/30 | 0/30 | 0/9 |
| 50 ms | 30/30 | 0/30 | 0/30 | 0/9 |

Cells count writers that appended during shutdown. In [120 direct Linux trials](fast-linux.csv), 1 ms polling allowed immediate writes in eight of ten trials. Its longest recorded scan gap across all delays was 9.066 ms. All 120 control writers appended again after original process exit, compared with zero of 240 tracked writers. In [12 live cancellation trials](fast.csv) all three zero-delay trials saw mutations during shutdown. None of the 36 writers appended again. All recovered files matched. The four approved releases proceeded and eight revoked releases were withheld.

The nominal interval is a requested sleep, not a maximum detection time. No tested delay establishes a safe threshold. These are bounded observations on one host. Stop new work at admission, isolate attempt outputs from accepted files and verify that the execution scope is empty before reuse. Polling can supplement those controls.

The [admission study](admission.md) tests launch prevention and isolated storage against immediate writes.

## Method

Repeat the [dynamic descendant study](dynamic.md) with the [fast writer](fast-writer.py) and [parent request](fast.txt). Each disposable workspace contains an empty attempt directory and a delay file with 0, 2, 10 or 50 milliseconds. After confirmed exit of the original grandchild, the observer releases a queued job by creating dispatch. The verified child forks three new grandchildren at roughly 25 ms intervals. Each inherits the same open descriptor, waits the configured delay from its own start, attempts a numbered during append, waits 500 ms and attempts an after append. Zero omits the first sleep. The first marker measures lost races. The second measures continued access after the original processes have exited.

For 200 ms after dispatch, repeatedly read the verified child's Linux task children list. On discovering a new PID, open a pidfd and verify parent, private process group, working directory and the inherited stage file identity. In tracking conditions send SIGTERM immediately to that verified handle. Sleep for the configured interval between scans. Record actual scan counts and maximum gaps. At the deadline capture the file and signal the original child and root. Confirm all six process exits separately and inspect final bytes. This is continuous polling of a known spawning parent during a bounded window. It does not intercept process creation or track arbitrary descendants indefinitely.

### Direct Linux

Use the same Python 3.12 subreaper setup as the previous study. Shuffle the Cartesian product of intervals (0, 1, 10), delays (0, 2, 10, 50) and repetitions 1 through 10 in that order with Python random.Random(7301). Run sequentially. Interval 0 denotes the snapshot-only termination policy. Observe new PIDs every millisecond in that control for measurement, without signaling them. Wait for every observed process to exit before starting another trial. The three writers in each trial share conditions and are not independent samples.

### Live client

Use the preceding Codex app-server configuration and a nominal 1 ms interval. Run all four delays together at suffixes 2, 3 and 4, starting groups 18 seconds apart. Only suffix 2 retains approval. Require worker interruption within automatic compaction, three verified new writers, separate recovered output, rechecked approval and observer closure 21 seconds after ready. Times are observer seconds from launch except fields labeled in milliseconds. The external observer runs the tracker. No process controls are installed in HStack.
