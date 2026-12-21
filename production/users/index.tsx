import React from 'react'
import { Audio, OffthreadVideo, Composition, registerRoot, Sequence, staticFile } from 'remotion'
import { Stage } from './stage'
import { Swap, Incident, Headline, Mechanism, Finish } from './film'
import c from './cues.json'
const frame = (s: number) => Math.round(s * 30)
function Film() {
  return (
    <Stage>
      <Audio src={staticFile('program.m4a')} />
      <Sequence name="A familiar site" durationInFrames={frame(c.attack + 0.35)}>
        <Swap />
      </Sequence>
      <Sequence
        name="What Bybit signed"
        from={frame(c.attack - 0.45)}
        durationInFrames={frame(c.fbi - c.attack + 0.87)}
      >
        <Incident />
      </Sequence>
      <Sequence
        name="FBI advisory"
        from={frame(c.fbi - 0.45)}
        durationInFrames={frame(c.why - c.fbi + 0.85)}
      >
        <Headline />
      </Sequence>
      <Sequence
        name="Check the fingerprint"
        from={frame(c.why - 0.45)}
        durationInFrames={frame(c.warning - c.why + 0.85)}
      >
        <Mechanism />
      </Sequence>
      {/* The approval edit survives as moving picture plates. Set these flags to edit the graphics. */}
      {lockedComparison && (
        <Sequence name="Approved comparison" from={1491} durationInFrames={429}>
          <OffthreadVideo muted src={staticFile('comparison.mp4')} />
        </Sequence>
      )}
      <Sequence name="Warning and Safe statement" from={1920} durationInFrames={340}>
        <OffthreadVideo muted src={staticFile('warning.mp4')} />
      </Sequence>
      <Sequence name="Closing lockup" from={2260}>
        {lockedClose ? <OffthreadVideo muted src={staticFile('close.mp4')} /> : <Finish />}
      </Sequence>
    </Stage>
  )
}
const lockedComparison = true
const lockedClose = true
registerRoot(() => (
  <Composition
    id="Users"
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={frame(c.duration)}
    component={Film}
  />
))
