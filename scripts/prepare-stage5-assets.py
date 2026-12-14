"""Derive active Chapter 04 runtime images from the verified Stage 5.0 pack."""

from __future__ import annotations

import hashlib
import json
import shutil
import subprocess
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/scene-04"
OUTPUT = ROOT / "public/assets-optimized/scene-04"
ART = (
    "s04-river-base",
    "s04-triceratops-near-wet",
    "s04-triceratops-far-wet",
    "s04-vegetation-left",
    "s04-vegetation-right",
    "s04-foreground-rocks",
    "s04-crocodilian-background-proxy",
    "s04-crocodilian-surface-cutout",
    "s04-crocodilian-jaws-cutout",
    "s04-split-above-water-plate",
    "s04-split-underwater-layer",
    "s04-underwater-bed",
)
MASKS = (
    "s04-river-surface-mask",
    "s04-triceratops-near-reflection-mask",
    "s04-triceratops-far-reflection-mask",
    "s04-crocodilian-surface-cutout-alpha",
    "s04-crocodilian-jaws-cutout-alpha",
    "s04-split-underwater-mask",
    "s04-split-waterline-band",
    "s04-split-caustics-mask",
)


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def write_crocodilian_proxy_water_mask(path: Path) -> None:
    """A soft, registered open-channel matte for the cleaned proxy plate.

    The supplied masks belong to different source frames. This derivative follows
    the proxy shoreline and stops before the prominent foreground rocks.
    """
    width, height = 1672, 941
    top = ((0, 625), (180, 590), (350, 535), (530, 530),
           (760, 520), (980, 525), (1240, 525), (1480, 535), (1672, 550))
    bottom = ((0, 625), (180, 655), (350, 750), (530, 760),
              (760, 745), (980, 755), (1240, 750), (1480, 735), (1672, 700))

    def line(points: tuple[tuple[int, int], ...], x: int) -> float:
        for index in range(len(points) - 1):
            left_x, left_y = points[index]
            right_x, right_y = points[index + 1]
            if x <= right_x:
                ratio = (x - left_x) / (right_x - left_x)
                return left_y + (right_y - left_y) * ratio
        return float(points[-1][1])

    def smooth(edge: float) -> float:
        t = max(0.0, min(1.0, edge))
        return t * t * (3.0 - 2.0 * t)

    upper = [line(top, x) for x in range(width)]
    lower = [line(bottom, x) for x in range(width)]
    rows = bytearray()
    for y in range(height):
        rows.append(0)  # PNG filter: none
        for x in range(width):
            coverage = smooth((y - upper[x]) / 22.0) * smooth((lower[x] - y) / 32.0)
            rows.append(round(255 * coverage))

    def chunk(kind: bytes, data: bytes) -> bytes:
        return (struct.pack('>I', len(data)) + kind + data
                + struct.pack('>I', zlib.crc32(kind + data) & 0xffffffff))

    png = (b'\x89PNG\r\n\x1a\n'
           + chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 0, 0, 0, 0))
           + chunk(b'IDAT', zlib.compress(bytes(rows), 9))
           + chunk(b'IEND', b''))
    path.write_bytes(png)


def write_clean_underwater(path: Path) -> None:
    """Clone nearby clear water over the malformed large fish in a derivative.

    Other fish, stones, plants and the original source remain untouched.
    The donor comes from the same depth and is feathered into the surrounding
    water, so no rectangular cutout or soft blur is introduced.
    """
    width, height = 1671, 941
    source = SOURCE / "assets/s04-split-underwater-layer.png"
    raw = bytearray(subprocess.check_output([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(source),
        "-f", "rawvideo", "-pix_fmt", "rgba", "-",
    ]))
    assert len(raw) == width * height * 4
    original = bytes(raw)
    left, right, top, bottom = 380, 600, 640, 730
    # Matched against the clean edge of this region in the same source plate.
    donor_x, donor_y = 540, -69

    for y in range(top, bottom + 1):
        for x in range(left, right + 1):
            edge = min(x - left, right - x, y - top, bottom - y)
            amount = min(1.0, edge / 24.0)
            amount = amount * amount * (3 - 2 * amount)
            target = (y * width + x) * 4
            donor = ((y + donor_y) * width + x + donor_x) * 4
            for channel in range(3):
                raw[target + channel] = round(
                    original[target + channel] * (1 - amount)
                    + original[donor + channel] * amount
                )

    def chunk(kind: bytes, data: bytes) -> bytes:
        return (struct.pack(">I", len(data)) + kind + data
                + struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff))

    rows = bytearray()
    for y in range(height):
        rows.append(0)
        rows.extend(raw[y * width * 4:(y + 1) * width * 4])
    path.write_bytes(
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(rows, 6))
        + chunk(b"IEND", b"")
    )


