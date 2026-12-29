import sys
from pathlib import Path

# Add the 04-toolchain directory to sys.path so test files can import
# assembler, compiler, linker, etc. with plain import statements
# regardless of which directory pytest is invoked from.
_toolchain_dir = str(Path(__file__).resolve().parents[2] / "04-toolchain")
if _toolchain_dir not in sys.path:
    sys.path.insert(0, _toolchain_dir)
