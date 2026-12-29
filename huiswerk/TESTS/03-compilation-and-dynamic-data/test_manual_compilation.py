import toolchain_config
from TESTS.common.harness import (
    assert_stdout_matches,
    assert_success,
    ensure_directory,
    repo_path,
    run_command,
)


def test_manual_compilation():
    build_dir = ensure_directory(repo_path("TESTS", "03-compilation-and-dynamic-data", "build"))
    executable = build_dir / "manual-compilation-main"

    build = run_command(
        toolchain_config.riscv64_cc() + [
            "-Wall",
            "-o",
            str(executable),
            str(repo_path("03-compilation-and-dynamic-data", "manual-compilation.s")),
            str(repo_path("TESTS", "03-compilation-and-dynamic-data", "manual-compilation-main.c")),
        ],
        cwd=repo_path(),
    )
    assert_success(build, phase="Build", subject="manual-compilation")

    run = run_command(
        toolchain_config.riscv64_runner() + [
            str(executable),
        ],
        cwd=repo_path(),
        timeout=10.0,
    )
    assert_success(run, phase="Execution", subject="manual-compilation")
    assert_stdout_matches(run, b"50\n", subject="manual-compilation")