def write_silhouette(path: Path, source: Path, width: int, height: int,
                     color: tuple[int, int, int]) -> None:
    """Preserve an existing animal's alpha contour on a solid museum tone."""
    raw = bytearray(subprocess.check_output([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(source),
        "-f", "rawvideo", "-pix_fmt", "rgba", "-",
    ]))
    assert len(raw) == width * height * 4
    for index in range(0, len(raw), 4):
        raw[index:index + 3] = bytes(color)

    def chunk(kind: bytes, data: bytes) -> bytes:
        return (struct.pack(">I", len(data)) + kind + data
                + struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff))

    rows = bytearray()
    for y in range(height):
        rows.append(0)
        rows.extend(raw[y * width * 4:(y + 1) * width * 4])
    path.write_bytes(
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(rows, 6))
        + chunk(b"IEND", b"")
    )


def main() -> None:
    manifest = json.loads((SOURCE / "manifest.json").read_text())
    entries = {entry["file"]: entry for entry in manifest["originals"] + manifest["resources"]}
    OUTPUT.mkdir(parents=True, exist_ok=True)
    result = {"source": "Stage 5.0 working pack", "canvas": [1672, 941], "splitCanvas": [1671, 941], "files": []}
    for name in ART:
        source_name = f"assets/{name}.png"
        source = SOURCE / source_name
        assert sha256(source) == entries[source_name]["sha256"], source_name
        target = OUTPUT / f"{name}.webp"
        subprocess.run(
            ["cwebp", "-quiet", "-mt", "-m", "6", "-q", "88" if name != "s04-river-base" else "86", "-alpha_q", "100", str(source), "-o", str(target)],
            check=True,
        )
        result["files"].append({"source": source_name, "runtime": target.name, "sha256": sha256(target), "bytes": target.stat().st_size})
    temporary = OUTPUT / ".s04-split-underwater-clean.png"
    clean = OUTPUT / "s04-split-underwater-clean.webp"
    try:
        write_clean_underwater(temporary)
        subprocess.run(
            ["cwebp", "-quiet", "-mt", "-m", "6", "-q", "88", "-alpha_q", "100", str(temporary), "-o", str(clean)],
            check=True,
        )
    finally:
        temporary.unlink(missing_ok=True)
    result["files"].append({"source": "derived from assets/s04-split-underwater-layer.png",
                            "runtime": clean.name, "sha256": sha256(clean),
                            "bytes": clean.stat().st_size})
    silhouettes = (
        ("s04-triceratops-silhouette", ROOT / "public/source-library/assets/creatures/triceratops-hero.png", 1774, 887, (209, 187, 137)),
        ("s04-human-silhouette", ROOT / "public/assets-optimized/scene-01/exploration/compare-human.webp", 123, 708, (240, 232, 211)),
    )
    for name, source, width, height, color in silhouettes:
        temporary = OUTPUT / f".{name}.png"
        target = OUTPUT / f"{name}.webp"
        try:
            write_silhouette(temporary, source, width, height, color)
            subprocess.run(
                ["cwebp", "-quiet", "-mt", "-m", "6", "-q", "88", "-alpha_q", "100", str(temporary), "-o", str(target)],
                check=True,
            )
        finally:
            temporary.unlink(missing_ok=True)
        result["files"].append({"source": str(source.relative_to(ROOT)),
                                "runtime": target.name, "sha256": sha256(target),
                                "bytes": target.stat().st_size})
    for name in MASKS:
        source_name = f"masks/{name}.png"
        source = SOURCE / source_name
        assert sha256(source) == entries[source_name]["sha256"], source_name
        target = OUTPUT / f"{name}.png"
        shutil.copyfile(source, target)
        result["files"].append({"source": source_name, "runtime": target.name, "sha256": sha256(target), "bytes": target.stat().st_size})
    proxy_mask = OUTPUT / "s04-crocodilian-proxy-water-mask.png"
    write_crocodilian_proxy_water_mask(proxy_mask)
    result["files"].append({"source": "derived from assets/s04-crocodilian-background-proxy.png",
                            "runtime": proxy_mask.name, "sha256": sha256(proxy_mask),
                            "bytes": proxy_mask.stat().st_size})
    (OUTPUT / "manifest.json").write_text(json.dumps(result, indent=2) + "\n")
    print(f"Prepared {len(result['files'])} runtime files in {OUTPUT}")


if __name__ == "__main__":
    main()
