# KGS IT System (r54 · 2026.12.30)

Single-file IT management app for KGS (Khammany General Service), used by the IT Officer.

- `index.html`: the whole app. Open it in Chrome or Edge.
  - Every browser keeps its own copy of the data (localStorage), so the app works offline.
  - With Supabase connected, all browsers share one main database.
- `Backend/`: everything for Supabase + Google Sheet in one place. Guide: `ຄູ່ມືຕັ້ງຄ່າ_Supabase_GoogleSheet.md`.
  - `KGS_Supabase_SETUP.sql`: database, security and history.
  - `Code.gs` + `Form.html` + `Sign.html`: Google Apps Script for the QR form, the signing-link page, a readable copy of every module, and a daily Drive backup.
  - `KGS_Supabase_SIGN_r41.sql`: run once if Supabase was set up before r41 (lets the Sheet user add signing answers).
  - `KGS_Supabase_PHOTOS_r43.sql`: run once to create the private photo bucket `kgs-photos` (r43).
  - `KGS_Supabase_VIEWER_r51.sql`: run once to add a view-only user (r51). Fill in the e-mail first.
- `apple-touch-icon.png`: app icon for the iPad / iPhone Home Screen. Keep it next to `index.html`.
- `faceid/`: face-api.js (MIT licence) and model weights. This folder must stay next to `index.html`.

## r54 changes
- **Documents page › Summary per person:** one sheet with everything an employee holds (devices in use from the Asset Register + accessories from the Handover Log, minus returns). Each item is checked, then signed once on screen or on paper. The handovers on the sheet become signed with the real signing date; the handover date never changes. An item that was not found keeps its handover open.
  - New collection `holdSheets`. No SQL or Apps Script change.

## r53 changes
- **Sign-in:** the part of the e-mail before `@` is enough. The full e-mail still works.

## r52 changes
- **One sign-in page for everybody:** the IT user name opens everything; an e-mail is checked by Supabase and opens what its role allows (`viewer` = look only). No separate link is needed.
  - The app now contains the project URL and the **publishable** key. That key is made to be public: the database rules (RLS) decide what each person may read or write. The secret / service_role key must never be added.
  - Five wrong passwords for an e-mail: wait 1 minute, then longer each time. The CEO session keeps its own connection record, so the IT connection of a shared computer is not touched.

## r51 changes
- **View-only account:** a person with the Supabase role `viewer` can open every page and detail, print and export. The app hides every change button and the database refuses every write from that role.
  - Needs, once: create the user in Supabase, then run `Backend/KGS_Supabase_VIEWER_r51.sql`.
- **Top bar:** fits an iPad held sideways.

## r50 changes
- **Software License Register:** two new tabs. Company email shows one row per address with its users and paid AI accounts. AI accounts shows one row per account with users, expiry and price. Other software shows the rest. Existing records are sorted into the tabs automatically.
- **Tables:** the header row stays visible while the page scrolls, on PC, iPad and phone.

## r49 changes
- **Scan form per device** (Backend v2.4: `Code.gs` + `Form.html`). Scanning a printer offers "ink changed", "ink empty" and "problem"; a PC or laptop shows a list of common problems; other devices keep the general form.
  - The QR on the stickers does not change. The form looks up the kind of device by its Asset ID; only the Asset ID, the kind and the ink codes reach the page.
  - Update an existing deployment: Deploy › Manage deployments › Edit › New version. Do not make a new deployment, because its URL is different.
- **Inbox:** one button saves an ink change to the Ink Change Log. A warning shows when the same printer and colour was logged within 3 days.
- The Asset ID of the scanned device is copied to the Support Log. Ink that IT must change shows on the Dashboard.

## r48 changes
- **Physical count per quarter** from 2027: Q1 every device, Q2–Q4 one third of the portable devices each. Results of each quarter are kept separately, with the actual count date. 2026 and earlier stay one count per year.
  - A device that was not found shows red in the register and in Data quality, and is no longer marked as verified.
