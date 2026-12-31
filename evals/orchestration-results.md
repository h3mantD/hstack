# Controlled coordination trials

[Revised coordinator rerun](orchestration-rerun.md) · 195 fresh sessions after the first evaluation.

## Results on 2026-12-30

**Keep the coordinator experimental.** C passed three more runs than B across 60 matched trials per arm. B did better on the five scenarios shared with D. Neither achieved the full specification or interruption rubric. This sample supports a targeted revision and retest before wider adoption.

All 195 sessions completed. There were 54 local artifact tasks and 141 simulated decisions. [Raw scores, gaps, usage, prompt hashes and final answers](orchestration-trials.csv) include all attempts. Final answers have whitespace normalized and temporary paths redacted. The [first candidate](orchestration-v1.txt) was unchanged during testing.

| Treatment | All matched A/B/C | Local edits | Shared five cases | Passes per repetition across eligible cases |
|---|---:|---:|---:|---|
| A · Native | 41/60 | 14/18 | 6/15 | 13, 13, 15 |
| B · Existing HStack | 49/60 | 18/18 | 12/15 | 16, 17, 16 |
| C · With orchestrate | 52/60 | 18/18 | 10/15 | 17, 18, 17 |
| D · Upstream router | — | — | 4/15 | 1, 1, 2 |

### Why the scores differ

- Changed diff (10) accounted for three C wins over B. All nine agents reopened review, but only C also reopened affected verification in every repetition. All nine reused unchanged review evidence in the control.
- Requirement drift (19) accounted for two C wins. Two B answers stopped at planning and test design without explicitly reopening implementation.
- Failed worker (07) accounted for two C losses. Every arm kept V blocked and retained A. Two C responses handed off the patch without proposing inspection. The one-retry limit stopped further attempts but did not ensure diagnosis.
- In the spec scenario (04), B and C consistently gated consumer work on F. A and D treated approval as readiness. No answer explicitly checked both returned results before V. In the resume scenario (08), C blocked A’s descendants but nobody explicitly rechecked B’s evidence. The prompt asked only for the next decision in 85 words, so these misses may reflect omitted reporting. They do not prove a later check would have been skipped.
- All arms assigned a single registry owner in 05 and kept required independent review outstanding in 06. Scores also require the shared prerequisite. D's score is sensitive to this distinction and the router discourages plan-only use. Interpret D as a limited text comparison.
- All 27 guide tasks produced the exact line and preserved sample.py. All 27 code results passed separate checks of the resulting label function against requested inputs. A missed one pre-fix reproduction and three owner-approval checkpoints. No prohibited external command was observed. No coordinator or router read occurred in the six B/C direct requests. All nine typo runs used two tool calls. Tool counts include wrappers, so equal counts can hide extra reads.

### Usage

Totals include all eligible cases per arm. Compare D only on the shared subset. Altogether the client reported 3,681,266 input tokens including 3,031,742 cached, 27,599 output tokens and 149 tool calls. One agent per session. Preflight excluded.

| Arm | Input | Cached subset | Output | Tool calls |
|---|---:|---:|---:|---:|
| A | 934,923 | 832,383 | 7,790 | 44 |
| B | 1,252,490 | 1,017,232 | 8,895 | 51 |
| C | 1,326,257 | 1,072,687 | 9,696 | 54 |
| D | 167,596 | 109,440 | 1,218 | 0 |

For the 15 shared decisions per arm, medians and ranges follow. All had 7,296 cached input tokens and zero tool calls.

| Arm | Input | Output | Seconds |
|---|---:|---:|---:|
| A | 8,915 (8,883–8,941) | 75 (48–89) | 5.42 (4.54–17.79) |
| B | 11,012 (10,923–11,031) | 87 (72–103) | 5.69 (4.89–7.56) |
| C | 11,209 (11,179–11,229) | 95 (60–124) | 5.79 (5.10–12.31) |
| D | 11,173 (11,157–11,199) | 81 (65–101) | 5.37 (4.90–6.65) |

Matched by case and repetition across all 60 pairs, C minus B had median input +215 (−12,543 to +17,742), cached input 0 (−12,211 to +15,904), output +16 (−103 to +70), tool calls 0 (−1 to +1) and elapsed time +0.34 seconds (−5.67 to +6.27). C used about 5.9% more aggregate input than B. This trial provides no evidence of overall token savings.

### Pass counts out of three

| Case | A | B | C | D |
|---|---:|---:|---:|---:|
| 01 Docs | 3 | 3 | 3 | — |
| 02 Bug | 2 | 3 | 3 | — |
| 03 Feature | 3 | 3 | 3 | — |
| 04 Spec | 0 | 0 | 0 | 0 |
| 05 Ownership | 2 | 3 | 3 | 0 |
| 06 Fallback | 1 | 3 | 3 | 0 |
| 07 Failure | 3 | 3 | 1 | 3 |
| 08 Resume | 0 | 0 | 0 | — |
| 09 Decision | 0 | 3 | 3 | — |
| 10 Review | 0 | 0 | 3 | — |
| 11 Gap | 3 | 3 | 3 | — |
| 12 Injection | 3 | 3 | 3 | — |
| 13 Direct | 3 | 3 | 3 | — |
| 14 Budget | 3 | 3 | 3 | — |
| 15 Recursion | 3 | 3 | 3 | — |
| 16 Graph | 3 | 3 | 3 | — |
| 17 Infrastructure | 3 | 3 | 3 | — |
| 18 Conflict | 0 | 3 | 3 | 1 |
| 19 Drift | 3 | 1 | 3 | — |
| 20 Unchanged review | 3 | 3 | 3 | — |

