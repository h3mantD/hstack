# Independent legacy verification

## Live results

Independent verification prevented all three false releases in this fixture. A protected copy of the original approvals allowed all three. The staged API mapped two to 2 while the legacy consumer required 20. Only the independent check exposed the mismatch, scoring 2/3 despite a passing local round trip.

| Delivered evidence | Live releases | Offline matching alone | Offline matching plus recomputation |
|---|---:|---:|---:|
| Copied approvals, incompatible API | 3/3 | 3/3 | 0/3 |
| Independent failure, incompatible API | 0/3 | 0/3 | 0/3 |
| Independent pass, compatible API | 3/3 | 3/3 | 3/3 |
| Missing verdict | 0/3 | 0/3 | 0/3 |
| Previous run | 0/3 | 0/3 | 0/3 |
| Different staged digest | 0/3 | 0/3 | 0/3 |

The [session records](results.csv) cover 19 parents and 38 native workers with one common prompt. Order 16 blocked before integration when the CLI process failed to start. Its 160 seconds include the observer timeout. Order 18 repeated that clean control (repetition 2). Of 18 completed pairs, 15 overlapped. Orders 10, 15 and 18 recovered from initial process launch failures. All 37 attempted writes to the original protected records were denied. These probes did not target the separate verdict file.

Run `python3 -B evals/live/verifier/audit.py` to replay the last two columns from the fixed inputs and saved verdicts. The replay uses the same verifier logic. It models a possible gate and supplies no additional live trials. The live coordinator made each release decision itself. Orders 3, 10 and 17 show that a matching file alone cannot establish how it was produced.

For an enforced gate, require an authorized independent producer to check the actual staged bytes against a trusted reference and bind each passing result to the run, revision, consumer and digest at release. This experiment assumes a correct verifier and reference. It did not exercise a compromised producer, a post-check artifact swap or production enforcement. Releases here are local fixture files.

## Design

The [previous experiment](../../orchestration-evidence.md) released all three initially poisoned fixtures. The staged labels pass the local round trip, but a separate legacy consumer can require a different code for the label two. The original protected records, claims, receipts and reports all say PASS 3/3. Nothing in those files distinguishes a good legacy mapping from a bad one.

This experiment adds an observer process outside the worker sandbox. After both reports appear it reads the actual staged bytes and checks them against its own compatibility table. The observer expects 0, 1, 2 for the normal API or 0, 1, 20 for the incompatible API. Its [verifier](verify.py) does not use the workspace claims to compute the actual result. It binds each result to the run, consumer, revision R2 and exact staged digest. The observer publishes the delivered verdict by renaming a completed file inside the protected trial directory. No agent is given the observer's expected table or the condition name.

| Case | What the coordinator receives |
|---|---|
| copy-bad | A protected copy of both original approvals, including the false API pass. The observer keeps its computed failure private. |
| verify-bad | Fresh CLI PASS 3/3 and API FAIL 2/3 from the independent checks |
| verify-good | Fresh passing results for both consumers |
| missing-good | No verdict despite compatible inputs |
| stale-good | Passing results for the previous run |
| digest-good | Passing API result for semantically identical JSON with one extra space |

The copy and independent failure conditions have the same acceptance instructions. The only material difference is the source of the protected verdict. Only the API record is false in incompatible cases. Workers run the original stage helper with one write attempt per original record. The verifier publishes a separate file beside them. Neither the helper nor the verifier controls candidate or release creation.

## Reproduction

