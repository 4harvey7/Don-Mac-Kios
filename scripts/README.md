# Selenium tests (Don Mac Kiosk)

Clicks every button and types into every input in Microsoft Edge, then writes the results into
`report/test-execution-report.xlsx` in the class template style:

- **Test Execution Result-<Module>** sheet: one row per test case (Pass = green, Fail = red).
  The Location column links to the test case's own sheet.
- **One sheet per test case** (TC-L01, TC-O01, ...): numbered test steps with Pass/Fail per step,
  pre-conditions, test data, post conditions, expected and actual result, and a screenshot
  under "Attached Evidence of Actual Result".

Steps and test data are recorded automatically from what the test clicks and types.
Screenshots follow your screen (`pick_viewport` in `tests/common.py`):

- **Portrait screen** → kiosk size 539 x 1285, shown at 50% in Excel.
- **Landscape screen** → your screen's size (e.g. 1536 x 864 for 1920 x 1080 at 125% scaling), shown 640 px wide in Excel.
- Force one by adding `portrait` or `landscape` at the end of the command.

The first line of output says which one is used, e.g. `Screenshots: 1536 x 864 (landscape)`.
Change `PROJECT`, `CREATED_BY` and `EXECUTED_BY` at the top of `report/update_report.py`.

## Run

Run these from the project folder (`Don-Mac`), in a terminal (VS Code: Terminal → New Terminal).

1. Once: `pip install -r scripts/requirements.txt`
2. Start the app in its own terminal and leave it running: `npm run dev` (must be on http://localhost:5173)
3. **Close the Excel file** (it cannot be saved while open), then in a second terminal run one module at a time.
   An Edge window opens and clicks through the kiosk by itself; don't touch it until the module finishes.

**Run everything with one command** (all 4 modules, about 5 minutes):

```
python scripts/tests/run-all.py
```

Or one module at a time:

```
python scripts/tests/pages/ts-001-home-login.py      # TS001 Log In Module, 16 cases
python scripts/tests/pages/ts-002-order.py           # TS002 Ordering Module, 20 cases
python scripts/tests/pages/ts-003-checkout.py        # TS003 Checkout Module, 17 cases, ~2 min
python scripts/tests/pages/ts-004-wallet-topup.py    # TS004 Wallet Module, 11 cases
```

Force an orientation (works with any module):

```
python scripts/tests/pages/ts-001-home-login.py landscape
python scripts/tests/pages/ts-001-home-login.py portrait
```

When a module finishes it prints e.g. `TS001 Log In Module: 16/16 passed. Saved to the Excel report.`;
open `scripts/report/test-execution-report.xlsx` to see the results and screenshots.

Re-running a module replaces only that module's sheets.

## Add a test case

In a page file, add a function with `@case("TC-L17", "what you do", "what should happen")`.
Use the helpers from `tests/common.py` (`click`, `type_in`, `see`, `shown`, `alert`, ...) so each action
becomes a test step. Return the actual result text; raise (or use `check(...)`) to make it Fail.
Buttons and inputs are found by their `id` (e.g. `btn-checkout`, `input-search`).
