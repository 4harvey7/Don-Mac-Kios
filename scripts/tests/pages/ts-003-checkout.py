"""TS-003: Checkout - payment methods, rewards, and every payment flow up to the receipt.

Every case starts with 1x Small Iced Don Darko (₱39.00, 2 pts) in the cart and the default wallet
(₱250.00, 120 pts). Payment flows are simulated with timers, so some cases wait several seconds.
"""
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from common import *  # noqa: E402,F403

TS = "TS003"
MODULE = "Checkout Module"
SCENARIO = "Pay for the order with each payment method and rewards, up to the receipt"
FLOW = 15  # seconds to wait for a simulated payment step


def finish_receipt(d, paid_with):
    see(d, "Thank you!!", FLOW)
    see(d, f"Paid with: {paid_with}")
    shown(d, "btn-new-order")


@case("TC-C01", "Open checkout with 1x Iced Don Darko", "Order summary lists the item and Total - ₱39.00")
def _(d):
    go_checkout(d)
    see(d, "1x Iced Don Darko")
    see(d, "Total - ₱39.00")
    return "Summary shows 1x Iced Don Darko, Total - ₱39.00"


@case("TC-C02", "Click each payment method (Wallet, E-Wallet, Cash, Card)", "Clicked method becomes the selected one")
def _(d):
    go_checkout(d)
    check(has_class(d, "btn-method-wallet", "active"), "Wallet is not selected by default")
    for m in ("ewallet", "cash", "card", "wallet"):
        click(d, f"btn-method-{m}")
        check(has_class(d, f"btn-method-{m}", "active"), f"{m} is not selected")
    return "Wallet selected by default; each clicked method became selected"


@case("TC-C03", "Click ← BACK TO MENU", "Order screen opens with the cart kept")
def _(d):
    go_checkout(d)
    click(d, "btn-back-to-menu")
    shown(d, "btn-cart-add-1-Small")
    return "Order screen opened, cart item still there"


@case("TC-C04", "Click X CANCEL ORDER, then Cancel in the dialog", "User stays on checkout")
def _(d):
    go_checkout(d)
    click(d, "btn-checkout-cancel-order")
    alert(d, accept=False)
    time.sleep(0.5)
    shown(d, "btn-place-order")
    return "Dialog dismissed, still on checkout"


@case("TC-C05", "Click X CANCEL ORDER, then OK in the dialog", "Order is cancelled, user is logged out to the home screen")
def _(d):
    go_checkout(d)
    click(d, "btn-checkout-cancel-order")
    alert(d, accept=True)
    shown(d, "btn-order-now")
    check(storage(d, "cart") is None and storage(d, "user") is None, "cart or user still saved")
    return "Home screen shown, cart and login session cleared"


@case("TC-C06", "Open 'Have a reward?' with only a coffee in the cart", "Free Pastry is disabled with a reason; CANCEL closes the window")
def _(d):
    go_checkout(d)
    click(d, "btn-open-rewards")
    check(not find(d, "btn-reward-free-pastry").is_enabled(), "Free Pastry is enabled")
    see(d, "Add a pastry to use this")
    click(d, "btn-reward-cancel")
    gone(d, "btn-reward-apply", "the Apply a Reward window")
    return "Free Pastry disabled ('Add a pastry to use this'); CANCEL closed the window"


@case("TC-C07", "Apply the ₱20 Off reward, then click Remove", "Total becomes ₱19.00, then back to ₱39.00")
def _(d):
    go_checkout(d)
    click(d, "btn-open-rewards")
    click(d, "btn-reward-20-off")
    see(d, "New Total: ₱19.00")
    click(d, "btn-reward-apply")
    see(d, "₱20 Off applied")
    see(d, "Total - ₱19.00")
    click(d, "btn-remove-reward")
    see(d, "Total - ₱39.00")
    return "With reward Total - ₱19.00; after Remove Total - ₱39.00"


@case("TC-C08", "Apply Free Iced Coffee and confirm the free order", "No payment needed; 'Order Confirmed!' then the receipt")
def _(d):
    go_checkout(d)
    click(d, "btn-open-rewards")
    click(d, "btn-reward-free-iced-coffee")
    click(d, "btn-reward-apply")
    see(d, "Your reward covers the whole order. No payment needed.")
    click(d, "btn-place-order")
    see(d, "Order Confirmed!")
    finish_receipt(d, "Reward (no payment needed)")
    see(d, "Points used: -100 pts")
    return "Order confirmed for free, receipt shows 'Points used: -100 pts'"


