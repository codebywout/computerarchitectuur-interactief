import pytest
import cocotb
from cocotb.clock import Clock
from cocotb.triggers import FallingEdge, ReadOnly
from cocotb.types import LogicArray
from cocotb_runner import build_cocotb_design, expect_equal, positive_values, run_single_cocotb_test, wait_for_valid

# FILES to be included in the simulation
files = ["optimized_multiplication.sv"]
# TOP LEVEL module name
toplevel = "optimized_multiplication"
_PROJECT_DIR = "05-synchronous-digital-logic"


@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cocotb_design(files=files, toplevel=toplevel, project_dir=_PROJECT_DIR)


@cocotb.test()
async def test_some_small_numbers(dut):
    Clock(dut.clk, 2).start()               # Create a clock signal with period 2 on port clk
    for i in positive_values(32):
        for j in positive_values(32):
            await FallingEdge(dut.clk)
            dut.a.value = LogicArray(i, range=32)
            dut.b.value = LogicArray(j, range=32)
            dut.load.value = 1
            await FallingEdge(dut.clk)
            dut.load.value = 0
            await wait_for_valid(dut, max_cycles=1000, title="Optimized multiplication timed out", a=i, b=j)
            expected = LogicArray(i*j, range=64)
            await ReadOnly()
            expect_equal(dut.y.value, expected, "Optimized multiplication result mismatch", a=i, b=j)


@cocotb.test()
async def test_some_large_numbers(dut):
    Clock(dut.clk, 2).start()               # Create a clock signal with period 2 on port clk
    for i in positive_values(32):
        for j in positive_values(32):
            await FallingEdge(dut.clk)
            dut.a.value = LogicArray(i << 27, range=32)
            dut.b.value = LogicArray(j << 27, range=32)
            dut.load.value = 1
            await FallingEdge(dut.clk)
            dut.load.value = 0
            await wait_for_valid(dut, max_cycles=1000, title="Optimized multiplication timed out on large inputs", a=i << 27, b=j << 27)
            expected = LogicArray(i*j << 54, range=64)
            await ReadOnly()
            expect_equal(dut.y.value, expected, "Optimized multiplication large-result mismatch", a=i << 27, b=j << 27)


@cocotb.test()
async def test_edge_values(dut):
    Clock(dut.clk, 2).start()               # Create a clock signal with period 2 on port clk
    for a, b in [(0, 5), (5, 0), (0, 0), (0xFFFFFFFF, 0xFFFFFFFF), (0x80000001, 3)]:
        await FallingEdge(dut.clk)
        dut.a.value = LogicArray(a, range=32)
        dut.b.value = LogicArray(b, range=32)
        dut.load.value = 1
        await FallingEdge(dut.clk)
        dut.load.value = 0
        await wait_for_valid(dut, max_cycles=1000, title="Optimized multiplication timed out on edge values", a=a, b=b)
        expected = LogicArray(a * b, range=64)
        await ReadOnly()
        expect_equal(dut.y.value, expected, "Optimized multiplication edge-value result mismatch", a=a, b=b)


def test_optimized_multiplication_small_numbers():
    run_single_cocotb_test(__file__, testcase="test_some_small_numbers", toplevel=toplevel)

def test_optimized_multiplication_large_numbers():
    run_single_cocotb_test(__file__, testcase="test_some_large_numbers", toplevel=toplevel)

def test_optimized_multiplication_edge_values():
    run_single_cocotb_test(__file__, testcase="test_edge_values", toplevel=toplevel)

