# The "Simulate HDL" task runs ${fileDirname}/vscode/sim-task.py, so invoking
# it with a file from drivers/ focused resolves here, not in the assignment's
# copy. Chain to that copy: it prints a hint naming the .sv file to open.
import runpy
import sys
from pathlib import Path

sys.argv[0] = str(Path(__file__).resolve().parents[2] / "vscode" / "sim-task.py")
runpy.run_path(sys.argv[0], run_name="__main__")
