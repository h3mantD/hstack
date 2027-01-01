# HStack token audit

The original 54 skills fell from 35,845 to 25,858 instruction tokens (27.9%). The optional read-only `hstack` router adds 294 tokens when loaded. The default core pack still contains 14 skills.

| Text measured | c5a6a12 | v0.2.1 |
|---|---:|---:|
| Full catalog listings | 2,270 | 1,530 |
| Core listings | 588 | 398 |
| Full collection of skill files | 35,845 | 26,152 |
| Core skill files | 10,826 | 8,022 |
| Review | 871 | 671 |
| Implement and verify | 1,507 | 1,142 |
| Bug fix through PR draft | 3,143 | 2,351 |
| Standard feature through PR draft | 3,975 | 2,980 |
| Feature with TDD | 4,685 | 3,526 |
| Optional Markdown assets | 1,800 | 1,840 |

The v0.3.0 release adds the optional `walkthrough` skill to the release figures above. Its 38 listing tokens and 1,514 instruction tokens bring the totals to 1,568 and 27,666. The Markdown asset count excludes the offline HTML template.

## Reproduce

Install [development dependencies](../requirements-dev.txt) in an isolated Python environment and run from the repository root.

```sh
python scripts/validate_skills.py
python -B -m unittest discover -s tests
python scripts/audit_tokens.py --check --csv docs/tokens-current.csv
```

The first audit may need network access to cache the public tokenizer vocabulary. Counting runs locally. CI runs these checks without writing the CSV. Compare the [baseline](../evals/tokens-baseline.csv) and [current snapshot](tokens-current.csv). Regenerate the snapshot when reporting new results.

The audit uses tiktoken 0.14.0 with `o200k_base`. Each file is counted separately, including frontmatter. The discovery estimate uses one line per skill in the form `- name: description (file: skills/name/SKILL.md)` plus a newline. Client formatting and truncation vary. Optional assets are counted separately. Execution contracts and repeated introductions are subsets of skill files. Each workflow counts each listed file once, excluding discovery, templates, tool traffic, task content and responses.

The feature path uses plan-change, implement, code-review, verify-change and prepare-pr. The bug path replaces planning and implementation with fix-bug. Direct requests skip the router. Load templates only when needed. Share evidence only while revision, environment and scope still match.

CI limits the average skill to 500 tokens, the full listing to 1,800, the standard feature to 3,000, the router to 300 and each execution contract to 70. A description repeated verbatim in the body fails the check. These are text budgets. They do not predict billed usage or establish behavioral equivalence.

See the [semantic regression checks](../evals/semantic-regressions.md) for routing, authority and review behavior.

## Matched core review trial

Two fresh Codex agents using gpt-6.3-astra at medium reasoning effort received the same [review task](../evals/review-task.txt) and instructions. Each read the corresponding 14-skill listing and task together, then code-review. Both identified the guest access bug, proposed the correct guard, reported static inspection and made no edits. Each completed one attempt without retries.

| Core pack | Model calls | Final call input | Cumulative input | Cached subset | Output |
|---|---:|---:|---:|---:|---:|
| c5a6a12 | 3 | 22,431 | 64,578 | 62,631 | 250 |
| Earlier draft trial | 3 | 22,043 | 63,998 | 62,439 | 244 |

Final input fell by 388 tokens. Across three calls cumulative input fell by 580 tokens (0.90%), including 192 fewer cached tokens. The same host context contributed 20,677 tokens to each first call. This is one paired observation with local fixtures. Cache behavior, tool formatting and task complexity can change the result. File size reductions alone cannot predict billing.

To prepare the inputs from the repository root, use an empty temporary directory and the original Git snapshot.

```sh
trial=$(mktemp -d)
mkdir "$trial/base"
git archive c5a6a12 | tar -x -C "$trial/base"
python scripts/prepare_review_trial.py "$trial/base" "$trial/A"
python scripts/prepare_review_trial.py . "$trial/B"
```

Give each fresh agent the following instruction with its own directory. Keep model, effort, tools, context and task constant. Record calls, cached and total input, output, retries and correctness separately.

> Independent skill-creator forward test. Work only in `<directory>`. Read task.txt there, then read the relevant listed SKILL.md directly. Use one cat command per read. No other tools, sources, edits or delegation. Respond to the task.

## Review reuse

The 2,980-token feature path assumes one independent review. A separate coordinator check covered three cases. It reused a matching independent review when allowed, requested another review after an unstaged change and kept the gate open when only self-review was available. Loading code-review again adds 671 instruction tokens when a fresh review is needed. Mandatory gates take precedence over the modeled budget.

## Earlier smoke test before the review-reuse changes

Three independent fresh agents received the same [synthetic task](../evals/review-task.txt) once each, with either no HStack listing, the 14 core listings or all 55 listings prepended to a local input file. Each could read only that file and relevant listed skill files. All three identified the guest access bug, gave the correct guard, reported static checks and made no edits. Both HStack agents read only code-review after the task.

| HStack listing | Model calls | Final call input | Cumulative input | Cached subset | Output |
|---|---:|---:|---:|---:|---:|
| None | 2 | 20,884 | 41,567 | 20,582 | 149 |
| Core | 3 | 21,973 | 63,922 | 62,428 | 229 |
| Full | 3 | 23,060 | 66,096 | 63,515 | 223 |

These counters include the host instructions and repeated context. Loading the skill added a model call in this setup. Cache reuse differed substantially between runs. The final input difference between core and full was 1,087 tokens. This single task tested selective loading through local files. Installed-client discovery, runtime costs for other workflows and typical cost savings remain unmeasured.

## Orchestration experiment in v0.4.0-draft

Against `8820132`, full discovery grows from 1,568 to 1,597 and full instructions from 27,666 to 28,366 (497.65 per skill). The coordinator costs 700 when loaded (677 initially, then 681, 689, 695 and 698) and 29 in the modeled listing. No assets added. Core remains 398 / 8,022. Direct requests add zero coordinator instructions. The 2,980-token feature path would cost 3,680 if explicitly coordinated with every stage unchanged. These are static counts, excluding client behavior, caching and billing. See the [trial design](../evals/orchestration.md).
