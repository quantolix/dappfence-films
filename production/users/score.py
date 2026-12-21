from pathlib import Path
import numpy as np, json
from scipy.io import wavfile
from scipy.signal import sosfiltfilt, butter

root = Path(".")
c = json.load(open("cues.json"))
sr = 48000
n = 2411 * 1600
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
        if c["warning"] - 2 < when + beat < c["close"] and k != 0:
            continue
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


keyframes = json.load(open("times.json"))


def when(s, vid="swap"):
    tt, orig = np.array(keyframes[vid]).T
    return (
        np.interp(s, orig, tt)
        + {"swap": 0, "bybit": c["fbi"] - 0.45, "warn": c["blocking"] - 1.5}[vid]
    )


for at in [when(s) for s in [1.15, 3.59, 7.05, 8.62, 12.2]] + [
    when(1.83, "bybit"),
    when(14.15, "warn"),
    when(17.02, "warn"),
]:
    effect(at, 0.075, 1200, 365, 0.025)
    effect(at + 0.025, 0.062, 680, 310, 0.017)
for s in [1.52, 1.705, 1.89, 2.075, 4.63, 4.78, 4.93, 5.08]:
    effect(when(s), 0.033, rng.uniform(560, 990), 249, 0.014)
for k in [
    "address",
    "code",
    "attack",
    "routine",
    "signed",
    "fbi",
    "why",
    "auto",
    "back",
    "digit",
    "warning",
    "official",
    "end",
]:
    at = c[k]
    i = round((at - 0.29) * sr)
    nsw = int(sr * 0.65)
    swoop = sosfiltfilt(
        butter(2, [270, 2900], fs=sr, btype="bandpass", output="sos"),
        rng.normal(size=nsw),
    )
    position = np.linspace(0, 1, nsw)
    music[i : i + nsw] += (
        swoop[:, None]
        * np.sin(np.pi * position[:, None]) ** 4
        * 0.021
        * np.array([1 - position, position]).T
    )
    effect(at, 0.52, 118, 60, 0.038)
for k in ["approved", "trust", "logo", "design", "amount"]:
    tone(c[k], 0.79, 76, 0.019, 0.47)
for at in [c["warning"] - 0.1, c["warning"] + 0.21]:
    effect(at, 0.33, 526, 472, 0.021)
for k, pitch in enumerate([62, 69, 73, 78]):
    tone(c["verify"] + 0.18 * k, 2.35, pitch, 0.021, 0.4 + 0.09 * k)
music *= np.minimum(1, np.arange(n)[:, None] / (sr * 0.17))
music *= np.minimum(1, (n - np.arange(n)[:, None]) / (sr * 0.81))
wavfile.write("users-music.wav", sr, np.int16(np.clip(music, -1, 1) * 32767))
