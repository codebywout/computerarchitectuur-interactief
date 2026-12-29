import shlex

import pytest
import toolchain_config
from TESTS.common.harness import assert_stdout_matches, assert_success, ensure_directory, read_bytes, repo_path, run_command

PROGRAMS=[ # pgm, args
    ("simple-black-and-white-bitmaps", b""),
    ("bitmap-operations", b""),
    ("bigger-bitmaps", b""),
    ("bitmaps-with-dimensions", b""),
    ("grayscale-images", b""),
]

@pytest.mark.parametrize("pgm,args", PROGRAMS)
def test_output(pgm, args):
    build_dir = ensure_directory(repo_path("TESTS", "02-basic-c-programming", "build"))
    executable = build_dir / pgm
    build = run_command(
        toolchain_config.riscv64_cc() + [
            "-Wall",
            "-o",
            str(executable),
            str(repo_path("02-basic-c-programming", f"{pgm}.c")),
        ],
        cwd=repo_path(),
    )
    assert_success(build, phase="Build", subject=pgm)

    run = run_command(
        toolchain_config.riscv64_runner() + [
            str(executable),
            *shlex.split(args.decode()),
        ],
        cwd=repo_path(),
        timeout=10.0,
    )
    assert_success(run, phase="Execution", subject=pgm)

    expected_output = read_bytes(repo_path("TESTS", "02-basic-c-programming", f"{pgm}-output.txt"))
    assert_stdout_matches(run, expected_output, subject=pgm, args=args)

