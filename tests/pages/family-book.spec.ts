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

const folios = [1, 6, 7, 19, 20, 21, 24, 32, 33, 34, 35, 36, 37, 38, 40, 41, 62, 65, 79, 80]
const imagePath = (folio: number) => `/family-book/whitaker/${folio}.webp`

test('the wall lays out all approved folios and lifts hover and keyboard focus without clipping or moving its neighbors', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/family-book#sample')
  const wall = page.getByRole('list', { name: 'Sample book pages' })
  const items = wall.getByRole('listitem')
  const links = wall.getByRole('link')
  await expect(links).toHaveCount(20)
  expect(await links.evaluateAll(nodes => nodes.map(n => n.getAttribute('href')))).toEqual(folios.map(imagePath))
  const thumbs = wall.locator('img[loading="lazy"]')
  await expect(thumbs).toHaveCount(20)
  expect(await thumbs.evaluateAll(nodes => nodes.map(n => n.getAttribute('src')))).toEqual(
    folios.map(folio => `/family-book/whitaker/thumbs/${folio}.webp`)
  )
  const geometry = () => items.evaluateAll(nodes => nodes.map(n => [n.offsetLeft, n.offsetTop, n.offsetWidth, n.offsetHeight]))
  const before = await geometry()
  expect(before[1][1]).toBe(before[0][1])
  expect(before[4][1]).toBeGreaterThan(before[0][1])
  for (const index of [0, 2, 3, 19]) {
    const link = links.nth(index)
    await link.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const width = before[index][2]
    await link.hover()
    await expect.poll(() => link.evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThan(width * 1.10)
    expect(await link.evaluate(el => {
      const r = el.getBoundingClientRect()
      return [r.left + 2, r.right - 2].every(x =>
        [r.top + 2, r.bottom - 2].every(y => el.contains(document.elementFromPoint(x, y))))
    })).toBe(true)
    expect(await geometry()).toEqual(before)
  }
  await page.mouse.move(0, 0)
  await links.nth(5).focus()
  await page.keyboard.press('Tab')
  await expect(links.nth(6)).toBeFocused()
  await expect.poll(() => links.nth(6).evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThan(before[6][2] * 1.10)
  await page.setViewportSize({ width: 650, height: 800 })
  await page.mouse.move(0, 0)
  const widthBeforeHover = await page.evaluate(() => document.documentElement.scrollWidth)
  await links.nth(3).hover()
  await expect.poll(() => links.nth(3).evaluate(el => el.getBoundingClientRect().width / el.offsetWidth)).toBeGreaterThan(1.10)
  const edge = (await links.nth(3).boundingBox())!
  expect(edge.x + edge.width).toBeLessThanOrEqual(650)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(widthBeforeHover)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await links.nth(3).evaluate(el => getComputedStyle(el).transform)).toBe('none')
})

test('desktop lightbox fits the selected folio, contains focus and reads the full excerpt in order', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/family-book#sample')
  const links = page.getByRole('list', { name: 'Sample book pages' }).getByRole('link')
  const origin = links.nth(5)
  await origin.click()
  const dialog = page.getByRole('dialog')
  const image = dialog.getByRole('img')
  const close = dialog.getByRole('button', { name: 'Close', exact: true })
  const previous = dialog.getByRole('button', { name: 'Previous page' })
  const next = dialog.getByRole('button', { name: 'Next page' })
  const verify = async (i: number) => {
    await expect(image).toHaveAttribute('src', imagePath(folios[i]))
    await expect(dialog.getByRole('status')).toContainText(`Page ${i + 1} of 20`)
    await expect.poll(() => image.evaluate(n => (n as HTMLImageElement).naturalWidth)).toBe(1600)
  }
  await verify(5)
  const box = (await dialog.boundingBox())!
  expect(box.width / 1440).toBeGreaterThan(0.69)
  expect(box.width / 1440).toBeLessThan(0.85)
  expect(box.height / 900).toBeGreaterThan(0.69)
  expect(box.height / 900).toBeLessThan(0.85)
  const sheet = (await image.boundingBox())!
  expect(Math.abs(sheet.width - sheet.height)).toBeLessThan(2)
  await expect(image).toBeInViewport({ ratio: 0.99 })
  for (const key of ['Shift+Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab']) {
    await page.keyboard.press(key)
    expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(origin).toBeFocused()
  await links.first().focus()
  await page.keyboard.press('Enter')
  await expect(previous).toBeDisabled()
  for (let i = 0; i < folios.length; i++) {
    if (i) await next.click()
    await verify(i)
  }
  await expect(next).toBeDisabled()
  for (let i = folios.length - 2; i >= 0; i--) {
    await page.keyboard.press('ArrowLeft')
    await verify(i)
  }
  await expect(previous).toBeDisabled()
  await close.click()
  await expect(links.first()).toBeFocused()
})

test.describe('phone wall', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })

  test('tap opens the selected printed page, swipe turns it, zoom reads it and close returns to its thumbnail', async ({ page }) => {
    await page.goto('/family-book#sample')
    const links = page.getByRole('list', { name: 'Sample book pages' }).getByRole('link')
    const origin = links.nth(14)
    const first = (await links.first().boundingBox())!
    expect(first.width).toBeLessThan(195)
    expect((await links.nth(2).boundingBox())!.y).toBeGreaterThan(first.y)
    await origin.tap()
    const dialog = page.getByRole('dialog')
    const image = dialog.getByRole('img')
    await expect(image).toHaveAttribute('src', imagePath(40))
    const box = (await dialog.boundingBox())!
    expect(box.width / 390).toBeGreaterThan(0.94)
    expect(box.height / 844).toBeGreaterThan(0.9)
    const { x, y, width, height } = (await image.boundingBox())!
    expect(width).toBeGreaterThan(366)
    expect(Math.abs(width - height)).toBeLessThan(2)
    const touch = await page.context().newCDPSession(page)
    await touch.send('Input.synthesizeScrollGesture', {
      x: x + width * 0.82, y: y + height / 2, xDistance: -width * 0.65, yDistance: 0,
      gestureSourceType: 'touch', preventFling: true, speed: 580,
    })
    await expect(image).toHaveAttribute('src', imagePath(41))
    await dialog.getByRole('button', { name: 'Zoom in' }).tap()
    await expect(dialog.getByRole('button', { name: 'Fit page' })).toBeVisible()
    await expect.poll(() => image.evaluate(el => el.clientWidth)).toBeGreaterThan(900)
    await dialog.getByRole('button', { name: 'Close', exact: true }).tap()
    await expect(origin).toBeFocused()
    await origin.press('Enter')
    await expect(image).toHaveAttribute('src', imagePath(40))
    await page.keyboard.press('Escape')
    await expect(origin).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  })
})
