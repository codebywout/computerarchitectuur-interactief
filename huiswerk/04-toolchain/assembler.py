#!/usr/bin/env python3
#
# EXERCISE: add support for the `.word` directive to the assembler.
# The objective of this exercise is to extend the directive handling in this
# two-pass assembler so that `.word` can emit 32-bit data values and create
# relocations for symbolic operands.
#
# Numeric operands should be emitted as little-endian 32-bit words. Symbolic
# operands should emit a placeholder word and a relocation entry so the linker
# can patch the final address later.
#
"""A tiny (didactic) two-pass RISC-V assembler.

This module implements a straightforward two-pass assembler used for
teaching:

Pass 1 (layout)
    Scan the source to compute the size of each line and assign
    addresses to labels.

Pass 2 (emit)
    Encode instructions and data into bytes, and record relocations for
    symbolic (label) operands so the linker can patch their final addresses.

The assembler builds a small JSON 'object module' (text/data hex,
symbols, relocations) that is consumed by the didactic linker.

Supported instruction subset (RV32I + M-extension multiply/divide):

    R-type:  add, sub, and, or, xor, mul, div, rem, slt, sll, srl, sra
    I-type:  addi, lw, lb, jalr, slli, srli, srai
    S-type:  sw, sb
    B-type:  beq
    J-type:  jal
    System:  ecall
    Pseudo:  la, li, mv, ret, call, j, neg

Directives: .text, .data, .global, .extern, .zero, .word
"""

import struct
import sys
from typing import List, Optional, Tuple, Dict, Set

# ------------------------------------------------------------
# Register table with ABI names
# ------------------------------------------------------------
REGISTERS = {
    **{f"x{i}": i for i in range(32)},
    "zero": 0,
    "ra": 1,
    "sp": 2,
    "gp": 3,
    "tp": 4,
    "t0": 5, "t1": 6, "t2": 7,
    "s0": 8, "fp": 8,
    "s1": 9,
    "a0": 10, "a1": 11, "a2": 12, "a3": 13,
    "a4": 14, "a5": 15, "a6": 16, "a7": 17,
    "s2": 18, "s3": 19, "s4": 20, "s5": 21,
    "s6": 22, "s7": 23, "s8": 24, "s9": 25,
    "s10": 26, "s11": 27,
    "t3": 28, "t4": 29, "t5": 30, "t6": 31,
}

# ------------------------------------------------------------
# RISC-V Opcodes
# ------------------------------------------------------------
OP_LOAD = 0x03
OP_IMM = 0x13
OP_AUIPC = 0x17
OP_STORE = 0x23
OP_REG = 0x33
OP_LUI = 0x37
OP_BRANCH = 0x63
OP_JALR = 0x67
OP_JAL = 0x6f
OP_SYSTEM = 0x73

def parse_reg(tok: str) -> int:
    if tok not in REGISTERS:
        raise ValueError(f"Unknown register: {tok}")
    return REGISTERS[tok]

def parse_imm(tok: str) -> int:
    try:
        if tok.startswith(("0x", "-0x")):
            return int(tok, 16)
        return int(tok)
    except ValueError:
        raise ValueError(f"expected a number, got: '{tok}'") from None

def strip_comment(line: str) -> str:
    return line.split("#", 1)[0].strip()

def split_inline_label(raw: str) -> Tuple[str | None, str]:
    """Split `label: rest` (if present) and return (label_or_None, rest)."""
    if ":" not in raw:
        return None, raw
    label_part, rest = raw.split(":", 1)
    label = label_part.strip()
    # Keep label parsing deliberately simple: `name:` with no whitespace.
    if not label or any(ch.isspace() for ch in label):
        return None, raw
    return label, rest.strip()

def tokenize(raw: str) -> List[str]:
    """Turn `add a0, a1, a2` into ["add","a0","a1","a2"]."""
    return raw.replace(",", " ").split()

# ------------------------------------------------------------
# Encoding helpers (pure bit-twiddling, no reloc logic here)
# ------------------------------------------------------------
def enc_r(f7, rs2, rs1, f3, rd, opc):
    """R-type: [funct7:7][rs2:5][rs1:5][funct3:3][rd:5][opcode:7]"""
    return (
        (f7 & 0x7f) << 25 |
        (rs2 & 0x1f) << 20 |
        (rs1 & 0x1f) << 15 |
        (f3 & 0x7)  << 12 |
        (rd & 0x1f) << 7  |
        (opc & 0x7f)
    )

