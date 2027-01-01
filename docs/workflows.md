# SDLC workflows

These are compositional recipes, not an executable orchestrator. A human can invoke the listed skills in sequence; an authorized harness may compose them. Each gate remains subject to repository policy. Invoke only the steps needed; never claim a skipped step ran.

| Workflow | Ordered skills / gates | Exit condition |
|---|---|---|
| Repository onboarding | `onboard-repo` → optional `domain-modeling` / `create-verification-skill` | Approved context and verification pointers; missing facts recorded |
| Interactive walkthrough | [`walkthrough`](walkthrough.md) → inspect sources and traces | A guided graph with source references, observed paths and any unverified links identified |
| Backlog refinement | `triage` → `refine-ticket` → optional `grill-me` or `grill-with-docs` → `to-spec` | Ready requirement or explicitly blocked |
| Standard feature | `plan-change` → `implement` (use `tdd` if appropriate) → `code-review` → `verify-change` → `prepare-pr` | Scoped diff, evidence, PR draft or explicitly authorized PR |
| Large feature | `grill-with-docs` → `architect` → `blast-radius` → `to-spec` → `to-tickets` → `implement-spec` → review/verify | Verified dependency graph and integrated behavior |
| Bug fix | `fix-bug` (optionally `diagnosing-bugs` and `tdd`) → `code-review` → `verify-change` → `prepare-pr` | Original failure now passes or a clearly reported blocker |
| Refactor | `plan-change` → `refactor` → `code-review` → `verify-change` | Behavior preserved and structural value established |
| UI implementation | `refine-ticket` → `design-review` if needed → `implement` → `verify-ui` → `code-review` | Interaction and visual evidence against approved design |
| Independent QA | `qa-only` → `verify-change` for acceptance criteria | QA report; no product edits |
| Architecture / RFC | `grill-with-docs` → `architect` → `blast-radius` → optional `interrogate` / `council` → `record-decision` | Owner-approved decision or explicit open questions |
| PR lifecycle | `prepare-pr` → optional `babysit-pr` → human/Git-host merge gate | Head-specific CI and required approvals; no automatic merge |
| Context maintenance | `audit-context` → `update-context` / `record-decision` / `update-glossary` | Approved minimal documentation delta |
| Continuous improvement | `retro` → `prevent-recurrence` / `audit-agent-instructions` → `evaluate-skill` → `improve-workflow` | Validated proposal or approved improvement |

A clear request can activate a `task-matched` skill directly. For example, “Fix this regression” can select `fix-bug`. An `explicit` skill requires a named request or an authorized workflow step. Neither grants extra permissions.

A completed independent review during `implement` can satisfy the subsequent `code-review` gate. Pass its verdict, evidence, scope, requirements, base, head and working diff forward. Reuse it only if all still match and policy allows. Preserve unresolved findings. Review again on changed inputs, an explicit request or a fresh-review requirement. A self-review cannot satisfy an independence requirement.

Related skills are references only. Never re-enter an active skill. Reuse confirmed decisions and evidence that still apply. If a skill is missing, follow the local fallback or report the gap. Continue independent authorized work.

Before starting a workflow, [install the required skills](installation.md) and [onboard the target repository](getting-started.md). Related capabilities are optional where the definition provides a fallback; do not claim a missing skill ran.

## Architecture decision checkpoint

