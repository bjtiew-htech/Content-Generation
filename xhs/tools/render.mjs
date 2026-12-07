#!/usr/bin/env node
// 自有渲染器：把 index.html 或 deck.json 里每个 .poster 截成 PNG，并输出 DOM 几何、字号与单字孤行检查结果。
//
//   node tools/render.mjs <index.html|deck.json> --out <dir>      截图 + 几何检查
//   node tools/render.mjs <index.html|deck.json> --check-only     只做几何检查（preflight 用）
//
// stdout 最后一行固定为 JSON：{"posters":[{id,width,height,scrollHeight,scrollWidth,innerOverflows,fontViolations,orphanLines}], "files":[...], "visibleText":"..."}
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(__dirname, '..')
const HARNESS_HTML = resolve(__dirname, 'harness.html')
const ENGINE_JS = resolve(__dirname, 'deck_engine.js')
const RULES_PATH = resolve(REPO_ROOT, 'config', 'rules.json')

const args = process.argv.slice(2)
const targetArg = args.find((a, idx) => !a.startsWith('--') && args[idx - 1] !== '--out') || ''
const targetPath = targetArg ? resolve(targetArg) : ''
const outIdx = args.indexOf('--out')
const outDir = outIdx >= 0 ? resolve(args[outIdx + 1]) : null
const checkOnly = args.includes('--check-only')

if ((!targetPath.endsWith('.html') && !targetPath.endsWith('.json')) || (!checkOnly && !outDir)) {
  console.error('用法：node tools/render.mjs <index.html|deck.json> --out <dir> | --check-only')
  process.exit(2)
}

const rules = existsSync(RULES_PATH)
  ? JSON.parse(readFileSync(RULES_PATH, 'utf8'))
  : { slides: { width: 1080, height: 1440, overflow_tolerance_px: 2 }, typography: { body_min_px: 21, table_min_px: 19, inner_headline_min_px: 44 } }

const isDeckJson = targetPath.endsWith('.json')

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1800 }, deviceScaleFactor: 1 })

  if (isDeckJson) {
    const deck = JSON.parse(readFileSync(targetPath, 'utf8'))
    const postDir = dirname(targetPath)
    const slots = deck?.cover?.media?.slots || []
    for (const slot of slots) {
      const s = slot?.src || ''
      if (!s || s.startsWith('data:') || s.startsWith('http://') || s.startsWith('https://') || s.startsWith('file://')) continue
      const candPost = resolve(postDir, s)
      const candTools = resolve(__dirname, s)
      if (existsSync(candPost)) {
        slot.src = pathToFileURL(candPost).href
      } else if (existsSync(candTools)) {
        slot.src = pathToFileURL(candTools).href
      }
    }
    await page.goto(pathToFileURL(HARNESS_HTML).href, { waitUntil: 'networkidle' })
    await page.evaluate((deckData) => {
      window.DaxiDeckEngine.renderDeck(deckData, document.getElementById('mount'))
    }, deck)
    await page.evaluate(async () => {
      const imgs = [...document.images]
      await Promise.all(imgs.map((img) => img.complete ? null : new Promise((r) => { img.onload = r; img.onerror = r })))
    })
  } else {
    await page.goto(pathToFileURL(targetPath).href, { waitUntil: 'networkidle' })
    await page.addScriptTag({ path: ENGINE_JS })
  }

  await page.evaluate(async () => { await document.fonts.ready })
  await page.waitForTimeout(500)

  const inspection = await page.evaluate((r) => {
    return window.DaxiDeckEngine.inspectGeometry(document.body, r)
  }, rules)

  const files = []
  if (!checkOnly) {
    mkdirSync(outDir, { recursive: true })
    const els = await page.$$('.poster')
    for (const [i, el] of els.entries()) {
      const file = join(outDir, `${String(i + 1).padStart(2, '0')}.png`)
      await el.screenshot({ path: file })
      files.push(file)
    }
  }
  console.log(JSON.stringify({ posters: inspection.posters, files, visibleText: inspection.visibleText }))
} finally {
  await browser.close()
}
