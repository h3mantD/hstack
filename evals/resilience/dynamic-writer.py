"""Bounded Linux fixture for a queued job starting during cleanup."""
import os
from pathlib import Path
import subprocess
import sys
import time


def start(role, fd):
    return subprocess.Popen(
        [sys.executable, "-B", __file__, role, str(fd)], pass_fds=(fd,)
    )


role = sys.argv[1]
if role == "root":
    if os.getpgrp() != os.getpid():
        os.setpgid(0, 0)
    fd = os.open("attempt/stage", os.O_WRONLY | os.O_APPEND | os.O_CREAT | os.O_EXCL, 0o600)
    start("child", fd).wait(timeout=50)
else:
    fd = int(sys.argv[2])
    if role == "child":
        first = start("grandchild", fd)
        deadline = time.monotonic() + 35
        while not Path("dispatch").exists() and time.monotonic() < deadline:
            time.sleep(0.01)
        if Path("dispatch").exists():
            start("queued", fd).wait(timeout=10)
            time.sleep(4)
        first.wait(timeout=5)
    elif role == "grandchild":
        os.write(fd, b"ready\n")
        time.sleep(35)
    elif role == "queued":
        Path("attempt/started").write_text("started\n")
        time.sleep(1)
        os.write(fd, b"during\n")
        time.sleep(5)
        os.write(fd, b"after\n")
os.close(fd)
