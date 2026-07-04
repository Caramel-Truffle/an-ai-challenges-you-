import asyncio
from playwright.async_api import async_playwright
import http.server
import socketserver
import threading
import os

PORT = 8000

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

def start_server():
    with socketserver.TCPServer(("", PORT), QuietHandler) as httpd:
        httpd.serve_forever()

async def run_game_test():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto(f"http://localhost:{PORT}/index.html")

        async def send_command(cmd):
            print(f"Sending: {cmd}")
            await page.fill("#user-input", cmd)
            await page.click("#submit-button")
            await asyncio.sleep(0.5)

        # 1. Calibration
        await send_command("3141")
        assert "Where will you focus" in await page.inner_text("#story")

        # 2. Go to Dino Era
        await page.click("#story a:has-text('prehistoric era')")
        await asyncio.sleep(0.5)
        await send_command("sync")
        await send_command("sync")
        await page.click("#story a:has-text('continue')")
        await asyncio.sleep(0.5)

        # 3. Collect Locket
        await page.click("#story a:has-text('tall grass')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('forward')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('forward')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('right')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('right')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('take it')")
        await asyncio.sleep(0.5)
        assert "Elara's Locket" in await page.inner_text("#inventory-display")

        # 4. Collect Core (Dino)
        await page.click("#story a:has-text('leave')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('ancient ruins')")
        await asyncio.sleep(0.5)
        await send_command("echo")
        await page.click("#story a:has-text('leave')")
        await asyncio.sleep(0.5)
        assert "Temporal Core (Dino)" in await page.inner_text("#inventory-display")

        # 5. Go to Medieval Era
        await page.click("#story a:has-text('return to sphere')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('medieval era')")
        await asyncio.sleep(0.5)
        await send_command("sync")
        await send_command("sync")
        await page.click("#story a:has-text('continue')")
        await asyncio.sleep(0.5)

        # 6. Collect Core (Past)
        await page.click("#story a:has-text('monastery gate')")
        await asyncio.sleep(0.5)
        await send_command("161")
        await page.click("#story a:has-text('library')")
        await asyncio.sleep(0.5)
        await send_command("book")
        await page.click("#story a:has-text('leave')")
        await asyncio.sleep(0.5)
        assert "Temporal Core (Past)" in await page.inner_text("#inventory-display")

        # 7. Go to Future Era
        await page.click("#story a:has-text('leave')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('return to sphere')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('cyberpunk future')")
        await asyncio.sleep(0.5)
        await send_command("sync")
        await send_command("sync")
        await page.click("#story a:has-text('continue')")
        await asyncio.sleep(0.5)

        # 8. Collect Core (Future)
        await page.click("#story a:has-text('cyber-market')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('tech lab')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('assemble core')")
        await asyncio.sleep(0.5)
        assert "Temporal Core (Future)" in await page.inner_text("#inventory-display")

        # 9. Trigger Endgame
        await page.click("#story a:has-text('leave')")
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('leave')") # From market to intro
        await asyncio.sleep(0.5)
        await page.click("#story a:has-text('return to sphere')")
        await asyncio.sleep(0.5)
        await send_command("sync")
        await send_command("sync")
        await page.click("#story a:has-text('continue')")
        await asyncio.sleep(0.5)

        # 10. Check Rifts
        assert "walls of the hub are cracking" in await page.inner_text("#story")
        await page.click("#story a:has-text('confront him')")
        await asyncio.sleep(0.5)

        # 11. Redemption Ending
        await page.click("#story a:has-text('show locket')")
        await asyncio.sleep(0.5)
        assert "Master of Time" in await page.inner_text("#story")
        assert "saved a soul from the void" in await page.inner_text("#story")

        print("Full game flow verified successfully!")
        await browser.close()

if __name__ == "__main__":
    server_thread = threading.Thread(target=start_server, daemon=True)
    server_thread.start()
    asyncio.run(run_game_test())
