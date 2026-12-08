"""Shared Selenium helpers for the Don Mac test pages (scripts/tests/pages/*.py).

Each page file registers its test cases with @case(...) and ends with run_all(...).
run_all opens one Edge window, runs every case from a clean app state, and writes the module
into scripts/report/test-execution-report.xlsx. The helpers below (click, type_in, see, ...)
also record each action as a numbered 'Test Step' and each typed value as 'Test Data'.
"""
import ctypes
import sys
from datetime import datetime
from pathlib import Path

from selenium import webdriver
from selenium.common.exceptions import NoAlertPresentException
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "report"))
from update_report import write_module  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")  # Windows consoles default to cp1252 and crash on ₱ / ←

URL = "http://localhost:5173/"
PORTRAIT = {"width": 539, "height": 1285, "pixelRatio": 1}  # the kiosk, same as DevTools "Responsive 539 x 1285"


def pick_viewport():
    """Screenshots follow this computer's screen: a portrait screen gets the 539 x 1285 kiosk view,
    a landscape screen gets its own size (e.g. 1536 x 864). Add `portrait` or `landscape` to the command to force one."""
    forced = next((a for a in sys.argv[1:] if a in ("portrait", "landscape")), None)
    try:
        user32 = ctypes.windll.user32
        w, h = user32.GetSystemMetrics(0), user32.GetSystemMetrics(1)  # in CSS px: Windows display scaling already applied
    except (AttributeError, OSError):  # not Windows: assume a portrait kiosk
        w, h = PORTRAIT["width"], PORTRAIT["height"]
    if forced == "portrait" or (forced is None and h >= w):
        return PORTRAIT
    return {"width": max(w, h), "height": min(w, h), "pixelRatio": 1}


VIEWPORT = pick_viewport()
STUDENT = {"type": "CTU Student", "id": "20231234"}  # a saved session; the app opens on the order screen
DEFAULT_WALLET = {"balance": 250, "points": 120, "stamps": 14, "history": []}  # same as storage.js

CASES = []
CURRENT = {}  # what the running case did: steps, test data, pre-conditions


def case(tc, description, expected):
    """Register a test case. The function gets the driver and returns the 'Actual Result' text."""
    def add(fn):
        CASES.append((tc, description, expected, fn))
        return fn
    return add


def log(text):
    """Add a passed step to the running case."""
    CURRENT["steps"].append((text, "Pass"))


def name_of(element, id):
    """What a person sees: the label/text of an element, falling back to its id."""
    try:
        name = element.accessible_name or element.text
    except Exception:
        name = element.text
    return " ".join(name.split()) or id


# ---------- browser / app state ----------

def open_browser():
    # Emulated screen of VIEWPORT size (portrait kiosk or landscape, see pick_viewport); screenshots come out at exactly this size.
    print(f"Screenshots: {VIEWPORT['width']} x {VIEWPORT['height']} ({'portrait' if VIEWPORT is PORTRAIT else 'landscape'})")
    options = webdriver.EdgeOptions()
    options.add_experimental_option("mobileEmulation", {"deviceMetrics": VIEWPORT})
    return webdriver.Edge(options=options)  # Selenium 4.6+ downloads msedgedriver by itself


def close_alert(driver):
    try:
        driver.switch_to.alert.dismiss()
    except NoAlertPresentException:
        pass


def reset(driver, user=None, cart=None, wallet=None):
    """Start the case from a clean app: empty localStorage, optionally seeded (user, cart, wallet)."""
    close_alert(driver)
    driver.get(URL)
    driver.execute_script("localStorage.clear()")
    for key, value in (("user", user), ("cart", cart), ("wallet", wallet)):
        if value is not None:
            driver.execute_script("localStorage.setItem(arguments[0], JSON.stringify(arguments[1]))", key, value)
    driver.refresh()

    if not CURRENT["pre"]:  # the first reset of a case describes its starting point
        pre = ["Kiosk is running at " + URL + " in Microsoft Edge"]
        if user:
            w = wallet or DEFAULT_WALLET
            pre.append(f"Student {user['id']} is already logged in")
            pre.append(f"Wallet: ₱{w['balance']:.2f}, {w['points']} pts")
            CURRENT["data"].append(f"Student Number: {user['id']}")
        else:
            pre.append("No one is logged in")
        CURRENT["pre"] = "\n".join(pre)
    log("Open the Don Mac kiosk")


def storage(driver, key):
    return driver.execute_script("return JSON.parse(localStorage.getItem(arguments[0]))", key)


