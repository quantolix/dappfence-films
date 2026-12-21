import React, { useLayoutEffect, useRef } from 'react'
import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { ease, mix, seconds, Words, Mark, ink, deep } from './stage'
import c from './cues.json'
import volume from './amplitude.json'

// The voice envelope controls the waves inside the sphere, never its overall position.
export function Orb({
  size,
  print = 0,
  variation = 0,
}: {
  size: number
  print?: number
  variation?: number
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useCurrentFrame(),
    t = frame / 30
  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    const a = volume[frame + Math.round((c.why - 0.45) * 30)] || 0
    const tau = 2 * Math.PI
    ctx.setTransform(1, 0, 0, 1, 400, 400)
    ctx.clearRect(-400, -400, 800, 800)
    ctx.save()
    ctx.beginPath()
    ctx.arc(0, 0, 356, 0, tau)
    ctx.clip()
    const sky = ctx.createLinearGradient(-230, -300, 260, 335)
    sky.addColorStop(0, '#b8f3ff')
    sky.addColorStop(0.28, '#50dacf')
    sky.addColorStop(0.56, '#088aa6')
    sky.addColorStop(0.8, '#075d93')
    sky.addColorStop(1, '#61dadd')
    ctx.fillStyle = sky
    ctx.fillRect(-400, -400, 800, 800)
    ctx.rotate(Math.cos(0.7 * t) * 0.29 - 0.23)
    for (let i = 0; i < 124; i++) {
      const q = i / 124
      const base = -420 + 825 * q
      const wave = t * 1.68 + q * 5
      const amp = 118 + a * 44
      ctx.beginPath()
      ctx.moveTo(-390, base + 108 * Math.sin(wave))
      ctx.bezierCurveTo(
        -163,
        base - amp * Math.sin(wave * 0.91),
        80,
        base + 1.62 * amp * Math.cos(wave),
        395,
        base + 168 * Math.sin(wave + 3.2),
      )
      ctx.lineWidth = 2.1
      ctx.strokeStyle = 'rgba(215,255,255,' + (0.19 + 0.15 * Math.cos(8.9 * q + t)) + ')'
      ctx.stroke()
    }
    const glass = ctx.createRadialGradient(-65, -70, 190, 0, 0, 359)
    glass.addColorStop(0, '#cefaff00')
    glass.addColorStop(0.7, '#00439a22')
    glass.addColorStop(0.89, '#9cfcff39')
    glass.addColorStop(0.99, '#ffffffac')
    ctx.fillStyle = glass
    ctx.fillRect(-450, -450, 900, 900)
    ctx.fillStyle = '#eefeff'
    for (let i = 0; i < 1560; i++) {
      const y = i / 780 - 1
      const radius = 351 * Math.sqrt(1 - y * y)
      const theta = i * 2.399963 + t * 0.38
      const z = Math.cos(theta)
      if (z < 0) continue
      ctx.globalAlpha = z * (0.56 - 0.38 * print)
      ctx.beginPath()
      ctx.arc(radius * Math.sin(theta), y * 351, 1.8 + Math.sin(i + t * 2), 0, tau)
      ctx.fill()
    }
    ctx.restore()
    if (print > 0) {
      ctx.save()
      ctx.rotate(-0.24 + 0.47 * variation)
      ctx.lineCap = 'round'
      for (let i = 0; i < 13; i++) {
        const radius = 23 + i * 17
        const draw = Math.min(1, Math.max(0, print * 1.8 - i * 0.065))
        const arc = tau * (0.89 - 0.013 * i) * draw
        ctx.beginPath()
        const offset = 0.86 + 0.24 * Math.sin(i * 1.64) + variation * i * 0.63
        for (let j = 0; j <= 140; j++) {
          const u = offset + (arc * j) / 140
          const x = radius * Math.cos(u) + 26 * Math.sin(2 * u + variation * 4 + i * 0.12)
          const y = radius * 1.15 * Math.sin(u) + 12 * Math.cos(3 * u + i * 0.24)
          if (j === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.globalAlpha = draw
        ctx.lineWidth = 8
        ctx.strokeStyle = '#edffff'
        ctx.stroke()
      }
      ctx.restore()
    }
  }, [frame, print, variation])
  return (
    <canvas
      ref={canvas}
      width={800}
      height={800}
      style={{
        width: size,
        height: size,
        display: 'block',
        borderRadius: '50%',
        filter: 'drop-shadow(0 36px 38px #06628a25)',
      }}
    />
  )
}
const panel: React.CSSProperties = {
  background: 'linear-gradient(122deg,#ffffffec,#ecffffaa)',
  border: '2px solid white',
  boxShadow: '0 22px 42px #15769c14',
  borderRadius: 36,
}
