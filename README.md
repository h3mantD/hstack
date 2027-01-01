# HStack — Engineering Skills

> **Stable v0.3.0** includes 56 skills. **Prerelease v0.4.0-draft** adds the experimental [orchestrate](#experimental-workflow-coordination) skill for a total of 57. Both include the same 14 Core skills. See the [validation scope](docs/release-review.md).

Portable, team-oriented engineering skills for an existing software development lifecycle. Use individual skills or compose them into risk-based workflows. No proprietary coding harness, tracker, model, or technology stack is assumed.

## Quick start

Requires an Agent Skills-compatible coding client, authorized GitHub access, Git and Node.js 22.20+ for the current external Skills CLI.

From your application repository, install [stable v0.3.0](https://github.com/h3mantD/hstack/releases/tag/v0.3.0) with the following command. Omit `@v0.3.0` to follow `main`, or use `@v0.4.0-draft` for the [prerelease](https://github.com/h3mantD/hstack/releases/tag/v0.4.0-draft).

```bash
npx skills add h3mantD/hstack@v0.3.0
```

For just the 14 recommended skills, move down from **Select All** to **1 Core**, press **Space**, check for **14/56** on stable or **14/57** on the prerelease, then press **Enter**. Choose your client and installation scope. You can also select individual skills or entire Specialist and Advanced groups.

If your installer shows a flat list, use the explicit core command (Claude Code example).

```bash
npx skills add h3mantD/hstack@v0.3.0 -a claude-code --skill onboard-repo --skill record-decision --skill grill-me --skill grill-with-docs --skill refine-ticket --skill plan-change --skill implement --skill fix-bug --skill tdd --skill code-review --skill verify-change --skill prepare-pr --skill handoff --skill retro
```

For Codex use `-a codex`; for Cursor use `-a cursor`. The installer also supports other agents, global installs and selective installation. HStack is private: use approved Git authentication. A local-clone or manual installation is available if needed.

Start a fresh agent session and invoke `onboard-repo` in the target project. Review and approve the proposed engineering context before writing it. Then use the appropriate skills throughout your SDLC.

[Full installation guide](docs/installation.md) · [First-task walkthrough](docs/getting-started.md)

The grouped picker was tested with Skills CLI 1.12.2 in a temporary project. Discovery inside coding clients and the full behavioral suite remain pending.

## Optional walkthroughs

[Walkthrough guide](docs/walkthrough.md) · [Interactive example](docs/walkthrough.html) · [Fresh generation trials](docs/walkthrough.md#what-the-trials-covered)

Install [walkthrough](skills/walkthrough/SKILL.md) from **2 Specialist** or install from a local checkout with `npx skills add /path/to/hstack --skill walkthrough`. Try one of these prompts in a fresh session.

- “Use walkthrough to show a new contributor how this repository handles one request.”
- “Use walkthrough on PR #42. Trace the same input before and after the change.”
- “Use walkthrough to make an interactive HTML tour of the selected function, including its error path.”

By default, walkthrough creates a standalone HTML architecture graph. Use Fit to see the whole graph. Select a component or connection to inspect method names and source excerpts, or play the guided tour. Open the [HStack walkthrough](examples/hstack-walkthrough.html) or the [reusable graph template](skills/walkthrough/assets/tour.html) locally. Both work offline without a server or API key. Ask for “chat only” to skip file creation.

Walkthrough verifies every execution link against runtime traces by default. It reports missing links when a run is blocked or you request static analysis. Context links are excluded. The [checker](skills/walkthrough/scripts/check_flow.cjs) compares markers within each run and counts shared links once. It returns exit code 1 for incomplete coverage and 2 for invalid evidence. Source matches never count as execution.

From the subject Git repository, check every node and link with `node "<skill-dir>/scripts/check_sources.cjs" tour.html --head FULL_COMMIT_ID`. The [source checker](skills/walkthrough/scripts/check_sources.cjs) reads committed files and checks each `source` locator (`src/app.js · L8–10`) against consecutive whole lines in `code`, ignoring surrounding whitespace per line. For multiple ranges (`L8, L12–14`), separate excerpts with a line containing only `…`. For comparisons pass `--base FULL_BASE_ID` too and prefix each locator with `Base · ` or `Head · `. Invalid or missing references exit with code 2. Review the meaning of each excerpt separately.

Run `node skills/walkthrough/scripts/check_flow.cjs tour.html --traces runs.json` from this checkout with Node.js 22 or later. For an installed skill, run `node "<skill-dir>/scripts/check_flow.cjs" tour.html --traces runs.json` from the project directory. Replace `<skill-dir>` with the absolute directory containing the installed walkthrough SKILL.md. The manifest lists local, redacted logs relative to its directory. For example, two runs could cover a shared entry point and two outcomes.

```json
[
  {"file":"success.log","events":["api=request received","store=record saved"]},
  {"file":"failure.log","events":["api=request received","reject=invalid input"]}
]
```

Use a separate log for each invocation. Use JSON event objects individually, in arrays or as JSONL. For example, `{"request_id":"42","event":"record saved"}`. A string `event` must match the marker exactly. Without `event`, the checker searches a single string `message` or `msg`. It ignores non-string messages while still validating the record’s correlation IDs. Two string messages are ambiguous and rejected. Duplicate JSON keys are rejected. In text logs, `event=value` and `event: value` require an exact match. Pipes can separate fields. Quote multiword events and messages. Quoted values use JSON escapes. Single-quoted values also support escaped apostrophes. In logfmt, whitespace after `=` leaves the value empty. Use `event=committed` or `event: committed`. Without an explicit event, a single `message` or `msg` field takes precedence over surrounding text. Multiple message fields are ambiguous and rejected. Other assignments such as `section=4` require the full assignment as the marker, except for `message` and `msg`. In free text, word boundaries prevent `committed` from matching `uncommitted`. The checker rejects embedded JSON in plain logs and ambiguous matches such as `committed` in `not committed`. It cannot interpret arbitrary prose. Prefer standalone JSON records with exact event names for both success and failure.

On a matched record, `committed`, `succeeded`, `success`, `ok`, `applied` and `persisted` must agree. Prefer boolean flags. Conflicting or unrecognized values invalidate the record. To trace a failure, match the full assignment such as `committed=false` or an exact event named `failed`, `failure`, `denied`, `rejected`, `aborted` or `error`. For example, `event=failed success=false` verifies the `failed` marker.

The checker recognizes request, invocation, trace, correlation and run IDs in top-level JSON fields and text such as `request_id=42`. In text logs, write IDs directly after `=` with no intervening space, or use `request_id: 42`. For padded IDs, use `request_id=YWJjZGU=` or quote the value after a colon. Use strings for IDs, especially large numbers. Numeric JSON IDs must be safe integers written without decimals or exponents. Every matched event must carry the same nonempty set of correlation fields and matching values. For example, if one probe includes both `request_id` and `trace_id`, every matched probe needs both. Field aliases such as `traceId` and `trace-id` count as `trace_id`. Unmatched rows may add fields. Any tagged row must share an ID with the probes, and conflicting values anywhere in the log invalidate the run. Split interleaved logs by request before checking. Untagged logs cannot earn runtime coverage.

If the application lacks IDs, generate one at the start of each isolated invocation (for example, `node -p "require('node:crypto').randomUUID()"`). Propagate it through the test harness and log `invocation_id=<value>` on each event. Use a separate ID for each request in a multi-request test. A job-scoped CI export can use its provider-issued job ID for job-level steps. Never assign a new ID to historical lines to infer that they belong together. If recapture is blocked, report the affected links as unverified.

The checker rejects conflicting paths for the same invocation, even across different files. It identifies each run by the first available ID in this order — invocation, request, correlation, trace, run. Node IDs must be nonempty strings without `=`. The agent must confirm each log's revision, invocation and instrumentation. Use `--trace run.log --event api=received --event store=committed` for a single path, or omit trace arguments to list all required links.

To maintain the example, edit [its narrative and graph](examples/hstack-walkthrough.json) or the [viewer template](skills/walkthrough/assets/tour.html). Run `python scripts/build_walkthrough.py` to refresh both the offline and site examples, including catalog choices, source excerpts and line numbers. Use `python scripts/build_walkthrough.py --check` to detect drift. If a cited section moves or changes, review its text and update the source anchors in [the builder](scripts/build_walkthrough.py) when needed.

## Update installed skills

From the project root, update only the HStack skills already tracked in that project.

```bash
npx skills@1.12.2 update -p --source h3mantD/hstack
```

For a user-wide install, replace `-p` with `-g`. See the [update guide](docs/installation.md#updating-restoring-and-uninstalling) for pinned revisions and local edits.

## Documentation

- [Review and approval checklist](docs/release-review.md) — decisions, limitations and release gates.
- [Skill catalog](docs/catalog.md) — all 57 skills on `main`, including their boundaries and sources.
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

Both releases include 34 Specialist skills. Stable has 8 Advanced skills and the prerelease has 9. Do not enable all skills globally by default. Choose only what the team's workflow needs.

## Usage

The optional specialist `hstack` recommends a short workflow on explicit request. For example, “Use hstack to choose how to investigate this regression without edits.” Direct skill requests skip the router. Related skills are references. Load only the steps and templates needed for the task.

Each `skills/<name>/SKILL.md` is a portable Markdown instruction file. Install the whole skill directory with its supporting assets. A client may expose a slash command, mention or explicit instruction instead. The catalog's tier, activation and mode metadata are advisory; they are not runtime permissions. See [installation](docs/installation.md) for update, lockfile restore, removal and troubleshooting instructions.

Example: “Use `grill-with-docs` to resolve the design, then `plan-change` to prepare an implementation plan. Do not modify code yet.”

Only the user/organization controls access and approvals. Skill text cannot enforce permissions, create a watcher, delegate to multiple models, or run CI on its own. No installation scripts, network calls, Git hooks, auto-merge, production deploy, or third-party agent executables are bundled.

## License

Original HStack material is [MIT-licensed](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) and [provenance](docs/provenance.md) for upstream attribution and remaining licensing limitations.

## Validation

Install `requirements-dev.txt` and run `python scripts/validate_skills.py` for static checks and `python scripts/audit_tokens.py --check` for token budgets. Run `python -B -m unittest discover -s tests` for validator regression tests. Run `node --test tests/walkthrough-order.test.cjs` for walkthrough trace verification tests. Each skill embeds the [shared execution contract](scripts/execution-contract.txt) for standalone use. Keep its text synchronized across all skills. Related skills are a comma-separated list of backticked catalog names in catalog order ending in a period. Omit the section for empty lists. See [release review](docs/release-review.md) for remaining runtime evaluation and licensing limitations.

## Skill explorer

Open [docs/index.html](docs/index.html) locally to browse skills and build an installation command. After changing [catalog.json](catalog.json), run `python scripts/site_catalog.py` and include the refreshed website data in the same change. CI checks for drift with `python scripts/site_catalog.py --check`.

The Docs tab renders the Markdown guides in `docs/`. After installing the development requirements, run `python scripts/site_docs.py` when a guide changes. Add new guides to `GUIDES` in [the generator](scripts/site_docs.py) to set their navigation order. CI checks the generated content and internal guide links.

Run `node --test tests/site.test.cjs` with Chrome installed and the `playwright` package available to Node to check the website interactions. The tests open the local HTML file and use a simulated clipboard. They do not run skill installation commands.

## Experimental workflow coordination

To add only the coordinator to an existing setup, run this in your project.

```bash
npx skills add h3mantD/hstack@v0.4.0-draft --skill orchestrate
```

Use [orchestrate](skills/orchestrate/SKILL.md) from Advanced when you want the agent to carry work across stages. For example, “Use orchestrate to implement the approved export spec locally. Preserve my edits and stop before publication.” For advice alone use `hstack`. Direct skill requests skip both. See the [workflow example](docs/workflows.md#experimental-coordination) and [evaluation report](evals/orchestration-report.md).
