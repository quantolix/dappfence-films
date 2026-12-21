# Film and edit index

The three names below are the inputs to the social renderer. Put them in `masters/` or
run `make masters` from the repository root.

| Source file | Edit key | Subject |
| --- | --- | --- |
| DappFence-Users-Full-Promo.mp4 | Users | Recognize a changed file and respond to the warning |
| DappFence-Developer-Walkthrough.mp4 | Build | Sign the release and ship the files together |
| DappFence-Developer-Quickstart.mp4 | Check | Read browser evidence after a reload |

## Short edits

| Subject | Format | Length | Script | Subtitles | Soundtrack |
| --- | --- | ---: | --- | --- | --- |
| Users | X | 1:03 | [Text](../scripts/DappFence-Users-X.txt) | [SRT](../subtitles/DappFence-Users-X.en.srt) | [M4A](../audio/DappFence-Users-X.m4a) |
| Users | TikTok | 1:03 | [Text](../scripts/DappFence-Users-TikTok.txt) | [SRT](../subtitles/DappFence-Users-TikTok.en.srt) | [M4A](../audio/DappFence-Users-TikTok.m4a) |
| Build | X | 1:01 | [Text](../scripts/DappFence-Build-X.txt) | [SRT](../subtitles/DappFence-Build-X.en.srt) | [M4A](../audio/DappFence-Build-X.m4a) |
| Build | TikTok | 1:01 | [Text](../scripts/DappFence-Build-TikTok.txt) | [SRT](../subtitles/DappFence-Build-TikTok.en.srt) | [M4A](../audio/DappFence-Build-TikTok.m4a) |
| Check | X | 0:53 | [Text](../scripts/DappFence-Check-X.txt) | [SRT](../subtitles/DappFence-Check-X.en.srt) | [M4A](../audio/DappFence-Check-X.m4a) |
| Check | TikTok | 0:53 | [Text](../scripts/DappFence-Check-TikTok.txt) | [SRT](../subtitles/DappFence-Check-TikTok.en.srt) | [M4A](../audio/DappFence-Check-TikTok.m4a) |

## Change a single pair

Edit [cuts.json](../social/cuts.json) for the time ranges and [portrait.py](../social/portrait.py)
for the framing. Run these commands from the root after installing the Python dependencies.

```bash
make captions audio
python social/render.py landscape Build
python social/render.py portrait Build
make test
```

The script names Users, Build and Check are also the three accepted edit keys. See
[Production](PRODUCTION.md) for the timebase and [Review](REVIEW.md) for the recorded counts.
