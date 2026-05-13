import asyncio
from playwright.async_api import async_playwright

async def run_test():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        # Navigate to the game
        print("Navigating to the game...")
        await page.goto("http://localhost:3000")

        # 1. Calibration Puzzle
        print("Solving calibration puzzle...")
        await page.fill("#user-input", "3141")
        await page.press("#user-input", "Enter")
        await asyncio.sleep(0.5)

        # 2. Enter Prehistoric Era
        print("Entering Prehistoric era...")
        await page.click("#story a:has-text('the dawn of life')", force=True)
        await asyncio.sleep(0.5)

        # 3. Handle Vortex (if redirected)
        if "Temporal Vortex" in await page.inner_text("#story"):
            print("Syncing in vortex...")
            for _ in range(4):
                await page.click("#story a:has-text('sync')", force=True)
                await asyncio.sleep(0.5)

        # 4. Get Locket from Tall Grass
        print("Entering tall grass...")
        await page.click("#story a:has-text('tall grass')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('move forward')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('go right')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('leave the grass')", force=True)
        await asyncio.sleep(0.5)

        # 5. Get Dino Core
        print("Getting Dino Core...")
        await page.click("#story a:has-text('murky swamp')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('cross bridge')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('take core')", force=True)
        await asyncio.sleep(0.5)

        # 6. Get Sap
        print("Getting Sap...")
        await page.click("#story a:has-text('murky swamp')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('collect sap')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('leave')", force=True)
        await asyncio.sleep(0.5)

        # 7. Travel to Past
        print("Traveling to the Past...")
        await page.click("#story a:has-text('return to sphere')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('the age of faith')", force=True)
        await asyncio.sleep(0.5)

        # Vortex sync
        if "Temporal Vortex" in await page.inner_text("#story"):
            print("Syncing in vortex...")
            for _ in range(4):
                await page.click("#story a:has-text('sync')", force=True)
                await asyncio.sleep(0.5)

        # 8. Get Alchemist items
        print("Solving Alchemist puzzle...")
        await page.click("#story a:has-text('busy tavern')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('eavesdrop')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('leave')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('alchemist shop')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('AURUM')", force=True)
        await asyncio.sleep(0.5)

        # 9. Get Past Core (Monastery)
        print("Getting Past Core...")
        await page.click("#story a:has-text('busy tavern')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('talk to innkeeper')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('approach the hill')", force=True)
        await asyncio.sleep(0.5)
        await page.fill("#user-input", "161")
        await page.press("#user-input", "Enter")
        await asyncio.sleep(0.5)

        # Click on "leave" which is in monastery_success or monastery
        # Wait, the state monastery_success doesn't have "leave" option in my script, it has "return"
        content = await page.inner_text("#story")
        print(f"Current content after code: {content}")

        await page.click("#story a:has-text('return')", force=True)
        await asyncio.sleep(0.5)

        # 10. Travel to Future
        print("Traveling to the Future...")
        await page.click("#story a:has-text('return to sphere')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('the neon zenith')", force=True)
        await asyncio.sleep(0.5)

        # Vortex sync
        if "Temporal Vortex" in await page.inner_text("#story"):
            print("Syncing in vortex...")
            for _ in range(4):
                await page.click("#story a:has-text('sync')", force=True)
                await asyncio.sleep(0.5)

        # 11. Get Future Core
        print("Getting Future Core...")
        await page.click("#story a:has-text('Cyber Market')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('buy spike')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('AI Tower')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('hack system')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('13')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('8')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('36')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('793')", force=True)
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('leave')", force=True)
        await asyncio.sleep(0.5)

        # 12. Final Confrontation
        print("Final Confrontation...")
        await page.click("#story a:has-text('return to sphere')", force=True)
        await asyncio.sleep(0.5)

        # Activate Cores command
        await page.fill("#user-input", "activate cores")
        await page.press("#user-input", "Enter")
        await asyncio.sleep(0.5)

        await page.click("#story a:has-text('confront the master')", force=True)
        await asyncio.sleep(0.5)

        # Reasoning (Redemption Ending)
        await page.click("#story a:has-text('reason with him')", force=True)
        await asyncio.sleep(0.5)

        # Verify Ending
        content = await page.inner_text("#story")
        if "Guardian of the Sphere" in content:
            print("SUCCESS: Redemption ending achieved!")
        else:
            print(f"FAILED: Unexpected ending or state: {content}")
            await page.screenshot(path="debug_fail.png")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run_test())
