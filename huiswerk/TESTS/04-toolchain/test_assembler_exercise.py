import assembler
import linker


def test_word_emits_little_endian_32bit_literals():
    obj = assembler.assemble("""
.data
.word 1, -1, 0x12345678
""")

    assert obj["data"] == "01000000ffffffff78563412", (
        "each .word operand must be emitted as a little-endian 32-bit word "
        f"(check the byte order and negative-value masking), got: {obj['data']!r}"
    )
    assert obj["relocations"] == [], (
        "numeric .word operands need no relocation, got: "
        f"{obj['relocations']!r}"
    )


def test_word_multi_operand_advances_pass1_addresses():
    # A label placed after a multi-operand .word only gets the right address
    # when pass 1 accounts for the size of every operand (3 words = 12 bytes).
    obj = assembler.assemble("""
.data
arr: .word 1, 2, 3
after: .word after
""")

    assert obj["symbols"]["after"]["offset"] == 12, (
        "the label after a 3-operand .word should be at offset 12 "
        f"(3 words of 4 bytes), got {obj['symbols']['after']['offset']}"
    )
    assert obj["relocations"][0]["offset"] == 12, (
        "the relocation must point at the placeholder word's own offset — "
        "record the offset *before* emitting the placeholder, got: "
        f"{obj['relocations'][0]['offset']}"
    )


def test_word_records_absolute_relocation_for_local_symbol():
    obj = assembler.assemble("""
.data
ptr: .word msg
msg: .word 7
""")

    assert obj["data"] == "0000000007000000", (
        "a `.word symbol` must emit a zero placeholder word (the linker fills "
        f"in the address later), got data: {obj['data']!r}"
    )
    assert obj["relocations"] == [{
        "section": "data",
        "offset": 0,
        "type": "R_RISCV_32",
        "symbol": "msg",
    }], (
        "a `.word symbol` must record exactly one R_RISCV_32 relocation at the "
        f"placeholder word's offset, got: {obj['relocations']!r}"
    )

    exe = linker.link([obj])

    assert exe["data"] == "0400020007000000", (
        "the linker must patch the placeholder with msg's absolute address "
        f"0x20004 (little-endian), got data: {exe['data']!r}"
    )
    assert exe["relocation_log"] == [{
        "type": "R_RISCV_32",
        "address": 0x00020000,
        "symbol": "msg",
        "resolved_to": "0x20004",
    }], (
        "the R_RISCV_32 relocation must resolve msg to its absolute address, "
        f"got: {exe['relocation_log']!r}"
    )


def test_jalr_accepts_standard_mem_operand_syntax():
    # Both jalr spellings from the lectures must assemble to the same word,
    # with an omitted immediate defaulting to 0.
    three_op = assembler.assemble(".text\njalr ra, t0, 4")["text"]
    mem_op = assembler.assemble(".text\njalr ra, 4(t0)")["text"]
    assert mem_op == three_op, (
        "`jalr ra, 4(t0)` must encode the same as `jalr ra, t0, 4`, "
        f"got {mem_op!r} vs {three_op!r}"
    )

    zero_imm = assembler.assemble(".text\njalr ra, t0, 0")["text"]
    no_imm = assembler.assemble(".text\njalr ra, (t0)")["text"]
    assert no_imm == zero_imm, (
        "`jalr ra, (t0)` must encode the same as `jalr ra, t0, 0`, "
        f"got {no_imm!r} vs {zero_imm!r}"
    )


def test_word_resolves_extern_symbol_across_objects():
    obj = assembler.assemble("""
.extern ext
.data
ptr: .word ext
""")
    lib = assembler.assemble("""
.global ext
.data
ext: .word 99
""")

    exe = linker.link([obj, lib])

    assert exe["data"] == "0400020063000000", (
        "the placeholder must be patched with the address of `ext` from the "
        f"other object (0x20004, little-endian), got data: {exe['data']!r}"
    )
    assert exe["symbols"] == {"ext": "0x20004"}
    assert exe["relocation_log"] == [{
        "type": "R_RISCV_32",
        "address": 0x00020000,
        "symbol": "ext",
        "resolved_to": "0x20004",
    }], (
        "the R_RISCV_32 relocation must resolve the extern symbol to its "
        f"address in the other object, got: {exe['relocation_log']!r}"
    )