def enc_i(imm, rs1, f3, rd, opc):
    """I-type: [imm:12][rs1:5][funct3:3][rd:5][opcode:7]"""
    if not -2048 <= imm <= 2047:
        raise ValueError(f"immediate {imm} does not fit in 12 bits (range -2048..2047)")
    imm &= 0xfff
    return (
        (imm & 0xfff) << 20 |
        (rs1 & 0x1f) << 15 |
        (f3 & 0x7)  << 12 |
        (rd & 0x1f) << 7  |
        (opc & 0x7f)
    )

def enc_u(imm, rd, opc):
    """U-type: [imm[31:12]:20][rd:5][opcode:7]"""
    imm &= 0xfffff000
    return (
        imm |
        (rd & 0x1f) << 7 |
        (opc & 0x7f)
    )

def enc_s(imm, rs2, rs1, f3, opc):
    """S-type: [imm[11:5]:7][rs2:5][rs1:5][funct3:3][imm[4:0]:5][opcode:7]"""
    if not -2048 <= imm <= 2047:
        raise ValueError(f"immediate {imm} does not fit in 12 bits (range -2048..2047)")
    imm &= 0xfff
    imm11_5 = (imm >> 5) & 0x7f
    imm4_0 = imm & 0x1f
    return (
        (imm11_5 & 0x7f) << 25 |
        (rs2 & 0x1f) << 20 |
        (rs1 & 0x1f) << 15 |
        (f3 & 0x7) << 12 |
        (imm4_0 & 0x1f) << 7 |
        (opc & 0x7f)
    )

def enc_j(imm, rd, opc):
    """J-type: [imm[20]:1][imm[10:1]:10][imm[11]:1][imm[19:12]:8][rd:5][opcode:7]"""
    if imm % 2:
        raise ValueError(f"jump offset {imm} is odd — jump targets must be even")
    if not -(1 << 20) <= imm <= (1 << 20) - 1:
        raise ValueError(f"jump offset {imm} does not fit in 21 bits (range ±1 MiB)")
    imm &= 0x1fffff
    bit20 = (imm >> 20) & 0x1
    bits10_1 = (imm >> 1) & 0x3ff
    bit11 = (imm >> 11) & 0x1
    bits19_12 = (imm >> 12) & 0xff
    return (
        (bit20 << 31) |
        (bits19_12 << 12) |
        (bit11 << 20) |
        (bits10_1 << 21) |
        (rd & 0x1f) << 7 |
        (opc & 0x7f)
    )

def enc_b(imm, rs2, rs1, f3, opc):
    """B-type: [imm[12]:1][imm[10:5]:6][rs2:5][rs1:5][funct3:3][imm[4:1]:4][imm[11]:1][opcode:7]"""
    if imm % 2:
        raise ValueError(f"branch offset {imm} is odd — branch targets must be even")
    if not -4096 <= imm <= 4095:
        raise ValueError(f"branch offset {imm} does not fit in 13 bits (range -4096..4095)")
    imm &= 0x1fff
    bit12 = (imm >> 12) & 0x1
    bits10_5 = (imm >> 5) & 0x3f
    bits4_1 = (imm >> 1) & 0xf
    bit11 = (imm >> 11) & 0x1
    return (
        (bit12 << 31) |
        (bits10_5 << 25) |
        (rs2 & 0x1f) << 20 |
        (rs1 & 0x1f) << 15 |
        (f3 & 0x7) << 12 |
        (bits4_1 << 8) |
        (bit11 << 7) |
        (opc & 0x7f)
    )

def parse_mem_operand(tok: str) -> Tuple[int, int]:
    # Parses imm(rs1) with optional imm (defaults to 0)
    if "(" not in tok or not tok.endswith(")"):
        raise ValueError(f"Bad memory operand: {tok}")
    imm_str, reg_str = tok[:-1].split("(", 1)
    imm = parse_imm(imm_str) if imm_str else 0
    rs1 = parse_reg(reg_str)
    return imm, rs1