@case("TC-C09", "Pay with Don Mac Wallet, then click START NEW ORDER", "Balance drops to ₱211.00, receipt shown, new order starts with an empty cart")
def _(d):
    go_checkout(d)
    click(d, "btn-place-order")
    see(d, "Payment Received!")
    finish_receipt(d, "Don Mac Wallet")
    see(d, "New Wallet Balance : ₱211.00")
    check(storage(d, "wallet")["balance"] == 211, "saved wallet balance is wrong")
    click(d, "btn-new-order")
    see(d, "Your cart is empty.")
    return "Paid ₱39.00 from wallet, new balance ₱211.00, new order started with an empty cart"


@case("TC-C10", "Pay with Don Mac Wallet when the balance is too low (₱10)", "Alert 'Insufficient wallet balance'")
def _(d):
    go_checkout(d, wallet={**DEFAULT_WALLET, "balance": 10})
    click(d, "btn-place-order")
    text = alert(d)
    check("Insufficient wallet balance" in text, f"alert said '{text}'")
    shown(d, "btn-place-order")
    return f"Alert shown: '{text}'"


@case("TC-C11", "Pay with E-Wallet: choose Maya, SHOW QR CODE, wait for payment", "QR for Maya is shown, then payment is received and the receipt says Maya")
def _(d):
    go_checkout(d)
    click(d, "btn-method-ewallet")
    click(d, "btn-place-order")
    click(d, "btn-ewallet-maya")
    check(has_class(d, "btn-ewallet-maya", "active"), "Maya is not selected")
    click(d, "btn-show-qr")
    see(d, "Scan to pay in Maya")
    see(d, "QR Expire in")
    see(d, "Payment Received!", FLOW)
    finish_receipt(d, "Maya")
    see(d, "New Wallet Balance : ₱250.00")
    return "Maya QR shown, payment received, receipt 'Paid with: Maya', wallet untouched"


@case("TC-C12", "E-Wallet screen: click GCash, then BACK", "GCash is selectable; BACK returns to payment selection")
def _(d):
    go_checkout(d)
    click(d, "btn-method-ewallet")
    click(d, "btn-place-order")
    click(d, "btn-ewallet-gcash")
    check(has_class(d, "btn-ewallet-gcash", "active"), "GCash is not selected")
    click(d, "btn-ewallet-back")
    shown(d, "btn-place-order")
    return "GCash selected; BACK returned to payment selection"


@case("TC-C13", "QR screen: click CANCEL PAYMENT", "Returns to payment selection without paying")
def _(d):
    go_checkout(d)
    click(d, "btn-method-ewallet")
    click(d, "btn-place-order")
    click(d, "btn-show-qr")
    click(d, "btn-cancel-payment")
    shown(d, "btn-place-order")
    time.sleep(6)  # longer than the simulated QR payment: it must not complete after cancelling
    check(css(d, "#btn-new-order") == [], "payment completed after cancel")
    return "Returned to payment selection; no payment happened after cancelling"


@case("TC-C14", "Pay at Counter (Cash) and wait for the cashier", "Order number shown, then 'Cash Payment Received!' and the receipt")
def _(d):
    go_checkout(d)
    click(d, "btn-method-cash")
    click(d, "btn-place-order")
    see(d, "Please proceed to the counter")
    see(d, "Your Order Number")
    see(d, "Cash Payment Received!", FLOW)
    finish_receipt(d, "Pay at Counter")
    return "Counter screen with order number, then cash received and receipt shown"


@case("TC-C15", "Counter screen: click CANCEL PAYMENT", "Returns to payment selection")
def _(d):
    go_checkout(d)
    click(d, "btn-method-cash")
    click(d, "btn-place-order")
    click(d, "btn-cancel-payment")
    shown(d, "btn-place-order")
    return "Returned to payment selection"


@case("TC-C16", "Pay with Credit / Debit Card and wait", "Card prompt, 'Processing Payment', 'Payment Approve!', then the receipt")
def _(d):
    go_checkout(d)
    click(d, "btn-method-card")
    click(d, "btn-place-order")
    see(d, "Insert, tap, or swipe your card")
    see(d, "Processing Payment", FLOW)
    see(d, "Payment Approve!", FLOW)
    finish_receipt(d, "Credit / Debit Card")
    return "Card prompt, processing, approved, receipt 'Paid with: Credit / Debit Card'"


@case("TC-C17", "Card screen: click CANCEL PAYMENT", "Returns to payment selection")
def _(d):
    go_checkout(d)
    click(d, "btn-method-card")
    click(d, "btn-place-order")
    click(d, "btn-cancel-payment")
    shown(d, "btn-place-order")
    return "Returned to payment selection"


run_all(TS, MODULE, SCENARIO)
