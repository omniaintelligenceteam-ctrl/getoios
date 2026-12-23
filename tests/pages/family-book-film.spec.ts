import { createHash } from 'node:crypto'
import { expect, test } from '@playwright/test'

const approvedHash = '2bdc63bb211561557c0fcb3aeb31027eee90b1b0e4a69f05cb1958b0e5fd95c0'

test('the featured player serves the approved Monty expanded flip', async ({ page }) => {
  await page.goto('/family-book')
  const film = page.getByLabel('Family book film', { exact: true })
  const source = await film.evaluate((el: HTMLVideoElement) => el.currentSrc || el.src)
  const response = await page.request.get(source)
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toMatch(/^video\/mp4/)
  expect(createHash('sha256').update(await response.body()).digest('hex')).toBe(approvedHash)
})

for (const device of ['phone', 'desktop'] as const) {
  test.describe(device, () => {
    test.use({
      viewport: device === 'phone' ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      hasTouch: device === 'phone',
      isMobile: device === 'phone',
      contextOptions: { reducedMotion: 'reduce' },
    })

    test('the featured film plays inline, seeks and resumes muted', async ({ page }) => {
      await page.goto('/family-book')
      const film = page.getByLabel('Family book film', { exact: true })
      await expect(film).toHaveJSProperty('controls', true)
      await expect(film).toHaveJSProperty('playsInline', true)
      await expect(film).toHaveJSProperty('muted', true)
      await expect(film).toHaveJSProperty('paused', true)
      await film.evaluate((el: HTMLVideoElement) => el.play())
      await expect.poll(() => film.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0.2)
      const metadata = await film.evaluate((el: HTMLVideoElement) => ({
        width: el.videoWidth, height: el.videoHeight, duration: el.duration,
      }))
      expect(metadata.width).toBe(1080)
      expect(metadata.height).toBe(1080)
      expect(metadata.duration).toBeCloseTo(39.367, 1)

      await film.evaluate(async (el: HTMLVideoElement) => {
        el.pause()
        const seeked = new Promise<void>(resolve => el.addEventListener('seeked', () => resolve(), { once: true }))
        el.currentTime = 30
        await seeked
      })
      await expect(film).toHaveJSProperty('currentTime', 30)
      await film.evaluate((el: HTMLVideoElement) => el.play())
      await expect.poll(() => film.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(30.2)
      await expect(film).toHaveJSProperty('muted', true)
      await expect(film).toHaveJSProperty('error', null)
    })
  })
}
