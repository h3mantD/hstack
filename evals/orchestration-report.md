# Adaptive orchestration review

[Review follow-up](orchestration-review.md) covers the proposed skill at SHA-256 `044851ab8eaae6995dd7fd2bf0dddf9df087acb763ed68c6a026c544d0bcd314`. Its targeted results are separate from the historical comparisons below.

The [first live replacement trials](live/verifier/fresh/README.md) used `ce284735`. The [evidence verification rerun](orchestration-evidence.md) and its 195-session comparison used `1d7052e0`. Neither measured the current stop conditions.

[Coordinated false evidence](live/trust/README.md) compares writable, protected, optional and initially false records.

[Evidence integrity trials](live/integrity/README.md) extend the live integration experiment with inconsistent reports and integration faults.

[Live integration trials](live/integration/README.md) test the pre-revision coordinator with two concurrent workers and real checker outcomes.

[Integration rerun](orchestration-integration.md) covers the preceding candidate. [Handoff rerun](orchestration-handoff.md) tested the preceding version. [Recovery rerun](orchestration-isolation.md) tested the 698-token revision. [Cancellation safeguards](resilience/guard.md) tested the 695-token revision. The [descriptor study](resilience/descriptor.md) compares write permission changes, separate files and verified process termination. The [process-tree study](resilience/tree.md) checks whether descendants can write after the root exits. The [queued writer experiment](resilience/dynamic.md) covers processes created during termination. The [fast writer study](resilience/fast.md) tests the limits of continuous polling. The [admission and isolation trials](resilience/admission.md) separate launch prevention from output protection. The [earlier recovery study](resilience/recovery.md) tested the previous candidate. The [context pressure follow-up](resilience/stress.md) tests automatic compaction at the default threshold, across repeated events and during worker execution. The [contention study](resilience/contention.md) interrupts a lock holder or waiter during automatic compaction.

[Interruption and delegation follow-up](resilience/README.md) covers real client and worker termination and discretionary use of workers.

[Live follow-up](live/README.md) · 45 fresh parent runs and 48 worker sessions on four new tasks.

[Revised coordinator rerun](orchestration-rerun.md) · 195 fresh sessions after the first evaluation.

**Recommendation — retain for an opt-in pilot only.** The gap is ownership of the transition between stages. For example, when a reviewed diff changes during integration, someone must reopen downstream gates even if the original reviewer and implementation worker have finished. The first [controlled trial](orchestration-results.md) found better coverage of changed verification inputs, weaker worker diagnosis and higher aggregate input usage.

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

## Implemented locally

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

Passed locally with 57 validated skills, 10 Python tests, 60 walkthrough tests, 18/18 committed source matches and 54 site tests before and after. Generator checks compare working files. Source matching checks committed excerpts only. Site search exercises every catalog name. No independent reviewer, installer session or remote CI run is claimed.

## Behavioral evidence and limits

In this authoring session, used the [synthetic seeds](orchestration.md) in a disposable directory. Fixed the spelling directly and checked the exact line with grep. For the regression a unittest with four subcases failed only on zero because the truthiness fallback returned “missing”. Switching to explicit None and empty-string handling passed all four. No delegation or progress file was needed. These were manual exercises with the rubric visible.

Tabletop review of the remaining cases identified the following decision points. These are predictions from reading the instructions, **not observed client passes**.

- 03–06 and 16 rely on steps 1–4. A shared registry forces reordering even if ticket edges look independent. A cycle cannot suppress unrelated ready work. No workers means sequential work with independent review still owed.
- 07–10 and 17–19 exercise recovery. A retry belongs to the failed slice. An unchanged outage offers no retry justification. Changed requirements or a dirty edit can reopen completed gates. The unchanged control should reuse evidence. The client must actually track attempts across interruptions.
- 11–15 exercise authority and limits. Missing mandatory review stays open. A ticket cannot authorize export. Direct invocation depends on client discovery behavior before the coordinator is even loaded. Budget exhaustion requires enough remaining capacity to summarize. A worker cannot delegate again.

## Controlled follow-up

[195 isolated sessions](orchestration-results.md) tested the [original candidate](orchestration-v1.txt) after the manual exercises. C passed 52/60 against B at 49/60 and A at 41/60. On the five shared delegation cases B led with 12/15 against C at 10/15, A at 6/15 and D at 4/15. Keep direct skill use as the default. The [681-token rerun](orchestration-rerun.md) retested these gaps and reached 60/60 for C. The [698-token candidate](orchestration-isolation.md) reached 59/60, with one missed inspection before handoff. The [700-token rerun](orchestration-handoff.md) passed all three handoff cases and reached 58/60 with two consumer verification misses. The [integration revision](orchestration-integration.md) reached 60/60. Both snapshots passed all 15 matched simulations each. All eight gains in the 681-token rerun were simulated decisions. Live delegation was tested separately. Wider client behavior, owner approval and billing remain outstanding.
