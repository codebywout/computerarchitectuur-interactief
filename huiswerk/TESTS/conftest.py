# Repository-wide pytest configuration.
# Inserts the repository root into sys.path so that test files anywhere under
# TESTS/ can import shared helpers with 'from TESTS.common.harness import ...'.
import sys
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parent.parent

if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))
