# #050 Selenium Demo — Intermediate

A **labelled simulation** of browser-automation testing. It does **not** run real Selenium and does not automate any real browser or third-party website. The find / type / click / assert steps run against a built-in mock "Demo Shop" page inside this one file, so you can learn the shape of a Selenium test safely, offline.

## Features
- Built-in mock page: login form (demo credentials `admin` / `demo123`), error message, product search with results
- Three preset scenarios: login success, login failure with error assertion, login + product search
- Step engine: `find`, `type`, `click`, `assertText`, `assertVisible`, `wait` — with element highlighting in the mock page, a timestamped-style run log, per-step PASS/FAIL, and stop-on-first-failure like a real test
- Build your own steps with CSS selectors; custom steps persist in `localStorage`
- Validation with clear errors: missing selector, missing value, bad wait time, element not found (simulated `NoSuchElement`), assertion mismatch showing expected vs actual
- Live-generated equivalent Python Selenium code for whatever steps are loaded, with a copy button
- Adjustable step speed so you can watch each action land

## How to run
Open `index.html` in any modern browser. Works from `file://`, no internet needed.

## Equivalent real Python Selenium code
Run this on your own machine against a site you own or have permission to test (`pip install selenium`, plus a Chrome/ChromeDriver install):

```python
import time
from selenium import webdriver
from selenium.webdriver.common.by import By

driver = webdriver.Chrome()
driver.get("https://your-own-test-site.example/login")

driver.find_element(By.ID, "username").send_keys("admin")
driver.find_element(By.ID, "password").send_keys("demo123")
driver.find_element(By.ID, "loginBtn").click()

assert driver.find_element(By.ID, "welcome").is_displayed()
assert "Welcome" in driver.find_element(By.ID, "welcome").text

driver.find_element(By.ID, "searchBox").send_keys("keyboard")
driver.find_element(By.ID, "searchBtn").click()
assert "Mechanical Keyboard" in driver.find_element(By.ID, "results").text

driver.quit()
```

In production tests you would add explicit waits (`WebDriverWait` + `expected_conditions`) instead of assuming elements are ready instantly, and use a test runner such as `pytest`.

## Tech
Single self-contained HTML file: inline CSS, vanilla JavaScript (Promise-chained step runner), `localStorage`. No CDN, no network calls, no credentials leave the page (the demo login is checked locally in the mock).

## Honest limits
- This is a teaching simulation, not Selenium: no real browser is driven, no network requests are made, and timing/visibility checks are simplified compared with a real WebDriver.
- Selectors only search inside the mock page; they cannot reach other tabs or sites.
- Only automate websites you own or have explicit permission to test — automating third-party sites can violate their terms.

Built by MITHAIGHAR TOUFIQ
