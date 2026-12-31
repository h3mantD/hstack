# Release review — v0.3.0

This release adds the optional [walkthrough skill](walkthrough.md) and brings HStack to 56 skills across 14 core, 34 specialist and 8 advanced skills. The core selection stays the same. The site now includes a searchable skill explorer, an install command builder, searchable guides and an [interactive example](walkthrough.html).

Walkthrough generates an offline architecture graph for a repository, pull request or code path. Its Node.js checkers compare excerpts with pinned Git revisions and report which execution links have runtime evidence. Missing traces remain visible. The [generation trials](walkthrough.md#what-the-trials-covered) cover three examples. They do not establish accuracy across arbitrary projects or discovery in every client.

## Historical review — v0.2.1

This internal patch groups the Skills CLI picker into Core (14), Specialist (33) and Advanced (8). It documents unattended installs and scoped updates, and moves CI actions to Node.js 24. Skill instructions and tier membership are unchanged.

The interactive Core selection and the unattended Core command each installed exactly 14 skills in isolated projects. The installer group test checks membership against the catalog. See the [installation guide](installation.md) for scope and version selection.

## Historical review — v0.2.0

This release keeps all 54 prior skills and adds the optional specialist `hstack`, for 14 core, 33 specialist and 8 advanced skills. The [token audit](token-audit.md) covers static budgets, matched review trials and a review-reuse check. The standard release is intended for internal use. Installed-client discovery, cross-provider council reviews and live watcher delivery remain unverified. The historical approvals below apply to earlier drafts.

## Historical review — v0.1.1-draft

The owner approved the ADR lifecycle revision, published in [72c67f9](https://github.com/h3mantD/hstack/commit/72c67f92255f15b1fedb501cfd61e1b246dfe045). The current collection has 14 core, 32 specialist and 8 advanced skills (54 total). `record-decision` is now in the core pilot. Installation documentation has been added with owner approval; no runtime installation or behavioral evaluation has been performed.

### Approved scope

Original v0.1.0 approval: 54 Markdown skill definitions: 13 core, 33 specialist, 8 advanced. This is an initial draft, not a claim that all skills improve outcomes. The core tier is the suggested first pilot; specialists are optional; advanced skills require capable harnesses and explicit permission. The current recommended installation explicitly selects the 14 core skills; the interactive installer requires manual selection. See [installation](installation.md).

### Naming and consolidation

Keep the explicitly requested names: `grill-me`, `grill-with-docs`, `interrogate`, `council`, `swarm`, `unslop`, `automate-me`, `bro`, `why`, `how`. Retain familiar engineering names such as `tdd`, `triage`, `code-review`, `blast-radius`, `architect`, `prototype`, `qa`, `qa-only`, `retro`, `to-spec`, `to-tickets`, `handoff`, `babysit-pr`. `prepare-pr` is a newly composed readiness/draft skill, not a synonym for auto-publication.

| Consolidation / adapted name | Rationale |
|---|---|
| `onboard-repo` | Setup, domain context discovery and approval; no blind scaffolding |
| `compare-solutions` (arena) | Clear purpose; preserve competing candidate method |
| `prevent-recurrence` (correct) | Explains the guardrail objective |
| `audit-agent-instructions` (no-prose) | Audits first; never deletes effective policy by default |
| `retro` + `improve-workflow` | Retrospective findings vs approved implementation; reflect/capture-learnings folded in |
| `plan-change` + `implement` | Reuse capabilities rather than add poteto-mode as a second router |
| `fix-bug` + `diagnosing-bugs` | Repair workflow vs investigation only |
| `qa`, `qa-only`, `verify-change` | QA with fixes, QA report, criterion-based proof |
| `code-review`, `interrogate`, `council` | General standards/spec review, counterexamples, independent model opinions |
| `domain-modeling`, `update-glossary`, `record-decision` | Design discussion vs narrow documentation operations |
| `tdd`, `write-tests`, `test-audit` | Test-first implementation, tests-only work, coverage review |

Defer standalone `deliver-and-merge`, `release-change` and autonomous production actions until permission enforcement, branch protection, audit and runtime behavior are validated. `deliver-for-review` is a documented workflow rather than a duplicate skill; `sol-loop` is a review technique within `council`/`code-review`, not a second public command. Product discovery, specialized mobile/infra helpers and formal verification packs are deferred, not silently dropped; add after a real demand signal. `ketchup`, `catch-up` and `takeover` are covered by `handoff` and normal authorized work; they do not inherit destructive privileges. No upstream plug-in, script, binary or automatic installation has been bundled.

### Review gates

- [x] Canonical names and directory layout defined.
- [x] Skill responsibilities and overlap reviewed.
- [x] Explicit evidence, stop conditions and permissions documented.
- [x] Source attribution recorded, with licensing caveats.
- [x] Static format and local reference consistency checked by bundled validator (see validation output).
- [x] Owner approved the private `h3mantD/hstack` repository and all 54 skills in three tiers.
- [x] Owner selected MIT for original HStack material; verified upstream MIT notices preserved.
- [ ] Confirm unresolved upstream rights before importing or redistributing upstream expression; see provenance.
- [x] Owner approved the v0.1.1 ADR lifecycle patch and core-tier change.
- [x] Installation and first-task documentation added; command forms checked against the current upstream CLI reference.
- [ ] Validate install/discovery and cross-skill behavior in actual target coding clients.
- [ ] Run representative behavioral evaluations against a plain agent and upstream/adapted versions.
- [ ] Validate external adapters, watchers, model delegates, costs and permission enforcement before any advanced rollout.

### Release decisions

1. Owner approved all 54 definitions as drafts, with only the core tier recommended for the initial pilot.
2. Plain Markdown skills are the portable source of truth. Client-specific plugins and enforcement are later work; metadata is advisory.
3. Original material uses MIT, with verified upstream MIT notices and explicit limitations on unresolved upstream material.
4. No live agent evaluation, upstream installer execution, deployment, or client installation validation has been performed. This draft is intended for the approved private repository, not a general-availability release.
5. Installation uses the external Skills CLI or a manual directory copy. No custom installer or marketplace plugin is bundled. The [installation guide](installation.md) and [getting-started walkthrough](getting-started.md) document the approved adoption approach.

## Unreleased experiment — orchestrate

This checkout adds one explicit Advanced entry (57 total, 14 core, 34 specialist, 9 advanced). The release version and prior approvals remain unchanged. Review the [proposal](adr/0001-workflow-coordination.md), [evidence](../evals/orchestration-report.md) and [trial plan](../evals/orchestration.md). The [controlled rerun](../evals/orchestration-rerun.md) improved simulated decisions. The [live follow-up](../evals/live/README.md) found equal pass counts for existing HStack and the coordinator. The [interruption study](../evals/resilience/README.md) observed a late write after a worker turn was interrupted. See the [recovery rerun](../evals/resilience/recovery.md) for containment and automatic compaction results. Review the [write revocation trials](../evals/resilience/guard.md). Keep coordination opt-in pending runtime cancellation validation, owner review and client discovery checks.
