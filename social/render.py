"""Frame-indexed EDL for the DappFence social cuts. Run from any directory."""

from fractions import Fraction
from pathlib import Path
import json, subprocess, sys
import av
import cv2
import numpy as np

BASE = Path(__file__).resolve().parents[1]
BUILD = BASE / "build"
FPS = 30
SPECS = json.loads((BASE / "social/cuts.json").read_text())
# Additional picture handles skip the previous chapter's dissolve. Sound stays on the original clock.
HANDLES = {
    1141: (21, 0),
    332: (4, 0),
    2739: (5, 0),
    5290: (6, 0),
    9200: (6, 0),
    2315: (0, 0),
}
cv2.setNumThreads(1)


def picture(source, start, stop):
    left, right = HANDLES.get(start, (0, 0))
    with av.open(str(source)) as c:
        st = c.streams.video[0]
        st.thread_count = 2
        c.seek(int(start / FPS / st.time_base), stream=st, backward=True)
        images = c.decode(video=0)
        at = -1
        for i in range(stop - start):
            # Recover sync within the opening second of each chapter.
            target = start + i + round(left * max(0, 1 - i / (left * 2 + 16)))
            while at < target:
                v = next(images)
                at = round(v.pts * st.time_base * FPS)
            yield start + i, v


def frames(key, portrait):
    spec = SPECS[key]
    source = BASE / "masters" / (spec["source"] + ".mp4")
    ranges = spec["ranges"]
    total = sum(b - a for a, b in ranges)
    if portrait:
        from portrait import Layout

        layout = Layout(key, spec, total)
    counter = 0
    for j, (start, stop) in enumerate(ranges):
        for t, v in picture(source, start, stop):
            edge = min(
                t - start if j else 50, stop - t - 1 if j + 1 < len(ranges) else 50
            )
            if portrait:
                pic = layout.draw(v.to_ndarray(format="bgr24"), t / FPS, counter)
            if edge < 4 or portrait:
                if not portrait:
                    pic = v.to_ndarray(format="bgr24")
                if edge < 4:
                    # A brief glass wash over the hard cut, never full white.
                    u = 0.81 * (1 - edge / 4) ** 2
                    pic = cv2.convertScaleAbs(pic, alpha=1 - u, beta=246 * u)
                v = av.VideoFrame.from_ndarray(pic, format="bgr24")
            yield v
            counter += 1
    assert counter == total


def render(key, portrait):
    out = BUILD / ("DappFence-" + key + ("-TikTok" if portrait else "-X") + ".mp4")
    raw = BUILD / (out.stem + "-picture.mp4")
    with av.open(str(raw), "w") as target:
        stream = target.add_stream("libx264", rate=FPS)
        stream.width, stream.height = (1080, 1920) if portrait else (1920, 1080)
        stream.pix_fmt = "yuv420p"
        stream.thread_count = 3
        stream.options = {
            "crf": "16",
            "preset": "veryfast",
            "g": "60",
            "tune": "animation",
        }
        for i, frame in enumerate(frames(key, portrait)):
            frame.pts = i
            frame.time_base = Fraction(1, FPS)
            frame.pict_type = 0
            for packet in stream.encode(frame):
                target.mux(packet)
        for packet in stream.encode():
            target.mux(packet)
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-i",
            str(raw),
            "-i",
            str(BUILD / (key + ".wav")),
            "-map",
            "0:v",
            "-map",
            "1:a",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "224k",
            "-movflags",
            "+faststart",
            str(out),
        ],
        check=True,
    )
    raw.unlink()
    print(out.name, i + 1, flush=True)


if __name__ == "__main__":
    for key in sys.argv[2:] or SPECS.keys():
        render(key, sys.argv[1] == "portrait")
