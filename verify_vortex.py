from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context(record_video_dir="/home/jules/verification/video")
    page = context.new_page()

    page.goto("http://localhost:8000")
    page.wait_for_timeout(500)

    # Sphere -> Dino
    page.get_by_role("link", name="inspect pedestal").click()
    page.wait_for_timeout(200)
    page.fill("#user-input", "calibrate chronos")
    page.press("#user-input", "Enter")
    page.wait_for_timeout(200)
    page.get_by_role("link", name="dino").click()
    page.wait_for_timeout(500)
    page.screenshot(path="/home/jules/verification/v3_dino.png")

    # Manually trigger jump to past to see vortex
    page.evaluate("navigateToState('past.intro')")
    page.wait_for_timeout(500)
    page.screenshot(path="/home/jules/verification/v3_vortex.png")

    # Sync
    page.get_by_role("link", name="sync").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="sync").click()
    page.wait_for_timeout(500)
    page.screenshot(path="/home/jules/verification/v3_past_after_vortex.png")

    context.close()
    browser.close()

if __name__ == "__main__":
    import os
    os.system("mkdir -p /home/jules/verification/video")
    with sync_playwright() as playwright:
        run(playwright)
