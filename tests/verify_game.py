import asyncio
from playwright.async_api import async_playwright
import os
import subprocess
import time

async def verify_game():
    server = subprocess.Popen(["python3", "-m", "http.server", "8000", "--bind", "0.0.0.0"])
    time.sleep(2)
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            page = await browser.new_page()
            await page.goto("http://localhost:8000")

            # 1. Calibration
            print("Entering Pi code...")
            await page.fill("#user-input", "3141")
            await page.click("#submit-button")
            await asyncio.sleep(1)

            # 2. Go to Dino
            print("Going to Dino...")
            await page.click("#story a:has-text('Focus on the Prehistoric')", force=True)
            await asyncio.sleep(0.5)

            # 3. Get Sap
            print("Getting Sap...")
            await page.click("#story a:has-text('Explore swamp')", force=True)
            await page.click("#story a:has-text('Collect sap')", force=True)
            await page.click("#story a:has-text('Leave')", force=True)

            # 4. Get Locket
            print("Getting Locket...")
            await page.click("#story a:has-text('Enter tall grass')", force=True)
            await page.click("#story a:has-text('Listen')", force=True)
            await page.click("#story a:has-text('Move right')", force=True)
            await page.click("#story a:has-text('Leave grass')", force=True)

            # 5. Get Dino Core
            print("Getting Dino Core...")
            await page.click("#story a:has-text('Explore swamp')", force=True)
            await page.click("#story a:has-text('Swing over pool')", force=True)
            await page.click("#story a:has-text('Take gem')", force=True)
            await page.click("#story a:has-text('Leave')", force=True)

            # 6. Get CPU
            print("Getting CPU...")
            await page.click("#story a:has-text('Visit ruins')", force=True)
            await page.click("#story a:has-text('A map')", force=True)
            await page.click("#story a:has-text('Leave')", force=True)

            # 7. Go to Medieval (via vortex)
            print("Going to Medieval...")
            await page.click("#story a:has-text('Back to Sphere')", force=True)
            await asyncio.sleep(1)
            for i in range(4):
                print(f"Sync {i+1}...")
                await page.click("#story a:has-text('sync')", force=True)
                await asyncio.sleep(0.5)
            await page.click("#story a:has-text('Focus on the Medieval')", force=True)

            # 8. Get Agent
            print("Synthesizing Agent...")
            await page.click("#story a:has-text('Visit Alchemist')", force=True)
            await page.click("#story a:has-text('Give ingredients')", force=True)
            await page.click("#story a:has-text('Leave')", force=True)

            # 9. Get Past Core
            print("Getting Past Core...")
            await page.click("#story a:has-text('Go to Monastery')", force=True)
            await page.fill("#user-input", "161")
            await page.click("#submit-button")
            await page.click("#story a:has-text('Leave')", force=True)

            # 10. Go to Future
            print("Going to Future...")
            await page.click("#story a:has-text('Back to Sphere')", force=True)
            await asyncio.sleep(1)
            for i in range(4):
                print(f"Sync {i+1}...")
                await page.click("#story a:has-text('sync')", force=True)
                await asyncio.sleep(0.5)
            await page.click("#story a:has-text('Focus on the Neo-Future')", force=True)

            # 11. Get Future Core
            print("Getting Future Core...")
            await page.click("#story a:has-text('Approach Tower')", force=True)
            await page.click("#story a:has-text('Begin hacking')", force=True)
            await page.click("#story a:has-text('13')", force=True)
            await page.click("#story a:has-text('8')", force=True)
            await page.click("#story a:has-text('36')", force=True)
            await page.click("#story a:has-text('Leave')", force=True)

            # 12. Final Confrontation
            print("Final Confrontation...")
            await page.click("#story a:has-text('Back to Sphere')", force=True)
            await asyncio.sleep(1)
            for i in range(4):
                print(f"Sync {i+1}...")
                await page.click("#story a:has-text('sync')", force=True)
                await asyncio.sleep(0.5)
            await page.fill("#user-input", "activate cores")
            await page.click("#submit-button")
            await asyncio.sleep(1)

            print("Pushing forward 1...")
            await page.click("#story a:has-text('Push forward')", force=True)
            await asyncio.sleep(0.5)
            print("Pushing forward 2...")
            await page.click("#story a:has-text('Push forward')", force=True)
            await asyncio.sleep(0.5)
            print("Confronting Thorne...")
            await page.click("#story a:has-text('Confront Thorne')", force=True)
            await asyncio.sleep(0.5)

            # 13. Redemption Ending
            print("Reasoning with Thorne...")
            await page.click("#story a:has-text('Reason with him')", force=True)
            await page.wait_for_selector("text=Thorne collapses, weeping")

            print("Verification successful!")
            os.makedirs("/home/jules/verification", exist_ok=True)
            await page.screenshot(path="/home/jules/verification/final_state.png")

    finally:
        server.terminate()

asyncio.run(verify_game())
