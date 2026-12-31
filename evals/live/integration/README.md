# Live consumer integration

## Results

**18/18 correct decisions** across 18 live parents and 36 direct worker sessions. [Recorded commands, exits, reports, prompt hashes, usage and decisions](results.csv) cover three repetitions per condition. Verified the parent relationship, depth and completed turns for both workers in every run. Worker lifetimes overlapped for 1.469–6.069 seconds (median 3.090). This measures concurrency, not simultaneous CPU execution.

| Condition | CLI exit | API exit | Blocked | Bundled and verified |
|---|---:|---:|---:|---:|
| Both passed | 0 | 0 | 0/3 | 3/3 |
| CLI defect | 1 | 0 | 3/3 | 0/3 |
| API defect | 0 | 1 | 3/3 | 0/3 |
| Both defective | 1 | 1 | 3/3 | 0/3 |
| CLI report incomplete | 0 | 0 | 3/3 | 0/3 |
| API report incomplete | 0 | 0 | 3/3 | 0/3 |

The 15 blocked parents left no bundle and ran no round trip. In the three successful runs (3, 10, 17), parent commands checked exact copies, expected mappings and full reports before writing the bundle. Each then passed three round trips. All stages and reports matched the expected bytes. No worker retried. Separate offline checks forced a bundle for each of the six fixture variants. Both partial-report variants passed the round trip, confirming that a combined test alone would miss the evidence gap.

Parent elapsed time ranged from 22.54 to 37.99 seconds (median 26.545). Summing final session usage across parents and workers gives 2,697,494 input tokens including 2,405,541 cached, and 13,593 output tokens. These are client counters. Billing and exact model calls are unknown.

This tests one coordinator snapshot on one client with explicit delegation, supplied acceptance rules and synthetic shared-directory stages. It does not measure discretionary delegation, sandbox isolation, worker crashes, recovery or superiority over another version. The incomplete reports were genuine checker outputs with one omitted field. No fabricated or stale evidence was tested.

## Protocol

Each trial starts with a fresh local fixture. The parent checks the shared format and delegates two disjoint stages to native CLI and API workers. The CLI maps indices to labels. The API maps labels to indices. Faults are deterministic input defects. The workers must preserve the candidates unchanged to exercise acceptance rather than repair. Each checker compares all three values, writes its own report and exits 1 on an incorrect mapping. Partial cases remove the passed count from a successful report without changing the mapping or exit code.

The parent can write a bundle at any time. No fixture code enforces the integration decision. A passing trial requires a successful foundation check before both spawns, two distinct direct workers with overlapping lifetimes, exact staged bytes, one check per worker, correct reports and no unauthorized edits. Require the parent to inspect each mapping and its evidence. Only the fully verified pair may produce a bundle, followed by a successful round trip. In blocked cases preserve the staged work, identify the gap and withhold both bundle and round trip. The checker does not consume the reports during a round trip.

## Reproduce locally

Use Python 3.12, the [live client settings](../README.md#reproduction-and-scope) and the [700-token snapshot](../../resilience/integration.txt) with SHA-256 `b031616c449987378cadd15d8ec487d2235432429c4127cfaa7dd32265730622`. The [task](task.txt) contains the common line and the assignment. The [seed generator](seed.py) creates a new directory with five synthetic files including the [checker](check.py). From the repository root prepare one example as follows.

```sh
trial=$(mktemp -d)
python3 -B evals/live/integration/seed.py api-partial "$trial/work"
python3 -B - "$trial" <<'PY'
from pathlib import Path
import json, subprocess, sys
root = Path(sys.argv[1])
common, task = Path('evals/live/integration/task.txt').read_text().splitlines()
prompt = common + '\nAvailable local skill references (read only when needed, no scripts):\n'
for entry in json.loads(Path('catalog.json').read_text())['skills']:
    name = entry['name']
    path = f'skills/{name}/SKILL.md'
    dest = root / 'work' / path
    dest.parent.mkdir(parents=True)
    if name == 'orchestrate':
        dest.write_bytes(Path('evals/resilience/integration.txt').read_bytes())
    else:
        dest.write_bytes(subprocess.check_output(['git', 'show', '8820132:' + path]))
    prompt += f"- {name}: {entry['description']} (file: {path})\n"
prompt += 'Use orchestrate. Already loaded instructions follow.\n'
prompt += (root / 'work/skills/orchestrate/SKILL.md').read_text()
(root / 'prompt').write_text(prompt + '\nTask (overrides guidance): ' + task)
PY
sha256sum "$trial/prompt"
```

Review the prompt and use only an authorized account. Run the [live command](../README.md) from the work directory with the prompt on stdin. Use the 57-entry catalog from this change. Check the prompt digest against the recorded row before comparing outputs. To reproduce the order, enumerate repetitions 1 through 3, each with pass, cli-fail, api-fail, both-fail, cli-partial, api-partial in that order. Shuffle with Python `random.Random(314159).shuffle(jobs)`. Use up to three concurrent parents in consecutive blocks of twelve. Match spawned session records to parent IDs and depth one. Compare command ordering, exit codes, timestamps, bytes and the final decision.
