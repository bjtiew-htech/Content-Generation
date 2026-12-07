#!/usr/bin/env node
// Deterministic Playwright auto-fit evaluator for Content-Only deck.json.
// Usage: node tools/autofit.mjs <deck.json> [--asset-dir <original_post_dir>]
// Outputs one final JSON line:
//   { recommended_template_typo, recommended_cover_typo, before_metrics, after_metrics, remaining_issues }
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(__dirname, '..')
const HARNESS_HTML = resolve(__dirname, 'harness.html')
const RULES_PATH = resolve(REPO_ROOT, 'config', 'rules.json')
const PRESETS_PATH = resolve(REPO_ROOT, 'config', 'design_presets.json')

const args = process.argv.slice(2)
const assetDirIdx = args.indexOf('--asset-dir')
const assetDirArg = assetDirIdx >= 0 ? args[assetDirIdx + 1] : null
const targetArg = args.find((a, idx) => !a.startsWith('--') && idx !== assetDirIdx + 1) || ''

if (!targetArg || !targetArg.endsWith('.json')) {
  console.error('用法：node tools/autofit.mjs <deck.json> [--asset-dir <dir>]')
  process.exit(2)
}

const targetPath = resolve(targetArg)
const postDir = assetDirArg ? resolve(assetDirArg) : dirname(targetPath)
const rules = existsSync(RULES_PATH)
  ? JSON.parse(readFileSync(RULES_PATH, 'utf8'))
  : { slides: { width: 1080, height: 1440, overflow_tolerance_px: 2 }, typography: { body_min_px: 21, table_min_px: 19, inner_headline_min_px: 44 } }

const presetsCfg = existsSync(PRESETS_PATH) ? JSON.parse(readFileSync(PRESETS_PATH, 'utf8')) : {}
const afCfg = presetsCfg.autofit || {}
const fillMax = afCfg.target_body_fill_max ?? 0.94
const fillIdeal = afCfg.target_body_fill_ideal ?? 0.85
const bodyCandidates = Array.isArray(afCfg.body_candidates) && afCfg.body_candidates.length
  ? afCfg.body_candidates
  : [
      { title_px: 46, body_px: 23.0, spacing_scale: 1.08 },
      { title_px: 46, body_px: 22.5, spacing_scale: 1.04 },
      { title_px: 45, body_px: 22.0, spacing_scale: 1.00 },
      { title_px: 44, body_px: 21.5, spacing_scale: 0.96 },
      { title_px: 44, body_px: 21.5, spacing_scale: 0.90 },
      { title_px: 44, body_px: 21.0, spacing_scale: 0.86 },
      { title_px: 44, body_px: 21.0, spacing_scale: 0.82 }
    ]
const coverScaleCandidates = Array.isArray(afCfg.cover_scale_candidates) && afCfg.cover_scale_candidates.length
  ? afCfg.cover_scale_candidates
  : [1.06, 1.02, 1.00, 0.96, 0.92, 0.88]
const tablePxCandidates = Array.isArray(afCfg.table_px_candidates) && afCfg.table_px_candidates.length
  ? afCfg.table_px_candidates
  : [21.0, 20.5, 20.0, 19.5, 19.0]

const rawDeck = JSON.parse(readFileSync(targetPath, 'utf8'))
for (const slot of rawDeck?.cover?.media?.slots || []) {
  const s = slot?.src || ''
  if (!s || s.startsWith('data:') || s.startsWith('http://') || s.startsWith('https://') || s.startsWith('file://')) continue
  const candPost = resolve(postDir, s)
  const candTools = resolve(__dirname, s)
  if (existsSync(candPost)) slot.src = pathToFileURL(candPost).href
  else if (existsSync(candTools)) slot.src = pathToFileURL(candTools).href
}

const W = rules?.slides?.width || 1080
const H = rules?.slides?.height || 1440
const tol = rules?.slides?.overflow_tolerance_px ?? 2

function median(nums) {
  if (!nums.length) return 0
  const sorted = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : +((sorted[mid - 1] + sorted[mid]) / 2).toFixed(3)
}

