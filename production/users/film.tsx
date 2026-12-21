import React from 'react'
import { AbsoluteFill, Sequence, Img, staticFile } from 'remotion'
import { Browser, Words, ink, deep, mix, ease, seconds, Mark } from './stage'
import { Orb } from './motion'
import c from './cues.json'
const center: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}
const glass: React.CSSProperties = {
  background: 'linear-gradient(116deg,#ffffffeb,#edfcffad)',
  boxShadow: '0 25px 55px #19749618, inset 0 0 0 2px #ffffff',
  borderRadius: 43,
}
const abs: React.CSSProperties = { position: 'absolute' }
const fade = (t: number, s: number, d = 0.56) => ease(t, s, s + d)
function move(t: number, s: number, end: number, d = 0.75) {
  let a = fade(t, s - 0.42, d),
    b = fade(t, end - 0.42, d)
  return { opacity: a * (1 - b), transform: 'translateY(' + (72 * (1 - a) - 72 * b) + 'px)' }
}
const line = (p: number) => ({
  strokeDasharray: p + ' 1',
  strokeLinecap: 'round' as const,
  pathLength: 1,
  stroke: '#079e9f',
  strokeWidth: 4,
  fill: 'none',
})
function Ring({
  x,
  y,
  w,
  h,
  p,
  r = 28,
}: {
  x: number
  y: number
  w: number
  h: number
  p: number
  r?: number
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r}
      {...line(Math.min(1, p * 1.25))}
      opacity={Math.min(1, p * 3)}
    />
  )
}
export function Swap() {
  const t = seconds(),
    wide = fade(t, c.address - 0.97, 0.94),
    wallet = fade(t, c.imagine + 0.1, 1.2) - fade(t, c.attack - 2.3, 0.9)
  const cycle = (s: number, end: number) => fade(t, s - 0.12, 0.57) - fade(t, end - 0.24, 0.48)
  const out = fade(t, c.attack - 0.42, 0.75),
    scan = cycle(c.code - 0.48, c.uniswap - 0.12)
  const zoom = 1.25 + 0.114 * fade(t, 0.06, 1.78) - 0.371 * wide + 0.31 * wallet
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: 'translateY(' + -86 * out + 'px)' }}>
      <div
        style={{
          ...abs,
          left: 106,
          top: 271,
          width: 702,
          opacity: 1 - wide,
          transform: 'translateX(' + -265 * wide + 'px)',
        }}
      >
        <Words text="Could you tell" size={89} start={-0.27} />
        <Words text="if this website" size={84} start={-0.05} />
        <Words text="had been" size={89} start={0.13} />
        <Words text="hacked?" size={89} color={deep} start={0.28} />
        <svg width={650} height={60}>
          <path d="M7 31Q169 1 327 24" {...line(fade(t, 0.86, 0.73))} strokeWidth={8} />
        </svg>
      </div>
      <Browser
        src="swap-time"
        title={
          <div>
            app.uniswap.org
            <svg
              width="258"
              height="46"
              style={{ ...abs, left: '50%', top: '50%', transform: 'translate(-50%,-50%)' }}
            >
              <Ring x={4} y={3} w={250} h={40} p={cycle(c.address, c.logo + 0.12)} />
            </svg>
          </div>
        }
        cx={1302 - 342 * wide}
        w={955 + 617 * wide}
        h={807 + 111 * wide}
        cy={558 + 16 * wide}
        zoom={zoom}
        focusX={792 + 230 * wallet}
        focusY={407 + 15 * wide - 78 * wallet}
      >
        <svg width={1584} height={880} style={{ ...abs, left: 0, top: 0 }}>
          <Ring x={5} y={6} w={69} h={69} r={33} p={cycle(c.logo, c.design + 0.08)} />
          <Ring x={477} y={148} w={630} h={501} r={46} p={cycle(c.design, c.familiar + 1)} />
          <Ring x={498} y={430} w={205} h={87} p={cycle(c.quote, c.imagine + 0.25)} />
        </svg>
      </Browser>
      <div
        style={{
          ...abs,
          left: 217,
          top: 311,
          width: 367,
          opacity: scan,
          transform: 'translateX(' + -47 * (1 - scan) + 'px)',
          ...glass,
          padding: 32,
        }}
      >
        <div style={{ fontSize: 30, color: deep }}>Behind the page</div>
        <svg width="354" height="202" style={{ display: 'block', marginTop: 20 }}>
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d={'M' + ((i % 3) * 19 + 7) + ' ' + (13 + i * 25) + 'H' + (138 + ((i * 147) % 195))}
              {...line(fade(t, c.code - 0.23 + i * 0.061, 0.46))}
              strokeWidth={12}
              stroke={i === 4 ? '#00aa9b' : '#9bd5e6'}
            />
          ))}
        </svg>
      </div>
      <div
        style={{
          ...abs,
          top: 48,
          left: 388,
          right: 388,
          textAlign: 'center',
          fontSize: 38,
          color: deep,
          opacity: cycle(c.request - 0.82, c.attack - 0.38),
        }}
      >
        What will your wallet receive?
      </div>
    </AbsoluteFill>
  )
}
function Wallet({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ')'}
      stroke={deep}
      strokeWidth={6}
      fill="#f7ffff"
      strokeLinejoin="round"
    >
      <path d="M-75-36 L49-73 V-22" fill="#99e7e0" />
      <rect x="-77" y="-40" width="154" height="102" rx="18" />
      <rect x="12" y="-12" width="74" height="46" rx="13" fill="#c5f5eb" />
      <circle cx="35" cy="11" r="4" fill={deep} />
    </g>
  )
}
export function Incident() {
  const t = seconds() + c.attack - 0.45,
    enter = fade(t, c.attack - 0.16),
    code = fade(t, c.changed - 0.12, 0.87),
    reveal = fade(t, c.routine - 0.88, 0.9),
    actual = fade(t, c.signed - 0.2, 0.75),
    transfer = fade(t, c.key - 0.51, 1.32),
    send = fade(t, c.routine + 0.04, 1.21),
    w = 1430
  return (
    <AbsoluteFill style={{ ...move(t, c.attack, c.fbi), ...center }}>
      <div style={{ ...abs, top: mix(211, 119, reveal), textAlign: 'center', opacity: enter }}>
        <div style={{ fontSize: 32, color: deep, letterSpacing: 1 }}>February 2025</div>
        <div style={{ fontSize: mix(109, 82, reveal), fontWeight: 700, marginTop: 11 }}>
          The Bybit theft
        </div>
      </div>
      <div
        style={{
          ...abs,
          ...glass,
          width: 1178,
          height: 343,
          top: 475,
          opacity: enter * (1 - reveal),
          transform: 'scale(' + (1 - 0.08 * reveal) + ')',
        }}
      >
        <svg width={1178} height={343}>
          <g
            transform="translate(127 53)"
            stroke={deep}
            strokeWidth={5}
            strokeLinejoin="round"
            fill="white"
          >
            <path d="M0 18Q0 0 18 0H126L182 56V215Q182 233 164 233H18Q0 233 0 215Z" />
            <path d="M126 0V56H182" fill="#bbf1ec" />
            {[85, 113, 141, 169].map((y, i) => (
              <path
                key={i}
                d={'M30 ' + y + 'h' + [118, 74 + 47 * code, 105, 87][i]}
                stroke={i === 1 ? '#008880' : '#9acdd9'}
                strokeWidth={i === 1 ? 13 : 10}
                strokeLinecap="round"
              />
            ))}
            <rect
              x={16}
              y={98}
              rx={12}
              width={151}
              height={30}
              fill="#04d4c4"
              stroke="none"
              opacity={0.25 * code}
            />
          </g>
          <path d="M357 171H719" {...line(fade(t, c.changed + 0.19, 1.25))} strokeWidth={5} />
          <circle
            cx={360 + 346 * fade(t, c.changed + 0.45, 1.2)}
            cy={171}
            r={13}
            fill={deep}
            opacity={code}
          />
          <g opacity={fade(t, c.safe - 0.65, 0.8)}>
            <rect
              x={754}
              y={51}
              rx={24}
              width={304}
              height={239}
              stroke="#40939b"
              strokeWidth={4}
              fill="#e8fcff"
            />
            <path d="M755 93H1057" stroke="#73bfc5" strokeWidth={3} />
            {[779, 799, 819].map((x) => (
              <circle key={x} cx={x} cy={72} r={5} fill="#73bfc5" />
            ))}
            <Wallet x={906} y={193} />
          </g>
        </svg>
        <div
          style={{
            ...abs,
            top: 105,
            left: 360,
            width: 340,
            color: deep,
            fontSize: 27,
            textAlign: 'center',
            opacity: code,
          }}
        >
          Changed code
        </div>
        <div
          style={{
            ...abs,
            top: 204,
            left: 360,
            width: 340,
            color: ink,
            fontSize: 32,
            textAlign: 'center',
            opacity: fade(t, c.safe - 0.23),
          }}
        >
          Safe wallet interface
        </div>
      </div>
      {['On screen', 'What they signed'].map((label, i) => {
        const p = i ? actual : reveal
        return (
          <div
            key={i}
            style={{
              ...abs,
              ...glass,
              width: w,
              height: 259,
              top: mix(500, 315, actual) + i * 307,
              opacity: p,
              transform: 'translateY(' + 66 * (1 - p) + 'px)',
            }}
          >
            <div style={{ ...abs, top: 64, left: 67 }}>
              <div style={{ fontSize: 30, color: deep }}>{label}</div>
              <div style={{ fontSize: 50, marginTop: 14, fontWeight: 700 }}>
                {i ? 'Wallet control' : 'Routine transfer'}
              </div>
            </div>
            <svg width={w} height={260}>
              <Wallet x={610} y={133} />
              {!i ? (
                <>
                  <Wallet x={1229} y={133} />
                  <path
                    d="M733 134H1098M1076 112L1098 134L1076 156"
                    {...line(fade(t, c.routine - 0.16, 1.05))}
                    strokeWidth={6}
                  />
                  <g
                    transform={'translate(' + (759 + 313 * send) + ' 134)'}
                    opacity={fade(t, c.routine + 0.15)}
                  >
                    <circle r={40} fill="#098b83" stroke="#cefff7" strokeWidth={6} />
                    <text fill="#fff" fontSize="48" textAnchor="middle" y="16">
                      $
                    </text>
                  </g>
                </>
              ) : (
                <>
                  <path d="M731 132H1095" stroke="#548e9c" strokeWidth="4" strokeDasharray="8 11" />
                  <g
                    transform={
                      'translate(' +
                      (757 + 309 * transfer) +
                      ' 131) rotate(' +
                      (-29 + 29 * transfer) +
                      ')'
                    }
                    fill="#ffdf91"
                    stroke="#79522c"
                    strokeWidth={5}
                    strokeLinejoin="round"
                  >
                    <path d="M-9-12a36 36 0 1 0 0 25h30v16h20v-15h17v-26z" />
                    <circle cx={-48} cy={0} r={9} fill="white" />
                  </g>
                  <g
                    transform="translate(1226 116)"
                    fill="#163e54"
                    stroke="#163e54"
                    strokeWidth="6"
                    strokeLinejoin="round"
                    opacity={fade(t, c.key - 0.6, 0.6)}
                  >
                    <path d="M-55-12l10-59 45 23 45-23 10 59M-74-12H74" />
                    <path d="M-65 7q4 49 42 41l23-14 23 14q38 8 42-41Z" />
                    <path d="M-43 19l21 5M43 19l-21 5" stroke="#dbffff" strokeLinecap="round" />
                    <text textAnchor="middle" fill={ink} stroke="none" fontSize={31} y={100}>
                      Attackers
                    </text>
                  </g>
                </>
              )}
            </svg>
          </div>
        )
      })}
      <div style={{ ...abs, bottom: 65, fontSize: 26, color: deep, opacity: enter }}>
        Source · Sygnia investigation, February 2025
      </div>
    </AbsoluteFill>
  )
}
export function Headline() {
  const t = seconds() + c.fbi - 0.45,
    amt = fade(t, c.amount - 0.22, 0.66),
    z = fade(t, c.amount - 0.92, 1.6)
  return (
    <AbsoluteFill style={move(t, c.fbi, c.why)}>
      <div style={{ ...abs, left: 83, top: 333, width: 619, textAlign: 'center' }}>
        <div style={{ fontSize: 35, color: deep }}>Bybit · FBI estimate</div>
        <svg width="490" height="62">
          <path d="M9 33H481" {...line(fade(t, c.fbi, 0.87))} strokeWidth={2} />
        </svg>
        <div style={{ opacity: amt, transform: 'translateY(' + 30 * (1 - amt) + 'px)' }}>
          <div style={{ fontSize: 105, fontWeight: 700, color: deep }}>$1.5 billion</div>
          <div style={{ fontSize: 70 }}>stolen</div>
        </div>
      </div>
      <Browser
        src="bybit-time"
        title="FBI · ic3.gov"
        cx={1280}
        cy={559}
        w={1087}
        h={790}
        zoom={1.018 + 0.22 * z}
        focusX={790 + 55 * z}
        focusY={340 + 25 * z}
      />
    </AbsoluteFill>
  )
}
function Print({ variation, size }: { variation: number; size: number }) {
  return (
    <svg width={size} height={size} viewBox="-150 -150 300 300">
      <g
        fill="none"
        strokeLinecap="round"
        strokeWidth={7}
        stroke={variation > 0.5 ? '#bb3d32' : '#007984'}
        transform={'rotate(' + (-18 + variation * 42) + ')'}
      >
        {Array.from({ length: 11 }, (_, i) => {
          const r = 10 + i * 10,
            a = 0.7 + 0.31 * Math.sin(i + 2) + i * variation * 0.48
          return (
            <path
              key={i}
              d={Array.from({ length: 108 }, (_, j) => {
                const v = a + j * 0.051
                return (
                  (j ? 'L' : 'M') +
                  (r * Math.cos(v) + r * 0.111 * Math.sin(3 * v + i * 0.03 + variation * 5)) +
                  ' ' +
                  (r * 1.13 * Math.sin(v) + r * 0.07 * Math.sin(2 * v + i * 0.02 + variation * 4))
                )
              }).join(' ')}
            />
          )
        })}
      </g>
    </svg>
  )
}
export function Mechanism() {
  const t = seconds() + c.why - 0.45,
    first = fade(t, c.auto - 0.65, 0.94),
    pair = fade(t, c.back - 0.57, 0.95),
    comp = fade(t, c.finger - 1.42, 1.16),
    ok = fade(t, c.approved - 0.77, 0.74),
    mis = fade(t, c.digit - 0.32, 0.63),
    blocked = fade(t, c.blocked - 0.5, 0.64),
    show = fade(t, c.why - 0.37, 0.89)
  const auto = fade(t, c.auto + 0.56, 1.17),
    trust = fade(t, c.trust - 0.39, 0.7)
  return (
    <AbsoluteFill style={{ opacity: show * (1 - fade(t, c.warning - 0.45, 0.79)) }}>
      <div
        style={{
          ...abs,
          left: mix(122, 103, first),
          top: mix(202, 240, first),
          opacity: 1 - pair,
          transform: 'scale(' + (0.76 + 0.24 * show) + ')',
        }}
      >
        <Orb size={700 - 105 * first} print={0.93 * auto} />
        <div
          style={{
            ...abs,
            bottom: 57,
            right: 32,
            width: 156,
            height: 156,
            ...glass,
            ...center,
            opacity: auto,
            borderRadius: 90,
          }}
        >
          <Img width={99} src={staticFile('iso.svg')} />
        </div>
      </div>
      <div
        style={{
          ...abs,
          top: 312,
          left: 905,
          width: 990,
          opacity: 1 - first,
          transform: 'translateX(' + -110 * first + 'px)',
        }}
      >
        <div style={{ opacity: fade(t, c.why + 0.18, 0.88) }}>
          <Mark width={556} />
        </div>
        <div style={{ height: 52 }} />
        <Words text="Check the files" size={92} start={c.catch - c.why + 0.05} />
        <Words text="before they run." size={92} start={c.catch - c.why + 0.52} color={deep} />
      </div>
      <div
        style={{
          ...abs,
          top: 231,
          left: 838,
          width: 990,
          opacity: first * (1 - pair),
          transform: 'translateX(' + (92 * (1 - first) - 140 * pair) + 'px)',
        }}
      >
        <Mark width={317} />
        <div style={{ marginTop: 47, fontSize: 80, fontWeight: 700, lineHeight: 1.06 }}>
          Automatic checks
          <br />
          <span style={{ color: deep }}>in your browser</span>
        </div>
        <div
          style={{
            ...glass,
            marginTop: 53,
            width: 805,
            display: 'flex',
            gap: 28,
            alignItems: 'center',
            padding: '24px 37px',
            opacity: trust,
            transform: 'translateY(' + 26 * (1 - trust) + 'px)',
          }}
        >
          <svg width={87} height={92} viewBox="0 0 90 95">
            <path
              d="M45 6L80 20V45Q80 70 45 89Q10 70 10 45V20Z"
              fill="#a5efe6"
              stroke={deep}
              strokeWidth={5}
            />
            <path d="M26 45L39 58L62 32" {...line(trust)} strokeWidth={7} stroke={deep} />
          </svg>
          <div style={{ fontSize: 40 }}>Start with a trusted first visit</div>
        </div>
      </div>
      <div
        style={{
          ...abs,
          top: 951,
          width: '100%',
          textAlign: 'center',
          fontSize: 26,
          color: '#255c74',
          opacity: first * (1 - pair),
        }}
      >
        Illustration only. DappFence runs automatically on supported sites.
      </div>
      <AbsoluteFill style={{ opacity: pair, transform: 'translateY(' + 85 * (1 - pair) + 'px)' }}>
        <div style={{ ...abs, left: 111, top: 84 }}>
          <Mark width={264} />
        </div>
        <div
          style={{
            ...abs,
            top: 151,
            width: '100%',
            textAlign: 'center',
            fontSize: 75,
            fontWeight: 700,
          }}
        >
          {['Do the fingerprints match?', 'Different fingerprint', 'Changed file blocked'].map(
            (m, i) => (
              <div
                key={m}
                style={{
                  ...abs,
                  width: '100%',
                  opacity: [1 - mis, mis * (1 - blocked), blocked][i],
                  transform:
                    'translateY(' +
                    [mis * -30, (1 - mis - blocked) * 30, (1 - blocked) * 30][i] +
                    'px)',
                }}
              >
                {m}
              </div>
            ),
          )}
        </div>
        <div
          style={{
            ...abs,
            top: 249,
            width: '100%',
            textAlign: 'center',
            fontSize: 34,
            color: deep,
            opacity: 1 - mis,
          }}
        >
          The site’s developers sign a manifest listing each file’s fingerprint.
        </div>
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{
              ...abs,
              ...glass,
              top: 329,
              left: i ? mix(645, 1064, comp) : 226,
              width: 630,
              height: 556,
              textAlign: 'center',
              opacity: i ? 1 : comp,
              transform: 'translateY(' + (i ? 0 : 48 * (1 - comp)) + 'px)',
            }}
          >
            <div style={{ marginTop: 40, fontSize: 39, color: deep }}>
              {i ? 'Received by your browser' : 'Approved by the team'}
            </div>
            {i === 1 && comp < 1 && (
              <svg
                width={170}
                height={207}
                viewBox="0 0 170 207"
                style={{
                  ...abs,
                  top: 151,
                  left: 230,
                  opacity: 1 - comp,
                  transform: 'translateY(' + 19 * (1 - fade(t, c.back, 0.83)) + 'px)',
                }}
              >
                <path
                  d="M17 7H105L157 56V185Q157 197 145 197H20Q9 197 9 185V19Q9 7 17 7Z"
                  fill="#e1faff"
                  stroke={deep}
                  strokeWidth={5}
                />
                <path d="M105 7V56H157" stroke={deep} fill="#95e3df" strokeWidth={5} />
                {[84, 112, 140, 168].map((y, i) => (
                  <path
                    key={i}
                    d={'M35 ' + y + 'h' + [95, 66, 94, 85][i]}
                    {...line(fade(t, c.back + 0.16 + i * 0.09))}
                    strokeWidth={10}
                  />
                ))}
              </svg>
            )}
            <div
              style={{
                margin: '16px auto 14px',
                height: 290,
                ...center,
                transform: 'scale(' + (0.75 + 0.25 * comp) + ')',
                opacity: comp,
              }}
            >
              <Print size={285} variation={mis * i} />
            </div>
            <div style={{ marginTop: -15, fontSize: 41, opacity: fade(t, c.watch - 1, 0.66) }}>
              Send 25 USDC
            </div>
            <div
              style={{
                fontSize: 34,
                color: i && mis > 0.45 ? '#ad362d' : deep,
                opacity: fade(t, c.watch - 1, 0.66),
              }}
            >
              To: {i && mis > 0.45 ? '0xE924…8072' : '0x7A3F…91B6'}
            </div>
          </div>
        ))}
        <div
          style={{
            ...abs,
            top: 548,
            left: 899,
            borderRadius: 65,
            width: 122,
            height: 122,
            background: mis > 0.5 ? '#b33931' : '#007f79',
            ...center,
            color: 'white',
            opacity: ok,
            transform: 'scale(' + (0.63 + 0.37 * ok + 0.14 * Math.sin(mis * Math.PI)) + ')',
          }}
        >
          <svg width="90" height="90">
            <path
              d={mis > 0.5 ? 'M21 45H69M21 62H69M32 78L59 22' : 'M17 47L37 67L73 26'}
              {...line(ok)}
              stroke="white"
              strokeWidth={8}
            />
          </svg>
        </div>
        <div
          style={{
            ...abs,
            width: '100%',
            textAlign: 'center',
            top: 938,
            fontSize: 29,
            color: deep,
            opacity: fade(t, c.watch - 0.24),
          }}
        >
          The altered file would send the same amount to an attacker.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
export function Finish() {
  const t = seconds(),
    a = fade(t, 0.04, 0.87),
    v = c.verify - c.end + 0.47
  return (
    <AbsoluteFill
      style={{ ...center, opacity: a, transform: 'translateY(' + 42 * (1 - a) + 'px)' }}
    >
      <div style={{ ...center, flexDirection: 'column' }}>
        <Mark width={692} />
        <div style={{ marginTop: 57, display: 'flex' }}>
          <Words text="We check for" size={89} start={v - 0.19} />
          <Words text="hidden changes." size={89} start={v + 0.27} color={deep} />
        </div>
        <div style={{ fontSize: 34, marginTop: 56, opacity: fade(t, v + 0.51, 0.63) }}>
          by Coinspect Security
        </div>
      </div>
    </AbsoluteFill>
  )
}
