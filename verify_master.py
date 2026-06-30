from playwright.sync_api import sync_playwright
import os

def run_playthrough(page):
    # Setup
    page.goto("http://localhost:8000")
    page.wait_for_timeout(1000)

    def execute_command(cmd):
        page.fill("#user-input", cmd)
        page.click("#submit-button")
        page.wait_for_timeout(800)

    # 1. Calibration
    execute_command("3141")

    # 2. Prehistoric Era (Dino)
    execute_command("prehistoric focus")
    execute_command("sync") # Start vortex
    execute_command("sync") # Finish vortex

    execute_command("tall grass")
    execute_command("forward") # Get locket
    execute_command("leave")

    execute_command("swamp")
    execute_command("collect sap") # Get sap
    execute_command("search skeleton") # Get crystal
    execute_command("leave")

    execute_command("ruins")
    execute_command("a circle") # Get Core (Dino)
    execute_command("leave")

    execute_command("return to sphere")

    # 3. Medieval Era (Past)
    execute_command("medieval focus")
    execute_command("sync")
    execute_command("sync")

    execute_command("alchemist")
    execute_command("aurum") # Get Stabilizing Agent
    execute_command("leave")

    execute_command("monastery")
    execute_command("161") # Get Core (Past)
    execute_command("leave")

    execute_command("return to sphere")

    # 4. Future Era
    execute_command("future focus")
    execute_command("sync")
    execute_command("sync")

    execute_command("market")
    execute_command("buy spike") # Get Data Spike
    execute_command("leave")

    execute_command("ai tower")
    execute_command("bypass")
    execute_command("4") # Node 1
    execute_command("34") # Node 2 (Core Future acquired)
    execute_command("leave")

    execute_command("return to sphere")

    # 5. Convergence & Redemption Ending
    execute_command("use key")
    execute_command("move forward")
    execute_command("confront him")

    # Take screenshot before the final choice
    page.screenshot(path="/home/jules/verification/screenshots/final_choice.png")

    execute_command("redeem thorne")

    # Final state
    page.wait_for_timeout(2000)
    page.screenshot(path="/home/jules/verification/screenshots/redemption_ending.png")

if __name__ == "__main__":
    os.makedirs("/home/jules/verification/videos", exist_ok=True)
    os.makedirs("/home/jules/verification/screenshots", exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            record_video_dir="/home/jules/verification/videos"
        )
        page = context.new_page()
        try:
            run_playthrough(page)
        except Exception as e:
            print(f"Error during playthrough: {e}")
            page.screenshot(path="/home/jules/verification/screenshots/error.png")
        finally:
            context.close()
            browser.close()
