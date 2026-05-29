import asyncio
from playwright.async_api import async_playwright
import os

async def capture_layout():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        # Set viewport size to capture the full container
        await page.set_viewport_size({"width": 1280, "height": 800})

        os.system("python3 -m http.server 3000 --bind 0.0.0.0 > server.log 2>&1 &")
        await asyncio.sleep(2)

        try:
            await page.goto("http://localhost:3000")
            # Wait for content to load
            await page.wait_for_selector("#title")
            await page.screenshot(path="new_layout.png")
            print("Screenshot saved to new_layout.png")
        finally:
            os.system("kill $(lsof -t -i :3000) 2>/dev/null || true")
            await browser.close()

if __name__ == "__main__":
    asyncio.run(capture_layout())
