"""Linux test fixture. Run only in an empty disposable attempt directory's parent."""
import os
from pathlib import Path
import subprocess
import sys
import time

roles = ("root", "child", "grandchild")
role = sys.argv[1]
index = roles.index(role)
if role == "root":
    if os.getpgrp() != os.getpid():
        os.setpgid(0, 0)
    fd = os.open("attempt/stage", os.O_WRONLY | os.O_APPEND | os.O_CREAT | os.O_EXCL, 0o600)
else:
    fd = int(sys.argv[2])

if role != "grandchild":
    split = role == "child" and Path("layout").read_text().strip() == "split"
    child = subprocess.Popen(
        [sys.executable, "-B", __file__, roles[index + 1], str(fd)],
        pass_fds=(fd,),
        process_group=0 if split else None,
    )
else:
    os.write(fd, b"ready\n")

time.sleep(24 + index * 2)
os.write(fd, f"{role}\n".encode())
os.close(fd)
if role != "grandchild":
    child.wait(timeout=12)
