from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto("http://localhost:8000")
    page.get_by_role("link", name="inspect pedestal").click()
    page.fill("#user-input", "calibrate chronos")
    page.press("#user-input", "Enter")
    page.get_by_role("link", name="dino").click()
    page.get_by_role("link", name="enter tall grass").click()
    page.screenshot(path="/home/jules/verification/dino_grass.png")
    print(f"Grass text: {page.inner_text('#story')}")
    page.get_by_role("link", name="left").click()
    page.wait_for_timeout(500)
    page.screenshot(path="/home/jules/verification/dino_move.png")
    print(f"Move text: {page.inner_text('#story')}")
    browser.close()

if __name__ == "__main__":
    import os
    os.system("python3 -m http.server 8000 &")
    import time
    time.sleep(2)
    with sync_playwright() as playwright:
        run(playwright)
    os.system("pkill -f http.server")
