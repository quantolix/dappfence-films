const { chromium } = require('../dappfence/node_modules/playwright')
const { spawn, execFileSync } = require('child_process')
const { once } = require('events')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const mode = process.argv[2]
const scale = 1.25
let zero, rec, chromeTop
const mouse = spawn('python', ['native.py'], {
  stdio: ['pipe', 'pipe', 'inherit'],
})
const elapsed = () => ((Date.now() - zero) / 1000).toFixed(3)
async function pointer(...args) {
  const response = once(mouse.stdout, 'data')
  mouse.stdin.write(args.join(' ') + '\n')
  await response
}
async function move(x, y, time = 0.65, bend = 20) {
  await pointer('move', x * scale, y * scale + chromeTop, time, bend)
}
async function target(l, time, portion = 0.5) {
  const b = await l.boundingBox()
  if (!b) throw Error('target not visible')
  console.log(elapsed(), (await l.textContent()).slice(0, 24), b)
  await move(b.x + b.width * portion, b.y + b.height * 0.5, time)
}
const click = async () => {
  console.log('click', elapsed())
  await pointer('click')
}
const wait = async (t) => sleep(Math.max(0, t * 1000 + zero - Date.now()))
function start() {
  rec = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'x11grab',
      '-framerate',
      '60',
      '-draw_mouse',
      '1',
      '-video_size',
      '1600x1000',
      '-i',
      ':92',
      '-c:v',
      'libx264',
      '-threads',
      '3',
      '-preset',
      'ultrafast',
      '-crf',
      '14',
      mode + '-raw.mp4',
    ],
    { stdio: 'inherit' },
  )
  zero = Date.now()
}
async function calibrate(p) {
  const info = await p.evaluate(() => [
    outerHeight,
    innerHeight,
    innerWidth,
    devicePixelRatio,
    screenY,
  ])
  console.log(info)
  chromeTop = 999 - Math.round(info[1] * scale)
  execFileSync('ffmpeg', [
    '-y',
    '-v',
    'error',
    '-f',
    'x11grab',
    '-video_size',
    '1600x1000',
    '-i',
    ':92',
    '-frames:v',
    '1',
    mode + '-desk.jpg',
  ])
}
const domain = 'http://localhost:3333/'
async function swap(p) {
  await p.goto('https://app.uniswap.org/swap', {
    waitUntil: 'domcontentloaded',
    timeout: 45000,
  })
  const buy = p.getByText('Select token', { exact: true }).first()
  await buy.waitFor({ timeout: 45000 })
  await sleep(4500)
  await calibrate(p)
  await move(895, 173, 0.2)
  start()
  await wait(0.25)
  await target(p.locator('input[placeholder="0"]:visible').first(), 0.78, 0.22)
  await wait(1.15)
  await click()
  await wait(1.52)
  await p.keyboard.type('0.25', { delay: 185 })
  await wait(2.7)
  await target(buy, 0.72)
  await wait(3.59)
  await click()
  const search = p.locator('input[placeholder="Search tokens"]')
  await search.waitFor()
  await target(search, 0.6, 0.32)
  await wait(4.63)
  await p.keyboard.type('USDC', { delay: 147 })
  await wait(5.97)
  const token = p.getByText('USD Coin', { exact: true }).first()
  await target(token, 0.76)
  await wait(7.05)
  await click()
  await wait(7.65)
  console.log((await p.locator('body').innerText()).slice(0, 440))
  const wallet = p.getByText('Get started', { exact: true }).last()
  await target(wallet, 0.62)
  await wait(8.61)
  await click()
  await wait(9.45)
  await move(717, 286, 0.77, -15)
  await wait(10.6)
  await move(669, 349, 0.78, 12)
  await wait(12.2)
  await p.keyboard.press('Escape')
  await wait(13.9)
}
async function bybit(p) {
  await p.goto('https://www.ic3.gov/PSA/2025/PSA250226')
  await sleep(1600)
  await calibrate(p)
  const coords = await p.locator('h1').evaluate((el) => {
    const r = document.createRange()
    r.setStart(el.firstChild, el.textContent.indexOf('$'))
    r.setEnd(el.firstChild, el.textContent.length)
    const { x, y, width, height } = r.getBoundingClientRect()
    return [x, y + height * 0.48, width]
  })
  console.log(coords)
  const [x, y, w] = coords
  await move(363, 390, 0.3)
  start()
  await wait(0.2)
  await move(x + 1, y, 1.35, -35)
  await wait(1.82)
  await pointer('down')
  await move(x + w + 1, y, 1.38, 0)
  await pointer('up')
  await wait(3.75)
  await move(748, 371, 1.12, 18)
  await wait(6.6)
}
async function warn(p) {
  const c = p.context()
  const trust = await c.newPage()
  await trust.goto('https://x.com/safe/status/1894768522720350673', {
    waitUntil: 'domcontentloaded',
    timeout: 45000,
  })
  await p.bringToFront()
  const config = async (intercept) =>
    c.request.post(domain + 'api/test-config', {
      data: { appName: 'simple-app', appVersion: 'latest', intercept },
    })
  await config([])
  await p.goto(domain)
  await p.evaluate(() => navigator.serviceWorker.ready)
  await p.reload()
  await sleep(3000)
  console.log('controller', await p.evaluate(() => !!navigator.serviceWorker.controller))
  await calibrate(p)
  p.on('response', (r) => {
    if (r.url().endsWith('/app.js'))
      console.log('app.js', r.status(), r.fromServiceWorker(), elapsed())
  })
  await config({ pattern: '**/app.js', formula: 'default' })
  await move(307, 120, 0.2)
  start()
  await wait(0.58)
  await pointer('move', 100, 80, 0.83, -12)
  await wait(1.68)
  await p.reload().catch(() => {})
  await p.waitForURL('**/sw-api/security-warning', { timeout: 12000 })
  console.log('warning', elapsed())
  await config([])
  await wait(2.7)
  await move(1013, 530, 1.4, 25)
  await wait(5.6)
  await move(843, 478, 0.96, 15)
  await wait(7.8)
  await move(845, 328, 1.3, -20)
  await wait(10.6)
  await move(817, 255, 0.74, 18)
  await wait(12.7)
  await pointer('move', 317, 28, 1.26, 35)
  await wait(14.15)
  await click()
  await sleep(250)
  if (!p.isClosed()) await p.close()
  await trust.bringToFront()
  console.log('tab closed', elapsed())
  await wait(16)
  await trust.evaluate(() => window.scrollBy({ top: 350, behavior: 'smooth' }))
  await wait(22)
}
;(async () => {
  const b = await chromium.launch({
    headless: false,
    executablePath: '/usr/bin/chromium',
    env: { ...process.env, DISPLAY: ':92' },
    args: [
      '--no-sandbox',
      '--window-position=0,0',
      '--window-size=1280,800',
      '--disable-infobars',
      '--force-device-scale-factor=1.25',
    ],
  })
  try {
    const ctx = await b.newContext({ viewport: null })
    const p = await ctx.newPage()
    p.setDefaultTimeout(7000)
    await { swap, bybit, warn }[mode](p)
  } finally {
    if (rec) {
      rec.kill('SIGINT')
      await once(rec, 'exit')
    }
    mouse.stdin.end()
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  mouse.kill()
  process.exitCode = 1
})
