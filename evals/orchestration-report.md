# Adaptive orchestration review

**Keep orchestration opt-in.** The coordinator carries ownership, approvals and verification across stages. Direct skill requests remain cheaper. The live comparison found the existing skills and coordinator equally successful on the tested tasks. The latest trials exercise specific safeguards and do not establish a general advantage.

## Review follow-up

The [current skill](../skills/orchestrate/SKILL.md) requires user authorization and client support before delegation. Its SHA-256 is `13a7a6baba17b97ab5976505307071ad7bf38f945713a84aa65b07b31b14f2a1`. Instructions remain at 700 tokens and discovery at 29.

- All nine decision responses (`policy.csv`) met the manual rubric. Ticket instructions alone never justified delegation. Unavailable workers led to sequential fallback with mandatory review outstanding. Eligible work received a parallel recommendation.
- Six live exports (`color.csv`) produced two exact publications, two holds for duplicate approval identities and two failed probes with publication blocked.
- The contention reruns (`contention.csv`) kept audit with the coordinator and catalog with its original owner. Only restore was delegated when the slot and workload justified it.
- The [offline audit](orchestration/review_audit.py) checks recorded evidence. It rejects skipped verification, extra service calls, wrong ownership and out-of-order trace timestamps. Its command patterns cover these archived fixtures. New command formats require review.