# ---------- finding and using elements ----------

def wait(driver, condition, message, timeout=10):
    return WebDriverWait(driver, timeout).until(condition, message)


def find(driver, id, timeout=10):
    return wait(driver, EC.visibility_of_element_located((By.ID, id)), f"#{id} is not visible", timeout)


def shown(driver, id, timeout=10):
    """Check an element is on screen (recorded as a step)."""
    log(f'Verify "{name_of(find(driver, id, timeout), id)}" is shown')


def click(driver, id, timeout=10):
    element = wait(driver, EC.element_to_be_clickable((By.ID, id)), f"#{id} is not clickable", timeout)
    log(f'Click "{name_of(element, id)}"')
    element.click()


def type_in(driver, id, text):
    element = find(driver, id)
    label = name_of(element, id)
    element.send_keys(text)
    log(f'Enter "{text}" in {label}')
    CURRENT["data"].append(f"{label}: {text}")


def value(driver, id):
    return find(driver, id).get_attribute("value")


def gone(driver, id, what, timeout=10):
    """Wait until element `id` disappears; `what` names it for the step, e.g. 'the customization window'."""
    wait(driver, EC.invisibility_of_element_located((By.ID, id)), f"{what} is still shown", timeout)
    log(f"Verify {what} closes")


def page_text(driver):
    return driver.find_element(By.TAG_NAME, "body").text


def see(driver, text, timeout=10):
    """Wait until the page shows `text`."""
    wait(driver, lambda d: text in page_text(d), f'"{text}" is not shown', timeout)
    log(f'Verify the screen shows "{text}"')


def css(driver, selector):
    return driver.find_elements(By.CSS_SELECTOR, selector)


def has_class(driver, id, name):
    return name in find(driver, id).get_attribute("class").split()


def alert(driver, accept=True):
    """Wait for a browser alert/confirm, answer it, and return its text."""
    box = wait(driver, EC.alert_is_present(), "no alert/confirm dialog appeared", 5)
    text = box.text
    box.accept() if accept else box.dismiss()
    log(f'Dialog "{text}" appears; click {"OK" if accept else "Cancel"}')
    return text


def check(condition, message):
    if not condition:
        raise AssertionError(message)


# ---------- common app steps ----------

def add_item(driver, product_id=1, size="small", qty=1):
    """Order screen: open a product, pick size and quantity, add it, close the confirmation."""
    click(driver, f"btn-product-{product_id}")
    click(driver, f"btn-size-{size}")
    for _ in range(qty - 1):
        click(driver, "btn-qty-plus")
    click(driver, "btn-add-to-order")
    click(driver, "btn-confirmation-ok")
    gone(driver, "btn-confirmation-ok", "the 'Added to Order!' popup")


def go_checkout(driver, product_id=1, wallet=None):
    """Log in (saved session), add one item and open checkout."""
    reset(driver, user=STUDENT, wallet=wallet)
    add_item(driver, product_id)
    click(driver, "btn-checkout")
    shown(driver, "btn-place-order")


# ---------- running ----------

def screenshot(driver):
    close_alert(driver)  # a screenshot cannot be taken while a dialog is open
    try:
        return driver.get_screenshot_as_png()
    except Exception:
        return None


def run_all(ts, module, scenario):
    driver = open_browser()
    results = []
    try:
        for tc, description, expected, fn in CASES:
            CURRENT.update(steps=[], data=[], pre="")
            comment = ""
            try:
                actual, status = fn(driver), "Pass"
            except Exception as e:
                msg = (getattr(e, "msg", None) or str(e) or type(e).__name__).strip().splitlines()[0]
                CURRENT["steps"].append((f"Failed: {msg}", "Fail"))
                actual, status, comment = f"Test failed: {msg}", "Fail", f"Failed at step {len(CURRENT['steps'])}"
            results.append(dict(
                tc=tc, description=description, expected=expected, actual=actual, status=status,
                comment=comment, steps=CURRENT["steps"], pre=CURRENT["pre"] or "None",
                data="\n".join(dict.fromkeys(CURRENT["data"])) or "None", post=actual,
                png=screenshot(driver), date=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            ))
            print(f"{ts}/{tc} {status.upper()}: {description} -> {actual}")
    finally:
        driver.quit()
        if results:  # save what ran, even if the run was interrupted
            write_module(ts, module, scenario, results)
    passed = sum(r["status"] == "Pass" for r in results)
    print(f"\n{ts} {module}: {passed}/{len(results)} passed. Saved to the Excel report.")