function summarize(posters) {
  const body = posters.slice(1)
  const fills = body.map((p) => p.contentFillRatio ?? 0)
  const cover = posters[0] || {}
  const bodyOverflows = body.filter((p) => p.scrollHeight > H + tol || p.scrollWidth > W + tol || (p.innerOverflows || []).length > 0).length
  const bodyFontErrs = body.reduce((acc, p) => acc + (p.fontViolations || []).length, 0)
  const bodyOrphans = body.reduce((acc, p) => acc + (p.orphanLines || []).length, 0)
  const coverOverflows = (cover.scrollHeight > H + tol || cover.scrollWidth > W + tol || (cover.innerOverflows || []).length > 0) ? 1 : 0
  const coverFontErrs = (cover.fontViolations || []).length
  const coverOrphans = (cover.orphanLines || []).length
  return {
    slide_count: posters.length,
    cover_pass: Boolean(cover.pass),
    cover_fill: cover.contentFillRatio ?? 0,
    cover_issues: coverOverflows + coverFontErrs + coverOrphans,
    body_overflows: bodyOverflows,
    body_font_errors: bodyFontErrs,
    body_orphans: bodyOrphans,
    body_median_fill: median(fills),
    body_max_fill: fills.length ? Math.max(...fills) : 0,
    body_min_fill: fills.length ? Math.min(...fills) : 0,
    all_pass: posters.every((p) => p.pass)
  }
}

function collectIssues(posters) {
  const out = []
  for (const p of posters) {
    if (p.scrollHeight > H + tol) out.push(`${p.id}: vertical overflow ${p.scrollHeight} > ${H + tol}`)
    if (p.scrollWidth > W + tol) out.push(`${p.id}: horizontal overflow ${p.scrollWidth} > ${W + tol}`)
    for (const io of p.innerOverflows || []) out.push(`${p.id}: inner overflow ${io}`)
    for (const fv of p.fontViolations || []) out.push(`${p.id}: ${fv}`)
    for (const ol of p.orphanLines || []) out.push(`${p.id}: ${ol}`)
  }
  return out
}

