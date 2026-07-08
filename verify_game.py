import http.server
import socketserver
import threading
import time
import os
from playwright.sync_api import sync_playwright

PORT = 8006

def start_server():
    Handler = http.server.SimpleHTTPRequestHandler
    try:
        with socketserver.TCPServer(("", PORT), Handler) as httpd:
            print(f"Serving at port {PORT}")
            httpd.serve_forever()
    except Exception as e:
        print(f"Server error: {e}")

def run_verification():
    # Start server in a thread
    server_thread = threading.Thread(target=start_server, daemon=True)
    server_thread.start()
    time.sleep(2)  # Wait for server to start

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto(f"http://localhost:{PORT}")

        def act(command):
            print(f"Executing: {command}")
            page.fill("#user-input", "")
            page.fill("#user-input", command)
            page.press("#user-input", "Enter")
            time.sleep(1.2)

        def check_text(selector, expected_text):
            content = page.inner_text(selector)
            if expected_text not in content:
                print(f"ERROR: Expected '{expected_text}' in {selector}, but got: '{content}'")
                os.makedirs("verification_screenshots", exist_ok=True)
                page.screenshot(path="verification_screenshots/error.png")
                print(f"Full story text: {page.inner_text('#story')}")
                state = page.evaluate("window.state.gameState")
                print(f"Current gameState: {state}")
                raise Exception(f"Text check failed for {selector}")

        # 1. Calibration
        act("3141")
        check_text("#story", "The Sphere resonates")

        # 2. Prehistoric Era
        act("prehistoric")
        act("sync")
        act("sync")

        act("east (grass)") # -> dino.tall_grass
        act("forward")      # -> dino.tall_grass_1
        act("right")        # -> dino.tall_grass_2
        act("right")        # -> dino.find_locket
        act("take it")      # -> dino.locket_acquired
        act("leave field")  # -> dino.intro

        act("south (swamp)")
        act("collect sap")
        act("leave")

        act("west (ruins)")
        act("an echo")
        act("leave")

        # 3. Medieval Era
        act("return to sphere")
        act("medieval")
        act("sync")
        act("sync")

        act("west (alchemist)")
        act("aurum")
        act("leave")

        act("north (monastery)")
        act("161")
        act("a book")
        act("leave")

        # 4. Future Era
        act("return to sphere")
        act("future")
        act("sync")
        act("sync")

        act("north (tower)")
        act("4")
        act("34")
        act("leave")

        act("east (market)")
        act("trade cores")
        check_text("#inventory-display", "Temporal Key")
        act("leave")

        # 5. Convergence
        act("west (lab)")
        act("use key")
        check_text("#story", "the world doesn't dissolve. Instead, it bleeds.")

        act("move forward")
        act("move forward")
        act("confront thorne")
        act("use the cores to stabilize")
        check_text("#story", "Master of Time")

        print("VERIFICATION SUCCESSFUL: Master of Time ending reached.")

        # Take a screenshot for evidence
        os.makedirs("verification_screenshots", exist_ok=True)
        page.screenshot(path="verification_screenshots/ending.png")

        browser.close()

if __name__ == "__main__":
    try:
        run_verification()
    except Exception as e:
        print(f"VERIFICATION FAILED: {e}")
        exit(1)
