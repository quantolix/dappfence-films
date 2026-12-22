"""Prepare separate picture, dialogue, score and subtitle files for a Premiere edit."""

import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import wave

ROOT = Path(__file__).resolve().parents[1]
CUTS = json.loads((ROOT / "social/cuts.json").read_text())


def run(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-nostdin", *args], check=True)


def media(path):
    return json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", path]
        )
    )["streams"]


def export(key, version):
    full = version == "full"
    name = CUTS[key]["source"] if full else f"DappFence-{key}-{version}"
    source = ROOT / ("masters" if full else "build") / f"{name}.mp4"
    target = ROOT / "build/handoff" / name
    if not source.is_file():
        raise SystemExit(f"Missing {source}. See docs/EDITS.md for picture inputs.")
    if target.exists():
        raise SystemExit(f"Move the existing package before exporting again: {target}")
    (picture,) = [s for s in media(source) if s["codec_type"] == "video"]
    size = (1080, 1920) if version == "TikTok" else (1920, 1080)
    if (
        picture["r_frame_rate"] != "30/1"
        or (picture["width"], picture["height"]) != size
    ):
        raise SystemExit(f"Expected a {size[0]} x {size[1]} picture at 30 fps")
    frames = int(picture["nb_frames"])
    stem = key if full else key + "-social"
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        folder = Path(tmp) / name
        folder.mkdir()
        for part, filename, channels in [
            ("dialogue", "Dialogue.wav", 1),
            ("beds", "Music-FX.wav", 2),
        ]:
            path = folder / filename
            run(
                "-i",
                ROOT / "audio" / part / f"{stem}.flac",
                "-map",
                "0:a:0",
                "-c:a",
                "pcm_s16le",
                path,
            )
            with wave.open(str(path), "rb") as wav:
                if (wav.getnchannels(), wav.getframerate(), wav.getnframes()) != (
                    channels,
                    48000,
                    frames * 1600,
                ):
                    raise SystemExit(
                        f"Check the length or format of {part}/{stem}.flac against {source.name}"
                    )
        run(
            "-i",
            source,
            "-map",
            "0:v:0",
            "-c:v",
            "copy",
            "-an",
            "-map_metadata",
            "-1",
            folder / "Picture.mp4",
        )
        shutil.copyfile(ROOT / "subtitles" / f"{name}.en.srt", folder / "English.srt")
        shutil.copyfile(
            ROOT / "scripts" / f"{key if full else name}.txt", folder / "Script.txt"
        )
        (folder / "README.txt").write_text(
            f"{name} | {size[0]} x {size[1]} | 30 fps | {frames} frames\n"
            "Create a sequence from Picture.mp4. Place Dialogue.wav and Music-FX.wav on "
            "separate tracks starting at frame zero. Center the mono voice. Add English.srt "
            "as a caption track if needed. Keep the original program mix muted. "
            "See VOICE.md for levels and editorial notes.\n",
            encoding="utf-8",
        )
        folder.rename(target)
    print(target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("film", choices=CUTS)
    parser.add_argument(
        "version", nargs="?", choices=["full", "X", "TikTok"], default="full"
    )
    args = parser.parse_args()
    export(args.film, args.version)
