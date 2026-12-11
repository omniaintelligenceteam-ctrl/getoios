import { test, expect, type Page } from '@playwright/test'

// Never send test leads. Unexpected submissions must fail closed.
test.beforeEach(async ({ page }) => {
  await page.route('**/api/handoff', (r) => r.abort())
})
async function fill(p: Page) {
  await p.fill('[name=fullName]', 'Test User')
  await p.fill('[name=industry]', 'Bakery')
  await p.fill('[name=email]', 'test@example.com')
}
test('approved hero, metadata, navigation and legal links', async ({
  page: p,
}) => {
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  expect((await p.goto('/'))?.status()).toBe(200)
  await expect(p.locator('html[data-ready]')).toHaveCount(1)
  await expect(p.locator('h1')).toHaveText(
    'Three hires. One Jarvis.',
  )
  await expect(p.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://getoios.com/',
  )
  await expect(p.locator('meta[name=robots]')).toHaveCount(0)
  await expect(p.locator('.roles button')).toHaveCount(3)
  expect(
    await p
      .locator('#landscape')
      .evaluate((e: HTMLImageElement) => e.naturalWidth),
  ).toBeGreaterThan(0)
  for (const url of ['/privacy', '/terms', '/sms'])
    await expect(p.locator('footer a[href="' + url + '"]')).toHaveCount(1)
  expect(
    await p.evaluate(
      () =>
        Array.from(document.links).filter(
          (a) => a.hash && !document.getElementById(a.hash.slice(1)),
        ).length,
    ),
  ).toBe(0)
  await p.locator('.roles button').last().click()
  await expect(p.locator('.jobtabs')).toBeVisible()
  await p.click('#money')
  await expect(p.locator('.jobpanel:visible')).toContainText('Invoice 2041')
  await p.locator('.logos button').last().click()
  await expect(p.locator('#integration')).toContainText('details of a job')
  await p.keyboard.press('Escape')
  await expect(p.locator('#questions')).toContainText('approval')
  await expect(p.locator('.steps li')).toHaveCount(4)
  expect(errors).toEqual([])
})
for (const [old, id] of Object.entries({
  day: 'today',
  pm: 'today',
  night: 'chief',
  work: 'assistant',
  install: 'setup',
})) {
  test('preserve #' + old, async ({ page: p }) => {
    await p.goto('/#' + old)
    await expect(p).toHaveURL(new RegExp('#' + id + '$'))
    await expect(p.locator('#' + id)).toBeInViewport()
  })
}
test('sample drafts stay local, editable, reversible and separate by business', async ({
  page: p,
}) => {
  let posts = 0
  p.on('request', (r) => {
    if (r.method() === 'POST') posts++
  })
  await p.goto('/#today')
  await expect(p.locator('#demo-note')).toContainText('Nothing')
  await expect(p.locator('#industries button')).toHaveCount(5)
  await p.fill('#draft textarea', 'Edited')
  await p.click('#approve')
  await expect(p.locator('#pending')).toHaveText('2 to review')
  await p.click('#industries button:last-child')
  await expect(p.locator('#draft textarea')).not.toHaveValue('Edited')
  await p.click('#industries button:first-child')
  await p.click('#reopen')
  await expect(p.locator('#draft textarea')).toHaveValue('Edited')
  await p.click('#save')
  await expect(p.locator('#queue')).toContainText('Saved for later')
  await p.click('#reset')
  await expect(p.locator('#pending')).toHaveText('3 to review')
  expect(posts).toBe(0)
})
for (const width of [320, 390, 820, 1440])
  test('fits ' + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: 850 })
    await p.goto('/')
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    if (width <= 820) await p.click('.menu')
    await p.click('nav a[href="#tools"]')
    await expect(p.locator('#tools')).toBeInViewport()
  })