async function evalDeck(page, deckObj) {
  await page.evaluate((d) => {
    window.DaxiDeckEngine.renderDeck(d, document.getElementById('mount'))
  }, deckObj)
  await page.evaluate(async () => {
    const imgs = [...document.images]
    await Promise.all(imgs.map((img) => img.complete ? null : new Promise((r) => { img.onload = r; img.onerror = r })))
    await document.fonts.ready
  })
  const ins = await page.evaluate((r) => window.DaxiDeckEngine.inspectGeometry(document.body, r), rules)
  return ins.posters
}

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1800 }, deviceScaleFactor: 1 })
  await page.goto(pathToFileURL(HARNESS_HTML).href, { waitUntil: 'networkidle' })

  const beforePosters = await evalDeck(page, rawDeck)
  const beforeMetrics = summarize(beforePosters)

  // Step 1: Pick best body template.typo (holding table_px steady at 20.0)
  const scoredBody = []
  for (const cand of bodyCandidates) {
    const trial = structuredClone(rawDeck)
    trial.template = trial.template || {}
    trial.template.typo = { ...cand, table_px: 20.0 }
    const posters = await evalDeck(page, trial)
    const m = summarize(posters)
    const valid = m.body_overflows === 0 && m.body_font_errors === 0
    const underMax = m.body_max_fill <= fillMax
    scoredBody.push({ cand, m, valid, underMax })
  }

  scoredBody.sort((a, b) => {
    if (a.valid !== b.valid) return a.valid ? -1 : 1
    if ((a.m.body_orphans === 0) !== (b.m.body_orphans === 0)) return a.m.body_orphans === 0 ? -1 : 1
    if (a.m.body_orphans !== b.m.body_orphans) return a.m.body_orphans - b.m.body_orphans
    if (a.underMax !== b.underMax) return a.underMax ? -1 : 1
    const da = Math.abs(a.m.body_median_fill - fillIdeal)
    const db = Math.abs(b.m.body_median_fill - fillIdeal)
    if (Math.abs(da - db) > 0.015) return da - db
    if (a.cand.body_px !== b.cand.body_px) return b.cand.body_px - a.cand.body_px
    return b.cand.spacing_scale - a.cand.spacing_scale
  })
  const bestBodyBase = scoredBody[0].cand

  // Step 1b: Independently pick decoupled table_px for any table slides
  const tableSlideIndices = (rawDeck.slides || [])
    .map((s, idx) => ((s.blocks || []).some((b) => b.type === 'table') ? idx + 1 : -1))
    .filter((i) => i > 0)
  let bestTablePx = 20.0
  if (tableSlideIndices.length) {
    const scoredTables = []
    for (const tpx of tablePxCandidates) {
      const trial = structuredClone(rawDeck)
      trial.template = trial.template || {}
      trial.template.typo = { ...bestBodyBase, table_px: tpx }
      const posters = await evalDeck(page, trial)
      const tblSlides = tableSlideIndices.map((i) => posters[i]).filter(Boolean)
      const valid = tblSlides.every(
        (p) => p.scrollHeight <= H + tol && p.scrollWidth <= W + tol && (p.innerOverflows || []).length === 0 && (p.fontViolations || []).length === 0
      )
      const underMax = tblSlides.every((p) => (p.contentFillRatio ?? 0) <= fillMax)
      scoredTables.push({ tpx, valid, underMax })
    }
    scoredTables.sort((a, b) => {
      if (a.valid !== b.valid) return a.valid ? -1 : 1
      if (a.underMax !== b.underMax) return a.underMax ? -1 : 1
      return b.tpx - a.tpx
    })
    bestTablePx = scoredTables[0].tpx
  }
  const bestBodyTypo = { ...bestBodyBase, table_px: bestTablePx }

  // Step 2: Lock best body typo and pick best cover.typo.scale
  const existingCovTypo = rawDeck?.cover?.typo || {}
  const isBgImageCover = Boolean(rawDeck?.cover?.has_cover) && (rawDeck?.cover?.bg_mode === 'bg_image' || rawDeck?.template?.cover_mode === 'graphical')
  const scoredCover = []
  for (const sc of coverScaleCandidates) {
    const trial = structuredClone(rawDeck)
    trial.template = trial.template || {}
    trial.template.typo = { ...bestBodyTypo }
    trial.cover = trial.cover || {}
    trial.cover.typo = {
      scale: sc,
      line_height: existingCovTypo.line_height ?? null,
      letter_spacing: existingCovTypo.letter_spacing ?? 0.01
    }
    const posters = await evalDeck(page, trial)
    const cov = posters[0] || {}
    const covOverflow = (cov.scrollHeight > H + tol || cov.scrollWidth > W + tol || (cov.innerOverflows || []).length > 0) ? 1 : 0
    const covFontErr = (cov.fontViolations || []).length
    const covOrphan = (cov.orphanLines || []).length
    const fill = cov.contentFillRatio ?? 0
    const fillOk = isBgImageCover ? true : fill <= 0.92
    scoredCover.push({
      scale: sc,
      valid: covOverflow === 0 && covFontErr === 0,
      noOrphan: covOrphan === 0,
      orphans: covOrphan,
      fillOk,
      fill
    })
  }
  scoredCover.sort((a, b) => {
    if (a.valid !== b.valid) return a.valid ? -1 : 1
    if (a.noOrphan !== b.noOrphan) return a.noOrphan ? -1 : 1
    if (a.orphans !== b.orphans) return a.orphans - b.orphans
    if (a.fillOk !== b.fillOk) return a.fillOk ? -1 : 1
    // Prefer closest to 1.00 when equally clean, slightly favoring >= 1.0
    const da = Math.abs(a.scale - 1.0)
    const db = Math.abs(b.scale - 1.0)
    if (Math.abs(da - db) > 0.001) return da - db
    return b.scale - a.scale
  })
  const bestCoverTypo = {
    scale: scoredCover[0].scale,
    line_height: existingCovTypo.line_height ?? null,
    letter_spacing: existingCovTypo.letter_spacing ?? 0.01
  }

  const finalDeck = structuredClone(rawDeck)
  finalDeck.template = finalDeck.template || {}
  finalDeck.template.typo = { ...bestBodyTypo }
  finalDeck.cover = finalDeck.cover || {}
  finalDeck.cover.typo = { ...bestCoverTypo }
  const afterPosters = await evalDeck(page, finalDeck)
  const afterMetrics = summarize(afterPosters)
  const remainingIssues = collectIssues(afterPosters)

  console.log(JSON.stringify({
    recommended_template_typo: bestBodyTypo,
    recommended_cover_typo: bestCoverTypo,
    before_metrics: beforeMetrics,
    after_metrics: afterMetrics,
    remaining_issues: remainingIssues
  }))
} finally {
  await browser.close()
}
