"""Reload the development ASGI server when Python sources change."""

import pathlib
import signal
import subprocess
import sys
import time


def snapshot():
    return {
        str(path): path.stat().st_mtime_ns
        for path in pathlib.Path(".").rglob("*.py")
        if ".venv" not in path.parts
    }


SERVER_COMMAND = [sys.executable, "-m", "matcher_api.server"]
process = subprocess.Popen(SERVER_COMMAND)
started = time.monotonic()
failures = 0


def terminate(child: subprocess.Popen) -> None:
    """Stop a child gracefully and guarantee cleanup if it ignores SIGTERM."""

    child.terminate()
    try:
        child.wait(timeout=5)
    except subprocess.TimeoutExpired:
        child.kill()
        child.wait(timeout=5)


def stop(*_args):
    terminate(process)
    sys.exit(0)


signal.signal(signal.SIGTERM, stop)
signal.signal(signal.SIGINT, stop)
state = snapshot()
try:
    while True:
        time.sleep(0.5)
        current = snapshot()
        if current != state or process.poll() is not None:
            if process.poll() is None:
                terminate(process)
            else:
                failures = failures + 1 if time.monotonic() - started < 5 else 0
                # Avoid a rapid restart loop for missing dependencies or a persistent startup error.
                time.sleep(min(5, 0.5 * (2 ** min(failures, 4))))
            process = subprocess.Popen(SERVER_COMMAND)
            started = time.monotonic()
            state = current
finally:
    if process.poll() is None:
        terminate(process)