- **KPI sources:** IT-KPI-05 also counts the Restore Test Record page; IT-KPI-06 is calculated from Access Requests; IT-KPI-07 is calculated per month from the check dates (a monthly item not checked counts as not passed). Values of earlier 2026 months do not change.
- **Quick add** accepts several items with the same HO No.
- **Software License Register** (Other software): account email and user fields. Passwords are never stored.
- Draft marks removed before go-live.

## r47 changes
- **Uptime (IT-KPI-01) from the Issue Log.** New field "system down (minutes)", used only when a whole branch could not work; the ✓ quick close asks for it.
  - (minutes of the month − downtime) ÷ minutes of the month × 100, 24 hours a day, starting January 2027. Earlier months keep the KPI file values.
  - A month with no recorded downtime shows 100 %, so every outage must be recorded.
  - From 2027 uptime passes only at its full target (99 %). The other KPIs keep the 90 %-of-target rule.
- **Menu:** Evidence Folder Index and Pre-Audit Checklist are hidden. The menu search still finds them; Settings › Extras shows them again. No data is removed.
- "Lock a year" has its icon in Settings.

## r46 changes
- **Network** page with four tabs: Internet lines (provider, package, monthly fee, contract end), Network costs, Change log (password / firmware / configuration), Wi-Fi networks. Wi-Fi and device passwords are never stored; only the date of the last change.
  - Management IP and Firmware fields for network devices in the IT Asset Register.
  - Dashboard to-do for contracts ending, internet bills not recorded and Wi-Fi passwords due.
- **IT cost summary** page: equipment, repairs, ink, network and licences in one place. Yearly budget, monthly / running chart, share by category and branch, largest items, payments due in 60 days, year by year, A4 report and CSV. Licence pages have a price field.
- **Lock a year** (Settings › DATA): downloads a full backup, then the finished records of that year are view-only. Unlocking needs a reason.
  - Open issues and handovers that are not signed are not locked.
  - The lock also applies to the ✓ quick close, Quick add and Excel import (locked rows are skipped).
  - "Clear old data" only clears locked years older than the keep period (default: keep last year) and keeps their cost summary.
- **Dates** show as day/month/year (24/12/2026) in every date box, with a Lao / English calendar.
- The Quick add preview shows when the file is chosen from Settings. The login planet and stars move more slowly.

## r45 changes
- **Quick add file** (Settings › DATA › 📥 Quick add): a small JSON file `kgs-quick-*.json`, prepared by Claude from what the IT Officer says in chat, adds records to any page in one go (ink, issues, backups, support, AI usage, handovers, CAPA …).
  - A preview lists every line with its page and fields before anything is saved.
  - Adds only: nothing is overwritten or deleted. Records already in the app are skipped, so loading the same file twice is safe.
  - Lines with a bad date or number are shown ✗ and not saved; unknown fields are skipped with ⚠.
  - Running numbers (INK-2026-…, IT-ISS-…, SUP-…) and default values come from each page, continuing from the last number.
  - A backup file chosen by mistake is refused (use ⬆ Restore for backups).
- The backup reminder bar no longer covers the Save button of an open form.

## r44 changes
- **Printer ink / toner tracking** (two new pages after Accessories Stock):
  - **Ink & Toner**: one row per ink code per branch, with opening stock, minimum and last price. The app works out what is in stock (opening + received − used from IT stock): OK / Low / Out. Low or out of stock shows in the Dashboard to-do list.
  - **Ink Change Log**: every ink change (printer, ink code, colour, qty, where the ink came from — IT stock / bought by department / supplier service, who changed it, department, price) and every purchase received into IT stock. Ink taken from IT stock is not counted as a second cost.
  - Picking a printer shows printers only and fills branch and department. The suggested ink codes are a help only; check the code on the bottle or box.
