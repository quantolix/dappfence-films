import av, cv2, numpy as np, json, time, os, sys, subprocess as sp
from pathlib import Path

cv2.setNumThreads(1)
fps = 30
w, h = 1920, 1080
cut = sys.argv[1]
import warnings

warnings.filterwarnings("ignore", category=DeprecationWarning)
assert cut in ("long", "short")
proof = False
mode = "short" if proof else cut
edit = json.load(open(mode + ".json"))
if proof:
    edit = edit[:2]
plates = json.load(open("art.json"))
starts = np.cumsum([0] + [p["length"] for p in plates])[:-1]
src = "proofart.mp4" if proof else "art.mp4"


def read(path, start=0, n=None):
    with av.open(path) as c:
        st = c.streams.video[0]
        st.thread_count = 2
        if start:
            c.seek(
                int((start - 0.12) / float(st.average_rate * st.time_base)), stream=st
            )
        for f in c.decode(video=0):
            pos = round(f.pts * st.time_base * st.average_rate)
            if pos < start:
                continue
            if n and pos >= start + n:
                break
            yield f


def ease(t):
    t = min(max(0.0, t), 1.0)
    return t**3 * (10 - 15 * t + 6 * t * t)


def at(arr, width, height):
    flat = arr.reshape(-1)
    q = width * height
    return [
        flat[:q].reshape(height, width),
        flat[q : q + q // 4].reshape(height // 2, width // 2),
        flat[q + q // 4 :].reshape(height // 2, width // 2),
    ]


mask = cv2.imread("alpha.png", 0)


def to420(x):
    return x.to_ndarray(format="yuv420p")


corners = []
for d in [1, 2]:
    m = cv2.resize(mask, (1596 // d, 900 // d), interpolation=cv2.INTER_AREA)
    iy, ix = np.where(m < 255)
    corners.append((iy, ix, m[iy, ix].astype(np.float32) / 255))


def overlay(base, layers):
    for i, (out, img) in enumerate(zip(at(base, w, h), layers)):
        d = 1 if not i else 2
        a = out[128 // d : 1028 // d, 162 // d : 1758 // d]
        y, x, v = corners[d - 1]
        save = a[y, x] * (1 - v) + img[y, x] * v
        np.copyto(a, img)
        a[y, x] = save


def blend(a, b, r):
    return cv2.addWeighted(a, 1 - r, b, r, 0)


def shot(v):
    k = v["plate"]
    id = v["id"]
    n = v["n"]
    bg = read(src, int(starts[k]), plates[k]["length"])
    if id.startswith("@"):
        for x in bg:
            yield to420(x)
        return
    images = [to420(x) for x in bg]
    assert len(images) == 26, len(images)
    path = f"raw/{id}.mp4"
    end = json.load(open("raw/" + id + ".json"))["end"]
    t0 = v["trim"]
    t1 = v["until"] or end - 0.04
    # Map narration beats to measured event times. Preserve order, never loop.
    keys = [[0, t0]] + v["anchors"] + [[n / 30, t1]]
    if id == "config" and mode == "long":
        keys = [[0, 0], [3.4, 4.78], [6.72, 7.98], [11.9, 10.6], [n / 30, t1]]
    if id == "counts" and mode == "short":
        keys = [[0, 2.71], [1.41, 4.73], [2.78, 7.8], [4.62, 10.14], [n / 30, 13.82]]
    if id == "signer":
        keys = [[0, 0.52], [1.59, 3.58], [3.38, 6.35], [6.65, 8.69], [n / 30, t1]]
    if id == "hashes" and mode == "long":
        keys = [
            [0, 0],
            [2.04, 1.52],
            [5.33, 3.75],
            [7.55, 5.46],
            [9.98, 7.48],
            [n / 30, t1],
        ]
    if id == "hashes" and mode == "short":
        keys = [[0, 0.72], [1.06, 2.58], [2.8, 5.12], [4.99, 7.77], [n / 30, t1]]
    if id == "counts" and mode == "long":
        keys = [
            [0, 0],
            [4.87, 4.22],
            [7.48, 7.54],
            [9.59, 9.86],
            [11.24, 12.56],
            [n / 30, t1],
        ]
    if id == "worker" and mode == "long":
        keys = [[0, 0], [2.72, 4.12], [3.88, 5.65], [5.7, 7.8], [n / 30, t1]]
    if id == "build" and mode == "long":
        keys = [
            [0, 0],
            [4.7, 4.74],
            [8.94, 7.88],
            [13.8, 10.13],
            [16.14, 11.56],
            [17.97, 13.98],
            [n / 30, t1],
        ]
    if id == "intro":
        keys = [[0, 0], [5.54, 4.69], [6.67, 5.68], [n / 30, t1]]
    if id == "match":
        keys = [[0, 0], [2.55, 4.27], [5, 6.77], [7.75, 9.8], [n / 30, t1]]
    if id == "worker" and mode == "short":
        keys = [[0, 0.66], [2.49, 4.32], [n / 30, 8.93]]
    if id == "preview" and mode == "short":
        keys = [[0, 0.23], [3.75, 7.1], [n / 30, 9.9]]
    if id == "tag":
        keys = [[0, 0], [3.24, 5.38], [4.67, 7.96], [6.78, 10.57], [n / 30, 13.15]]
    times = np.interp(np.arange(n) / 30, *np.array(keys).T)
    with av.open(path) as c:
        stream = c.streams.video[0]
        stream.thread_count = 2
        frames = c.decode(video=0)
        pts = -1
        frame = None
        for i, tm in enumerate(times):
            while pts < tm - 0.0111:
                z = next(frames, None)
                if z is None:
                    break
                pts = float(z.pts * stream.time_base)
                frame = z
            p = i * 24.98 / (n - 1)
            j = int(p)
            base = blend(images[j], images[j + 1], p - j)
            data = at(to420(frame), 1596, 900)
            overlay(base, data)
            annotate(base, id, i / 30, n / 30)
            yield base


from functools import lru_cache

layout = json.load(open("labels/layout.json"))


@lru_cache(None)
def decal(id):
    x, y, W, H = layout[id]
    rgba = cv2.imread("labels/" + id + ".png", cv2.IMREAD_UNCHANGED)
    channels = at(cv2.cvtColor(rgba, cv2.COLOR_BGRA2YUV_I420), W, H)
    a = rgba[:, :, 3].astype(np.float32) / 255
    b = cv2.resize(a, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    return list(zip(channels, [a, b, b]))


def annotate(base, id, t, dur):
    when = {
        "key": 3.03,
        "measure": 3.91,
        "verify": 5.6,
        "versions": 6.82,
        "release": 4.75 if mode == "long" else 3.72,
        "counts": 8.21 if mode == "long" else 3.07,
        "match": 5.4,
        "config": 6.98 if mode == "long" else 3.18,
        "intro": 6.72,
        "worker": 5.91 if mode == "long" else 3.32,
    }
    if id not in when:
        return
    a = ease((t - when[id]) / 0.48) * ease((dur - 0.093 - t) / 0.32)
    if a <= 0:
        return
    x, y, W, H = layout[id]
    y += int(15 * (1 - a)) * 2
    for i, (out, (color, alpha)) in enumerate(zip(at(base, w, h), decal(id))):
        d = 1 if not i else 2
        bg = out[y // d : (y + H) // d, x // d : (x + W) // d]
        alpha = alpha * a
        bg[:] = np.rint(bg * (1 - alpha) + color * alpha).astype(np.uint8)


def report_frame(id):
    base = to420(next(read("proofart.mp4", 10, 1)))
    path = "raw/" + id + ".mp4"
    end = json.load(open("raw/" + id + ".json"))["end"]
    overlay(base, at(to420(next(read(path, round((end - 0.88) * 45), 1))), 1596, 900))
    annotate(base, id, 12, 15)
    cv2.imwrite(
        "checks/test-" + id + ".jpg",
        cv2.resize(
            cv2.cvtColor(base, cv2.COLOR_YUV2BGR_I420),
            (768, 432),
            interpolation=cv2.INTER_AREA,
        ),
    )


def sequence():
    buf = []
    prior = None
    for v in edit:
        print(cut, v["id"], round(time.time() - clock, 1), flush=True)
        f = -1
        for f, img in enumerate(shot(v)):
            if f == 0 and buf:
                prior = buf[-1]
                for j, old in enumerate(buf):
                    yield blend(old, img, ease((j + 1) / 9))
                buf = []
            if f < 4 and prior is not None:
                img = blend(prior, img, ease((f + 5) / 9))
            if f >= v["n"] - 4:
                buf.append(img)
            else:
                yield img
        assert f == v["n"] - 1, (v, f)
    yield from buf


clock = time.time()
path = cut + "-body.mp4"
with av.open(path, mode="w", format="mp4") as out:
    dst = out.add_stream("libx264", rate=30)
    dst.width = w
    dst.height = h
    dst.pix_fmt = "yuv420p"
    dst.thread_count = 3
    dst.options = {"crf": "17", "preset": "veryfast", "g": "90", "tune": "animation"}
    for i, canvas in enumerate(sequence()):
        vf = av.VideoFrame.from_ndarray(canvas, format="yuv420p")
        vf.pts = i
        for pkt in dst.encode(vf):
            out.mux(pkt)
    for pkt in dst.encode():
        out.mux(pkt)
assert i + 1 == sum(v["n"] for v in edit)
print(i + 1, "frames in", round(time.time() - clock, 1), flush=True)

target = "DappFence-Developer-" + ("Walkthrough" if cut == "long" else "Quickstart")
audio = Path("../../audio") / (target + ".m4a")
dest = Path("../../masters")
dest.mkdir(exist_ok=True)
sp.run(
    [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        path,
        "-i",
        str(audio),
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-t",
        str((i + 1) / 30),
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        str(dest / (target + ".mp4")),
    ],
    check=True,
)
