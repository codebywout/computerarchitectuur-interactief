# Testing Framework

This directory contains the automated tests for the exercises in this repository.
The tests are written in Python and run with `pytest`, but they cover multiple
domains:

- RISC-V assembly programs
- C programs
- Toolchain components written in Python
- SystemVerilog designs tested through `cocotb`

The goal is to give students feedback in a reasonably uniform format while still
using the most suitable execution model for each domain.

## Directory Structure

- `01-riscv64-programming/`: tests for the RISC-V exercises
- `02-basic-c-programming/`: tests for the C exercises
- `03-compilation-and-dynamic-data/`: tests for the advanced RISC-V dynamic-data exercises
- `04-toolchain/`: tests for the toy compiler, assembler, and linker
- `05-synchronous-digital-logic/`: tests for the SystemVerilog exercises
- `06-processor-implementation/`: tests for the single-cycle processor implementation exercise
- `common/`: shared helpers for subprocess-based tests
- `conftest.py`: shared pytest configuration for the whole `TESTS` tree

## How Tests Are Run

Run all tests with:

```sh
/opt/ca-venv/bin/pytest TESTS
```

Run one test group with:

```sh
/opt/ca-venv/bin/pytest TESTS/01-riscv64-programming
/opt/ca-venv/bin/pytest TESTS/05-synchronous-digital-logic
```

Run one test file with:

```sh
/opt/ca-venv/bin/pytest TESTS/02-basic-c-programming/test_output.py
```

## Shared Infrastructure

### `conftest.py`

`TESTS/conftest.py` provides repository-wide pytest setup:

- inserts the repository root into `sys.path`

If you add new shared pytest behavior, this is the first place to consider.

### `common/harness.py`

`TESTS/common/harness.py` contains shared helpers for tests that compile and run
programs through subprocesses.

Use these helpers instead of open-coding subprocess logic:

- `repo_path(...)`: construct paths relative to the repository root
- `ensure_directory(path)`: create a build directory if needed
- `read_bytes(path)`: read expected output files
- `run_command(...)`: run a subprocess with captured stdout and stderr
- `assert_success(...)`: fail with a curated error message when a build or run step fails
- `assert_stdout_matches(...)`: compare actual and expected output with student-facing mismatch reporting
- `fail_with_context(...)`: format a pytest failure with labelled context sections

It also hosts the shared HDL / failure-formatting helpers used by the cocotb
runners (and re-exported from them): `expect_equal(...)`, `fail_test(...)`,
`condense_failure_message(...)`, and `print_red(...)`.

These helpers are intended to keep path handling and failure formatting consistent.

### `05-synchronous-digital-logic/cocotb_runner.py`

`TESTS/05-synchronous-digital-logic/cocotb_runner.py` contains shared helpers for HDL tests:

- `build_cocotb_design(...)`: compile the HDL design once per test module (called from an autouse `_build_design` fixture)
- `run_single_cocotb_test(...)`: run one named `@cocotb.test()` coroutine and report failures as a pytest failure
- `unsigned_values(...)` and `positive_values(...)`: value sets for combinational and sequential tests
- `repeat_count(...)`: loop counts
- `wait_for_valid(...)`: common helper for sequential designs that assert a `valid` signal after a number of cycles

Signal-mismatch reporting (`expect_equal`, `fail_test`) lives in `common/harness.py` and is re-exported here.

`TESTS/06-processor-implementation/cpu_runner.py` is the equivalent for the
single-cycle CPU: `build_cpu_design()` compiles `SingleCycleCPU.sv` and
`run_single_cpu_test(...)` runs one cocotb testcase, alongside CPU-specific
helpers (`initialize_cpu`, `run_until_done`, `register_value`, `memory_words`).

If you are writing a new HDL test, prefer using these helpers rather than duplicating cocotb runner setup.

## Guidelines For Writing New Tests

### General Guidelines

- Keep test files close to the exercise domain they belong to.
- Prefer deterministic tests. Avoid randomness unless there is a strong reason and the seed is fixed.
- Use small, explicit test cases with clear intent.
- Derive paths from the repository root through shared helpers. Do not depend on the current working directory.
- Keep student-facing failure messages short and concrete.
- Make the failing input visible in the message when relevant.
- Reuse shared helpers instead of reimplementing subprocess handling, path resolution, or cocotb configuration.

### For RISC-V And C Tests

- Use `run_command(...)` for compile and execute steps.
- Use `assert_success(...)` after each build or run step.
- Use `assert_stdout_matches(...)` for output-based checks.
- Put build artifacts under a subdirectory of `TESTS/.../build`.
- Keep expected outputs in tracked files when they are long or easier to review separately.
- Prefer `pytest.mark.parametrize(...)` for multiple similar input-output cases.

Good pattern:

```python
build = run_command([...], cwd=repo_path())
assert_success(build, phase="Build", subject=pgm)

run = run_command([...], cwd=repo_path(), input_data=input_data)
assert_success(run, phase="Execution", subject=pgm)
assert_stdout_matches(run, expected_output, subject=pgm, args=args, input_data=input_data)
```

### For Toolchain Tests

- Prefer pure Python assertions when the code under test is itself Python.
- Use `tmp_path` for generated intermediate files.
- Skip execution tests cleanly if external tools are unavailable.
- Compare behavior against a simple trusted reference when possible.

### For HDL Tests

- Put the cocotb test file in `TESTS/05-synchronous-digital-logic/`.
- Define `files` and `toplevel` at the top of the file.
- Compile once via an autouse module-scoped `_build_design` fixture that calls `build_cocotb_design(...)`.
- End the file with a plain pytest test function that calls `run_single_cocotb_test(...)`.
- Use `expect_equal(...)` for signal checks so failures stay consistent.
- Use `unsigned_values(...)`, `positive_values(...)`, and `repeat_count(...)` for test iteration.
- Use `wait_for_valid(...)` for sequential modules that signal completion through `valid`.
- Do not require students to edit test files to get a shorter debug loop.

Good pattern:

```python
files = ["my_module.sv"]
toplevel = "my_module"
_PROJECT_DIR = "05-synchronous-digital-logic"

@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cocotb_design(files=files, toplevel=toplevel, project_dir=_PROJECT_DIR)

@cocotb.test()
async def test_behavior(dut):
    for value in unsigned_values(256):
        dut.a.value = value
        await Timer(1)
        expect_equal(dut.y.value, expected_value, "My module result mismatch", a=value)

def test_my_design():
    run_single_cocotb_test(__file__, testcase="test_behavior", toplevel=toplevel)
```

## Failure Message Guidelines

The tests are written for students first. Failure messages should therefore answer these questions quickly:

1. Which exercise or behavior failed?
2. On which input or test case?
3. What was expected?
4. What was observed instead?

Avoid large dumps of internal harness details unless they genuinely help the student fix the problem.

## When Adding Shared Helpers

Add a helper only if it removes real duplication across multiple tests.

Good candidates:

- repeated build-and-run subprocess logic
- repeated path handling
- repeated cocotb wait loops
- profile-aware value selection

Poor candidates:

- one-off behavior used in only a single test file
- wrappers that hide the actual test intent

## Maintenance Notes

- Keep this README in sync with the shared helpers in `common/harness.py`, `conftest.py`, `05-synchronous-digital-logic/cocotb_runner.py`, and `06-processor-implementation/cpu_runner.py`.
- If the failure reporting style changes, update the guidance here as well.
- If a new homework domain is added, document how its tests fit into the overall structure.