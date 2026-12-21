import ctypes as C, math, time, sys

x = C.CDLL("libX11.so.6")
t = C.CDLL("libXtst.so.6")
x.XOpenDisplay.restype = C.c_void_p
d = C.c_void_p(x.XOpenDisplay(b":92"))
assert d.value


def motion(xx, yy):
    t.XTestFakeMotionEvent(d, 0, round(xx), round(yy), 0)
    x.XFlush(d)


def button(pressed):
    t.XTestFakeButtonEvent(d, 1, int(pressed), 0)
    x.XFlush(d)


a, b = 1125, 740
motion(a, b)
for line in sys.stdin:
    cmd, *vals = line.split()
    if cmd == "click":
        button(True)
        time.sleep(0.085)
        button(False)
    elif cmd in ["down", "up"]:
        button(cmd == "down")
    else:
        xx, yy, duration, bend = map(float, vals)
        start = time.monotonic()
        while True:
            u = min(1, (time.monotonic() - start) / duration)
            v = u * u * u * (10 + u * (-15 + 6 * u))
            motion(a + (xx - a) * v, b + (yy - b) * v + math.sin(v * math.pi) * bend)
            if u >= 1:
                break
            time.sleep(0.004)
        a, b = xx, yy
    print("done", flush=True)
