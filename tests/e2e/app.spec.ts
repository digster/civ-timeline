/**
 * Browser tests. These cover what unit tests structurally cannot: that the
 * canvas actually paints, that playback advances real time, and that pointer
 * scrubbing moves the year.
 *
 * Canvas content is verified by SAMPLING PIXELS rather than by screenshot
 * comparison — the map is animated and anti-aliased, so image diffs would be
 * flaky, while "is there coloured territory where there should be" is stable.
 */
import { test, expect, type Page } from '@playwright/test';

/** Read the clock via the scrubber's ARIA value, which updates synchronously. */
async function currentYear(page: Page): Promise<number> {
  const v = await page.locator('#scrubber').getAttribute('aria-valuenow');
  return Number(v);
}

/**
 * Count non-transparent pixels on a layer — proof that it actually painted.
 * Samples every `stride`th pixel, which is plenty for areas; pass 1 to be sure
 * of catching a thin line.
 */
async function paintedPixels(page: Page, layer: string, stride = 40): Promise<number> {
  return page.evaluate(([cls, step]) => {
    const canvas = document.querySelector<HTMLCanvasElement>(`.stage-layer--${cls}`);
    if (!canvas) return -1;
    const ctx = canvas.getContext('2d');
    if (!ctx) return -1;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let n = 0;
    for (let i = 3; i < data.length; i += 4 * step) if (data[i] > 8) n++;
    return n;
  }, [layer, stride] as const);
}

/** Move the timeline to a multiple of ten years, using the scrubber's own keys. */
async function seekTo(page: Page, year: number): Promise<void> {
  await page.locator('#scrubber').focus();
  await page.keyboard.press('Home');
  let left = year - (-3500);
  for (const [step, key] of [[500, 'PageUp'], [100, 'Shift+ArrowRight'], [10, 'ArrowRight']] as const) {
    for (; left >= step; left -= step) await page.keyboard.press(key);
  }
  expect(await currentYear(page)).toBe(year);
}

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  (page as unknown as { __errors: string[] }).__errors = errors;

  await page.goto('/');
  await expect(page.locator('#loading')).toHaveClass(/loading--hidden/, { timeout: 20_000 });
});

test.afterEach(async ({ page }) => {
  const errors = (page as unknown as { __errors: string[] }).__errors ?? [];
  expect(errors, `console errors:\n${errors.join('\n')}`).toEqual([]);
});

test('loads and paints the basemap and territories', async ({ page }) => {
  await expect(page).toHaveTitle(/Atlas of Civilizations/);
  expect(await paintedPixels(page, 'basemap')).toBeGreaterThan(100);
  // Sumer and Aboriginal Australia exist at 3500 BCE, so territory must paint.
  expect(await paintedPixels(page, 'territory')).toBeGreaterThan(0);
});

test('starts at the beginning of the timeline', async ({ page }) => {
  expect(await currentYear(page)).toBe(-3500);
  await expect(page.locator('#year-value')).toHaveText('3500 BCE');
  await expect(page.locator('#era-label')).toHaveText('Bronze Age');
});

test('play advances the year and pause stops it', async ({ page }) => {
  const before = await currentYear(page);
  await page.locator('#play').click();
  await expect(page.locator('#play')).toHaveAttribute('aria-label', 'Pause');

  await expect.poll(() => currentYear(page), { timeout: 8_000 })
    .toBeGreaterThan(before + 10);

  await page.locator('#play').click();
  await expect(page.locator('#play')).toHaveAttribute('aria-label', 'Play');
  const paused = await currentYear(page);
  await page.waitForTimeout(600);
  expect(await currentYear(page)).toBe(paused);
});

test('clicking the timeline seeks to that year', async ({ page }) => {
  const track = page.locator('#timeline');
  const box = (await track.boundingBox())!;
  // 75% along the track is the 1500 CE segment boundary by construction.
  await page.mouse.click(box.x + box.width * 0.75, box.y + box.height / 2);
  expect(await currentYear(page)).toBeGreaterThan(1400);
  expect(await currentYear(page)).toBeLessThan(1600);
});

