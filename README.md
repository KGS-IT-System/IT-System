# KGS IT System (r31 · 2026.12.09)

Single-file IT management app for KGS (Khammany General Service), used by the IT Officer.

- `index.html`: the whole app. Open it in Chrome or Edge.
  - Every browser keeps its own copy of the data (localStorage), so the app works offline.
  - With Supabase connected, all browsers share one main database.
- `Backend/`: everything for Supabase + Google Sheet in one place. Guide: `ຄູ່ມືຕັ້ງຄ່າ_Supabase_GoogleSheet.md`.
  - `KGS_Supabase_SETUP.sql`: database, security and history.
  - `Code.gs` + `Form.html`: Google Apps Script for the QR form, a readable copy of every module, and a daily Drive backup.
- `faceid/`: face-api.js (MIT licence) and model weights. This folder must stay next to `index.html`.

## r31 changes
- Backend: `Code.gs` v2.1. The Google Sheet no longer shows cancelled records and gets no change-history (auditLog) tab; new modules get their own tabs. No Supabase SQL change. See the setup guide, section "ປ່ຽນແປງ".
- The selected / active item shows the running border all the time, with no hover needed. This covers filter and type chips, the top menu, the side menu, the language toggle, the branch selector and other selected toggles, in day and night mode.

## r30 changes
- Every button (top bar, branch/date/icon buttons, page and form buttons) gets the "border draw" hover: coloured outline, 2 bright strokes running around the border, coloured text and a soft glow. This works in day and night mode; the normal (non-hover) look is unchanged.

## r29 changes
- "IT KPI Report" (the old RPT-013 form) is removed from the menu; KPI Dashboard is the KPI page. Its data and Excel import are kept, and existing RPT-013 rows still show inside KPI Dashboard. Menu numbers stay equal to the KPI workbook sheet numbers (03 = 03_Issue_Log …).

## r28 changes (Rev.01 workbook — Phase 4: ISO 7.5)
- Change history on every record: who, when, field, old → new. It covers manual edits and Excel imports (marked "Excel import"). Open a record and press "🕘 History".
- No hard delete: "Delete" now cancels the record. A reason is required, and the record is kept with its history. Restore it from the "🗂 Cancelled (n)" button on the page.
- Document header per branch from the Rev.01 sheets (HQ / LPB / NTPC Document No., Rev.01, Effective Date, Prepared / Reviewed / Approved). It follows the branch selector.
- New page Revision History (REG-003), imported from RevisionHistoryTbl.

## r27 changes (Rev.01 workbook — Phase 3: KPI)
- KPI-02, 03, 04, 05, 07, 08, 09, 10 now use the same formulas as sheet 02a_KPI_Calc. They were checked against the workbook: all 2026 months match.
- KPI-01 and KPI-06 are manual (KPI Definition).
- KPI Dashboard has "Approve / lock KPI months". Approving a month (IT Officer / GM / CEO) freezes its values, so later log edits do not change it. Unlocking needs a reason, and every lock / unlock is kept in the history. Locking is done on "All branches".
- In a Rev.01 import, a licence Expiry Date typed as text stays text (as in Excel) and is listed in the import report. The KPI year is read from 02a_KPI_Calc.

## r26 changes (Rev.01 workbook — Phase 2)
- New pages under IT Assets (REG-003): Accessories Stock, Handover Log, Disposal Log. They are imported from AccessoriesStockTbl, HandoverLogTbl and DisposalLogTbl; re-import updates by key.
- Calculated like the Excel formulas, never typed:
  - Item Code, Qty Issued (Issue − Return from the Handover Log), Balance, Stock Status (OK / Reorder / Set Min) and Last Issued To.
  - Handover Item Kind, Description and Serial No.
  - Disposal Device, Branch and Register Status.
  - A balance table by category and branch.
- Rules:
  - A handover line has an Asset ID OR an accessory Category.
  - An On Hold asset cannot be issued, wiped or disposed without an approval.
  - The app warns when stock would go negative, and lists assets that are Disposed without a disposal record (ISO 14001).

