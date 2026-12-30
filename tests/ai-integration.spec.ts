import { test, expect, type Page } from '@playwright/test';

/**
 * Opens the page and waits for the film to be ready: until then the loading screen covers the
 * page, and the page returns to the top on hydration, undoing any earlier scroll.
 */
async function openPage(page: Page, path = '/ai-integration') {
  await page.goto(path);
  await page.locator('.film[data-ready]').waitFor();
}

test.describe('AI Integration Landing Page', () => {
  test('page loads with the hero over the film', async ({ page }) => {
    await openPage(page);
    await expect(page).toHaveTitle(/AI Integration, Development & Coding-Agent Training/);
    await expect(page.locator('canvas.film-canvas')).toBeAttached();
    await expect(page.getByText('While your competitors buy Zapier workflows,')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('you get an AI workforce.');
  });

  test('scenario tab switching works', async ({ page }) => {
    await openPage(page);
    await page.locator('#difference').scrollIntoViewIfNeeded();

    await page.getByRole('button', { name: 'Customer support' }).click();
    await expect(page.locator('text=Ticket chaos')).toBeVisible();

    await page.getByRole('button', { name: 'Data entry' }).click();
    await expect(page.locator('text=Manual sync hell')).toBeVisible();
  });

  test('slider drag interaction works', async ({ page }) => {
    await openPage(page);
    const slider = page.locator('[role="slider"]');
    await expect(slider).toHaveCount(1);
    await slider.scrollIntoViewIfNeeded();
    // Let the scroll settle and the card's reveal finish before measuring.
    await page.waitForTimeout(500);

    const box = await slider.boundingBox();
    if (!box) throw new Error('Slider not found');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 20, box.y + box.height / 2);
    await page.mouse.up();

    expect(Number(await slider.getAttribute('aria-valuenow'))).toBeLessThan(40);
  });

  test('FAQ accordion expand/collapse works', async ({ page }) => {
    await openPage(page);
    const question = page.getByRole('button', { name: /How do I know if my workflow/ });
    const answer = page.getByText(/Good candidates are repetitive/);
    await question.scrollIntoViewIfNeeded();

    await expect(answer).not.toBeVisible();
    await question.click();
    await expect(answer).toBeVisible();
    await question.click();
    await expect(answer).not.toBeVisible();
  });

  test('the call button opens WhatsApp asking for the free call', async ({ page, context }) => {
    const target = /wa\.me|whatsapp\.com/;
    // The popup starts blank: catch its first request to the target instead of reading its URL, and
    // stop it there so the test never leaves localhost.
    await context.route(target, (route) => route.abort());
    await openPage(page);
    const requestPromise = context.waitForEvent('request', (request) => target.test(request.url()));
    await page.getByRole('button', { name: 'Book a free 30-min call' }).first().click();

    expect(decodeURIComponent((await requestPromise).url())).toContain('book a free 30-min call');
  });

  test('navigation links jump to their sections', async ({ page }) => {
    await openPage(page);
    await page.getByRole('link', { name: 'Process' }).click();
    await expect(page.locator('#how-it-works')).toBeInViewport();
  });

  test('vertical variation - unknown slug returns 404', async ({ page }) => {
    const response = await page.goto('/ai-integration/for-unknown-vertical');
    expect(response?.status()).toBe(404);
  });

  test('pricing displays dual currency (USD + ILS)', async ({ page }) => {
    await openPage(page);
    await page.locator('#packages').scrollIntoViewIfNeeded();
    await expect(page.getByText('$1,000', { exact: true })).toBeVisible();
    await expect(page.getByText('₪3,500 + VAT')).toBeVisible();
  });

  test('phones get the section links and the call button', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await openPage(page);
    const nav = page.getByRole('navigation', { name: 'Primary' });
    for (const name of ['Pricing', 'Work', 'Process', 'FAQ', 'Contact']) {
      await expect(nav.getByRole('link', { name, exact: true })).toBeInViewport();
    }
    await expect(page.getByRole('button', { name: 'Book free call' })).toBeInViewport();
  });

  test('picking a mess tunes the demo and marks the matching package', async ({ page }) => {
    await openPage(page);
    const chip = page.getByRole('button', { name: 'My team copy-pastes all day' });
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');

    await page.locator('#difference').scrollIntoViewIfNeeded();
    await expect(page.locator('text=Manual sync hell')).toBeVisible();

    const packages = page.locator('#packages');
    await packages.scrollIntoViewIfNeeded();
    await expect(packages.getByText('Your fix')).toHaveCount(1);
    await expect(packages.locator('[data-matched]')).toContainText('Business System');

    // Tapping it again clears the pick.
    await chip.scrollIntoViewIfNeeded();
    await chip.click();
    await expect(packages.getByText('Your fix')).toHaveCount(0);
  });

  test('the Hebrew page reads right to left, prices in shekels and links back to English', async ({ page }) => {
    await openPage(page, '/he/ai-integration');
    await expect(page.locator('[lang="he"][dir="rtl"]').first()).toBeAttached();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('אתם מקבלים');
    await page.locator('#packages').scrollIntoViewIfNeeded();
    await expect(page.getByText('₪3,500', { exact: true })).toBeVisible();
    await expect(page.getByText('$1,000', { exact: true })).toHaveCount(0);
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/ai-integration$/);
  });

  test('the home page links Hebrew visitors to the Hebrew services page', async ({ page }) => {
    await openPage(page, '/');
    await page.getByRole('link', { name: 'שירותים בעברית' }).click();
    await expect(page).toHaveURL(/\/he\/ai-integration$/);
    await page.locator('.film[data-ready]').waitFor();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('אתם מקבלים');
  });

  test('the Hebrew call button writes in Hebrew, with the pick', async ({ page, context }) => {
    const target = /wa\.me|whatsapp\.com/;
    await context.route(target, (route) => route.abort());
    await openPage(page, '/he/ai-integration');
    await page.getByRole('button', { name: 'לידים הולכים לאיבוד' }).click();

    const requestPromise = context.waitForEvent('request', (request) => target.test(request.url()));
    await page.getByRole('button', { name: 'לשיחה חינם של 30 דקות' }).click();
    const url = decodeURIComponent((await requestPromise).url());
    expect(url).toContain('אשמח לקבוע שיחת היכרות');
    expect(url).toContain('לידים נופלים בין הכיסאות');
  });

  test('the closing call carries the pick into the message', async ({ page, context }) => {
    const target = /wa\.me|whatsapp\.com/;
    await context.route(target, (route) => route.abort());
    await openPage(page);
    await page.getByRole('button', { name: 'Leads slip through' }).click();

    const requestPromise = context.waitForEvent('request', (request) => target.test(request.url()));
    const close = page.getByRole('button', { name: 'Make it buzz →' });
    await close.scrollIntoViewIfNeeded();
    await close.click();
    expect(decodeURIComponent((await requestPromise).url())).toContain('leads slip through the cracks');
  });
});
