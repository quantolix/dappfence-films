"""Portrait direction. Rectangles use original 1920x1080 coordinates, preserving aspect ratio."""

from pathlib import Path
from functools import lru_cache
import math
import cv2
import numpy as np
from PIL import Image, ImageFont, ImageDraw, ImageFilter

ASSETS = Path(__file__).resolve().parents[1] / "assets"
INK = "#0b3546"
TEAL = "#006c77"
W, H = 1080, 1920
# Source time (seconds), two-line heading, key takeaway, camera [left, top, width, height].
FIRST = (
    0,
    "Can you trust\nthis request?",
    "The code behind a transfer",
    (346, 197, 622, 593),
)
END = ("", "", None)
SCENES = {
    "Users": [
        (
            0,
            "Could you spot a\nhacked website?",
            "Uniswap  /  Swap screen",
            (836, 145, 940, 802),
        ),
        (
            2.94,
            "Same address.\nSame design.",
            "Familiar details can stay the same.",
            (547, 106, 824, 837),
        ),
        (
            8.65,
            "What changed\nbehind the page?",
            "Watch the token selection.",
            (680, 176, 580, 810),
        ),
        (13.56, "A familiar\nswap screen", "ETH   →   USDC", (533, 182, 855, 722)),
        (
            15.8,
            "What reaches\nyour wallet?",
            "A request can change behind the scenes.",
            (162, 176, 1596, 793),
        ),
        (
            38,
            "Check files\nbefore they run",
            "DappFence  /  Browser protection",
            (79, 150, 830, 799),
        ),
        (
            43.7,
            "Automatic\nbrowser checks",
            "The first visit must be trusted.",
            (108, 155, 709, 782),
        ),
        (
            50.12,
            "Do the file\nfingerprints match?",
            "Developers sign the list of fingerprints.",
            (134, 296, 1652, 638),
        ),
        (
            57.68,
            "Same amount.\nDifferent recipient.",
            "Illustration  /  Altered payment code",
            (149, 289, 1622, 637),
        ),
        (
            60.63,
            "Block the\nchanged file",
            "When blocking is enabled",
            (149, 289, 1622, 637),
        ),
        (64.05, "Security warning", "Stop before signing.", (416, 151, 1090, 792)),
        (65.88, "Don’t sign.\nDon’t connect.", "Close the tab.", (853, 193, 909, 686)),
        (
            69.82,
            "Close the tab",
            "Use a link you already trust.",
            (216, 117, 1222, 870),
        ),
        (
            71.32,
            "Check the official\naccount",
            "Safe  /  Bybit incident update",
            (303, 152, 1312, 841),
        ),
        (75.40, *END),
    ],
    "Build": [
        FIRST,
        (
            11,
            "It starts with\nthe files",
            "HTML   /   CSS   /   JavaScript",
            (466, 189, 1074, 815),
        ),
        (
            18.12,
            "Which files did\nthe team approve?",
            "A signed manifest is the reference.",
            (444, 195, 1068, 804),
        ),
        (91.2, "Build the release", "npm run build", (168, 190, 965, 785)),
        (
            95.76,
            "Follow the\nbuild output",
            "Runtime   →   script tag",
            (170, 370, 1004, 635),
        ),
        (
            104.77,
            "Hash the files.\nSign the list.",
            "integrity-manifest.json",
            (173, 452, 1005, 565),
        ),
        (
            176,
            "What runs in\nthe browser?",
            "The service worker checks each file.",
            (78, 297, 1764, 564),
        ),
        (185.29, "A mismatch\nblocks the file", "Protected mode", (80, 281, 1760, 572)),
        (
            188.34,
            "Deploy together",
            "Application   +   runtime   +   manifest",
            (163, 182, 962, 652),
        ),
        (306.6, *END),
    ],
    "Check": [
        FIRST,
        (
            77,
            "Load the build.\nReload once.",
            "The worker needs control of the page.",
            (149, 135, 1589, 860),
        ),
        (
            82.26,
            "Is the worker\nin control?",
            "Look for an active controller.",
            (485, 194, 1269, 776),
        ),
        (
            88.22,
            "Read the\nstatus report",
            "Trusted files   /   checks   /   blocks",
            (497, 209, 1249, 745),
        ),
        (
            90.16,
            "Read the\nstatus report",
            "5 trusted files   /   5 checks   /   0 blocks",
            (497, 209, 1249, 745),
        ),
        (
            95.15,
            "Compare the\nfile hashes",
            "JavaScript  /  Browser response",
            (504, 216, 1245, 714),
        ),
        (
            101.6,
            "Compare the\nfile hashes",
            "The file matches the signed manifest.",
            (504, 270, 1245, 714),
        ),
        (
            105.4,
            "Try the\nverified page",
            "Review the request before signing.",
            (319, 199, 1274, 644),
        ),
        (
            112.77,
            "The first load\nmatters",
            "Start with trusted HTML and JavaScript.",
            (106, 241, 676, 670),
        ),
        (118.34, *END),
    ],
}