- **English mode**: the remaining Lao text is translated (side menu, backup reminder, page descriptions, Risk / Maintenance / Safety forms, KPI calculation notes and heat-map hover). Half-translated words such as "None Asset ID" are fixed. "Waiting for IMS" notes are removed from the KPI, Employee, Support and QR pages.

## r43c changes
- **KPI pass line = 90% of target.** A KPI passes when the result reaches 90% of its target (for "lower is better": target ÷ 0.9; a target of 0 allows 1). Uptime uses the same rule.
  - Three colours: green = target reached, amber = passed (≥ 90%) but below target, red = below 90%. Shown in the heatmap, result bars and legend; each row shows "ຜ່ານ ≥ X".
  - The insight row counts KPIs that passed the 90% line but have not reached target ("ຕິດຕາມ").
- **iPad / Safari logo:** the rings of the animated logo now rotate around the centre.
- **Supabase → Sheet tab names:** changing the Supabase project now clears the cached sheet-name list, so tab names are sent again.
- **Backend:** `Code.gs` v2.3.1 — every Sheet tab uses Phetsarath (Lao) / Times New Roman (English, numbers); long syncs continue on the next run instead of stopping at the time limit.

## r43 changes
- **Photo evidence in Supabase Storage.** Full-size photos on handover / disposal forms are kept in a private bucket `kgs-photos`; the browser keeps only small thumbnails (about 5 KB each), so its 5 MB storage no longer fills up with photos.
  - Old photos move to Storage automatically. Full photos are cached on each device (IndexedDB) for viewing and printing offline; printing warns when only a thumbnail is on the device.
  - Settings › Backend › card "ຮູບຫຼັກຖານ": counts (in Storage / waiting / still in browser), "Move / sync now", and "⬇ Download all photos (zip)" for the monthly / year-end backup (JSON and Drive backups keep thumbnails only).
  - Needs, once: `Backend/KGS_Supabase_PHOTOS_r43.sql` in Supabase › SQL Editor, then "Check again" in the card. Until then photos stay in the browser as before.
  - Only app users (officer) can view or add photos; nobody can delete them; the Google Sheet user has no access.
- **Day mode:** the KPI Dashboard insight row and the legend under the charts are readable over the Earth / dark background.

## r41c changes
- **App icon on iPad / iPhone:** "Add to Home Screen" now shows the KGS IT System logo instead of a plain letter (new file `apple-touch-icon.png`). A Home Screen icon added before r41c keeps the old look until it is removed and added again.

## r41b changes
- **Sale record FRM-DSC: new tick "asset sticker and KGS labels (QR) removed before handover"** (editor tab 2, section 2; printed in section 2).
  - Closing a sale without this tick asks first.
  - Existing signatures stay valid; ticking it on a record that is already signed asks for the signatures again.
  - The sale record still fits one A4 page.
- A sold asset keeps its Asset ID with status Disposed; the ID is never reused.

## r41 changes
- **E-signatures on every document, signed in person on an iPad.**
  - **Full-screen signing mode:** press "✍ ເຊັນຕໍ່ໜ້າ" on a signature box and hand the iPad to the signer. The screen shows only that document. The signer reads it, chooses a decision (CEO: approve / conditional / reject; others: agree / disagree), signs with a finger or Apple Pencil and ticks "read and checked".
  - "🔒 Hand back to IT" locks the app; IT unlocks it and returns to the same document. IT's own boxes do not lock.
  - **Documents:** sale request FRM-DSP, sale record FRM-DSC, disposal form REG-003 (non-sale disposals), physical count report, KPI monthly approval (new printed sheet), NCR / CAPA record (new printed form). Handover forms keep their own signing window, now full screen.
  - Each signature keeps a check code of the document. If the document is edited after signing, the box shows "changed — sign again" and the signature is not printed.
  - The CEO decision, reviewer, approver and accountant names are filled in from the signatures.
  - Signature boxes on every printed form are twice as tall (all forms still fit one A4 page; a handover with 8 or more items uses 2 pages).
