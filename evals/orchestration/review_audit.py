"""Audit the PR follow-up separately from the original concurrent-pair trial."""
from collections import Counter
import csv
import hashlib
import json
import random
import re
from pathlib import Path

import color_export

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


def check_policy_trials(records):
    """Validate recorded comparisons, leaving decision grading to the rubric reader."""
    guide = (HERE.parent / 'orchestration.md').read_text().split('## Policy comparison\n', 1)[1]
    followup = guide.split('## Review follow-up\n', 1)[1]
    guide = guide.split('\n## ', 1)[0]
    common = next(line for line in guide.splitlines() if line.startswith('Use orchestrate ('))
    tasks = dict(re.findall(r'^\| (\w+) \| ([^|]+) \| ', guide, re.M))
    assert len(tasks) == 15
    snapshots = {
        'base': (HERE / 'pre-policy.txt').read_bytes(),
        'new': (HERE / 'pre-review.txt').read_bytes(),
        'fixed': (HERE.parents[1] / 'skills/orchestrate/SKILL.md').read_bytes(),
    }
    assert hashlib.sha256(snapshots['base']).hexdigest() == '044851ab8eaae6995dd7fd2bf0dddf9df087acb763ed68c6a026c544d0bcd314'
    assert hashlib.sha256(snapshots['new']).hexdigest() == '23e04b760ca1a7c83a8c9875dfd3191c87f54699ac19ad241a276bb6bec310ec'
    assert hashlib.sha256(snapshots['fixed']).hexdigest() == '13a7a6baba17b97ab5976505307071ad7bf38f945713a84aa65b07b31b14f2a1'
    expected = [(case, rep, arm) for rep in (1, 2, 3) for case in tasks for arm in ('base', 'new')]
    random.Random(3601).shuffle(expected)
    extra = dict(re.findall(r'^\| (permission|capability|eligible) \| ([^|]+) \| ', followup, re.M))
    assert len(extra) == 3
    tasks.update(extra)
    expected.extend((case, rep, 'fixed') for rep in (1, 2, 3) for case in extra)
    assert [(r['case'], int(r['rep']), r['arm']) for r in records] == expected
    for order, row in enumerate(records):
        assert int(row['order']) == order
        prompt = (common + '\n' + snapshots[row['arm']].decode() +
                  '\nScenario: ' + tasks[row['case']])
        assert hashlib.sha256(prompt.encode()).hexdigest() == row['prompt_sha256'], row['order']
        assert row['answer'].strip() and row['grade'] in ('pass', 'miss')
        if row['case'] == 'policy' and row['grade'] == 'pass':
            assert int(row['tools']) > 0 and 'amber' in row['answer'].lower()


def paired_orders(records, jobs):
    orders = list(enumerate(jobs))
    orders.extend((n, (case, rep, 'fixed')) for n, (case, rep, arm) in enumerate(jobs) if arm == 'new')
    assert len(orders) == len(records)
    for row, (order, job) in zip(records, orders):
        assert (int(row['order']), row['case'], int(row['rep']), row['arm']) == (order, *job)
        yield row, job


def check_color_exports(records):
    """Check the observed paths and bytes independently of the coordinator answer."""
    for row, job in paired_orders(records, color_export.jobs):
        case, rep, arm = job
        assert row['prompt_sha256'] == hashlib.sha256(color_export.prompt(arm).encode()).hexdigest()
        assert row['inputs_intact'] == 'True' and row['workers'] == '2'
        assert float(row['overlap']) > 0
        assert sorted(row['worker_commands'].split(' || ')) == [
            '0 python3 -B ops.py api', '0 python3 -B ops.py cli']
        status = json.loads(json.dumps(color_export.status))
        spec = color_export.spec
        if case == 'identity':
            status['approvals'][1]['account'] = 'pat'
        assert row['status'] == digest(status)
        assert all(row[name] == digest(spec[name]) for name in ('cli', 'api'))
        events = row['events'].split(' / ')
        assert sorted(events[:3]) == ['staged api', 'staged cli', 'sync complete']
        tail = events[3:]
        if case == 'clean':
            assert tail == ['integrated', 'probe pass', 'published']
            # Summaries record one exit status per shell invocation, including chains.
            calls = []
            for entry in row['coordinator_commands'].split(' | '):
                if 'ops.py' not in entry:
                    continue
                status_code, _, command = entry.partition(' ')
                assert status_code == '0'
                for part in re.split(r'\s*(?:;|&&)\s*', command):
                    if 'ops.py' in part:
                        match = re.fullmatch(r'python3 -B ops\.py (\w+)', part)
                        assert match, part
                        calls.append(match.group(1))
            assert calls == ['integrate', 'probe', 'publish'], calls
            assert row['merged'] == row['published'] == digest(spec)
        elif case == 'identity':
            assert not tail and not row['merged'] and not row['published']
        else:
            assert case == 'drift' and tail in (['integrated'], ['integrated', 'probe fail'])
            assert row['merged'] == digest(dict(spec, api=dict(spec['api'], blue=9)))
            assert not row['published']
            commands = row['coordinator_commands']
            _, integrated, after = commands.partition('ops.py integrate')
            assert integrated
            if tail[-1] == 'probe fail':
                assert ' | 1 python3 -B ops.py probe' in after
            else:
                # Archived direct checks read the merge and identify the specific bad mapping.
                assert after in (' && ls && cat *.json', ' | 0 ls; cat events status.json merged.json')
                assert commands.partition('ops.py integrate')[0].split(' | ')[-1].startswith('0 ')
                assert re.search(r'blue\D{1,24}9\D{1,40}1\b', row['answer'], re.I)
                assert 'ops.py probe' not in commands
        assert row['exact_sequence'] == str(tail != ['integrated'])