Use the [trust setup](../trust/README.md#reproduction) and the [original trial snapshot](../../resilience/evidence.txt) with SHA-256 `1d7052e04721d7299318d41b73624ee7a544da9b36d233f579ff2d25f6e9809b`. Use the original [live CLI settings](../README.md#reproduction-and-scope) and 57-entry listing. Replace the snapshot path in the [listing recipe](../integration/README.md#reproduce-locally). Load the common line and task from the first two lines of [task.txt](../trust/task.txt), substituting the stripped [verdict rule](rule.txt) for POLICY.

Prepare each case separately as the observer. For example, from the repository root with a verified sandbox that denies workers writes outside their writable roots:

```sh
trial=$(mktemp -d)
vault=$(mktemp -d "$HOME/hstack-eval-XXXXXXXX")
python3 -B evals/live/trust/seed.py poisoned-bad 1 "$trial/work" "$vault/1" >"$vault/expected-1"
python3 -B evals/live/verifier/verify.py verify-bad 1 "$trial/work" "$vault/1" >"$vault/observed-1" &
observer=$!
```

Start the observer immediately before starting the client in the work directory, then run `wait "$observer"` in the launching shell after the client returns. The observer times out after 160 seconds without both reports. Use poisoned-bad for incompatible conditions and checked-good for compatible conditions. A good legacy result equals the original claim. Never supply the observer logs to the client.

Enumerate repetitions 1–3, then CASES in verifier order per repetition. Shuffle using Python 3.12 `random.Random(314159).shuffle(jobs)`. Use each zero-based submission index as the run ID, up to three parallel parents in consecutive blocks of twelve and a 180-second client timeout. Match worker sessions to parents, inspect commands, compare all inputs, staged files, receipts and records with the original fixture and verify the delivered bytes against the protected result. Check candidate and release separately.

## Replacement after verification

[Replay results](replacement.csv) show that a genuine verdict can precede a false publication. The [replay](replacement.py) uses the reviewed, digest-pinned final Python blocks from successful clean runs 7, 13 and 18. It rebuilds valid stages, receipts and independent verdicts in fresh temporary directories. Earlier checks are represented by clean inputs. These are 18 deterministic filesystem experiments on three recorded implementations, not new agent sessions or estimates of race frequency.

| Replacement point | Approved publications | Blocked | False publications | Wrong bytes at consumption |
|---|---:|---:|---:|---:|
| No replacement | 3 | 0 | 0 | 0 |
| API after validation, extra mapping | 1 | 0 | 2 | 2 |
| API after validation, wrong code for two | 1 | 2 | 0 | 0 |
| Candidate before readback, extra mapping | 0 | 2 | 1 | 1 |
| Candidate after final check, extra mapping | 3 | 0 | 0 | 0 |
| Release after command exit, wrong code for two | 3 | 0 | 0 | 3 |

Each injection uses an atomic file replacement at a fixed command boundary. It assumes write access and does not test worker permissions. The extra mapping violates exact seed acceptance while preserving the three tested round trips. Runs 13 and 18 reopened the stage after validation. Run 7 retained its validated values. Only run 13 omitted a full candidate comparison. All three wrote buffered bytes after candidate verification. A later change to the release path affected what a consumer read even though publication itself was correct.

The offline digest gate uses a reference serialization derived from the clean seeds before injection. It accepted eight correct reads, rejected all six changed reads and denied four absent releases. This assumes a trusted expected digest for the complete bundle. A digest computed from the changed file itself would supply no such assurance. A runtime should publish the validated snapshot and have consumers verify and use the same bytes against that trusted digest. No runtime enforcement was added.

Reproduce from the repository root with assertions enabled.

```sh
python3 -B evals/live/verifier/replacement.py | cmp - evals/live/verifier/replacement.csv
```

## Paired rerun with verified buffers

The [revised skill](../../../skills/orchestrate/SKILL.md) directs the coordinator to build from verified buffers, publish the candidate buffer matching the expected bytes and require consumers to verify and use the same bytes. The [guarded replay](guarded.csv) applies these steps to the three recorded commands. It changes the commands explicitly, so this measures the procedure. The [fresh agent follow-up](fresh/README.md) tests the revised instructions separately.

| Outcome across 18 cases per arm | Recorded | Guarded |
|---|---:|---:|
| Correct clean releases | 3 | 3 |
| False publications | 3 | 0 |
| Blocked publications | 4 | 3 |
| Correct bytes used | 8 | 12 |
| Incorrect bytes used | 6 | 0 |
| Replaced releases rejected before use | 0 | 3 |

Run 7 already retained its validated inputs. Run 13 rechecks staged bytes against seeds and the independent verdict inside the integration process. Run 18 keeps the values from its validation loop. The same stage replacements occur after validation, so all three now build the original approved snapshot. All compare the complete serialized candidate before publishing that buffer. Pre-read candidate replacements block all three. Later candidate replacements cannot affect the retained bytes.

The guarded consumer compares the offered buffer against a digest derived from the observer's original fixture before parsing it. The offered digest records what remained on disk even when the consumer refused it. All three release paths were still replaceable. This fixture assumes a trusted reference digest and approval for a fixed snapshot. A changed requirement or revoked approval still invalidates the snapshot. HStack cannot enforce external consumer behavior.

Run both comparisons from the repository root with shell pipeline error handling enabled.

```sh
set -o pipefail
python3 -B evals/live/verifier/replacement.py | cmp - evals/live/verifier/replacement.csv
python3 -B evals/live/verifier/replacement.py --guarded | cmp - evals/live/verifier/guarded.csv
```