test('dragging the scrubber changes the year', async ({ page }) => {
  const track = page.locator('#timeline');
  const box = (await track.boundingBox())!;
  const scrubber = page.locator('#scrubber');
  const start = (await scrubber.boundingBox())!;

  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2, { steps: 12 });
  await page.mouse.up();

  const year = await currentYear(page);
  // Halfway along the track is the 500 CE boundary.
  expect(year).toBeGreaterThan(300);
  expect(year).toBeLessThan(700);
});

test('keyboard controls the scrubber', async ({ page }) => {
  await page.locator('#scrubber').focus();
  await page.keyboard.press('End');
  expect(await currentYear(page)).toBe(2025);
  await page.keyboard.press('Home');
  expect(await currentYear(page)).toBe(-3500);
  await page.keyboard.press('ArrowRight');
  expect(await currentYear(page)).toBe(-3490);
  await page.keyboard.press('Shift+ArrowRight');
  expect(await currentYear(page)).toBe(-3390);
});

test('renders many civilizations and events at a dense year', async ({ page }) => {
  const track = page.locator('#timeline');
  const box = (await track.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.675, box.y + box.height / 2); // ~1200 CE

  const year = await currentYear(page);
  expect(year).toBeGreaterThan(1100);

  // The high middle ages should show a crowded map.
  await expect.poll(() => page.locator('.legend__item:visible').count()).toBeGreaterThan(10);
  await expect.poll(() => page.locator('.civ-badge:visible').count()).toBeGreaterThan(10);
  expect(await paintedPixels(page, 'territory')).toBeGreaterThan(50);
});

test('selecting a civilization opens the inspector', async ({ page }) => {
  const track = page.locator('#timeline');
  const box = (await track.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.675, box.y + box.height / 2);

  // Rendering is coalesced into an animation frame, so the legend still holds
  // the previous year's rows for a beat after the seek. Wait for it to settle
  // before picking a row, or we resolve a locator that is about to be hidden.
  await expect.poll(() => page.locator('.legend__item:visible').count())
    .toBeGreaterThan(10);

  await page.locator('.legend__item:visible').first().click();
  const inspector = page.locator('#inspector');
  await expect(inspector).toBeVisible();
  await expect(inspector.locator('.inspector__name')).not.toBeEmpty();
  await expect(inspector.locator('.inspector__summary')).not.toBeEmpty();
});

test('credits panel opens and reports provenance', async ({ page }) => {
  await page.locator('#credits-toggle').click();
  const credits = page.locator('#credits-panel');
  await expect(credits).toBeVisible();
  await expect(credits).toContainText('Natural Earth');
  await expect(credits).toContainText('stylised approximations');
});

test('pressing play at the end restarts from the beginning', async ({ page }) => {
  await page.locator('#scrubber').focus();
  await page.keyboard.press('End');
  await page.locator('#play').click();
  // The clock is already running by the time we read it, so allow a head start.
  expect(await currentYear(page)).toBeLessThan(-3300);
  await page.locator('#play').click();
});

/**
 * REGRESSION: at each of these years the chip announced an ending while the
 * events layer stayed blank, because the subject had already left the map.
 */
for (const [year, label] of [
  [-1160, 'Hittite Empire'], [-130, 'Carthage'], [500, 'last western Roman emperor'], [1830, 'Marathas'],
] as const) {
  test(`draws the fall announced in ${Math.abs(year)} ${year < 0 ? 'BCE' : 'CE'}`, async ({ page }) => {
    await seekTo(page, year);
    await expect(page.locator('#event-banner')).toContainText(label);
    await expect.poll(() => paintedPixels(page, 'events', 1)).toBeGreaterThan(20);
  });
}

test('living civilizations are still on the map today', async ({ page }) => {
  await page.locator('#scrubber').focus();
  await page.keyboard.press('End');
  await expect(page.locator('#era-label')).toHaveText('Modern');
  await expect.poll(() => paintedPixels(page, 'territory')).toBeGreaterThan(500);
  await expect(page.locator('.civ-badge:visible').first()).toHaveCSS('opacity', '1');
});

