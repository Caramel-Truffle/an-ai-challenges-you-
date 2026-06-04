import asyncio
from playwright.async_api import async_playwright
import subprocess
import time

async def debug_game():
    server = subprocess.Popen(["python3", "-m", "http.server", "8000", "--bind", "0.0.0.0"])
    time.sleep(2)
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            page = await browser.new_page()
            await page.goto("http://localhost:8000")
            print("Initial text:", await page.inner_text("#story"))

            await page.fill("#user-input", "3141")
            await page.click("#submit-button")
            time.sleep(1)
            print("After 3141 text:", await page.inner_text("#story"))
            await page.screenshot(path="debug_after_3141.png")
    finally:
        server.terminate()

asyncio.run(debug_game())
