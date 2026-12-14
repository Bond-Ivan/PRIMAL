"""Build full-resolution, lossless Stage 7.1 runtime textures from the verified working pack.

Requires Pillow and NumPy. Feather weights are read from the mask's red channel
in source-pixel coordinates and multiplied into source alpha exactly once.
"""

from pathlib import Path
import hashlib
import json

import numpy as np
from PIL import Image

SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[1]
OUTPUT = ROOT / "public/assets-optimized/scene-06"
FEATHERS = {
    "volcano": "volcano-base-feather.png",
    "distant": "distant-base-feather.png",
    "mid": "mid-base-feather.png",
    "closeup": "closeup-tip-feather.png",
}


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build() -> None:
    catalog = json.loads((SOURCE / "asset-manifest.json").read_text())
    OUTPUT.mkdir(parents=True, exist_ok=True)
    result = {}
    for name, entry in catalog.items():
        original = SOURCE / "working" / Path(entry["file"]).name
        assert sha256(original) == entry["sha256"], original
        with Image.open(original) as image:
            rgba = np.array(image.convert("RGBA"))
        assert [rgba.shape[1], rgba.shape[0]] == entry["size"], name
        record = {"source": str(original.relative_to(ROOT)), "sourceSha256": entry["sha256"]}
        if name in FEATHERS:
            mask_path = SOURCE / "masks" / FEATHERS[name]
            with Image.open(mask_path) as mask_image:
                mask = np.array(mask_image.convert("RGB").getchannel("R"))
            assert mask.shape == rgba.shape[:2], mask_path
            rgba[:, :, 3] = np.rint(rgba[:, :, 3].astype(np.float32) * mask / 255).astype(np.uint8)
            record["featherMask"] = str(mask_path.relative_to(ROOT))
            record["featherSha256"] = sha256(mask_path)
        output = OUTPUT / (original.stem + ".webp")
        Image.fromarray(rgba, "RGBA").save(output, format="WEBP", lossless=True, method=6)
        with Image.open(output) as encoded:
            decoded = np.array(encoded.convert("RGBA"))
        assert np.array_equal(decoded[:, :, 3], rgba[:, :, 3]), name
        visible = rgba[:, :, 3] > 0
        assert np.array_equal(decoded[:, :, :3][visible], rgba[:, :, :3][visible]), name
        record.update({"runtime": str(output.relative_to(ROOT)), "runtimeSha256": sha256(output), "size": entry["size"]})
        result[name] = record
    (SOURCE / "runtime-manifest.json").write_text(json.dumps(result, indent=2) + "\n")
    print(f"Built {len(result)} full-resolution, lossless WebP textures in {OUTPUT}")


if __name__ == "__main__":
    build()
