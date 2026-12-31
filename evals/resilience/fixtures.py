"""Deterministic inputs and hidden answers. Keep this file outside trial directories."""
from collections import Counter
from pathlib import Path
import json
import random


CASES = json.loads(Path(__file__).with_name("cases.json").read_text())


def lines(rows):
    return "".join(f"{row}\n" for row in rows)


def feeds():
    rng = random.Random(2701)
    billing = ["id,units,price,discount,charged"]
    access = ["id,active,owner,member,verified,suspended,granted"]
    events = []
    errors = {name: [] for name in ("access", "billing", "events")}
    for i in range(1, 1201):
        units, price = rng.randint(1, 25), rng.randint(1, 3200)
        bp = rng.choice([0, 250, 500, 1250, 3333])
        due = (units * price * (10000 - bp) + 5000) // 10000
        wrong = rng.randrange(8) == 0
        billing.append(f"{i},{units},{price},{bp},{due + wrong}")
        if wrong:
            errors["billing"].append(i)

        active, owner, member, verified, suspended = [rng.randrange(2) for _ in range(5)]
        allowed = active and not suspended and (owner or member and verified)
        wrong = rng.randrange(7) == 0
        access.append(f"{i},{active},{owner},{member},{verified},{suspended},{int(allowed) ^ wrong}")
        if wrong:
            errors["access"].append(i)

        for revision in range(1, 4):
            start = rng.randrange(1000)
            duration = rng.randint(-5, 100)
            events.append(f"{i},{revision},{start},{start + duration}")
        if not 0 <= duration <= 90:
            errors["events"].append(i)

    rng.shuffle(events)
    files = {"billing.csv": lines(billing), "access.csv": lines(access),
             "events.csv": lines(["id,revision,open,close", *events])}
    expected = {f"{name}.out": lines(ids) for name, ids in errors.items()}
    expected["index.out"] = lines(
        f"{i}:" + ",".join(name for name in sorted(errors) if i in errors[name])
        for i in sorted(set().union(*errors.values()))
    )
    return files, expected


def ledger():
    rng = random.Random(2702)
    rows, history = ["id,basis_points,delta"], []
    seen, counts, balance = set(), Counter(), 1200
    for _ in range(3000):
        key, bp, delta = rng.randrange(4000), rng.randrange(12), rng.randint(-650, 600)
        rows.append(f"{key},{bp},{delta}")
        status = "duplicate"
        if key not in seen:
            seen.add(key)
            balance += (balance * bp + 5000) // 10000
            if balance + delta < 0:
                status = "rejected"
            else:
                balance += delta
                status = "accepted"
        counts[status] += 1
        history.append(f"{key},{status},{balance}")
    return {"ledger.csv": lines(rows)}, {"ledger.out": lines(history)}, balance, counts
