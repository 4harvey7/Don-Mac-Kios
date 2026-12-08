"""Write one module's automated test results into test-execution-report.xlsx (class template style).

Per module:
  - a 'Test Execution Result-<Module>' sheet: one row per test case, Location links to its sheet
  - one sheet per test case (e.g. TC-L01): steps, pre-conditions, test data, post conditions,
    expected/actual result, and a screenshot under 'Attached Evidence of Actual Result'
Re-running a module replaces only that module's sheets; other modules stay as they are.
"""
from io import BytesIO
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.drawing.image import Image
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.hyperlink import Hyperlink

REPORT = Path(__file__).with_name("test-execution-report.xlsx")
PROJECT = "Don Mac Kiosk: A Self-Ordering Kiosk for Don Macchiatos"
CREATED_BY = "Team Idiots"
EXECUTED_BY = "Selenium Automation"

HEAD_FILL = PatternFill("solid", fgColor="9BC2E6")  # the template's "Blue, Accent 5, Lighter 40%"
STATUS_FILL = {"Pass": PatternFill("solid", fgColor="C6EFCE"), "Fail": PatternFill("solid", fgColor="FFC7CE")}
THIN = Side(style="thin")
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
HEAD_FONT = Font(name="Calibri", size=10)
BODY_FONT = Font(name="Calibri", size=11)
LINK_FONT = Font(name="Calibri", size=11, color="0000FF", underline="single")
LEFT = Alignment(wrap_text=True, vertical="center")
CENTER = Alignment(wrap_text=True, vertical="center", horizontal="center")

SUMMARY_HEADER_ROW = 5
SUMMARY_COLS = [("Test Scenario ID", 13.3), ("Test Scenario Description", 31.9), ("Test Case ID", 12),
                ("Test Case Description", 34), ("Actual Result", 47.4), ("Status (pass/fail)", 11),
                ("Executed by", 18.2), ("Location", 11), ("Executed Date", 19), ("Comments ( if any )", 35)]
DETAIL_HEADER_ROW = 7
DETAIL_COLS = [("Test Steps", 42), ("Pre-conditions", 22), ("Test Data", 26.7), ("Post Conditions", 28),
               ("Expected Result", 28), ("Actual Result", 13)]
EVIDENCE_COL = "G"  # screenshot box starts here and is widened to fit the picture
EVIDENCE_SCALE = 0.5  # the 539 x 1285 portrait kiosk screenshot is shown at 50%, like DevTools' 50% zoom
EVIDENCE_MAX_W = 640  # px; wider (landscape) screenshots are shrunk to this width
DEFAULT_COL_PX = 64  # Excel's default column width (8.43 chars)
STEP_ROW_PT = 32


def cell(ws, coord, value, head=False, center=False, fill=None):
    c = ws[coord]
    c.value = value
    c.font = HEAD_FONT if head else BODY_FONT
    c.fill = fill or (HEAD_FILL if head else PatternFill())
    c.border = BOX
    c.alignment = CENTER if center else LEFT
    return c


def merged(ws, first, last, value, **style):
    """Style every cell of the range (so the border is drawn all round), then merge it."""
    for row in ws[f"{first}:{last}"]:
        for c in row:
            cell(ws, c.coordinate, None, **style)
    cell(ws, first, value, **style)
    ws.merge_cells(f"{first}:{last}")


def info_block(ws, rows, last_col):
    for r, (label, value) in enumerate(rows, start=1):
        cell(ws, f"A{r}", label, head=True)
        merged(ws, f"B{r}", f"{last_col}{r}", value, head=True)
        ws.row_dimensions[r].height = 22.5


