import asyncio
from playwright.async_api import async_playwright
import os

async def test_full_game_flow():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.set_viewport_size({"width": 1280, "height": 800})

        os.system("python3 -m http.server 3000 --bind 0.0.0.0 > server.log 2>&1 &")
        await asyncio.sleep(2)

        try:
            await page.goto("http://localhost:3000")

            # --- START ---
            await page.fill("#user-input", "3141")
            await page.press("#user-input", "Enter")
            await asyncio.sleep(0.5)

            # --- DINO ERA ---
            await page.click("#story a:has-text('dino')")
            await asyncio.sleep(0.5)

            # Get locket
            await page.click("#story a:has-text('tall grass')")
            await page.click("#story a:has-text('right')")
            await page.click("#story a:has-text('right')")
            await page.click("#story a:has-text('take locket')")
            await page.click("#story a:has-text('leave')")

            # Get sap
            await page.click("#story a:has-text('murky swamp')")
            await page.click("#story a:has-text('collect sap')")
            await page.click("#story a:has-text('leave')")

            # Get core dino
            await page.click("#story a:has-text('swing to skeleton')")
            await page.click("#story a:has-text('leave')")

            await page.click("#story a:has-text('return to sphere')")
            await asyncio.sleep(0.5)

            # --- PAST ERA ---
            await page.click("#story a:has-text('past')")
            await asyncio.sleep(0.5)

            # Get password
            await page.click("#story a:has-text('tavern')")
            await page.click("#story a:has-text('eavesdrop')")
            await page.click("#story a:has-text('leave')")

            # Get agent
            await page.click("#story a:has-text('alchemist')")
            await page.click("#story a:has-text('ask about agent')")
            await page.click("#story a:has-text('give sap')")
            await page.click("#story a:has-text('leave')")

            # Get core past
            await page.click("#story a:has-text('monastery')")
            await page.fill("#user-input", "161")
            await page.press("#user-input", "Enter")
            await page.click("#story a:has-text('leave')")

            await page.click("#story a:has-text('return to sphere')")
            await asyncio.sleep(0.5)

            # --- FUTURE ERA ---
            await page.click("#story a:has-text('future')")
            await asyncio.sleep(0.5)

            # Get core future
            await page.click("#story a:has-text('monolithic tower')")
            await page.click("#story a:has-text('start hack')")

            await page.fill("#user-input", "11")
            await page.press("#user-input", "Enter")

            await page.fill("#user-input", "8")
            await page.press("#user-input", "Enter")

            await page.fill("#user-input", "36")
            await page.press("#user-input", "Enter")

            await page.click("#story a:has-text('leave')")

            await page.click("#story a:has-text('return to sphere')")
            await asyncio.sleep(0.5)

            # --- ENDGAME ---
            await page.fill("#user-input", "use key")
            await page.press("#user-input", "Enter")
            await asyncio.sleep(0.5)

            await page.click("#story a:has-text('move forward')")
            await page.click("#story a:has-text('move forward')")
            await page.click("#story a:has-text('confront thorne')")

            # Final choice
            await page.click("#story a:has-text('show the locket')")
            await asyncio.sleep(0.5)
            await page.click("#story a:has-text('continue')") # Handle the redirect node
            await asyncio.sleep(1)

            # Verify ending
            content = await page.text_content("#story")
            if "together, you use the cores" in content.lower():
                print("Redemption Ending Reached Successfully!")
            else:
                print(f"Failed to reach ending. Content: {content}")

            await page.screenshot(path="ending_verification.png")

        finally:
            os.system("kill $(lsof -t -i :3000) 2>/dev/null || true")
            await browser.close()

if __name__ == "__main__":
    asyncio.run(test_full_game_flow())