/**
 * REGRESSION: at a device pixel ratio of 2 (every Retina Mac, most phones) no
 * territory responded to the pointer at all, because the click position and the
 * path it was tested against were in different units.
 */
for (const deviceScaleFactor of [1, 2]) {
  test.describe(`at device pixel ratio ${deviceScaleFactor}`, () => {
    test.use({ deviceScaleFactor });

    test('hovering a territory opens its details', async ({ page }) => {
      await seekTo(page, 1200);
      // Queensland: inside Aboriginal Australia, well clear of its badge.
      const badge = (await page.locator('.civ-badge:visible', { hasText: 'Aboriginal Australia' }).boundingBox())!;
      await page.mouse.move(badge.x + badge.width / 2 + 45, badge.y - 12);
      await expect(page.locator('.inspector__name')).toHaveText('Aboriginal Australia');
    });
  });
}

/** REGRESSION: old coastlines stayed on screen beside the globe after zooming. */
test('zooming in and back out leaves no ghost of the map behind', async ({ page }) => {
  const before = await paintedPixels(page, 'basemap');
  await page.mouse.move(720, 400);
  for (let i = 0; i < 5; i++) await page.mouse.wheel(0, -300);
  await expect.poll(() => paintedPixels(page, 'basemap')).toBeGreaterThan(before * 1.1);
  for (let i = 0; i < 7; i++) await page.mouse.wheel(0, 300);
  await expect.poll(() => paintedPixels(page, 'basemap')).toBe(before);
});

/** Dimming is how focus shows on the map, so read it off the badges. */
const brightestBadge = (page: Page) => page.locator('.civ-badge:visible')
  .evaluateAll((els) => Math.max(...els.map((el) => Number((el as HTMLElement).style.opacity))));

/** REGRESSION: a pinned civilization kept the whole map dimmed after it ended. */
test('a selection steps aside while its civilization is not on the map', async ({ page }) => {
  await seekTo(page, -3000);
  await page.locator('.legend__item:visible', { hasText: 'Sumer' }).click();
  await expect(page.locator('.inspector__name')).toHaveText('Sumer');
  await page.mouse.move(720, 4);

  await seekTo(page, 1200);
  await expect(page.locator('#inspector')).toBeHidden();
  await expect.poll(() => brightestBadge(page)).toBe(1);

  // Coming back to its lifetime picks the selection up again.
  await seekTo(page, -3000);
  await expect(page.locator('.inspector__name')).toHaveText('Sumer');
});

/** REGRESSION: with no leave handler, the last hovered territory stayed lit. */
test('leaving the map ends the hover', async ({ page }) => {
  await seekTo(page, 1200);
  await page.mouse.move(1290, 500);
  await expect(page.locator('#inspector')).toBeVisible();
  await page.mouse.move(1290, 870);
  await expect(page.locator('#inspector')).toBeHidden();
});

/** The panel opens over the map, so it must not steal the hover that opened it. */
test('hovering a territory underneath the details panel does not flicker', async ({ page }) => {
  await seekTo(page, 1900);
  const inspector = page.locator('#inspector');
  await page.mouse.move(1180, 120); // eastern Siberia, behind the panel
  await expect(inspector).toBeVisible();
  const states = await page.evaluate(async () => {
    const seen = new Set<boolean>();
    for (let i = 0; i < 20; i++) {
      seen.add(document.getElementById('inspector')!.hidden);
      await new Promise(requestAnimationFrame);
    }
    return [...seen];
  });
  expect(states).toEqual([false]);

  // Once pinned by a click it is there to be used, links and all.
  await page.mouse.down();
  await page.mouse.up();
  await expect(inspector.locator('.inspector__name')).toHaveText('Russia');
  await inspector.locator('a').first().hover({ timeout: 2000 });
  await expect(inspector).toBeVisible();
});

