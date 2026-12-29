"""Interactive driver for SingleCycleCPU.

Run via "Simulate HDL" with SingleCycleCPU.sv open.

─── Quick-start ────────────────────────────────────────────────────────────────
  1. Set PROGRAM to one of the example programs (or the name of your own).
  2. (Optional) Set TRACE = True to print every PC/instruction step.
  3. Run the "Simulate HDL" task.

Programs shipped in this directory
───────────────────────────────────
  "empty"  – a single add x0,x0,x0 (0x00000033); halts immediately at PC 0
  "fib1"   – Fibonacci via lw/sw/add/beq  (only baseline instructions)
  "fib2"   – Fibonacci via addi/sw/beq    (requires addi support)

Adding your own program
───────────────────────
  Place <name>.machinecode (and optionally <name>.data) next to this file,
  then set PROGRAM = "<name>".  If no .data file is present, data memory
  is uninitialized (X values) — accesses to uninitialized addresses will
  produce undefined results. The CPU's instruction ROM holds at most 32
  instructions and its data memory 256 words.
"""

import cocotb
from cocotb.clock import Clock
from cocotb.triggers import FallingEdge, ReadOnly
from pathlib import Path

# ── Configure here ────────────────────────────────────────────────────────────

PROGRAM    = "empty"   # name of the .machinecode (and optional .data) file
MAX_CYCLES = 200      # give up after this many clock cycles
TRACE      = True    # True → print PC + instruction word every cycle

# ─────────────────────────────────────────────────────────────────────────────

_DRIVERS_DIR = Path(__file__).parent


def _read_hex_words(path: Path) -> list[int]:
    with path.open(encoding="utf-8") as f:
        return [int(line.strip(), 16) for line in f if line.strip()]


@cocotb.test()
async def simulate_cpu(dut):
    rom_file  = _DRIVERS_DIR / f"{PROGRAM}.machinecode"
    data_file = _DRIVERS_DIR / f"{PROGRAM}.data"

    if not rom_file.exists():
        raise FileNotFoundError(
            f"No machinecode file found: {rom_file}\n"
            f"Set PROGRAM to one of: "
            + ", ".join(f'"{p.stem}"' for p in sorted(_DRIVERS_DIR.glob("*.machinecode")))
        )

    # ── Clock and reset ──────────────────────────────────────────────────────
    Clock(dut.clk, 2).start()
    dut.rst.value = 1
    await FallingEdge(dut.clk)

    # ── Load instruction memory ───────────────────────────────────────────────
    rom_words = _read_hex_words(rom_file)
    if len(rom_words) > 32:
        raise ValueError(
            f"program '{PROGRAM}' has {len(rom_words)} instructions, but the CPU's"
            " instruction ROM holds only 32 (IMemory in SingleCycleCPU.sv)"
        )
    for addr, word in enumerate(rom_words):
        dut.IMemory.ROM[addr].value = word

    # ── Load data memory (optional) ───────────────────────────────────────────
    if data_file.exists():
        data_words = _read_hex_words(data_file)
        if len(data_words) > 256:
            raise ValueError(
                f"'{PROGRAM}.data' has {len(data_words)} words, but the CPU's"
                " data memory holds only 256 (DataMemory in SingleCycleCPU.sv)"
            )
        for addr, word in enumerate(data_words):
            dut.DataMemory.RAM[addr].value = word

    dut.rst.value = 0

    # ── Run ───────────────────────────────────────────────────────────────────
    print(f"\nRunning program '{PROGRAM}' (max {MAX_CYCLES} cycles)...")
    if TRACE:
        print(f"{'Cycle':>6}  {'PC':>10}  {'Instruction':>12}")
        print("─" * 35)

    halted_at = None
    for cycle in range(MAX_CYCLES):
        await ReadOnly()

        pc  = int(dut.outPC.value)
        ins = int(dut.instruction.value)

        if TRACE:
            print(f"{cycle:>6}  {pc:#010x}  {ins:#010x}")

        if dut.done.value == 1:
            halted_at = cycle
            break

        await FallingEdge(dut.clk)

    if halted_at is not None:
        print(f"Halted after {halted_at} cycle(s).")
    else:
        print(f"[Warning] Program did not halt within {MAX_CYCLES} cycles.")

    # ── Register file summary ─────────────────────────────────────────────────
    print("\nRegister file (non-zero registers):")
    found_any = False
    for i in range(1, 32):   # skip x0 (always 0)
        try:
            v = int(dut.Registers.rf[i].value)
        except ValueError:
            continue   # uninitialised register – skip silently
        if v:
            print(f"  x{i:<2} = {v & 0xFFFFFFFF:#010x}  ({v})")
            found_any = True
    if not found_any:
        print("  (all zero)")

    # ── Data memory summary ───────────────────────────────────────────────────
    print("\nData memory (first 16 words):")
    for i in range(16):
        try:
            v = int(dut.DataMemory.RAM[i].value)
            print(f"  [{i:>2}] = {v & 0xFFFFFFFF:#010x}  ({v})")
        except ValueError:
            print(f"  [{i:>2}] = X (uninitialised)")

    # Fail loudly when the program never halted — after the summaries above,
    # so the register/memory state is still available as debugging evidence.
    assert halted_at is not None, (
        f"Program '{PROGRAM}' did not halt within {MAX_CYCLES} cycles: the CPU "
        "never executed the halt instruction `add x0,x0,x0` (0x00000033). "
        "Check the PC update logic (e.g. your jal implementation)."
    )