# ------------------------------------------------------------
# Section state management
# ------------------------------------------------------------
class SectionState:
    """Manages current section and addresses for both .text and .data."""
    def __init__(self):
        self.current = "text"
        self.addrs = {"text": 0, "data": 0}
    
    def addr(self) -> int:
        """Get current address in active section."""
        return self.addrs[self.current]
    
    def advance(self, n: int):
        """Advance address in current section by n bytes."""
        self.addrs[self.current] += n
    
    def set_section(self, name: str):
        """Switch to a different section."""
        self.current = name

def parse_directive(d: str, parts: List[str]):
    """Parse a directive and return (action, data) tuple.
    
    Returns:
        (action, data) where action is one of:
        - "switch_section": data is section name ("text" or "data")
        - "extern": data is symbol name
        - "global": data is symbol name
        - "zero": data is number of bytes
        - "word": data is list of operands to emit as 32-bit words
    """
    arg = parts[1] if len(parts) > 1 else None
    
    if d == ".text":
        return ("switch_section", "text")
    if d == ".data":
        return ("switch_section", "data")
    if d == ".extern":
        if arg is None or len(parts) != 2:
            raise ValueError(".extern requires exactly one symbol name")
        return ("extern", arg)
    if d == ".global":
        if arg is None or len(parts) != 2:
            raise ValueError(".global requires exactly one symbol name")
        return ("global", arg)
    if d == ".zero":
        if arg is None or len(parts) != 2:
            raise ValueError(".zero requires exactly one size argument")
        n = parse_imm(arg)
        if n < 0:
            raise ValueError(".zero size must be non-negative")
        return ("zero", n)
    if d == ".word":
        if len(parts) < 2:
            raise ValueError(".word requires at least one operand")
        return ("word", parts[1:])
    raise ValueError(f"Unknown directive: {d}")

# ------------------------------------------------------------
# Instruction dispatch table
# ------------------------------------------------------------
class InstructionSpec:
    """Specification for one machine instruction's encoding.

    Attributes:
        fmt:     Format letter — "R", "I", "S", "B", or "J".
                 Determines which ``enc_*`` helper is used.
        opcode:  7-bit opcode field (bits [6:0] of the instruction word).
        funct3:  3-bit function field (bits [14:12]); None for formats
                 that lack it (U/J).
        funct7:  7-bit function field (bits [31:25]); only used by R-type
                 to distinguish e.g. ADD vs SUB.

    The dispatch tables below (``R_TYPE_INSTRUCTIONS``, etc.) map each
    mnemonic to an ``InstructionSpec`` so that ``emit_inst`` can encode
    any supported instruction generically.
    """
    def __init__(self, fmt, opcode, funct3=None, funct7=None):
        self.fmt = fmt
        self.opcode = opcode
        self.funct3 = funct3
        self.funct7 = funct7

# R-type instructions: add, sub, and, or, xor, mul, div, rem, slt, sll, srl, sra
R_TYPE_INSTRUCTIONS = {
    "add": InstructionSpec("R", OP_REG, funct3=0x0, funct7=0x00),
    "sub": InstructionSpec("R", OP_REG, funct3=0x0, funct7=0x20),
    "and": InstructionSpec("R", OP_REG, funct3=0x7, funct7=0x00),
    "or": InstructionSpec("R", OP_REG, funct3=0x6, funct7=0x00),
    "xor": InstructionSpec("R", OP_REG, funct3=0x4, funct7=0x00),
    "mul": InstructionSpec("R", OP_REG, funct3=0x0, funct7=0x01),
    "div": InstructionSpec("R", OP_REG, funct3=0x4, funct7=0x01),
    "rem": InstructionSpec("R", OP_REG, funct3=0x6, funct7=0x01),
    "slt": InstructionSpec("R", OP_REG, funct3=0x2, funct7=0x00),
    "sll": InstructionSpec("R", OP_REG, funct3=0x1, funct7=0x00),
    "srl": InstructionSpec("R", OP_REG, funct3=0x5, funct7=0x00),
    "sra": InstructionSpec("R", OP_REG, funct3=0x5, funct7=0x20),
}

