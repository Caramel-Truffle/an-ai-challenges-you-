const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:8000');
});

test('Calibration and basic navigation', async ({ page }) => {
  await page.click('a[data-option="inspect pedestal"]');
  await page.click('a[data-option="3141"]');
  await expect(page.locator('#story')).toContainText('calibration is successful');

  await page.click('a[data-option="touch sphere"]');
  await expect(page.locator('#story')).toContainText('vortex of light');
});

test('Dino Era Stealth Failure', async ({ page }) => {
  await page.click('a[data-option="touch sphere"]');
  await page.click('a[data-option="dino"]');
  await page.click('a[data-option="enter tall grass"]');

  // Move 4 times to fail (limit is 3)
  for (let i = 0; i < 4; i++) {
    await page.click('a[data-option="forward"]');
  }

  await expect(page.locator('#story')).toContainText('hungry Utahraptor');
});

test('Vortex and Sync Logic', async ({ page }) => {
  await page.click('a[data-option="touch sphere"]');
  await page.click('a[data-option="dino"]');
  await page.click('a[data-option="travel to past"]');

  await expect(page.locator('#story')).toContainText('swirling tunnel');

  // 4 syncs to reach 100%
  for (let i = 0; i < 4; i++) {
    await page.fill('#user-input', 'sync');
    await page.press('#user-input', 'Enter');
  }

  await expect(page.locator('#story')).toContainText('medieval marketplace');
});