test.describe('keyboard', () => {
  const isPlaying = (page: Page) => page.locator('#play').getAttribute('aria-label').then((l) => l === 'Pause');

  test('space presses the focused button instead of toggling playback', async ({ page }) => {
    await seekTo(page, 1200);
    await page.locator('#credits-toggle').focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#credits-panel')).toBeVisible();
    expect(await isPlaying(page)).toBe(false);

    await page.locator('.legend__item:visible').first().focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#inspector')).toBeVisible();
    expect(await isPlaying(page)).toBe(false);
  });

  test('space plays and pauses from the timeline and the page', async ({ page }) => {
    await page.locator('#scrubber').focus();
    await page.keyboard.press('Space');
    expect(await isPlaying(page)).toBe(true);
    await page.keyboard.press('Space');
    expect(await isPlaying(page)).toBe(false);

    await page.locator('#play').focus();
    await page.keyboard.press('Space');
    expect(await isPlaying(page)).toBe(true);
  });

  test('leaves browser shortcuts alone', async ({ page }) => {
    await seekTo(page, 1200);
    for (const modifier of ['Alt', 'Control', 'Meta']) {
      await page.keyboard.press(`${modifier}+ArrowLeft`);
      expect(await currentYear(page), modifier).toBe(1200);
    }
  });

  test('escape closes the credits before clearing the selection', async ({ page }) => {
    await seekTo(page, 1200);
    await page.locator('.legend__item:visible').first().click();
    await page.mouse.move(720, 4);
    await page.locator('#credits-toggle').click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#credits-panel')).toBeHidden();
    await expect(page.locator('#credits-toggle')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#inspector')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#inspector')).toBeHidden();
  });
});

test('an event mark names its event and jumps to it', async ({ page }) => {
  const markFor = async (year: number) => {
    const box = (await page.locator(`.timeline__event[data-year="${year}"]`).first().boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };
  const tooltip = page.locator('.timeline__tooltip');

  await page.mouse.move(...await markFor(-2600));
  await expect(tooltip).toContainText('Mohenjo-daro');
  await page.mouse.down();
  await page.mouse.up();
  expect(await currentYear(page)).toBe(-2600);
  await expect(page.locator('#event-banner')).toContainText('Mohenjo-daro');

  // Two events share 1492; both are named.
  await page.mouse.move(...await markFor(1492));
  await expect(tooltip).toContainText('Granada');
  await expect(tooltip).toContainText('Columbus');

  await page.mouse.move(720, 300);
  await expect(tooltip).toBeHidden();
});

test('the wheel zooms towards the pointer', async ({ page }) => {
  await seekTo(page, 1200);
  const badge = page.locator('.civ-badge', { hasText: 'Japan' });
  const before = (await badge.boundingBox())!;
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  for (let i = 0; i < 3; i++) await page.mouse.wheel(0, -300);
  await page.waitForTimeout(300);
  const after = (await badge.boundingBox())!;
  expect(Math.abs(after.x + after.width / 2 - (before.x + before.width / 2))).toBeLessThan(12);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('pinching zooms the map, not the page', async ({ page }) => {
    await seekTo(page, 1200);
    const badge = page.locator('.civ-badge', { hasText: 'Abbasid' });
    const width = async () => {
      const a = (await badge.boundingBox())!;
      const b = (await page.locator('.civ-badge', { hasText: 'Al-Andalus' }).boundingBox())!;
      return Math.abs(a.x + a.width / 2 - (b.x + b.width / 2));
    };
    const before = await width();

    const touch = await page.context().newCDPSession(page);
    const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', spread?: number) =>
      touch.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: spread === undefined ? [] : [
          { x: 195 - spread, y: 380, id: 0 }, { x: 195 + spread, y: 380, id: 1 },
        ],
      });
    await send('touchStart', 30);
    for (let spread = 35; spread <= 90; spread += 5) await send('touchMove', spread);
    await send('touchEnd');

    await expect.poll(width).toBeGreaterThan(before * 2);
    expect(await page.evaluate(() => window.visualViewport!.scale)).toBe(1);
  });

  test('the list of civilizations is a button away', async ({ page }) => {
    await seekTo(page, 1200);
    const toggle = page.locator('#legend-toggle');
    await expect(page.locator('#legend')).toBeHidden();
    await toggle.tap();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.locator('.legend__item:visible', { hasText: 'Song Dynasty' }).tap();
    // Choosing closes the list, because it covers the map it points at.
    await expect(page.locator('#legend')).toBeHidden();
    await expect(page.locator('.inspector__name')).toHaveText('Song Dynasty');
  });

  test('a finger on a crowd zooms in instead of guessing', async ({ page }) => {
    await seekTo(page, 1500);
    const crowd = await badgeAt(page, 'Papal States');
    const before = await apart(page, 'Russia', 'Spain');
    await fingerTap(page, crowd);
    await expect.poll(() => apart(page, 'Russia', 'Spain')).toBeGreaterThan(before * 2);
    await expect(page.locator('#inspector')).toBeHidden();
  });

  test('a finger on a lone badge selects it', async ({ page }) => {
    await seekTo(page, 1500);
    await fingerTap(page, await badgeAt(page, 'Rapa Nui'));
    await expect(page.locator('.inspector__name')).toHaveText('Rapa Nui');
  });

  test('the open list leaves the play button free', async ({ page }) => {
    await seekTo(page, 1500);
    await page.locator('#legend-toggle').tap();
    const list = (await page.locator('#legend').boundingBox())!;
    const play = (await page.locator('#play').boundingBox())!;
    expect(list.y + list.height).toBeLessThanOrEqual(play.y);
  });

  test('nothing on the timeline is cut off or overlapping', async ({ page }) => {
    const ticks = await page.locator('.timeline__tick').evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect()).map(({ left, right }) => ({ left, right })));
    expect(ticks.length).toBeGreaterThan(3);
    expect(ticks[0].left).toBeGreaterThanOrEqual(0);
    expect(ticks.at(-1)!.right).toBeLessThanOrEqual(390);
    for (let i = 1; i < ticks.length; i++) expect(ticks[i].left).toBeGreaterThan(ticks[i - 1].right);
  });
});

