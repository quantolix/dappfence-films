# Editing the DappFence narration

For a picture change, keep the matching [stereo M4A](audio/). For a new language or a
different take, put the two FLAC tracks below at frame zero and mute the old dialogue.
The music track includes sound effects. Playing the M4A alongside the stems doubles the audio.

## Download the tracks

| Film | Script | Full dialogue | Full music + FX | X and TikTok dialogue | X and TikTok music + FX |
| --- | --- | --- | --- | --- | --- |
| Users | [Users](scripts/Users.txt) | [Voice](audio/dialogue/Users.flac) | [Bed](audio/beds/Users.flac) | [Voice](audio/dialogue/Users-social.flac) | [Bed](audio/beds/Users-social.flac) |
| Developer Walkthrough | [Build](scripts/Build.txt) | [Voice](audio/dialogue/Build.flac) | [Bed](audio/beds/Build.flac) | [Voice](audio/dialogue/Build-social.flac) | [Bed](audio/beds/Build-social.flac) |
| Developer Quickstart | [Check](scripts/Check.txt) | [Voice](audio/dialogue/Check.flac) | [Bed](audio/beds/Check.flac) | [Voice](audio/dialogue/Check-social.flac) | [Bed](audio/beds/Check-social.flac) |

On GitHub, open a track and use **Download raw file**. Each X edit shares timing and
audio with its TikTok counterpart. See the [edit index](docs/EDITS.md) for the short scripts
and English SRTs. All stems are 16-bit FLAC at 48 kHz. Dialogue is mono, music is stereo.
Keep the leading silence. Each frame at 30 fps spans 1,600 samples per channel.

## How closely can I reproduce the original?

The nine M4As contain the released audio. Reusing them requires no speech software or
account. A stem remix can sound slightly different after encoding or a change in pan law.

- **Developer films.** The dialogue comes from edited Muse recordings, including the
  pronunciation edits. The stems use the original mix gain of −0.54 dB.
- **Users.** An earlier cut used Chatterbox Turbo locally through ONNX Runtime with permission
  for this film. The final cut changed parts of the name and the ending. The supplied dialogue
  uses the clean narration where it matches, with the edited gaps aligned to the release.
  The closing word was recovered from the released mix using music subtraction and spectral
  filtering. You may hear a trace of the bed there. The instrumental track uses the original
  score at −0.85 dB. The ending differs slightly from the final mix.
- **At about 01:02 in Users**, the released blocking line clips the first syllable of
  DappFence. The full dialogue preserves that edit. The social cuts use the name from
  the closing line at this point. When recording a new full performance, set
  `repairName` to `false` in [cuts.json](social/cuts.json) before cutting the shorts.

The tracks are for editing these films. The private voice model, speaker references,
embeddings and training data are excluded. The files and the direction below cannot
generate new lines in the original speaker’s voice. See [reuse terms](NOTICE.md).

## Direct a new performance

Use this brief with a narrator or a licensed voice of your choice. It describes delivery
and can be adapted to the audience. Paste the script separately so the directions and
timestamps stay out of the take.

```text
A young adult male English-speaking technical narrator with a warm, approachable,
naturally conversational delivery. Sound like an experienced software developer
explaining a project to a fellow developer during a relaxed YouTube tutorial.

Use a comfortable medium pitch and clear, internationally understandable English.
Keep the sound close and lightly warm, like a good desktop microphone in a quiet room.
Start with a direct question. Let the listener see the problem before explaining it.
Use short phrases. Take a small breath between ideas. Emphasize the word that changes
what the viewer should do. Land each key word on the matching screen action.
Start around 135–150 words per minute and adjust to the shot. Slow down for a warning
or a filename. Leave a beat after a result. Keep the energy steady and avoid a sales
pitch, dramatic trailer pacing, a forced smile or a rhythmic list of buzzwords.

Say DappFence as “Dapp Fence”, two syllables, rhyming with “app” and “sense”.
Say Vite as “veet” and USDC as four letters. Skip cue numbers and punctuation.
For Users, use familiar words and give one action at a time. For developers, name the
file or command, explain why it matters, then point out the result.
```

Write **DappFence** on screen. The spoken form is /dæp fɛns/. Check the first occurrence,
the warning and the final card. A useful audition line is “With blocking on, DappFence
stops the file and shows you this warning.” Listen for both syllables in context.

## Record, edit and check

1. Pick a cue sheet. Each line starts with seconds from the beginning of the film.
   Record a short proof against picture first. A quiet room, a consistent mic distance
   of 15–20 cm and a 48 kHz mono WAV at 24 bits are good starting points.
2. Record in Audacity or another editor. For synthetic speech, use an authorized voice
   in a tool such as ElevenLabs, or a licensed local system. These are options for future
   edits. No hosted service is required. Keep private recordings out of uploads.
3. Cut on breaths, use short crossfades and listen for missing consonants. If needed,
   try a gentle high-pass near 70 Hz, light compression around 2:1 and a small amount of
   de-essing. Bypass each processor and compare at equal volume. Avoid pitch correction
   as a way to match another speaker.
4. Align the whole performance to picture at 48 kHz. Put the first visible response,
   warning or result under the words that identify it. If a line runs long, revise
   the wording or give the shot more time. Check in headphones and on a phone speaker.
5. Edit the source cue sheet and run `make captions`. For a timing change, also review
   the scene lengths, [cut ranges](social/cuts.json), final cue times in
   [captions.py](social/captions.py) and [portrait framing](social/portrait.py).
   Run `make stems` to recut the three social pairs from the full FLACs. This overwrites
   the six `-social.flac` files. The regular film renders still use the stereo programs.

### Make a listening copy

From the repository root, use FFmpeg with the dialogue centered at equal level in both
channels. Replace the first input with a timeline-length mono WAV for a new take.
Keep work in `build/` until the team has reviewed it.

```sh
mkdir -p build
ffmpeg -v error -i audio/dialogue/Build.flac -i audio/beds/Build.flac \
  -filter_complex '[0:a]pan=stereo|c0=c0|c1=c0[v];[v][1:a]amix=inputs=2:normalize=0[m]' \
  -map '[m]' -ar 48000 -c:a aac -b:a 224k build/Build-review.m4a
ffmpeg -hide_banner -i build/Build-review.m4a -af ebur128=peak=true -f null -
```

Aim near −19 LUFS integrated for the **whole stereo mix**. Keep true peaks below
−1 dBTP and confirm the ending has room to decay. To audition with a rendered picture,
copy the video stream and select only the new audio.

```sh
ffmpeg -v error -i masters/DappFence-Developer-Walkthrough.mp4 -i build/Build-review.m4a \
  -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart build/Build-review.mp4
```

For a permanent replacement, update the corresponding full M4A in a working branch.
Rebuild the master and both social edits, then refresh their M4As from the new MP4s
with FFmpeg stream copy and run `make test`. Changing a script alone never updates speech.

## Tools and handoff

- [FFmpeg and ffprobe](https://ffmpeg.org/) handle media conversion, extraction,
  loudness measurement and validation. Python and NumPy apply the cut timings. SciPy
  and NumPy are used for the instrumental scores. See [production](docs/PRODUCTION.md).
- [Audacity](https://www.audacityteam.org/) supports local recording and editing.
  [ElevenLabs](https://elevenlabs.io/) is one optional service for a different authorized
  voice. Check consent, licensing, cost and data handling before using a provider.
- To work with separate WAVs and a silent picture in Premiere Pro, follow the
  [handoff instructions](docs/PRODUCTION.md#premiere-pro). To brief a coding assistant,
  start with [AGENTS.md](AGENTS.md).
