"""Utility functions for working with the tiny toolchain."""

import json
import os
import struct
from typing import Any, Dict


def ints_to_hex(obj):
    """Recursively convert integers to hex strings in nested data structures.
    
    Args:
        obj: Any object (dict, list, int, etc.)
        
    Returns:
        Same structure with integers converted to hex strings
    """
    if isinstance(obj, dict):
        return {k: ints_to_hex(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [ints_to_hex(v) for v in obj]
    if isinstance(obj, int) and not isinstance(obj, bool):
        return hex(obj)
    return obj


def from_file(path: str) -> str:
    """Read a file and return its contents as a string.
    
    Args:
        path: Path to the file
        
    Returns:
        File contents as string
    """
    with open(path, "r") as f:
        return f.read()


def _display_markdown(markdown_text: str) -> bool:
    """Render markdown when running under a Jupyter kernel; return False otherwise.

    Merely having IPython installed is not enough: outside a Jupyter kernel
    (plain terminal, or terminal IPython) display() just prints an object repr
    like '<IPython.core.display.Markdown object>', so fall back to plain print.
    """
    try:
        from IPython import get_ipython
        from IPython.display import Markdown, display
    except ImportError:
        return False
    shell = get_ipython()
    if shell is None or shell.__class__.__name__ != "ZMQInteractiveShell":
        return False
    display(Markdown(markdown_text))
    return True


def show_json(obj):
    """Pretty-print an object as JSON (for Jupyter notebooks).

    Args:
        obj: Object to display
    """
    obj_json = json.dumps(ints_to_hex(obj), indent=2, sort_keys=True)
    if not _display_markdown(f"```json\n{obj_json}\n```"):
        print(obj_json)


def show_code(code: str, language: str = "c"):
    """Display code with syntax highlighting (for Jupyter notebooks).

    Args:
        code: Source code string
        language: Language for syntax highlighting (default: "c")
    """
    if not _display_markdown(f"```{language}\n{code}\n```"):
        print(code)

def show_riscv(assembly: str):
    """Display RISC-V assembly code with syntax highlighting (for Jupyter notebooks).
    
    Args:
        assembly: Assembly code string
    """
    show_code(assembly, language="riscv")

def disassemble(hex_string: str):
    """Disassemble RV32I instructions from a hex string.
    
    Prints 4 bytes per line followed by the disassembled instruction.
    
    Args:
        hex_string: Hex string containing machine code (spaces optional)
        
    Example:
        >>> disassemble("93805000")
        93 80 50 00     addi ra, ra, 5
    """
    # Remove spaces and ensure even length
    hex_clean = hex_string.replace(" ", "").replace("\n", "")
    
    # Convert to bytes
    try:
        code_bytes = bytes.fromhex(hex_clean)
    except ValueError as e:
        print(f"Error: Invalid hex string - {e}")
        return
    
    # Process 4 bytes at a time (32-bit instructions)
    offset = 0
    while offset < len(code_bytes):
        if offset + 4 <= len(code_bytes):
            # Extract 4 bytes (little-endian)
            instr_bytes = code_bytes[offset:offset + 4]
            instr = int.from_bytes(instr_bytes, byteorder='little')
            
            # Format bytes as hex
            hex_str = " ".join(f"{b:02x}" for b in instr_bytes)
            
            # Disassemble instruction
            disasm = disassemble_rv32i(instr)
            
            print(f"{hex_str:<15} {disasm}")
            offset += 4
        else:
            # Handle incomplete instruction at end
            remaining = code_bytes[offset:]
            hex_str = " ".join(f"{b:02x}" for b in remaining)
            print(f"{hex_str:<15} <incomplete instruction>")
            break


def disassemble_rv32i(instr: int, use_abi_names: bool = True) -> str:
    """Disassemble a single RV32I instruction.

    Args:
        instr: 32-bit instruction word
        use_abi_names: Name registers by their ABI role ("ra", "sp", ...) when
            True, or numerically ("x1", "x2", ...) when False

    Returns:
        Disassembled instruction string
    """
    opcode = instr & 0x7F
    rd = (instr >> 7) & 0x1F
    funct3 = (instr >> 12) & 0x7
    rs1 = (instr >> 15) & 0x1F
    rs2 = (instr >> 20) & 0x1F
    funct7 = (instr >> 25) & 0x7F
    
    # Register name helper
    abi_names = ["zero", "ra", "sp", "gp", "tp", "t0", "t1", "t2",
                  "s0", "s1", "a0", "a1", "a2", "a3", "a4", "a5",
                  "a6", "a7", "s2", "s3", "s4", "s5", "s6", "s7",
                  "s8", "s9", "s10", "s11", "t3", "t4", "t5", "t6"]
    def reg(r):
        if use_abi_names and 0 <= r < len(abi_names):
            return abi_names[r]
        return f"x{r}"
    
    # R-type instructions (opcode = 0x33)
    if opcode == 0x33:
        if funct3 == 0x0 and funct7 == 0x00:
            return f"add {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x0 and funct7 == 0x20:
            return f"sub {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x1 and funct7 == 0x00:
            return f"sll {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x2 and funct7 == 0x00:
            return f"slt {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x3 and funct7 == 0x00:
            return f"sltu {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x4 and funct7 == 0x00:
            return f"xor {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x5 and funct7 == 0x00:
            return f"srl {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x5 and funct7 == 0x20:
            return f"sra {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x6 and funct7 == 0x00:
            return f"or {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x7 and funct7 == 0x00:
            return f"and {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        # M-extension subset emitted by our compiler/assembler (funct7 = 0x01)
        elif funct3 == 0x0 and funct7 == 0x01:
            return f"mul {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x4 and funct7 == 0x01:
            return f"div {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
        elif funct3 == 0x6 and funct7 == 0x01:
            return f"rem {reg(rd)}, {reg(rs1)}, {reg(rs2)}"
    
    # I-type instructions (opcode = 0x13)
    elif opcode == 0x13:
        imm = _sign_extend((instr >> 20) & 0xFFF, 12)
        shamt = (instr >> 20) & 0x1F
        
        if funct3 == 0x0:
            return f"addi {reg(rd)}, {reg(rs1)}, {imm}"
        elif funct3 == 0x2:
            return f"slti {reg(rd)}, {reg(rs1)}, {imm}"
        elif funct3 == 0x3:
            return f"sltiu {reg(rd)}, {reg(rs1)}, {imm}"
        elif funct3 == 0x4:
            return f"xori {reg(rd)}, {reg(rs1)}, {imm}"
        elif funct3 == 0x6:
            return f"ori {reg(rd)}, {reg(rs1)}, {imm}"
        elif funct3 == 0x7:
            return f"andi {reg(rd)}, {reg(rs1)}, {imm}"
        elif funct3 == 0x1 and funct7 == 0x00:
            return f"slli {reg(rd)}, {reg(rs1)}, {shamt}"
        elif funct3 == 0x5 and funct7 == 0x00:
            return f"srli {reg(rd)}, {reg(rs1)}, {shamt}"
        elif funct3 == 0x5 and funct7 == 0x20:
            return f"srai {reg(rd)}, {reg(rs1)}, {shamt}"
    
    # Load instructions (opcode = 0x03)
    elif opcode == 0x03:
        imm = _sign_extend((instr >> 20) & 0xFFF, 12)
        
        if funct3 == 0x0:
            return f"lb {reg(rd)}, {imm}({reg(rs1)})"
        elif funct3 == 0x1:
            return f"lh {reg(rd)}, {imm}({reg(rs1)})"
        elif funct3 == 0x2:
            return f"lw {reg(rd)}, {imm}({reg(rs1)})"
        elif funct3 == 0x4:
            return f"lbu {reg(rd)}, {imm}({reg(rs1)})"
        elif funct3 == 0x5:
            return f"lhu {reg(rd)}, {imm}({reg(rs1)})"
    
    # Store instructions (opcode = 0x23)
    elif opcode == 0x23:
        imm = _sign_extend(((funct7 << 5) | rd), 12)
        
        if funct3 == 0x0:
            return f"sb {reg(rs2)}, {imm}({reg(rs1)})"
        elif funct3 == 0x1:
            return f"sh {reg(rs2)}, {imm}({reg(rs1)})"
        elif funct3 == 0x2:
            return f"sw {reg(rs2)}, {imm}({reg(rs1)})"
    
    # Branch instructions (opcode = 0x63)
    elif opcode == 0x63:
        imm = _sign_extend(
            ((funct7 & 0x40) << 6) | ((rd & 0x01) << 11) |
            ((funct7 & 0x3F) << 5) | (rd & 0x1E),
            13
        )
        
        if funct3 == 0x0:
            return f"beq {reg(rs1)}, {reg(rs2)}, {imm}"
        elif funct3 == 0x1:
            return f"bne {reg(rs1)}, {reg(rs2)}, {imm}"
        elif funct3 == 0x4:
            return f"blt {reg(rs1)}, {reg(rs2)}, {imm}"
        elif funct3 == 0x5:
            return f"bge {reg(rs1)}, {reg(rs2)}, {imm}"
        elif funct3 == 0x6:
            return f"bltu {reg(rs1)}, {reg(rs2)}, {imm}"
        elif funct3 == 0x7:
            return f"bgeu {reg(rs1)}, {reg(rs2)}, {imm}"
    
    # JAL (opcode = 0x6F)
    elif opcode == 0x6F:
        # Extract J-type immediate from instruction
        # JAL encoding: [imm[20]:1][imm[10:1]:10][imm[11]:1][imm[19:12]:8][rd:5][opcode:7]
        bit20 = (instr >> 31) & 0x1
        bits10_1 = (instr >> 21) & 0x3ff
        bit11 = (instr >> 20) & 0x1
        bits19_12 = (instr >> 12) & 0xff
        
        # Reconstruct immediate: [20][19:12][11][10:1][0]
        imm = (bit20 << 20) | (bits19_12 << 12) | (bit11 << 11) | (bits10_1 << 1)
        imm = _sign_extend(imm, 21)
        return f"jal {reg(rd)}, {imm}"
    
    # JALR (opcode = 0x67)
    elif opcode == 0x67:
        imm = _sign_extend((instr >> 20) & 0xFFF, 12)
        if funct3 == 0x0:
            return f"jalr {reg(rd)}, {imm}({reg(rs1)})"
    
    # LUI (opcode = 0x37)
    elif opcode == 0x37:
        imm = instr & 0xFFFFF000
        return f"lui {reg(rd)}, {imm >> 12}"
    
    # AUIPC (opcode = 0x17)
    elif opcode == 0x17:
        imm = instr & 0xFFFFF000
        return f"auipc {reg(rd)}, {imm >> 12}"
    
    # ECALL/EBREAK (opcode = 0x73)
    elif opcode == 0x73:
        if instr == 0x73:
            return "ecall"
        elif instr == 0x100073:
            return "ebreak"
    
    # Unknown instruction
    return f"<unknown: 0x{instr:08x}>"


def _sign_extend(value: int, bits: int) -> int:
    """Sign-extend a value from the given number of bits.
    
    Args:
        value: Unsigned value to sign-extend
        bits: Number of bits in the original value
        
    Returns:
        Sign-extended value as signed integer
    """
    sign_bit = 1 << (bits - 1)
    if value & sign_bit:
        return value - (1 << bits)
    return value


def _reloc_affected_hex_digits(rtype: str) -> set:
    """Return the set of hex-digit indices (0=MSB, 7=LSB of the 8-char
    instruction word) that a given relocation type can modify."""
    return {
        "R_RISCV_HI20":   {0, 1, 2, 3, 4},         # bits 31-12
        "R_RISCV_LO12_I": {0, 1, 2},                # bits 31-20
        "R_RISCV_LO12_S": {0, 1, 5, 6},             # bits 31-25 + 11-7
        "R_RISCV_JAL":    {0, 1, 2, 3, 4},           # bits 31-12
        "R_RISCV_32":     {0, 1, 2, 3, 4, 5, 6, 7},  # full 32-bit word
    }.get(rtype, set(range(8)))  # unknown → highlight all


def _color_hex_digits(instr_word: int, affected: set, color: str, reset: str) -> str:
    """Format an instruction word as 8 hex digits, colouring only *affected* digits."""
    digits = f"{instr_word:08X}"
    parts = []
    in_color = False
    for i, ch in enumerate(digits):
        want = i in affected
        if want and not in_color:
            parts.append(color)
            in_color = True
        elif not want and in_color:
            parts.append(reset)
            in_color = False
        parts.append(ch)
    if in_color:
        parts.append(reset)
    return "".join(parts)


def _color_disasm_immediate(disasm: str, color: str, reset: str) -> str:
    """Colour only the immediate / offset value in a disassembled instruction."""
    # Split "mnemonic op, op, ..." → keep mnemonic + earlier operands green,
    # and selectively colour the numeric immediate in the last operand.
    comma_idx = disasm.rfind(", ")
    if comma_idx == -1:
        return disasm          # no operand to colour (e.g. ecall)

    prefix = disasm[:comma_idx + 2]      # everything up to and including last ", "
    last_op = disasm[comma_idx + 2:]     # e.g. "0", "0(x10)", "42"

    # Memory operand?  "IMM(reg)"  → colour only the IMM part
    paren = last_op.find("(")
    if paren != -1:
        imm_part = last_op[:paren]
        rest = last_op[paren:]
        return f"{prefix}{color}{imm_part}{reset}{rest}"
    else:
        return f"{prefix}{color}{last_op}{reset}"


def show_object_module(obj_module, use_colors: bool = True):
    """Pretty-print an object module produced by the assembler.

    Displays each section (text / data) as address–value pairs, with text
    instructions also showing their disassembly.  Symbols and relocations
    are printed in a compact, readable table.

    Args:
        obj_module: Object module dict (as returned by ``assemble()``).
            Expected keys: ``text``, ``data``, ``symbols``, ``relocations``.
        use_colors: Whether to use ANSI colour codes (default: True).

    Example:
        >>> from assembler import assemble
        >>> from utils import show_object_module
        >>> obj = assemble("addi a0, zero, 42\\necall")
        >>> show_object_module(obj)
    """
    # ANSI helpers
    BOLD   = "\033[1m"  if use_colors else ""
    RESET  = "\033[0m"  if use_colors else ""
    CYAN   = "\033[96m" if use_colors else ""
    GREEN  = "\033[92m" if use_colors else ""
    YELLOW = "\033[93m" if use_colors else ""

    # ── Build relocation lookup keyed by (section, offset) ─
    relocs = obj_module.get("relocations", [])
    text_reloc_map = {}          # offset -> reloc dict
    for r in relocs:
        if r.get("section") == "text":
            text_reloc_map[r["offset"]] = r

    # ── .text section ──────────────────────────────────────
    text_hex = obj_module.get("text", "")
    text_bytes = bytes.fromhex(text_hex) if text_hex else b""

    print(f"\n{BOLD}=== .text section ({len(text_bytes)} bytes) ==={RESET}")
    if text_bytes:
        offset = 0
        while offset + 4 <= len(text_bytes):
            instr_bytes = text_bytes[offset:offset + 4]
            instr_word = int.from_bytes(instr_bytes, byteorder="little")
            disasm = disassemble_rv32i(instr_word)

            reloc = text_reloc_map.get(offset)
            if reloc:
                rtyp = reloc.get("type", "?")
                rsym = reloc.get("symbol", "?")
                affected = _reloc_affected_hex_digits(rtyp)
                hex_colored = _color_hex_digits(instr_word, affected, YELLOW, RESET)
                disasm_colored = _color_disasm_immediate(disasm, YELLOW, RESET)
                print(f"  {CYAN}{offset:08X}{RESET}: {hex_colored}  {GREEN}{disasm_colored}{RESET}"
                      f"  {YELLOW}<- {rtyp} {rsym}{RESET}")
            else:
                print(f"  {CYAN}{offset:08X}{RESET}: {instr_word:08X}  {GREEN}{disasm}{RESET}")
            offset += 4
        # trailing bytes that don't form a full instruction
        if offset < len(text_bytes):
            remaining = text_bytes[offset:]
            hex_str = " ".join(f"{b:02X}" for b in remaining)
            print(f"  {CYAN}{offset:08X}{RESET}: {hex_str}  <incomplete>")
    else:
        print("  (empty)")

    # ── .data section ──────────────────────────────────────
    data_hex = obj_module.get("data", "")
    data_bytes = bytes.fromhex(data_hex) if data_hex else b""

    print(f"\n{BOLD}=== .data section ({len(data_bytes)} bytes) ==={RESET}")
    if data_bytes:
        # Print data in rows of up to 16 bytes
        ROW = 16
        for row_start in range(0, len(data_bytes), ROW):
            row = data_bytes[row_start:row_start + ROW]
            hex_str = " ".join(f"{b:02X}" for b in row)
            ascii_str = "".join(chr(b) if 0x20 <= b < 0x7F else "." for b in row)
            print(f"  {CYAN}{row_start:08X}{RESET}: {hex_str:<{ROW * 3 - 1}}  |{ascii_str}|")
    else:
        print("  (empty)")

    # ── Symbols ────────────────────────────────────────────
    symbols = obj_module.get("symbols", {})
    print(f"\n{BOLD}=== Symbols ({len(symbols)}) ==={RESET}")
    if symbols:
        # Column headers
        print(f"  {'Name':<20} {'Section':<8} {'Offset':<12} {'Scope'}")
        print(f"  {'-'*20} {'-'*8} {'-'*12} {'-'*8}")
        for name, info in sorted(symbols.items(), key=lambda kv: (kv[1]["section"], kv[1]["offset"])):
            section = info["section"]
            offset  = info["offset"]
            scope   = f"{YELLOW}global{RESET}" if info.get("global", False) else "local"
            print(f"  {name:<20} {section:<8} {offset:08X}     {scope}")
    else:
        print("  (none)")

    # ── Relocations ────────────────────────────────────────
    relocs = obj_module.get("relocations", [])
    print(f"\n{BOLD}=== Relocations ({len(relocs)}) ==={RESET}")
    if relocs:
        print(f"  {'Section':<8} {'Offset':<12} {'Type':<20} {'Symbol'}")
        print(f"  {'-'*8} {'-'*12} {'-'*20} {'-'*20}")
        for r in relocs:
            sec  = r.get("section", "?")
            off  = r.get("offset", 0)
            rtyp = r.get("type", "?")
            sym  = r.get("symbol", "?")
            print(f"  {sec:<8} {off:08X}     {YELLOW}{rtyp:<20}{RESET} {sym}")
    else:
        print("  (none)")
    print()


def show_executable(executable, use_colors: bool = True):
    """Pretty-print a linked executable module produced by the linker.

    Displays each section (text / data) at its final virtual address, with
    text instructions also showing their disassembly.  Applied relocations
    are highlighted in the text listing, and the symbol table and full
    relocation log are printed.

    Args:
        executable: Linked executable dict (as returned by ``link()``).
            Expected keys: ``text``, ``data``, ``text_base``, ``data_base``,
            ``symbols``, ``relocation_log``.
        use_colors: Whether to use ANSI colour codes (default: True).

    Example:
        >>> from assembler import assemble
        >>> from linker import link
        >>> from utils import show_executable
        >>> obj = assemble("main: addi a0, zero, 42\\necall")
        >>> exe = link([obj])
        >>> show_executable(exe)
    """
    # ANSI helpers
    BOLD   = "\033[1m"  if use_colors else ""
    RESET  = "\033[0m"  if use_colors else ""
    CYAN   = "\033[96m" if use_colors else ""
    GREEN  = "\033[92m" if use_colors else ""
    YELLOW = "\033[93m" if use_colors else ""

    text_base = int(executable.get("text_base", "0x0"), 16)
    data_base = int(executable.get("data_base", "0x0"), 16)

    # ── Build relocation lookup keyed by final address ─────
    reloc_log = executable.get("relocation_log", [])
    text_reloc_map = {}          # virtual address -> reloc entry
    for r in reloc_log:
        addr = r.get("address")
        if addr is not None:
            text_reloc_map[addr] = r

    # ── .text section ──────────────────────────────────────
    text_hex = executable.get("text", "")
    text_bytes = bytes.fromhex(text_hex) if text_hex else b""

    print(f"\n{BOLD}=== .text section ({len(text_bytes)} bytes, "
          f"base = 0x{text_base:08X}) ==={RESET}")
    if text_bytes:
        offset = 0
        while offset + 4 <= len(text_bytes):
            vaddr = text_base + offset
            instr_bytes = text_bytes[offset:offset + 4]
            instr_word = int.from_bytes(instr_bytes, byteorder="little")
            disasm = disassemble_rv32i(instr_word)

            reloc = text_reloc_map.get(vaddr)
            if reloc:
                rtyp = reloc.get("type", "?")
                rsym = reloc.get("symbol", "?")
                resolved = reloc.get("resolved_to", "?")
                affected = _reloc_affected_hex_digits(rtyp)
                hex_colored = _color_hex_digits(instr_word, affected, YELLOW, RESET)
                disasm_colored = _color_disasm_immediate(disasm, YELLOW, RESET)
                print(f"  {CYAN}{vaddr:08X}{RESET}: {hex_colored}  {GREEN}{disasm_colored}{RESET}"
                      f"  {YELLOW}<- {rtyp} {rsym} ({resolved}){RESET}")
            else:
                print(f"  {CYAN}{vaddr:08X}{RESET}: {instr_word:08X}  {GREEN}{disasm}{RESET}")
            offset += 4
        # trailing bytes
        if offset < len(text_bytes):
            vaddr = text_base + offset
            remaining = text_bytes[offset:]
            hex_str = " ".join(f"{b:02X}" for b in remaining)
            print(f"  {CYAN}{vaddr:08X}{RESET}: {hex_str}  <incomplete>")
    else:
        print("  (empty)")

    # ── .data section ──────────────────────────────────────
    data_hex = executable.get("data", "")
    data_bytes = bytes.fromhex(data_hex) if data_hex else b""

    print(f"\n{BOLD}=== .data section ({len(data_bytes)} bytes, "
          f"base = 0x{data_base:08X}) ==={RESET}")
    if data_bytes:
        ROW = 16
        for row_start in range(0, len(data_bytes), ROW):
            vaddr = data_base + row_start
            row = data_bytes[row_start:row_start + ROW]
            hex_str = " ".join(f"{b:02X}" for b in row)
            ascii_str = "".join(chr(b) if 0x20 <= b < 0x7F else "." for b in row)
            print(f"  {CYAN}{vaddr:08X}{RESET}: {hex_str:<{ROW * 3 - 1}}  |{ascii_str}|")
    else:
        print("  (empty)")

    # ── Symbols ────────────────────────────────────────────
    symbols = executable.get("symbols", {})
    print(f"\n{BOLD}=== Symbols ({len(symbols)}) ==={RESET}")
    if symbols:
        print(f"  {'Name':<20} {'Address'}")
        print(f"  {'-'*20} {'-'*12}")
        for name, addr_hex in sorted(symbols.items(), key=lambda kv: int(kv[1], 16)):
            print(f"  {name:<20} {CYAN}{int(addr_hex, 16):08X}{RESET}")
    else:
        print("  (none)")

    # ── Applied Relocations ────────────────────────────────
    print(f"\n{BOLD}=== Applied Relocations ({len(reloc_log)}) ==={RESET}")
    if reloc_log:
        print(f"  {'Address':<12} {'Type':<20} {'Symbol':<16} {'Resolved To'}")
        print(f"  {'-'*12} {'-'*20} {'-'*16} {'-'*12}")
        for r in reloc_log:
            addr = r.get("address", 0)
            rtyp = r.get("type", "?")
            sym  = r.get("symbol", "?")
            resolved = r.get("resolved_to", "?")
            print(f"  {addr:08X}     {YELLOW}{rtyp:<20}{RESET} {sym:<16} {CYAN}{resolved}{RESET}")
    else:
        print("  (none)")
    print()

def export_elf(linked: Dict[str, Any], output_path: str) -> None:
    """Export linked executable as ELF32 RISC-V binary.
    
    Creates a complete ELF executable suitable for qemu-riscv32 with:
    - ELF header with _start as entry point
    - Two PT_LOAD program headers (text read-execute, data read-write)
    - Section headers: .text, .data, and .shstrtab
    - Proper page alignment (4KB boundaries) for segment mapping
    
    The generated ELF can be:
    - Executed with qemu-riscv32
    - Disassembled with objdump (e.g., riscv32-unknown-linux-gnu-objdump -d)
    - Analyzed with readelf
    
    Args:
        linked: Output from link() function containing text/data sections,
                symbols, and base addresses
        output_path: Path to write ELF file
    
    Note:
        Requires _start symbol in the global symbol table.
        Text and data sections are placed at page-aligned file offsets
        matching their virtual addresses modulo page size.
    """
    # Parse addresses
    text_base = int(linked["text_base"], 16)
    # Defensive default only: link() always provides data_base.
    data_base = int(linked.get("data_base", "0x00020000"), 16)
    
    # Get entry point from _start symbol
    symbols = linked["symbols"]
    if "_start" not in symbols:
        raise ValueError("Missing _start symbol (required as entry point)")
    entry_point = int(symbols["_start"], 16)
    
    # Get section data
    text_data = bytes.fromhex(linked["text"])
    # Defensive default only: link() always provides data.
    data_hex = linked.get("data", "")
    data_data = bytes.fromhex(data_hex)
    
    # ELF constants
    EI_MAG = b"\x7fELF"
    EI_CLASS = 1  # ELFCLASS32
    EI_DATA = 1   # ELFDATA2LSB (little-endian)
    EI_VERSION = 1
    EI_OSABI = 0  # ELFOSABI_NONE
    EI_ABIVERSION = 0
    
    E_TYPE = 2    # ET_EXEC (executable)
    E_MACHINE = 243  # EM_RISCV
    E_VERSION = 1
    
    # Program header info
    PT_LOAD = 1
    PF_X = 1  # Execute
    PF_W = 2  # Write
    PF_R = 4  # Read
    
    # Layout: ELF header (52 bytes) + 2 program headers (32 bytes each) = 116 bytes
    ELF_HEADER_SIZE = 52
    PHDR_SIZE = 32
    NUM_PHDRS = 2
    PHDR_OFFSET = ELF_HEADER_SIZE
    
    # Use simple page-aligned layout:
    # - Text at file offset 0x1000, maps to vaddr text_base (0x10000)
    # - Data at the next page boundary after text, maps to vaddr data_base (0x20000)
    PAGE_SIZE = 0x1000
    
    text_file_offset = PAGE_SIZE
    data_file_offset = text_file_offset + len(text_data)
    
    # Round up data offset to page boundary for proper segment alignment
    data_file_offset = ((data_file_offset + PAGE_SIZE - 1) // PAGE_SIZE) * PAGE_SIZE
    
    # Build ELF header (52 bytes for 32-bit)
    elf_header = bytearray(52)
    
    # e_ident[16]
    elf_header[0:4] = EI_MAG
    elf_header[4] = EI_CLASS
    elf_header[5] = EI_DATA
    elf_header[6] = EI_VERSION
    elf_header[7] = EI_OSABI
    elf_header[8] = EI_ABIVERSION
    # e_ident[9:16] = padding (zeros)
    
    # Rest of ELF header
    struct.pack_into("<H", elf_header, 16, E_TYPE)       # e_type
    struct.pack_into("<H", elf_header, 18, E_MACHINE)    # e_machine
    struct.pack_into("<I", elf_header, 20, E_VERSION)    # e_version
    struct.pack_into("<I", elf_header, 24, entry_point)  # e_entry
    struct.pack_into("<I", elf_header, 28, PHDR_OFFSET)  # e_phoff
    struct.pack_into("<I", elf_header, 32, 0)            # e_shoff (placeholder, patched below)
    struct.pack_into("<I", elf_header, 36, 0)            # e_flags
    struct.pack_into("<H", elf_header, 40, ELF_HEADER_SIZE)  # e_ehsize
    struct.pack_into("<H", elf_header, 42, PHDR_SIZE)    # e_phentsize
    struct.pack_into("<H", elf_header, 44, NUM_PHDRS)    # e_phnum
    struct.pack_into("<H", elf_header, 46, 0)            # e_shentsize (placeholder, patched below)
    struct.pack_into("<H", elf_header, 48, 0)            # e_shnum (placeholder, patched below)
    struct.pack_into("<H", elf_header, 50, 0)            # e_shstrndx (placeholder, patched below)
    
    # Build program headers
    phdrs = bytearray(PHDR_SIZE * NUM_PHDRS)
    
    # Text segment (PT_LOAD, RX) - simple mapping
    struct.pack_into("<I", phdrs, 0, PT_LOAD)               # p_type
    struct.pack_into("<I", phdrs, 4, text_file_offset)      # p_offset
    struct.pack_into("<I", phdrs, 8, text_base)             # p_vaddr
    struct.pack_into("<I", phdrs, 12, text_base)            # p_paddr
    struct.pack_into("<I", phdrs, 16, len(text_data))       # p_filesz
    struct.pack_into("<I", phdrs, 20, len(text_data))       # p_memsz
    struct.pack_into("<I", phdrs, 24, PF_R | PF_X)          # p_flags
    struct.pack_into("<I", phdrs, 28, PAGE_SIZE)            # p_align
    
    # Data segment (PT_LOAD, RW)
    struct.pack_into("<I", phdrs, 32, PT_LOAD)              # p_type
    struct.pack_into("<I", phdrs, 36, data_file_offset)     # p_offset
    struct.pack_into("<I", phdrs, 40, data_base)            # p_vaddr
    struct.pack_into("<I", phdrs, 44, data_base)            # p_paddr
    struct.pack_into("<I", phdrs, 48, len(data_data))       # p_filesz
    struct.pack_into("<I", phdrs, 52, len(data_data))       # p_memsz
    struct.pack_into("<I", phdrs, 56, PF_R | PF_W)          # p_flags
    struct.pack_into("<I", phdrs, 60, PAGE_SIZE)            # p_align
    
    # Build section header string table (.shstrtab).
    # ELF string tables are concatenated NUL-terminated strings; each
    # section header references its name by byte-offset into this table.
    shstrtab = b"\x00"           # index 0: mandatory empty string
    shstrtab_name_idx = len(shstrtab)  # → 1
    shstrtab += b".shstrtab\x00"
    text_name_idx = len(shstrtab)      # offset where ".text" begins
    shstrtab += b".text\x00"
    data_name_idx = len(shstrtab)      # offset where ".data" begins
    shstrtab += b".data\x00"
    
    # Assemble file with sections
    elf_data = bytearray()
    elf_data.extend(elf_header)
    elf_data.extend(phdrs)
    
    # Pad to text_file_offset
    while len(elf_data) < text_file_offset:
        elf_data.append(0)
    
    # Add text section
    elf_data.extend(text_data)
    
    # Pad to data_file_offset
    while len(elf_data) < data_file_offset:
        elf_data.append(0)
    
    # Add data section
    elf_data.extend(data_data)
    
    # Add section header string table
    shstrtab_offset = len(elf_data)
    elf_data.extend(shstrtab)
    
    # Build section headers (40 bytes each for ELF32)
    # Section 0: NULL section (required)
    # Section 1: .text
    # Section 2: .data  
    # Section 3: .shstrtab
    SHDR_SIZE = 40
    NUM_SECTIONS = 4
    shoff = len(elf_data)
    
    shdrs = bytearray(SHDR_SIZE * NUM_SECTIONS)
    
    # Section 0: NULL (all zeros)
    # (already zeroed)
    
    # Section 1: .text
    SHT_PROGBITS = 1
    SHF_ALLOC = 0x2
    SHF_EXECINSTR = 0x4
    off = 1 * SHDR_SIZE
    struct.pack_into("<I", shdrs, off + 0, text_name_idx)           # sh_name
    struct.pack_into("<I", shdrs, off + 4, SHT_PROGBITS)            # sh_type
    struct.pack_into("<I", shdrs, off + 8, SHF_ALLOC | SHF_EXECINSTR)  # sh_flags
    struct.pack_into("<I", shdrs, off + 12, text_base)              # sh_addr
    struct.pack_into("<I", shdrs, off + 16, text_file_offset)       # sh_offset
    struct.pack_into("<I", shdrs, off + 20, len(text_data))         # sh_size
    struct.pack_into("<I", shdrs, off + 24, 0)                      # sh_link
    struct.pack_into("<I", shdrs, off + 28, 0)                      # sh_info
    struct.pack_into("<I", shdrs, off + 32, 4)                      # sh_addralign
    struct.pack_into("<I", shdrs, off + 36, 0)                      # sh_entsize
    
    # Section 2: .data
    SHF_WRITE = 0x1
    off = 2 * SHDR_SIZE
    struct.pack_into("<I", shdrs, off + 0, data_name_idx)           # sh_name
    struct.pack_into("<I", shdrs, off + 4, SHT_PROGBITS)            # sh_type
    struct.pack_into("<I", shdrs, off + 8, SHF_ALLOC | SHF_WRITE)   # sh_flags
    struct.pack_into("<I", shdrs, off + 12, data_base)              # sh_addr
    struct.pack_into("<I", shdrs, off + 16, data_file_offset)       # sh_offset
    struct.pack_into("<I", shdrs, off + 20, len(data_data))         # sh_size
    struct.pack_into("<I", shdrs, off + 24, 0)                      # sh_link
    struct.pack_into("<I", shdrs, off + 28, 0)                      # sh_info
    struct.pack_into("<I", shdrs, off + 32, 4)                      # sh_addralign
    struct.pack_into("<I", shdrs, off + 36, 0)                      # sh_entsize
    
    # Section 3: .shstrtab
    SHT_STRTAB = 3
    off = 3 * SHDR_SIZE
    struct.pack_into("<I", shdrs, off + 0, shstrtab_name_idx)      # sh_name
    struct.pack_into("<I", shdrs, off + 4, SHT_STRTAB)             # sh_type
    struct.pack_into("<I", shdrs, off + 8, 0)                      # sh_flags
    struct.pack_into("<I", shdrs, off + 12, 0)                     # sh_addr
    struct.pack_into("<I", shdrs, off + 16, shstrtab_offset)       # sh_offset
    struct.pack_into("<I", shdrs, off + 20, len(shstrtab))         # sh_size
    struct.pack_into("<I", shdrs, off + 24, 0)                     # sh_link
    struct.pack_into("<I", shdrs, off + 28, 0)                     # sh_info
    struct.pack_into("<I", shdrs, off + 32, 1)                     # sh_addralign
    struct.pack_into("<I", shdrs, off + 36, 0)                     # sh_entsize
    
    # Append section headers
    elf_data.extend(shdrs)
    
    # Update ELF header with section header info
    struct.pack_into("<I", elf_data, 32, shoff)              # e_shoff
    struct.pack_into("<H", elf_data, 46, SHDR_SIZE)          # e_shentsize
    struct.pack_into("<H", elf_data, 48, NUM_SECTIONS)       # e_shnum
    struct.pack_into("<H", elf_data, 50, 3)                  # e_shstrndx (index of .shstrtab)
    
    # Write to file and make executable
    with open(output_path, "wb") as f:
        f.write(elf_data)
    # Add execute permission bits (owner/group/others)
    st = os.stat(output_path).st_mode
    os.chmod(output_path, st | 0o111)

def load_qemu(linked: Dict[str, Any], qemu_path: str | None = None) -> int:
    """Load the linked executable into a RISC-V runner for execution.

    Args:
        linked: Output from link() function containing text/data sections,
                symbols, and base addresses
        qemu_path: Path to the runner executable.  When omitted the value is
                   taken from ``toolchain_config.riscv32_runner()`` (which
                   reads the ``CA_RISCV32_RUNNER`` environment variable), or
                   falls back to ``qemu-riscv32``.
    """
    import subprocess
    import tempfile

    if qemu_path is None:
        try:
            import toolchain_config
            runner = toolchain_config.riscv32_runner()
        except ImportError:
            runner = ["qemu-riscv32"]
    else:
        runner = [qemu_path]

    # Export to a temporary ELF file
    with tempfile.NamedTemporaryFile(suffix=".elf") as temp_elf:
        export_elf(linked, temp_elf.name)

        # Launch the runner with the temporary ELF
        return subprocess.run(runner + [temp_elf.name]).returncode
