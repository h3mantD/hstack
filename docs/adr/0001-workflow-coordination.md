# ADR 0001 — Opt-in workflow coordination

- Status — Proposed
- Date — 2026-12-30
- Decision owner / scope — HStack maintainers, specific approver unconfirmed. Applies to the portable skill library.
- Acceptance evidence — none
- Related sources — [workflow gates](../workflows.md), [ADR lifecycle](../project-context.md#adr-lifecycle), [investigation](../../evals/orchestration-report.md)

## Context

The read-only router recommends a sequence. Approved spec execution and parallel integration have dedicated owners. A changing requirement can invalidate an earlier review between those stages even when the Git head stays fixed.

## Decision

Propose an explicit Advanced coordinator that carries acceptance, blocking dependencies, authority and evidence across skill boundaries. Keep state in client tasks or working notes, with handoff for interruption. Leave enforcement to the client.

## Considered alternatives

A recipe alone is cheaper for stable requests but depends on a human to reopen affected stages. Expanding the router changes its read-only contract and 300-token budget. Expanding spec execution assumes approved tickets even for investigations. A bundled runner adds process, credential and storage responsibilities.

## Rationale and trade-offs

The experiment isolates instruction cost from everyday requests while adding discovery cost to full installations. A single justified retry per task bounds correction loops but can leave recoverable work incomplete. Client adherence remains uncertain.

## Consequences and compatibility

No new runtime, auto-trigger or shared state format. A future runtime can map task IDs, prerequisites, permitted scope, review gates and evidence to its own records and independently validate them. It owns scheduling, isolation, budgets and permission enforcement.

## Verification / rollout

- Implementation status — local experiment requested separately, unpublished. No adoption approval.
- Run the [paired scenarios](../../evals/orchestration.md) before promotion. Recheck the identifier against the target before publication. Roll back by deselecting the skill or removing its standalone directory and registry entries and regenerating derived files.

## Supersedes / superseded by

None known.
