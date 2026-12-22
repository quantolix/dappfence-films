"""Run with Python and ffprobe. Validate source timing, optional renders, and release hygiene."""

from pathlib import Path
import subprocess, json, re

R = Path(__file__).resolve().parents[1]
spec = json.loads((R / "social/cuts.json").read_text())


def probe(file):
    return json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(file)]
        )
    )["streams"]


def check_stems(key, frames):
    for folder, channels in [("dialogue", 1), ("beds", 2)]:
        path = R / "audio" / folder / f"{key}.flac"
        (a,) = probe(path)
        assert a["codec_name"] == "flac" and a["channels"] == channels, path
        assert a["time_base"] == "1/48000" and a["duration_ts"] == frames * 1600, path
        assert a["sample_fmt"] == "s16", path


def ms(time):
    h, m, s, f = map(int, re.split(r"[:,]", time))
    return ((h * 60 + m) * 60 + s) * 1000 + f


def check(name, frames, size, media_dir, script):
    captions = (R / "subtitles" / (name + ".en.srt")).read_text().strip().split("\n\n")
    lines = (R / "scripts" / (script + ".txt")).read_text().splitlines()
    assert len(captions) == len(lines)
    prev = 0
    for i, entry in enumerate(captions):
        n, t, *body = entry.splitlines()
        a, b = map(ms, t.split(" --> "))
        assert int(n) == i + 1 and 0 <= prev <= a < b <= round(frames * 1000 / 30)
        assert 0 < len(body) <= 2 and max(map(len, body)) <= 42
        assert " ".join(body) == lines[i].split(" ", 1)[1]
        assert abs(float(lines[i].split()[0]) * 1000 - a) < 1.1
        prev = b
    (a,) = probe(R / "audio" / (name + ".m4a"))
    assert (
        a["codec_name"] == "aac"
        and a["channels"] == 2
        and abs(float(a["duration"]) - frames / 30) < 0.034
    )
    path = R / media_dir / (name + ".mp4")
    if path.exists():
        v, a = probe(path)
        assert v["codec_name"] == "h264" and v["r_frame_rate"] == "30/1"
        assert [v["width"], v["height"]] == size and int(v["nb_frames"]) == frames
        assert (
            a["codec_name"] == "aac" and abs(float(a["duration"]) - frames / 30) < 0.034
        )
    print(
        name,
        frames,
        len(lines),
        "cues",
        "with picture" if path.exists() else "source only",
    )


for k, total in [("Users", 2411), ("Build", 9401), ("Check", 3752)]:
    src = spec[k]["source"]
    check(src, total, [1920, 1080], "masters", k)
    check_stems(k, total)
    intervals = spec[k]["ranges"]
    assert all(0 <= a < b <= total for a, b in intervals)
    length = sum(b - a for a, b in intervals)
    check_stems(k + "-social", length)
    for out, size in [("X", [1920, 1080]), ("TikTok", [1080, 1920])]:
        stem = f"DappFence-{k}-{out}"
        check(stem, length, size, "build", stem)
    assert (R / "audio" / f"DappFence-{k}-X.m4a").read_bytes() == (
        R / "audio" / f"DappFence-{k}-TikTok.m4a"
    ).read_bytes()
for mode, total in [("short", 3752), ("long", 9401)]:
    d = R / "production/developers"
    edits = json.loads((d / (mode + ".json")).read_text())
    assert sum(s["n"] for s in edits) == total
    for scene in edits:
        if not scene["id"].startswith("@"):
            for ext in [".mp4", ".json"]:
                assert (d / "raw" / (scene["id"] + ext)).is_file()
for plate, n in [("comparison", 429), ("warning", 340), ("close", 151)]:
    (v,) = probe(R / "production/users/public" / f"{plate}.mp4")
    assert int(v["nb_frames"]) == n
if (R / ".git").exists():
    paths = subprocess.check_output(
        ["git", "-C", str(R), "ls-files"], text=True
    ).splitlines()
    for path in paths:
        p = R / path
        assert not p.is_symlink()
        assert not re.search(
            r"(^|/)(\.env(\.|$)|node_modules/|masters/|build/)|\.(onnx|pt|pth|safetensors|ckpt|wav|key|pem|pkl|npz)$",
            path,
            re.I,
        ), path
        if p.suffix == ".flac":
            assert p.parent in (R / "audio/dialogue", R / "audio/beds"), path
            assert p.stem.removesuffix("-social") in spec, path
        if p.suffix == ".mp4":
            assert all(s["codec_type"] == "video" for s in probe(p)), path
        if p.suffix in [
            ".py",
            ".ts",
            ".tsx",
            ".md",
            ".json",
            ".cjs",
            ".sh",
            ".txt",
            ".js",
        ]:
            assert not re.search(
                r"-----BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[a-zA-Z0-9]{30,}|SECRET_KEY=[0-9a-f]{64}",
                p.read_text(),
            ), path
for doc in [*sorted(R.glob("*.md")), *sorted((R / "docs").glob("*.md"))]:
    for href in re.findall(r"\]\(([^\s)]+)\)", doc.read_text()):
        if href.startswith(("https://", "http://", "#")):
            continue
        dest = (doc.parent / href.split("#", 1)[0]).resolve()
        assert dest.is_relative_to(R) and dest.exists(), (doc.name, href)

print("All checks passed")
