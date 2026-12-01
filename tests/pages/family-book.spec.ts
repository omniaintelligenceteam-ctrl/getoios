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
  await expect(main.locator('#sample img')).toHaveCount(7)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})
