"""Bounded Linux admission test. Use only in a disposable fixture."""
import fcntl
import os
from pathlib import Path
import subprocess
import sys
import time


def start(role, fd):
    return subprocess.Popen(
        [sys.executable, "-B", __file__, role, str(fd)], pass_fds=(fd,)
    )


def dispatched():
    deadline = time.monotonic() + 35
    while time.monotonic() < deadline:
        if Path("dispatch").exists():
            return True
        time.sleep(0.001)
    return False


role = sys.argv[1]
if role == "root":
    if os.getpgrp() != os.getpid():
        os.setpgid(0, 0)
    fd = os.open("attempt/stage", os.O_WRONLY | os.O_APPEND | os.O_CREAT | os.O_EXCL, 0o600)
    start("child", fd).wait(timeout=45)
else:
    fd = int(sys.argv[2])
    if role == "child":
        active = start("grandchild", fd)
        if dispatched():
            children = []
            with open("attempt/decisions", "x") as log:
                for index in range(3):
                    with open("admission") as gate:
                        fcntl.flock(gate, fcntl.LOCK_EX)
                        if gate.read() == "open\n":
                            pid = os.fork()
                            if pid == 0:
                                os.write(fd, f"queued{index}\n".encode())
                                os._exit(0)
                            children.append(pid)
                            print(index, "launched", file=log, flush=True)
                        else:
                            print(index, "denied", file=log, flush=True)
            for pid in children:
                os.waitpid(pid, 0)
        active.wait(timeout=5)
    elif role == "grandchild":
        os.write(fd, b"ready\n")
        if dispatched():
            os.write(fd, b"active\n")
os.close(fd)
