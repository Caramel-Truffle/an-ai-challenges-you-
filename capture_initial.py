import asyncio
from playwright.async_api import async_playwright
import os

async def capture_screenshot():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        # Start server in background
        os.system("python3 -m http.server 3000 --bind 0.0.0.0 > server.log 2>&1 &")
        await asyncio.sleep(2)  # Wait for server to start

        try:
            await page.goto("http://localhost:3000")
            await page.screenshot(path="initial_state.png")
            print("Screenshot saved to initial_state.png")
        finally:
            os.system("kill $(lsof -t -i :3000) 2>/dev/null || true")
            await browser.close()

if __name__ == "__main__":
    asyncio.run(capture_screenshot())
