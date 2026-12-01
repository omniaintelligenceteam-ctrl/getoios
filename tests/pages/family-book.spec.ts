import { expect, test } from '@playwright/test'

test('a phone visitor can see the family book offer and start it in Messenger', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const response = await page.goto('/family-book')
  expect(response?.status()).toBe(200)

  const main = page.getByRole('main')
  await expect(main.getByRole('heading', {
    level: 1,
    name: 'The perfect holiday gift, one the whole family will enjoy.',
  })).toBeVisible()
  await expect(main.getByText('Full family history research as far as it goes', { exact: true })).toBeVisible()
  await expect(main.getByText('$444', { exact: true })).toBeVisible()
  await expect(main.getByText("And if you don't love it, you don't pay.", { exact: true })).toBeVisible()
  const reel = main.locator('video')
  await expect(reel).toBeVisible()
  await expect(reel).toHaveAttribute('poster', /^\/family-book\/.+\.(webp|jpg)$/)
  await expect(reel).toHaveAttribute('playsinline', '')
  const watch = await page.request.get('/family-book/01-video.mp4', { headers: { Range: 'bytes=0-1023' } })
  expect(watch.ok()).toBe(true)
  expect(watch.headers()['content-type']).toMatch(/^video\/mp4/)

  const callsToAction = main.getByRole('link', { name: "Start your family's book", exact: true })
  await expect(callsToAction).toHaveCount(2)
  await expect(callsToAction.first()).toBeInViewport()
  await expect(callsToAction.first()).toHaveAttribute('href', /^https:\/\/m\.me\/[A-Za-z0-9.]+\/?$/)
  const href = await callsToAction.first().getAttribute('href')
  expect(href).toBeTruthy()
  await expect(callsToAction.last()).toHaveAttribute('href', href!)
  await expect(main.getByRole('link', { name: 'See a sample book' })).toHaveAttribute('href', '#sample')
  await expect(main.locator('#sample li')).toHaveCount(20)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('the Whitaker excerpt turns through twenty printed pages and back on a phone', async ({ page }) => {
  const folios = [1, 6, 7, 19, 20, 21, 24, 32, 33, 34, 35, 36, 37, 38, 40, 41, 62, 65, 79, 80]
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const loaded = new Set<string>()
  page.on('request', request => {
    const url = decodeURIComponent(request.url())
    if (url.includes('/family-book/whitaker/')) loaded.add(url)
  })
  await page.goto('/family-book')
  await page.getByRole('link', { name: 'See a sample book' }).click()
  const sample = page.locator('#sample')
  const track = sample.getByRole('list', { name: 'Sample book pages' })
  const next = sample.getByRole('button', { name: 'Next page' })
  const prev = sample.getByRole('button', { name: 'Previous page' })
  const count = sample.getByRole('status')
  expect([...loaded].some(url => url.includes('/80.webp'))).toBe(false)
  await expect(prev).toBeDisabled()
  const pages = track.getByRole('listitem')
  await expect(pages).toHaveCount(folios.length)
  for (const [index, folio] of folios.entries()) {
    if (index) await next.click()
    await expect(count).toHaveText(`Page ${index + 1} of 20`)
    const img = pages.nth(index).getByRole('img')
    expect(new URL(await img.getAttribute('src') || '', page.url()).searchParams.get('url')).toBe(
      `/family-book/whitaker/${folio}.webp`
    )
    await expect(img).toBeInViewport({ ratio: 0.95 })
    await expect.poll(() => img.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  await expect(next).toBeDisabled()
  await track.focus()
  for (let i = folios.length - 1; i > 0; i--) {
    await track.press('ArrowLeft')
    await expect(count).toHaveText(`Page ${i} of 20`)
    await expect(pages.nth(i - 1)).toBeInViewport({ ratio: 0.95 })
  }
  await expect(prev).toBeDisabled()
  await track.press('ArrowRight')
  await expect(count).toHaveText('Page 2 of 20')
  await prev.click()
  const zoom = sample.getByRole('button', { name: 'Enlarge page' })
  await zoom.click()
  const dialog = sample.getByRole('dialog')
  await expect(dialog).toBeVisible()
  expect(await dialog.getByRole('img').evaluate(img => img.clientWidth)).toBeGreaterThan(900)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(zoom).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('company copy including closed answers, labels and metadata uses the house voice', async ({ page }) => {
  await page.goto('/family-book')
  const campaign = page.locator('[data-family-book]')
  const faq = campaign.locator('details')
  await expect(faq).toHaveCount(5)
  await expect(campaign.locator('details[open]')).toHaveCount(0)
  const copy = await campaign.evaluate(root => [
    ...Array.from(root.querySelectorAll('*'), el => Array.from(el.childNodes)
      .filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join(' ')), document.title,
    ...Array.from(root.querySelectorAll('[aria-label], [alt], [title]'), el =>
      ['aria-label', 'alt', 'title'].map(key => el.getAttribute(key)).join(' ')),
    ...Array.from(document.head.querySelectorAll('meta[name="description"],meta[property^="og:"],meta[name^="twitter:"]'), el => el.getAttribute('content')),
  ].join(' '))
  expect(copy).not.toMatch(/\b(?:i|me|my|mine|myself)\b/i)
  await expect(campaign.getByText('We made this book about Wes’s family.', { exact: false })).toBeVisible()
  for (const link of await campaign.getByRole('link', { name: "Start your family's book" }).all())
    await expect(link).toHaveAttribute('href', 'https://m.me/116693988919928')
})

test.describe('touch reader', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 655 }, reducedMotion: 'reduce' })

  test('a horizontal swipe turns one page and keeps the page and controls inside a narrow phone', async ({ page }) => {
    await page.goto('/family-book#sample')
    const track = page.getByRole('list', { name: 'Sample book pages' })
    await track.scrollIntoViewIfNeeded()
    const bounds = await track.boundingBox()
    expect(bounds).toBeTruthy()
    const { x, y, width, height } = bounds!
    const touch = await page.context().newCDPSession(page)
    const point = (portion: number) => [{ x: x + width * portion, y: y + height / 2 }]
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(0.82) })
    for (const portion of [0.72, 0.60, 0.47, 0.32, 0.18])
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(portion) })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(page.getByRole('status')).toHaveText('Page 2 of 20')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    expect(height).toBeLessThan(655)
    await expect(page.getByRole('button', { name: 'Enlarge page' })).toBeInViewport()
  })
})
