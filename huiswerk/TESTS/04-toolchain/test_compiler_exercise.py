import pytest
import shutil
import subprocess
from pathlib import Path
import compiler
import assembler
import linker
from utils import export_elf
import toolchain_config


FIXED_PROGRAMS = [
    # 1: globals and array usage
    (
        "globals and array",
        """
int g;
int a[3];

int main() {
    a[0] = 42;
    a[1] = a[0] + 1;
    return a[1];
}
""",
    ),

    # 2: simple function call and parameters
    (
        "function call",
        """
int add(int x, int y) {
    return x + y;
}

int main() {
    int r;
    r = add(2, 3);
    return r;
}
""",
    ),

    # 3: pointers, address-of and dereference
    (
        "pointers",
        """
int main() {
    int *p;
    int x;
    x = 7;
    p = &x;
    return *p;
}
""",
    ),

    # 4: control flow with while and if/else
    (
        "control flow",
        """
int main() {
    int i;
    i = 0;
    while (i < 3) {
        i = i + 1;
    }
    if (i < 5) {
        return 1;
    } else {
        return 0;
    }
}
""",
    ),

    # 5: char type usage
    (
        "char type",
        """
char gch;

int main() {
    char c;
    c = 5;
    gch = c;
    return c;
}
""",
    ),

    # 6: division and modulo
    (
        "division and modulo",
        """
int main() {
    int a;
    int b;
    a = 17;
    b = a / 5;
    return a % 5 + b;
}
""",
    ),

    # 7: nested function calls
    (
        "nested function calls",
        """
int add(int x, int y) {
    return x + y;
}

int mul(int x, int y) {
    return x * y;
}

int main() {
    return add(mul(2, 3), mul(4, 5));
}
""",
    ),

    # 8: pointer arithmetic
    (
        "pointer arithmetic",
        """
int arr[5];
int main() {
    int *p;
    p = arr;
    *p = 10;
    *(p + 1) = 20;
    *(p + 2) = 30;
    return *(p + 1);
}
""",
    ),

    # 9: multiple parameters and locals
    (
        "multiple parameters",
        """
int compute(int a, int b, int c, int d) {
    int x;
    int y;
    x = a + b;
    y = c + d;
    return x * y;
}

int main() {
    return compute(1, 2, 3, 4);
}
""",
    ),

    # 10: complex expressions
    (
        "complex expressions",
        """
int main() {
    int a;
    int b;
    int c;
    a = 5;
    b = 3;
    c = (a + b) * (a - b);
    return c;
}
""",
    ),

    # 11: pointer indirection chain
    (
        "pointer to pointer",
        """
int main() {
    int x;
    int *p;
    int **pp;
    x = 42;
    p = &x;
    pp = &p;
    return **pp;
}
""",
    ),

    # 12: array indexing with variables
    (
        "array indexing",
        """
int arr[10];

int main() {
    int i;
    i = 0;
    while (i < 5) {
        arr[i] = i * 2;
        i = i + 1;
    }
    return arr[3];
}
""",
    ),

    # 13: comparison in loop
    (
        "comparison in loop",
        """
int main() {
    int sum;
    int i;
    sum = 0;
    i = 1;
    while (i < 10) {
        if (i < 5) {
            sum = sum + i;
        }
        i = i + 1;
    }
    return sum;
}
""",
    ),

    # 14: char pointer arithmetic
    (
        "char pointer arithmetic",
        """
char buffer[10];

int main() {
    char *p;
    p = buffer;
    *p = 65;
    *(p + 1) = 66;
    *(p + 2) = 67;
    return *(p + 2);
}
""",
    ),

    # 15: function with no parameters
    (
        "function no params",
        """
int get_value() {
    return 123;
}

int main() {
    int x;
    x = get_value();
    return x;
}
""",
    ),

    # 16: multiple globals and operations
    (
        "multiple globals",
        """
int g1;
int g2;
int g3;

int main() {
    g1 = 10;
    g2 = 20;
    g3 = g1 + g2;
    return g3;
}
""",
    ),

    # 17: nested if-else
    (
        "nested if-else",
        """
int main() {
    int x;
    x = 5;
    if (x < 10) {
        if (x < 3) {
            return 1;
        } else {
            return 2;
        }
    } else {
        return 3;
    }
}
""",
    ),

    # 18: while with break condition
    (
        "while with condition",
        """
int main() {
    int i;
    int found;
    i = 0;
    found = 0;
    while (i < 100) {
        if (i < 50) {
            i = i + 1;
        } else {
            found = 1;
            i = 100;
        }
    }
    return found;
}
""",
    ),

    # 19: simple for loop summing 0..9
    (
        "for loop sum",
        """
int main() {
    int i;
    int sum;
    sum = 0;
    for (i = 0; i < 10; i = i + 1) {
        sum = sum + i;
    }
    return sum;
}
""",
    ),

    # 20: for loop with array indexing
    (
        "for loop array",
        """
int arr[5];

int main() {
    int i;
    for (i = 0; i < 5; i = i + 1) {
        arr[i] = i * 3;
    }
    return arr[4];
}
""",
    ),

    # 21: nested for loops
    (
        "nested for loops",
        """
int main() {
    int i;
    int j;
    int sum;
    sum = 0;
    for (i = 0; i < 4; i = i + 1) {
        for (j = 0; j < 3; j = j + 1) {
            sum = sum + 1;
        }
    }
    return sum;
}
""",
    ),

    # 22: for loop with if inside
    (
        "for loop with if",
        """
int main() {
    int i;
    int count;
    count = 0;
    for (i = 0; i < 20; i = i + 1) {
        if (i % 2 < 1) {
            count = count + 1;
        }
    }
    return count;
}
""",
    ),

    # 23: for loop that doesn't execute (condition false initially)
    (
        "for loop zero iterations",
        """
int main() {
    int i;
    int x;
    x = 99;
    for (i = 10; i < 5; i = i + 1) {
        x = 0;
    }
    return x;
}
""",
    ),

    # 24: for loop with function call in body
    (
        "for loop with function call",
        """
int twice(int x) {
    return x * 2;
}

int main() {
    int i;
    int sum;
    sum = 0;
    for (i = 1; i < 4; i = i + 1) {
        sum = sum + twice(i);
    }
    return sum;
}
""",
    ),
]


