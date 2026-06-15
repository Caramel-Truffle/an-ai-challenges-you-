import asyncio
from playwright.async_api import async_playwright
import os

async def verify_redemption_path():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context()
        page = await context.new_page()

        try:
            await page.goto("http://localhost:8000")
            print("Started game.")

            # 1. Calibration
            await page.click("#story a:has-text('touch sphere')")
            await page.fill("#user-input", "3141")
            await page.press("#user-input", "Enter")
            print("Calibrated sphere.")

            # 2. Dino
            await page.click("#story a:has-text('dino')")
            await page.click("#story a:has-text('enter tall grass')", force=True)
            await page.click("#story a:has-text('right')", force=True)
            await page.click("#story a:has-text('right')", force=True)
            await page.click("#story a:has-text('take locket')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            await page.click("#story a:has-text('swamp')", force=True)
            await page.click("#story a:has-text('collect prehistoric sap')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            await page.click("#story a:has-text('ancient ruins')", force=True)
            await page.click("#story a:has-text('an echo')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            print("Finished Dino tasks.")

            # Return to sphere
            await page.click("#story a:has-text('return to sphere')", force=True)

            # 3. Past
            await page.click("#story a:has-text('past')", force=True)
            print("Entered Medieval era.")

            # Dust
            await page.click("#story a:has-text('alchemist')", force=True)
            await page.click("#story a:has-text('ask for a challenge')", force=True)
            await page.click("#story a:has-text('a map')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            print("Acquired Temporal Dust.")

            # Tavern: eavesdrop for Aurum
            await page.click("#story a:has-text('tavern')", force=True)
            await page.click("#story a:has-text('eavesdrop on knights')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            print("Learned password: AURUM.")

            # Monastery: Crystal
            await page.click("#story a:has-text('visit monastery')", force=True)
            await page.click("#story a:has-text('examine lock')", force=True)
            await page.fill("#user-input", "161")
            await page.press("#user-input", "Enter")
            await page.click("#story a:has-text('ask about artifacts')", force=True)
            await page.click("#story a:has-text('a needle')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            print("Acquired Pulsating Crystal.")

            # Alchemist: Catalyst & Synthesis
            await page.click("#story a:has-text('alchemist')", force=True)
            await page.click("#story a:has-text('secret password')", force=True)
            await page.fill("#user-input", "aurum")
            await page.press("#user-input", "Enter")
            await page.click("#story a:has-text('take catalyst')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            await page.click("#story a:has-text('ask about synthesis')", force=True)
            await page.click("#story a:has-text('synthesize agent')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            print("Synthesized Stabilizing Agent.")

            # Core Past
            await page.click("#story a:has-text('visit monastery')", force=True)
            await page.click("#story a:has-text('visit library')", force=True)
            await page.click("#story a:has-text('a book')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            print("Acquired Temporal Core (Past).")

            # Return to sphere
            await page.click("#story a:has-text('return to sphere')", force=True)

            # 4. Future
            await page.click("#story a:has-text('future')", force=True)
            print("Entered Cyberpunk era.")

            # Future tasks
            await page.click("#story a:has-text('market')", force=True)
            await page.click("#story a:has-text('talk to data broker')", force=True)
            await page.click("#story a:has-text('take data spike')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            await page.click("#story a:has-text('leave')", force=True)

            await page.click("#story a:has-text('approach tower')", force=True)
            await page.click("#story a:has-text('use data spike')", force=True)
            await page.fill("#user-input", "13")
            await page.press("#user-input", "Enter")
            await page.fill("#user-input", "8")
            await page.press("#user-input", "Enter")
            await page.fill("#user-input", "36")
            await page.press("#user-input", "Enter")
            await page.fill("#user-input", "793")
            await page.press("#user-input", "Enter")
            await page.click("#story a:has-text('take core')", force=True)
            await page.click("#story a:has-text('leave')", force=True)
            print("Finished Future tasks.")

            # 5. Final
            await page.fill("#user-input", "use key")
            await page.press("#user-input", "Enter")
            print("Entered the Rift.")

            await page.click("#story a:has-text('move forward')", force=True)
            await page.click("#story a:has-text('move forward')", force=True)
            await page.click("#story a:has-text('reach the sphere')", force=True)
            await page.click("#story a:has-text('redeem thorne')", force=True)
            print("Reached Redemption Ending.")

            await asyncio.sleep(1)
            os.makedirs('/home/jules/verification', exist_ok=True)
            await page.screenshot(path="/home/jules/verification/redemption_final.png")
            final_text = await page.inner_text("#story")
            if "master of time" in final_text.lower() or "design" in final_text.lower():
                print("SUCCESS: Master of Time ending verified!")
            else:
                print(f"FAILURE: Unexpected ending text: {final_text[:200]}")

        except Exception as e:
            print(f"ERROR: {e}")
            await page.screenshot(path="/home/jules/verification/error.png")
        finally:
            await browser.close()

if __name__ == "__main__":
    asyncio.run(verify_redemption_path())
