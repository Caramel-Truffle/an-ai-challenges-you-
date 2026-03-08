from playwright.sync_api import Page, expect, sync_playwright
import re

def test_game_ui(page: Page):
    page.goto("http://localhost:8000")

    # Check title
    expect(page.locator("#title")).to_have_text("The Chronos Sphere")

    # Check initial story text
    expect(page.locator("#story")).to_contain_text("You find yourself in a sterile, white room.")

    # Check stats panel
    expect(page.locator("#paradox-score")).to_contain_text("Paradox: 0")
    expect(page.locator("#suspicion-level")).to_contain_text("Suspicion: 0%")

    # Take screenshot of start
    page.screenshot(path="verification/start_screen.png")

    # Navigate to initialization
    page.get_by_role("link", name="inspect pedestal").click()
    expect(page.locator("#story")).to_contain_text("The pedestal contains a complex interface")
    page.screenshot(path="verification/pedestal.png")

    # Calibrate
    page.get_by_role("link", name="calibrate chronos").click()
    # Should move to sphere
    expect(page.locator("#story")).to_contain_text("The Sphere pulses with light.")
    page.screenshot(path="verification/sphere.png")

    # Go to Past
    page.get_by_role("link", name="past").click()
    # Verify theme class
    expect(page.locator("#game-container")).to_have_class(re.compile(r"past-theme"))
    page.screenshot(path="verification/past_intro.png")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            test_game_ui(page)
        finally:
            browser.close()
