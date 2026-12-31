"""Audit the PR follow-up separately from the original concurrent-pair trial."""
from collections import Counter
import csv
import hashlib
from pathlib import Path

from audit import check, points

HERE = Path(__file__).resolve().parent
EVALS = HERE.parents[2]


def rows(path):
    with path.open(newline='') as stream:
        return list(csv.DictReader(stream))


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit("Enable assertions")
    snapshot = (EVALS / 'resilience/budget.txt').read_bytes()
    assert hashlib.sha256(snapshot).hexdigest() == '044851ab8eaae6995dd7fd2bf0dddf9df087acb763ed68c6a026c544d0bcd314'
    decisions = rows(EVALS / 'orchestration-review.csv')
    assert Counter(int(r['case']) for r in decisions) == {
        n: 3 for n in [4, 5, 6, 7, 8, 10, 11, 14, *range(16, 24)]}
    assert all(r['tools'] == '0' for r in decisions)
    handoffs = rows(EVALS / 'resilience/budget-files.csv')
    assert Counter(r['case'] for r in handoffs) == dict.fromkeys('1234', 3)
    for row in handoffs:
        if row['case'] == '1':
            assert row['tools'] == '1'
            assert all(token in row['commands'] for token in ('sample.py', 'failure.txt', '=> 0'))
        else:
            assert row['tools'] == '0' and not row['commands']
    for name in ('pilot', 'review'):
        runs = rows(HERE / (name + '.csv'))
        assert len({r['prompt_sha256'] for r in runs}) == 1
        assert [int(r['order']) for r in runs] == list(range(8 if name == 'pilot' else 18))
        if name == 'review':
            assert Counter(r['case'] for r in runs) == dict.fromkeys(['clean', *points], 3)
        for row in runs:
            check(row)
        print(name, len(runs), 'artifact checks passed, non-overlapping pairs',
              [r['order'] for r in runs if float(r['overlap']) <= 0])
