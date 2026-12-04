"""TS-002: Order screen - categories, pages, search, product customization and cart."""
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from common import *  # noqa: E402,F403

TS = "TS002"
MODULE = "Ordering Module"
SCENARIO = "Browse the menu, customize drinks and manage the cart before checkout"
CATEGORIES = ["iced-coffee", "non-coffee", "hot-drinks", "pastries"]


def open_order(d):
    reset(d, user=STUDENT)
    shown(d, "btn-wallet")


def cart_rows(d):
    return css(d, ".cart-item")


def item_count(d):
    return css(d, ".item-count")[0].text


@case("TC-O01", "Open the order screen with an empty cart", "Cart says it is empty; Checkout and Cancel Order are disabled")
def _(d):
    open_order(d)
    see(d, "Your cart is empty.")
    check(not find(d, "btn-checkout").is_enabled(), "Checkout is enabled")
    check(not find(d, "btn-cancel-order").is_enabled(), "Cancel Order is enabled")
    return "Empty cart message shown, Checkout and Cancel Order are disabled"


@case("TC-O02", "Click each category button (Iced Coffee, Non-Coffee, Hot Drinks, Pastries)", "Clicked category becomes active and shows its products")
def _(d):
    open_order(d)
    counts = []
    for cat in CATEGORIES:
        click(d, f"btn-category-{cat}")
        check(has_class(d, f"btn-category-{cat}", "active"), f"{cat} is not active")
        n = len(css(d, ".product-card"))
        check(n > 0, f"{cat} shows no products")
        counts.append(f"{cat}: {n}")
    return "Each category became active and showed products (" + ", ".join(counts) + ")"


@case("TC-O03", "Click → then ← in Iced Coffee (12 products)", "→ shows page 2, ← returns to page 1; arrows disable at the ends")
def _(d):
    open_order(d)
    check(not find(d, "btn-page-prev").is_enabled(), "← is enabled on page 1")
    click(d, "btn-page-next")
    shown(d, "btn-product-7")
    check(not css(d, "#btn-product-1"), "page 1 product still shown")
    check(not find(d, "btn-page-next").is_enabled(), "→ is enabled on the last page")
    click(d, "btn-page-prev")
    shown(d, "btn-product-1")
    return "→ showed products 7-12, ← showed products 1-6, arrows disabled at the ends"


@case("TC-O04", "Click a product card (Iced Don Darko)", "Customization window opens with Small size and quantity 1")
def _(d):
    open_order(d)
    click(d, "btn-product-1")
    see(d, "Iced Don Darko")
    check(has_class(d, "btn-size-small", "active"), "Small is not selected")
    qty = css(d, ".modal-quantity strong")[0].text
    check(qty == "1", f"quantity is {qty}")
    return "Customization window opened: Small selected, quantity 1"


@case("TC-O05", "Click size buttons Small / Medium / Large", "Price changes to ₱39.00 / ₱44.00 / ₱49.00")
def _(d):
    open_order(d)
    click(d, "btn-product-1")
    prices = []
    for size, want in (("medium", "₱44.00"), ("large", "₱49.00"), ("small", "₱39.00")):
        click(d, f"btn-size-{size}")
        got = css(d, ".modal-price")[0].text
        check(got == want and has_class(d, f"btn-size-{size}", "active"), f"{size}: price {got}")
        prices.append(f"{size} {got}")
    return "Prices: " + ", ".join(prices)


@case("TC-O06", "Click quantity + twice, then - three times", "Quantity goes 1→3 (total ₱117.00) and never below 1")
def _(d):
    open_order(d)
    click(d, "btn-product-1")
    click(d, "btn-qty-plus")
    click(d, "btn-qty-plus")
    qty = css(d, ".modal-quantity strong")[0].text
    total = css(d, ".modal-total")[0].text
    check(qty == "3" and "117.00" in total, f"quantity {qty}, {total}")
    for _ in range(3):
        click(d, "btn-qty-minus")
    low = css(d, ".modal-quantity strong")[0].text
    check(low == "1", f"quantity went to {low}")
    return f"Quantity 3 with {total}; after three '-' quantity stayed at 1"


@case("TC-O07", "Click CANCEL in the customization window", "Window closes and nothing is added to the cart")
def _(d):
    open_order(d)
    click(d, "btn-product-1")
    click(d, "btn-modal-cancel")
    gone(d, "btn-add-to-order", "the customization window")
    check(not cart_rows(d), "cart is not empty")
    return "Window closed, cart is still empty"


