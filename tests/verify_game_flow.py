import asyncio
from playwright.async_api import async_playwright

async def run_test():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        # 1. Start Server and Load Game
        await page.goto("http://localhost:3000")
        print("Page loaded.")

        # 2. Calibration
        await page.fill("#user-input", "3141")
        await page.press("#user-input", "Enter")
        print("Calibrated.")

        # 3. Go to Dino Era
        await page.click("#story a:has-text('Dino')")
        print("Entered Dino Era.")

        # 4. Gather Dino Core and Locket
        await page.click("#story a:has-text('Tall Grass')")
        await page.click("#story a:has-text('Forward')")
        await page.click("#story a:has-text('Left')")
        await page.click("#story a:has-text('Take Locket')")
        await page.click("#story a:has-text('Back to Jungle')")

        await page.click("#story a:has-text('Swamp')")
        await page.click("#story a:has-text('Examine Skeleton')")
        await page.click("#story a:has-text('Take Core')")
        await page.click("#story a:has-text('Back to Swamp')")
        await page.click("#story a:has-text('Leave')")
        print("Gathered Dino assets.")

        # 5. Go to Past (via Sphere hub)
        await page.click("#story a:has-text('Return to Sphere')")
        await page.click("#story a:has-text('Past')") # Now it should trigger Vortex because it's era-to-era?
        # Wait, if I am in core.sphere, period is core. So oldState starts with core.
        # Let's check the logic: if oldState starts with 'core', it DOES NOT trigger vortex.
        # This is correct if Sphere is the safe hub.

        # 6. Gather Past Core
        await page.click("#story a:has-text('Tavern')")
        await page.click("#story a:has-text('Talk to Innkeeper')")
        await page.click("#story a:has-text('Back')")
        await page.click("#story a:has-text('Leave')")
        await page.click("#story a:has-text('Monastery')")
        await page.click("#story a:has-text('Examine Door')")
        await page.fill("#user-input", "161")
        await page.press("#user-input", "Enter")
        await page.click("#story a:has-text('Leave')")
        print("Gathered Past assets.")

        # 7. Go to Future (via Sphere hub)
        await page.click("#story a:has-text('Return to Sphere')")
        await page.click("#story a:has-text('Future')")

        # 8. Gather Future Core
        await page.click("#story a:has-text('Market')")
        await page.click("#story a:has-text('Take Data Spike')")
        await page.click("#story a:has-text('Back')")
        await page.click("#story a:has-text('AI Tower')")
        await page.click("#story a:has-text('Use Data Spike')")

        await page.fill("#user-input", "13")
        await page.press("#user-input", "Enter")
        await page.fill("#user-input", "8")
        await page.press("#user-input", "Enter")
        await page.fill("#user-input", "36")
        await page.press("#user-input", "Enter")
        await page.fill("#user-input", "793")
        await page.press("#user-input", "Enter")
        await page.click("#story a:has-text('Leave Tower')")
        print("Gathered Future assets.")

        # 9. Final Confrontation
        await page.click("#story a:has-text('Return to Sphere')")

        await page.fill("#user-input", "activate cores")
        await page.press("#user-input", "Enter")

        await page.click("#story a:has-text('Move Forward')")
        await page.click("#story a:has-text('Move Forward')")
        await page.click("#story a:has-text('Confront Thorne')")

        # 10. Redemption
        await page.click("#story a:has-text('Reason with him')")

        # Verify Ending
        final_text = await page.inner_text("#story")
        if "Master of Time" in final_text:
            print("Redemption Ending Verified!")
            await page.screenshot(path="screenshot_redemption.png")
        else:
            print("Failed to reach Redemption Ending.")
            print("Actual text:", final_text)
            await page.screenshot(path="screenshot_error.png")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run_test())
