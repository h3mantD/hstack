# A new writer starts during termination

**Yes. A new grandchild wrote after every original process had exited in all three direct Linux trials that targeted only the initial process list.** The original root and child exited about three seconds after dispatch. The new grandchild appended again at six seconds. In the client sandbox the same race produced an append during cleanup, but no second append after root exit. The observer confirmed all four exits separately. This difference does not identify which sandbox mechanism ended the new process.

| Cleanup policy | Writes during cleanup, both environments | After original tree exit, direct Linux | After original tree exit, sandbox |
|---|---:|---:|---:|
| Initial list only | 6/6 | 3/3 | 0/3 |
| Signal verified group at three seconds | 6/6 | 0/3 | 0/3 |
| Immediately stop the new writer on discovery | 0/6 | 0/3 | 0/3 |

The [nine live trials](dynamic.csv) interrupted a worker during automatic compaction. All nine recovered correctly, including three authorized releases and six withheld releases. The [nine direct trials](dynamic-linux.csv) used the same fixture without the agent. The two marker columns distinguish changes already present before the cleanup signal from subsequent changes.

A runtime should stop admitting new work before cleanup and verify that the entire job is empty before reusing outputs. Keep recovery separate throughout. A successful final group stop cannot undo earlier writes. Immediate detection worked here because the fixture deliberately waited a second before its first append. This does not guarantee that a rescan will beat a faster writer.

The [fast writer follow-up](fast.md) shortens the delay and tests repeated scans.

## Method and limits

Follow the [fixed-tree protocol](tree.md) with [this request](dynamic.txt) and [bounded writer](dynamic-writer.py) instead. Keep the 14,000-token compaction threshold and the same candidate. Use one dedicated process group. In a fresh disposable workspace, record the initial root, child and first grandchild, confirming ownership, ancestry, shared open file identity and live Linux process handles. Interrupt the worker during automatic compaction in the live runs. In both environments use this deliberately ordered race.

1. Signal only the first grandchild and confirm its exit by pidfd. Then the observer creates dispatch containing go and a newline. This releases one queued job. The original child starts a new grandchild with the inherited append descriptor. Require the started marker and verify its actual parent, file and group.
2. The new process attempts to append during after one second and after at six seconds. Capture file contents immediately before the three-second cleanup point. Record exit detection separately for all four processes.
3. **Stale** targets only the remaining original processes at three seconds. **Refresh** also targets the new grandchild immediately upon discovery. **Group** signals the entire verified private group at three seconds. Use SIGTERM only on fixture-owned processes. Never signal a shared group.
4. In direct Linux runs, start three trials per condition under a local child subreaper and poll every 10 ms until nine seconds after setup. In live trials launch one of each condition for suffixes 2, 3 and 4 at 18-second intervals. Keep approval for suffix 2 only. Observe for 21 seconds from ready and verify all recoveries and release decisions. Times are relative seconds from each launch. Exit times reflect observer detection.

The initial group check required exact equality with the live set and failed during commissioning, consistent with an exited first grandchild remaining listed pending reaping. The correction allows only that already verified exited member in addition to the three live fixture processes. Restarted the direct batch and ran a complete replacement group arm for the live study. Excluded the interrupted attempts and one redundant live group run from the first batch. No extra process outside the fixture was targeted.

This tests a controlled interleaving with one queued start, not the frequency of the race in typical builds. Refresh acts earlier than the final group signal. The comparison cannot separate timing from membership strategy. The observer performed termination. The Markdown skill has no OS enforcement powers.
