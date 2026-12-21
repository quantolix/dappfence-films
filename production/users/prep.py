import json, numpy as np, subprocess as sp
from pathlib import Path

c = json.load(open("cues.json"))
import sys

times = json.load(open("times.json")) if Path("times.json").exists() else {}


def stretch(name, keys):
    if len(sys.argv) > 1 and name not in sys.argv:
        return
    times[name] = keys
    k = np.array(keys)
    assert (np.diff(k, axis=0) > 0).all(), k
    h = 928 if name == "warn" else 880
    n = 1584 * h * 3
    src = sp.Popen(
        [
            "ffmpeg",
            "-v",
            "error",
            "-threads",
            "2",
            "-i",
            f"public/{name}.mp4",
            "-pix_fmt",
            "yuv444p",
            "-f",
            "rawvideo",
            "-",
        ],
        stdout=sp.PIPE,
    )
    dst = sp.Popen(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pixel_format",
            "yuv444p",
            "-s",
            f"1584x{h}",
            "-r",
            "30",
            "-i",
            "-",
            "-threads",
            "3",
            "-c:v",
            "libx264",
            "-crf",
            "8",
            "-preset",
            "veryfast",
            "-pix_fmt",
            "yuv444p",
            f"public/{name}-time.mp4",
        ],
        stdin=sp.PIPE,
    )
    idx = -1
    for j in range(round(k[-1, 0] * 30)):
        target = int(round(30 * np.interp(j / 30, k[:, 0], k[:, 1])))
        while idx < target:
            d = src.stdout.read(n)
            if len(d) == n:
                frame = d
            idx += 1
        dst.stdin.write(frame)
    src.stdout.read()
    src.wait()
    dst.stdin.close()
    assert dst.wait() == 0
    print(name, j + 1, flush=True)


stretch(
    "swap",
    [
        (0, 0),
        (c["address"], 1.7),
        (c["design"], 2.78),
        (c["familiar"] + 0.95, 3.59),
        (c["uniswap"] - 0.34, 4.65),
        (c["usdc"], 7.05),
        (c["quote"], 8.34),
        (c["imagine"] + 0.08, 8.61),
        (c["attack"] - 1.55, 12.2),
        (c["attack"] + 0.36, 14.0),
    ],
)
stretch(
    "bybit",
    [
        (0, 0),
        (c["amount"] - c["fbi"] + 0.27, 1.82),
        (c["amount"] - c["fbi"] + 1.85, 3.2),
        (c["why"] - c["fbi"] + 0.87, 7),
    ],
)
s = c["blocking"] - 1.5
stretch(
    "warn",
    [
        (0, 0),
        (c["warning"] - s - 0.34, 1.915),
        (c["close"] - s - 0.82, 12.7),
        (c["close"] - s + 0.67, 14.15),
        (c["end"] - s + 0.46, 22),
    ],
)
json.dump(times, open("times.json", "w"))
