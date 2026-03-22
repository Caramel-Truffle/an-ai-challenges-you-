from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context(record_video_dir="/home/jules/verification/video")
    page = context.new_page()

    page.goto("http://localhost:8000")
    page.wait_for_timeout(500)

    # Inspect pedestal
    page.click("text=inspect pedestal")
    page.wait_for_timeout(500)

    # Calibrate
    page.fill("#user-input", "calibrate chronos")
    page.press("#user-input", "Enter")
    page.wait_for_timeout(500)
    print(f"State after calibrate: {page.inner_text('#story p:last-child')}")

    # Dino
    page.click("text=dino")
    page.wait_for_timeout(500)
    print(f"State after clicking dino: {page.inner_text('#story p:last-child')}")
    page.screenshot(path="/home/jules/verification/check_dino.png")

    # Check if we are in Dino Intro
    if "Humid air" in page.inner_text("#story"):
        print("Successfully reached Dino Intro")
    else:
        print("Failed to reach Dino Intro")

    context.close()
    browser.close()

if __name__ == "__main__":
    import os
    os.system("mkdir -p /home/jules/verification/video")
    with sync_playwright() as playwright:
        run(playwright)