test('reduced motion shows completed states and can be enabled', async ({
  page: p,
}) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.goto('/')
  await expect(p.locator('.steps li')).toHaveCount(4)
  const orb = p.locator('.glass')
  await expect(orb).toHaveAccessibleName('Play orb animation')
  await orb.click()
  await expect(orb).toHaveAccessibleName('Pause orb animation')
})
test('two selectable voices', async ({ page: p }) => {
  await p.goto('/#voice')
  await expect(p.locator('#voice .player')).toHaveCount(2)
  await expect(p.locator('#ava')).toHaveAttribute('src', /ava-heart.mp3/)
  await expect(p.locator('#jarvis')).toHaveAttribute(
    'src',
    /jarvis-liam.mp3/,
  )
})
for (const reply of ['call', 'email'])
  test(
    'validated ' + reply + ' request posts once and confirms',
    async ({ page: p }) => {
      const bodies: unknown[] = []
      await p.route('**/api/handoff', async (r) => {
        bodies.push(r.request().postDataJSON())
        expect(r.request().headers().accept).toContain('application/json')
        await r.fulfill({ json: { success: true } })
      })
      await p.goto('/?pillar=back-office#start')
      await p.click('#handoff button')
      expect(bodies).toHaveLength(0)
      await fill(p)
      await p.check('[value=' + reply + ']')
      if (reply === 'call') {
        await p.click('#handoff button')
        expect(bodies).toHaveLength(0)
        await p.fill('[name=phoneNumber]', '512 555 0100')
      } else await expect(p.locator('#phone')).toBeHidden()
      await p.fill('[name=email]', 'invalid')
      await p.click('#handoff button')
      expect(bodies).toHaveLength(0)
      await p.fill('[name=email]', 'test@example.com')
      await p.click('#handoff button')
      await expect(p.locator('#summary')).toContainText('test@example.com')
      expect(bodies).toHaveLength(0)
      await p.click('#send')
      await expect(p.locator('#sent')).toContainText('Omnia will ' + reply)
      expect(bodies).toEqual([
        {
          reply,
          fullName: 'Test User',
          industry: 'Bakery',
          email: 'test@example.com',
          phoneNumber: reply === 'call' ? '512 555 0100' : '',
          company: '',
          interest: 'Management team',
        },
      ])
    },
  )
test('failed delivery keeps the draft and permits retry', async ({
  page: p,
}) => {
  await p.route('**/api/handoff', (r) =>
    r.fulfill({ status: 500, json: { error: 'Failed' } }),
  )
  await p.goto('/#start')
  await fill(p)
  await p.check('[value=email]')
  await p.click('#handoff button')
  await p.click('#send')
  await expect(p.locator('#sent')).toContainText('try again')
  await expect(p.locator('#send')).toBeEnabled()
  await p.click('#edit')
  await expect(p.locator('[name=fullName]')).toHaveValue('Test User')
  await expect(p.locator('#handoff button')).toBeEnabled()
})
test.describe('No script', () => {
  test.use({ javaScriptEnabled: false })
  test('the form posts its four fields form-encoded to /api/handoff', async ({
    page,
  }) => {
    let contentType = ''
    let body = ''
    await page.route('**/api/handoff', async (route) => {
      contentType = route.request().headers()['content-type'] || ''
      body = route.request().postData() || ''
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!doctype html><title>answered</title>',
      })
    })
    await page.goto('/')
    await page.fill('input[name="fullName"]', 'Test User')
    await page.fill('input[name="industry"]', 'Bakery')
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="phoneNumber"]', '512 555 0100')
    // Enter in a field submits through the button. A click waits on animation
    // frames, and a page without script gives Playwright none.
    await page.locator('input[name="phoneNumber"]').press('Enter')
    await expect(page).toHaveTitle('answered')
    expect(contentType).toContain('application/x-www-form-urlencoded')
    const sent = new URLSearchParams(body)
    expect(Object.fromEntries(sent)).toEqual({
      fullName: 'Test User',
      industry: 'Bakery',
      email: 'test@example.com',
      reply: 'call',
      phoneNumber: '512 555 0100',
      interest: '',
      company: '',
    })
  })

  test('with no script, the email choice takes the cell field away and the form still posts', async ({
    page,
  }) => {
    let body = ''
    await page.route('**/api/handoff', async (route) => {
      body = route.request().postData() || ''
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!doctype html><title>answered</title>',
      })
    })
    await page.goto('/')
    await page.fill('input[name="fullName"]', 'Test User')
    await page.fill('input[name="industry"]', 'Bakery')
    await page.fill('input[name="email"]', 'test@example.com')
    // a click waits on animation frames (see above): the arrow key moves the choice
    await page.locator('input[name="reply"][value="call"]').focus()
    await page.keyboard.press('ArrowRight')
    await expect(
      page.locator('input[name="reply"][value="email"]'),
    ).toBeChecked()
    await expect(page.locator('input[name="phoneNumber"]')).toBeHidden()
    await page.locator('input[name="email"]').press('Enter')
    await expect(page).toHaveTitle('answered')
    const sent = Object.fromEntries(new URLSearchParams(body))
    expect(sent.reply).toBe('email')
    expect(sent.phoneNumber).toBe('')
  })
})
