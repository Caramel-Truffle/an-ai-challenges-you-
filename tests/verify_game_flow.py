import asyncio
import os
from playwright.async_api import async_playwright

async def run_test():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto("http://localhost:3000")

        async def submit(text):
            print(f"Submitting: {text}")
            await page.fill("#user-input", text)
            await page.press("#user-input", "Enter")
            await asyncio.sleep(0.5)

        async def click_link(text):
            print(f"Clicking link: {text}")
            # Use a more robust selector to handle potential UI overlays or glitches
            await page.click(f"#story a:has-text('{text}')", force=True)
            await asyncio.sleep(0.5)

        try:
            print("--- Starting Game ---")
            await submit("3141")

            print("--- Dino Era ---")
            await click_link("prehistoric focus")
            await click_link("explore swamp")
            await click_link("collect sap")
            await click_link("back")
            await click_link("swing across")
            await click_link("leave")

            await click_link("enter tall grass")
            await click_link("move forward")
            await click_link("move left")
            await click_link("take locket")
            await click_link("leave")

            print("--- Transition to Past ---")
            await click_link("medieval jump")

            for _ in range(4):
                await submit("sync")
            await click_link("continue")

            print("--- Past Era ---")
            await click_link("visit tavern")
            await click_link("eavesdrop")
            await click_link("leave") # Go back to intro

            await click_link("visit monastery")
            await submit("161")
            await click_link("leave") # Go back to intro

            await click_link("visit alchemist")
            await click_link("ask about agent")
            await click_link("leave") # Go back to intro

            print("--- Transition to Future ---")
            await click_link("future jump")
            for _ in range(4):
                await submit("sync")
            await click_link("continue")

            print("--- Future Era ---")
            await click_link("approach AI tower")
            await submit("13")
            await submit("8")
            await submit("36")
            await click_link("leave") # Go back to intro

            await click_link("visit tech lab")
            await submit("793")
            await click_link("return to hub")

            print("--- Final Confrontation ---")
            await click_link("activate cores")
            await click_link("reason with him")

            print("--- Verification ---")
            story_content = await page.inner_text("#story")
            inventory = await page.inner_text("#inventory-display")
            journal = await page.inner_text("#journal-display")

            print(f"Inventory: {inventory}")
            print(f"Journal: {journal}")
            print(f"Story: {story_content}")

            if "Master of Time" in story_content:
                 print("SUCCESS: Redemption ending achieved.")
            else:
                 print("FAILURE: Did not reach the redemption ending.")

            await page.screenshot(path="final_state.png")

        except Exception as e:
            print(f"ERROR: {e}")
            await page.screenshot(path="failure.png")
            print("Screenshot saved to failure.png")
        finally:
            await browser.close()

asyncio.run(run_test())