## r25 changes (Rev.01 workbook — Phase 1)
- One upload reads the whole KGS IT Asset Register Rev.01 + KPI workbook. Tables are found by table name (Vientiane / Luang Prabang / Khammouane asset tables, the 3 licence tables, 02–07 KPI tables, 08_MR_Input).
- Views and calculated sheets are skipped on purpose (01_Dashboard, 02a_KPI_Calc, status reports, IT Eqt Summary, Spare-IT, Handover Form, Sheet1–3); calculated columns are not imported.
- Import report: per table read / new / updated / rejected (+ reason) / empty rows; skipped sheets and Phase 2 tables are listed.
- Branch 3 is now Khammouane (Asset IDs IT-NTPC-###); NTPC2 is a Location. Status "On Hold" added. Locations: Head Office, Luang Prabang, Khammouane, NTPC2, BANDOUNG OFFICE.
- IT Asset page flags data to check (placeholder Serial "1", missing or text dates, a number as user name, names written differently) without changing the data.

## r24 changes
- Software License → License Log lists computers only (Laptop / Desktop PC). Printers, monitors, tablets, phones, Synology etc. are no longer shown in the table, the cards, the attention list or the CSV export. The "Computers only / All devices" switch is removed.

## r22 changes
- The separate Branch filter row is removed. The **Location** filter row now lists the branches: All branches / Head Office (Vientiane) / Luang Prabang / NTPC2.

## r21 changes
- **Branch** filter row (All branches / Head Office (Vientiane) / Luang Prabang / NTPC2, with counts) beside Device Type, Risk Level and Location on every branch-aware page; it stays in step with the branch selector in the top bar.
- The "Branch" column header now shows in English when the language is EN.

## r20 changes
- Branches: Head Office (Vientiane), Luang Prabang, NTPC2.
  - Every record knows its branch: its own Branch field, otherwise the branch of its Asset ID, otherwise Head Office. Existing data is set to Head Office.
  - Branch selector in the top bar (All branches / one branch). Lists, dashboard, License Log and KPI calculation follow it.
  - Asset IDs are numbered per branch: IT-HQ-nnn, IT-LPB-nnn, IT-NT2-nnn.
  - The all-branch Excel register (KGS-IT-REG-003-ALL, Branch column first) imports; the old HQ file still imports. Re-importing never duplicates records.

## r19 changes
- One font for the whole system on every page, in both themes: Inter (English) + Noto Sans Lao (Lao). The old display fonts (Orbitron, Rajdhani, Share Tech Mono) are no longer used or downloaded.
- r19b: one title standard on every page, the same as the Dashboard: card titles 19px bold, panel/section titles 20px bold, subtitles 13px.
- r19e: day mode: the header row of every table is one sky-blue → blue gradient from the left to the right edge of that table, with white bold text.

## r18 changes
- Day / Night / Auto theme:
  - Button in the top bar (moon, sun, half-circle).
  - Auto switches to day mode from 06:00 to 18:00.
  - The sign-in screen always stays night.
- r18c: day mode uses a blue-white tone (white surfaces, blue accents, dashboard in blues; alert badges stay red).
- r18d: day mode panels are white glass (PC Spec Score and others); the browser-tab icon has a dark background.
- r18e: day mode icons are clean blue line icons without glow; alert badges are red. Night mode unchanged.
- r18f: day mode: Spec Score radar in blues.
- r18h: day mode shows the planet / black hole / stars in their real colours (same as the sign-in screen) behind white cards. Night mode unchanged.

## r17 changes
- Google Sheet works together with Supabase, like the HR Training system:
  - QR requests go straight into Supabase (Support Inbox on every device).
  - Every module is copied to its own tab (read-only, every 5 minutes) with the same column labels as the app.
  - Daily .json backup to Google Drive (keeps 30; can be restored in the app).
- Separate Supabase role for the Sheet user: reads all data; can only add QR items.

## r16 changes
- Supabase main database for every module:
  - Local-first sync every 20 s and after each save.
  - Offline changes are queued and sent when the connection is back.
  - First-sync choice (upload or download), with an automatic backup file first.
  - ☁ sync indicator in the top bar; setup in Settings › Backend.
- Server keeps a history of every change (`kgs_history`). Only signed-in members (`kgs_members`) can read or write.

## r15 changes
- System Issue Log:
  - Quick filters: not closed, overdue, due soon, closed, priority, type.
  - Due-status column, with overdue rows marked.
  - One-click Close.

## r14 changes
- Dashboard stat cards aligned.

## r13 changes
- Full-screen button.
- Bigger dashboard titles.

## r12 changes
- Face ID like iPhone:
  - Auto scan.
  - Ring enrolment.
  - Blink or head-turn liveness.
  - Settings and history.

## Rules
- This repository holds **code only**. No company data, and no keys or passwords.
- Do not commit employee lists, Excel registers, exports, backups (.json) or screenshots with company data.
- Never put the Supabase secret / service_role key or the database password anywhere in this repository.
- The Supabase URL and publishable key are entered in the app (Settings › Backend) and stay in that browser.

---
ລະບົບ IT ຂອງ KGS ແບບໄຟລ໌ດຽວ.
- ແຕ່ລະເຄື່ອງເກັບສຳເນົາຂໍ້ມູນໄວ້ ສະນັ້ນໃຊ້ຕອນບໍ່ມີເນັດໄດ້.
- ເມື່ອເຊື່ອມ Supabase ແລ້ວ ທຸກເຄື່ອງໃຊ້ຖານຂໍ້ມູນຫຼັກດຽວກັນ.
- Repository ນີ້ມີແຕ່ໂຄດ. ຢ່າອັບໂຫຼດໄຟລ໌ຂໍ້ມູນພະນັກງານ, Excel, ໄຟລ໌ສຳຮອງ ຫຼື key / ລະຫັດຜ່ານ.
