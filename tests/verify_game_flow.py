import asyncio
from playwright.async_api import async_playwright
import os

async def verify_game_flow():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        os.makedirs("/home/jules/verification", exist_ok=True)

        try:
            # Go to the game
            await page.goto("http://localhost:3000")

            # Helper to click a link by text
            async def click_link(text):
                selector = f"#story a:has-text('{text}')"
                print(f"Waiting for: {selector}")
                await page.wait_for_selector(selector, state="attached", timeout=5000)
                await page.click(selector, force=True)
                await asyncio.sleep(0.5)

            # Step 1: Calibration
            print("Step 1: Calibration")
            await page.fill("#user-input", "3141")
            await page.press("#user-input", "Enter")
            await asyncio.sleep(0.5)

            # Step 2: Go to Dino
            print("Step 2: Dino")
            await click_link("prehistoric era")

            # Step 3: Get Locket
            print("Step 3: Locket")
            await click_link("tall grass")
            await click_link("forward")
            await click_link("right")
            await click_link("take locket")
            await click_link("leave")

            # Step 4: Get Sap and Dino Core
            print("Step 4: Sap and Core")
            await click_link("swamp")
            await click_link("collect sap")
            await click_link("leave")
            await click_link("climb skeleton")
            await click_link("leave")

            # Step 5: Get Motif/Journal entry in Dino
            print("Step 5: Ancient Ruins")
            await click_link("ancient ruins")
            await page.fill("#user-input", "memory")
            await page.press("#user-input", "Enter")
            await asyncio.sleep(0.5)
            await click_link("leave")

            # Step 6: Go to Medieval
            print("Step 6: Medieval")
            await click_link("return to sphere")
            await click_link("medieval era")

            # Step 7: Get Agent
            print("Step 7: Agent")
            await click_link("alchemist")
            await click_link("ask about agent")
            await click_link("give materials")
            await click_link("leave")

            # Step 8: Get Monastery Code
            print("Step 8: Monastery Code")
            await click_link("tavern")
            await click_link("eavesdrop")
            await click_link("leave")
            await click_link("alchemist")
            await click_link("say \"AURUM\"")
            await click_link("leave")

            # Step 9: Get Past Core
            print("Step 9: Past Core")
            await click_link("visit monastery")
            await page.fill("#user-input", "161")
            await page.press("#user-input", "Enter")
            await asyncio.sleep(0.5)
            await click_link("leave")

            # Step 10: Go to Future
            print("Step 10: Future")
            await click_link("return to sphere")
            await click_link("future era")

            # Step 11: Get Spike
            print("Step 11: Spike")
            await click_link("cyber-market")
            await click_link("buy spike")
            await click_link("leave")

            # Step 12: Hack AI Tower
            print("Step 12: AI Tower")
            await click_link("AI Tower")
            await click_link("hack terminal")
            await click_link("13")
            await click_link("8")
            await click_link("36")
            await page.fill("#user-input", "793")
            await page.press("#user-input", "Enter")
            await asyncio.sleep(0.5)
            await click_link("leave")

            # Step 13: End Game
            print("Step 13: End Game")
            await page.fill("#user-input", "use key")
            await page.press("#user-input", "Enter")
            await asyncio.sleep(1)

            # Final Screenshot
            await page.screenshot(path="/home/jules/verification/ending_sequence.png")
            print("Verification successful.")
        except Exception as e:
            print(f"Error during verification: {e}")
            await page.screenshot(path="/home/jules/verification/error.png")
            content = await page.content()
            with open("/home/jules/verification/error_state.html", "w") as f:
                f.write(content)
        finally:
            await browser.close()

if __name__ == "__main__":
    asyncio.run(verify_game_flow())
