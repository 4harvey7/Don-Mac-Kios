"""TS-001: Home screen, Log in, Sign up and the on-screen keypad."""
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from common import *  # noqa: E402,F403

TS = "TS001"
MODULE = "Log In Module"
SCENARIO = "Open the kiosk, log in or sign up as a CTU student using the screen and the on-screen keypad"


def open_login(d):
    reset(d)
    click(d, "btn-order-now")
    shown(d, "input-student-number")


def sign_up(d, number, password, confirm):
    open_login(d)
    click(d, "btn-go-signup")
    type_in(d, "input-signup-student-number", number)
    type_in(d, "input-signup-password", password)
    type_in(d, "input-signup-confirm", confirm)
    click(d, "btn-signup")


def log_out_keep_accounts(d):
    """Drop the saved session but keep registered accounts, then reload."""
    d.execute_script("localStorage.removeItem('user')")
    d.refresh()
    log("Log out (keep the registered accounts) and reload the page")


@case("TC-L01", "Click 'Order Now' on the home screen", "Login screen is shown")
def _(d):
    open_login(d)
    return "Login screen is shown with the student number field"


@case("TC-L02", "Click '← BACK' on the login screen", "Returns to the home screen")
def _(d):
    open_login(d)
    click(d, "btn-back-home")
    shown(d, "btn-order-now")
    return "Home screen with 'Order Now' is shown"


@case("TC-L03", "Press keypad keys 0-9 with Student Number focused", "Student Number shows 0123456789")
def _(d):
    open_login(d)
    click(d, "input-student-number")
    for n in range(10):
        click(d, f"btn-key-{n}")
    got = value(d, "input-student-number")
    check(got == "0123456789", f"Student Number is '{got}'")
    return f"Student Number shows '{got}'"


@case("TC-L04", "Press keypad Backspace, then Clear", "Backspace removes the last digit, Clear empties the field")
def _(d):
    open_login(d)
    for n in (1, 2, 3):
        click(d, f"btn-key-{n}")
    click(d, "btn-key-backspace")
    after_back = value(d, "input-student-number")
    click(d, "btn-key-clear")
    after_clear = value(d, "input-student-number")
    check(after_back == "12" and after_clear == "", f"after Backspace '{after_back}', after Clear '{after_clear}'")
    return "Backspace left '12', Clear left an empty field"


@case("TC-L05", "Focus Password and press keypad keys 5, 6", "Keypad types into Password, not Student Number")
def _(d):
    open_login(d)
    click(d, "input-password")
    click(d, "btn-key-5")
    click(d, "btn-key-6")
    pw, sn = value(d, "input-password"), value(d, "input-student-number")
    check(pw == "56" and sn == "", f"Password '{pw}', Student Number '{sn}'")
    return "Password field received '56', Student Number stayed empty"


@case("TC-L06", "Type letters into Student Number ('12ab34')", "Only digits are kept (1234)")
def _(d):
    open_login(d)
    type_in(d, "input-student-number", "12ab34")
    got = value(d, "input-student-number")
    check(got == "1234", f"Student Number is '{got}'")
    return "Letters were removed, field shows '1234'"


@case("TC-L07", "Click LOG IN with empty fields", "Login is blocked, user stays on the login screen")
def _(d):
    open_login(d)
    click(d, "btn-login")
    time.sleep(1)
    shown(d, "input-student-number")
    check(not css(d, "#btn-wallet"), "order screen was opened")
    return "Form was not submitted, still on the login screen"


@case("TC-L08", "Log in with an unregistered student number", "Alert 'Invalid student number or password'")
def _(d):
    open_login(d)
    type_in(d, "input-student-number", "99999999")
    type_in(d, "input-password", "pass1234")
    click(d, "btn-login")
    text = alert(d)
    check("Invalid student number or password" in text, f"alert said '{text}'")
    shown(d, "input-student-number")
    return f"Alert shown: '{text}', user stayed on the login screen"


@case("TC-L09", "Click 'NEW HERE? SIGN UP'", "Sign up form is shown")
def _(d):
    open_login(d)
    click(d, "btn-go-signup")
    shown(d, "input-signup-confirm")
    return "Sign up form with Confirm Password is shown"


@case("TC-L10", "Click '← BACK TO LOG IN' on the sign up form", "Login form is shown again")
def _(d):
    open_login(d)
    click(d, "btn-go-signup")
    click(d, "btn-back-to-login")
    shown(d, "input-student-number")
    return "Login form is shown"


@case("TC-L11", "Sign up form: focus Confirm Password and use the keypad", "Keypad types into Confirm Password")
def _(d):
    open_login(d)
    click(d, "btn-go-signup")
    click(d, "input-signup-confirm")
    click(d, "btn-key-7")
    click(d, "btn-key-8")
    got = value(d, "input-signup-confirm")
    check(got == "78", f"Confirm Password is '{got}'")
    return "Confirm Password received '78'"


@case("TC-L12", "Sign up with passwords that do not match", "Alert 'Passwords do not match.'")
def _(d):
    sign_up(d, "20230001", "pass1234", "pass9999")
    text = alert(d)
    check("Passwords do not match" in text, f"alert said '{text}'")
    return f"Alert shown: '{text}'"


@case("TC-L13", "Sign up with a new student number and matching passwords", "Account is created and the order screen opens")
def _(d):
    sign_up(d, "20230002", "pass1234", "pass1234")
    shown(d, "btn-wallet")
    return "Account created, user was taken to the order screen"


@case("TC-L14", "Sign up with a student number that is already registered", "Alert 'That student number is already registered.'")
def _(d):
    sign_up(d, "20230003", "pass1234", "pass1234")
    shown(d, "btn-wallet")
    log_out_keep_accounts(d)
    click(d, "btn-order-now")
    click(d, "btn-go-signup")
    type_in(d, "input-signup-student-number", "20230003")
    type_in(d, "input-signup-password", "other123")
    type_in(d, "input-signup-confirm", "other123")
    click(d, "btn-signup")
    text = alert(d)
    check("already registered" in text, f"alert said '{text}'")
    return f"Alert shown: '{text}'"


@case("TC-L15", "Log in with a registered student number and correct password", "Order screen opens")
def _(d):
    sign_up(d, "20230004", "pass1234", "pass1234")
    shown(d, "btn-wallet")
    log_out_keep_accounts(d)
    click(d, "btn-order-now")
    type_in(d, "input-student-number", "20230004")
    type_in(d, "input-password", "pass1234")
    click(d, "btn-login")
    shown(d, "btn-wallet")
    return "User logged in and the order screen opened"


@case("TC-L16", "Log in with a registered student number and wrong password", "Alert 'Invalid student number or password'")
def _(d):
    sign_up(d, "20230005", "pass1234", "pass1234")
    shown(d, "btn-wallet")
    log_out_keep_accounts(d)
    click(d, "btn-order-now")
    type_in(d, "input-student-number", "20230005")
    type_in(d, "input-password", "wrongpass")
    click(d, "btn-login")
    text = alert(d)
    check("Invalid student number or password" in text, f"alert said '{text}'")
    return f"Alert shown: '{text}', login was rejected"


run_all(TS, MODULE, SCENARIO)
