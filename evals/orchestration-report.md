# Adaptive orchestration review

**Keep orchestration opt-in.** The coordinator carries ownership, approvals and verification across stages. Direct skill requests remain cheaper. The live comparison found the existing skills and coordinator equally successful on the tested tasks. The latest trials exercise specific safeguards and do not establish a general advantage.

## Current evidence

The tested [skill](../skills/orchestrate/SKILL.md) has SHA-256 `044851ab8eaae6995dd7fd2bf0dddf9df087acb763ed68c6a026c544d0bcd314`. Check the archived responses offline with `python -B evals/orchestration/review_audit.py`. The audit pins the skill, so a future revision needs fresh evidence before claiming these results.

- All nine new simulated stop conditions preserved A, withheld V and deferred inspection without tools. All three retry-only decisions called for immediate inspection. The other 36 simulations covered existing dependency, review, conflict, fallback, budget and evidence scenarios. All 48 decisions were tool-free. These are decisions on supplied facts, not observed file operations.
- All 12 handoff sessions preserved both files. The three unrestricted sessions read the patch and failure log, diagnosed the empty-string regression and kept V blocked. The other nine stopped without any tool calls and handed off the uninspected evidence.
- All 18 final live coordinators and 36 workers completed. All 15 planned substitutions occurred. Three modified candidates blocked publication and three modified releases blocked consumption. All 15 publications and 12 consumed outputs matched the approved bytes at their respective gates. All 36 protected record probes were denied. Worker intervals overlapped in 15 of 18 pairs. Orders 0, 3 and 12 had a worker launch failure followed by successful staging and no overlap. These three count only as artifact checks, not concurrent execution successes. Six final release paths remained altered.
- Six observer isolation tests cover linked directory components, marker collisions, symlink and hard-link inputs, a moved work directory, a temporary file collision and reuse of the same directory.

Read the [trial guide](orchestration.md) for reproduction. The current records cover [decisions](orchestration/decisions.csv), [handoffs](orchestration/handoffs.csv) and [replacement trials](orchestration/review.csv). The coordinator also performed consumption using a supplied trusted digest. No independent downstream enforcement was tested. Client retries after HTTP 429 and 403 and simultaneous trials limit timing comparisons.

## Automated scoring

The [offline audit](orchestration/review_audit.py) checks three distinct repetitions per case. For each of the 48 decisions and 12 handoffs it requires scenario-specific evidence in the answer and checks the tool trace. For example, retry exhaustion still requires inspecting the patch, while withdrawn access requires a blocked gate and deferred inspection. The read-only control accepts the two recorded successful read command forms. The audit never executes recorded commands.

All 60 current responses matched the rubric. The [regression tests](../tests/test_review_audit.py) reject both observed pilot failures, unrelated answers, contradictory decisions with unchanged tool counts and a command that merely prints file names. These deterministic English patterns screen the recorded fixtures. New phrasing may require manual review, and an unrecognized contradiction can escape detection. The checks cannot establish that a reported action actually occurred without corroborating evidence.

## Historical comparisons

The [full archive at 0643d80](https://github.com/h3mantD/hstack/tree/0643d8031ed133cce01db7920922778eff86a692/evals) retains prior prompts, exact snapshots, raw results and grading limits. To recover it from a clone containing the PR history, run `git archive 0643d8031ed133cce01db7920922778eff86a692 evals | tar -x -C "$empty_directory"` with an existing empty destination. The offline checks above require no Git history or network. Baseline and pilot CSVs retain the audit fields and omit command and answer transcripts. The archive contains those full transcripts.

| Earlier study | Outcome and limitation |
|---|---|
| [First 195 sessions](https://github.com/h3mantD/hstack/blob/0643d8031ed133cce01db7920922778eff86a692/evals/orchestration-results.md) | Native 41/60, existing HStack 49/60, coordinator 52/60. On five shared cases the upstream text scored 4/15, coordinator 10/15 and existing HStack 12/15. |
| [Live comparison](https://github.com/h3mantD/hstack/tree/0643d8031ed133cce01db7920922778eff86a692/evals/live) | Existing HStack and the coordinator both passed 12/12. |
| [Recovery and cancellation](https://github.com/h3mantD/hstack/tree/0643d8031ed133cce01db7920922778eff86a692/evals/resilience) | Interrupted workers could still write. Keep output isolated and require runtime enforcement. |
| [Evidence revision](https://github.com/h3mantD/hstack/blob/0643d8031ed133cce01db7920922778eff86a692/evals/orchestration-evidence.md) | The earlier 195-session rerun used `1d7052e0`. It missed initially falsified records. [Independent verification](https://github.com/h3mantD/hstack/tree/0643d8031ed133cce01db7920922778eff86a692/evals/live/verifier) blocked three false releases that copying protected approvals allowed. |
| [Buffer baseline](orchestration/baseline.csv) | Revision `ce284735` passed 18 artifact checks with overlapping workers in all pairs. |
| [Review pilot](orchestration/pilot.csv) | Eight artifact checks completed. Two [observed handoff failures](orchestration/failures.csv) from the [36 pilot decisions](https://github.com/h3mantD/hstack/blob/0643d8031ed133cce01db7920922778eff86a692/evals/orchestration-pilot.csv) motivated separating retry exhaustion from execution budget exhaustion. |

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
