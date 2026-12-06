import { expect, test } from '@playwright/test';

const WA_LINK = 'https://wa.me/918588809456';

test.describe('public release journeys', () => {
  test('homepage renders carousel, discovery, designs, assurance and consultation', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Kiamora/);

    const carousel = page.getByRole('region', { name: /featured kiamora designs/i });
    await expect(carousel).toBeVisible();
    // Inactive slides carry `inert` so only the active one is in the a11y tree;
    // the dots expose all slides as tabs.
    await expect(carousel.getByRole('tab')).toHaveCount(3);
    const slides = carousel.locator('.slide');
    await expect(slides).toHaveCount(3);

    // Carousel controls operate and stay accessible.
    await carousel.getByRole('button', { name: 'Next slide' }).click();
    await expect(slides.nth(1)).toHaveAttribute('aria-hidden', 'false');
    await carousel.getByRole('button', { name: 'Previous slide' }).click();
    await carousel.getByRole('tab', { name: 'Go to slide 3' }).click();
    await expect(slides.nth(2)).toHaveAttribute('aria-hidden', 'false');

    // Keyboard arrows work on the carousel region.
    await carousel.press('ArrowRight');
    await expect(slides.nth(0)).toHaveAttribute('aria-hidden', 'false');

    await expect(page.getByRole('link', { name: 'View all designs' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /the kiamora assurance/i })).toBeVisible();
    await expect(page.getByText('Delivered in 15–25 days').first()).toBeVisible();
  });

  test('homepage WhatsApp CTAs target the business number', async ({ page }) => {
    await page.goto('/');
    const consultation = page.getByRole('link', {
      name: /start a consultation on whatsapp/i,
    });
    await expect(consultation).toBeVisible();
    const href = await consultation.getAttribute('href');
    expect(href?.startsWith(`${WA_LINK}?text=`)).toBe(true);
  });

  test('catalogue lists designs and filters by category chips on desktop', async ({ page }) => {
    await page.goto('/designs');
    await expect(page).toHaveTitle(/Designs/);
    await expect(page.getByText('Price on consultation')).not.toHaveCount(0);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('link', { name: 'Rings', exact: true }).click();
    await expect(page).toHaveURL(/category=rings/);

    // Gold-colour filter no longer exists (the KIA-004 product name does contain it).
    await expect(page.locator('.filter-chip', { hasText: 'Rose Gold' })).toHaveCount(0);

    const cards = page.locator('km-design-card');
    await expect(cards.first()).toBeVisible();
  });

  test('category filter is a dropdown on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/designs');

    const select = page.locator('.category-select');
    await expect(select).toBeVisible();
    await expect(page.locator('.category-chips')).toBeHidden();

    await select.selectOption('rings');
    await expect(page).toHaveURL(/category=rings/);
    await expect(page.locator('km-design-card').first()).toBeVisible();
  });

  test('design deep link renders gallery, metal selector, specs and encoded enquiry', async ({
    page,
  }) => {
    await page.goto('/designs/two-row-solitaire-ring');
    await expect(page.getByRole('heading', { name: 'Two-row Solitaire Ring' })).toBeVisible();
    await expect(page.getByText('Reference KIA-001')).toBeVisible();

    // Selector labelled per the catalogue instructions.
    await expect(page.getByText('Preview metal colour')).toBeVisible();

    const yellow = page.getByRole('button', { name: /Yellow Gold, selected/i });
    await expect(yellow).toBeVisible();
    await expect(yellow).toHaveAttribute('aria-pressed', 'true');

    // Switching metal swaps the gallery previews.
    await page.getByRole('button', { name: 'White Gold' }).click();
    await expect(page.getByRole('button', { name: /White Gold, selected/i })).toBeVisible();
    await expect(page.getByText('White Gold', { exact: true }).first()).toBeVisible();

    // Worn view stays available regardless of the selected metal.
    await expect(page.locator('.thumb-badge').first()).toBeVisible();

    // Delivered-design specs render verbatim.
    await expect(page.getByText('2.09 ct total · 60 stones')).toBeVisible();
    await expect(page.getByText('D / VVS1')).toBeVisible();

    const cta = page.getByRole('link', { name: /customise this design on whatsapp/i });
    // Auto-retrying: the enquiry href must reflect the newly selected colour.
    await expect(cta).toHaveAttribute('href', /wa\.me\/918588809456\?text=/);
    await expect
      .poll(async () =>
        decodeURIComponent(((await cta.getAttribute('href')) ?? '').split('?text=')[1] ?? ''),
      )
      .toContain('White Gold');
    const message = decodeURIComponent(((await cta.getAttribute('href')) ?? '').split('?text=')[1]!);
    expect(message).toContain('KIA-001');
    expect(message).toContain('White Gold');

    // Related designs keep the discovery loop going.
    await expect(page.getByRole('heading', { name: 'Continue exploring' })).toBeVisible();
  });

  test('downloads section degrades to WhatsApp when PDFs are absent', async ({ page }) => {
    await page.goto('/designs');
    const request = page.getByRole('link', {
      name: /request the designs delivered catalogue on whatsapp/i,
    });
    await expect(request).toBeVisible();

    await page.goto('/guide');
    await expect(
      page.getByRole('link', { name: /request the kiamora guide on whatsapp/i }),
    ).toBeVisible();
  });

  test('static pages and faq render', async ({ page }) => {
    for (const route of ['bespoke', 'about', 'contact', 'privacy', 'terms']) {
      await page.goto(`/${route}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }

    await page.goto('/faq');
    const firstQuestion = page.locator('details summary').first();
    await firstQuestion.click();
    await expect(page.locator('details[open]').first()).toBeVisible();
  });

  test('unknown routes render the not-found page and admin stays disabled', async ({ page }) => {
    await page.goto('/no-such-page');
    await expect(page.getByRole('heading', { name: /could not find/i })).toBeVisible();

    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: /could not find/i })).toBeVisible();
    await expect(page.getByText('Administrator sign in')).toHaveCount(0);
  });
});
