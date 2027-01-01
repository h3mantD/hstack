# Installation

HStack is a collection of portable [Agent Skills](https://agentskills.io/), not a standalone coding agent or a native plugin marketplace. The recommended installer is the external [Vercel Skills CLI](https://github.com/vercel-labs/skills). You can also install selected skill directories manually.

The grouped picker and unattended installation were tested with Skills CLI 1.12.2 in temporary Codex and Claude Code projects, respectively. Discovery inside coding clients remains unverified. The repository is private; you need authorized access. The 14 core skills are the recommended starting point.

## Prerequisites

- An installed coding client with Agent Skills support.
- Git and permission to read `h3mantD/hstack`.
- Node.js 22.20 or later, with npm/npx, if using the current Skills CLI. Check `node --version` and `npx --version`.
- An approved environment for downloading and executing third-party packages. Follow your team's supply-chain and data-handling policies. Review the installer and skill contents first; pin approved versions where required.

The optional [walkthrough skill](walkthrough.md) uses Node.js 22 or later for both checkers and Git to read pinned source revisions. Keep the scripts and HTML template together when copying the skill. It requires no npm packages or Python. HStack’s development tools use Python and PyYAML.

## Quick start

Open a terminal in the **target project**, not the HStack source checkout. Preview the available skills:

```bash
npx skills add h3mantD/hstack --list
```

Unpinned commands in this guide follow `main`, which can change between releases. For a reproducible install, choose a tag.

| Source | Core selection | Specialist | Advanced |
|---|---|---|---|
| Stable `v0.3.0` | **14/56** | 34 | 8 |
| Prerelease `v0.4.0-draft` | **14/57** | 34 | 9 including [orchestrate](#experimental-selection) |

To open the stable picker, run the following command. Substitute `@v0.4.0-draft` to preview the prerelease.

```bash
npx skills add h3mantD/hstack@v0.3.0
```

To select the recommended core pack in the interactive picker, press **↓** once from **Select All** to highlight **1 Core**. Press **Space** to select the group. Check that **14** skills are selected, then press **Enter**. Choose the client and project scope when prompted.

The other groups are **2 Specialist** and **3 Advanced**. Use the left and right arrows to collapse or expand a group. Individual selection and **Select All** still work. The [manifest](../.claude-plugin/marketplace.json) supplies group labels to the Skills CLI.

If you see a flat list, use the [explicit core command](#core-pack-recommended). For unattended installs, use the second example there. A bare noninteractive install may select all skills. Selecting Core does not remove previously installed skills.

## Installation profiles

### Core pack (recommended)

Install exactly the 14 core skills, targeting Claude Code in this example. Substitute another [client identifier](#coding-clients) as needed. The following single-line command works without Bash-specific line continuations.

```bash
npx skills add h3mantD/hstack -a claude-code --skill onboard-repo --skill record-decision --skill grill-me --skill grill-with-docs --skill refine-ticket --skill plan-change --skill implement --skill fix-bug --skill tdd --skill code-review --skill verify-change --skill prepare-pr --skill handoff --skill retro
```

For an unattended project install, run the following from the target project with Git authentication already configured. The first `--yes` lets npx install the pinned CLI without prompting. The final `--yes` skips the Skills CLI prompts, including overwrite confirmation. Keep the explicit skill list to limit installation to Core.

```bash
npx --yes skills@1.12.2 add h3mantD/hstack -a claude-code --skill onboard-repo --skill record-decision --skill grill-me --skill grill-with-docs --skill refine-ticket --skill plan-change --skill implement --skill fix-bug --skill tdd --skill code-review --skill verify-change --skill prepare-pr --skill handoff --skill retro --yes
```

### Select individual skills

```bash
npx skills add h3mantD/hstack -a codex --skill onboard-repo --skill record-decision --skill code-review
```

### Complete collection

```bash
npx skills add h3mantD/hstack -a cursor --skill '*'
```

Quote the wildcard to prevent shell expansion (use double quotes in Windows Command Prompt). The complete collection includes advanced skills whose runtime requirements vary by client. Installing them does not enable delegation, extra permissions or automatic merging.

### User-wide installation

```bash
npx skills add h3mantD/hstack -a claude-code -g --skill onboard-repo --skill record-decision
```

Omit `-g` for project-local installation; explicitly choose project scope if the interactive installer prompts. Prefer project scope for team-standardized workflows. Add `--copy` if independent copies are needed or symlinks are unavailable. Review generated files and existing skill names before accepting replacements.

### Pin a reviewed revision

Teams can pin a HStack tag or full commit SHA supported by the installer, for example:

```bash
npx skills add h3mantD/hstack@v0.3.0 -a codex --skill onboard-repo --skill record-decision
```

This example pins the v0.3.0 release. Substitute a reviewed tag or full commit SHA as needed. Pin the Skills CLI package version as well if your tooling policy requires it; a pinned HStack source alone does not pin the installer.

## Private repository access

The CLI supports private Git sources using configured Git authentication. For GitHub, use an approved HTTPS credential helper, authenticated GitHub CLI, or SSH key. Do not put tokens into commands, source URLs, documentation or lockfiles.

Confirm that your account has access, then install with the same command as above. An SSH source is another option:

```bash
npx skills add git@github.com:h3mantD/hstack.git -a codex --skill onboard-repo
```

If direct installation fails, clone into a separate directory using your existing authentication:

```bash
git clone git@github.com:h3mantD/hstack.git
```

Return to the target project and pass the actual local checkout path to the installer:

```bash
npx skills add "/path/to/hstack" -a codex --skill onboard-repo --skill record-decision
```

Use an actual absolute or relative path on your machine. For an HTTPS clone, use the approved credential flow. Never change repository visibility as a workaround.

## Coding clients

The identifiers and installation destinations below follow the current [Skills CLI agent reference](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). These are installer-supported targets, not a claim of HStack-specific certification.

| Client | `-a` value | Project destination | User-wide destination | How to invoke |
|---|---|---|---|---|
| Claude Code | `claude-code` | `.claude/skills/` | `~/.claude/skills/` | Slash command or skill name |
| Codex | `codex` | `.agents/skills/` | `~/.agents/skills/` | `$onboard-repo` or skill selector |
| Cursor | `cursor` | `.agents/skills/` | `~/.agents/skills/` | Slash menu or skill name |
| OpenCode | `opencode` | `.agents/skills/` | `~/.agents/skills/` | Agent skill selection |
| GitHub Copilot | `github-copilot` | `.agents/skills/` | `~/.agents/skills/` | Agent skill selection |
| Gemini CLI | `gemini-cli` | `.agents/skills/` | `~/.agents/skills/` | Agent skill selection |

Client versions may support additional discovery locations and different invocation syntax. Consult their own documentation if the skill is not found: [Claude Code](https://code.claude.com/docs/en/skills), [Codex](https://developers.openai.com/codex/skills), [Cursor](https://cursor.com/docs/context/skills), [OpenCode](https://opencode.ai/docs/skills), [GitHub Copilot](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills), [Gemini CLI](https://geminicli.com/docs/cli/skills/).

## Manual installation (no Node.js required)

1. Obtain an authenticated clone or approved archive of HStack.
2. Identify the skills to install from the [catalog](catalog.md).
3. Copy each entire `skills/<name>/` directory into your client's documented project or user skills directory, including `assets/` and any references. Do not copy only SKILL.md or overwrite a same-named skill without reviewing it.
4. Start or refresh an agent session in the target project and confirm discovery.

For example, from a target project on a POSIX shell with HStack cloned separately:

```bash
mkdir -p .claude/skills
# First check that .claude/skills/onboard-repo does not already exist.
cp -R "/path/to/hstack/skills/onboard-repo" .claude/skills/
```

On Windows, copy the same complete directory using File Explorer or PowerShell. For Codex, use its documented `.agents/skills/` directory. Manual installs are not tracked by the Skills CLI unless separately added to its lockfile; maintain them deliberately.

## Verify installation and onboard

```bash
npx skills list
```

Check for the intended skills and start a new agent session in the target project. Ask it to use `onboard-repo` to inspect the repository and propose engineering context. Review the proposal before allowing documentation writes. See [getting started](getting-started.md) for the full first-task walkthrough.

If your client does not support direct skill invocation, explicitly ask it to read and follow the installed SKILL.md and its references. Tier, mode and activation metadata are guidance, not permission enforcement.

## Updating, restoring and uninstalling

From the project root, check the installed HStack skills first. Review and back up any local edits before running the update. A check can exit with status 1 when updates are available, so run the commands separately.

```bash
npx skills@1.12.2 check -p --source h3mantD/hstack
npx skills@1.12.2 update -p --source h3mantD/hstack
```

For a user-wide installation, use the global scope.

```bash
npx skills@1.12.2 update -g --source h3mantD/hstack
```

These commands target existing installs from the named source. Use the source recorded in your lockfile if you installed from a different URL. To change a pinned tag or commit, repeat the [pinned installation](#pin-a-reviewed-revision) with the new revision and your chosen skills. To add more skills, reopen the interactive picker. Start a fresh client session after updating.

| Action | Command |
|---|---|
| List project-installed skills | `npx skills list` |
| List user-wide skills | `npx skills list -g` |
| Check for updates or local changes | `npx skills check` |
| Update selected skills | `npx skills update onboard-repo record-decision` |
| Restore project skills from an existing lockfile | `npx skills install` |
| Remove a selected skill | `npx skills remove onboard-repo` |

Use the relevant scope and options from the [CLI reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md) or `npx skills --help`. Review updates and preserve local adaptations before replacing them. Prefer a pinned approved revision for shared teams. If the installer produces `skills-lock.json`, review and commit it only according to team policy; collaborators with access can restore it from the target project. Never commit credentials. For manually copied skills, update or remove only the directories you installed and own. Uninstalling skills does not delete the project's ADRs or other engineering documentation.

## Troubleshooting

| Problem | Check |
|---|---|
| Unsupported Node.js | Install an organization-approved Node.js version meeting the upstream minimum, or use manual installation. |
| Repository not found / access denied | Confirm authorized access and Git authentication; try the authenticated local-clone method. |
| Skill missing in client | Check the selected scope and client, skill directory name, SKILL.md and complete assets; start a fresh session. |
| Duplicate skill names | Inspect existing user/project skills. Keep one intended implementation; do not blindly overwrite upstream or local customizations. |
| Symlink permission errors | Use the installer copy mode or manual installation. |
| Related skill unavailable | Install the needed skill from the catalog or follow the documented fallback; do not claim missing functionality ran. |
| Advanced operation unavailable | Check actual client tools, provider permissions, isolation and budgets; do not assume multi-agent or watcher support. |

For CLI-specific issues, see [upstream troubleshooting](https://github.com/vercel-labs/skills/blob/main/docs/troubleshooting.md). For HStack workflow issues, see [project context](project-context.md) and [SDLC workflows](workflows.md).

## Experimental selection

Select `orchestrate` from **3 Advanced** in the prerelease picker or add just that skill from your target project.

```bash
npx skills add h3mantD/hstack@v0.4.0-draft --skill orchestrate
```

For a local checkout containing the skill, use `npx skills add /path/to/hstack --skill orchestrate`. Install the skills needed for your workflow separately. No additional runtime is required. Use a fresh session and name the coordinator explicitly. See [experimental coordination](workflows.md#experimental-coordination).