@case("TC-O08", "Add 2x Medium Iced Don Darko to the order", "Confirmation 'Added to Order!' shows; cart has 2 items for ₱88.00")
def _(d):
    open_order(d)
    click(d, "btn-product-1")
    click(d, "btn-size-medium")
    click(d, "btn-qty-plus")
    click(d, "btn-add-to-order")
    see(d, "2x Medium Iced Don Darko successfully added to your order!")
    click(d, "btn-confirmation-ok")
    gone(d, "btn-confirmation-ok", "the 'Added to Order!' popup")
    check(item_count(d) == "(2 items)", f"item count {item_count(d)}")
    see(d, "Total - ₱88.00")
    check(find(d, "btn-checkout").is_enabled(), "Checkout is still disabled")
    return "Confirmation shown, OK closed it; cart shows (2 items), Total ₱88.00, Checkout enabled"


@case("TC-O09", "Wait after adding a product without clicking OK", "Confirmation closes by itself after about 2.5 seconds")
def _(d):
    open_order(d)
    click(d, "btn-product-1")
    click(d, "btn-add-to-order")
    shown(d, "btn-confirmation-ok")
    gone(d, "btn-confirmation-ok", "the 'Added to Order!' popup", timeout=5)
    return "Confirmation closed by itself"


@case("TC-O10", "Add the same product and size twice", "Cart keeps one row with quantity 2")
def _(d):
    open_order(d)
    add_item(d, 1)
    add_item(d, 1)
    rows = cart_rows(d)
    check(len(rows) == 1, f"{len(rows)} cart rows")
    qty = css(d, ".cart-item .quantity-controls strong")[0].text
    check(qty == "2", f"quantity {qty}")
    return "One cart row with quantity 2"


@case("TC-O11", "Add the same product in two sizes", "Cart shows two separate rows")
def _(d):
    open_order(d)
    add_item(d, 1, "small")
    add_item(d, 1, "large")
    check(len(cart_rows(d)) == 2, f"{len(cart_rows(d))} cart rows")
    return "Two cart rows (Small and Large)"


@case("TC-O12", "Click cart + once, then cart - twice", "Quantity goes to 2, then the item is removed")
def _(d):
    open_order(d)
    add_item(d, 1)
    click(d, "btn-cart-add-1-Small")
    qty = css(d, ".cart-item .quantity-controls strong")[0].text
    check(qty == "2", f"quantity {qty}")
    click(d, "btn-cart-remove-1-Small")
    click(d, "btn-cart-remove-1-Small")
    see(d, "Your cart is empty.")
    return "Quantity went to 2, then the item was removed and the cart is empty"


@case("TC-O13", "Type 'darko' in Search", "Only matching products are shown")
def _(d):
    open_order(d)
    type_in(d, "input-search", "darko")
    names = [c.text for c in css(d, ".product-card h3")]
    check(names == ["Iced Don Darko"], f"shown: {names}")
    return f"Shown: {names}"


@case("TC-O14", "Search for a product that does not exist ('zzz')", "'No products found.' is shown")
def _(d):
    open_order(d)
    type_in(d, "input-search", "zzz")
    see(d, "No products found.")
    return "'No products found.' is shown"


@case("TC-O15", "Click ✕ (clear search) after searching", "Search box empties and all products return")
def _(d):
    open_order(d)
    type_in(d, "input-search", "zzz")
    click(d, "btn-search-clear")
    check(value(d, "input-search") == "", "search box not empty")
    n = len(css(d, ".product-card"))
    check(n == 6, f"{n} products shown")
    return "Search box cleared, 6 products shown again"


@case("TC-O16", "Click X CANCEL ORDER, then choose Cancel in the dialog", "Cart is kept")
def _(d):
    open_order(d)
    add_item(d, 1)
    click(d, "btn-cancel-order")
    text = alert(d, accept=False)
    time.sleep(0.5)
    check(len(cart_rows(d)) == 1, "cart was cleared")
    return f"Dialog '{text}' dismissed, cart kept its item"


@case("TC-O17", "Click X CANCEL ORDER, then choose OK in the dialog", "Cart is emptied")
def _(d):
    open_order(d)
    add_item(d, 1)
    click(d, "btn-cancel-order")
    alert(d, accept=True)
    see(d, "Your cart is empty.")
    check(not storage(d, "cart"), "items still saved in localStorage")
    return "Cart emptied, no items left in storage"


@case("TC-O18", "Reload the page with items in the cart", "Cart is still there after reload")
def _(d):
    open_order(d)
    add_item(d, 1)
    d.refresh()
    log("Reload the page")
    shown(d, "btn-cart-add-1-Small")
    return "Cart item is still shown after reload"


@case("TC-O19", "Click PROCEED TO CHECKOUT", "Checkout screen opens")
def _(d):
    open_order(d)
    add_item(d, 1)
    click(d, "btn-checkout")
    shown(d, "btn-place-order")
    return "Checkout screen opened"


@case("TC-O20", "Click Wallet & Reward", "Wallet screen opens")
def _(d):
    open_order(d)
    click(d, "btn-wallet")
    shown(d, "btn-top-up")
    return "Wallet screen opened"


run_all(TS, MODULE, SCENARIO)
