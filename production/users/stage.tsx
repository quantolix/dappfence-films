import c from './cues.json'
import React from 'react'
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion'

export const ink = '#0b3546',
  deep = '#006c77'
export function ease(t: number, from: number, to: number) {
  const v = Math.min(1, Math.max(0, (t - from) / (to - from)))
  return v * v * v * (10 + v * (-15 + v * 6))
}
export const mix = (a: number, b: number, p: number) => a + (b - a) * p
export const seconds = () => useCurrentFrame() / 30
export function Mark({ width = 266 }: { width?: number }) {
  return (
    <div
      style={{
        width,
        display: 'flex',
        alignItems: 'center',
        gap: width * 0.026,
      }}
    >
      <Img src={staticFile('iso.svg')} style={{ width: width * 0.208 }} />
      <Img src={staticFile('logo.svg')} style={{ width: width * 0.766 }} />
    </div>
  )
}
export const Words = ({
  text,
  start,
  size = 100,
  color = ink,
  delay = 0.09,
}: {
  text: string
  start: number
  size?: number
  color?: string
  delay?: number
}) => {
  const t = seconds()
  return (
    <div style={{ color, fontSize: size, lineHeight: 1.04, fontWeight: 700 }}>
      {text.split(' ').map((word, i) => {
        const a = ease(t, start + i * delay, start + 0.48 + i * delay)
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              marginRight: '.20em',
              transform: 'translateY(' + (1 - a) * 0.33 + 'em)',
              opacity: a,
            }}
          >
            {word}
          </span>
        )
      })}
    </div>
  )
}
export function Stage({ children }: { children: React.ReactNode }) {
  const t = seconds(),
    strand = 1 - ease(t, c.end - 0.54, c.end + 0.04)
  return (
    <AbsoluteFill
      style={{
        fontFamily: 'Bricolage',
        fontWeight: 600,
        color: ink,
        background: 'linear-gradient(119deg,#e4f5ff 2%,#f3fdff 39%,#a4eeec 100%)',
      }}
    >
      <style>
        {'@font-face {font-family:Bricolage;src:url(' +
          staticFile('Bricolage.ttf') +
          ');font-weight:100 900;}'}
      </style>
      <div
        style={{
          position: 'absolute',
          width: 1650,
          height: 1450,
          left: 740 + Math.cos(t * 0.45) * 250,
          top: -835 + Math.sin(t * 0.58) * 120,
          background: 'radial-gradient(ellipse,#87cef488 0%,#90d7f900 69%)',
        }}
      />
      <svg width="1920" height="1080" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="surf">
            <stop stopColor="#0398bd" stopOpacity=".1" />
            <stop offset=".51" stopColor="#0dc6bc" stopOpacity=".3" />
            <stop offset="1" stopColor="white" stopOpacity=".9" />
          </linearGradient>
        </defs>
        {Array.from({ length: 32 }, (_, i) => {
          const phase = t * 0.83 + i * 0.067
          const y = 897 + i * 8 + Math.cos(phase) * 112
          return (
            <path
              key={i}
              d={
                'M-20 ' +
                y +
                ' Q420 ' +
                (y - 210 + Math.sin(phase) * 250) +
                ' 926 ' +
                (y - 26) +
                ' T1960 ' +
                (630 + Math.sin(phase) * 90 + i * 11)
              }
              fill="none"
              stroke="url(#surf)"
              strokeWidth="1.7"
            />
          )
        })}
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 93,
          top: 49,
          opacity:
            strand *
            (1 - ease(t, c.why - 0.32, c.why + 0.32) + ease(t, c.warning - 0.8, c.warning - 0.12)),
        }}
      >
        <Mark width={232} />
      </div>
      {children}
    </AbsoluteFill>
  )
}
type FrameProps = {
  src: string
  title?: React.ReactNode
  cx?: number
  cy?: number
  w?: number
  h?: number
  zoom?: number
  focusX?: number
  focusY?: number
  rate?: number
  trim?: number
  children?: React.ReactNode
}
export function Browser({
  src,
  title,
  cx = 960,
  cy = 561,
  w = 1570,
  h = 872,
  zoom = 1,
  focusX = 792,
  focusY = 440,
  rate = 1,
  trim = 0,
  children,
}: FrameProps) {
  const bar = title ? 54 : 0
  const height = src.startsWith('warn') ? 928 : 880
  const scale = Math.max(w / 1584, (h - bar) / height, zoom)
  const x = Math.max(w - 1584 * scale, Math.min(0, w * 0.5 - focusX * scale))
  const y = Math.max(h - bar - height * scale, Math.min(0, (h - bar) * 0.5 - focusY * scale))
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - w / 2,
        top: cy - h / 2,
        width: w,
        height: h,
        borderRadius: 30,
        background: '#f6fcff',
        boxShadow:
          '0 0 0 2px #ffffff, 0 0 0 10px #ffffff68,0 38px 78px #12677930,0 10px 22px #0a406413',
        overflow: 'hidden',
      }}
    >
      {title && (
        <div
          style={{
            height: bar,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
            color: '#305767',
            background: 'linear-gradient(112deg,#effaff,#d9f1fc 75%,#eafcff)',
          }}
        >
          <div style={{ position: 'absolute', left: 30, display: 'flex', gap: 11 }}>
            {['#6fafc9', '#94cadd', '#addbe1'].map((c) => (
              <div
                key={c}
                style={{
                  background: c,
                  width: 12,
                  height: 12,
                  borderRadius: 9,
                }}
              />
            ))}
          </div>
          <div style={{ position: 'relative' }}>{title}</div>
        </div>
      )}
      <div style={{ position: 'relative', height: h - bar, overflow: 'hidden' }}>
        <div
          style={{
            position: 'absolute',
            width: 1584,
            height,
            transformOrigin: '0 0',
            transform: 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')',
          }}
        >
          <OffthreadVideo
            muted
            src={staticFile(src + '.mp4')}
            playbackRate={rate}
            trimBefore={trim}
            style={{ width: 1584, height, display: 'block' }}
          />
          {children}
        </div>
      </div>
    </div>
  )
}
