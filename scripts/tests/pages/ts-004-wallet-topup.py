"""TS-004: Wallet & Reward screen and the Top Up flows.

Every case starts logged in with the default wallet (₱250.00, 120 pts, 14 stamps).
"""
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from common import *  # noqa: E402,F403

TS = "TS004"
MODULE = "Wallet Module"
SCENARIO = "View the Don Mac wallet and rewards, and top up the balance"
FLOW = 15  # seconds to wait for a simulated payment step


def open_wallet(d, wallet=None):
    reset(d, user=STUDENT, wallet=wallet)
    click(d, "btn-wallet")
    shown(d, "btn-top-up")


def open_top_up(d):
    open_wallet(d)
    click(d, "btn-top-up")
    see(d, "Top Up Wallet")


@case("TC-W01", "Open Wallet & Reward", "Shows the student, balance ₱250.00, 120 pts and 14 stamps")
def _(d):
    open_wallet(d)
    see(d, f"Hi, {STUDENT['id']}!")
    see(d, "₱250.00")
    see(d, "Your Points: 120 pts")
    stamps = len(css(d, ".wl-stamp.on"))
    check(stamps == 14, f"{stamps} stamps shown")
    return "Greeting, ₱250.00 balance, 120 pts and 14 stamps shown"


@case("TC-W02", "Click ←-Back to Menu", "Order screen opens")
def _(d):
    open_wallet(d)
    click(d, "btn-wallet-back")
    shown(d, "btn-wallet")
    return "Order screen opened"


@case("TC-W03", "Click REDEEM on each reward with 120 pts", "Each shows how to use it at checkout")
def _(d):
    open_wallet(d)
    for reward, name in (("free-pastry", "Free Pastry"), ("free-iced-coffee", "Free Iced Coffee"), ("20-off", "₱20 Off")):
        click(d, f"btn-redeem-{reward}")
        see(d, f'{name}: tap "Have a reward?" at checkout to use it.')
    return "All three REDEEM buttons showed the 'use it at checkout' message"


@case("TC-W04", "Open the wallet with only 30 pts", "All REDEEM buttons are disabled")
def _(d):
    open_wallet(d, wallet={**DEFAULT_WALLET, "points": 30})
    for reward in ("free-pastry", "free-iced-coffee", "20-off"):
        check(not find(d, f"btn-redeem-{reward}").is_enabled(), f"{reward} is enabled")
    return "All REDEEM buttons are disabled"


@case("TC-W05", "Click TOP UP, then each amount (₱100, ₱200, ₱500, ₱1000)", "Clicked amount is selected and points update (1 pt per ₱10)")
def _(d):
    open_top_up(d)
    check(has_class(d, "btn-amount-200", "co-primary"), "₱200 is not the default")
    for amount in (100, 200, 500, 1000):
        click(d, f"btn-amount-{amount}")
        check(has_class(d, f"btn-amount-{amount}", "co-primary"), f"₱{amount} not selected")
        see(d, f"Valid Points - {amount // 10} pts")
    return "₱200 default; each amount became selected with the right points"


@case("TC-W06", "Top Up screen: click CANCEL", "Returns to the wallet")
def _(d):
    open_top_up(d)
    click(d, "btn-topup-cancel")
    shown(d, "btn-top-up")
    return "Wallet screen shown"


@case("TC-W07", "PAY WITH GCASH/MAYA: choose Maya, then BACK", "Maya is selectable; BACK returns to the amounts")
def _(d):
    open_top_up(d)
    click(d, "btn-topup-pay-ewallet")
    see(d, "Top Up With E-Wallet")
    click(d, "btn-topup-ewallet-maya")
    check(has_class(d, "btn-topup-ewallet-maya", "active"), "Maya is not selected")
    click(d, "btn-topup-ewallet-gcash")
    check(has_class(d, "btn-topup-ewallet-gcash", "active"), "GCash is not selected")
    click(d, "btn-topup-back")
    see(d, "Top Up Wallet")
    return "Maya and GCash selectable; BACK returned to the amounts"


@case("TC-W08", "Top up ₱500 with GCash: GENERATE QR, wait, click DONE", "Balance becomes ₱750.00, +50 pts, message and transaction shown")
def _(d):
    open_top_up(d)
    click(d, "btn-amount-500")
    click(d, "btn-topup-pay-ewallet")
    click(d, "btn-generate-qr")
    see(d, "Top up in GCash")
    see(d, "Money Received!", FLOW)
    see(d, "Top Up Successful", FLOW)
    see(d, "New Balance: ₱750.00")
    see(d, "+50 points earned")
    click(d, "btn-topup-done")
    see(d, "Top up of ₱500.00 successful!")
    see(d, "₱750.00")
    see(d, "Top up (GCash)")
    return "Balance ₱750.00, +50 pts, success message and 'Top up (GCash)' transaction shown"


@case("TC-W09", "QR screen: click CANCEL PAYMENT", "Returns to the amounts and the wallet is not credited")
def _(d):
    open_top_up(d)
    click(d, "btn-topup-pay-ewallet")
    click(d, "btn-generate-qr")
    click(d, "btn-topup-cancel-payment")
    see(d, "Top Up Wallet")
    time.sleep(6)  # longer than the simulated QR payment: it must not credit after cancelling
    check(storage(d, "wallet") is None, "wallet was credited after cancelling")
    return "Returned to the amounts; wallet was not credited"


@case("TC-W10", "Top up ₱1000 at the counter (cash) and wait", "Reference number shown, then balance becomes ₱1250.00")
def _(d):
    open_top_up(d)
    click(d, "btn-amount-1000")
    click(d, "btn-topup-pay-cash")
    see(d, "Top Up Reference")
    see(d, "TU-")
    see(d, "Top Up Successful", FLOW * 2)
    see(d, "New Balance: ₱1250.00")
    click(d, "btn-topup-done")
    see(d, "Top up (Cash)")
    return "Reference shown, balance ₱1250.00, 'Top up (Cash)' transaction shown"


@case("TC-W11", "Counter screen: click CANCEL PAYMENT", "Returns to the amounts")
def _(d):
    open_top_up(d)
    click(d, "btn-topup-pay-cash")
    click(d, "btn-topup-cancel-payment")
    see(d, "Top Up Wallet")
    return "Returned to the amounts"


run_all(TS, MODULE, SCENARIO)
