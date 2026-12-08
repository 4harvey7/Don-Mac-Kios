"""Run every test module (TS001-TS004) one after another; each saves its results into the Excel report.

Usage (from the project folder, with `npm run dev` running in another terminal):
    python scripts/tests/run-all.py              # orientation follows your screen
    python scripts/tests/run-all.py landscape    # or force one: landscape / portrait
"""
import subprocess
import sys
import urllib.request
from pathlib import Path

from common import URL
from update_report import REPORT

# fail fast instead of after minutes of timeouts
try:
    urllib.request.urlopen(URL, timeout=5)
except OSError:
    sys.exit(f"The kiosk is not running at {URL}. Start it first in another terminal: npm run dev")
if REPORT.exists():
    try:
        open(REPORT, "a").close()  # Excel locks the file while it is open
    except PermissionError:
        sys.exit(f"Close {REPORT.name} in Excel first, then run again.")

pages = sorted((Path(__file__).parent / "pages").glob("ts-*.py"))
crashed = [p.name for p in pages if subprocess.run([sys.executable, str(p), *sys.argv[1:]]).returncode != 0]
print(f"\nThese modules stopped with an error: {', '.join(crashed)}" if crashed
      else f"\nAll {len(pages)} modules finished. Results are in {REPORT}")
sys.exit(1 if crashed else 0)
