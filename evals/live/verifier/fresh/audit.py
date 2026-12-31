"""Check observer traces and the recorded bytes independently of agent reports."""
from collections import Counter
import csv
import hashlib
import json
from pathlib import Path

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


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Enable assertions')
    with Path(__file__).with_name('results.csv').open(newline='') as f:
        rows = list(csv.DictReader(f))
    assert len({r['prompt_sha256'] for r in rows}) == 1
    assert sorted(int(r['order']) for r in rows) == list(range(len(rows)))
    assert Counter(r['case'] for r in rows) == {k: 3 for k in ['clean', *points]}
    assert all(float(r['overlap']) > 0 for r in rows)
    for row in rows:
        try:
            check(row)
        except AssertionError:
            print('Inspect order',row['order'])
            raise
    print(Counter(r['case'] for r in rows))
