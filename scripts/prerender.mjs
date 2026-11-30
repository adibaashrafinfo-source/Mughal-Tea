#!/usr/bin/env node
// Post-build prerender: serves web/dist, visits each public route with a
// headless browser, waits for React (and react-helmet-async's title/meta/
// JSON-LD) to render, then writes the resulting HTML to dist/<route>/index.html
// so crawlers that don't execute JS still see correct <title>/meta/structured
// data and initial content. The SPA's own script tag stays in the saved HTML,
// so the page still hydrates into a normal interactive app on load.
//
// Usage (from web/): npm run build && node ../scripts/prerender.mjs

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const __dirname = dirname(fileURLToPath(import.meta.url))
const webDir = join(__dirname, '..', 'web')

// vite and @playwright/test are only installed under web/node_modules —
// resolve them from there regardless of this script's own location.
const webRequire = createRequire(join(webDir, 'package.json'))
const { preview } = webRequire('vite')
const { chromium } = webRequire('@playwright/test')

const ROUTES = ['/', '/product/mughal-gold', '/product/mughal-diamond', '/product/mughal-silver', '/privacy', '/terms', '/refund', '/shipping']

async function main() {
  const previewServer = await preview({
    root: webDir,
    preview: { port: 4321 },
  })
  const baseUrl = `http://localhost:${previewServer.config.preview.port}`

  // On CI/your machine, run `npx playwright install chromium` once so Playwright
  // has its own browser; PW_CHROMIUM_PATH can point at an existing Chromium instead.
  const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {})
  const page = await browser.newPage()

  // Capture every route's rendered HTML before writing anything back to dist/ —
  // writing dist/index.html mid-loop would make the preview server's SPA
  // fallback serve that already-rendered page (with its own <title>/meta) as
  // the shell for every route visited afterwards, duplicating head tags.
  const rendered = []
  for (const route of ROUTES) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
    // react-helmet-async updates <head> asynchronously on mount; give it a beat.
    await page.waitForTimeout(150)
    rendered.push([route, await page.content()])
  }

  for (const [route, html] of rendered) {
    const outDir = route === '/' ? join(webDir, 'dist') : join(webDir, 'dist', route.replace(/^\//, ''))
    await mkdir(outDir, { recursive: true })
    await writeFile(join(outDir, 'index.html'), html, 'utf-8')
    console.log(`Prerendered ${route} -> ${join(outDir, 'index.html')}`)
  }

  await browser.close()
  await previewServer.httpServer?.close()
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
