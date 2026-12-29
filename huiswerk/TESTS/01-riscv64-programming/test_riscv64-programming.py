import shlex
import re
import pytest
import toolchain_config
from TESTS.common.harness import assert_stdout_matches, assert_success, ensure_directory, repo_path, run_command

PROGRAM_CASES = {
    "hello-person": [
        (b"", b"Person\n", b"Hello Person!\n"),
        (b"", b"animal\n", b"Hello animal!\n"),
    ],
    "print-unsigned-int": [
        (b"0x1234", b"", b"00001234\n"),
        (b"0x0", b"", b"00000000\n"),
        (b"0x01234567", b"", b"01234567\n"),
        (b"0xFFFFFFFF", b"", b"FFFFFFFF\n"),
    ],
    "simple-arithmetic": [
        (b"0 1 2 3", b"", b"Result: 12\n"),
        (b"0 0 0 0", b"", b"Result: 0\n"),
        (b"0 -1 -1 -1", b"", b"Result: -4\n"),
        # Nonzero first argument: the result must not depend on the incoming a0.
        (b"7 1 2 3", b"", b"Result: 12\n"),
    ],
    "fibonacci-array": [
        (b"", b"", b"1\n1\n2\n3\n5\n8\n13\n21\n34\n55\n"),
    ],
    "bit-manipulation": [
        (b"1 2", b"", b"1\n2\n" + b"3\n" * 62),
        (b"0 0", b"", b"3\n" * 64),
        (b"-1 0", b"", b"1\n" * 64),
        (b"0 -1", b"", b"2\n" * 64),
        # Overlapping bits: when a bit is set in both inputs, 2 wins (see exercise text).
        (b"-1 -1", b"", b"2\n" * 64),
    ],
    "contains-substring": [
        (b"abc bc", b"", b"1\n"),
        (b"blossom loss", b"", b"1\n"),
        (b"eeeaaa eea", b"", b"1\n"),
        (b"blossom lost", b"", b"0\n"),
    ],
    "remove-vowels": [
        (b"abc", b"", b"bc\n"),
        (b'"I am just testing this out, OK?"', b"", b" m jst tstng ths t, K?\n"),
        (b"aeiouAEIOU", b"", b"\n"),
        # This exercise counts y/Y as vowels too (see exercise text).
        (b'"Yes, yay!"', b"", b"s, !\n"),
        # Several arguments mean several calls in one process: the result
        # buffer is reused, so each result must end with its own NUL byte —
        # a longer earlier result must not shine through a shorter later one.
        (b"bcdfg aaa", b"", b"bcdfg\n\n"),
        (b"strength oak eee", b"", b"strngth\nk\n\n"),
    ],
    "multiplication-by-shift-add": [
        (b"3 5", b"", b"Result: 15\n"),
        (b"0 123456", b"", b"Result: 0\n"),
        (b"0xfffffff 0xfffffff", b"", b"Result: 72057593501057025\n"),
        (b"0xffffffff 0xffffffff", b"", b"Result: 18446744065119617025\n"),
    ],
}

def run_io_case(pgm, args, input_data, expected_output):
    build_dir = ensure_directory(repo_path("TESTS", "01-riscv64-programming", "build"))
    executable = build_dir / f"{pgm}-main"
    # In order to sort source code files in increasing order of difficulty, we have named them with a leading number. 
    # We want to find the source file for the given program, but we don't want to hardcode the leading number in the test. 
    # So we look for a file that matches the pattern "^\d+-{pgm}\.s$" in the source directory.
    source_dir = repo_path("01-riscv64-programming")
    source_pattern = re.compile(rf"^\d+-{re.escape(pgm)}\.s$")
    matching_sources = sorted(
        p for p in source_dir.iterdir() if p.is_file() and source_pattern.match(p.name)
    )
    if not matching_sources:
        pytest.fail(
            f"No source file found for '{pgm}' in {source_dir} — did you rename "
            f"or delete it? Expected a single file named like '5-{pgm}.s'.",
            pytrace=False,
        )
    if len(matching_sources) > 1:
        pytest.fail(
            f"Found more than one source file for '{pgm}' in {source_dir}: "
            f"{', '.join(p.name for p in matching_sources)}. Keep exactly one "
            f"(did you leave a copy behind?).",
            pytrace=False,
        )
    source_file = matching_sources[0]
    
    build = run_command(
        toolchain_config.riscv64_cc() + [
            "-Wall",
            "-o",
            str(executable),
            str(source_file),
            str(repo_path("TESTS", "01-riscv64-programming", f"{pgm}-main.c")),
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
        input_data=input_data,
        timeout=10.0,
    )
    assert_success(run, phase="Execution", subject=pgm)
    assert_stdout_matches(run, expected_output, subject=pgm, args=args, input_data=input_data)


def _case_id(args, input_data):
    args_label = args.decode() or "no-args"
    input_label = input_data.decode().strip() or "no-input"
    return f"args={args_label} input={input_label}"


def _make_program_test(pgm, cases):
    case_ids = [_case_id(args, input_data) for args, input_data, _ in cases]

    @pytest.mark.parametrize("args,input_data,expected_output", cases, ids=case_ids)
    def test_program(args, input_data, expected_output):
        run_io_case(pgm, args, input_data, expected_output)

    test_program.__name__ = f"test_{pgm.replace('-', '_')}"
    return test_program


for _pgm, _cases in PROGRAM_CASES.items():
    globals()[f"test_{_pgm.replace('-', '_')}"] = _make_program_test(_pgm, _cases)

del _pgm
del _cases