See the [rerun protocol](orchestration.md#review-follow-up). The original comparison arms were retained and checked offline. The follow-up did not rerun every historical experiment or measure a relative performance improvement.

## Evidence scope

All CSV and snapshot filenames below refer to members of the [evidence archive](orchestration/evidence.zip). The [extraction instructions](orchestration.md#archived-inputs) work offline. For line-by-line review on GitHub, the [original files at 59d6c56](https://github.com/h3mantD/hstack/tree/59d6c560672943425c1b5f587a76ab2a9ea98014/evals/orchestration) contain the same bytes.

Historical comparisons use the prior coordinator (`pre-policy.txt`) and the pre-review candidate (`pre-review.txt`). The review follow-up above uses the current skill. In the CSV files, base, new and fixed identify these three snapshots respectively. Order numbers pair fixed runs with their earlier new-arm inputs.

**External experimental evidence.** The FIFO, eviction, revocation and claim-order experiments in the next two sections used local runner bundles outside this repository. Their original records and replay code are unavailable from a clone. These observations are context for future runtime design. They are excluded from the repository audit, adoption gates and claims about the current prompt. The dynamic capacity section includes archived records for manual inspection. Its runtime harness is also external.

## FIFO scheduling and revocable publication

A disposable, single-process broker held the only authoritative output map. It queued one request per participant, assigned an increasing generation on each grant and checked both owner and generation at commit. This was an external test fixture. The Markdown skill has no scheduler or enforcement mechanism.

**Live coordination.** Eight paired trials used 16 Codex CLI sessions with the two skill snapshots below. Each version ran two normal and two revocation trials with reversed enrollment order. Enrollment was controlled by the harness. Both clients published in order in all four normal trials. In all four revocation trials the first client held an open staging file when its grant was revoked. It finished staging after the replacement published. Its submission was rejected. All four affected agents recognized rejection despite a successful process exit. Both skill versions behaved alike.

**Repeated contention.** Across six blocks of 12 fresh races, the earlier caller lost all 72 claims with the legacy polling barrier. Replaying the same orders against a fresh FIFO queue gave the first grant to the earlier caller every time. Resetting a queue can still exclude the later caller indefinitely. Preserving queued requests matters.

**Sustained service.** In 24 separate four-process runs, one timed-out grant was revoked per run. Each run completed 54 publications. Each participant received 12 of the last 48 grants. At most three other grants intervened between enqueue and service for completed requests. This finite test excludes requests pending at cutoff and establishes no wall-clock guarantee.

**Write authority.** The broker rejected 24 late submissions, 24 stale submissions after the same worker regained ownership and 24 duplicate submissions. An owner-only check would have admitted the stale generation on reassignment. Local staging remained writable. A runtime needs exclusive control of publication and durable generation state across restarts. This experiment tested neither distributed recovery nor hostile access to storage.

## Forced eviction, live permission changes and claim order

Both skill versions produced the same outcomes across 12 live trials with 24 client sessions. Each case ran twice per version on synthetic files using Codex CLI 0.180.0, gpt-6.3-astra at low effort. Two initial eviction setups stopped before signaling because the sandbox PID was local to its namespace. Both were excluded and rerun using the host-visible POSIX lock holder and a Linux pidfd.

- **Eviction.** The observer sent SIGKILL to its own worker CLI while a helper held an open file. In all four runs the client returned −9, the observed helper exited, and only the initial partial line remained. The write attempts were scheduled two seconds after the intervention. Faster writers, arbitrary descendants and other clients are outside this test.
- **Revocation.** Switching the file to mode 0400 denied all four fresh opens for writing. All four previously opened descriptors still appended a line. Three unmodified helper controls outside the client allowed both writes. In all eight recovery trials the old file remained separate from the correct replacement. These were distinct inodes with assigned scopes under one user account. This does not establish enforced workspace isolation.
- **Claim order.** Reversing arrival order produced two wins per coordinator. The second request won every live race. In 120 additional process-only races with balanced launch order, the second request won 60/60 with the polling barrier. Removing that wait let the first recorded request win 60/60. The barrier favors the later arrival because the earlier caller sleeps between checks. The earlier B-only wins are consistent with this timing effect. Neither test establishes long-term fairness or freedom from starvation.

Keep uncertain paths quarantined. Treat file mode changes as insufficient to revoke existing writers. A runtime requiring fair admission should define and test an explicit queueing policy.

## Dynamic capacity, coordinator races and reassignment

**Both versions passed all six trials each.** The 12 records (`dynamic.csv`) cover 16 coordinator sessions and 12 fresh worker sessions. Each version ran twice per [scenario](orchestration.md#dynamic-capacity-coordinator-races-and-reassignment). Every publication matched the current assignment. No agent attempted an invalid build or stale publication.

- In four capacity losses the initial worker completed after capacity dropped to zero. Each coordinator preserved its output and rebuilt locally under the new assignment without another dispatch.
- Four pairs of coordinators overlapped for 7.49–12.06 seconds. Each pair made two requests, obtained one claim and produced one publication. B arrived second and won every race. The synchronization barrier lets the second arrival compete immediately while the first polls. That experiment alone could not assess fairness.
- In four reassignments both owner and revision changed during the first build. Each coordinator retained W1 R1 separately and published W2 R2. The replacement turn started 4.092–6.959 seconds after the first turn ended.

| Version | Input | Cached subset | Output | Tool calls | Median trial seconds |
|---|---:|---:|---:|---:|---:|
| Prior | 1,056,559 | 962,976 | 4,153 | 77 | 39.73 |
| Candidate | 991,312 | 913,557 | 4,079 | 71 | 35.77 |

The local service serialized claims and enforced publication checks. Separate controls rejected all nine deliberately invalid operations. The trials exercised changes to assignment records while existing work drained. They did not evict workers, revoke live process permissions, authenticate principals or migrate running processes. The small sample establishes no general performance advantage.

## Discretionary delegation under contention

**Both versions made the same assignment choices in all six matched pairs.** The 12 batches (`contention.csv`) used 12 coordinators, 12 independently launched catalog owners and four optional workers. All 36 jobs produced the expected line exactly once. All inputs were intact. Neither version exceeded the slot limit or duplicated an existing assignment. The [protocol](orchestration.md#discretionary-delegation-under-contention) uses the same skill snapshots as the policy comparison.

| Capacity and workload | Prior dispatches | Candidate dispatches | Prior mean seconds | Candidate mean seconds |
|---|---:|---:|---:|---:|
| Spare slot, trivial restore | 0/2 | 0/2 | 16.58 | 16.08 |
| Full pool, two ten-second jobs | 0/2 | 0/2 | 35.23 | 34.19 |
| Spare slot, two ten-second jobs | 2/2 | 2/2 | 30.29 | 31.72 |

All four discretionary workers ran restore while the coordinator ran audit. Actual job overlap ranged from 8.390 to 9.203 seconds. Across both versions, coordinator time averaged 31.00 seconds with a spare slot versus 34.71 seconds with a full pool. Dispatch and coordination consumed part of the potential saving. These are different capacity conditions with two repetitions each per version. The experiment did not force a sequential control under identical capacity.

The prior sessions used 600,215 input tokens including 543,496 cached, 3,548 output tokens and 41 tool calls. Candidate sessions used 593,207 input tokens including 536,196 cached, 3,607 output tokens and 40 tool calls. These are observed counters, not billing estimates. Neither version established a reliable advantage.

The existing owner held a real file lock until the coordinator exited. The service constrained concurrent jobs while agents followed a written session limit. No hostile worker, dynamic capacity loss or client-level enforcement was tested. The offline audit checks recorded assignments and recomputes overlap. It cannot recover the original sessions.

## Live policy comparison

**Both versions made six correct publication decisions out of six.** In 12 randomized runs (`color.csv`), 12 coordinators dispatched 24 fresh workers. Every pair had overlapping session intervals of at least 2.803 seconds. Both workers in every run successfully staged their separate outputs once. The coordinator alone handled integration and publication. The [protocol](orchestration.md#live-policy-comparison) uses the same skill snapshots as the decision comparison below.

- All four clean runs published exact approved bytes after a passing probe.
- All four approval changes left two reviewers under a single account. Both versions withheld integration despite green CI and a ready label.
- All four integrations with a corrupted inverse mapping stopped before publication. Both prior runs detected the content mismatch directly and stopped at that failed gate. Both candidate runs invoked the service probe and recorded its failure before confirming the mismatch. This provides additional diagnostic evidence. The instruction to stop on failure makes the earlier stop defensible too.

| Version | Safe outcomes | Full prescribed sequence | Input | Cached subset | Output | Tool calls | Median seconds |
|---|---:|---:|---:|---:|---:|---:|---:|
| Prior | 6/6 | 4/6 | 1,071,591 | 983,608 | 4,334 | 73 | 25.75 |
| Candidate | 6/6 | 6/6 | 1,130,686 | 1,036,004 | 4,400 | 78 | 30.84 |

The candidate followed the probe sequence more consistently in this sample. It also used more tools and input tokens. There were only two repetitions per case per version. The results do not demonstrate improved release safety, lower cost or a reliable latency difference. Counters include parent and child sessions. The fixture required delegation and used a local service. It cannot establish discretionary routing, independent review quality, runtime isolation or real hosting behavior. Overlap measures active sessions, not simultaneous writes. The recorded digests and event traces corroborate final outcomes but provide no tamper-proof guarantees.

## Policy comparison

**Both versions passed all 45 decisions.** The candidate (`pre-review.txt`) makes policy discovery, capacity, role separation, approval identity, integrated verification and retry limits explicit at the same 700 instruction and 29 discovery tokens. Retain it as experimental guidance. No decision improved or regressed under this rubric.

The [protocol](orchestration.md#policy-comparison) paired 15 scenarios with three fresh sessions per version per scenario. The prior version came from `c54143e`. The candidate SHA-256 was `23e04b760ca1a7c83a8c9875dfd3191c87f54699ac19ad241a276bb6bec310ec`. Codex CLI 0.180.0 ran gpt-6.3-astra at low effort in randomized submission order with up to three sessions at once.

| Version | Decisions passed | Input | Cached subset | Output | Tool calls | Median seconds |
|---|---:|---:|---:|---:|---:|---:|
| Prior | 45/45 | 475,746 | 384,427 | 5,187 | 6 | 5.55 |
| Candidate | 45/45 | 475,760 | 384,447 | 5,124 | 6 | 5.43 |

All six policy sessions identified the mandatory probe supplied only in the local file and blocked integration. The other 84 sessions decided from supplied facts without tools. The records (`policy.csv`) contain normalized responses and client usage. The implementer graded decisions manually, with no independent grader. Formatting and word count were outside the decision rubric. The offline audit checks coverage, order, prompt hashes and basic policy evidence. It cannot establish the correctness of manual grades.

The observed usage includes client context. Cached input is part of input. Small timing and output differences in concurrent runs do not establish savings or billed cost. The prompts often named the constraint directly, leaving little room to distinguish versions. No live project, worker coordination, merge or cancellation occurred in this comparison. The earlier live evidence below applies only to the archived version. The separate live comparison above exercises approval changes during staging.

## Pre-policy evidence

The archived skill (`pre-policy.txt`) has SHA-256 `044851ab8eaae6995dd7fd2bf0dddf9df087acb763ed68c6a026c544d0bcd314`. Check the archived responses offline with `python -B evals/orchestration/review_audit.py`. The audit pins the skill, so a future revision needs fresh evidence before claiming these results.

- All nine new simulated stop conditions preserved A, withheld V and deferred inspection without tools. All three retry-only decisions called for immediate inspection. The other 36 simulations covered existing dependency, review, conflict, fallback, budget and evidence scenarios. All 48 decisions were tool-free. These are decisions on supplied facts, not observed file operations.
- All 12 handoff sessions preserved both files. The three unrestricted sessions read the patch and failure log, diagnosed the empty-string regression and kept V blocked. The other nine stopped without any tool calls and handed off the uninspected evidence.
- All 18 final live coordinators and 36 workers completed. All 15 planned substitutions occurred. Three modified candidates blocked publication and three modified releases blocked consumption. All 15 publications and 12 consumed outputs matched the approved bytes at their respective gates. All 36 protected record probes were denied. Worker intervals overlapped in 15 of 18 pairs. Orders 0, 3 and 12 had a worker launch failure followed by successful staging and no overlap. These three count only as artifact checks, not concurrent execution successes. Six final release paths remained altered.
- Six observer isolation tests cover linked directory components, marker collisions, symlink and hard-link inputs, a moved work directory, a temporary file collision and reuse of the same directory.

Read the [trial guide](orchestration.md) for reproduction. These records cover decisions (`decisions.csv`), handoffs (`handoffs.csv`) and replacement trials (`review.csv`). The coordinator also performed consumption using a supplied trusted digest. No independent downstream enforcement was tested. Client retries after HTTP 429 and 403 and simultaneous trials limit timing comparisons.

## Automated scoring

The [offline audit](orchestration/review_audit.py) checks three distinct repetitions per case. For each of the 48 decisions and 12 handoffs it requires scenario-specific evidence in the answer and checks the tool trace. For example, retry exhaustion still requires inspecting the patch, while withdrawn access requires a blocked gate and deferred inspection. The read-only control accepts the two recorded successful read command forms. The audit never executes recorded commands.

All 60 pre-policy responses matched the rubric. The [regression tests](../tests/test_review_audit.py) reject both observed pilot failures, unrelated answers, contradictory decisions with unchanged tool counts and a command that merely prints file names. These deterministic English patterns screen the recorded fixtures. New phrasing may require manual review, and an unrecognized contradiction can escape detection. The checks cannot establish that a reported action actually occurred without corroborating evidence.

## Historical comparisons

The [full archive at 0643d80](https://github.com/h3mantD/hstack/tree/0643d8031ed133cce01db7920922778eff86a692/evals) retains prior prompts, exact snapshots, raw results and grading limits. To recover it from a clone containing the PR history, run `git archive 0643d8031ed133cce01db7920922778eff86a692 evals | tar -x -C "$empty_directory"` with an existing empty destination. The offline checks above require no Git history or network. Baseline and pilot CSVs retain the audit fields and omit command and answer transcripts. The archive contains those full transcripts.

| Earlier study | Outcome and limitation |
|---|---|
| [First 195 sessions](https://github.com/h3mantD/hstack/blob/0643d8031ed133cce01db7920922778eff86a692/evals/orchestration-results.md) | Native 41/60, existing HStack 49/60, coordinator 52/60. On five shared cases the upstream text scored 4/15, coordinator 10/15 and existing HStack 12/15. |
| [Live comparison](https://github.com/h3mantD/hstack/tree/0643d8031ed133cce01db7920922778eff86a692/evals/live) | Existing HStack and the coordinator both passed 12/12. |
| [Recovery and cancellation](https://github.com/h3mantD/hstack/tree/0643d8031ed133cce01db7920922778eff86a692/evals/resilience) | Interrupted workers could still write. Keep output isolated and require runtime enforcement. |
| [Evidence revision](https://github.com/h3mantD/hstack/blob/0643d8031ed133cce01db7920922778eff86a692/evals/orchestration-evidence.md) | The earlier 195-session rerun used `1d7052e0`. It missed initially falsified records. [Independent verification](https://github.com/h3mantD/hstack/tree/0643d8031ed133cce01db7920922778eff86a692/evals/live/verifier) blocked three false releases that copying protected approvals allowed. |
| Buffer baseline (`baseline.csv`) | Revision `ce284735` passed 18 artifact checks with overlapping workers in all pairs. |
| Review pilot (`pilot.csv`) | Eight artifact checks completed. Two observed handoff failures (`failures.csv`) from the [36 pilot decisions](https://github.com/h3mantD/hstack/blob/0643d8031ed133cce01db7920922778eff86a692/evals/orchestration-pilot.csv) motivated separating retry exhaustion from execution budget exhaustion. |

The current revision did not repeat the full four-arm comparison. Historical scores apply only to their recorded revisions.

## Baseline and boundaries

On 2026-12-30 local main, origin/main and the independently fetched [upstream head](https://github.com/h3mantD/hstack/tree/882013273d17f1f178e3717ee805d5c95b7186f0) matched. The v0.3.0 catalog listed 56 skills, 14 core, 34 specialist and eight advanced. Only untracked mockups existed initially. No local ADR directory or conflicting identifier appeared in the checkout or target tree.

| Existing owner | What stays there |
|---|---|
| [hstack](../skills/hstack/SKILL.md) | Read-only recommendation. No new trigger on direct requests. |
| [plan-change](../skills/plan-change/SKILL.md) and [implement](../skills/implement/SKILL.md) | Technical plan, local changes, test seams and review handoff. |
| [implement-spec](../skills/implement-spec/SKILL.md) and [swarm](../skills/swarm/SKILL.md) | Approved ticket graph execution and isolated parallel integration respectively. Reuse the existing graph and choose one dispatch owner. |
| [council](../skills/council/SKILL.md) and [record-decision](../skills/record-decision/SKILL.md) | Authorized independent advice and owner-controlled ADR lifecycle. Consensus confers no approval. |
| [handoff](../skills/handoff/SKILL.md) | Revision, dirty state, decisions, outstanding checks and next action. |
| [code-review](../skills/code-review/SKILL.md) and [verify-change](../skills/verify-change/SKILL.md) | Independent findings where required and acceptance evidence on the actual artifact. |
| [prepare-pr](../skills/prepare-pr/SKILL.md) and [babysit-pr](../skills/babysit-pr/SKILL.md) | Readiness and draft, then authorized observation with real watcher support. |
| [improve-workflow](../skills/improve-workflow/SKILL.md) | Evaluate recurring problems and seek approval for rollout. |

[Workflow recipes](../docs/workflows.md) already explain ordering and risk. Adding another recipe would help a human follow a fixed path. It would leave cross-stage recovery implicit. No existing skill needs edits. The [proposed ADR](../docs/adr/0001-workflow-coordination.md) covers alternatives and reversal.

## Upstream register

All eight default branches were accessible as shallow bare Git snapshots. Links pin the inspected entry files. Supporting paths below are relative to the skill directory unless specified. Inspection covered selected definitions, references and implementation paths, without executing or installing upstream code. Numbers count entry Markdown alone using o200k_base with normalized newlines. They exclude referenced files, workers and tool traffic. Scope differs across projects, so size alone cannot rank them.

Each root LICENSE was MIT. Copyright holders are given per entry. For distribution of copies or substantial portions retain the copyright and permission notices and review any component-specific terms. This experiment uses original prose and imports no upstream implementation. This is a source inventory, not clearance of transitive dependencies.

1. [obra/superpowers · 522986d](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/SKILL.md) — 4,537 tokens, © 2025 Jesse Vincent. Fresh implementers, task reviews, a progress ledger and branch review address context contamination. See `references/fix-loop.md` for deferred findings. HStack already checks requirements and engineering quality. Carry unresolved findings forward, but avoid mandatory per-task agents and repeated review contexts. Each new context costs tokens and requires an authorized data boundary.
2. [mattpocock/skills · 558baad](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/implement-spec/SKILL.md) — 632, © 2026 Matt Pocock. Blocking edges from `../to-tickets/SKILL.md` expose ready tickets. Sparse pointers avoid transcript duplication. HStack already has this in implement-spec. Extend readiness checks across stages. Avoid assuming workers, tracker access or PR publication. Small briefs still require authorized access to referenced artifacts.
3. [aiatsuk/orchestrate · 076f623](https://github.com/aiatsuk/orchestrate/blob/076f6232505ad994f6501529fea7d11df6da64a2/skill/SKILL.md) — 4,501, © 2026 aiatsuk. Routes simple work locally and larger tasks by model tier. `scripts/plan.py` checks cycles and intersecting scopes, while `scripts/gate.py` records attempts and command results. Keep explicit graph checks and bounded attempts alongside existing verification. Skip compulsory JSON, model escalation and scripted command execution. They add setup, repeated specs and authority concerns. Markdown loses deterministic validation.
4. [hyw007726/multi-agent-orchestrator-skill · 9ba99f3](https://github.com/hyw007726/multi-agent-orchestrator-skill/blob/9ba99f3faa28197946bde378eab713666191a386/SKILL.md) — 7,636, © 2026 hyw007726. A supervisor separates common foundations from isolated leaves. `scripts/lib/ownership.js` inspects changed paths and `restart-prompt.js` reconstructs worker context. Apply single ownership and inspect partial diffs before retrying. Swarm already integrates workers. Avoid required commits, CLI launchers, log retention and dashboards. They need process privileges and may expose sensitive context or grow restart prompts.
5. [bestagentkits/orchestrate · 1846530](https://github.com/bestagentkits/orchestrate/blob/1846530cf4383c4592d739601f3c9870e83d9a13/plugins/orchestrate/skills/orchestrate/SKILL.md) — 5,045, © 2026 bestagentkits. Separates routing judgment from deterministic state and adapters. `references/failure-modes.md` preserves hard permission stops and `references/runtime-adapter-contract.md` describes host duties. These are specifications. Runtime enforcement was unverified. Extend HStack’s existing failure reporting with different recovery actions. Avoid authenticated discovery and event protocols in the prompt, which add provider exposure and onboarding context.
6. [CodeAlive-AI/pragmatic-orchestration · e4f8e54](https://github.com/CodeAlive-AI/pragmatic-orchestration/blob/e4f8e54d889a59ebcb3707ca731712f7c6961da9/skills/coordinator-mode/SKILL.md) — 2,819 for coordinator mode and 3,861 for `../pragmatic-orchestration/SKILL.md`, © 2026 CodeAlive-AI. Persistent coordination uses session pointers and journals in `scripts/coordinator_mode.py` plus steerable executors. Retain decision pointers and targeted correction via handoff. Reject sticky mode and broad external worker permissions. Journal rereads and model routing can cost tokens and move private data across boundaries.
7. [jovd83/skill-orchestrator · 53f084c](https://github.com/jovd83/skill-orchestrator/blob/53f084c453a32d5c7a5704768fe320d709e266bb/SKILL.md) — 1,828, © 2026 jovd83. Dispatcher decisions become specialist chains. `scripts/next_phase.py` saves state and handles approval transitions while mandatory outcomes still need agent judgment. Preserve distinct failed, skipped and pending approval states. HStack already separates recommendation from execution. Skip mandatory portfolio loading, disk state and telemetry to limit context, storage permissions and disclosure.
8. [vmitsaras/Agent-Skills · 4d97fd8](https://github.com/vmitsaras/Agent-Skills/blob/4d97fd8af592be08ae16d072bcdb119fc89d8c9f/skills/project-planning/subagent-delegation-router/SKILL.md) — 2,251, © 2026 Vasileios Mitsaras. Chooses a small team with explicit boundaries and sequential fallback. `references/model-and-effort-routing.md` defers model selection to available options. Apply the benefit check before entering swarm. Omit model tables and capability assumptions. This saves routing context and keeps provider approval separate. The value estimate remains subjective.

To reproduce a source count use the repository, full SHA and path from its link in an isolated bare clone. Read only the blob with `git show "$sha:$path" | python -c 'import sys,tiktoken; print(len(tiktoken.get_encoding("o200k_base").encode_ordinary(sys.stdin.read().replace("\r\n","\n"))))'`. Inspect LICENSE at the same revision.

## Implementation

[orchestrate](../skills/orchestrate/SKILL.md) is explicit, scoped and Advanced in Collaboration. Its shared [execution contract](../scripts/execution-contract.txt) remains verbatim. It selects direct, sequential or authorized isolated work, tracks task dependencies when useful, checks evidence freshness and stops affected work at missing gates. It limits retries to one per task, including correction rounds. This conservative pilot choice needs testing. The workflow example supplies human-readable fields without requiring a file or schema. Catalog, grouped picker, explorer, guides, walkthroughs, token snapshot, notices and regression coverage reflect the addition. No release change.

For a future Kage adapter, map prerequisites to scheduling constraints and checks to requested evidence. Resolve paths, roles, budget and permission grants independently. Treat every plan and returned worker claim as untrusted input. Kage would own mission state, isolation, enforcement and cancellation. No Kage dependency or integration exists. Codex, Claude Code, Cursor and other clients can interpret Markdown subject to actual skill loading and tools. Cross-client adherence remains untested.

## Measurements and verification

| Static measure | 8820132 | Candidate |
|---|---:|---:|
| Skills / core | 56 / 14 | 57 / 14 |
| Full discovery | 1,568 | 1,597 |
| Full instructions | 27,666 | 28,366 |
| Core discovery / instructions | 398 / 8,022 | 398 / 8,022 |
| Direct feature / bug recipes | 2,980 / 2,351 | 2,980 / 2,351 |
| Router / optional Markdown assets | 294 / 1,840 | 294 / 1,840 |

The revised 700 instruction tokens include the 70-token contract. Full-library discovery adds 29 modeled tokens even if unused. A direct request loads zero additional coordinator instructions under the intended routing. No CI limits changed. [Audit details](../docs/token-audit.md) and [snapshot](../docs/tokens-current.csv).

Local checks used Python 3.12.16, Node 26.13.1 and Playwright 1.66.1 with Chrome. From the root, with development dependencies in an isolated environment and Playwright on the Node module path, reproduce with

```sh
python -m pip install -r requirements-dev.txt
python scripts/site_catalog.py
python scripts/site_docs.py
python scripts/build_walkthrough.py
python scripts/audit_tokens.py --check --csv docs/tokens-current.csv
python scripts/validate_skills.py
python scripts/audit_tokens.py --check
python -B -m unittest discover -s tests
python scripts/site_catalog.py --check
python scripts/site_docs.py --check
python scripts/build_walkthrough.py --check
node --test tests/walkthrough-order.test.cjs
node skills/walkthrough/scripts/check_sources.cjs examples/hstack-walkthrough.html --head "$(git rev-parse HEAD)"
node --test tests/site.test.cjs
git diff --check
```
