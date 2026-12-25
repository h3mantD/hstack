# Getting started with HStack

HStack adds reusable engineering workflows to your existing coding agent. It does not replace your issue tracker, architecture review, CI or human approval process.

## 1. Install the pilot skills

Follow the [installation guide](installation.md). Start with the 14 core skills in project scope. Confirm discovery in your coding client before trying a workflow.

## 2. Onboard your repository

Open your actual application repository in the coding client, not the HStack checkout. Invoke `onboard-repo` using your client's supported syntax (for example, `/onboard-repo` in Claude Code or `$onboard-repo` in Codex).

Example instruction:

> Use onboard-repo to inspect this repository. Discover existing agent instructions, architecture decisions, domain terms, test commands and CI conventions. Propose only the missing engineering documentation. Do not modify files until I approve the proposal.

Review the findings. Confirm document authority, ADR location and decision owner, issue tracker, testing strategy and verification commands. Reuse existing authoritative documentation rather than duplicating it. Approve only necessary local changes.

To see how a request travels through the codebase, try an [interactive walkthrough](walkthrough.md). You can [explore the HStack example](walkthrough.html) before installing the optional skill.

A possible layout after onboarding:

```text
project/
├── AGENTS.md or CLAUDE.md
├── GLOSSARY.md          # created when confirmed terms exist
└── docs/
    ├── adr/             # created when a useful decision is recorded
    └── agents/
        ├── domain.md
        ├── issue-tracker.md
        ├── testing.md
        └── verification.md
```

The layout is illustrative. Existing repository conventions and external authoritative sources take precedence. See [project context](project-context.md).

## 3. Run your first engineering task

Start with a bounded, low-risk ticket. Use individual skills in sequence as needed; the workflows are compositional instructions, not an automated engine.

| Stage | Example instruction |
|---|---|
| Requirements | Use refine-ticket to identify the acceptance criteria and unresolved decisions. |
| Planning | Use plan-change to inspect relevant ADRs, describe the smallest suitable approach and plan verification. Do not edit files yet. |
| Implementation | Use implement for the approved plan, following the project's testing policy. Keep edits local. |
| Review | Use code-review on the current diff, without modifying files. |
| Verification | Use verify-change and report the checks actually run, failed or unavailable. |
| Delivery | Use prepare-pr to draft the PR with ticket, verification and relevant ADR references. Do not publish without authorization. |

For a defect, use `fix-bug` to reproduce, diagnose, fix and verify it. For a design discussion, use `grill-with-docs` to clarify material decisions and capture approved terminology. For large or specialized work, consult the [workflow recipes](workflows.md) and [skill catalog](catalog.md).

## 4. Capture consequential architecture decisions

During planning, implementation or review, skills should identify new or superseding decisions and relevant existing ADRs. Routine edits do not need ADRs. Use `record-decision` to draft and, with appropriate permission, record a consequential decision in the authoritative source.

- Read relevant accepted ADRs first.
- Record alternatives, rationale, consequences and decision ownership.
- Keep an unapproved decision Proposed; only mark Accepted with traceable owner approval.
- Pause work that depends on a required unresolved decision, not unrelated authorized work.
- Preserve prior rationale when superseding a decision; include relevant ADR references in the PR.

The [ADR lifecycle](project-context.md#adr-lifecycle) describes the policy in detail. Acceptance is not proof of implementation or permission to commit or merge.

## 5. Introduce HStack to a team

Agree on project-level skills and policies, pilot the core pack in representative repositories, and review evidence from real tasks. Keep installed skill revisions consistent where reproducibility matters. Use `handoff` to transfer ongoing work and `retro` to identify repeated problems. Add specialists and advanced skills only when needed and supported.

Use the [engineering baseline](engineering-baseline.md) as a concise shared reference. Use [evaluation scenarios](../evals/scenarios.md) to assess behavior and adoption. Those scenarios are planned, not completed benchmarks.

## What HStack does not do

HStack does not automatically create infrastructure, enforce permissions, spawn unavailable agents, run persistent watchers, merge PRs or deploy to production. Tools and permissions belong to the client and organization. Verify actual results and retain required human and CI gates.

If installation or discovery fails, see [troubleshooting](installation.md#troubleshooting).