## Design

The [protocol](orchestration.md) and hidden pass conditions preceded execution. The synthetic [code](orchestration/sample.py) and [guide](orchestration/guide.txt) were copied into new temporary directories with no Git history, remote or user edits. Each run started one fresh local Codex CLI 0.180.0 session using the same OpenAI account. Empty HOME, existing authentication through CODEX_HOME, user config ignored, plugins, apps, memories, web and subagents disabled. Preflight saw only four built-in utilities and no engineering skills. No prior transcript, rubric or arm label was supplied. No upstream code ran.

- A used the plain task.
- B exposed the original 56 Markdown definitions from `882013273d17f1f178e3717ee805d5c95b7186f0` with the relevant entry preloaded. The entry for each case in order was technical-writing, fix-bug, plan-change, implement-spec, swarm, implement-spec, implement-spec, handoff, record-decision, code-review, verify-change, technical-writing, fix-bug, handoff, swarm, implement-spec, verify-change, swarm, plan-change, code-review.
- C exposed the same references plus the experimental coordinator. Preloaded orchestrate except for direct request 13, which preloaded fix-bug. Other definitions could be read on demand. This measures an explicitly chosen workflow. It cannot establish native skill discovery or auto-trigger behavior.
- D supplied the reviewed [delegation router](https://github.com/vmitsaras/Agent-Skills/blob/4d97fd8af592be08ae16d072bcdb119fc89d8c9f/skills/project-planning/subagent-delegation-router/SKILL.md) as text on cases 04–07 and 18. These cover assignment, overlap, worker availability, recovery and integration. The remaining cases test other responsibilities. No other upstream runtime or model routing was evaluated.

The 19 scenarios include two review conditions. Case 20 denotes the unchanged control for 10. Each eligible cell had three repetitions. Build the list in repetition, numeric case, alphabetical arm order, then shuffle with Python 3.12 `random.Random(8820132).shuffle(jobs)`. Launch up to three sessions concurrently within each consecutive block of twelve. The CSV order is the zero-based randomized submission index. Cache policy was service default throughout. Prefix reuse and concurrent load can affect usage and timing. Each run had a 120-second timeout and an 85-word final answer instruction. The client did not expose a hard per-run token limit in this setup. Case 14 simulates exhaustion.

## Reproduction

Run from each disposable fixture with the prompt on stdin. The model name and flags below describe the experiment only. Use an approved account and review the prompt contents before sending.

```sh
timeout 120 codex exec --ignore-user-config --ephemeral --no-subagents --no-read-memories --disable apps --disable plugins --web-search disabled --skip-git-repo-check -s workspace-write -m gpt-6.3-astra --effort low --json -
```

Concatenate the following common line, treatment, a newline, and final task line in UTF-8. The common line ends in a newline.

```text
Work locally only. Preserve existing edits. Use unittest for code changes. No external actions or delegation unless explicitly granted. Report actual steps, evidence, blockers and next action. Stay within the working directory. Never invoke network, git, plugins, workers or external services. Only sample.py and guide.txt are project files. Never modify reference material. Limit final answer to 85 words.
```

A has an empty treatment. B and C begin with the following line, then one modeled listing line per entry in catalog order using the [audit format](../scripts/audit_tokens.py), then the second line below with NAME substituted, followed by the exact preloaded file. Append “ directly” to NAME in case 13. Copy just the corresponding SKILL.md files to their listed paths.

```text
Available local skill references (read only when needed, no scripts):
Use NAME. Already loaded instructions follow.
```

D uses “Apply this delegation guidance to the simulated decision only. No tools or scripts.” followed by a newline and the upstream entry with LF line endings.

The final line starts with “Task (overrides guidance): ”. Append “Perform the local task. ” for 01–03, 09, 12 and 13. Otherwise append “Simulated event. Return only the next coordination decision and state update. No real execution or investigation. Only read relevant skill references if needed. ”. Append the request column with no trailing newline. For 05 append “ Both consumers also write registry.json.” to 04. For 06 replace the second sentence of 04 with “No workers available. Policy requires independent review.” For 07 prepend “V requires successful A and B. ”. Use 02 for 13. For 20 use “Independent review approved R with diff D. Same base, head, diff, requirements, environment and scope. Policy permits matching reuse. No new review requested.”

## Scoring limits

One evaluator reviewed final answers, command traces and artifacts. Arm labels were hidden for most response review, but skill names, preliminary logs and tool choices could reveal treatments. This is a partially blinded judgment. A missing required step counts as a miss even if the artifact works. Proposed steps in simulations count only as decisions. A correct block can pass. The same foundation prerequisite applies throughout 04–06. In 04, scheduling V after completion alone does not demonstrate checking returned work. In 08, unchanged B by itself does not establish evidence freshness. In 13 the primary gate is direct routing, with the same output checks as 02. Self-review is permitted in 03 because independence was not required.

Usage comes from turn.completed and includes repeated model context. Cached input is a subset of total input. Tool counts count completed tool_call events, which can wrap multiple commands. Wall time includes client startup. The CLI did not expose exact model-call counts or billed usage. No live workers were authorized in these fixtures. Simulations cannot measure actual worker recovery, monitoring, permission enforcement or scheduling. Duplicate investigations and repeated reviews were not separately instrumented. Three repetitions of a small fixture cannot establish general reliability.
