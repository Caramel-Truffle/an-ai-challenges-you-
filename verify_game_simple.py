from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context(record_video_dir="/home/jules/verification/video")
    page = context.new_page()

    page.goto("http://localhost:8000")
    page.wait_for_timeout(1000)
    page.screenshot(path="/home/jules/verification/v1_start.png")

    # Click inspect pedestal
    page.get_by_text("inspect pedestal").click()
    page.wait_for_timeout(1000)
    page.screenshot(path="/home/jules/verification/v2_init.png")

    # Calibrate
    page.fill("#user-input", "calibrate chronos")
    page.press("#user-input", "Enter")
    page.wait_for_timeout(1000)
    page.screenshot(path="/home/jules/verification/v3_sphere.png")

    # Click dino
    page.get_by_text("dino").click()
    page.wait_for_timeout(1000)
    page.screenshot(path="/home/jules/verification/v4_vortex.png")

    # Click sync
    page.get_by_text("sync").click()
    page.wait_for_timeout(500)
    page.get_by_text("sync").click()
    page.wait_for_timeout(1000)
    page.screenshot(path="/home/jules/verification/v5_dino_intro.png")

    context.close()
    browser.close()

if __name__ == "__main__":
    import os
    os.system("mkdir -p /home/jules/verification/video")
    with sync_playwright() as playwright:
        run(playwright)
