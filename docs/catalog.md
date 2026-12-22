# Skill catalog

**Core** = suggested pilot. **Specialist** = opt in per role/task. **Advanced** = explicit invocation plus confirmed runtime capability and budget. Activation is advisory: explicit means requested by name or an authorized workflow; task-matched means relevant to the requested task. Scoped means edits only where separately granted. Read-only refers to canonical files and remote state, not a grant to access all data.

Current distribution: **54 total — 14 core, 32 specialist, 8 advanced.** Use the [installation guide](installation.md#core-pack-recommended) to install the recommended pilot or select individual skills. See [getting started](getting-started.md) for a first-task walkthrough.

## Context

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [onboard-repo](../skills/onboard-repo/SKILL.md) | core | explicit | scoped | Discover an existing repository and establish its minimal engineering context and agent configuration. Use when onboarding a repository or setting up skills for the first time. | M:setup-matt-pocock-skills, M:domain-modeling, P:why, P:create-verification-skill |
| [audit-context](../skills/audit-context/SKILL.md) | specialist | task-matched | read-only | Audit engineering context for missing, stale, duplicated or conflicting documentation and broken references; use before major changes or during periodic context reviews. | M:setup-matt-pocock-skills, P:no-prose, P:maintain-verification-skill |
| [update-context](../skills/update-context/SKILL.md) | specialist | explicit | scoped | Synchronize approved engineering documentation with a verified change; use after modifying architecture, domain behavior, test setup or operational procedures. | M:domain-modeling, G:document-release, P:reflect |
| [domain-modeling](../skills/domain-modeling/SKILL.md) | specialist | task-matched | scoped | Develop or refine a shared domain language and bounded contexts; use for terminology conflicts, business invariants and domain design discussions. | M:domain-modeling, M:grill-with-docs |
| [update-glossary](../skills/update-glossary/SKILL.md) | specialist | explicit | scoped | Add or revise confirmed domain terms in the appropriate glossary without mixing in implementation details. Use when terminology changes or conflicts arise. | M:domain-modeling |
| [record-decision](../skills/record-decision/SKILL.md) | core | explicit | scoped | Prepare or record an architecture decision with alternatives, rationale and consequences. Use for consequential, durable engineering choices. | M:domain-modeling, M:grill-with-docs, P:why |
| [create-verification-skill](../skills/create-verification-skill/SKILL.md) | specialist | explicit | scoped | Generate a repository-specific skill for exercising real application behavior and collecting verification evidence. Use when verification instructions are missing. | P:create-verification-skill, G:qa-only |
| [maintain-verification-skill](../skills/maintain-verification-skill/SKILL.md) | specialist | explicit | scoped | Check and update a project-local verification skill when features, startup commands or test surfaces drift. Use after major changes or a scheduled context audit. | P:maintain-verification-skill |

## Planning

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [grill-me](../skills/grill-me/SKILL.md) | core | explicit | read-only | Interview the user to resolve consequential choices in a plan, idea or design. Use when the user explicitly asks to be grilled or wants to sharpen their thinking. | M:grill-me, M:grilling |
| [grill-with-docs](../skills/grill-with-docs/SKILL.md) | core | explicit | scoped | Run a structured grilling session informed by the domain glossary, architectural decisions and existing engineering docs; capture confirmed terminology and decisions as the design evolves. | M:grill-with-docs, M:grilling, M:domain-modeling |
| [triage](../skills/triage/SKILL.md) | specialist | task-matched | scoped | Classify and assess incoming issues; determine whether they are ready, need information, are duplicates or require human ownership. Use for backlog and defect intake. | M:triage, P:benny |
| [refine-ticket](../skills/refine-ticket/SKILL.md) | core | task-matched | read-only | Turn an existing ticket or request into implementation-ready requirements and observable acceptance criteria. Use during backlog refinement or when a ticket is unclear. | M:grill-with-docs, M:to-spec, M:triage, G:office-hours, K:karpathy-guidelines |
| [to-spec](../skills/to-spec/SKILL.md) | specialist | explicit | scoped | Convert an already clarified conversation, plan or requirement into a durable specification; use when decisions are settled and need a canonical artifact. | M:to-spec, M:domain-modeling |
| [to-tickets](../skills/to-tickets/SKILL.md) | specialist | explicit | scoped | Break an agreed specification into small verifiable tickets with dependency edges and acceptance criteria. Use for epics, large features or migration planning. | M:to-tickets, M:wayfinder, P:principle-sequence-verifiable-units |
| [architect](../skills/architect/SKILL.md) | specialist | task-matched | read-only | Design technical interfaces, state ownership, data flow and module boundaries before substantial implementation. Use for architectural choices or shared contracts. | P:architect, M:codebase-design, G:plan-eng-review |
| [codebase-design](../skills/codebase-design/SKILL.md) | specialist | task-matched | read-only | Evaluate or improve module and interface design using locality, cohesion, clear ownership and testable seams. Use when reviewing architecture or refactoring boundaries. | M:codebase-design, M:improve-codebase-architecture, P:architect |
| [blast-radius](../skills/blast-radius/SKILL.md) | specialist | task-matched | read-only | Analyze downstream impact of a planned or actual change on callers, data, compatibility, operations and tests. Use for shared modules, contracts, migrations or uncertain risk. | P:blast-radius, M:pr, G:plan-eng-review |
| [plan-change](../skills/plan-change/SKILL.md) | core | task-matched | read-only | Prepare a risk-proportionate implementation plan for an understood requirement; use before a nontrivial feature, bug fix or refactor. | M:to-tickets, P:architect, P:blast-radius, G:plan-eng-review, K:karpathy-guidelines |
| [prototype](../skills/prototype/SKILL.md) | specialist | task-matched | scoped | Create a bounded disposable experiment to resolve an uncertain design or behavior choice; use for feasibility, UI variants or API contract exploration. | M:prototype, P:prototype, P:arena |

## Development

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [implement](../skills/implement/SKILL.md) | core | task-matched | scoped | Implement an approved task with scoped changes, project-specific tests and evidence. Use for feature work or a clear engineering ticket. | M:implement, M:tdd, P:feature, K:karpathy-guidelines |
| [implement-spec](../skills/implement-spec/SKILL.md) | advanced | explicit | scoped | Coordinate implementation of an approved specification and dependency graph across isolated workstreams; use when a large task exceeds one agent context. | M:implement-spec, P:swarm |
| [diagnosing-bugs](../skills/diagnosing-bugs/SKILL.md) | specialist | task-matched | read-only | Investigate a defect or regression to establish a reliable reproduction and evidence-backed root cause without changing production code. | M:diagnosing-bugs, P:bug-fix, P:why |
| [fix-bug](../skills/fix-bug/SKILL.md) | core | task-matched | scoped | Reproduce, diagnose, repair and verify a reported software defect with focused changes and appropriate regression coverage. | M:diagnosing-bugs, M:tdd, P:bug-fix, G:qa, K:karpathy-guidelines |
| [refactor](../skills/refactor/SKILL.md) | specialist | task-matched | scoped | Improve code structure while preserving observable behavior and compatibility. Use for scoped cleanup, module restructuring or incremental modernization. | M:codebase-design, P:refactoring, K:karpathy-guidelines |
| [tdd](../skills/tdd/SKILL.md) | core | explicit | scoped | Drive implementation using a red-green-refactor loop at policy-approved public behavior seams. Use for test-first features or bug fixes. | M:tdd, P:tdd, K:karpathy-guidelines |
| [write-tests](../skills/write-tests/SKILL.md) | specialist | task-matched | scoped | Add or improve automated tests for existing behavior without changing production semantics; use for coverage gaps, regression tests or QA automation. | M:tdd, P:principle-test-behavior-not-implementation, G:test-audit |
| [benchmark](../skills/benchmark/SKILL.md) | specialist | task-matched | scoped | Measure and compare performance against a reproducible baseline; use for performance regressions, optimization proposals or before/after evidence. | P:perf-issue, P:benchmark-checklist, G:benchmark |

## Quality

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [code-review](../skills/code-review/SKILL.md) | core | task-matched | read-only | Review a scoped diff for specification compliance, correctness, repository standards and realistic risks; use before submitting a change or reviewing a PR. | M:code-review, G:review, P:blast-radius, T:sol-loop, K:karpathy-guidelines |
| [interrogate](../skills/interrogate/SKILL.md) | specialist | explicit | read-only | Challenge a concrete design, plan or change with adversarial reviewers to identify substantiated failures and blind spots. Use for contested or high-risk work. | P:interrogate, P:arena |
| [council](../skills/council/SKILL.md) | advanced | explicit | read-only | Obtain independent opinions from available model providers on a high-stakes design or change; synthesize evidence and disagreement. Use when the user requests a council. | T:council, T:sol-loop, P:arena, G:review |
| [verify-change](../skills/verify-change/SKILL.md) | core | task-matched | read-only | Demonstrate that a change satisfies its acceptance criteria and preserves required behavior through appropriate checks on the real artifact. Use before claiming completion. | P:create-verification-skill, G:qa-only, G:build-check, T:full-stop |
| [qa-only](../skills/qa-only/SKILL.md) | specialist | task-matched | read-only | Perform exploratory or structured QA on authorized application surfaces and report defects without modifying implementation. Use for independent QA or test reports. | G:qa-only, P:create-verification-skill |
| [qa](../skills/qa/SKILL.md) | specialist | explicit | scoped | Run targeted QA, triage verified defects and repair approved in-scope findings, then re-verify. Use when both testing and fixes are explicitly requested. | G:qa, G:qa-only, M:diagnosing-bugs, P:bug-fix |
| [test-audit](../skills/test-audit/SKILL.md) | specialist | task-matched | read-only | Evaluate an existing test suite for meaningful coverage, brittleness, duplication and feedback cost. Use before test cleanup or improving a test strategy. | G:test-audit, M:tdd, T:sol-loop |
| [design-review](../skills/design-review/SKILL.md) | specialist | task-matched | read-only | Review a proposed or existing user interface against product goals, design-system standards, usability and accessibility. Use for UX/design critique, not technical architecture review. | G:plan-design-review, G:design-review, P:visual-parity |
| [verify-ui](../skills/verify-ui/SKILL.md) | specialist | task-matched | read-only | Verify a rendered interface against approved design and behavioral expectations across relevant states. Use for UI fixes, design implementation and visual parity. | P:visual-parity, G:qa-only, G:design-review |
| [ci-audit](../skills/ci-audit/SKILL.md) | specialist | task-matched | read-only | Audit a CI pipeline for reliable quality gates, feedback speed, reproducibility and avoidable resource cost. Use when builds are slow, flaky or missing important checks. | G:ci-audit, M:retro, P:correct |

## Delivery

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [prepare-pr](../skills/prepare-pr/SKILL.md) | core | task-matched | scoped | Prepare a review-ready pull or merge request with scope, ticket links and verification evidence. Use when implementation is ready for review. | T:file-pr, M:pr, G:ship |
| [babysit-pr](../skills/babysit-pr/SKILL.md) | advanced | explicit | scoped | Monitor an existing PR or MR through CI and review, classify blockers and assist with authorized fixes. Use when the user requests PR monitoring. | T:babysit-pr, P:babysit |
| [handoff](../skills/handoff/SKILL.md) | core | task-matched | scoped | Transfer a task to another developer or agent with concise durable context and evidence; use at session boundaries, ownership changes or interrupted work. | M:handoff, T:takeover, T:catch-up, G:context-save |

## Collaboration

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [swarm](../skills/swarm/SKILL.md) | advanced | explicit | scoped | Distribute independent work across agents and consolidate verified results; use for parallelizable investigations or implementation slices. | P:swarm, M:implement-spec |
| [compare-solutions](../skills/compare-solutions/SKILL.md) | advanced | explicit | read-only | Compare alternative designs or implementations against agreed criteria; use for consequential trade-offs or competing prototypes. | P:arena, P:architect, M:prototype |
| [how](../skills/how/SKILL.md) | specialist | task-matched | read-only | Explain how a subsystem or behavior works today using a source-backed walkthrough. Use for codebase exploration, onboarding or developer questions. | P:how, P:teach |
| [why](../skills/why/SKILL.md) | specialist | task-matched | read-only | Explain the rationale behind an engineering decision using ADRs, commits, PR discussions and approved documentation. Use for historical design questions. | P:why, M:domain-modeling |
| [bro](../skills/bro/SKILL.md) | specialist | task-matched | read-only | Re-explain a technical answer in straightforward language without losing essential meaning. Use when explicitly requested or when the user asks for a simpler explanation. | P:bro, M:wait-what |
| [unslop](../skills/unslop/SKILL.md) | specialist | task-matched | read-only | Edit technical or professional prose to remove filler, vague AI phrasing and unnecessary repetition while preserving meaning. Use when polishing existing writing. | P:unslop, P:technical-writing |
| [automate-me](../skills/automate-me/SKILL.md) | advanced | explicit | scoped | Propose a reusable personal or team workflow skill from recurring approved working practices. Use when explicitly asked to capture a workflow. | P:automate-me, P:reflect, M:writing-for-agents |
| [technical-writing](../skills/technical-writing/SKILL.md) | specialist | task-matched | scoped | Write or revise actionable engineering documentation, RFCs, runbooks or PR notes for a specified audience. Use when documentation is the primary deliverable. | P:technical-writing, M:writing-for-agents, T:file-pr |
| [research](../skills/research/SKILL.md) | specialist | task-matched | read-only | Investigate an engineering question using reliable primary sources and repository evidence; use for technical comparisons, unknown libraries or design questions. | M:research, P:why |

## Improvement

| Skill | Tier | Activation | Scope | Responsibility | Conceptual sources |
|---|---|---|---|---|---|
| [retro](../skills/retro/SKILL.md) | core | task-matched | read-only | Review a completed engineering task or period to identify actionable improvements in workflow, tools, checks and context. Use for session or sprint retrospectives. | M:retro, G:retro, P:reflect |
| [prevent-recurrence](../skills/prevent-recurrence/SKILL.md) | specialist | explicit | scoped | Identify recurring engineering mistakes and propose durable safeguards that prevent or detect them. Use after repeated review or CI failures. | P:correct, M:retro, K:karpathy-guidelines |
| [audit-agent-instructions](../skills/audit-agent-instructions/SKILL.md) | specialist | task-matched | read-only | Audit agent-facing instructions for conflicts, bloat, stale claims and weak triggers; recommend improvements without silently weakening policy. | P:no-prose, M:writing-for-agents |
| [evaluate-skill](../skills/evaluate-skill/SKILL.md) | advanced | explicit | scoped | Compare a skill or workflow against a baseline using controlled representative tasks and predefined success criteria. Use before adopting or revising important skills. | P:eval, G:eval-plan, M:writing-for-agents |
| [improve-workflow](../skills/improve-workflow/SKILL.md) | advanced | explicit | scoped | Turn validated retrospective findings into an approved workflow, context or guardrail improvement and assess its effect. Use for a bounded continuous-improvement initiative. | P:reflect, P:correct, P:no-prose, M:retro, G:retro |

Source codes: M = Matt Pocock; P = PStack; G = GStack; T = TStack; K = Karpathy-inspired guidelines. See [provenance](provenance.md).
