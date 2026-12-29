# Baseline regression test: executes every instruction the PROVIDED CPU
# supports (lw, sw, add, sub, and, or, beq) and checks the results. This
# program must run correctly on the unmodified SingleCycleCPU.sv — and keep
# running correctly while you work on the addi/jal exercises: the test catches
# accidental breakage of the baseline datapath (e.g. the lw path or the R-type
# funct decoding).
#
# The first beq must fall through (2 != 10); the second must be taken, so the
# poison store at `wrong:` is skipped. If either branch misbehaves, data
# memory word 2 ends up wrong or words 3-4 stay 0.
#
# Expected results, checked by test_1_baseline_cpu.py:
#   registers: t0=12, t1=10, t2=2, t3=8, t4=14, t5=16
#   data mem:  words 0..5 = [12, 10, 2, 8, 14, 16]
#
# After editing this file, regenerate baseline-test.machinecode and
# baseline-test.data with 06-processor-implementation/assemble.py (point its
# SOURCE at this file; the outputs are written next to it).

.text
        lw   t0, 0(zero)        # t0 = 12  (0b1100)
        lw   t1, 4(zero)        # t1 = 10  (0b1010)
        sub  t2, t0, t1         # t2 = 12 - 10 = 2
        and  t3, t0, t1         # t3 = 12 & 10 = 8
        or   t4, t0, t1         # t4 = 12 | 10 = 14
        add  t5, t2, t4         # t5 = 2 + 14 = 16
        beq  t2, t1, wrong      # 2 != 10: must fall through
        sw   t2, 8(zero)        # mem word 2 = 2
        sw   t3, 12(zero)       # mem word 3 = 8
        sw   t4, 16(zero)       # mem word 4 = 14
        beq  zero, zero, done   # always taken: skip the poison store
wrong:  sw   t0, 8(zero)        # (reached only if a beq misbehaves)
done:   sw   t5, 20(zero)       # mem word 5 = 16
        add  zero, zero, zero   # halt

.data
        .word 12
        .word 10
