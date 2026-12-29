import pytest

import toolchain_config
from TESTS.common.harness import assert_stdout_matches, assert_success, ensure_directory, repo_path, run_command


HARNESS_CASES = [
    ("linked-list-create-main", b"OK\n"),
    ("linked-list-length-main", b"OK\n"),
    ("linked-list-append-main", b"OK\n"),
    ("linked-list-get-main", b"OK\n"),
    ("linked-list-print-main", b"00000041\n00000042\n00000043\nOK\n"),
    ("linked-list-remove-item-main", b"00000041\n00000042\n00000043\nOK\n"),
    ("linked-list-behavior-main", b"00000041\n00000042\n00000043\nOK\n"),
]


@pytest.mark.parametrize(
    "harness_name,expected_output",
    HARNESS_CASES,
    ids=[harness_name for harness_name, _ in HARNESS_CASES],
)
def test_dynamic_data_structures(harness_name: str, expected_output: bytes):
    build_dir = ensure_directory(repo_path("TESTS", "03-compilation-and-dynamic-data", "build"))
    executable = build_dir / harness_name

    # -O2 makes the harness mains keep their loop state in callee-saved
    # registers, so assembly that clobbers s-registers without saving them
    # fails these tests instead of passing by accident.
    build = run_command(
        toolchain_config.riscv64_cc() + [
            "-Wall",
            "-O2",
            "-I",
            str(repo_path("03-compilation-and-dynamic-data")),
            "-o",
            str(executable),
            str(repo_path("03-compilation-and-dynamic-data", "dynamic-data-structures.s")),
            str(repo_path("TESTS", "03-compilation-and-dynamic-data", f"{harness_name}.c")),
        ],
        cwd=repo_path(),
    )
    assert_success(build, phase="Build", subject=harness_name)

    run = run_command(
        toolchain_config.riscv64_runner() + [
            str(executable),
        ],
        cwd=repo_path(),
        timeout=10.0,
    )
    assert_success(run, phase="Execution", subject=harness_name)
    assert_stdout_matches(run, expected_output, subject=harness_name)