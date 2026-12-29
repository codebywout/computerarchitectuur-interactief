# %%
# You should run this file in a new interactive window in VS Code.
# (All paths are derived from this file's location, so any working directory works.)
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "04-toolchain"))

from assembler import assemble

# ── Configure here ────────────────────────────────────────────────────────────

SOURCE = "drivers/empty.s"   # path to the .s file, relative to this file

# ─────────────────────────────────────────────────────────────────────────────

def _hex_to_words(hex_str: str) -> list[int]:
    """Interpret a little-endian hex byte string as a list of 32-bit word values."""
    raw = bytes.fromhex(hex_str)
    if len(raw) % 4:
        raw += b"\x00" * (4 - len(raw) % 4)   # pad to a word boundary
    return [int.from_bytes(raw[i:i+4], "little") for i in range(0, len(raw), 4)]


source_path = (Path(__file__).parent / SOURCE).resolve()
obj = assemble(source_path.read_text(encoding="utf-8"))

stem    = source_path.stem
out_dir = source_path.parent

# Write <stem>.machinecode — one instruction word per line (8 hex digits)
mc_words = _hex_to_words(obj["text"])
mc_path  = out_dir / f"{stem}.machinecode"
mc_path.write_text("\n".join(f"{w:08x}" for w in mc_words) + "\n", encoding="utf-8")
print(f"Wrote {os.path.relpath(mc_path, Path(__file__).parent)}  ({len(mc_words)} instructions)")

# Write <stem>.data — one data word per line (8 hex digits); skipped if empty
data_words = _hex_to_words(obj["data"]) if obj["data"] else []
if data_words:
    data_path = out_dir / f"{stem}.data"
    data_path.write_text("\n".join(f"{w:08x}" for w in data_words) + "\n", encoding="utf-8")
    print(f"Wrote {os.path.relpath(data_path, Path(__file__).parent)}  ({len(data_words)} words)")
else:
    print("No .data section — skipping .data file.")

# %%
