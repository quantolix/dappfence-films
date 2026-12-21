import React from 'react'
import {
  AbsoluteFill,
  Composition,
  Sequence,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from 'remotion'
import { Stage, Mark, ease, ink, deep, Words } from './stage'
import { Orb } from './motion'
import art from './art.json'
const box = (x: number, y: number, w: number): React.CSSProperties => ({
  position: 'absolute',
  left: x,
  top: y,
  width: w,
})
const glass: React.CSSProperties = {
  background: 'linear-gradient(133deg,#ffffffed,#ebfcffd1 61%,#efffff88)',
  border: '2px solid white',
  borderRadius: 36,
  boxShadow: '0 25px 60px #03526a16, inset 0 0 22px #fff9',
}
function Line({ x, y, len, t, at }: { x: number; y: number; len: number; t: number; at: number }) {
  const a = ease(t, at, at + 1.05)
  return (
    <svg width={len} height={60} style={box(x, y - 30, len)}>
      <path d={'M0 30 H' + len} stroke="#69bcc1" strokeWidth={3} strokeDasharray="6 8" />
      <path
        d={'M0 30 H' + len}
        stroke="#079e9f"
        strokeWidth={5}
        strokeDasharray={len}
        strokeDashoffset={len * (1 - a)}
      />
      <circle cx={a * len} cy={30} r={10} fill="#079e9f" />
    </svg>
  )
}
function Icon({ i }: { i: number }) {
  return (
    <svg
      width="104"
      height="104"
      viewBox="0 0 88 88"
      stroke="#047680"
      strokeWidth="4.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      {i === 0 ? (
        <>
          <path d="M23 9H52L69 26V76H20V9Z M51 10V27H67 M29 43H56 M29 55H49 M29 66H41" />
        </>
      ) : i === 1 ? (
        <>
          <circle cx="42" cy="42" r="32" />
          <path d="M15 39H71M15 51H71M42 10Q13 43 42 74Q71 43 42 10Z" />
        </>
      ) : i === 2 ? (
        <>
          <rect x="12" y="14" width="64" height="59" rx="7" />
          <path d="M14 30H75 M23 22H25 M33 22H35 M30 51L40 60L57 42" />
        </>
      ) : i === 3 ? (
        <>
          <path d="M16 33H72V75H16Z M26 33V24A18 18 0 0 1 62 24V33 M44 49V61" />
          <circle cx={44} cy={49} r={3} />
        </>
      ) : i === 4 ? (
        <>
          <path d="M33 21L10 43L33 65 M55 21L78 43L55 65 M50 12L37 74" />
        </>
      ) : (
        <>
          <ellipse cx={44} cy={21} rx={29} ry={11} />
          <path d="M15 21V63C15 78 73 78 73 63V21 M15 43C15 58 73 58 73 43" />
        </>
      )}
    </svg>
  )
}
function Scene({ p, k }: { p: (typeof art)[0]; k: number }) {
  const f = useCurrentFrame(),
    t = f / 30,
    id = p.id.slice(1),
    screen = !p.id.startsWith('@')
  const enter = (at: number) => ({
    opacity: ease(t, at, at + 0.47),
    transform: 'translateY(' + (1 - ease(t, at, at + 0.65)) * 26 + 'px)',
  })
  const lead = (text: string) => (
    <div style={{ ...box(80, 167, 1760), textAlign: 'center' }}>
      <Words text={text} start={0} size={79} delay={0.05} />
    </div>
  )
  function foot(s: string, at: number) {
    return (
      <div
        style={{
          ...box(60, 862, 1800),
          textAlign: 'center',
          fontSize: 48,
          color: deep,
          ...enter(at),
        }}
      >
        {s}
      </div>
    )
  }
  function card(
    x: number,
    y: number,
    title: string,
    detail: string,
    icon: number,
    at: number,
    w = 438,
  ) {
    return (
      <div
        style={{
          ...box(x, y, w),
          ...glass,
          ...enter(at),
          padding: '43px 0 48px',
          textAlign: 'center',
        }}
      >
        <Icon i={icon} />
        <div style={{ fontSize: 49, fontWeight: 680, marginTop: 25 }}>{title}</div>
        <div style={{ fontSize: 32, marginTop: 12, color: deep }}>{detail}</div>
      </div>
    )
  }
  const orb = (x: number, y: number, w: number, at: number) => (
    <div style={{ ...box(x, y, w), ...enter(at) }}>
      <Orb size={w} volume={p.vol} print={ease(t, at + 0.32, at + 2.44)} />
    </div>
  )
  return (
    <Stage
      clock={screen ? k * 2.11 + f * 0.265 : t + k * 1.7}
      hide={id === 'end' || id === 'brand'}
    >
      <style>{'@font-face {font-family:Jet;src:url(' + staticFile('mono.woff2') + ');}'}</style>
      {screen ? (
        <>
          <div
            style={{
              ...box(350, 42, 1220),
              height: 58,
              fontSize: 45,
              fontWeight: 640,
              textAlign: 'center',
            }}
          >
            {p.title}
          </div>
          <div
            style={{
              ...box(148, 114, 1624),
              height: 928,
              background: 'linear-gradient(110deg,#ffffff6b,#ffffffa8 48%,#ecfcff66)',
              border: '2px solid #ffffffea',
              borderRadius: 41,
              boxShadow: '0 25px 54px #09466125,inset 0 0 14px #fff6',
            }}
          />
          <div
            style={{
              ...box(160, 126, 1600),
              height: 904,
              border: '2px solid white',
              borderRadius: 30,
              boxShadow: '0px 3px 12px #02415b14',
              background: 'white',
            }}
          />
        </>
      ) : id === 'brand' ? (
        <>
          {orb(1110, 204, 660, -0.14)}
          <div style={{ ...box(210, 266, 830), ...enter(0.06) }}>
            <Mark width={482} />
          </div>
          <div style={box(207, 437, 880)}>
            <Words text="Protect a Vite dApp" start={0.32} size={94} />
            <div style={{ fontSize: 55, marginTop: 38, color: deep, ...enter(1.77) }}>
              From build to browser
            </div>
          </div>
          <div style={{ ...box(211, 740, 770), fontSize: 32, ...enter(3.32) }}>
            Coinspect Security
          </div>
        </>
      ) : id === 'sign' ? (
        <>
          {lead(p.title)}
          {['JavaScript', 'CSS', 'HTML'].map((name, i) => (
            <React.Fragment key={name}>
              <div
                style={{
                  ...box(177, 360 + 149 * i, 433),
                  ...glass,
                  ...enter(0.52 + i * 0.26),
                  fontSize: 46,
                  padding: '28px 42px',
                  borderRadius: 21,
                }}
              >
                {name}
              </div>
              <Line x={610} len={260} y={419 + 149 * i} t={t} at={1.89 + i * 0.3} />
            </React.Fragment>
          ))}
          {orb(697, 342, 453, 1.8)}
          <div
            style={{
              ...box(714, 798, 430),
              textAlign: 'center',
              color: deep,
              fontSize: 48,
              ...enter(2.94),
            }}
          >
            SHA-256
          </div>
          <Line x={1125} y={570} len={146} t={t} at={4.76} />
          <div
            style={{ ...box(1266, 345, 492), ...glass, padding: '38px 38px 45px', ...enter(5.05) }}
          >
            <div style={{ fontSize: 43, marginBottom: 24 }}>Integrity manifest</div>
            {['cs/vSv3B…204J8=', 'F4RNa1zu…8HG8=', 'eJ/WXSP6…JKj3M='].map((s, i) => (
              <div
                key={s}
                style={{
                  fontFamily: 'Jet',
                  fontSize: 33,
                  color: deep,
                  marginTop: 44,
                  ...enter(5.38 + 0.41 * i),
                }}
              >
                {s}
              </div>
            ))}
          </div>
        </>
      ) : id === 'runtime' ? (
        <>
          {lead(p.title)}
          {card(130, 394, 'Server', 'Requested file', 1, 0.55)}
          <Line x={568} len={135} y={550} at={2.33} t={t} />
          {orb(722, 292, 476, 1)}
          <div
            style={{
              ...box(637, 778, 646),
              fontSize: 46,
              textAlign: 'center',
              color: deep,
              ...enter(1.5),
            }}
          >
            Service worker
          </div>
          <Line x={1217} len={135} y={550} at={6.32} t={t} />
          {card(1352, 394, 'Browser', 'Run on match', 2, 6.66)}
          {foot(
            t < 8.75 ? 'Verify against the signed manifest' : 'Protected mode blocks a mismatch',
            t < 8.75 ? 4.55 : 8.78,
          )}
        </>
      ) : id === 'scope' ? (
        <>
          {lead(p.title)}
          {[
            { s: 'App logic', d: 'Code review', i: 4 },
            { s: 'Contracts', d: 'Security review', i: 0 },
            { s: 'API data', d: 'Data validation', i: 5 },
          ].map(({ s, d, i }, j) => (
            <div key={s} style={{ opacity: 1 - ease(t, 7.58, 8.14) }}>
              {card(163 + 546 * j, 377, s, d, i, [0.9, 2.74, 4.35][j], 500)}
            </div>
          ))}
          <div style={{ opacity: 1 - ease(t, 7.52, 8.12) }}>
            {foot('Separate checks are still needed', 0.49)}
          </div>
          {orb(251, 336, 466, 7.72)}
          <div style={box(819, 447, 974)}>
            <Words text="The frontend matches the signed files." start={7.99} size={71} />
          </div>
        </>
      ) : id === 'first' || id === 'trust' ? (
        <>
          {lead(p.title)}
          {id === 'first' ? (
            <>
              {orb(201, 287, 534, 0.4)}
              <div style={box(798, 416, 964)}>
                <Words text="Start with trusted HTML and JavaScript." start={0.56} size={72} />
              </div>
            </>
          ) : (
            <>
              {card(158, 382, 'First load', 'Trusted HTML and JS', 0, 0.91, 496)}
              {card(712, 382, 'HTTPS', 'Secure delivery', 3, 8.29, 496)}
              {card(1266, 382, 'CSP', 'Worker registration', 4, 12.31, 496)}
              {foot(
                t < 8.15
                  ? 'Protect your build and signing key'
                  : t < 12.15
                    ? 'Use a secure origin for the service worker'
                    : 'Check your Content Security Policy',
                t < 8.15 ? 4.91 : t < 12.15 ? 8.24 : 12.34,
              )}
            </>
          )}
        </>
      ) : id === 'deploy' ? (
        <>
          {lead(p.title)}
          {card(202, 388, 'Build', 'Files + runtime', 4, 0.37, 562)}
          <Line x={764} len={392} y={553} t={t} at={1.2} />
          {card(1156, 388, 'Deploy together', 'Include the signed manifest', 0, 1.68, 562)}
          {foot('One release, one manifest', 3.5)}
        </>
      ) : (
        <>
          <div style={{ ...box(565, 355, 790), ...enter(-0.12) }}>
            <Mark width={790} />
          </div>
          <div style={{ ...box(110, 570, 1700), textAlign: 'center' }}>
            <Words text="Familiar is fine." start={1.5} size={68} />
            <div style={{ marginTop: 12 }}>
              <Words text="Verified is better." color={deep} start={3.18} size={68} />
            </div>
          </div>
          <div style={{ ...box(60, 867, 1800), fontSize: 33, textAlign: 'center', ...enter(4.17) }}>
            Coinspect Security
          </div>
        </>
      )}
    </Stage>
  )
}
let n = 0
const plates = art.map((p, k) => {
  let from = n
  n += p.length
  return (
    <Sequence from={from} key={k} durationInFrames={p.length}>
      <Scene p={p} k={k} />
    </Sequence>
  )
})
registerRoot(() => (
  <Composition
    id="Art"
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={n}
    component={() => <AbsoluteFill>{plates}</AbsoluteFill>}
  />
))
