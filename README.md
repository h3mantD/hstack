# HStack — Engineering Skills

> **v0.1.1-draft · ADR lifecycle update** — static checks passed; not a runtime-tested plugin or production release.

Portable, team-oriented engineering skills for an existing software development lifecycle. Use individual skills or compose them into risk-based workflows. No proprietary coding harness, tracker, model, or technology stack is assumed.

## Quick start

Requires an Agent Skills-compatible coding client, authorized GitHub access, Git and Node.js 22.20+ for the current external Skills CLI.

From your application repository:

```bash
npx skills add h3mantD/hstack
```

Select your coding client and the 14 recommended core skills. For a predictable project-local install of exactly the core pack (Claude Code example):

```bash
npx skills add h3mantD/hstack -a claude-code --skill onboard-repo --skill record-decision --skill grill-me --skill grill-with-docs --skill refine-ticket --skill plan-change --skill implement --skill fix-bug --skill tdd --skill code-review --skill verify-change --skill prepare-pr --skill handoff --skill retro
```

For Codex use `-a codex`; for Cursor use `-a cursor`. The installer also supports other agents, global installs and selective installation. HStack is private: use approved Git authentication. A local-clone or manual installation is available if needed.

Start a fresh agent session and invoke `onboard-repo` in the target project. Review and approve the proposed engineering context before writing it. Then use the appropriate skills throughout your SDLC.

[Full installation guide](docs/installation.md) · [First-task walkthrough](docs/getting-started.md)

**Compatibility note:** the commands follow upstream installer documentation; actual HStack client installation and behavioral tests remain pending.

## Documentation

- [Review and approval checklist](docs/release-review.md) — decisions, limitations and release gates.
- [Skill catalog](docs/catalog.md) — all 54 skills, including their boundaries and sources.
- [SDLC workflows](docs/workflows.md) — feature, bug fix, refactor, QA, architecture and delivery.
- [Engineering baseline](docs/engineering-baseline.md) — short cross-skill principles.
- [Project context and configuration](docs/project-context.md) — minimal documentation conventions.
- [Evaluation cases](evals/scenarios.md) — planned behavioral tests; **not executed**.
- [Provenance and licensing](docs/provenance.md) — upstream references and licensing limitations.

## Default pilot: 14 skills

| Skill | Use it for |
|---|---|
| [onboard-repo](skills/onboard-repo/SKILL.md) | Discover an existing repository and establish its minimal engineering context and agent configuration. Use when onboarding a repository or setting up skills for the first time. |
| [record-decision](skills/record-decision/SKILL.md) | Prepare or record an architecture decision with alternatives, rationale and consequences. Use for consequential, durable engineering choices. |
| [grill-me](skills/grill-me/SKILL.md) | Interview the user to resolve consequential choices in a plan, idea or design. Use when the user explicitly asks to be grilled or wants to sharpen their thinking. |
| [grill-with-docs](skills/grill-with-docs/SKILL.md) | Run a structured grilling session informed by the domain glossary, architectural decisions and existing engineering docs; capture confirmed terminology and decisions as the design evolves. |
| [refine-ticket](skills/refine-ticket/SKILL.md) | Turn an existing ticket or request into implementation-ready requirements and observable acceptance criteria. Use during backlog refinement or when a ticket is unclear. |
| [plan-change](skills/plan-change/SKILL.md) | Prepare a risk-proportionate implementation plan for an understood requirement; use before a nontrivial feature, bug fix or refactor. |
| [implement](skills/implement/SKILL.md) | Implement an approved task with scoped changes, project-specific tests and evidence. Use for feature work or a clear engineering ticket. |
| [fix-bug](skills/fix-bug/SKILL.md) | Reproduce, diagnose, repair and verify a reported software defect with focused changes and appropriate regression coverage. |
| [tdd](skills/tdd/SKILL.md) | Drive implementation using a red-green-refactor loop at policy-approved public behavior seams. Use for test-first features or bug fixes. |
| [code-review](skills/code-review/SKILL.md) | Review a scoped diff for specification compliance, correctness, repository standards and realistic risks; use before submitting a change or reviewing a PR. |
| [verify-change](skills/verify-change/SKILL.md) | Demonstrate that a change satisfies its acceptance criteria and preserves required behavior through appropriate checks on the real artifact. Use before claiming completion. |
| [prepare-pr](skills/prepare-pr/SKILL.md) | Prepare a review-ready pull or merge request with scope, ticket links and verification evidence. Use when implementation is ready for review. |
| [handoff](skills/handoff/SKILL.md) | Transfer a task to another developer or agent with concise durable context and evidence; use at session boundaries, ownership changes or interrupted work. |
| [retro](skills/retro/SKILL.md) | Review a completed engineering task or period to identify actionable improvements in workflow, tools, checks and context. Use for session or sprint retrospectives. |

The catalog also includes 32 on-demand specialist skills and 8 advanced skills. Do not enable all skills globally by default. Choose only what the team's workflow needs.

## Usage

Each `skills/<name>/SKILL.md` is a portable Markdown instruction file. Install the whole skill directory with its supporting assets. A client may expose a slash command, mention or explicit instruction instead. The catalog's tier, activation and mode metadata are advisory; they are not runtime permissions. See [installation](docs/installation.md) for update, lockfile restore, removal and troubleshooting instructions.

Example: “Use `grill-with-docs` to resolve the design, then `plan-change` to prepare an implementation plan. Do not modify code yet.”

Only the user/organization controls access and approvals. Skill text cannot enforce permissions, create a watcher, delegate to multiple models, or run CI on its own. No installation scripts, network calls, Git hooks, auto-merge, production deploy, or third-party agent executables are bundled.

## License

Original HStack material is [MIT-licensed](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) and [provenance](docs/provenance.md) for upstream attribution and remaining licensing limitations.

## Validation

Run `python scripts/validate_skills.py` from this directory (Python 3 + PyYAML; see `requirements-dev.txt`). This checks static format and catalog consistency only. See [release review](docs/release-review.md) for remaining runtime evaluation and licensing limitations.
