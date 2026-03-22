from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context(record_video_dir="/home/jules/verification/video")
    page = context.new_page()

    page.goto("http://localhost:8000")
    page.wait_for_timeout(1000)

    # 1. Start -> Initialization
    page.get_by_role("link", name="inspect pedestal").click()
    page.wait_for_timeout(500)

    # 2. Initialization -> Sphere
    page.fill("#user-input", "calibrate chronos")
    page.press("#user-input", "Enter")
    page.wait_for_timeout(500)

    # 3. Sphere -> Dino (Direct)
    page.get_by_role("link", name="dino").click()
    page.wait_for_timeout(500)
    page.screenshot(path="/home/jules/verification/v2_dino.png")

    # 4. Dino -> Past (Should hit Vortex)
    page.get_by_role("link", name="return to sphere").click()
    page.wait_for_timeout(500)
    page.get_by_role("link", name="past").click()
    page.wait_for_timeout(500)
    page.screenshot(path="/home/jules/verification/v2_past.png")

    context.close()
    browser.close()

if __name__ == "__main__":
    import os
    os.system("mkdir -p /home/jules/verification/video")
    with sync_playwright() as playwright:
        run(playwright)
