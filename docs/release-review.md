# Release review — v0.1.1-draft (proposed)

The ADR lifecycle update proposes 14 core, 32 specialist and 8 advanced skills (54 total). `record-decision` moves into the pilot pack. The original approval below applies to v0.1.0-draft; this revision is pending owner review. No runtime evaluation has been performed.

## Approved scope

Original v0.1.0 approval: 54 Markdown skill definitions: 13 core, 33 specialist, 8 advanced. This is an initial draft, not a claim that all skills improve outcomes. The core tier is the suggested first pilot; specialists are optional; advanced skills require capable harnesses and explicit permission. Default install should not enable the entire catalog.

## Naming and consolidation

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

## Review gates

- [x] Canonical names and directory layout defined.
- [x] Skill responsibilities and overlap reviewed.
- [x] Explicit evidence, stop conditions and permissions documented.
- [x] Source attribution recorded, with licensing caveats.
- [x] Static format and local reference consistency checked by bundled validator (see validation output).
- [x] Owner approved the private `h3mantD/hstack` repository and all 54 skills in three tiers.
- [x] Owner selected MIT for original HStack material; verified upstream MIT notices preserved.
- [ ] Confirm unresolved upstream rights before importing or redistributing upstream expression; see provenance.
- [ ] Validate install/discovery and cross-skill behavior in actual target coding clients.
- [ ] Run representative behavioral evaluations against a plain agent and upstream/adapted versions.
- [ ] Validate external adapters, watchers, model delegates, costs and permission enforcement before any advanced rollout.

## Release decisions

1. Owner approved all 54 definitions as drafts, with only the core tier recommended for the initial pilot.
2. Plain Markdown skills are the portable source of truth. Client-specific plugins and enforcement are later work; metadata is advisory.
3. Original material uses MIT, with verified upstream MIT notices and explicit limitations on unresolved upstream material.
4. No live agent evaluation, upstream installer execution, deployment, or client installation validation has been performed. This draft is intended for the approved private repository, not a general-availability release.
