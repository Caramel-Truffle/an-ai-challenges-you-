import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto('http://localhost:3000')

        async def send_command(cmd):
            print(f"Sending: {cmd}")
            await page.fill('#user-input', cmd)
            await page.click('#submit-button')
            # Wait for any potential transitions or UI updates
            await asyncio.sleep(0.5)

        async def click_option(text):
            print(f"Clicking option: {text}")
            # Use force=True because paradox glitch or animations might block it
            await page.click(f"#story a:has-text('{text}')", force=True)
            await asyncio.sleep(0.5)

        # 1. Calibration
        await send_command('3141')

        # 2. Go to Dino Era
        await click_option('prehistoric jungle')

        # 3. Get Locket
        await click_option('tall grass')
        await click_option('move forward') # Noise 1
        await click_option('search')      # Get Locket
        await click_option('back to jungle')

        # 4. Get Sap
        await click_option('murky swamp')
        await click_option('collect sap') # Redirects to intro

        # 5. Travel to Past via Vortex
        await click_option('back to hub')
        await click_option('medieval kingdom')

        # 6. Eavesdrop for password
        await click_option('tavern')
        await click_option('eavesdrop') # Back to intro

        # 7. Get Stabilizing Agent
        await click_option('alchemist')
        await click_option('say aurum')
        await click_option('give sap')
        await click_option('leave')

        # 8. Travel to Future via Vortex
        await click_option('back to hub')
        await click_option('neon future')

        # 9. Hack AI Tower
        await click_option('ai tower')
        await click_option('hack')
        await send_command('13') # Node 1
        await send_command('8')  # Node 2
        await send_command('36') # Node 3

        # 10. Final Confrontation
        await click_option('confront thorne')
        await click_option('reason with him')

        # 11. Verify Ending
        content = await page.inner_text('#story')
        if "Master of Time" in content:
            print("SUCCESS: Master of Time ending reached!")
        else:
            print(f"FAILURE: Unexpected content: {content[:100]}...")
            await page.screenshot(path='failure.png')

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
