import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { readFileSync } from 'fs'
import { chromium } from '../dappfence/node_modules/playwright'
const type = readFileSync('public/Bricolage.ttf').toString('base64')
const signer = JSON.parse(readFileSync('harbor/dist/integrity-manifest.json', 'utf8')).identity
const defs = [
  ['key', 788, 170, 566, 578, 'Signing key', 'Keep it in the build environment', 'lock'],
  [
    'measure',
    970,
    214,
    476,
    590,
    '108,359 bytes on disk',
    'The browser also verifies each file',
    'cost',
  ],
  [
    'versions',
    970,
    190,
    476,
    600,
    'Browser requirements',
    'Service workers and IndexedDB',
    'browser',
  ],
  [
    'verify',
    930,
    176,
    496,
    580,
    'Compare with your release signer',
    signer.slice(0, 12) + '…' + signer.slice(-10),
    'verify',
  ],
  ['release', 636, 178, 992, 600, 'Release 001', 'App files + runtime + manifest', 'folder'],
  ['config', 650, 188, 994, 746, 'Build order', 'Write assets first, then hash them', 'order'],
  ['counts', 524, 172, 1156, 662, 'Five files checked', 'No requests blocked', 'pass'],
  ['match', 408, 112, 1300, 888, 'Hashes match', '', 'check'],
  ['intro', 780, 120, 570, 858, 'What if the recipient changed?', '', 'arrow'],
  ['worker', 538, 150, 1162, 750, 'Page control confirmed', 'Worker is active', 'pass'],
] as const
const paths = {
  lock: 'M17 29V22A15 15 0 0 1 47 22V29M12 29H52V57H12Z M32 39V47',
  cost: 'M10 52H55 M17 41V27M32 41V11M47 41V19',
  browser: 'M7 13H57V52H7ZM8 25H57M16 19H17 M23 19H24 M27 38L32 43 43 32',
  verify: 'M33 6L54 15V32Q54 47 33 58Q10 47 10 32V15ZM23 32L30 39 44 25',
  folder: 'M5 13H24L31 20H59V53H5ZM8 28H56',
  order: 'M9 15H54M9 32H39M9 49H28M43 45L49 51L59 33',
  pass: 'M9 32A23 23 0 1 0 55 32A23 23 0 1 0 9 32 M21 33L29 41L43 24',
  check: 'M7 35L22 50L56 15',
  arrow: 'M7 31H54M40 15L56 31L40 47',
}
async function main() {
  const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
  let tasks = {}
  for (let [id, w, h, x, y, title, detail, icon] of defs) {
    const light = ['config', 'counts', 'match', 'worker', 'intro'].includes(id)
    const page = await b.newPage({ viewport: { width: w, height: h } })
    await page.setContent(
      '<style>*{box-sizing:border-box}body{margin:0;font-family:Bricolage}@font-face{font-family:Bricolage;src:url(data:font/ttf;base64,' +
        type +
        ');font-weight:100 900}</style>' +
        renderToStaticMarkup(
          <div
            style={{
              position: 'absolute',
              inset: 12,
              borderRadius: 27,
              display: 'flex',
              gap: 23,
              alignItems: 'center',
              paddingLeft: 31,
              color: light ? '#083b51' : '#f2ffff',
              background: light
                ? 'linear-gradient(105deg,#ebfbffed,#dcf9f6de)'
                : 'linear-gradient(106deg,#19768dcd,#1d536ac2)',
              border: light ? '2px solid #aadfdc' : '2px solid #a2fffd61',
              boxShadow: '0 5px 10px #0836520e',
            }}
          >
            <svg width="54" height="54" viewBox="0 0 64 64">
              <path
                d={paths[icon]}
                fill="none"
                stroke={light ? '#05827e' : '#87ffeb'}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <div
                style={{
                  fontWeight: 660,
                  fontSize: id === 'measure' ? 55 : w < 580 ? 31 : w < 731 ? 36 : 39,
                }}
              >
                {title}
              </div>
              {detail && (
                <div
                  style={{
                    fontSize: w > 730 ? 32 : 27,
                    fontWeight: 520,
                    marginTop: 7,
                    color: light ? '#116272' : '#baeeff',
                  }}
                >
                  {detail}
                </div>
              )}
            </div>
          </div>,
        ),
    )
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: 'labels/' + id + '.png', omitBackground: true })
    tasks[id] = [x, y, w, h]
    await page.close()
  }
  await b.close()
  require('fs').writeFileSync('labels/layout.json', JSON.stringify(tasks))
}
main()
