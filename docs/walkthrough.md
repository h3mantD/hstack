# Interactive walkthroughs

[Explore HStack’s interactive graph](walkthrough.html) to follow a skill from its folder to the site’s skill explorer. Choose **Fit** to see the whole graph, select a component or connection to inspect its source, or choose **Play tour** to follow the steps. The example explains repository structure. It makes no claim that the build ran on your machine.

## Create your own tour

Install the optional `walkthrough` skill from **2 Specialist** in the [installation guide](installation.md), or run this command in your project.

```sh
npx skills add h3mantD/hstack --skill walkthrough
```

Start a fresh agent session in the project. Name the skill explicitly and give it one input to follow.

- **Repository** — “Use walkthrough to show how one request gets from the route to a saved order. Include a rejected request.”
- **Pull request** — “Use walkthrough on PR #42. Compare the same request on base and head. Show which call changed and what the tests observed.”
- **Code** — “Use walkthrough on `summarizeChangedFiles()`. What happens if I rename a lockfile inside the tests directory?”

The default output is one offline HTML file. Ask for “chat only” to skip file creation or “static only” to skip execution. Before sharing a tour, review the embedded excerpts and paths for sensitive information.

## Read the evidence

**Source references** tell you where to look. Each node and link, including context links, cites a file and line range at a pinned commit. The checker compares the excerpt with that range. It cannot tell whether the explanation is correct.

**Runtime coverage** tells you which connections were observed. For example, `3/4` means three distinct execution links had matching events in order within a single invocation for each link. The fourth remains unverified. Context links stay outside this count. Ask which input or missing log would exercise the gap.

For a PR, inspect both revisions. A workflow that permits a cache save and a log that proves a save succeeded answer different questions. A job log can verify the order of steps without establishing what happened inside an action.

## Recheck a tour locally

Use Node.js 22 or later and Git, with the pinned commits available locally. The two checkers ship with the skill and require no npm packages or Python. From the subject repository, set `SKILL_DIR` to the installed directory containing `SKILL.md`. This example assumes the tour describes the current commit.

```sh
SKILL_DIR=/absolute/path/to/walkthrough
node "$SKILL_DIR/scripts/check_sources.cjs" tour.html --head "$(git rev-parse HEAD)"
node "$SKILL_DIR/scripts/check_flow.cjs" tour.html --traces runs.json
```

For a PR, pass the full head commit ID to `--head` and add `--base` with the full comparison base ID. Use locators such as `Base · src/orders.js · L8–10` and `Head · src/orders.js · L12–14`. If the source check fails, open the cited revision, correct the path, range or excerpt and rerun it. Mark unavailable or uncommitted evidence as unverified.

The trace manifest points to redacted logs relative to its directory. Each marker pairs a graph node ID with an observed event. For a two-node graph, a manifest might look like this.

```json
[{"file":"order.jsonl","events":["api=received","store=committed"]}]
```

Use real events with a shared request or invocation ID. Never add IDs after the fact to join unrelated events. The flow checker exits with 1 for missing coverage and 2 for invalid evidence. See the [checker reference](../README.md#optional-walkthroughs) for log formats and correlation rules.

## What the trials covered

At commit `17ed1bf`, three independent GPT-6.1 Terra sessions generated a Python CLI tour, a TypeScript code tour and a closed PR tour using archived CI logs. Two drafts omitted excerpts. The source checker flagged all ten omissions and the agents corrected them before delivery.

The final tours matched 18 of 18 references and traced all seven execution links they represented. Automated browser checks also verified 36 node and link selections across mobile and desktop widths. These three examples exercise the verification process. They do not measure how often an agent will choose the right scope or cover every relevant branch in a new project.
