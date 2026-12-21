from pathlib import Path
import numpy as np, json
from scipy.io import wavfile
from scipy.signal import sosfiltfilt, butter

root = Path(".")
import sys

cut = sys.argv[1]
c = json.load(open(cut + ".json"))
sr = 48000
n = sum(v["n"] for v in c) * 1600
# Original score. Sparse felt-like notes and low sustained triads with a soft stereo spread.
music = np.zeros((n, 2))


def tone(when, duration, pitch, volume, pan, pad=False):
    i = round(when * sr)
    count = min(n - i, round(duration * sr))
    if count <= 0:
        return
    t = np.arange(count) / sr
    freq = 440 * 2 ** ((pitch - 69) / 12)
    env = (1 - np.exp(-t / (0.42 if pad else 0.015))) * np.minimum(
        1, (duration - t) / (0.55 if pad else 0.12)
    )
    if not pad:
        env *= np.exp(-t * 2.4)
    wave = (
        (
            np.sin(2 * np.pi * freq * t)
            + 0.19 * np.sin(4 * np.pi * freq * t + 0.31)
            + 0.06 * np.sin(6 * np.pi * freq * t)
        )
        * env
        * volume
    )
    music[i : i + count, 0] += wave * (1 - pan) ** 0.5
    music[i : i + count, 1] += wave * pan**0.5


chords = [
    [50, 57, 61, 66, 69],
    [45, 52, 59, 61, 64],
    [47, 54, 57, 62, 66],
    [43, 50, 57, 59, 62],
]
rng = np.random.default_rng(922)
for j, when in enumerate(np.arange(0, n / sr - 1.9, 3.2)):
    notes = chords[j % 4]
    for k, pitch in enumerate(notes[:4]):
        tone(when, 3.45, pitch, 0.009, 0.20 + k * 0.18, True)
    for k, beat in enumerate([0, 0.6, 1.2, 2, 2.8]):
        pitch = notes[[2, 3, 4, 1, 3][k]] + 12
        if (j % 7 in (2, 3) and k not in [1, 3]) or (j % 4 == 2 and k == 2):
            continue
        if j % 8 in (4, 6):
            pitch -= 12
        tone(
            when + beat,
            1.48,
            pitch,
            0.012 if k != 0 else 0.019,
            0.25 if k % 2 else 0.71,
        )
        tone(when + beat + 0.31, 1, pitch, 0.004, 0.7 if k % 2 else 0.27)


def effect(at, duration, f1, f2, level):
    i = round(at * sr)
    t = np.arange(round(duration * sr)) / sr
    phase = 2 * np.pi * t * (f1 + 0.5 * (f2 - f1) * t / duration)
    signal = np.sin(phase) * np.exp(-t * 5 / duration) * np.minimum(1, t * 900)
    music[i : i + len(t)] += signal[:, None] * level


for v in c[1:]:
    at = v["start"] / 30
    if v["id"] in [
        "@brand",
        "@scope",
        "@sign",
        "@deploy",
        "@runtime",
        "@end",
        "build",
        "preview",
        "worker",
        "release",
    ]:
        i = round((at - 0.29) * sr)
        nsw = int(sr * 0.65)
        swoop = sosfiltfilt(
            butter(2, [270, 2600], fs=sr, btype="bandpass", output="sos"),
            rng.normal(size=nsw),
        )
        position = np.linspace(0, 1, nsw)
        music[i : i + nsw] += (
            swoop[:, None]
            * np.sin(np.pi * position[:, None]) ** 4
            * 0.016
            * np.array([1 - position, position]).T
        )
        effect(at, 0.52, 118, 60, 0.025)
    if v["id"] == "@end":
        for k, pitch in enumerate([62, 69, 73, 78]):
            tone(at + 3.32 + 0.18 * k, 2.35, pitch, 0.02, 0.4 + 0.09 * k)
    if v["id"] in ["counts", "match", "signer", "verify", "config"]:
        tone(at + 0.19, 0.76, 76, 0.015, 0.47)
for at in [1.46, 6.67]:
    effect(at, 0.06, 1210, 380, 0.018)
    effect(at + 0.018, 0.06, 720, 308, 0.014)
music *= np.minimum(1, np.arange(n)[:, None] / (sr * 0.19))
music *= np.minimum(1, (n - np.arange(n)[:, None]) / (sr * 0.88))
wavfile.write(cut + "-music.wav", sr, np.int16(np.clip(music, -1, 1) * 32767))
