#!/usr/bin/env python3
"""A tiny (didactic) RISC-V linker.

This module implements a straightforward linker that combines object modules
produced by the assembler:

1. **Layout** : Place each object's .text and .data sections at sequential
   addresses.
2. **Symbol resolution** : Build a global symbol table with final addresses.
3. **Relocation** : Patch instructions with resolved addresses.
4. **Logging** : Record all relocations for debugging.

Public API:

    ``link(objs)``
        Consumes JSON object modules and produces a linked JSON output
        with final text/data sections and a relocation log.

    ``apply_relocation(...)``
        Patches a single instruction/word with a resolved address.

ELF export (``export_elf``) and launching under QEMU (``load_qemu``) live in
``utils.py``, not here.
"""

import struct
from typing import List, Dict, Any


def apply_relocation(
    section_bytes: bytearray,
    offset: int,
    reloc_type: str,
    symbol_addr: int,
    pc: int,
) -> None:
    """Apply a single relocation by patching the instruction at offset.
    
    Args:
        section_bytes: The section data to patch (modified in place)
        offset: Byte offset in section where instruction resides
        reloc_type: Type of relocation (R_RISCV_HI20, R_RISCV_LO12_I, etc.)
        symbol_addr: Final resolved address of the symbol
        pc: Program counter (address) of the instruction being patched
    """
    # Read current instruction (little-endian 32-bit)
    inst = struct.unpack_from("<I", section_bytes, offset)[0]
    
    if reloc_type == "R_RISCV_HI20":
        # LUI: patch upper 20 bits into instruction[31:12]
        # Add 0x800 to handle sign extension of lower 12 bits
        hi20 = (symbol_addr + 0x800) >> 12
        inst = (inst & 0xfff) | ((hi20 & 0xfffff) << 12)
    
    elif reloc_type == "R_RISCV_LO12_I":
        # I-type: patch lower 12 bits into instruction[31:20]
        lo12 = symbol_addr & 0xfff
        inst = (inst & 0xfffff) | (lo12 << 20)
    
    elif reloc_type == "R_RISCV_LO12_S":
        # Not currently emitted by our assembler (bare-symbol stores are rejected
        # with a hint to use `la` first); kept for completeness.
        # S-type: split lower 12 bits into imm[11:5] and imm[4:0]
        lo12 = symbol_addr & 0xfff
        imm11_5 = (lo12 >> 5) & 0x7f
        imm4_0 = lo12 & 0x1f
        inst = (inst & 0x1fff07f) | (imm11_5 << 25) | (imm4_0 << 7)
    
    elif reloc_type == "R_RISCV_JAL":
        # J-type: patch PC-relative offset into JAL instruction
        # JAL encoding: [imm[20]:1][imm[10:1]:10][imm[11]:1][imm[19:12]:8][rd:5][opcode:7]
        offset_val = symbol_addr - pc
        # Ensure the offset is even (jump targets are 2-byte aligned)
        if offset_val & 0x1:
            raise ValueError(f"JAL offset must be even: {offset_val}")
        if not -(1 << 20) <= offset_val <= (1 << 20) - 1:
            raise ValueError(f"JAL offset {offset_val} does not fit in 21 bits (range ±1 MiB)")
        
        # Extract and pack the immediate bits
        imm = offset_val & 0x1fffff  # 21 bits
        bit20 = (imm >> 20) & 0x1
        bits10_1 = (imm >> 1) & 0x3ff
        bit11 = (imm >> 11) & 0x1
        bits19_12 = (imm >> 12) & 0xff
        
        # Clear old immediate, keep rd and opcode
        inst = (inst & 0xfff)
        # Pack new immediate
        inst |= (bit20 << 31) | (bits19_12 << 12) | (bit11 << 20) | (bits10_1 << 21)

    # TODO: apply 32-bit absolute relocations used by `.word symbol`
    elif reloc_type == "R_RISCV_32":
        raise ValueError("R_RISCV_32 relocation not implemented yet")
    
    else:
        raise ValueError(f"Unknown relocation type: {reloc_type}")
    
    # Write patched instruction back
    struct.pack_into("<I", section_bytes, offset, inst)


