# Provenance and licensing

The skills in this release are original adaptations of engineering practices, not copies of upstream files. Skill names retained at the user's request and conceptual source references are recorded per definition and in `catalog.json`. Upstream implementations and runtime components are not bundled. The snapshot references below were observed during review; they are provenance pointers, not a claim that all individual referenced skills were read at those exact commits. No third-party code is shipped.

| Source | Observed main commit | License observation |
|---|---|---|
| [Matt Pocock skills](https://github.com/mattpocock/skills) | [`6634aff`](https://github.com/mattpocock/skills/tree/6634aff3416b6cd9cc6ac825ab68349096ff35eb) | MIT, copyright 2026 Matt Pocock |
| [PStack](https://github.com/cursor/plugins/tree/main/pstack) | [`6e5454d`](https://github.com/cursor/plugins/tree/6e5454d3122958dd6a90e7299668a37cf2440ec3/pstack) | pstack/LICENSE: MIT, copyright 2026 Lauren Tan |
| [GStack](https://github.com/garrytan/gstack) | [`67724db`](https://github.com/garrytan/gstack/tree/67724dbd6e113c75410f85d7cbf912cd134201aa) | MIT, copyright 2026 Garry Tan; [NOTICE](https://github.com/garrytan/gstack/blob/main/NOTICE.md) includes additional third-party terms |
| [TStack](https://github.com/t3dotgg/tstack) | [`b4260d8`](https://github.com/t3dotgg/tstack/tree/b4260d887cf22bd26617cdf86847138577d46414) | MIT, copyright 2026 Theo Browne |
| [Karpathy-inspired skills](https://github.com/multica-ai/andrej-karpathy-skills) | [`2c60614`](https://github.com/multica-ai/andrej-karpathy-skills/tree/2c606141936f1eeef17fa3043a72095b4765b9c2) | README and skill frontmatter state MIT; root LICENSE could not be located, repository metadata does not report a license. No file copied. Confirm rights before any redistribution of upstream material. |

The optional `walkthrough` skill draws on the interactive architecture tours in [Google Cloud’s repo-walkthrough demo](https://github.com/GoogleCloudPlatform/devrel-demos/tree/main/agents/repo-walkthrough). HStack supplies its own offline graph template and instructions.

## Licensing and future imports

- Repository owner selected MIT for original HStack material. The [root license](../LICENSE) applies to that material. The [third-party notices](../THIRD_PARTY_NOTICES.md) preserve verified upstream MIT notices and identify unresolved questions; this does not relicense upstream works.
- Review any substantial adapted expression or third-party material for required copyright, license and attribution notices. In particular, GStack's notices identify MIT and Apache-2.0 derivations; if importing its actual templates or code later, preserve relevant notices and change statements. This review does not constitute a legal clearance.
- Do not attribute the Karpathy-inspired repository to Andrej Karpathy as its author; the repo describes guidelines derived from his observations.
- Preserve per-skill conceptual provenance and version changes. No upstream credentials, runtime binaries, copied scripts, personal configuration or private employer context are included.

## Orchestration research

`HStack:orchestration research` identifies original guidance informed by eight public projects. The [source review](../evals/orchestration-report.md) records revisions, implementation paths, license observations and adoption decisions. No upstream runtime, templates or skill text were imported.
