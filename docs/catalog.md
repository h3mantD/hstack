# Skill catalog

**Core** = suggested pilot. **Specialist** = opt in per role/task. **Advanced** = explicit invocation plus confirmed runtime capability and budget. Activation is advisory: explicit means requested by name or an authorized workflow; task-matched means relevant to the requested task. Scoped means edits only where separately granted. Read-only refers to canonical files and remote state, not a grant to access all data.

This checkout and prerelease `v0.4.0-draft` include **57 skills — 14 Core, 34 Specialist, 9 Advanced**. Stable `v0.3.0` has 56 skills and excludes the experimental Advanced skill `orchestrate`. Use the [installation guide](installation.md#core-pack-recommended) to install the recommended pilot or select individual skills. See [getting started](getting-started.md) for a first-task walkthrough.

## Context

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [onboard-repo](../skills/onboard-repo/SKILL.md) | core | explicit | scoped | Discover repository conventions and set up engineering context and agent instructions after approval. | M:setup-matt-pocock-skills, M:domain-modeling, P:why, P:create-verification-skill |
| [audit-context](../skills/audit-context/SKILL.md) | specialist | task-matched | read-only | Audit engineering docs for gaps, drift, broken references and conflicts. | M:setup-matt-pocock-skills, P:no-prose, P:maintain-verification-skill |
| [update-context](../skills/update-context/SKILL.md) | specialist | explicit | scoped | Sync authoritative engineering docs after a verified change. | M:domain-modeling, G:document-release, P:reflect |
| [domain-modeling](../skills/domain-modeling/SKILL.md) | specialist | task-matched | scoped | Resolve domain vocabulary, invariants and bounded contexts during design. | M:domain-modeling, M:grill-with-docs |
| [update-glossary](../skills/update-glossary/SKILL.md) | specialist | explicit | scoped | Record confirmed domain terms in the authoritative glossary. | M:domain-modeling |
| [record-decision](../skills/record-decision/SKILL.md) | core | explicit | scoped | Draft or record consequential architecture decisions and ADR replacements. | M:domain-modeling, M:grill-with-docs, P:why |
| [create-verification-skill](../skills/create-verification-skill/SKILL.md) | specialist | explicit | scoped | Create a project verification skill for real application behavior. | P:create-verification-skill, G:qa-only |
| [maintain-verification-skill](../skills/maintain-verification-skill/SKILL.md) | specialist | explicit | scoped | Check a project verification skill for drift, with optional authorized updates. | P:maintain-verification-skill |

## Planning

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [hstack](../skills/hstack/SKILL.md) | specialist | explicit | read-only | On explicit request, select the smallest HStack workflow for a task. | HStack |
| [grill-me](../skills/grill-me/SKILL.md) | core | explicit | read-only | Interview the user on request to resolve consequential design choices. | M:grill-me, M:grilling |
| [grill-with-docs](../skills/grill-with-docs/SKILL.md) | core | explicit | scoped | Interview using project docs and capture confirmed terminology and decisions. | M:grill-with-docs, M:grilling, M:domain-modeling |
| [triage](../skills/triage/SKILL.md) | specialist | task-matched | scoped | Classify incoming issues, duplicates, urgency and ownership. | M:triage, P:benny |
| [refine-ticket](../skills/refine-ticket/SKILL.md) | core | task-matched | read-only | Turn a ticket or informal request into testable acceptance criteria and assess readiness. | M:grill-with-docs, M:to-spec, M:triage, G:office-hours, K:karpathy-guidelines |
| [to-spec](../skills/to-spec/SKILL.md) | specialist | explicit | scoped | Turn settled requirements and decisions into a specification. | M:to-spec, M:domain-modeling |
| [to-tickets](../skills/to-tickets/SKILL.md) | specialist | explicit | scoped | Split an agreed specification into verifiable tickets with dependencies. | M:to-tickets, M:wayfinder, P:principle-sequence-verifiable-units |
| [architect](../skills/architect/SKILL.md) | specialist | task-matched | read-only | Design system boundaries, ownership and contracts before implementation. | P:architect, M:codebase-design, G:plan-eng-review |
| [codebase-design](../skills/codebase-design/SKILL.md) | specialist | task-matched | read-only | Review module interfaces and propose structural improvements. | M:codebase-design, M:improve-codebase-architecture, P:architect |
| [blast-radius](../skills/blast-radius/SKILL.md) | specialist | task-matched | read-only | Trace downstream effects of contract, data or implementation changes. | P:blast-radius, M:pr, G:plan-eng-review |
| [plan-change](../skills/plan-change/SKILL.md) | core | task-matched | read-only | Plan a feature, fix or refactor before editing. | M:to-tickets, P:architect, P:blast-radius, G:plan-eng-review, K:karpathy-guidelines |
| [prototype](../skills/prototype/SKILL.md) | specialist | task-matched | scoped | Test a design assumption with a disposable experiment. | M:prototype, P:prototype, P:arena |

## Development

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [implement](../skills/implement/SKILL.md) | core | task-matched | scoped | Implement an approved feature or ticket with tests and evidence. | M:implement, M:tdd, P:feature, K:karpathy-guidelines |
| [implement-spec](../skills/implement-spec/SKILL.md) | advanced | explicit | scoped | Coordinate isolated workstreams for a large approved specification. | M:implement-spec, P:swarm |
| [diagnosing-bugs](../skills/diagnosing-bugs/SKILL.md) | specialist | task-matched | read-only | Trace a defect to its root cause and explain why it happens without product edits. For reproduction alone use qa-only. | M:diagnosing-bugs, P:bug-fix, P:why |
| [fix-bug](../skills/fix-bug/SKILL.md) | core | task-matched | scoped | Reproduce, repair and verify a reported defect with regression coverage. | M:diagnosing-bugs, M:tdd, P:bug-fix, G:qa, K:karpathy-guidelines |
| [refactor](../skills/refactor/SKILL.md) | specialist | task-matched | scoped | Restructure code while preserving observable behavior and compatibility. | M:codebase-design, P:refactoring, K:karpathy-guidelines |
| [tdd](../skills/tdd/SKILL.md) | core | explicit | scoped | Implement test-first using red, green and refactor cycles. | M:tdd, P:tdd, K:karpathy-guidelines |
| [write-tests](../skills/write-tests/SKILL.md) | specialist | task-matched | scoped | Add or improve automated tests and assertions for existing behavior without production changes. | M:tdd, P:principle-test-behavior-not-implementation, G:test-audit |
| [benchmark](../skills/benchmark/SKILL.md) | specialist | task-matched | scoped | Measure performance against a reproducible baseline. | P:perf-issue, P:benchmark-checklist, G:benchmark |

## Quality

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [code-review](../skills/code-review/SKILL.md) | core | task-matched | read-only | Review a diff or PR against requirements, correctness and repository standards. | M:code-review, G:review, P:blast-radius, T:sol-loop, K:karpathy-guidelines |
| [interrogate](../skills/interrogate/SKILL.md) | specialist | explicit | read-only | Challenge risky plans or changes with evidence-backed counterexamples. | P:interrogate, P:arena |
| [council](../skills/council/SKILL.md) | advanced | explicit | read-only | Request independent model opinions on high-stakes decisions. | T:council, T:sol-loop, P:arena, G:review |
| [verify-change](../skills/verify-change/SKILL.md) | core | task-matched | read-only | Verify acceptance criteria and regressions on the changed artifact. | P:create-verification-skill, G:qa-only, G:build-check, T:full-stop |
| [qa-only](../skills/qa-only/SKILL.md) | specialist | task-matched | read-only | Explore behavior, reproduce reported symptoms and report defects without repairs. Use for reproduction-only requests. | G:qa-only, P:create-verification-skill |
| [qa](../skills/qa/SKILL.md) | specialist | explicit | scoped | Run QA and repair findings only when both are requested. | G:qa, G:qa-only, M:diagnosing-bugs, P:bug-fix |
| [test-audit](../skills/test-audit/SKILL.md) | specialist | task-matched | read-only | Assess test coverage gaps, brittleness and feedback cost. | G:test-audit, M:tdd, T:sol-loop |
| [design-review](../skills/design-review/SKILL.md) | specialist | task-matched | read-only | Critique interface usability, accessibility and design consistency. | G:plan-design-review, G:design-review, P:visual-parity |
| [verify-ui](../skills/verify-ui/SKILL.md) | specialist | task-matched | read-only | Compare rendered UI behavior and appearance against approved designs. | P:visual-parity, G:qa-only, G:design-review |
| [ci-audit](../skills/ci-audit/SKILL.md) | specialist | task-matched | read-only | Audit CI gates, reliability, build costs, feedback speed and reproducibility. | G:ci-audit, M:retro, P:correct |

## Delivery

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [prepare-pr](../skills/prepare-pr/SKILL.md) | core | task-matched | scoped | Prepare a complete pull request (PR) or merge request with scope, risks and verification evidence. | T:file-pr, M:pr, G:ship |
| [babysit-pr](../skills/babysit-pr/SKILL.md) | advanced | explicit | scoped | Inspect PR checks and reviews once or monitor on request. Report blockers. | T:babysit-pr, P:babysit |
| [handoff](../skills/handoff/SKILL.md) | core | task-matched | scoped | Transfer or resume engineering work across sessions or owners. | M:handoff, T:takeover, T:catch-up, G:context-save |

## Collaboration

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [orchestrate](../skills/orchestrate/SKILL.md) | advanced | explicit | scoped | Explicitly coordinate engineering stages, dependencies and verification gates (experimental). | HStack:orchestration research |
| [swarm](../skills/swarm/SKILL.md) | advanced | explicit | scoped | Delegate independent tasks in parallel and integrate verified results. | P:swarm, M:implement-spec |
| [compare-solutions](../skills/compare-solutions/SKILL.md) | advanced | explicit | read-only | Compare competing solutions against agreed decision criteria. | P:arena, P:architect, M:prototype |
| [how](../skills/how/SKILL.md) | specialist | task-matched | read-only | Explain current code behavior using source evidence. | P:how, P:teach |
| [walkthrough](../skills/walkthrough/SKILL.md) | specialist | explicit | scoped | Create a guided tour of a repository, PR, diff or code path with an interactive HTML architecture graph by default. | Google Cloud:repo-walkthrough |
| [why](../skills/why/SKILL.md) | specialist | task-matched | read-only | Trace historical engineering rationale through records and commits. | P:why, M:domain-modeling |
| [bro](../skills/bro/SKILL.md) | specialist | task-matched | read-only | Simplify a technical explanation on request while preserving caveats. | P:bro, M:wait-what |
| [unslop](../skills/unslop/SKILL.md) | specialist | task-matched | read-only | Polish existing prose for clarity while preserving meaning. | P:unslop, P:technical-writing |
| [automate-me](../skills/automate-me/SKILL.md) | advanced | explicit | scoped | Capture a recurring authorized workflow as a reusable skill. | P:automate-me, P:reflect, M:writing-for-agents |
| [technical-writing](../skills/technical-writing/SKILL.md) | specialist | task-matched | scoped | Write or revise engineering docs, RFCs, runbooks, release notes and PR notes for a specific audience. | P:technical-writing, M:writing-for-agents, T:file-pr |
| [research](../skills/research/SKILL.md) | specialist | task-matched | read-only | Investigate technical questions using primary sources and repository evidence. | M:research, P:why |

## Improvement

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [retro](../skills/retro/SKILL.md) | core | task-matched | read-only | Review a completed task or sprint for actionable improvements. | M:retro, G:retro, P:reflect |
| [prevent-recurrence](../skills/prevent-recurrence/SKILL.md) | specialist | explicit | scoped | Propose durable safeguards for recurring engineering failures. | P:correct, M:retro, K:karpathy-guidelines |
| [audit-agent-instructions](../skills/audit-agent-instructions/SKILL.md) | specialist | task-matched | read-only | Audit agent instructions for conflicts, repetition and weak triggers. | P:no-prose, M:writing-for-agents |
| [evaluate-skill](../skills/evaluate-skill/SKILL.md) | advanced | explicit | scoped | Compare skill behavior against a baseline in controlled trials. | P:eval, G:eval-plan, M:writing-for-agents |
| [improve-workflow](../skills/improve-workflow/SKILL.md) | advanced | explicit | scoped | Implement and measure an approved workflow improvement. | P:reflect, P:correct, P:no-prose, M:retro, G:retro |

Source codes: M = Matt Pocock; P = PStack; G = GStack; T = TStack; K = Karpathy-inspired guidelines. See [provenance](provenance.md).
