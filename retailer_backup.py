#!/usr/bin/env python3
"""Retailer points Excel backup for SMART XEROX (stdlib only).

Shared by backup_retailers.py (nightly scheduled task) and server.py
(admin-only download). Never exports passwords/hashes/salts.
"""
import os, sqlite3, zipfile
from datetime import datetime, timedelta, timezone
from xml.sax.saxutils import escape

IST = timezone(timedelta(hours=5, minutes=30), "IST")
HEADERS = ["S.No", "Retailer / Shop Name", "Username", "Mobile",
           "Points Balance", "Status", "Created Date (IST)", "Backup Date/Time (IST)"]
WIDTHS = [8, 34, 22, 18, 16, 14, 20, 24]


def ist_now():
    return datetime.now(IST)


def fetch_retailers(db_path):
    con = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True, timeout=10)
    con.row_factory = sqlite3.Row
    try:
        rows = con.execute(
            "SELECT name, username, phone, points, active, created_at "
            "FROM users WHERE role='retailer' ORDER BY id").fetchall()
    finally:
        con.close()
    return rows


def _col(n):  # 1->A
    s = ""
    while n:
        n, r = divmod(n - 1, 26)
        s = chr(65 + r) + s
    return s


def _cell(ref, value, style):
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return f'<c r="{ref}" s="{style}"><v>{value}</v></c>'
    return (f'<c r="{ref}" s="{style}" t="inlineStr"><is><t xml:space="preserve">'
            f'{escape(str(value if value is not None else ""))}</t></is></c>')


def build_xlsx(rows, backup_dt=None):
    """rows: sqlite Row/dict with name,username,phone,points,active,created_at.
    Returns .xlsx bytes."""
    backup_dt = backup_dt or ist_now()
    stamp = backup_dt.strftime("%d-%m-%Y %I:%M %p IST")
    data = []
    total = 0
    for i, r in enumerate(rows, 1):
        created = ""
        if r["created_at"]:
            created = datetime.fromtimestamp(int(r["created_at"]), IST).strftime("%d-%m-%Y")
        total += int(r["points"] or 0)
        data.append([i, r["name"] or "", r["username"] or "", r["phone"] or "",
                     int(r["points"] or 0), "Active" if r["active"] else "Disabled",
                     created, stamp])
    # styles: 0 normal, 1 header, 2 center, 3 points bold center, 4 total, 5 disabled
    sheet_rows = []
    sheet_rows.append('<row r="1" ht="24" customHeight="1">' + "".join(
        _cell(f"{_col(j)}1", h, 1) for j, h in enumerate(HEADERS, 1)) + "</row>")
    for i, vals in enumerate(data, 2):
        styles = [2, 0, 0, 2, 3, 2 if vals[5] == "Active" else 5, 2, 2]
        sheet_rows.append(f'<row r="{i}">' + "".join(
            _cell(f"{_col(j)}{i}", v, styles[j - 1]) for j, v in enumerate(vals, 1)) + "</row>")
    tr = len(data) + 2
    sheet_rows.append(f'<row r="{tr}">' + "".join([
        _cell(f"A{tr}", "", 4), _cell(f"B{tr}", f"TOTAL  ({len(data)} retailers)", 4),
        _cell(f"C{tr}", "", 4), _cell(f"D{tr}", "", 4),
        _cell(f"E{tr}", total, 4), _cell(f"F{tr}", "", 4),
        _cell(f"G{tr}", "", 4), _cell(f"H{tr}", stamp, 4)]) + "</row>")
    cols = "".join(f'<col min="{j}" max="{j}" width="{w}" customWidth="1"/>'
                   for j, w in enumerate(WIDTHS, 1))
    last = f"H{tr}"
    sheet = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="18"/><cols>{cols}</cols>
<sheetData>{''.join(sheet_rows)}</sheetData>
<autoFilter ref="A1:H{max(1, tr - 1)}"/>
<pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>
</worksheet>'''
    styles = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF000000"/><name val="Calibri"/></font>
<font><b/><sz val="12"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFD4AF37"/><bgColor rgb="FFD4AF37"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFFF3CD"/><bgColor rgb="FFFFF3CD"/></patternFill></fill></fills>
<borders count="2"><border/><border><left style="thin"><color rgb="FFB0B0B0"/></left><right style="thin"><color rgb="FFB0B0B0"/></right><top style="thin"><color rgb="FFB0B0B0"/></top><bottom style="thin"><color rgb="FFB0B0B0"/></bottom></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="6">
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="3" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyNumberFormat="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'''
    workbook = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets><sheet name="Retailer Points" sheetId="1" r:id="rId1"/></sheets></workbook>'''
    rels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'''
    wb_rels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'''
    types = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'''
    import io
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", types)
        z.writestr("_rels/.rels", rels)
        z.writestr("xl/workbook.xml", workbook)
        z.writestr("xl/_rels/workbook.xml.rels", wb_rels)
        z.writestr("xl/worksheets/sheet1.xml", sheet)
        z.writestr("xl/styles.xml", styles)
    return buf.getvalue()


def write_backup(db_path, out_dir, backup_dt=None):
    backup_dt = backup_dt or ist_now()
    rows = fetch_retailers(db_path)
    data = build_xlsx(rows, backup_dt)
    os.makedirs(out_dir, exist_ok=True)
    name = backup_dt.strftime("retailers-points-%Y-%m-%d-%H%M.xlsx")
    path = os.path.join(out_dir, name)
    latest = os.path.join(out_dir, "retailers-points-latest.xlsx")
    for target in (path, latest):
        tmp = target + ".tmp"
        with open(tmp, "wb") as f:
            f.write(data)
        os.replace(tmp, target)
    total = sum(int(r["points"] or 0) for r in rows)
    return path, latest, len(rows), total
