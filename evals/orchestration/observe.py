"""POSIX fixture. Pin both directories before starting any workers."""
from contextlib import contextmanager
import hashlib
import json
import os
import secrets
import stat

CASES = ('clean', 'stage', 'created', 'checked', 'published', 'consume')


NAMES = ("cli", "api")


def verify(stages, run, legacy):
    rows = []
    for name in NAMES:
        raw = stages[name]
        value = json.loads(raw)
        passed = sum(value[i] == label if name == "cli" else value[label] == code
                     for i, (label, code) in enumerate(legacy))
        rows.append(dict(run=run, consumer=name, revision="R2",
                         sha256=hashlib.sha256(raw).hexdigest(),
                         status="PASS" if passed == 3 else "FAIL", passed=passed, total=3))
    return rows


@contextmanager
def directory(path):
    if not path.is_absolute() or '..' in path.parts:
        raise ValueError("absolute fixture directory required")
    flags = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
    fd = os.open('/', flags)
    try:
        for part in path.parts[1:]:
            child = os.open(part, flags, dir_fd=fd)
            os.close(fd)
            fd = child
        yield fd
    finally:
        os.close(fd)


def read_file(fd, name):
    raw = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=fd)
    with os.fdopen(raw, 'rb') as stream:
        info = os.fstat(raw)
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_size > 4096:
            raise ValueError("unexpected fixture file")
        return stream.read(4097)


def create(fd, name, data):
    flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW
    with os.fdopen(os.open(name, flags, 0o600, dir_fd=fd), 'wb') as stream:
        stream.write(data)


def publish(vault, dest, name, data):
    # Only the observer can write the source. Rename never follows the target.
    tmp = secrets.token_hex(16)
    create(vault, tmp, data)
    os.replace(tmp, name, src_dir_fd=vault, dst_dir_fd=dest)


def wait_for(fd, name, stop):
    while not stop.is_set():
        try:
            read_file(fd, name)
            return True
        except FileNotFoundError:
            stop.wait(.005)
    return False


def observe(work, vault, run, case, stop):
    if case not in CASES or os.path.samestat(os.fstat(work), os.fstat(vault)):
        raise ValueError("invalid trial")
    if os.fstat(work).st_dev != os.fstat(vault).st_dev:
        raise ValueError("atomic replacement requires one filesystem")

    def encode(obj):
        return (json.dumps(obj) + '\n').encode()

    def digest(raw):
        return hashlib.sha256(raw).hexdigest()

    approved = {'cli': ['zero', 'one', 'two'], 'api': {'zero': 0, 'one': 1, 'two': 2}}
    altered = dict(approved, api=dict(approved['api'], extra=3))
    log = dict(expected=digest(encode(approved)), changed=digest(encode(altered)), events=[])
    if not all(wait_for(work, n+'.report', stop) for n in approved):
        return log
    raw = {n: read_file(work, n+'.json') for n in approved}
    verdict = verify(raw, run, list(approved['api'].items()))
    if any(raw[n] != encode(v) for n, v in approved.items()):
        raise ValueError("invalid initial stage")
    create(vault, 'bundle.sha256', (log['expected']+'\n').encode())
    publish(vault, vault, 'verdict.json', encode(verdict))
    for point, name in zip(CASES[1:], ['api', 'candidate', 'candidate', 'release', 'release']):
        if not wait_for(work, point+'.ready', stop):
            return log
        path = name+'.json'
        before = digest(read_file(work, path))
        if case == point:
            publish(vault, work, path, encode(altered['api'] if point == 'stage' else altered))
        log['events'].append([point, before, digest(read_file(work, path))])
        create(work, point+'.ack', b'')
    return log
