"""Generate nine sidecars and six derived scripts from approved English cue sheets."""

from pathlib import Path
import json

BASE = Path(__file__).resolve().parents[1]
S = BASE / "scripts"
specs = json.loads((BASE / "social/cuts.json").read_text())
endings = {"Users": 76.97, "Build": 312.0, "Check": 123.70}


def stamp(t):
    q = round(t * 1000)
    h, q = divmod(q, 3600000)
    m, q = divmod(q, 60000)
    s, ms = divmod(q, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def wrap(s):
    if len(s) <= 42:
        return s
    options = []
    for i, c in enumerate(s):
        if c != " " or max(i, len(s) - i - 1) > 42:
            continue
        a, b = s[:i], s[i + 1 :]
        score = abs(len(a) - len(b)) * 0.55
        if a[-1] in ",.?!":
            score -= 12
        if (
            a.split()[-1].lower()
            in "a an the your to it is and of its that or for with".split()
        ):
            score += 24
        if b.split()[0].lower() in (
            "and",
            "before",
            "when",
            "because",
            "if",
            "with",
            "that",
        ):
            score -= 5
        options.append((score, a + "\n" + b))
    assert options, s
    return min(options)[1]


def write(name, lines, original=False):
    assert lines
    out = ""
    for i, (start, stop, line) in enumerate(lines):
        assert 0 <= start < stop and (i == 0 or start >= lines[i - 1][1])
        out += f"{i + 1}\n{stamp(start)} --> {stamp(stop)}\n{wrap(line)}\n\n"
    (BASE / "subtitles" / (name + ".en.srt")).write_text(out)
    if not original:
        (S / (name + ".txt")).write_text(
            "".join(f"{a:.3f} {line}\n" for a, b, line in lines)
        )
    print(name, len(lines), round(max(len(x) / (b - a) for a, b, x in lines), 1))


for key, spec in specs.items():
    content = [
        row.split(" ", 1)
        for row in (S / (key + ".txt")).read_text().splitlines()
        if row.strip()
    ]
    starts = [float(a) for a, _ in content] + [endings[key]]
    full = [
        (starts[i], min(starts[i] + 5.8, starts[i + 1] - 0.04), s)
        for i, (_, s) in enumerate(content)
    ]
    write(spec["source"], full, True)
    out = []
    offset = 0
    for l, h in spec["ranges"]:
        for a, b, line in full:
            if l / 30 <= a < h / 30:
                out.append(
                    (
                        offset / 30 + a - l / 30,
                        offset / 30 + min(b, h / 30 - 0.02) - l / 30,
                        line,
                    )
                )
        offset += h - l
    for version in ["X", "TikTok"]:
        write("DappFence-" + key + "-" + version, out)
