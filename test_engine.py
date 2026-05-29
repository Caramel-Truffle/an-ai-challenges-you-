import asyncio
from playwright.async_api import async_playwright
import os

async def test_navigation():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        os.system("python3 -m http.server 3000 --bind 0.0.0.0 > server.log 2>&1 &")
        await asyncio.sleep(2)

        try:
            await page.goto("http://localhost:3000")

            # 1. Touch sphere
            await page.click("#story a:has-text('touch sphere')")
            await asyncio.sleep(0.5)

            # 2. Go to dino
            await page.click("#story a:has-text('dino')")
            await asyncio.sleep(0.5)

            # 3. Check if in dino.intro
            content = await page.text_content("#story")
            if "prehistoric jungle" in content.lower():
                print("Navigation to Dino successful")
            else:
                print(f"Navigation failed. Content: {content}")

            # 4. Check Chronicle
            chronicle = await page.text_content("#chronicle-log")
            if "> touch sphere" in chronicle:
                print("Chronicle working")
            else:
                print(f"Chronicle failed. Content: {chronicle}")

        finally:
            os.system("kill $(lsof -t -i :3000) 2>/dev/null || true")
            await browser.close()

if __name__ == "__main__":
    asyncio.run(test_navigation())
