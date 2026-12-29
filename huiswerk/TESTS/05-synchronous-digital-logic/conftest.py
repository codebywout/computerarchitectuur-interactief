import sys
from pathlib import Path

# Add this directory to sys.path so test files can import cocotb_runner
# with a plain 'from cocotb_runner import ...' statement regardless of
# which directory pytest is invoked from.
_this_dir = str(Path(__file__).resolve().parent)
if _this_dir not in sys.path:
    sys.path.insert(0, _this_dir)
