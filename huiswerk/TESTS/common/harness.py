from __future__ import annotations

import os
import shlex
import signal
import subprocess
import sys
from pathlib import Path
from typing import Iterable

import pytest


REPO_ROOT = Path(__file__).resolve().parents[2]
MAX_TEXT_LINES = 80
MAX_TEXT_CHARS = 4000


def repo_path(*parts: str) -> Path:
    return REPO_ROOT.joinpath(*parts)


def ensure_directory(path: Path) -> Path:
    path.mkdir(parents=True, exist_ok=True)
    return path


def read_bytes(path: Path) -> bytes:
    return path.read_bytes()


def run_command(
    command: Iterable[str],
    *,
    cwd: Path | None = None,
    input_data: bytes | None = None,
    timeout: float | None = None,
) -> subprocess.CompletedProcess[bytes]:
    cmd_list = list(command)
    try:
        return subprocess.run(
            cmd_list,
            cwd=str(cwd) if cwd is not None else None,
            input=input_data,
            capture_output=True,
            timeout=timeout,
            check=False,
        )
    except subprocess.TimeoutExpired as exc:
        # Forward any partial output captured before the timeout — it often shows
        # where the program hung (e.g. the last line printed before an infinite loop).
        fail_with_context(
            f"Execution timed out after {timeout}s — check your code for infinite loops",
            command=shlex.join(cmd_list),
            stdout=exc.stdout,
            stderr=exc.stderr,
        )


def fail_with_context(title: str, **sections: object) -> None:
    lines = [title]
    for key, value in sections.items():
        if value in (None, b"", ""):
            continue
        rendered = _render_value(value)
        lines.append(f"{key}:")
        lines.append(rendered)
    pytest.fail("\n".join(lines), pytrace=False)


def condense_failure_message(message: str) -> str:
    """Condense a multi-line failure message into a single pytest headline.

    Keeps the title (first line) and *all* trailing ``key: value`` context lines
    (e.g. ``actual:``/``expected:`` plus operands like ``a=`` / ``iteration=``),
    so the one-line summary still says on which input the test failed.
    """
    lines = [line.strip() for line in message.splitlines() if line.strip()]
    if not lines:
        return "Simulation failed"
    if len(lines) == 1:
        return lines[0]
    return f"{lines[0]} ({'; '.join(lines[1:])})"


def assert_success(result: subprocess.CompletedProcess[bytes], *, phase: str, subject: str) -> None:
    if result.returncode == 0:
        return
    detail = _most_relevant_output(result.stderr, result.stdout)
    fail_with_context(
        f"{phase} failed for {subject}",
        problem=detail,
        exit_code=_describe_returncode(result.returncode),
    )


def _describe_returncode(code: int) -> str:
    """Explain negative return codes (the process died from a signal)."""
    if code >= 0:
        return str(code)
    try:
        name = signal.Signals(-code).name
    except ValueError:
        return f"{code} (killed by signal {-code})"
    if name == "SIGSEGV":
        return f"{code} (crashed with a segmentation fault — the program accessed invalid memory)"
    return f"{code} (killed by {name})"


def assert_stdout_matches(
    result: subprocess.CompletedProcess[bytes],
    expected_output: bytes,
    *,
    subject: str,
    args: str | None = None,
    input_data: bytes | None = None,
) -> None:
    if result.stdout == expected_output:
        return
    # Render an explicit placeholder for empty output so a program that prints
    # nothing still shows expected-vs-observed (fail_with_context drops "" values).
    expected_preview = _preview_output(expected_output) or "(no output)"
    actual_preview = _preview_output(result.stdout) or "(no output)"
    fail_with_context(
        f"Output mismatch for {subject}",
        args=args,
        input=input_data,
        expected=expected_preview,
        actual=actual_preview,
        first_difference=_first_difference(expected_output, result.stdout),
    )


def color_red(text: str) -> str:
    if not _supports_color():
        return text
    return f"\033[91m{text}\033[0m"


def _supports_color() -> bool:
    # isatty is false under pytest/cocotb capture, where escape codes still render,
    # so those environments are allowed explicitly.
    return (
        os.environ.get("NO_COLOR") is None
        and os.environ.get("TERM") not in {None, "dumb"}
        and (
            sys.stdout.isatty()
            or "PYTEST_CURRENT_TEST" in os.environ
            or os.environ.get("COCOTB_ANSI_OUTPUT") == "1"
        )
    )


def _render_value(value: object) -> str:
    if isinstance(value, bytes):
        return _preview_output(value)
    return _preview_output(str(value))


def _most_relevant_output(*candidates: object) -> str:
    for candidate in candidates:
        rendered = _render_value(candidate)
        if rendered:
            return rendered
    return "No additional tool output was produced."


def _preview_output(value: object) -> str:
    if isinstance(value, bytes):
        text = value.decode("utf-8", errors="replace")
    else:
        text = str(value)
    # Only trailing newlines are removed: leading spaces are meaningful in
    # exercise output (ASCII art), and stripping them would misrender previews.
    text = text.rstrip("\n")
    if not text:
        return ""

    lines = text.splitlines()
    truncated_by_lines = len(lines) > MAX_TEXT_LINES
    shown_lines = lines[:MAX_TEXT_LINES]
    preview = "\n".join(shown_lines)

    truncated_by_chars = len(preview) > MAX_TEXT_CHARS
    if truncated_by_chars:
        preview = preview[:MAX_TEXT_CHARS].rstrip()

    if truncated_by_lines or truncated_by_chars:
        preview += "\n..."
    return preview


def _first_difference(expected_output: bytes, actual_output: bytes) -> str:
    """Pinpoint the first differing line, with whitespace made visible via repr.

    This stays useful where the plain previews fail: differences that are pure
    whitespace (trailing spaces, a missing final newline) and differences beyond
    the preview truncation limit.
    """
    expected_lines = expected_output.decode("utf-8", errors="replace").splitlines(keepends=True)
    actual_lines = actual_output.decode("utf-8", errors="replace").splitlines(keepends=True)
    for number, (expected_line, actual_line) in enumerate(zip(expected_lines, actual_lines), 1):
        if expected_line != actual_line:
            return (
                f"line {number}: expected {_repr_line(expected_line)} "
                f"but got {_repr_line(actual_line)}"
            )
    if len(actual_lines) > len(expected_lines):
        extra = len(actual_lines) - len(expected_lines)
        return f"output has {extra} extra line(s); first extra line is {_repr_line(actual_lines[len(expected_lines)])}"
    if len(expected_lines) > len(actual_lines):
        missing = len(expected_lines) - len(actual_lines)
        return f"output is missing {missing} line(s); next expected line is {_repr_line(expected_lines[len(actual_lines)])}"
    return ""


def _repr_line(line: str, limit: int = 200) -> str:
    rendered = repr(line)
    if len(rendered) > limit:
        rendered = rendered[:limit] + "…'"
    return rendered


# ---------------------------------------------------------------------------
# Shared HDL test helpers
# Used by both cocotb_runner.py (exercise 05) and cpu_runner.py (exercise 06)
# Centralising failure formatting here keeps student-facing messages consistent
# across both exercise families.
# ---------------------------------------------------------------------------

def print_red(text: str) -> None:
    print(color_red(text))


def fail_test(title: str, **context: object) -> None:
    lines = [title]
    for key, value in context.items():
        lines.append(f"{key}: {value}")
    message = "\n".join(lines)
    print_red(message)
    raise AssertionError(message)


def expect_equal(actual: object, expected: object, title: str, **context: object) -> None:
    if actual == expected:
        return
    fail_test(title, actual=actual, expected=expected, **context)
