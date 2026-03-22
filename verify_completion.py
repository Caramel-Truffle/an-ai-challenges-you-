from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context(record_video_dir="/home/jules/verification/video")
    page = context.new_page()

    page.goto("http://localhost:8000")
    page.wait_for_timeout(500)

    # 1. Start -> Initialization -> Sphere
    page.get_by_role("link", name="inspect pedestal").click()
    page.wait_for_timeout(200)
    page.fill("#user-input", "calibrate chronos")
    page.press("#user-input", "Enter")
    page.wait_for_timeout(200)

    # 2. Get Dino Core
    page.get_by_role("link", name="dino").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="jungle path").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="examine altar").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="the letter e").click()
    page.wait_for_timeout(200)

    # Return to Sphere from Dino Core Success
    page.get_by_role("link", name="leave").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="return to sphere").click()
    page.wait_for_timeout(200)

    # 3. Get Past Core (Vortex)
    page.get_by_role("link", name="past").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="sync").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="sync").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="monastery").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="visit library").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="a book").click()
    page.wait_for_timeout(200)

    # Return to Sphere from Past Core Success
    page.get_by_role("link", name="leave").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="return to sphere").click()
    page.wait_for_timeout(200)

    # 4. Get Future Core (Vortex)
    page.get_by_role("link", name="future").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="sync").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="sync").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="market").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="buy data spike").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="ai tower").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="use data spike").click()
    page.wait_for_timeout(200)
    page.fill("#user-input", "19")
    page.press("#user-input", "Enter")
    page.wait_for_timeout(200)
    page.fill("#user-input", "49")
    page.press("#user-input", "Enter")
    page.wait_for_timeout(200)
    page.get_by_role("link", name="take core").click()
    page.wait_for_timeout(200)

    # Return to Sphere from Future Core Room
    page.get_by_role("link", name="return to sphere").click()
    page.wait_for_timeout(200)

    # 5. Get motive from Thorne
    page.get_by_role("link", name="dino").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="sync").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="sync").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="enter tall grass").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="left").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="take locket").click()
    page.wait_for_timeout(200)
    # Automatically back at dino.intro
    page.get_by_role("link", name="return to sphere").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="past").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="sync").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="sync").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="tavern").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="talk to hooded figure").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="show locket").click()
    page.wait_for_timeout(200)

    # 6. Final Confrontation
    page.fill("#user-input", "activate cores")
    page.press("#user-input", "Enter")
    page.wait_for_timeout(500)
    page.screenshot(path="/home/jules/verification/climax.png")

    page.get_by_role("link", name="move forward").click()
    page.wait_for_timeout(200)
    page.get_by_role("link", name="reach the sphere").click()
    page.wait_for_timeout(500)
    page.screenshot(path="/home/jules/verification/final_choice.png")

    page.get_by_role("link", name="stabilize timeline").click()
    page.wait_for_timeout(500)
    page.screenshot(path="/home/jules/verification/ending.png")

    context.close()
    browser.close()

if __name__ == "__main__":
    import os
    os.system("mkdir -p /home/jules/verification/video")
    with sync_playwright() as playwright:
        run(playwright)
