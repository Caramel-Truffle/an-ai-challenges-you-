import asyncio
from playwright.async_api import async_playwright
import os
import subprocess
import time

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context(record_video_dir="/home/jules/verification/")
        page = await context.new_page()

        # Start the local server
        server = subprocess.Popen(["python3", "-m", "http.server", "8001"])
        time.sleep(2)

        try:
            await page.goto("http://localhost:8001")
            print("Calibrating...")
            await page.click("text=calibrate 3141")

            # Use console log to debug
            page.on("console", lambda msg: print(f"PAGE LOG: {msg.text}"))

            print("Entering Dino era...")
            await page.click("text=prehistoric focus")

            # Sync x4
            for i in range(4):
                print(f"Syncing {i+1}/4...")
                await page.evaluate("processChoice('sync')")
                await asyncio.sleep(0.1)

            print("Finding locket...")
            await page.evaluate("processChoice('enter tall grass')")
            await page.evaluate("processChoice('right')")
            await page.evaluate("processChoice('right')")
            await page.evaluate("processChoice('take locket')")
            await page.evaluate("processChoice('leave')")

            print("Getting Dino core...")
            await page.evaluate("processChoice('swamp')")
            await page.evaluate("processChoice('swing to skeleton')")
            await page.evaluate("processChoice('leave')")

            print("Returning to sphere...")
            await page.evaluate("processChoice('return to sphere')")
            await asyncio.sleep(0.5)

            print("Entering Past era...")
            await page.evaluate("processChoice('medieval focus')")
            for i in range(4):
                print(f"Syncing {i+1}/4...")
                await page.evaluate("processChoice('sync')")
                await asyncio.sleep(0.1)

            print("Getting Past core...")
            await page.evaluate("processChoice('monastery')")
            await page.evaluate("processChoice('enter 161')")
            await page.evaluate("processChoice('take core')")
            await page.evaluate("processChoice('leave')")

            print("Returning to sphere...")
            await page.evaluate("processChoice('return to sphere')")
            await asyncio.sleep(0.5)

            print("Entering Future era...")
            await page.evaluate("processChoice('future focus')")
            for i in range(4):
                print(f"Syncing {i+1}/4...")
                await page.evaluate("processChoice('sync')")
                await asyncio.sleep(0.1)

            print("Getting Future core...")
            await page.evaluate("processChoice('approach tower')")
            await page.evaluate("processChoice('hack core')")
            await page.evaluate("processChoice('11')")
            await page.evaluate("processChoice('8')")
            await page.evaluate("processChoice('36')")
            await page.evaluate("processChoice('793')")
            await page.evaluate("processChoice('leave')")

            print("Activating cores...")
            await page.evaluate("processChoice('leave')")
            await page.evaluate("processChoice('activate cores')")

            print("Redeeming Thorne...")
            await page.evaluate("processChoice('move forward')")
            await page.evaluate("processChoice('reason with him')")

            # Final verification
            content = await page.inner_text("#story")
            if "You show him the silver locket" in content:
                print("SUCCESS: Redemption ending reached!")
            else:
                print("FAILURE: Redemption ending not found.")
                print("Current story text:", content)

            await page.screenshot(path="/home/jules/verification/redemption_success.png")

        finally:
            server.terminate()
            await browser.close()

asyncio.run(run())
