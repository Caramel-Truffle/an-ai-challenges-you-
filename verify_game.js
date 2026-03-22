const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:8000');

  // Initial state
  await page.screenshot({ path: 'step1_start.png' });
  console.log('Step 1: Start screen captured');

  // Inspect pedestal
  await page.click('text=inspect pedestal');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'step2_initialization.png' });
  console.log('Step 2: Initialization screen captured');

  // Calibrate chronos
  await page.fill('#user-input', 'calibrate chronos');
  await page.press('#user-input', 'Enter');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'step3_sphere.png' });
  console.log('Step 3: Sphere screen captured');

  // Go to Dino era (vortex should trigger)
  await page.click('text=dino');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'step4_vortex.png' });
  console.log('Step 4: Vortex screen captured');

  // Sync in vortex
  await page.click('text=sync');
  await page.waitForTimeout(500);
  await page.click('text=sync');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'step5_dino_intro.png' });
  console.log('Step 5: Dino intro screen captured');

  await browser.close();
})();
