"""Verify the supplied Stage 3 archive and create browser derivatives.

Usage: python3 scripts/prepare-stage3-assets.py /path/to/PRIMAL_Stage3_Assets_Clean.zip
Requires the existing local cwebp command; never rewrites supplied PNGs.
"""

from __future__ import annotations

import hashlib
import json
import subprocess
import sys
import zipfile
from pathlib import Path


root = Path(__file__).resolve().parents[1]
archive = Path(sys.argv[1])
originals = root / "public/scene-02"
optimized = root / "public/assets-optimized/scene-02"
originals.mkdir(parents=True, exist_ok=True)
optimized.mkdir(parents=True, exist_ok=True)

with zipfile.ZipFile(archive) as source:
    manifest = json.loads(source.read("manifest.json"))
    assert len(manifest["assets"]) == 25
    for member in ("README.md", "manifest.json"):
        (originals / member).write_bytes(source.read(member))
    for asset in manifest["assets"]:
        data = source.read(asset["file"])
        actual = hashlib.sha256(data).hexdigest()
        if actual != asset["sha256"]:
            raise ValueError(f"Checksum mismatch: {asset['file']}")
        target = originals / asset["file"]
        if target.exists() and target.read_bytes() != data:
            raise ValueError(f"Existing original differs: {asset['file']}")
        target.write_bytes(data)

for asset in manifest["assets"]:
    source = originals / asset["file"]
    name = source.stem
    opaque = asset["mode"] == "RGB"
    quality = "86" if opaque else "88"
    command = ["cwebp", "-quiet", "-m", "6", "-q", quality]
    if not opaque:
        command += ["-alpha_q", "100", "-exact"]
    crop = []
    if name == "s02-compare-dryosaurus":
        x0, y0, x1, y1 = asset["visible_bounds_alpha128_xyxy"]
        crop = ["-crop", str(x0), str(y0), str(x1 - x0), str(y1 - y0)]
    subprocess.run(command + crop + [str(source), "-o", str(optimized / f"{name}.webp")], check=True)
    if name.startswith(("s02-forest-", "s02-note-")) or name in {
        "s02-dryosaurus-hero",
        "s02-ornitholestes",
        "s02-glyptops-turtle",
        "s02-jurassic-dragonfly",
    }:
        subprocess.run(
            command
            + ["-resize", "960", "0", str(source), "-o", str(optimized / f"{name}-960.webp")],
            check=True,
        )
    if name.startswith("s02-note-"):
        subprocess.run(
            command
            + ["-resize", "320", "0", str(source), "-o", str(optimized / f"{name}-thumb.webp")],
            check=True,
        )

# Keep supplied text metadata readable by the repository's Prettier gate.
# This does not touch or re-encode any source PNG.
subprocess.run(
    ["npx", "prettier", "--write", str(originals / "manifest.json"), str(originals / "README.md")],
    check=True,
)

print(f"Verified {len(manifest['assets'])} PNGs and wrote WebP derivatives to {optimized}")