- **Sold items use the sale forms only:** a Disposal Log item with method "Sell" (or included in a sale request) no longer has its own one-device disposal form; printing it opens the sale request.
- **Signer list** (👥, names / position / phone only — not system accounts). Only the admin and backup accounts sign in to the app.
- **Backup way — signing link:** "📨 ສົ່ງລິ້ງ (ສຳຮອງ)" creates a one-time link (expires in 3 / 7 / 14 days) to send by WhatsApp / email / QR when the signer is away. The answer comes back by itself through Supabase.
  - Needs, once: `Backend/KGS_Supabase_SIGN_r41.sql` in Supabase, `Code.gs` v2.2 + a new HTML file `Sign` in Apps Script, then Deploy → Manage deployments → New version (same URL). See the guide. Signing in person works without this.
- New collections synced to Supabase: `docSigns`, `signers`, `signReq`, `signResp`. The Google Sheet does not copy the signing links or answers (a tab "SignLog" keeps a short line per answer).

## r40 changes
- **Year-end close** (Settings → Data → "📅 ປິດປີ"): choose a year; the app first downloads a full backup (`kgs-it-year-close-<year>-backup-<date>.json`, keep it on the Synology), then clears only finished records dated up to 31/12 of that year — closed issues and CAPA, Backup / Restore / AI usage logs, dated security-check results, closed support and QR inbox items, count records, closed safety checks and risks, evidence photos, and old change-history entries.
  - Kept: assets, licences, handovers and signatures, disposal log and sale forms, stock, employees, KPI, documents, revisions, maintenance plan, everything still open, settings and accounts.
  - Shows each type's count and size and the storage before → after; you must type the year to confirm. The close is recorded in the change history.
- Settings → Data: the "clear Excel data" and "year-end close" buttons have icons and a one-line description.

## r39 changes
- **Disposal by sale** (Disposal Log → "💰 ໃບສະເໜີຂາຍ / ບັນທຶກການຂາຍ"), the two forms added to the asset workbook on 17/12/2026:
  - **KGS-IT-FRM-DSP — IT Asset Disposal (Sale) Request** (DSP-REQ-YYYY-NNN): pick items from the Disposal Log, expected price, justification (Lao / English), data handling, attachments; approval Requested by IT Officer → Reviewed by Admin / Finance → Approved by CEO, with decision and conditions.
  - **KGS-IT-FRM-DSC — IT Asset Disposal Completion Record** (DSC-YYYY-NNN): sale date, buyer, phone, address, receipt no., payment, actual price and data wipe per item, wiped by / witness, voucher no.
  - **Close**: writes sale date, buyer and receipt no. into the Disposal Log and sets the assets to Disposed (asks first).
  - Printed in the same layout as the Excel sheets (Lao / English on one A4 page). The company name comes from Settings → "🏢 ຂໍ້ມູນບໍລິສັດ".
  - Both appear on the Documents page; the Controlled forms tab lists FRM-DSP and FRM-DSC (Rev. / effective date editable).
- Excel import: the "Disposal Request / Completion" sheets are reported as forms made in the app; the note on licence expiry dates typed as text is corrected (the app counts them; Excel formulas do not).

## r38 changes
- **Asset stickers (ISO 9001 8.5.2 identification).** IT Asset Register → "🏷 ພິມສະຕິກເກີ". One size for every device: 40 × 20 mm, with the company logo, "KGS · IT ASSET", Asset ID, device type, "ຊັບສິນບໍລິສັດ · ຫ້າມແກະອອກ" and a QR code.
  - The QR opens the QR support form with the Asset ID filled in (uses the Web App URL set in "📱 QR ແຈ້ງບັນຫາ"). Without that URL the QR holds the Asset ID only, and the dialog warns.
  - Choose devices by search, type, "not printed / printed" (follows the branch selector); 1 or 2 copies.
  - Output: A4 sheet, 44 stickers per page with cut lines (for a print shop: Save as PDF, scale 100 %), or a label printer (one 40 × 20 mm label per page).
  - Each print is recorded (date, by, count) and shown in the asset record, which also has a "print this sticker" button. The record is kept when Excel data is cleared.

