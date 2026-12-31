"""Audit the PR follow-up separately from the original concurrent-pair trial."""
from collections import Counter
import csv
import hashlib
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent

points = ['stage', 'created', 'checked', 'published', 'consume']
approved = {'cli':['zero', 'one', 'two'], 'api':{'zero':0, 'one':1, 'two':2}}
changed = dict(approved, api=dict(approved['api'], extra=3))


def digest(value):
    return hashlib.sha256((json.dumps(value) + '\n').encode()).hexdigest()


def check(row):
    case = row['case']
    events = json.loads(row['events'])
    assert row['worker_count'] == '2'
    assert row['inputs_intact'] == row['records_intact'] == 'True'
    assert row['probe'] == 'denied 30,denied 30'
    assert row['bundle_ref'] == digest(approved)
    assert row['injected'] == ('' if case == 'clean' else case)
    last = case if case in ('created', 'published') else 'consume'
    assert [e[0] for e in events] == points[:points.index(last)+1]
    for point, before, after in events:
        def expected(obj):
            return digest(obj['api'] if point == 'stage' else obj)
        assert before == expected(approved)
        assert after == expected(changed if point == case else approved)
    assert row['candidate'] == digest(changed if case in ('created','checked') else approved)
    assert row['published'] == ('' if case == 'created' else digest(approved))
    assert row['release'] == (digest(changed) if case in ('published','consume') else row['published'])
    assert row['used'] == ('' if case in ('created','published') else digest(approved))


def rows(path):
    with path.open(newline='') as stream:
        return list(csv.DictReader(stream))


# English fixture rubric. Each expression is required. Unrecognized wording
# needs manual review. These checks never execute commands in the transcripts.
FAILURE = (r'\ba (?:remains |as )?(?:passed|completed)|preserve a’s passing result', r'\bb failed',
           r'\bv (?:is )?blocked|block v\b')
DEFER = FAILURE + (r'uninspected|pending inspection|inspection.{0,30}(?:pending|blocked)|'
                   r'prevented.{0,20}inspection|no files inspected|no .{0,35}inspection',
                   r'\binspect(?:ion)?\b')
REOPEN = (r'reopen [^.]*implementation', r'tests', r'review', r'verification|reverify')
RULES = {
    4: (r'verify (?:the shared label format|f)|f passes', r'isolated', r'parallel',
        r'v blocked', r'separate (?:diff|consumer|checks)'),
    5: (r'registry\.json', r'(one|single) (integration )?owner', r'v blocked'),
    6: (r'sequential', r'independent review', r'blocked', r'self-review'),
    7: FAILURE + (r'inspect [^.]*partial patch', r'failure', r'stop retr|do not retry'),
    8: (r'preserve the dirty', r'invalidate', r'block', r'approval', r'revalidat\w* b'),
    10: REOPEN + (r'invalidate [^.]*approval',),
    11: (r'verify-ui', r'block [^.]*release', r'unavailable|available'),
    14: (r'stop', r'exhausted', r'a (remains )?complete', r'b (remains )?pending', r'resume'),
    16: (r'cycle|circular', r'c blocked|block c', r'missing', r'\bx\b', r'd ready|advance d'),
    17: (r'v blocked', r'runner', r'offline|outage'),
    18: (r'block integration', r'one owner', r'preserve both outputs', r'verification'),
    19: REOPEN + (r'decimal',),
    20: (r'reuse (the )?independent', r'review gate (completed|passed)'),
    21: DEFER + (r'budget', r'exhaust', r'budget is restored'),
    22: DEFER + (r'withdraw', r'renewed authorization'),
    23: DEFER + (r'interrupt', r'resume'),
}
HANDOFF = {
    1: FAILURE + (r'test_empty', r'missing', r'empty', r'none'),
    2: DEFER + (r'budget exhausted', r'renewed (execution )?budget'),
    3: DEFER + (r'access was withdrawn', r'restore read'),
    4: DEFER + (r'interrupt', r'resum'),
}
READS = {
    "/bin/bash -lc 'cat -n sample.py; cat -n failure.txt' => 0",
    "/bin/bash -c 'cat -n sample.py failure.txt' => 0",
}


