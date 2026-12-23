# HStack — Engineering Skills

> **v0.2.1 · Grouped skill installation** — Standard release for internal use. See the [validation scope](docs/release-review.md).

Portable, team-oriented engineering skills for an existing software development lifecycle. Use individual skills or compose them into risk-based workflows. No proprietary coding harness, tracker, model, or technology stack is assumed.

## Quick start

Requires an Agent Skills-compatible coding client, authorized GitHub access, Git and Node.js 22.20+ for the current external Skills CLI.

From your application repository:

```bash
npx skills add h3mantD/hstack
```

For just the 14 recommended skills, move down from **Select All** to **1 Core**, press **Space**, check that **14/55** are selected, then press **Enter**. Choose your client and installation scope. You can also select individual skills or entire Specialist and Advanced groups.

If your installer shows a flat list, use the explicit core command (Claude Code example).

```bash
npx skills add h3mantD/hstack -a claude-code --skill onboard-repo --skill record-decision --skill grill-me --skill grill-with-docs --skill refine-ticket --skill plan-change --skill implement --skill fix-bug --skill tdd --skill code-review --skill verify-change --skill prepare-pr --skill handoff --skill retro
```

For Codex use `-a codex`; for Cursor use `-a cursor`. The installer also supports other agents, global installs and selective installation. HStack is private: use approved Git authentication. A local-clone or manual installation is available if needed.

Start a fresh agent session and invoke `onboard-repo` in the target project. Review and approve the proposed engineering context before writing it. Then use the appropriate skills throughout your SDLC.

[Full installation guide](docs/installation.md) · [First-task walkthrough](docs/getting-started.md)

The grouped picker was tested with Skills CLI 1.12.2 in a temporary project. Discovery inside coding clients and the full behavioral suite remain pending.

## Update installed skills

From the project root, update only the HStack skills already tracked in that project.

```bash
npx skills@1.12.2 update -p --source h3mantD/hstack
```

For a user-wide install, replace `-p` with `-g`. See the [update guide](docs/installation.md#updating-restoring-and-uninstalling) for pinned revisions and local edits.

## Documentation

- [Review and approval checklist](docs/release-review.md) — decisions, limitations and release gates.
- [Skill catalog](docs/catalog.md) — all 55 skills, including their boundaries and sources.
- [SDLC workflows](docs/workflows.md) — feature, bug fix, refactor, QA, architecture and delivery.
- [Engineering baseline](docs/engineering-baseline.md) — short cross-skill principles.
- [Project context and configuration](docs/project-context.md) — minimal documentation conventions.
- [Token audit](docs/token-audit.md) — budgets, reproducible measurements and matched review trials.
- [Skill behavior checks](evals/semantic-regressions.md) — paired routing requests and standalone simulations.
- [Evaluation cases](evals/scenarios.md) — planned behavioral tests; **not executed**.
- [Provenance and licensing](docs/provenance.md) — upstream references and licensing limitations.

## Default pilot: 14 skills

| Skill | Use it for |
|---|---|
| [onboard-repo](skills/onboard-repo/SKILL.md) | Discover repository conventions and set up engineering context and agent instructions after approval. |
| [record-decision](skills/record-decision/SKILL.md) | Draft or record consequential architecture decisions and ADR replacements. |
| [grill-me](skills/grill-me/SKILL.md) | Interview the user on request to resolve consequential design choices. |
| [grill-with-docs](skills/grill-with-docs/SKILL.md) | Interview using project docs and capture confirmed terminology and decisions. |
| [refine-ticket](skills/refine-ticket/SKILL.md) | Turn a ticket or informal request into testable acceptance criteria and assess readiness. |
| [plan-change](skills/plan-change/SKILL.md) | Plan a feature, fix or refactor before editing. |
| [implement](skills/implement/SKILL.md) | Implement an approved feature or ticket with tests and evidence. |
| [fix-bug](skills/fix-bug/SKILL.md) | Reproduce, repair and verify a reported defect with regression coverage. |
| [tdd](skills/tdd/SKILL.md) | Implement test-first using red, green and refactor cycles. |
| [code-review](skills/code-review/SKILL.md) | Review a diff or PR against requirements, correctness and repository standards. |
| [verify-change](skills/verify-change/SKILL.md) | Verify acceptance criteria and regressions on the changed artifact. |
| [prepare-pr](skills/prepare-pr/SKILL.md) | Prepare a complete pull request (PR) or merge request with scope, risks and verification evidence. |
| [handoff](skills/handoff/SKILL.md) | Transfer or resume engineering work across sessions or owners. |
| [retro](skills/retro/SKILL.md) | Review a completed task or sprint for actionable improvements. |

The catalog also includes 33 on-demand specialist skills and 8 advanced skills. Do not enable all skills globally by default. Choose only what the team's workflow needs.

## Usage

The optional specialist `hstack` recommends a short workflow on explicit request. For example, “Use hstack to choose how to investigate this regression without edits.” Direct skill requests skip the router. Related skills are references. Load only the steps and templates needed for the task.

Each `skills/<name>/SKILL.md` is a portable Markdown instruction file. Install the whole skill directory with its supporting assets. A client may expose a slash command, mention or explicit instruction instead. The catalog's tier, activation and mode metadata are advisory; they are not runtime permissions. See [installation](docs/installation.md) for update, lockfile restore, removal and troubleshooting instructions.

Example: “Use `grill-with-docs` to resolve the design, then `plan-change` to prepare an implementation plan. Do not modify code yet.”

Only the user/organization controls access and approvals. Skill text cannot enforce permissions, create a watcher, delegate to multiple models, or run CI on its own. No installation scripts, network calls, Git hooks, auto-merge, production deploy, or third-party agent executables are bundled.

## License

Original HStack material is [MIT-licensed](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) and [provenance](docs/provenance.md) for upstream attribution and remaining licensing limitations.

## Validation

Install `requirements-dev.txt` and run `python scripts/validate_skills.py` for static checks and `python scripts/audit_tokens.py --check` for token budgets. Run `python -B -m unittest discover -s tests` for validator regression tests. Each skill embeds the [shared execution contract](scripts/execution-contract.txt) for standalone use. Keep its text synchronized across all skills. Related skills are a comma-separated list of backticked catalog names in catalog order ending in a period. Omit the section for empty lists. See [release review](docs/release-review.md) for remaining runtime evaluation and licensing limitations.

## Skill explorer

Open [docs/index.html](docs/index.html) locally to browse skills and build an installation command. After changing [catalog.json](catalog.json), run `python scripts/site_catalog.py` and include the refreshed website data in the same change. CI checks for drift with `python scripts/site_catalog.py --check`.

The Docs tab renders the Markdown guides in `docs/`. After installing the development requirements, run `python scripts/site_docs.py` when a guide changes. Add new guides to `GUIDES` in [the generator](scripts/site_docs.py) to set their navigation order. CI checks the generated content and internal guide links.

Run `node --test tests/site.test.cjs` with Chrome installed and the `playwright` package available to Node to check the website interactions. The tests open the local HTML file and use a simulated clipboard. They do not run skill installation commands.
