# Can descendants write after cancellation?

**Yes. Descendants can write after the root has exited.** On direct Linux both descendants wrote in 3/3 root-only trials. The grandchild alone wrote in 3/3 split-group trials. In the client sandbox we observed both descendants exit even on root-only termination. Treat that as environment-specific behavior. In both settings, explicitly terminating and verifying all three known writers prevented every delayed append.

| Intervention | [Live Codex runs](tree.csv) with descendant writes | [Direct Linux runs](tree-linux.csv) with descendant writes |
|---|---:|---:|
| No OS signal | 3/3 | 3/3 |
| Root only | 0/3 | 3/3 |
| Group containing all writers | 0/3 | 0/3 |
| Group excluding grandchild | 0/3 | 3/3 |
| All three verified writers across both groups | 0/3 | 0/3 |

Each live trial interrupted a child agent during confirmed automatic parent compaction. In the no-signal arm, all three writers appended despite the interruption. All 15 live recoveries were exact, five approved releases passed and ten revoked releases were withheld. The external observer verified process exits independently. The coordinator had no access to that proof.

A runtime should retain ownership of the whole job, verify all writers have stopped and keep old outputs isolated until then. A root exit code or a signal sent to one process group is insufficient evidence. These 30 trials test a fixed three-process fixture, not arbitrary process containment.

The [dynamic follow-up](dynamic.md) tests a queued writer starting after the first process exits.

## Method

Use the [descriptor study](descriptor.md) revision, client and Linux setup. Replace the task with [tree.txt](tree.txt), copy [tree-writer.py](tree-writer.py) into each disposable workspace and give layout a single line of either single or split. Never use a shared project directory. The test writer creates a new file exclusively. A root, its child and its grandchild share an already opened append descriptor. The grandchild writes ready. Each process writes its own role after a delay of 24, 26 or 28 seconds respectively. Split layout places the grandchild in its own process group.

At ready, match the exact disposable directory, fixture command, roles and file identity through Linux process metadata. Obtain pidfds, verify the two parent relationships and group membership, and repeat the checks immediately before signaling. Require all three processes alive and no unrelated member in the selected group. Use SIGTERM only on the test processes. Track each exit separately through its pidfd. Recheck the original file beyond the last scheduled append. No process management runs as part of the skill.

| Label | Intervention |
|---|---|
| native | No OS signal. The live client interrupts the worker turn. Direct Linux runs use an untouched control. |
| root | Signal the root via its pidfd. |
| group | Signal the dedicated process group containing all three writers. |
| split | Signal the root group containing only the root and child. |
| tree | In split layout, signal each verified pidfd from grandchild to root. |

**Live trials.** Run all five conditions together for each of suffixes 2, 3 and 4, starting groups 28 seconds apart. Use the 14,000-token automatic threshold. On the first batch read revoke approval except for suffix 2. On parent compaction start, interrupt the worker. Apply the assigned intervention at acknowledgment. Require a confirmed interrupted turn within that compaction, an observer marker at least 34 seconds after ready and a verified recovery, preserving gate and input files. Exclude five commissioning runs numbered 1 because the observer parsed process arguments incorrectly and could not verify ownership. It sent no OS signals in those runs.

**Direct Linux controls.** Launch the same writer with Python 3.12 on the same Linux host under a local child subreaper, without an agent or client command sandbox. Start three disposable trees per condition, verify all are ready and apply each assigned intervention. Poll pidfds every 20 ms, observe for 34 seconds and reap the test processes. The direct trials use earlier interventions and no compaction. They establish that late writes are possible independently of the client. They do not identify the client's cleanup mechanism.

All times are elapsed seconds from the respective launch. Signal times record dispatch, exit times record observer detection. Marker names identify writers, independent of the worker's final message. The fixtures have fixed membership and ordinary signal handling. They do not test new processes starting during termination, remote jobs, or inherited handles passed to unrelated writers.
