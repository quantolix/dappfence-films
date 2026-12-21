"""Rasterize the official SVG fallback colors for compositors without CSS variables."""

from pathlib import Path
import re, subprocess

assets = Path(__file__).resolve().parents[1] / "assets"
for name in ["iso", "logo"]:
    source = (assets / (name + ".svg")).read_text()
    svg = re.sub(r"var\([^,]+,\s*(#[a-fA-F0-9]+)\)", r"\1", source)
    subprocess.run(
        ["inkscape", "--pipe", "-w", "960", "-o", str(assets / (name + ".png"))],
        input=svg.encode(),
        check=True,
    )
