# Project context

Start with existing repository instructions, files and systems of record. A project does not need to adopt new filenames or duplicate approved wiki pages. `onboard-repo` proposes a minimal single-context layout, then writes only what the owner approves.

```text
repository/
├── AGENTS.md or CLAUDE.md  # existing client entry point; update in place
├── GLOSSARY.md            # confirmed domain terms, created when useful
├── CODING_STANDARDS.md    # optional, only for durable judgment calls
└── docs/
    ├── adr/              # consequential decisions, created when needed
    └── agents/
        ├── domain.md      # pointers to glossary and ADRs
        ├── issue-tracker.md
        ├── testing.md     # approved test allocation and commands
        └── verification.md # pointers to project-local drivers/skills
```

For multiple bounded contexts, use `GLOSSARY-MAP.md` to point to context-specific glossaries and ADRs, but only when domain evidence justifies it. Preserve existing layouts and ADR identifiers. Seed docs from confirmed terms and approved records, not inference. If Confluence, Notion, a wiki, or another repository is authoritative, keep pointers rather than copies where possible. Never include credentials, personal information, or confidential transcript content in public docs.

## Context precedence

1. Runtime/harness safety, mandatory legal, security and governance restrictions.
2. Approved organization and repository policies, scoped architecture decisions and ownership rules (specific authorized exceptions only).
3. Approved task scope and acceptance criteria consistent with those policies.
4. Workflow and generic engineering guidance; individual preferences last.

A conflict between authoritative sources requires escalation, not automatic selection of the newest file. An implementation observation is not an approved ADR. A skill cannot grant tool permissions; the harness and Git host enforce those independently.

## Verification setup

Discover commands, test layers and CI from the actual repo. Prefer existing harnesses. Document safe test environments, fixtures, resource ownership, required checks and source authority. Use `create-verification-skill` and `maintain-verification-skill` only where useful; no empty scaffold is required.

See [example profile](../examples/project-profile.yaml). It is illustrative, not an executable config or verified company policy.