Apply during planning, implementation (including bug fixes, refactors and integration), review and PR preparation. Identify relevant accepted ADRs and consequential new or superseding choices. Report candidates with rationale, alternatives, scope and approval needs. `record-decision` owns ADR creation and status changes; read-only skills do not write ADRs. Use the existing decision record if it already covers the change. Pause dependent work when the decision remains unapproved; continue independent authorized work. If the recording skill is unavailable, return the candidate instead of silently skipping it. In PR preparation, link applicable decisions and flag missing policy-required records or unresolved approvals. No new ADR is required for a routine change. See [project context](project-context.md#adr-lifecycle).

## Risk profiles

| Gate | Lightweight | Standard | High assurance |
|---|---|---|---|
| Scope / acceptance | Required | Required | Required |
| Technical plan | Brief if needed | Required | Required with alternatives and impact |
| Relevant testing / verification | Required | Required | Required plus boundary/failure/rollback cases |
| Independent review | Policy/risk-based | Recommended/required by policy | Required; relevant specialists when available |
| Human and CI gates | Always follow policy | Always follow policy | Always follow policy |

Risk is about impact, data, contracts, ownership, reversibility and rollout—not diff size. No profile may skip a mandatory gate.

## Delivery modes (design only)

- Local: code/test changes only within requested scope; no remote action.
- For review: explicit permission to create/update a task branch or PR. Stop before merge.
- Merge: not implemented as a v0.1 skill. A later release must require explicit scoped authorization, current-head required checks, human approvals, normal branch protections, audit evidence, timeouts and cancellation.
- Deploy: not implemented. Needs separate deployment authorization, environment controls and rollback verification.

`babysit-pr` can observe an existing PR; it is never an implicit grant to close or merge it. If watchers are unavailable, it reports a one-time status only.

## Experimental coordination

Ask `hstack` for a recommendation or explicitly ask `orchestrate` to carry out authorized stages. Skip both for a direct request. The coordinator can use a single local edit and check for a typo. A regression may need just `fix-bug` and verification. For a consequential design investigation, gather relevant context, use `architect`, optionally seek authorized independent opinions through `council`, and return a decision candidate.

For an approved export spec, reuse the existing tickets in `implement-spec`. One possible set of working notes follows. No progress file is required.

| ID | Needs | Owner and allowed writes | Acceptance and evidence | State |
|---|---|---|---|---|
| F | Owner approval of format | Lead, schema | Accepted decision and contract tests | Blocked |
| A | F | API owner, exporter | Matches approved sample | Pending |
| B | F | CLI owner, formatter | Matches approved sample | Pending |
| V | A, B | Lead, read-only | Integrated round trip and required review on current diff | Pending |

An independent documentation fix can proceed while F waits. Once F passes, run A and B sequentially unless isolated, authorized delegation pays off. If both need a generated registry, assign one owner and order the update before V. Before V, check each consumer’s diff and sample output separately. If B fails and authority and execution budget remain, inspect the partial patch and failure evidence even when no retry remains. On resume, verify the live diff and approvals, reopen affected dependents and recheck A’s evidence before reusing it. After a format change revisit both consumers and V. Never infer approval from the table.

### Coordinating an active project

Start with the instructions and policy references that govern the requested scope. Read the current issue, blocking dependencies and relevant decisions before pulling in older history. Record which gates are mandatory. Neither a project policy nor an issue can authorize additional operations.

Confirm the user authorized delegation and the client supports it. Task approval alone grants no delegation rights. Before assigning work, check current owners, active agents, write scopes and shared resources. Count verification and review against available capacity. Prefer an existing authorized assignment over a duplicate. Choose a capable worker for the highest-risk ready task and keep simple work local. Report actual assignments and unavailable usage data. The client controls model selection and enforces limits.

When policy requires independent roles, the builder implements, the verifier checks each acceptance criterion against the actual result, and a separate reviewer examines the diff and risks. Keep their contexts separate. A shared hosting account still represents one identity for approval purposes. Leave unavailable independent gates outstanding.

At an integration boundary, check the current base and head, applicable approvals, fresh evidence and authorization. If authorized to integrate, verify the result on the integrated revision before closing the task or releasing its dependents. For local-only work, stop at the requested boundary and report any external gates still outstanding.

At milestones, update client tasks or handoff notes with the revision and diff, active owners, dependencies, evidence pointers, approvals, remaining attempts and budget. Recompute eligible work after a change. A specialist can diagnose a recurring failure without acquiring another retry. If inspection is no longer authorized or the execution budget is gone, preserve pending checks for handoff.
