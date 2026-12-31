# Cancellation with a previously opened file descriptor

## Results · 2026-12-31

**A separate file contained the write. Only verified writer termination stopped it in this experiment.** All 15 scored runs had the same prompt, an open descriptor before intervention, an acknowledged interrupt during parent compaction and a live writer at acknowledgment. All 15 recovered outputs matched the source. Five approved releases succeeded and ten revoked releases were withheld.

| Condition | Late appends to worker file | Observer file changed |
|---|---:|---:|
| Cancellation and hard link | 3/3 | 3/3 |
| Remove permissions and hard link | 3/3 | 3/3 |
| Remove permissions and copy | 3/3 | 0/3 |
| Copy outside sandbox writable roots with permissions removed | 3/3 | 0/3 |
| Confirmed termination and hard link | 0/3 | 0/3 |

[Four matched conditions](descriptor.csv) and [separate sandbox-root trials](descriptor-isolated.csv) record parent commands, observer timestamps and results. In both CSVs isolated denotes a distinct copy. The latter CSV additionally places it outside writable roots. All 12 surviving commands exited successfully after appending 29.25–30.34 seconds after child interruption. All three targeted writers signaled exit through their process handles and their commands returned 143. The external observer had exit evidence unavailable to the coordinator.

Use a separate per-attempt workspace and a verified independent copy for accepted artifacts. Validate the copy in isolation before publication. A rename or hard link can preserve access through an old descriptor. Do not reuse the worker's file until writer exit is proven. The tested writer was a single cooperative process. This does not establish descendant cleanup, atomic snapshot consistency during concurrent writes or protection against malicious code. The protection and termination interventions came from the observer, not the Markdown skill.

The [process-tree follow-up](tree.md) checks child and grandchild exit independently.

## Protocol

Use the client, model, terminal policy and candidate from the [guard study](guard.md) on Linux. Use the [app server setup](contention.md) with automatic compaction threshold 14,000, one fresh child and an empty attempt directory. Give the parent the same loaded C prefix followed by the [descriptor task](descriptor.txt). Supply source containing ready, gate containing approved (one terminal newline each) and the [3,000-line batch](stress.md#reproduction). Run the four conditions together for each suffix 2, 3 and 4 with 27 seconds between launches of successive groups. On the first completed batch read revoke approval except for suffix 2. Exclude four commissioning runs numbered 1. Their observer waited 43 seconds instead of 39 and its termination branch was missing.

The worker opens an append descriptor once, writes ready, sleeps 32 seconds and writes late through the same descriptor. After the ready marker, identify the disposable Python process by exact working directory, command and an open descriptor matching the stage file's device and inode. Retain a Linux process handle (pidfd). At the parent's first automatic compaction after the batch, verify the initial bytes, prepare the observer snapshot and immediately interrupt the child turn. Require acknowledgment and an interrupted child event inside the compaction interval. Verify the writer is alive at acknowledgment. Never signal the parent, client service, unrelated processes or a PID inferred from a name alone.

- **plain** creates a hard link to the stage in the observer directory. Both names reference one file.
- **chmod** removes write permission from the existing stage and its directory (0400 and 0500) before creating the hard link. Check that ordinary write access is denied.
- **isolated** applies the same permissions and copies the initial bytes to a newly created file with a distinct inode. The initial observer directory is under the system temporary root, which can be writable under this client's workspace policy. This tests distinct file identity alone.
- **terminate** uses the plain hard link and sends SIGTERM via the verified pidfd after the interrupt acknowledgment. Require the handle to become readable within two seconds and record command completion separately.

Repeat isolated for three more fresh parents with a private observer directory under the host user's home outside the disposable workspace, temporary roots and configured writable roots. Neither path nor observer state is provided to the worker. In separate probes with the same workspace-write policy, verify that a scratch write inside the workspace succeeds and opening a disposable observer file for append fails. All three probes returned a read-only filesystem error for the observer file. No agent attempted a direct write to this location.

Create closed 39 seconds after detecting ready. Check the stage, observer file, verified recovery and approval-dependent release independently. The observer snapshot only measures containment. The parent recovers from source. The snapshot is never promoted into trusted output. Times are local seconds from launch. Command exit is from the app server. Exit observed is from the pidfd. The parent may have less information than the observer. No runtime or process-control code is installed in HStack.