def ease(x):
    return 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, x)))


@lru_cache(None)
def font(size):
    return ImageFont.truetype(str(ASSETS / "Bricolage.ttf"), size)


def text(draw, content, y, size, color, limit=884):
    while draw.textlength(content, font(size)) > limit:
        size -= 1
    draw.text((522, y), content, font=font(size), fill=color, anchor="mm")


def logo(im, x, y, w):
    for name, scale, dx in [("iso", 0.208, 0), ("logo", 0.766, 0.234)]:
        p = Image.open(ASSETS / (name + ".png")).convert("RGBA")
        sw = round(w * scale)
        p = p.resize((sw, round(p.height * sw / p.width)), Image.Resampling.LANCZOS)
        im.paste(p, (x + round(w * dx), round(y - p.height / 2)), p)


@lru_cache(None)
def base():
    yy, xx = np.mgrid[0:480, 0:270].astype("float32")
    r = np.clip(0.61 * xx / 270 + 0.67 * yy / 480 - 0.22, 0, 1)[:, :, None]
    glow = np.exp(-((xx - 64) ** 2 + (yy - 171) ** 2) / 12000)[:, :, None]
    bg = ((1 - r) * [227, 245, 255] + r * [157, 238, 235]) * (
        1 - 0.73 * glow
    ) + 255 * 0.73 * glow
    return Image.fromarray(bg.astype("uint8")).resize((W, H), Image.Resampling.BICUBIC)


@lru_cache(5)
def plate(key, label, index):
    start, title, foot, box = SCENES[key][index]
    im = base().copy()
    d = ImageDraw.Draw(im)
    if not box:
        logo(im, 130, 763, 790)
        lines = (
            ["We check for", "hidden changes."]
            if key == "Users"
            else ["Familiar is fine.", "Verified is better."]
        )
        for i, line in enumerate(lines):
            text(d, line, 959 + i * 104, 96, TEAL if i else INK)
        text(d, "Coinspect Security", 1258, 42, TEAL)
        return np.array(im)[:, :, ::-1].copy(), None
    logo(im, 83, 194, 333)
    d.text((949, 195), label, font=font(29), fill=TEAL, anchor="rm")
    parts = title.split("\n")
    for j, part in enumerate(parts):
        text(d, part, 388 + (j - (len(parts) - 1) / 2) * 96, 93, TEAL if j else INK)
    x, y, w, h = box
    pw = min(918, round(794 * w / h))
    ph = round(pw * h / w)
    left = 525 - pw // 2
    top = round(965 - ph / 2)
    shadow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shadow).rounded_rectangle(
        (left - 8, top + 18, left + pw + 8, top + ph + 50), 50, 84
    )
    im.paste("#227788", (0, 0, W, H), shadow.filter(ImageFilter.GaussianBlur(43)))
    d = ImageDraw.Draw(im, "RGBA")
    d.rounded_rectangle(
        (left - 13, top - 13, left + pw + 12, top + ph + 12),
        45,
        (255, 255, 255, 161),
        (255, 255, 255, 246),
        3,
    )
    text(d, foot, min(1515, max(1415, top + ph + 105)), 42, TEAL, 853)
    mask = Image.new("L", (pw, ph), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, pw - 1, ph - 1), 34, fill=255)
    return np.array(im)[:, :, ::-1].copy(), (left, top, pw, ph, np.array(mask))


