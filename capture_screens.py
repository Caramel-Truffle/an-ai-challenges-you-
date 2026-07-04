import asyncio
from playwright.async_api import async_playwright
import os

async def capture_screenshots():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        # Assume server is already running on port 8000
        await page.goto("http://localhost:8000/index.html")
        await asyncio.sleep(1)

        output_dir = "verification_screenshots"
        os.makedirs(output_dir, exist_ok=True)

        # 1. Start Screen
        await page.screenshot(path=os.path.join(output_dir, "1_start_screen.png"))

        # 2. After Calibration (Hub)
        await page.fill("#user-input", "3141")
        await page.click("#submit-button")
        await asyncio.sleep(0.5)
        await page.screenshot(path=os.path.join(output_dir, "2_hub_screen.png"))

        # 3. Dino Era (Theme & Layout check)
        await page.click("#story a:has-text('prehistoric era')")
        await asyncio.sleep(0.5)
        # Sync Vortex first
        await page.fill("#user-input", "sync")
        await page.click("#submit-button")
        await asyncio.sleep(0.1)
        await page.fill("#user-input", "sync")
        await page.click("#submit-button")
        await asyncio.sleep(0.1)
        await page.click("#story a:has-text('continue')")
        await asyncio.sleep(0.5)
        await page.screenshot(path=os.path.join(output_dir, "3_dino_era.png"))

        await browser.close()

if __name__ == "__main__":
    asyncio.run(capture_screenshots())