# I-type instructions: addi, lw, lb, jalr, slli, srli, srai
I_TYPE_INSTRUCTIONS = {
    "addi": InstructionSpec("I", OP_IMM, funct3=0x0),
    "lw": InstructionSpec("I", OP_LOAD, funct3=0x2),
    "lb": InstructionSpec("I", OP_LOAD, funct3=0x0),
    "jalr": InstructionSpec("I", OP_JALR, funct3=0x0),
    "slli": InstructionSpec("I", OP_IMM, funct3=0x1),
    "srli": InstructionSpec("I", OP_IMM, funct3=0x5),
    "srai": InstructionSpec("I", OP_IMM, funct3=0x5),
}

# S-type instructions: sw, sb
S_TYPE_INSTRUCTIONS = {
    "sw": InstructionSpec("S", OP_STORE, funct3=0x2),
    "sb": InstructionSpec("S", OP_STORE, funct3=0x0),
}

# B-type instructions: beq
B_TYPE_INSTRUCTIONS = {
    "beq": InstructionSpec("B", OP_BRANCH, funct3=0x0),
}

# J-type instructions: jal
J_TYPE_INSTRUCTIONS = {
    "jal": InstructionSpec("J", OP_JAL),
}

# Combine all base instructions
BASE_INSTRUCTIONS = {
    **R_TYPE_INSTRUCTIONS,
    **I_TYPE_INSTRUCTIONS,
    **S_TYPE_INSTRUCTIONS,
    **B_TYPE_INSTRUCTIONS,
    **J_TYPE_INSTRUCTIONS,
    "ecall": InstructionSpec("I", OP_SYSTEM, funct3=0x0),
}

# Pseudo-instructions (handled specially)
PSEUDO_INSTRUCTIONS = {
    "la", "li", "mv", "ret", "call", "j", "neg",
}

# All supported instructions
ALL_INSTRUCTIONS = set(BASE_INSTRUCTIONS.keys()) | PSEUDO_INSTRUCTIONS

# ------------------------------------------------------------
# Two-pass assembly
# ------------------------------------------------------------
def first_pass(src: str):
    """Pass 1: compute label addresses and instruction sizes.
    
    This pass determines how many bytes each instruction/directive occupies:
    - Most instructions: 4 bytes
    - Pseudo ``la``: 8 bytes (expands to LUI + ADDI)
    - Pseudo ``li``: 4 or 8 bytes (ADDI alone, or LUI + ADDI for large immediates)
    - Directives: .zero → N bytes of zero-fill, .word → 4 bytes per operand
    
    Returns:
        labels_text:  dict mapping label name → offset in .text section
        labels_data:  dict mapping label name → offset in .data section
        externs:      set of symbols declared via ``.extern``
        globals_:    set of symbols declared via ``.global``
        lines:        original source lines (passed through to pass 2)
    """
    labels_text: Dict[str, int] = {}
    labels_data: Dict[str, int] = {}
    externs: Set[str] = set()
    globals_: Set[str] = set()

    lines = src.splitlines()
    state = SectionState()

    def add_label(name: str):
        # A single symbol table is built from both sections, so a name may be
        # defined in only one of them — otherwise one definition silently wins.
        if name in labels_text:
            raise ValueError(f"Duplicate label (already defined in .text): {name}")
        if name in labels_data:
            raise ValueError(f"Duplicate label (already defined in .data): {name}")
        if state.current == "text":
            labels_text[name] = state.addr()
        else:
            labels_data[name] = state.addr()

    for lineno, line in enumerate(lines, start=1):
        raw = strip_comment(line)
        if not raw:
            continue

        try:
            # Allow `label:` and `label: instruction/directive`.
            while True:
                label, rest = split_inline_label(raw)
                if label is None:
                    break
                add_label(label)
                raw = rest
                if not raw:
                    break
            if not raw:
                continue

            if raw.startswith("."):
                parts = tokenize(raw)
                d = parts[0]
                action, directive_data = parse_directive(d, parts)
                
                if action == "switch_section":
                    state.set_section(directive_data)
                elif action == "extern":
                    externs.add(directive_data)
                elif action == "global":
                    globals_.add(directive_data)
                elif action == "zero":
                    state.advance(directive_data)
                # TODO: account for the size of `.word` directives in pass 1
                elif action == "word":
                    raise ValueError(".word directive not implemented yet in first_pass (account for its size)")
                continue

            parts = tokenize(raw)
            m = parts[0]
            ops = parts[1:]

            # Handle pseudo-instructions with variable size
            if m == "la":
                # always expands to LUI+ADDI
                state.advance(8)
                continue

            if m == "li":
                if len(ops) != 2:
                    raise ValueError("li expects 2 operands: li rd, imm")
                imm = parse_imm(ops[1])
                imm32 = imm & 0xffffffff
                signed = imm32 - 0x100000000 if imm32 & 0x80000000 else imm32
                size = 4 if -2048 <= signed <= 2047 else 8
                state.advance(size)
                continue

            # Check if instruction is supported
            if m not in ALL_INSTRUCTIONS:
                raise ValueError(f"Unsupported instruction: {m}")

            # All other instructions (including pseudo) are 4 bytes
            state.advance(4)

        except ValueError as e:
            raise ValueError(f"{lineno}: {e}") from None
        except IndexError:
            raise ValueError(f"{lineno}: missing or malformed operands in: '{raw}'") from None

    return labels_text, labels_data, externs, globals_, lines