class Layout:
    def __init__(self, key, spec, total):
        self.key, self.spec, self.total = key, spec, total
        self.chapters = SCENES[key]
        self.previous = None
        self.index = None

    def draw(self, pic, t, frame):
        idx = max(i for i, r in enumerate(self.chapters) if r[0] <= t)
        start, title, foot, box = self.chapters[idx]
        art, win = plate(self.key, self.spec["label"], idx)
        img = art.copy()
        if win:
            x, y, w, h = box
            left, top, pw, ph, mask = win
            # Follow the selected output lines as the log fills the window.
            if self.key == "Build" and start == 11:
                x += int(98 * ease((t - 11) / 5))
            if self.key == "Check" and start == 95.15:
                y += int(54 * ease((t - 97) / 5))

            if self.key == "Users" and start == 69.66:
                x += int(224 * ease((t - 70) / 1.2))
            target = img[top : top + ph, left : left + pw]
            view = cv2.resize(
                pic[y : y + h, x : x + w],
                (pw, ph),
                interpolation=cv2.INTER_AREA if w > pw else cv2.INTER_CUBIC,
            )
            cv2.copyTo(view, mask, target)
        if idx != self.index:
            self.outgoing = self.previous
            self.index = idx
            self.transition = frame
        if win and self.outgoing is not None and frame - self.transition < 8:
            a = ease((frame - self.transition + 1) / 8)
            # Dissolve the footage. Erase the old heading before the next one enters.
            incoming = img[278:530].copy()
            foot = img[1375:1550].copy()
            cv2.addWeighted(img, a, self.outgoing, 1 - a, 0, img)
            for y, z, layer in [(278, 530, incoming), (1375, 1550, foot)]:
                bg = np.asarray(base())[y:z, :, ::-1]
                if a < 0.5:
                    layer = self.outgoing[y:z]
                amount = abs(2 * a - 1)
                img[y:z] = cv2.addWeighted(layer, amount, bg, 1 - amount, 0)
        self.previous = img.copy()
        # Low-contrast moving wave geometry in the platform control margin.
        xx = np.arange(-4, 1086, 4)
        for j in range(23):
            yy = (
                1639
                + j * 8
                + 70 * np.sin(xx * 0.004 + frame * 0.012 + j * 0.061)
                + 28 * np.sin(xx * 0.008 - frame * 0.01)
            )
            cv2.polylines(
                img,
                [np.column_stack([xx, yy]).astype("int32")],
                False,
                (241, 253, 248),
                1,
                cv2.LINE_AA,
            )
        if win:
            cv2.line(img, (84, 256), (946, 256), (218, 218, 152), 3, 16)
            end = 84 + int((frame + 1) / self.total * 862)
            cv2.line(img, (84, 256), (end, 256), (138, 139, 1), 5, 16)
            cv2.circle(img, (end, 256), 7, (138, 139, 1), -1, 16)
        elif self.transition > 0:
            # Reveal the closing mark, line and studio credit in sequence.
            for a, b, delay in [(595, 865, 0), (880, 1150, 8), (1160, 1350, 22)]:
                f = ease((frame - self.transition - delay + 6) / 19)
                bg = np.asarray(base())[a:b, :, ::-1]
                img[a:b] = cv2.addWeighted(img[a:b], f, bg, 1 - f, 0)
        return img
