# Selenium tests (Don Mac Kiosk)

Clicks every button and types into every input in Microsoft Edge, then writes the results into
`report/test-execution-report.xlsx` in the class template style:

- **Test Execution Result-<Module>** sheet: one row per test case (Pass = green, Fail = red).
  The Location column links to the test case's own sheet.
- **One sheet per test case** (TC-L01, TC-O01, ...): numbered test steps with Pass/Fail per step,
  pre-conditions, test data, post conditions, expected and actual result, and a screenshot
  under "Attached Evidence of Actual Result".

Steps and test data are recorded automatically from what the test clicks and types.
Screenshots are taken at the kiosk size 539 x 1285 (`VIEWPORT` in `tests/common.py`).
Change `PROJECT`, `CREATED_BY` and `EXECUTED_BY` at the top of `report/update_report.py`.

## Run

1. Once: `pip install -r scripts/requirements.txt`
2. Start the app: `npm run dev` (must be on http://localhost:5173)
3. **Close the Excel file** (it cannot be saved while open), then run one module at a time:

```
python scripts/tests/pages/ts-001-home-login.py      # TS001 Log In Module, 16 cases
python scripts/tests/pages/ts-002-order.py           # TS002 Ordering Module, 20 cases
python scripts/tests/pages/ts-003-checkout.py        # TS003 Checkout Module, 17 cases, ~2 min
python scripts/tests/pages/ts-004-wallet-topup.py    # TS004 Wallet Module, 11 cases
```

Re-running a module replaces only that module's sheets.

## Add a test case

In a page file, add a function with `@case("TC-L17", "what you do", "what should happen")`.
Use the helpers from `tests/common.py` (`click`, `type_in`, `see`, `shown`, `alert`, ...) so each action
becomes a test step. Return the actual result text; raise (or use `check(...)`) to make it Fail.
Buttons and inputs are found by their `id` (e.g. `btn-checkout`, `input-search`).
