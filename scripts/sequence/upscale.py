"""AI-upscales every frame_*.png in <in_dir> to a 3840x2160 master in <out_dir>.

Real-ESRGAN realesr-general-x4v3 (a compact, video-friendly model: little frame-to-frame shimmer)
runs at 4x on Apple Silicon (MPS) or CUDA, then the result is area-downscaled to 4K, so every
output pixel is supersampled. Used by export-frames.sh; needs torch, numpy and pillow.

usage: python3 scripts/sequence/upscale.py <in_dir> <out_dir>
"""

import sys
import urllib.request
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from PIL import Image

WEIGHTS_URL = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth"
WEIGHTS = Path.home() / ".cache" / "realesrgan" / "realesr-general-x4v3.pth"
OUT_SIZE = (2160, 3840)


class SRVGGNetCompact(nn.Module):
    """The realesr-general-x4v3 architecture: a plain conv stack, then a 4x pixel shuffle."""

    def __init__(self, features=64, convs=32, scale=4):
        super().__init__()
        body = [nn.Conv2d(3, features, 3, 1, 1), nn.PReLU(features)]
        for _ in range(convs):
            body += [nn.Conv2d(features, features, 3, 1, 1), nn.PReLU(features)]
        body.append(nn.Conv2d(features, 3 * scale * scale, 3, 1, 1))
        self.body = nn.ModuleList(body)
        self.shuffle = nn.PixelShuffle(scale)
        self.scale = scale

    def forward(self, x):
        out = x
        for layer in self.body:
            out = layer(out)
        return self.shuffle(out) + F.interpolate(x, scale_factor=self.scale, mode="nearest")


def main(in_dir: Path, out_dir: Path):
    if not WEIGHTS.exists():
        WEIGHTS.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(WEIGHTS_URL, WEIGHTS)
    device = torch.device("mps" if torch.backends.mps.is_available() else "cuda" if torch.cuda.is_available() else "cpu")
    half = device.type != "cpu"
    net = SRVGGNetCompact()
    net.load_state_dict(torch.load(WEIGHTS, map_location="cpu")["params"])
    net = net.to(device).eval()
    if half:
        net = net.half()

    out_dir.mkdir(parents=True, exist_ok=True)
    frames = sorted(in_dir.glob("frame_*.png"))
    for i, src in enumerate(frames, 1):
        pixels = np.array(Image.open(src).convert("RGB"))
        x = torch.from_numpy(pixels).permute(2, 0, 1)[None].to(device)
        x = (x.half() if half else x.float()) / 255
        with torch.no_grad():
            y = F.interpolate(net(x).clamp(0, 1).float(), size=OUT_SIZE, mode="area")
        out = (y[0].permute(1, 2, 0).cpu().numpy() * 255 + 0.5).astype(np.uint8)
        Image.fromarray(out).save(out_dir / src.name, compress_level=1)
        print(f"\r  upscaled {i}/{len(frames)}", end="", flush=True)
    print()


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
