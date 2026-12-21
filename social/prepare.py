"""Cut the stereo program on the exact 30 fps picture clock. No TTS dependencies."""

from pathlib import Path
import json, subprocess, wave, sys
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "build"
OUT.mkdir(exist_ok=True)


def decode(src):
    buf = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(src),
            "-ar",
            "48000",
            "-ac",
            "2",
            "-f",
            "f32le",
            "-",
        ]
    )
    return np.frombuffer(buf, dtype="<f4").reshape(-1, 2).copy()


def prepare(key, spec):
    # All marks are recorded in source time. The users master has a clipped first syllable.
    x = decode(ROOT / "audio" / (spec["source"] + ".m4a"))
    if key == "Users":
        n = round(0.695 * 48000)
        take = x[round(75.945 * 48000) :][:n]
        dest = x[round(61.878 * 48000) :][:n]
        blend = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / 1080)[
            :, None
        ]
        dest[:] = dest * (1 - blend) + take * blend
    segments = []
    for i, (start, stop) in enumerate(spec["ranges"]):
        seg = x[start * 1600 : stop * 1600].copy()
        size = (stop - start) * 1600
        if len(seg) < size:
            seg = np.pad(seg, ((0, size - len(seg)), (0, 0)))
        if i:
            seg[:3000] *= np.linspace(0, 1, 3000)[:, None]
        if i + 1 < len(spec["ranges"]):
            seg[-3000:] *= np.linspace(1, 0, 3000)[:, None]
        segments.append(seg)
    result = np.vstack(segments)
    with wave.open(str(OUT / (key + ".wav")), "wb") as out:
        out.setparams((2, 2, 48000, 0, "NONE", "NONE"))
        out.writeframes((np.clip(result, -1, 1) * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    for key, spec in json.loads((ROOT / "social/cuts.json").read_text()).items():
        prepare(key, spec)