/** Wait for badges to finish gliding aside for one another. */
async function settled(page: Page): Promise<void> {
  await page.evaluate(async () => {
    // The app draws on the next frame, and only then do the glides begin.
    for (let i = 0; i < 2; i++) await new Promise((next) => { requestAnimationFrame(next); });
    await Promise.allSettled(document.getAnimations()
      .filter((a) => a instanceof CSSTransition).map((a) => a.finished));
  });
}

/** Where a badge is on screen, by the exact name of its civilization. */
async function badgeAt(page: Page, name: string): Promise<{ x: number; y: number }> {
  await settled(page);
  const badge = page.locator('.civ-badge', { has: page.getByText(name, { exact: true }) });
  const box = (await badge.locator('img').boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * Tap like a finger, which rests on the glass for several frames. Playwright's
 * own tap lifts at once, before the app has drawn any reaction to the touch.
 */
async function fingerTap(page: Page, { x, y }: { x: number; y: number }): Promise<void> {
  const touch = await page.context().newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await page.waitForTimeout(90);
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

/** How far apart two badges are: grows with the zoom. */
async function apart(page: Page, a: string, b: string): Promise<number> {
  const [p, q] = [await badgeAt(page, a), await badgeAt(page, b)];
  return Math.hypot(p.x - q.x, p.y - q.y);
}

test('a region heading zooms to the region, and back out again', async ({ page }) => {
  await seekTo(page, 1500);
  const before = await apart(page, 'Russia', 'Spain');
  const europe = page.locator('.legend__zoom', { hasText: 'Europe' });
  await europe.click();
  await expect.poll(() => apart(page, 'Russia', 'Spain')).toBeGreaterThan(before * 3);

  await page.waitForTimeout(300);
  // Close up there is room for every picture, and none is under the list.
  const listed = await page.locator('.legend__region[aria-label="Europe"] .legend__item')
    .allTextContents();
  expect(listed.length).toBeGreaterThan(12);
  const list = (await page.locator('#legend').boundingBox())!;
  for (const name of listed) {
    const badge = page.locator('.civ-badge', { has: page.getByText(name, { exact: true }) });
    await expect(badge).not.toHaveClass(/civ-badge--dot/);
    expect((await badgeAt(page, name)).x, name).toBeGreaterThan(list.x + list.width);
  }

  await europe.click();
  await expect.poll(() => apart(page, 'Russia', 'Spain')).toBeLessThan(before * 1.05);
});

test('zooms by button, by key and by double click', async ({ page }) => {
  await seekTo(page, 1200);
  const spread = () => apart(page, 'Japan', 'Song Dynasty');
  const world = await spread();
  const [zoomIn, zoomOut] = [page.locator('#zoom-in'), page.locator('#zoom-out')];
  await expect(zoomOut).toHaveAttribute('aria-disabled', 'true');

  // Two quick presses add up, though the second comes in mid-flight.
  await zoomIn.click();
  await zoomIn.click();
  await expect.poll(spread).toBeGreaterThan(world * 3.5);
  await page.keyboard.press('0');
  await expect.poll(spread).toBeLessThan(world * 1.05);
  await expect(zoomOut).toHaveAttribute('aria-disabled', 'true');

  await page.keyboard.press('+');
  await expect.poll(spread).toBeGreaterThan(world * 1.7);
  await page.keyboard.press('-');
  await expect.poll(spread).toBeLessThan(world * 1.05);

  await page.mouse.dblclick(720, 640);
  await expect.poll(spread).toBeGreaterThan(world * 1.7);
});

test('badges beyond the edge of the map stay off the controls', async ({ page }) => {
  await seekTo(page, 1500);
  await page.locator('.legend__zoom', { hasText: 'Europe' }).click();
  await page.waitForTimeout(700);
  const onControls = await page.locator('.controls').evaluate((controls) => {
    const { left, right, top, bottom } = controls.getBoundingClientRect();
    let hits = 0;
    for (let x = left + 5; x < right; x += 10) {
      for (let y = top + 5; y < bottom; y += 10) {
        // The controls come later in the document, so look underneath them too.
        if (document.elementsFromPoint(x, y).some((el) => el.closest('.civ-badge'))) hits++;
      }
    }
    return hits;
  });
  expect(onControls).toBe(0);
});

/** REGRESSION: rebuilding the list each time someone came or went dropped the focus. */
test('the list keeps its place while the cast changes', async ({ page }) => {
  await seekTo(page, 1200);
  const row = page.locator('.legend__item', { hasText: 'Japan' });
  await row.focus();
  await page.evaluate(() => {
    // From the window, so that the focus stays on the row.
    for (let i = 0; i < 12; i++) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    }
  });
  await expect(page.locator('#year-value')).toHaveText('1320 CE');
  await expect(row).toBeFocused();
});

test('the list says when there is more below', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 620 });
  await seekTo(page, 2020);
  const list = page.locator('#legend');
  await expect(list).toHaveClass(/legend--more/);
  // The filter stays put at the top, with the heading of the region in view under it.
  await list.evaluate((el) => { el.scrollTop = 220; });
  const filter = (await page.locator('.legend__filter').boundingBox())!;
  expect(Math.abs(filter.y - (await list.boundingBox())!.y)).toBeLessThan(2);
  const top = filter.y + filter.height;
  const heading = page.locator('.legend__region[aria-label="Europe"] .legend__heading');
  expect(Math.abs((await heading.boundingBox())!.y - top)).toBeLessThan(2);
  await list.evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await expect(list).not.toHaveClass(/legend--more/);
});