def second_pass(lines, labels_text, labels_data, externs):
    """Pass 2: emit machine code bytes and record relocations.

    Walks every source line a second time.  For each instruction the
    pass selects the right emitter:

    1. **Pseudo-instructions** (``la``, ``li``, ``mv``, etc.) are
       expanded by dedicated local helpers.
    2. **Base instructions** are dispatched through ``emit_inst``,
       which reads the ``InstructionSpec`` tables and calls the
       matching ``enc_*`` encoder.
    3. **Directives** (``.text``, ``.data``, ``.zero``) switch
       the active section or emit zero-fill bytes.

    When an operand refers to a symbol, a relocation entry is recorded so the
    linker can patch its final address later. This applies to ``la``/``call``/
    ``j``/``jal``/``.word`` even for locally-defined labels; only PC-relative
    branches are resolved in place during this pass.

    Returns:
        text:   list of ``(offset, bytes)`` chunks for the .text section
        data:   list of ``(offset, bytes)`` chunks for the .data section
        relocs: list of relocation dicts (section, offset, type, symbol)
    """
    text = []
    data = []
    relocs = []

    state = SectionState()

    def is_label(name: str) -> bool:
        return name in labels_text or name in labels_data or name in externs

    def require_known_target(tok: str) -> None:
        """Jump/call targets that look like an identifier must be known symbols.

        Without this check an unknown symbol would fall through to parse_imm
        and produce a confusing 'expected a number' error.
        """
        if tok and (tok[0].isalpha() or tok[0] in "_."):
            raise ValueError(
                f"unknown symbol '{tok}': declare it with `.extern {tok}` "
                f"if it is defined in another module"
            )

    def emit_bytes(b: bytes):
        if state.current == "text":
            text.append((state.addr(), b))
        else:
            data.append((state.addr(), b))
        state.advance(len(b))

    def emit_u32(w: int):
        emit_bytes(struct.pack("<I", w))

    # TODO: implement emission for one `.word` operand
    def emit_word(word_tok: str):
        raise ValueError(".word directive not implemented yet in second_pass (emit_word)")

    def add_reloc(rtype: str, sym: str, offset: int | None = None):
        relocs.append({
            "section": state.current,
            "offset": state.addr() if offset is None else offset,
            "type": rtype,
            "symbol": sym,
        })

    # Pseudo-instruction emitters as local helpers.
    def emit_la(rd_tok: str, sym: str):
        """Load address pseudo-instruction: la rd, symbol
        Expands to:
            lui  rd, %hi(symbol)
            addi rd, rd, %lo(symbol)
        """
        rd = parse_reg(rd_tok)
        if not is_label(sym):
            raise ValueError(f"la expects a label operand, got: {sym}")
        off_lui = state.addr()
        emit_u32(enc_u(0, rd, OP_LUI))
        add_reloc("R_RISCV_HI20", sym, offset=off_lui)
        off_addi = state.addr()
        emit_u32(enc_i(0, rd, 0, rd, OP_IMM))
        add_reloc("R_RISCV_LO12_I", sym, offset=off_addi)

    def emit_li(rd_tok: str, imm_tok: str):
        """Load immediate pseudo-instruction: li rd, imm

        Small values (-2048..2047) expand to a single ADDI from x0.
        Larger values expand to LUI + ADDI, with the upper immediate
        adjusted by +0x800 to compensate for ADDI sign-extension.
        """
        rd = parse_reg(rd_tok)
        imm = parse_imm(imm_tok)
        if not -(1 << 31) <= imm <= (1 << 32) - 1:
            raise ValueError(f"li immediate {imm} does not fit in 32 bits")
        imm32 = imm & 0xffffffff
        signed = imm32 - 0x100000000 if imm32 & 0x80000000 else imm32
        if -2048 <= signed <= 2047:
            emit_u32(enc_i(signed, 0, 0, rd, OP_IMM))
        else:
            # Split into upper 20 bits (LUI) and lower 12 bits (ADDI).
            # Add 0x800 to handle sign extension: if bit 11 is set,
            # ADDI will sign-extend, so we compensate by rounding up LUI.
            # Note: real assemblers drop the ADDI when the low 12 bits are
            # zero; we keep the fixed 2-instruction expansion for simplicity,
            # so our output can differ from GNU as by one `addi rd, rd, 0`.
            hi20 = (signed + 0x800) >> 12
            lo12 = signed - (hi20 << 12)
            emit_u32(enc_u((hi20 & 0xfffff) << 12, rd, OP_LUI))
            emit_u32(enc_i(lo12, rd, 0, rd, OP_IMM))

    def emit_mv(rd_tok: str, rs_tok: str):
        """Move pseudo-instruction: mv rd, rs
        Expands to: addi rd, rs, 0
        """
        rd = parse_reg(rd_tok)
        rs = parse_reg(rs_tok)
        emit_u32(enc_i(0, rs, 0, rd, OP_IMM))

    def emit_ret():
        """Return pseudo-instruction: ret
        Expands to: jalr zero, ra, 0
        """
        emit_u32(enc_i(0, REGISTERS["ra"], 0, REGISTERS["zero"], OP_JALR))

    def emit_call(target: str):
        """Call pseudo-instruction: call target
        Expands to: jal ra, target
        """
        if is_label(target):
            off = state.addr()
            emit_u32(enc_j(0, REGISTERS["ra"], OP_JAL))
            add_reloc("R_RISCV_JAL", target, offset=off)
        else:
            require_known_target(target)
            imm = parse_imm(target)
            emit_u32(enc_j(imm, REGISTERS["ra"], OP_JAL))

    def emit_j(target: str):
        """Jump pseudo-instruction: j target
        Expands to: jal zero, target
        """
        if is_label(target):
            off = state.addr()
            emit_u32(enc_j(0, REGISTERS["zero"], OP_JAL))
            add_reloc("R_RISCV_JAL", target, offset=off)
        else:
            require_known_target(target)
            imm = parse_imm(target)
            emit_u32(enc_j(imm, REGISTERS["zero"], OP_JAL))

    def emit_neg(rd_tok: str, rs_tok: str):
        """Negate pseudo-instruction: neg rd, rs
        Expands to: sub rd, zero, rs
        """
        rd = parse_reg(rd_tok)
        rs = parse_reg(rs_tok)
        spec = R_TYPE_INSTRUCTIONS["sub"]
        emit_u32(enc_r(spec.funct7, rs, REGISTERS["zero"], spec.funct3, rd, spec.opcode))

    def emit_mem(is_load: bool, f3: int, reg_tok: str, addr_tok: str):
        """Unified memory emitter for loads and stores.

        is_load: True for loads (rd <- mem), False for stores (mem <- rs2)
        reg_tok: rd for loads, rs2 for stores
        addr_tok: either imm(rs1) or a symbol
        """
        if "(" in addr_tok:
            imm, rs1 = parse_mem_operand(addr_tok)
            if is_load:
                rd = parse_reg(reg_tok)
                emit_u32(enc_i(imm, rs1, f3, rd, OP_LOAD))
            else:
                rs2 = parse_reg(reg_tok)
                emit_u32(enc_s(imm, rs2, rs1, f3, OP_STORE))
            return

        sym = addr_tok
        if is_label(sym):
            # A bare symbol address (e.g. `lw a0, msg`) does not fit in the 12-bit
            # immediate of a load/store, and a lone LO12 relocation would silently
            # drop the upper 20 bits. Load the address first, then use it as a base.
            if is_load:
                raise ValueError(
                    f"memory operand cannot be a bare symbol: '{sym}'. "
                    f"Load the address into a register first, e.g. "
                    f"`la {reg_tok}, {sym}` then use `0({reg_tok})`."
                )
            # For a store, reg_tok holds the data to store, so the address
            # needs its own (scratch) register.
            raise ValueError(
                f"memory operand cannot be a bare symbol: '{sym}'. "
                f"Load the address into a spare register first, e.g. "
                f"`la t6, {sym}` then store {reg_tok} to `0(t6)`."
            )
        else:
            imm = parse_imm(sym)
            if is_load:
                rd = parse_reg(reg_tok)
                emit_u32(enc_i(imm, 0, f3, rd, OP_LOAD))
            else:
                rs2 = parse_reg(reg_tok)
                emit_u32(enc_s(imm, rs2, 0, f3, OP_STORE))

    def emit_inst(name: str, ops: List[str]):
        """Generic instruction emitter using InstructionSpec tables."""
        spec = BASE_INSTRUCTIONS[name]
        
        # R-type: rd, rs1, rs2
        if name in R_TYPE_INSTRUCTIONS:
            emit_u32(enc_r(spec.funct7, parse_reg(ops[2]), parse_reg(ops[1]), 
                           spec.funct3, parse_reg(ops[0]), spec.opcode))
        
        # I-type with memory addressing (loads)
        elif name in ("lw", "lb"):
            emit_mem(True, spec.funct3, ops[0], ops[1])
        
        # I-type with three operands (addi, jalr)
        elif name in ("addi", "jalr"):
            if name == "jalr" and len(ops) == 2 and "(" in ops[1]:
                # Also accept the standard jalr rd, imm(rs1) syntax
                imm, rs1 = parse_mem_operand(ops[1])
                emit_u32(enc_i(imm, rs1, spec.funct3, parse_reg(ops[0]), spec.opcode))
            else:
                emit_u32(enc_i(parse_imm(ops[2]), parse_reg(ops[1]),
                               spec.funct3, parse_reg(ops[0]), spec.opcode))
        
        # I-type shift immediates (slli, srli, srai)
        elif name in ("slli", "srli", "srai"):
            shamt = parse_imm(ops[2])
            if shamt < 0 or shamt > 31:
                raise ValueError(f"{name}: shift amount must be 0-31, got {shamt}")
            # For shift immediates, encode shamt in lower 5 bits and funct7 in upper 7 bits
            if name == "srai":
                imm = 0x400 | shamt  # funct7=0x20 in bits [11:5], shamt in bits [4:0]
            else:
                imm = shamt  # funct7=0x00 for slli and srli
            emit_u32(enc_i(imm, parse_reg(ops[1]), spec.funct3, parse_reg(ops[0]), spec.opcode))
        
        # S-type: rs2, addr
        elif name in S_TYPE_INSTRUCTIONS:
            emit_mem(False, spec.funct3, ops[0], ops[1])
        
        # B-type: rs1, rs2, target
        elif name in B_TYPE_INSTRUCTIONS:
            target = ops[2]
            if is_label(target):
                if target not in labels_text:
                    raise ValueError(f"{name} target must be a .text label")
                delta = labels_text[target] - state.addr()
            elif target and (target[0].isalpha() or target[0] in "_."):
                # Branches cannot reach symbols in other modules: no
                # branch relocation exists in this toy assembler.
                raise ValueError(
                    f"unknown label '{target}': branch targets must be "
                    f"labels defined in this module's .text section"
                )
            else:
                delta = parse_imm(target)
            emit_u32(enc_b(delta, parse_reg(ops[1]), parse_reg(ops[0]), 
                           spec.funct3, spec.opcode))
        
        # J-type: rd, target
        elif name in J_TYPE_INSTRUCTIONS:
            target = ops[1]
            if is_label(target):
                off = state.addr()
                emit_u32(enc_j(0, parse_reg(ops[0]), spec.opcode))
                add_reloc("R_RISCV_JAL", target, offset=off)
            else:
                require_known_target(target)
                emit_u32(enc_j(parse_imm(target), parse_reg(ops[0]), spec.opcode))
        
        # ECALL (no operands)
        elif name == "ecall":
            emit_u32(enc_i(0, 0, 0, 0, spec.opcode))
        
        else:
            raise ValueError(f"Unsupported instruction: {name}")

    for lineno, line in enumerate(lines, start=1):
        raw = strip_comment(line)
        if not raw:
            continue

        try:
            # Strip inline labels (already recorded in pass 1).
            # Loop mirrors pass 1 to handle multiple labels on one line.
            while True:
                label, rest = split_inline_label(raw)
                if label is None:
                    break
                raw = rest
                if not raw:
                    break
            if not raw:
                continue

            # Directives
            if raw.startswith("."):
                parts = tokenize(raw)
                d = parts[0]
                action, directive_data = parse_directive(d, parts)
                
                if action == "switch_section":
                    state.set_section(directive_data)
                elif action == "extern":
                    pass  # already handled in pass 1
                elif action == "global":
                    pass  # already handled in pass 1
                elif action == "zero":
                    emit_bytes(b"\x00" * directive_data)
                elif action == "word":
                    for word_tok in directive_data:
                        emit_word(word_tok)
                continue

            # Instructions and pseudo-instructions
            parts = tokenize(raw)
            m = parts[0]
            ops = parts[1:]

            # Pseudo-instructions
            if m == "la":
                emit_la(ops[0], ops[1])
                continue
            if m == "li":
                emit_li(ops[0], ops[1])
                continue
            if m == "mv":
                emit_mv(ops[0], ops[1])
                continue
            if m == "ret":
                emit_ret()
                continue
            if m == "call":
                emit_call(ops[0])
                continue
            if m == "j":
                emit_j(ops[0])
                continue
            if m == "neg":
                emit_neg(ops[0], ops[1])
                continue
            if m in BASE_INSTRUCTIONS:
                emit_inst(m, ops)
                continue
            raise ValueError(f"Unsupported instruction: {m}")
        except ValueError as e:
            raise ValueError(f"{lineno}: {e}") from None
        except IndexError:
            raise ValueError(f"{lineno}: missing or malformed operands in: '{raw}'") from None
    return text, data, relocs