@pytest.mark.parametrize("name,src", FIXED_PROGRAMS, ids=[name for name, _ in FIXED_PROGRAMS])
def test_fixed_programs_compile(name: str, src: str):
    # This only checks that compilation succeeds and produces plausible output.
    # The semantic checks (does the compiled code compute the right thing?) are
    # in the *_native_vs_qemu tests below, which skip when the riscv32 cross
    # toolchain is not installed — on such machines wrong codegen can pass.
    asm = compiler.compile(src)
    assert isinstance(asm, str)
    assert asm.strip() != ""
    if "for (" in src:
        # Cheap structural sanity for the for-loop exercise: a compiled loop
        # needs a conditional branch somewhere.
        assert any(mnemonic in asm for mnemonic in (" blt", " bge", " beq", " bne")), (
            f"compiled output of '{name}' contains no conditional branch, "
            "but the program has a for loop"
        )


def _have_tools() -> bool:
    return toolchain_config.have_riscv32_tools()


@pytest.mark.parametrize("name,src", FIXED_PROGRAMS, ids=[name for name, _ in FIXED_PROGRAMS])
def test_fixed_programs_native_vs_qemu(name: str, src: str, tmp_path: Path):
    if not _have_tools():
        pytest.skip("Cross toolchain or qemu not available; skipping execution test")

    # write C source
    cpath = tmp_path / "prog.c"
    cpath.write_text(src)

    native_exe = tmp_path / "native"
    # compile native with host gcc
    subprocess.run(["gcc", str(cpath), "-o", str(native_exe)], check=True)
    # run native
    native_proc = subprocess.run([str(native_exe)])
    native_rc = native_proc.returncode

    # compile with tested compiler to assembly
    asm = compiler.compile(src)
    asm_path = tmp_path / "prog.s"
    asm_path.write_text(asm)

    # cross-compile assembly to riscv executable
    rv_exe = tmp_path / "riscv_prog"
    subprocess.run(toolchain_config.riscv32_cc() + ["-static", str(asm_path), "-o", str(rv_exe)], check=True)

    # run under riscv32 runner
    try:
        qemu_proc = subprocess.run(toolchain_config.riscv32_runner() + [str(rv_exe)], check=False, timeout=5)
    except subprocess.TimeoutExpired:
        pytest.fail(
            f"the compiled program for '{name}' did not terminate within 5 seconds — "
            "likely an infinite loop; check your for-loop condition and update codegen",
            pytrace=False,
        )
    rv_rc = qemu_proc.returncode

    assert native_rc == rv_rc

@pytest.mark.parametrize("name,src", FIXED_PROGRAMS, ids=[name for name, _ in FIXED_PROGRAMS])
def test_fixed_programs_native_vs_qemu_end_to_end(name: str, src: str, tmp_path: Path):
    if not _have_tools():
        pytest.skip("Cross toolchain or qemu not available; skipping execution test")

    # write C source
    cpath = tmp_path / "prog.c"
    cpath.write_text(src)

    native_exe = tmp_path / "native"
    # compile native with host gcc
    subprocess.run(["gcc", str(cpath), "-o", str(native_exe)], check=True)
    # run native
    native_proc = subprocess.run([str(native_exe)])
    native_rc = native_proc.returncode

    # compile with tested compiler to assembly
    asm = compiler.compile(src)
    # assemble with toy-toolchain assembler
    obj = assembler.assemble(asm)
    lib = assembler.assemble("""
.global _start
.text
_start:
    # argc = *(sp)
    lw a0, 0(sp)
    # argv = sp + 4
    addi a1, sp, 4
    .extern main
    # call main(argc, argv)
    call main
    # on return, a0 contains exit code
    li a7, 93
    ecall
""")
    # create ELF file using toy-toolchain linker
    elf_path = tmp_path / "prog.elf"
    exe = linker.link([obj, lib])
    export_elf(exe, str(elf_path))

    # run under riscv32 runner
    try:
        qemu_proc = subprocess.run(toolchain_config.riscv32_runner() + [str(elf_path)], check=False, timeout=5)
    except subprocess.TimeoutExpired:
        pytest.fail(
            f"the compiled program for '{name}' did not terminate within 5 seconds — "
            "likely an infinite loop; check your for-loop condition and update codegen",
            pytrace=False,
        )
    rv_rc = qemu_proc.returncode

    assert native_rc == rv_rc