def link(objs: List[Dict[str, Any]], text_base: int = 0x00010000, data_base: int = 0x00020000) -> Dict[str, Any]:
    """Link object modules into a single executable.
    
    Args:
        objs: List of object modules (JSON dicts from assembler)
        text_base: Base address for .text section
        data_base: Base address for .data section
    
    Returns:
        JSON dict with:
        - text: hex string of final text section
        - data: hex string of final data section
        - symbols: global symbol table {name: address}
        - relocation_log: list of applied relocations
    """
    # Step 1: Layout - allocate addresses for each object's sections
    text_sections = []  # [(obj_index, start_addr, bytes)]
    data_sections = []  # [(obj_index, start_addr, bytes)]
    
    text_cursor = text_base
    data_cursor = data_base
    
    for i, obj in enumerate(objs):
        text_bytes = bytes.fromhex(obj.get("text", ""))
        data_bytes = bytes.fromhex(obj.get("data", ""))
        
        if text_bytes:
            text_sections.append((i, text_cursor, text_bytes))
            text_cursor += len(text_bytes)
        
        if data_bytes:
            data_sections.append((i, data_cursor, data_bytes))
            data_cursor += len(data_bytes)
    
    # Step 2: Build global symbol table with final addresses
    global_symbols: Dict[str, int] = {}
    
    # Precompute each object's section base addresses for quick lookup
    def obj_text_base(i: int) -> int:
        return next((start for idx, start, _ in text_sections if idx == i), text_base)
    
    def obj_data_base(i: int) -> int:
        return next((start for idx, start, _ in data_sections if idx == i), data_base)
    
    for i, obj in enumerate(objs):
        symbols = obj.get("symbols", {})
        otb = obj_text_base(i)
        odb = obj_data_base(i)
        
        for name, sym_info in symbols.items():
            section = sym_info["section"]
            offset = sym_info["offset"]
            is_global = sym_info.get("global", False)
            
            # Calculate final address
            base = otb if section == "text" else odb
            final_addr = base + offset
            
            # Only export global symbols
            if is_global:
                if name in global_symbols:
                    raise ValueError(f"Duplicate global symbol: {name}")
                global_symbols[name] = final_addr
    
    # Step 3: Apply relocations
    # Build mutable section buffers
    final_text = bytearray()
    final_data = bytearray()
    
    # Concatenate all text sections
    for _, _, text_bytes in text_sections:
        final_text.extend(text_bytes)
    
    # Concatenate all data sections
    for _, _, data_bytes in data_sections:
        final_data.extend(data_bytes)
    
    relocation_log = []
    
    for i, obj in enumerate(objs):
        relocations = obj.get("relocations", [])
        if not relocations:
            continue
        
        otb = obj_text_base(i)
        odb = obj_data_base(i)
        obj_symbols = obj.get("symbols", {})
        
        for reloc in relocations:
            section = reloc["section"]
            offset = reloc["offset"]
            rtype = reloc["type"]
            symbol = reloc["symbol"]
            
            # Resolve symbol address: prefer this object's own symbols so a
            # local label always binds to its own definition, never to a
            # same-named global in another object; fall back to globals for
            # symbols defined elsewhere.
            if symbol in obj_symbols:
                sym_info = obj_symbols[symbol]
                sec = sym_info["section"]
                off = sym_info["offset"]
                symbol_addr = (otb if sec == "text" else odb) + off
            elif symbol in global_symbols:
                symbol_addr = global_symbols[symbol]
            else:
                raise ValueError(f"Undefined symbol: {symbol}")

            # Select the right buffer and compute the byte offset into it
            if section == "text":
                buf, section_base = final_text, text_base
                obj_section_base = otb
            elif section == "data":
                buf, section_base = final_data, data_base
                obj_section_base = odb
            else:
                raise ValueError(f"Unknown section: {section}")

            final_offset = (obj_section_base - section_base) + offset
            pc = obj_section_base + offset

            apply_relocation(buf, final_offset, rtype, symbol_addr, pc)

            relocation_log.append({
                "type": rtype,
                "address": pc,
                "symbol": symbol,
                "resolved_to": hex(symbol_addr),
            })
    
    # Step 4: Build final output
    return {
        "text": final_text.hex(),
        "data": final_data.hex(),
        "text_base": hex(text_base),
        "data_base": hex(data_base),
        "symbols": {name: hex(addr) for name, addr in sorted(global_symbols.items())},
        "relocation_log": relocation_log,
    }
