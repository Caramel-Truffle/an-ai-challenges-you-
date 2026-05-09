import asyncio
from playwright.async_api import async_playwright

async def run_test():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        # Connect to the local server
        await page.goto("http://localhost:3000")

        async def send_command(cmd):
            print(f"Sending: {cmd}")
            await page.fill("#user-input", cmd)
            await page.click("#submit-button")
            # Wait for any animation or state change
            await page.wait_for_timeout(500)

        async def click_option(text):
            print(f"Clicking option: {text}")
            # Use a more specific selector for the links in the story area
            # and use force=True because of potential animations/glitches
            await page.click(f"#story a:has-text('{text}')", force=True)
            await page.wait_for_timeout(500)

        # 1. Calibration
        await send_command("3141")

        # 2. Enter Dino Era
        await click_option("prehistoric era")

        # 3. Handle Vortex Sync
        for _ in range(4):
            await send_command("sync")

        # 4. In Dino Era - Get Locket
        await click_option("enter tall grass")
        await click_option("move right")
        await click_option("move right")
        await click_option("take locket")
        await click_option("leave")

        # 5. In Dino Era - Get CPU
        await click_option("explore jungle path")
        await click_option("enter ship")
        await send_command("13")
        await click_option("leave")

        # 6. In Dino Era - Get Crystal and Sap
        await click_option("investigate swamp")
        await click_option("collect prehistoric sap")
        await click_option("back to swamp")
        await click_option("reach for crystal")
        await click_option("leave")

        # 7. Go to Medieval Era
        await click_option("return to sphere")
        await click_option("medieval era")
        for _ in range(4):
            await send_command("sync")

        # 8. In Medieval Era - Get Pilgrim Pass
        await click_option("go to tavern")
        await click_option("talk to innkeeper")
        await click_option("tell stories of the future")
        await click_option("leave")

        # 9. In Medieval Era - Get Stabilizing Agent
        await click_option("visit alchemist")
        await click_option("synthesize agent")
        await click_option("leave")

        # 10. Go to Future Era
        await click_option("return to sphere")
        await click_option("future era")
        for _ in range(4):
            await send_command("sync")

        # 11. In Future Era - Craft Stabilizer
        await click_option("visit tech lab")
        await click_option("craft stabilizer")
        await click_option("leave")

        # 12. Final Check
        story_text = await page.text_content("#story")
        print(f"Current Story: {story_text}")

        inventory_text = await page.text_content("#inventory-display")
        print(f"Inventory: {inventory_text}")

        assert "temporal stabilizer" in inventory_text.lower()
        assert "elara's locket" in inventory_text.lower()

        print("Test passed: Items collected and stabilizer crafted.")
        await browser.close()

if __name__ == "__main__":
    asyncio.run(run_test())
