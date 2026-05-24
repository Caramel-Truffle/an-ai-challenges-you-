import asyncio
from playwright.async_api import async_playwright
import os

async def verify_ui():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        # Go to the game
        await page.goto("http://localhost:3000")

        # Wait for the title
        await page.wait_for_selector("#title")

        # Verify 3-column layout panels exist
        await page.wait_for_selector("#sidebar-left")
        await page.wait_for_selector("#main-story")
        await page.wait_for_selector("#stats-panel")

        # Take a screenshot
        os.makedirs("/home/jules/verification", exist_ok=True)
        await page.screenshot(path="/home/jules/verification/ui_layout.png")

        # Navigate a bit to check Chronicle
        await page.fill("#user-input", "look around")
        await page.press("#user-input", "Enter")

        await page.wait_for_selector(".chronicle-entry")
        await page.screenshot(path="/home/jules/verification/ui_navigation.png")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(verify_ui())
