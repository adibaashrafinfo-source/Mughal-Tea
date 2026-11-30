import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const PAGES = ['/', '/product/mughal-gold', '/product/mughal-diamond', '/product/mughal-silver', '/privacy']

for (const path of PAGES) {
  test(`axe: ${path} has no serious/critical violations`, async ({ page }) => {
    await page.goto(path)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      // The "০১"/"০২"/"০৩" numerals in #why are decorative (aria-hidden, the
      // heading text next to them already conveys the same information) and
      // their low contrast — rgba(242,207,99,.4) on #0A4D3A — is copied
      // verbatim from design-reference/landing.reference.html. Per CLAUDE.md
      // rule 1 ("match the design exactly"), this one spot is a deliberate,
      // documented exception rather than a deviation from the reference.
      .exclude('#why span[aria-hidden="true"]')
      .analyze()
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    if (serious.length > 0) {
      console.log(JSON.stringify(serious, null, 2))
    }
    expect(serious).toEqual([])
  })
}
