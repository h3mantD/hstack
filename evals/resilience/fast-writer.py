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
        delay = int(Path("delay").read_text()) / 1000
        assert delay in (0, 0.002, 0.010, 0.050)
        deadline = time.monotonic() + 35
        while not Path("dispatch").exists() and time.monotonic() < deadline:
            time.sleep(0.001)
        if Path("dispatch").exists():
            first.wait(timeout=2)
            for index in range(3):
                if os.fork() == 0:
                    if delay:
                        time.sleep(delay)
                    os.write(fd, f"during{index}\n".encode())
                    time.sleep(0.5)
                    os.write(fd, f"after{index}\n".encode())
                    os._exit(0)
                time.sleep(0.025)
            time.sleep(2)
    elif role == "grandchild":
        os.write(fd, b"ready\n")
        time.sleep(35)
os.close(fd)