def write_case_sheet(ws, module, r):
    info_block(ws, [("Project Name:", PROJECT), ("Module Name:", module), ("Test Case ID:", r["tc"]),
                    ("Test Case Description:", r["description"]), ("Test Result:", r["status"])], "F")
    ws["B5"].fill = STATUS_FILL[r["status"]]
    for i, (name, width) in enumerate(DETAIL_COLS):
        col = "ABCDEF"[i]
        cell(ws, f"{col}{DETAIL_HEADER_ROW}", name, head=True, center=True)
        ws.column_dimensions[col].width = width
    img, last_col = None, "K"
    if r["png"]:
        img = Image(BytesIO(r["png"]))  # full-resolution picture, displayed smaller
        scale = min(EVIDENCE_SCALE, EVIDENCE_MAX_W / img.width)
        img.width, img.height = round(img.width * scale), round(img.height * scale)
        last_col = get_column_letter(6 + -(-(img.width + 10) // DEFAULT_COL_PX))  # G + enough columns for the picture
    merged(ws, f"{EVIDENCE_COL}{DETAIL_HEADER_ROW}", f"{last_col}{DETAIL_HEADER_ROW}", "Attached Evidence of Actual Result", head=True, center=True)

    first = DETAIL_HEADER_ROW + 1
    last = first + max(len(r["steps"]), 1) - 1
    for n, (text, status) in enumerate(r["steps"], start=1):
        row = first + n - 1
        cell(ws, f"A{row}", f"{n}. {text}")
        cell(ws, f"F{row}", status, center=True, fill=STATUS_FILL[status])
        ws.row_dimensions[row].height = STEP_ROW_PT
    for col, value in (("B", r["pre"]), ("C", r["data"]), ("D", r["post"]), ("E", r["expected"])):
        merged(ws, f"{col}{first}", f"{col}{last}", value)

    end = last
    if img:
        ws.add_image(img, f"{EVIDENCE_COL}{first}")
        # grow the evidence box below the steps until the picture fits (step rows 32pt, others 20 px)
        uncovered = img.height + 10 - (last - first + 1) * STEP_ROW_PT * 4 / 3
        end += max(0, -(-int(uncovered) // 20))
    merged(ws, f"{EVIDENCE_COL}{first}", f"{last_col}{end}", None)


def write_module(ts, module, scenario, results, path=REPORT):
    """results: list of dicts with tc, description, expected, actual, status ('Pass'/'Fail'),
    comment, steps [(text, status)], pre, data, post, png (bytes or None), date."""
    if Path(path).exists():
        wb = load_workbook(path)
    else:
        wb = Workbook()
        wb.remove(wb.active)

    title = f"Test Execution Result-{module.removesuffix(' Module')}"[:31]  # Excel sheet names max 31 chars
    pos = len(wb.sheetnames)
    if title in wb.sheetnames:  # replace this module's old sheets in place
        old = wb[title]
        pos = wb.sheetnames.index(title)
        for (tc,) in old.iter_rows(min_row=SUMMARY_HEADER_ROW + 1, min_col=3, max_col=3, values_only=True):
            if tc in wb.sheetnames:
                wb.remove(wb[tc])
        wb.remove(old)

    ws = wb.create_sheet(title, pos)
    info_block(ws, [("Project Name:", PROJECT), ("Module Name:", module), ("Created By:", CREATED_BY)], "E")
    for i, (name, width) in enumerate(SUMMARY_COLS, start=1):
        c = cell(ws, ws.cell(SUMMARY_HEADER_ROW, i).coordinate, name, head=True, center=True)
        ws.column_dimensions[c.column_letter].width = width
    for row, r in enumerate(results, start=SUMMARY_HEADER_ROW + 1):
        values = [ts, scenario, r["tc"], r["description"], r["actual"], r["status"], EXECUTED_BY,
                  r["tc"], r["date"], r["comment"]]
        for i, v in enumerate(values, start=1):
            cell(ws, ws.cell(row, i).coordinate, v, center=i in (1, 3, 6, 8, 9))
        ws.cell(row, 6).fill = STATUS_FILL[r["status"]]
        link = ws.cell(row, 8)
        link.hyperlink = Hyperlink(ref=link.coordinate, location=f"'{r['tc']}'!A1")
        link.font = LINK_FONT

    for i, r in enumerate(results, start=1):
        write_case_sheet(wb.create_sheet(r["tc"], pos + i), module, r)

    try:
        wb.save(path)
    except PermissionError:
        raise SystemExit(f"Cannot save {path}: close it in Excel and run again.")


if __name__ == "__main__":  # self-check: python update_report.py
    import tempfile

    def result(tc, status):
        return dict(tc=tc, description="d", expected="e", actual="a", status=status, comment="", pre="p",
                    data="None", post="po", png=None, date="2026-01-01 00:00:00",
                    steps=[("Open the kiosk", "Pass"), ("Click OK", status)])

    tmp = Path(tempfile.mkdtemp()) / "check.xlsx"
    write_module("TS001", "Mod A", "s", [result("TC-A01", "Pass"), result("TC-A02", "Fail")], path=tmp)
    write_module("TS002", "Mod B", "s", [result("TC-B01", "Pass")], path=tmp)
    write_module("TS001", "Mod A", "s", [result("TC-A01", "Fail")], path=tmp)  # re-run replaces in place
    wb = load_workbook(tmp)
    assert wb.sheetnames == ["Test Execution Result-Mod A", "TC-A01", "Test Execution Result-Mod B", "TC-B01"], wb.sheetnames
    assert wb["TC-A01"]["B5"].value == "Fail" and wb["TC-A01"]["A9"].value == "2. Click OK"
    assert wb["Test Execution Result-Mod A"]["H6"].hyperlink.location == "'TC-A01'!A1"

    from PIL import Image as Picture  # evidence box fits a portrait (50%) and a landscape (640 px wide) screenshot

    def png(w, h):
        out = BytesIO()
        Picture.new("RGB", (w, h)).save(out, "PNG")
        return out.getvalue()

    write_module("TS003", "Mod C", "s", [dict(result("TC-C01", "Pass"), png=png(539, 1285)),
                                         dict(result("TC-C02", "Pass"), png=png(1536, 864))], path=tmp)
    wb = load_workbook(tmp)
    boxes = {tc: {str(m) for m in wb[tc].merged_cells.ranges} for tc in ("TC-C01", "TC-C02")}
    assert "G7:K7" in boxes["TC-C01"] and "G7:Q7" in boxes["TC-C02"], boxes
    print("update_report OK")
