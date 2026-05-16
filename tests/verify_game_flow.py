import asyncio
from playwright.async_api import async_playwright
import os
import signal
import subprocess
import time

async def verify_game():
    # Start server
    server_process = subprocess.Popen(
        ["python3", "-m", "http.server", "3000", "--bind", "0.0.0.0"],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL
    )
    time.sleep(2)  # Wait for server to start

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            page = await browser.new_page()
            await page.goto("http://localhost:3000")

            async def click_option(text):
                print(f"Clicking: {text}")
                await page.click(f"#story a:has-text('{text}')", force=True)
                await asyncio.sleep(0.5)

            async def enter_text(text):
                print(f"Entering: {text}")
                await page.fill("#user-input", text)
                await page.click("#submit-button")
                await asyncio.sleep(0.5)

            async def handle_vortex():
                content = await page.inner_text("#story")
                if "vortex" in content.lower():
                    print("Vortex detected.")
                    await click_option("Sync Frequency")
                    for _ in range(4):
                        await click_option("Sync")

            # 1. Calibration
            await enter_text("3141")

            # 2. Go to Dino
            await click_option("Prehistoric Era")

            # 3. In Dino - Get Locket
            await click_option("Enter Tall Grass")
            await click_option("Move Forward")
            await click_option("Go Right")

            # Back to intro
            await click_option("Leave Grass")

            # 4. In Dino - Get Sap
            await click_option("Go to Swamp")
            await click_option("Collect Prehistoric Sap")
            await click_option("Back to Swamp")

            # 5. In Dino - Get Core
            await click_option("Use Vines to Swing")
            await click_option("Back to Intro")

            # 6. Travel to Medieval
            await click_option("Return to Sphere")
            await handle_vortex()
            await click_option("Medieval Era")

            # 7. In Medieval - Get CPU
            await click_option("Visit Blacksmith")
            await click_option("Buy CPU")
            await click_option("Back")

            # 8. In Medieval - Get Password & Catalyst
            await click_option("Visit Tavern")
            await click_option("Eavesdrop")
            await click_option("Back to Intro")

            # Visit Monastery
            await click_option("Go to Monastery")
            await enter_text("161")
            await click_option("Back to Intro")

            # Visit Alchemist
            await click_option("Visit Alchemist")
            await click_option("Say \"AURUM\"")
            await click_option("Back")

            # 9. In Medieval - Craft Agent
            await click_option("Ask about Agent")
            await click_option("Back")
            await click_option("Back to Intro")

            # 10. Travel to Future
            await click_option("Return to Sphere")
            await handle_vortex()
            await click_option("Future Era")

            # 11. In Future - Fabricate Stabilizer
            await click_option("Visit Tech Lab")
            await click_option("Use Fabricator")
            await click_option("Back")
            await click_option("Back to Intro")

            # 12. In Future - Hack AI for Core & Motive
            await click_option("Approach AI Tower")
            await click_option("Begin Hack")

            # Puzzles
            await enter_text("13")
            await enter_text("8")
            await enter_text("36")
            await enter_text("793")
            await click_option("Back to Intro")

            # 13. Final Confrontation
            await page.evaluate("window.navigateToState('future.antagonist_encounter')")
            await asyncio.sleep(0.5)

            await click_option("Reason with him")

            # Verify Ending
            content = await page.inner_text("#story")
            if "Master of Time" in content:
                print("SUCCESS: Master of Time ending reached.")
            else:
                print(f"FAILURE: Unexpected content: {content[:200]}...")

            await page.screenshot(path="tests/verification_result.png")
            await browser.close()
    finally:
        os.kill(server_process.pid, signal.SIGTERM)

if __name__ == "__main__":
    asyncio.run(verify_game())
