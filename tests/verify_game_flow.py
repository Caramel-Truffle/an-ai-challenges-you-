import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto("http://localhost:8000")

        async def send_command(cmd):
            print(f"Sending command: {cmd}")
            await page.fill("#user-input", cmd)
            await page.click("#submit-button")
            await asyncio.sleep(0.5)

        async def click_option(opt):
            print(f"Clicking option: {opt}")
            await page.click(f"a[data-option='{opt}']")
            await asyncio.sleep(0.5)

        # 1. Start & Calibration
        await send_command("3141")

        # 2. Dino Era
        await click_option("dino")
        # Syncing
        for _ in range(4):
            await send_command("sync")

        await click_option("tall grass")
        await click_option("search ground")
        await click_option("leave")
        await click_option("swamp")
        await click_option("swing")
        await click_option("leave")
        await click_option("ancient ruins")
        await click_option("leave")
        await click_option("return to sphere")

        # 3. Past Era
        await click_option("past")
        for _ in range(4):
            await send_command("sync")

        await click_option("tavern")
        await click_option("talk to innkeeper")
        await click_option("leave")
        await click_option("eavesdrop")
        await click_option("leave")
        await click_option("leave")
        await click_option("monastery")
        await send_command("161")
        await click_option("look for clues")
        await click_option("leave")
        await click_option("return to sphere")

        # 4. Future Era
        await click_option("future")
        for _ in range(4):
            await send_command("sync")

        await click_option("cyber-market")
        await click_option("buy dust")
        await click_option("leave")
        await click_option("ai tower")
        await click_option("start hack")
        await send_command("13")
        await send_command("8")
        await send_command("36")
        await send_command("793")
        await click_option("leave")
        await click_option("return to sphere")

        # 5. Endgame
        await send_command("activate cores")
        await click_option("approach")
        await click_option("confront")
        await click_option("reason with him")

        # Final check
        content = await page.inner_text("#story")
        print(f"Final Story Text: {content}")

        if "Master of Time" in content:
            print("SUCCESS: Redemption ending reached.")
        else:
            print("FAILURE: Redemption ending not reached.")
            await page.screenshot(path="failure.png")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
