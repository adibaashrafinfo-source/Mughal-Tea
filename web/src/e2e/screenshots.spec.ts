import { test, expect } from '@playwright/test'

// Visual regression baselines at 1360px. The client's own landing.screenshot.jpg /
// product-*.screenshot.jpg were not part of the handoff upload, so these can't be
// diffed against the real reference images yet — this instead locks in our own
// rendering so any future change that visibly shifts the layout fails the test.
// Once the real screenshots are supplied, replace these baselines by copying them
// into src/e2e/screenshots.spec.ts-snapshots/ (see Playwright's update-snapshots flag).

const PAGES = [
  ['landing', '/'],
  ['product-gold', '/product/mughal-gold'],
  ['product-diamond', '/product/mughal-diamond'],
  ['product-silver', '/product/mughal-silver'],
] as const

for (const [name, path] of PAGES) {
  test(`${name} matches its 1360px baseline`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveScreenshot(`${name}-1360.png`, { fullPage: true, maxDiffPixelRatio: 0.02 })
  })
}
