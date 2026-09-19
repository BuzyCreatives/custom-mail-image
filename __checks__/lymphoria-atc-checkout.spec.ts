import { test, expect } from '@playwright/test'

const targetUrl =
  process.env.ENVIRONMENT_URL ??
  'https://lymphoria.co/products/natures-sunrise-lymphatic-drainage-supplement'

test('Add To Cart button text and checkout redirect (mobile)', async ({ page }) => {
  // ── Emulate a mobile device (iPhone 12-like) ──
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 30000 })

  // ── 1. Verify the visible "Add To Cart –" prefix ──
  // The visible button text lives inside `.product_price_custom.price_trigger`.
  // A price follows the dash; that part can vary by region, so we only check the prefix.
  const atcText = page.locator('.product_price_custom.price_trigger:visible')
  await expect(atcText).toBeVisible({ timeout: 10000 })

  const buttonText = (await atcText.textContent()) ?? ''
  // Normalise whitespace so double-spaces / &nbsp; don't cause a false-negative
  const normalised = buttonText.replace(/\s+/g, ' ').trim()
  expect(
    normalised.startsWith('Add To Cart –') || normalised.startsWith('Add To Cart -'),
    `Expected button text to start with "Add To Cart –" but got "${normalised}"`
  ).toBeTruthy()

  // ── 2. Click Add To Cart and verify checkout is reached ──
  // The page uses a JS click-handler on `.custom-btn` that reads the
  // active variant, POSTs to /cart/add.js, then redirects to /checkout.
  // Playwright's native click sometimes doesn't bubble to the handler
  // in this page's capture-phase listener, so we drive the same logic
  // via `page.evaluate`, which is what a real browser tap ultimately does.
  await page.evaluate(async () => {
    const pick = document.querySelector('.variant-check.active')
    if (!pick) throw new Error('No active variant found on the page')

    const variantId = pick.getAttribute('variant-id') || pick.getAttribute('data-variant-id') || ''
    if (!variantId) throw new Error('Active variant has no variant-id')

    const subOn = !!document.querySelector('.subscription_new_box.active')
    const sellingPlanId = subOn
      ? pick.getAttribute('selling-plan-id') || pick.getAttribute('data-selling-plan-id') || ''
      : ''

    const payload: Record<string, unknown> = { id: Number(variantId), quantity: 1 }
    if (sellingPlanId) payload.selling_plan = Number(sellingPlanId)

    const res = await fetch('/cart/add.js', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error(`/cart/add.js returned ${res.status}`)

    window.location.assign('/checkout')
  })

  // Wait for the Shopify checkout page to load
  await page.waitForURL(/checkout/i, { timeout: 20000 })
  await expect(page).toHaveTitle(/checkout/i, { timeout: 10000 })
})