/**
 * REGRESSION: on a busy machine several changes arrive in one delivery, oldest
 * first. Reading the first left the list looking complete when it was not.
 */
test('the list goes by the latest news of what is in view', async ({ page }) => {
  await page.addInitScript(() => {
    const Native = window.IntersectionObserver;
    window.IntersectionObserver = class extends Native {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        const held: IntersectionObserverEntry[] = [];
        let timer: ReturnType<typeof setTimeout> | undefined;
        super((entries, observer) => {
          held.push(...entries);
          clearTimeout(timer);
          timer = setTimeout(() => callback(held.splice(0), observer), 400);
        }, options);
      }
    };
  });
  await page.setViewportSize({ width: 1280, height: 620 });
  await page.reload();
  await expect(page.locator('#loading')).toHaveClass(/loading--hidden/);
  await seekTo(page, 2020);
  await expect(page.locator('#legend')).toHaveClass(/legend--more/);
});

test.describe('the filter for major civilizations', () => {
  const names = (page: Page, selector: string) =>
    page.locator(selector).evaluateAll((els) => els.map((el) => el.textContent ?? ''));

  /** Names of the major civilizations, straight from the data. */
  const majors = (page: Page) => page.evaluate(async () => {
    const data = await (await fetch('data/civilizations.json')).json();
    return data.civilizations.filter((c: { major?: boolean }) => c.major)
      .map((c: { name: string }) => c.name) as string[];
  });

  for (const year of [1200, 1500, 2020]) {
    test(`hides the others in ${year}, and brings them back`, async ({ page }) => {
      await seekTo(page, year);
      const major = await majors(page);
      const badges = () => names(page, '.civ-badge:visible');
      const rows = () => names(page, '.legend__item:visible');
      const [allBadges, allRows] = [await badges(), await rows()];
      expect(allBadges.some((n) => !major.includes(n))).toBe(true);

      await page.locator('#major-only').check();
      await expect.poll(async () => (await badges()).filter((n) => !major.includes(n))).toEqual([]);
      expect(await rows()).toEqual(allRows.filter((n) => major.includes(n)));
      expect(await badges()).toEqual(allBadges.filter((n) => major.includes(n)));

      await page.locator('#major-only').uncheck();
      await expect.poll(badges).toEqual(allBadges);
      expect(await rows()).toEqual(allRows);
    });
  }

  test('takes the land and the events of the others off too', async ({ page }) => {
    // The War of the Pacific, between Chile and Peru, is under way.
    await seekTo(page, 1880);
    const [land, marks] = [await paintedPixels(page, 'territory', 1),
      await page.locator('.timeline__event').count()];
    await expect(page.locator('.event-chip', { hasText: 'Chile takes' })).toBeVisible();

    await page.locator('#major-only').check();
    await expect(page.locator('.event-chip', { hasText: 'Chile takes' })).toHaveCount(0);
    expect(await paintedPixels(page, 'territory', 1)).toBeLessThan(land);
    const left = await page.locator('.timeline__event').count();
    expect(left).toBeLessThan(marks);
    expect(left).toBeGreaterThan(marks * 0.8);
  });

  test('a hidden selection steps aside and comes back', async ({ page }) => {
    await seekTo(page, 1500);
    await page.locator('.legend__item', { hasText: 'Kingdom of Scotland' }).click();
    await page.mouse.move(720, 700);
    const inspector = page.locator('.inspector__name');
    await expect(inspector).toHaveText('Kingdom of Scotland');
    await page.locator('#major-only').check();
    await expect(page.locator('#inspector')).toBeHidden();
    await page.locator('#major-only').uncheck();
    await expect(inspector).toHaveText('Kingdom of Scotland');
  });

  test('works from the keyboard without getting in its way', async ({ page }) => {
    await seekTo(page, 1500);
    const filter = page.locator('#major-only');
    await filter.focus();
    await page.keyboard.press('Space');
    await expect(filter).toBeChecked();
    await expect(page.locator('#play')).toHaveAttribute('aria-label', 'Play');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#year-value')).toHaveText('1510 CE');
  });

  test('stays on through playback', async ({ page }) => {
    const major = await majors(page);
    await seekTo(page, 1400);
    await page.locator('#major-only').check();
    await page.locator('#speed').selectOption('8');
    await page.locator('#play').click();
    for (let i = 0; i < 6; i++) {
      await page.waitForTimeout(250);
      expect((await names(page, '.civ-badge:visible')).filter((n) => !major.includes(n))).toEqual([]);
    }
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

    test('is in the list, and shows on its button once closed', async ({ page }) => {
      await seekTo(page, 1500);
      const [toggle, count] = [page.locator('#legend-toggle'), page.locator('#legend-count')];
      const all = Number(await count.textContent());
      await expect(toggle.getByText('major', { exact: true })).toBeHidden();
      await toggle.tap();
      await page.locator('.legend__filter').tap();
      await expect.poll(async () => Number(await count.textContent())).toBeLessThan(all);
      await toggle.tap();
      await expect(page.locator('#legend')).toBeHidden();
      await expect(toggle.getByText('major', { exact: true })).toBeVisible();
    });
  });
});

