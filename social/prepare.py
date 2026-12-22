"""Cut program audio or separate stems on the 30 fps picture clock."""

from pathlib import Path
import argparse, json, subprocess, wave
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "build"
OUT.mkdir(exist_ok=True)


def decode(src, channels=2):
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
            str(channels),
            "-f",
            "f32le",
            "-",
        ]
    )
    return np.frombuffer(buf, dtype="<f4").reshape(-1, channels).copy()


def cut_samples(key, spec, x):
    # All marks are recorded in source time. The users master has a clipped first syllable.
    if key == "Users" and spec.get("repairName", False):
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
    return np.vstack(segments)


def prepare(key, spec):
    x = decode(ROOT / "audio" / (spec["source"] + ".m4a"))
    result = cut_samples(key, spec, x)
    with wave.open(str(OUT / (key + ".wav")), "wb") as out:
        out.setparams((2, 2, 48000, 0, "NONE", "NONE"))
        out.writeframes((np.clip(result, -1, 1) * 32767).astype("<i2").tobytes())


def stems(key, spec):
    for folder, channels in [("dialogue", 1), ("beds", 2)]:
        path = ROOT / "audio" / folder
        x = decode(path / f"{key}.flac", channels)
        y = cut_samples(key, spec, x)
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-f",
                "f32le",
                "-ar",
                "48000",
                "-ac",
                str(channels),
                "-i",
                "-",
                "-sample_fmt",
                "s16",
                "-compression_level",
                "8",
                str(path / f"{key}-social.flac"),
            ],
            input=y.astype("<f4").tobytes(),
            check=True,
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--stems", action="store_true", help="Rebuild the six social FLAC files"
    )
    args = parser.parse_args()
    for key, spec in json.loads((ROOT / "social/cuts.json").read_text()).items():
        if args.stems:
            stems(key, spec)
        else:
            prepare(key, spec)