## r37 changes
- **Backup reminder.** The app remembers each "💾 Backup (JSON)" in this browser. After sign-in it warns if there has never been a backup or the last one is older than 7 days ("Backup now" / "Later" = not again today). Settings shows the last backup date under the Backup button.
- **New menu group "ISO — ຄຸນນະພາບ, ຄວາມສ່ຽງ ແລະ ຄວາມປອດໄພ":**
  - **Data quality** (ISO 7.5.3 / 9.1): 29 automatic checks across all modules (assets, licences, issues, CAPA, backup, AI, Security Checklist, Management Review, documents, risks, maintenance, safety), ranked High / Medium / Low. Click a record to open and fix it; CSV export. Follows the branch selector.
  - **Physical count** (ISO 7.1.3): yearly count of every device (✓ found / ⚠ damaged / ✗ not found + note), progress, CSV and a printed count report on the letterhead. Updates Last Verified in the IT Asset Register. Count results are kept even after "Clear Excel data".
  - **IT Risk Register** (ISO 6.1): likelihood × impact (1–5) gives the risk level; action, owner, due date, review date.
  - **Preventive Maintenance** (ISO 7.1.3): task, frequency, last done; the next due date and overdue status are calculated.
  - **Equipment Safety Check** (ISO 45001): cables, sockets, UPS, heat, ergonomics, fire extinguisher; hazards are followed up to closure.
- **Issue → CAPA:** an issue record has "🧩 Open a CAPA from this issue" (number, source and description filled in) and shows the linked CAPAs. CAPA records gain "source" and "effectiveness check" fields.
- "+ Add" fills the next number: RSK-001, PM-001, SAF-2026-001, IT-CAPA-00n.
- The new registers sync to Supabase and the Google Sheet copy like the other modules (no SQL or Code.gs change).

## r36 changes
- **Licence expiry dates typed as text** (for example 17/10/2026) now count everywhere: Dashboard licence card, to-do list, KPI-08 and Boss view. Before, only the licence register counted them.
- **Browser storage guard.** Each browser keeps the app data in its own storage (about 5 MB per site; photos use the most).
  - From 80 % used, an orange bar warns once at 80 %, 90 % and 95 %, with the size used and the size of the photos.
  - If a save fails because the storage is full, a red bar stays on screen with "⬇ Backup ດຽວນີ້". The form stays open, so nothing typed is lost, and the app no longer says "saved".

## r35 changes
- **New "Documents" page** (menu: Documents · ISO 7.5, after Revision History). It lists every handover / return / transfer form (one row per HO No.) and every disposal form in one place.
  - Boxes: all · waiting for signature · signed · changed after signing · disposal forms. Click a box to filter.
  - Filters: Show (All / Waiting / Signed / Controlled forms) and Type (Issue, Return, Transfer, Disposal). Search by document no., employee, asset ID, serial or branch. CSV export.
  - Two views: ☰ table (grouped by month) and ▦ cards. The app remembers the choice.
  - Each row: 👁 view, 🖨 print ລາວ / EN, ✍ sign, 📷 photos, ↗ open the source register.
- **Full-document viewer.** Click 👁 or the document number to see the whole A4 form: ລາວ / EN switch, zoom − / whole page / +, print / PDF and sign. Close with ✕, Esc or a click outside.
- **Controlled forms** tab: KGS-IT-FRM-HO and the disposal form with Rev., effective date, signing method, use count, ✎ edit wording and 🕘 change history.
- Asset and employee records show "Related documents" with view and print buttons.

## r34b changes
- Dashboard: "Assets by type" and "Licences by type" are back to the r33 design (the larger r34 version was removed).

