import os
import subprocess
import time
from playwright.sync_api import sync_playwright

def run_server():
    return subprocess.Popen(['python3', '-m', 'http.server', '8000', '--bind', '0.0.0.0'])

def verify_game():
    server_process = run_server()
    time.sleep(2) # Wait for server

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page()

            # Catch console logs
            page.on("console", lambda msg: print(f"CONSOLE: {msg.text}"))

            page.goto('http://localhost:8000')

            print("1. Calibration")
            page.fill('#user-input', '3141')
            page.press('#user-input', 'Enter')
            time.sleep(1)

            print("2. Go to Prehistoric")
            page.click('#story a:has-text("prehistoric era")')
            time.sleep(1)

            print("3. Handle Vortex")
            page.click('#story a:has-text("sync")')
            time.sleep(1)
            page.click('#story a:has-text("sync")')
            time.sleep(2.5) # Wait for redirect

            print("4. Dino Era: Collect Sap")
            page.wait_for_selector('#story a:has-text("swamp")', timeout=5000)
            page.click('#story a:has-text("swamp")')
            time.sleep(1)
            page.click('#story a:has-text("collect sap")')
            time.sleep(1)
            page.click('#story a:has-text("leave")')
            time.sleep(1)

            print("5. Dino Era: Collect Core")
            page.click('#story a:has-text("jungle")')
            time.sleep(1)
            page.click('#story a:has-text("examine altar")')
            time.sleep(1)
            page.click('#story a:has-text("use sap")')
            time.sleep(1)
            page.click('#story a:has-text("leave")')
            time.sleep(1)

            print("6. Dino Era: Get Locket")
            page.click('#story a:has-text("tall grass")')
            time.sleep(1)
            page.click('#story a:has-text("forward")')
            time.sleep(1)
            page.click('#story a:has-text("forward")')
            time.sleep(1)
            page.click('#story a:has-text("right")')
            time.sleep(1)
            page.click('#story a:has-text("right")')
            time.sleep(1)
            page.click('#story a:has-text("take it")')
            time.sleep(1)
            page.click('#story a:has-text("leave")')
            time.sleep(1)

            print("7. Go to Medieval")
            page.click('#story a:has-text("return to sphere")')
            time.sleep(1)
            page.click('#story a:has-text("medieval era")')
            time.sleep(1)
            page.click('#story a:has-text("sync")')
            time.sleep(1)
            page.click('#story a:has-text("sync")')
            time.sleep(2.5)

            print("8. Medieval Era: Get Core")
            page.wait_for_selector('#story a:has-text("monastery")', timeout=5000)
            page.click('#story a:has-text("monastery")')
            time.sleep(1)
            page.fill('#user-input', '161')
            page.press('#user-input', 'Enter')
            time.sleep(1)
            page.click('#story a:has-text("take core")')
            time.sleep(1)
            page.click('#story a:has-text("leave")')
            time.sleep(1)

            print("9. Go to Future")
            page.click('#story a:has-text("return to sphere")')
            time.sleep(1)
            page.click('#story a:has-text("cyberpunk future")')
            time.sleep(1)
            page.click('#story a:has-text("sync")')
            time.sleep(1)
            page.click('#story a:has-text("sync")')
            time.sleep(2.5)

            print("10. Future Era: AI Tower")
            page.wait_for_selector('#story a:has-text("ai tower")', timeout=5000)
            page.click('#story a:has-text("ai tower")')
            time.sleep(1)
            page.fill('#user-input', '4')
            page.press('#user-input', 'Enter')
            time.sleep(1)
            page.fill('#user-input', '34')
            page.press('#user-input', 'Enter')
            time.sleep(1)
            page.click('#story a:has-text("take core")')
            time.sleep(1)

            print("11. Final Encounter")
            page.click('#story a:has-text("use key")')
            time.sleep(1)

            print("12. Redemption Ending")
            page.click('#story a:has-text("give him the locket")')
            time.sleep(1)

            screenshot_path = '/home/jules/verification/ending.png'
            page.screenshot(path=screenshot_path)
            print(f"Screenshot saved to {screenshot_path}")

            content = page.locator('#story').inner_text()
            print(f"Final Story Text: {content}")

            if "redemption" in content.lower() or "together" in content.lower():
                print("SUCCESS: Redemption ending reached!")
            else:
                print("FAILURE: Ending not reached.")

            browser.close()
    finally:
        server_process.kill()

if __name__ == '__main__':
    os.makedirs('/home/jules/verification', exist_ok=True)
    verify_game()