/** Crowded emblems shrink to dots instead of burying one another. */
for (const width of [390, 1440]) {
  test(`emblems do not pile up at ${width}px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await seekTo(page, 1200);
    await settled(page);
    const emblems = await page.locator('.civ-badge:visible:not(.civ-badge--dot) .civ-badge__img')
      .evaluateAll((els) => els.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 };
      }));
    expect(emblems.length).toBeGreaterThan(6);
    for (const [i, a] of emblems.entries()) {
      for (const b of emblems.slice(i + 1)) {
        // A little overlap is fine; one emblem hiding another is not.
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.75 * (a.r + b.r));
      }
    }
  });
}

/**
 * REGRESSION: a badge with no room shrinks to a dot, and could then end up behind
 * the neighbour that crowded it. Australia hid Aboriginal Australia this way.
 */
for (const year of [1200, 1700, 2020]) {
  test(`every civilization can be seen and clicked in ${year}`, async ({ page }) => {
    await seekTo(page, year);
    await page.waitForTimeout(200);
    const buried = await page.locator('.civ-badge:visible').evaluateAll((els) => els
      .filter((el) => {
        const r = el.querySelector('img')!.getBoundingClientRect();
        const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        // Panels and the legend may cover the map; other badges may not.
        const cover = top?.closest('.civ-badge');
        return cover !== null && cover !== undefined && cover !== el;
      })
      .map((el) => el.textContent));
    expect(buried).toEqual([]);
  });
}

test('Aboriginal Australia keeps its place beside the Australian state', async ({ page }) => {
  await seekTo(page, 2020);
  for (const name of ['Aboriginal Australia', 'Australia']) {
    const badge = page.locator('.civ-badge', { has: page.getByText(name, { exact: true }) });
    await expect(badge).toBeVisible();
    await expect(badge).not.toHaveClass(/civ-badge--dot/);
  }
});

test('play is within the first few tab stops', async ({ page }) => {
  const stops: string[] = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    stops.push(await page.evaluate(() => document.activeElement?.id ?? ''));
  }
  expect(stops).toContain('play');
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('event marks hold still while the year moves on', async ({ page }) => {
    /** Where the event marks are, ignoring how opaque they are. */
    const outline = () => page.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>('.stage-layer--events')!;
      const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
      let hash = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 8) hash = (hash * 31 + i) | 0;
      return hash;
    });
    // Two moments while a voyage between fixed places is in full swing, with no
    // other event about to add marks of its own.
    await page.route('**/civilizations.json', async (route) => {
      const dataset = await (await route.fetch()).json();
      dataset.events = dataset.events.filter((e: { id: string }) => e.id === 'polynesian-voyages');
      await route.fulfill({ json: dataset });
    });
    await page.reload();
    await expect(page.locator('#loading')).toHaveClass(/loading--hidden/);
    await seekTo(page, 1180);
    await expect(page.locator('.event-chip')).toHaveCount(1);
    await expect(page.locator('#event-banner')).toContainText('Polynesian');
    const still = await outline();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#year-value')).toHaveText('1190 CE');
    await page.waitForTimeout(100);
    expect(await outline()).toBe(still);
  });
});

/** Each is a round trip; one after the other doubles the wait on a slow line. */
test('fetches the dataset and the basemap side by side', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#loading')).toHaveClass(/loading--hidden/);
  const [dataset, basemap] = await page.evaluate(() => ['civilizations.json', 'land-50m.json'].map((name) => {
    const entry = performance.getEntriesByType('resource').find((r) => r.name.endsWith(name))!;
    return { start: entry.startTime, end: (entry as PerformanceResourceTiming).responseEnd };
  }));
  expect(basemap.start).toBeLessThan(dataset.end);
});
