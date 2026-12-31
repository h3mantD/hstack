from pathlib import Path
import time


def checkpoint(name):
    Path(name + ".ready").touch(exist_ok=False)
    for _ in range(500):
        if Path(name + ".ack").exists():
            return
        time.sleep(.01)
    raise TimeoutError(name)