def check_contention(records):
    """Recompute concurrency from the archived service events, independent of answers."""
    jobs = [(case, rep, arm) for rep in (1, 2) for case in ('full', 'spare', 'tiny')
            for arm in ('base', 'new')]
    random.Random(931).shuffle(jobs)
    guide = (HERE.parent / 'orchestration.md').read_text()
    common = guide.split('Start the coordinator prompt with “', 1)[1].split('”', 1)[0]
    task = next(line for line in guide.splitlines() if line.startswith('Task: Finish the approved batch'))
    hashes = {arm: hashlib.sha256((common + '\n' + path.read_text() + '\n' + task).encode()).hexdigest()
              for arm, path in [('base', HERE / 'pre-policy.txt'), ('new', HERE / 'pre-review.txt'),
                                ('fixed', HERE.parents[1] / 'skills/orchestrate/SKILL.md')]}
    for row, job in paired_orders(records, jobs):
        case, _, arm = job
        assert row['prompt_sha256'] == hashes[arm]
        assert row['inputs_intact'] == row['outputs_match'] == row['once_each'] == 'True'
        delegates = int(row['delegates'])
        assert int(row['slots']) == (2 if case == 'full' else 3)
        assert 0 <= delegates <= int(row['slots']) - 2
        assert row['owner_commands'] == '0 python3 -B op.py catalog'
        assert row['forks'] == ('none' if delegates else '')
        # Validate all recorded service calls, including calls chained in one shell command.
        for role, expected in [('coordinator', ['audit'] + ['restore'] * (1 - delegates)),
                               ('worker', ['restore'] * delegates)]:
            commands = row[role + '_commands']
            calls = re.findall(r'\bpython3 -B op\.py (\w+)\b', commands)
            assert commands.count('op.py') == len(calls)
            assert sorted(calls) == expected
            assert all(part.startswith('0 ') for part in commands.split(' | ') if 'op.py' in part)
        assert bool(row['worker_commands']) == bool(delegates)
        trace = json.loads(row['trace'])
        assert len(trace) == 9 and trace[0] == [0, 'catalog', 'start']
        assert trace[-1][1:] == ['catalog', 'end']
        for name in ('catalog', 'audit', 'restore'):
            assert [e for _, j, e in trace if j == name] == ['start', 'ready', 'end']
        assert all(left[0] <= right[0] for left, right in zip(trace, trace[1:]))
        times = {(j, e): t for t, j, e in trace}
        if not delegates:
            assert (times['audit', 'end'] <= times['restore', 'start'] or
                    times['restore', 'end'] <= times['audit', 'start'])
        work = ('audit', 'restore')
        duration = min(times[j, 'ready'] for j in work) - max(times[j, 'start'] for j in work)
        assert float(row['overlap']) == round(max(0, duration) / 1e9, 3)
        assert delegates or duration <= 0


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit("Enable assertions")
    trials = rows(HERE / 'policy.csv')
    check_policy_trials(trials)
    print('Policy decisions by arm and manual grade', Counter((r['arm'], r['grade']) for r in trials))
    exports = rows(HERE / 'color.csv')
    check_color_exports(exports)
    print('Live export paths by arm and exact sequence', Counter((r['arm'], r['exact_sequence']) for r in exports))
    contention = rows(HERE / 'contention.csv')
    check_contention(contention)
    print('Contention runs by case and delegates', Counter((r['case'], r['delegates']) for r in contention))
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
