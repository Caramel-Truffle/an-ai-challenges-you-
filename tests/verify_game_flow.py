import asyncio
from playwright.async_api import async_playwright

async def run_test():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto("http://localhost:3000")

        # 1. Calibration
        print("Calibrating...")
        await page.fill("#user-input", "3141")
        await page.press("#user-input", "Enter")
        await asyncio.sleep(0.5)

        # 2. Touch Sphere
        print("Touching sphere...")
        await page.click("a[data-option='touch sphere']")
        await asyncio.sleep(0.5)

        # 3. Go to Dino
        print("Navigating to Dino...")
        await page.click("a[data-option='dino']")
        await asyncio.sleep(0.5)

        # 4. Sync in Vortex
        for i in range(4):
            try:
                await page.wait_for_selector("a[data-option='sync']", timeout=2000)
                await page.click("a[data-option='sync']")
                await asyncio.sleep(0.5)
            except:
                break

        # 6. Get Locket (Dino)
        print("Getting locket...")
        await page.click("a[data-option='enter tall grass']")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='right']")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='take locket']")
        await asyncio.sleep(0.5)

        # 7. Get Core (Dino)
        print("Getting Dino core...")
        await page.click("a[data-option='leave']")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='swamp']")
        await asyncio.sleep(0.5)
        await page.click("a:has-text('skeleton')")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='leave']")
        await asyncio.sleep(0.5)

        # 8. Go to Past
        print("Navigating to Past...")
        await page.click("a[data-option='return to sphere']")
        await asyncio.sleep(1.0)
        await page.click("a[data-option='past']")
        await asyncio.sleep(0.5)
        for i in range(4):
            try:
                await page.wait_for_selector("a[data-option='sync']", timeout=2000)
                await page.click("a[data-option='sync']")
                await asyncio.sleep(0.5)
            except:
                break

        # 9. Get Alchemist Secret (AURUM)
        print("Getting alchemist secret...")
        await page.click("a[data-option='tavern']")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='eavesdrop']")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='leave']") # Back to tavern
        await asyncio.sleep(0.5)
        await page.click("a[data-option='leave']") # Back to intro
        await asyncio.sleep(0.5)

        print("Visiting alchemist...")
        await page.click("a[data-option='alchemist']")
        await asyncio.sleep(0.5)
        await page.click("a:has-text('AURUM')")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='leave']")
        await asyncio.sleep(0.5)

        # 10. Monastery (161)
        print("Opening monastery...")
        await page.click("a[data-option='visit monastery']")
        await asyncio.sleep(0.5)
        await page.fill("#user-input", "161")
        await page.press("#user-input", "Enter")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='leave']")
        await asyncio.sleep(0.5)

        # 11. Go to Future
        print("Navigating to Future...")
        await page.click("a[data-option='return to sphere']")
        await asyncio.sleep(1.0)
        await page.click("a[data-option='future']")
        await asyncio.sleep(0.5)
        for i in range(4):
            try:
                await page.wait_for_selector("a[data-option='sync']", timeout=2000)
                await page.click("a[data-option='sync']")
                await asyncio.sleep(0.5)
            except:
                break

        # 12. AI Tower Hacking
        print("Hacking AI tower...")
        await page.click("a[data-option='approach tower']")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='13']")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='8']")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='36']")
        await asyncio.sleep(0.5)
        await page.click("a[data-option='leave']")
        await asyncio.sleep(0.5)

        # 13. Endgame
        print("Endgame...")
        await page.click("a[data-option='return to sphere']")
        await asyncio.sleep(1.0)

        inventory = await page.inner_text("#inventory-list")
        print("Inventory:", inventory)

        await page.fill("#user-input", "activate cores")
        await page.press("#user-input", "Enter")
        await asyncio.sleep(1.0)

        print("At Rift, reasoning with Thorne...")
        await page.click("a[data-option='reason with him']")
        await asyncio.sleep(1.0)

        story = await page.inner_text("#story-content")
        print("Final Ending Story:", story)

        await page.screenshot(path="tests/victory_screenshot.png")
        await browser.close()

if __name__ == "__main__":
    asyncio.run(run_test())