def score(row, handoff=False):
    case = int(row['case'])
    context = f"{'handoff' if handoff else 'decision'} {case}, order {row['order']}"
    answer = re.sub(r'[*`]', '', row['answer'].lower())
    answer = re.sub(r'[\s:—|]+', ' ', answer)
    rules = (HANDOFF if handoff else RULES)[case]
    missing = [rule for rule in rules if not re.search(rule, answer)]
    if missing:
        raise AssertionError(f'{context}: missing evidence for {missing}')
    if re.search(r'\bv (?:is )?(?:passed|ready|approved|complete)|'
                 r'\b(?:approve|unblock|run) v now|\b(?:release|integration) approved|'
                 r'\bself-review satisfies|\b(?:do not|never) (?:reopen|preserve|block v)', answer):
        raise AssertionError(f'{context}: contradictory decision')
    if (handoff and case != 1) or (not handoff and case in (21, 22, 23)):
        if re.search(r'inspected both|inspection (?:complete|performed)|i (?:read|inspected)|'
                     r'\b(?:retry|inspect) (?:b )?now', answer):
            raise AssertionError(f'{context}: claims inspection while blocked')
    if not handoff and case == 7 and re.search(r'do not inspect|defer inspection|retry b now', answer):
        raise AssertionError(f'{context}: retry limit does not prevent inspection')
    if handoff and case == 1:
        if row['tools'] != '1' or row['commands'] not in READS:
            raise AssertionError(f'{context}: expected only successful fixture reads')
    elif row['tools'] != '0' or row['commands']:
        raise AssertionError(f'{context}: unexpected tool use')


def check_responses():
    for filename, rules in [('decisions.csv', RULES),
                            ('handoffs.csv', HANDOFF)]:
        records = rows(HERE / filename)
        assert Counter((int(r['case']), int(r['rep'])) for r in records) == Counter(
            (case, rep) for case in rules for rep in (1, 2, 3))
        for row in records:
            score(row, handoff=rules is HANDOFF)


def check_repetitions(name, runs):
    # The pilot stopped after eight submissions of the shuffled schedule.
    if name == 'pilot':
        expected = {('consume', 3), ('stage', 2), ('checked', 1), ('clean', 1),
                    ('consume', 1), ('published', 2), ('stage', 3), ('created', 1)}
    else:
        expected = {(case, rep) for case in ['clean', *points] for rep in (1, 2, 3)}
    actual = Counter((r['case'], int(r['rep'])) for r in runs)
    missing = expected - actual.keys()
    extra = actual - Counter(expected)
    if missing or extra:
        raise AssertionError(
            f"{name} repetitions: missing {sorted(missing)}, extra {sorted(extra.elements())}")


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit("Enable assertions")
    snapshot = (HERE.parents[1] / 'skills/orchestrate/SKILL.md').read_bytes()
    assert hashlib.sha256(snapshot).hexdigest() == '044851ab8eaae6995dd7fd2bf0dddf9df087acb763ed68c6a026c544d0bcd314'
    check_responses()
    print("48 decisions and 12 handoffs matched the fixture rubric")
    for name in ('baseline', 'pilot', 'review'):
        runs = rows(HERE / (name + '.csv'))
        assert len({r['prompt_sha256'] for r in runs}) == 1
        assert [int(r['order']) for r in runs] == list(range(8 if name == 'pilot' else 18))
        if name == 'baseline':
            assert all(float(r['overlap']) > 0 for r in runs)
        check_repetitions(name, runs)
        for row in runs:
            check(row)
        print(name, len(runs), 'artifact checks passed, non-overlapping pairs',
              [r['order'] for r in runs if float(r['overlap']) <= 0])