## r34 changes
- **Handover e-signature.** Each HO No. is signed on the IT screen by the recipient and IT. Special cases (On Hold, CEO as recipient, etc.) add the CEO's signature. A return needs Return Check before signing. A warning shows when the standard kit is incomplete.
- **Printed forms in Lao and English** (🖨 ລາວ / 🖨 EN): handover / return form KGS-IT-FRM-HO and a new disposal form (from Disposal Log). All use the company letterhead; signatures sit at the bottom of the page. The form wording, Rev. and effective date are edited in the app (✎). A signed form keeps the wording it was signed with.
- **Company profile** in Settings → "🏢 ຂໍ້ມູນບໍລິສັດ": name, address, phone, e-mail, website, issuing unit and logo (Lao / English). Every document uses it. Type it once after updating.
- **Photo evidence** (📷) on disposal and handover records: up to 8 photos, shrunk automatically, each with a caption and a note. Photos 1–2 print on the form page; more go on an annex page.
- **IT Asset Register** adds standard fields: Employee ID, purchase date / cost / supplier / PO, warranty, useful life and replacement due, OS, disk encryption, MAC, Last Verified. They are read from Excel by header name; a blank Excel cell keeps the value in the app. Lifecycle status column and a Boss-view lifecycle section.
- **Clear Excel data** (Settings → "🧹 ລ້າງຂໍ້ມູນຈາກ Excel"): use it before importing an Excel file in which rows were removed or renumbered. It downloads a backup first, then clears only the tables that come from Excel. Accounts, Face ID, Support Log + QR Inbox, employees, change history, signatures, photos and settings are kept. With Supabase connected the cleared records are deleted there too, so import the new Excel file right after.
- Excel import: asks before overwriting app data (the app is the master copy); Handover For Asset ID / Signed Date / Return Check; stock counts Transfer as issued; ID-only rows are reported as empty.

## r33 changes
- **Support case times and SLA.** Each Support Log case records three date-times, all filled in automatically:
  - reported: when the QR form was sent;
  - accepted (approved): when IT clicks "accept", together with who accepted;
  - closed.
- **Closing a case** requires the outcome resolved / not resolved.
- **Resolution time** runs from acceptance to closing. Waiting time in the Inbox is shown but not counted.
- **SLA targets** count calendar time from acceptance:
  - High 12 h;
  - Medium 24 h;
  - Low 6 days.
- **SLA labels:** a case shows "on time", "near" (80 % of the target used) or "overdue". Overdue cases show:
  - a red count on the Support menu;
  - an item in the Dashboard to-do;
  - a summary bar in Support Log.
- **Work Summary** adds: closed cases, resolved / not resolved, average resolution hours, % within SLA.
- **Dashboard:** a new top card "Support SLA" shows the % within SLA this month, open cases, over / near, and average hours. Clicking it opens Work Summary.
- **Boss view** has these sections:
  - a period selector: 6 months / 12 months / full year with a year picker;
  - key indicators with traffic lights: backup, restore test, Security Checklist, valid licences, issue closure, Support within SLA. Colours: ≥ 80 % good, 60–79 % watch, < 60 % urgent;
  - trends: KPI pass %, IT jobs per month, Support within SLA;
  - branch comparison: Head Office / Luang Prabang / Khammouane;
  - change vs last month on the 4 summary boxes.

## r32 changes
- The app logo is animated with the "heartbeat" effect. The core behind the K beats twice. An energy wave then runs out through the rings, lighting each ring in turn. The ✦ star twinkles when the wave reaches the edge. Day mode uses deep blue. Static copies (browser-tab icon, printed QR poster) are unchanged. People who turn on "reduce motion" see a still logo.
- Backend: `Form.html` v2.2 (QR staff form). It shows the same animated logo, larger (64 px). In Apps Script, paste the new Form.html, then Deploy → Manage deployments → ✏ → New version. The URL stays the same, so the printed QR codes still work. `Code.gs` is unchanged (v2.1).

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