def flatten_section(chunks: List[Tuple[int, bytes]]) -> bytes:
    """Convert [(offset, bytes), ...] into a contiguous byte array.
    
    The assembler emits sections sequentially, so we simply allocate
    a buffer of the required size and fill in each chunk.
    """
    if not chunks:
        return b""
    # Find total size needed
    max_end = max(off + len(b) for off, b in chunks)
    buf = bytearray(max_end)
    # Fill in each chunk
    for off, b in chunks:
        buf[off:off + len(b)] = b
    return bytes(buf)

def build_object_json(
    text_listing,
    data_listing,
    relocs,
    labels_text,
    labels_data,
    globals_: Optional[Set[str]] = None,
):
    """Build the JSON object module consumed by ``linker.py``."""
    text_bytes = flatten_section(text_listing)
    data_bytes = flatten_section(data_listing)

    symbols: Dict[str, Dict[str, int | str | bool]] = {}
    globals_ = globals_ or set()
    for name, off in labels_text.items():
        symbols[name] = {"section": "text", "offset": int(off), "global": (name in globals_)}
    for name, off in labels_data.items():
        symbols[name] = {"section": "data", "offset": int(off), "global": (name in globals_)}

    return {
        "text": text_bytes.hex(),
        "data": data_bytes.hex(),
        "symbols": symbols,
        "relocations": relocs,
    }
 
# ------------------------------------------------------------
# CLI
# ------------------------------------------------------------

def assemble(src: str):
    """Assemble RISC-V source into a JSON object module.

    This is the main public API.  Returns a dict with keys
    ``text``, ``data`` (hex strings), ``symbols``, and ``relocations``.
    """
    labels_text, labels_data, externs, globals_, lines = first_pass(src)
    text, data, relocs = second_pass(lines, labels_text, labels_data, externs)
    obj = build_object_json(text, data, relocs, labels_text, labels_data, globals_)
    return obj
