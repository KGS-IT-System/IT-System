# KGS IT System — ຕັ້ງຄ່າ Supabase + Google Sheet (ເຮັດຄັ້ງດຽວ) · r17 (ອັບເດດ r41)

ແບບດຽວກັບລະບົບ HR Training: ຂໍ້ມູນຫຼັກຢູ່ Supabase ແລະ Google Sheet ເຮັດວຽກຄູ່ກັນ. ໃຊ້ເວລາປະມານ 20–30 ນາທີ.

## Google Sheet ເຮັດ 3 ຢ່າງ

| ໜ້າທີ່ | ເຮັດຫຍັງ |
|---|---|
| ຟອມ QR | ພະນັກງານແຈ້ງບັນຫາຈາກມືຖື → ບັນທຶກໃນແຖບ `Intake` ແລະ ສົ່ງເຂົ້າ Supabase ທັນທີ, ສະນັ້ນທຸກເຄື່ອງເຫັນໃນ Inbox |
| ສຳເນົາອ່ານງ່າຍ | ທຸກໂມດູນສະແດງເປັນແຖບໃນ Sheet ໂດຍໃຊ້ຫົວຖັນດຽວກັບລະບົບ. ອັບເດດທຸກ 5 ນາທີ. ເປັນສຳເນົາສຳລັບອ່ານເທົ່ານັ້ນ — ຖ້າຈະແກ້ ໃຫ້ແກ້ໃນລະບົບ |
| ສຳຮອງທຸກມື້ | ເວລາ 01:00 ລະບົບບັນທຶກໄຟລ໌ `.json` ໄວ້ໃນ Google Drive ໂຟນເດີ `KGS_IT_Backups` ແລະ ເກັບໄວ້ 30 ມື້. ໄຟລ໌ນີ້ກົດ **Restore** ໃນລະບົບໄດ້ເລີຍ |

## ໄຟລ໌ໃນໂຟນເດີນີ້

| ໄຟລ໌ | ໃຊ້ຢູ່ໃສ |
|---|---|
| `KGS_Supabase_SETUP.sql` | Supabase › SQL Editor |
| `Code.gs` | Google Sheet › Apps Script |
| `Form.html` | Google Sheet › Apps Script (ໄຟລ໌ HTML ຊື່ `Form`) |
| `Sign.html` | Google Sheet › Apps Script (ໄຟລ໌ HTML ຊື່ `Sign`) — ໜ້າເຊັນເອກະສານ (r41) |
| `KGS_Supabase_SIGN_r41.sql` | Supabase › SQL Editor — ແລ່ນເທື່ອດຽວ ຖ້າເຄີຍຕັ້ງຄ່າກ່ອນ r41 |

> ⛔ ຫ້າມໃຊ້ **secret / service_role key** ແລະ **Database password** ຢູ່ບ່ອນໃດເລີຍ, ລວມທັງບໍ່ສົ່ງໃນແຊັດ.

---

## ພາກ A — Supabase

### A1. ສ້າງຕາຕະລາງ

1. ເຂົ້າ Supabase → ເລືອກ Project → **SQL Editor** → **New query**.
2. ວາງເນື້ອໃນ `KGS_Supabase_SETUP.sql` **ທັງໝົດ** → ກົດ **Run**.
3. ຕ້ອງຂຶ້ນວ່າ "Success". ຖ້າຣັນຊ້ຳກໍ່ບໍ່ເປັນຫຍັງ.

### A2. ສ້າງ User 2 ຄົນ

ໄປທີ່ **Authentication → Users → Add user → Create new user**. ຕອນສ້າງທັງສອງຄົນ ໃຫ້ຕິກ **Auto Confirm User**.

| User | ໃຊ້ເຮັດຫຍັງ | ຕົວຢ່າງ email |
|---|---|---|
| ຄົນທີ 1 (ເຈົ້າເອງ) | ເຂົ້າລະບົບ KGS IT | email ຂອງເຈົ້າ |
| ຄົນທີ 2 (Sheet) | ໃຊ້ພາຍໃນ Google Sheet ເທົ່ານັ້ນ | ເຊັ່ນ `it-sheet@kgs-lao.com` (email ນີ້ບໍ່ຈຳເປັນຕ້ອງມີຢູ່ແທ້) |

User Sheet ອ່ານຂໍ້ມູນໄດ້ທັງໝົດ ແຕ່ເພີ່ມໄດ້ແຕ່ເລື່ອງ QR ເທົ່ານັ້ນ, ແກ້ໄຂ ຫຼື ລຶບຂໍ້ມູນອື່ນບໍ່ໄດ້. ໃຫ້ຕັ້ງລະຫັດຜ່ານຍາວໆ ແລະ ຈົດໄວ້.

### A3. ໃຫ້ສິດ

ໃນ SQL Editor ໃຫ້ຣັນຄຳສັ່ງລຸ່ມນີ້ (ປ່ຽນ email ທັງ 2 ບ່ອນເປັນຂອງແທ້):

```sql
insert into public.kgs_members (user_id, email, role)
select id, email, case when email = 'it-sheet@kgs-lao.com' then 'sheet' else 'officer' end
from auth.users where email in ('EMAIL-ຂອງເຈົ້າ', 'it-sheet@kgs-lao.com')
on conflict (user_id) do update set role = excluded.role;
```

### A4. ປິດການສະໝັກເອງ

ໄປທີ່ **Authentication → Sign In / Providers** → ປິດ **Allow new users to sign up** → ກົດ Save.

### A5. Copy ຄ່າໄວ້ໃຊ້ຕໍ່

ໄປທີ່ **Project Settings → API Keys** ແລ້ວ copy:

- **Project URL** (`https://xxxx.supabase.co`)
- **Publishable key** (`sb_publishable_…`)

---

## ພາກ B — Google Sheet

ໃຊ້ **ບັນຊີ Google ຂອງບໍລິສັດ**.

### B1. ສ້າງ Sheet

ສ້າງ Google Sheet ໃໝ່ ຕັ້ງຊື່ `KGS_IT_DB`. ຢ່າແຊຣ໌ແບບ "Anyone with the link".

### B2. ວາງໂຄດ

1. ໃນ Sheet ໄປທີ່ **Extensions → Apps Script**.
2. ລຶບໂຄດທີ່ມີຢູ່ໃນ `Code.gs` ອອກ → ວາງ `Code.gs` ທັງໝົດ.
3. ກົດ **+ → HTML** → ຕັ້ງຊື່ `Form` → ວາງ `Form.html` ທັງໝົດ → ກົດ 💾 Save.

### B3. ຕັ້ງຄ່າຄັ້ງທຳອິດ

1. ກັບມາທີ່ແຖບ Sheet ແລ້ວກົດ **Reload (F5)**. ລໍຖ້າຈົນເມນູ **KGS IT** ຂຶ້ນທາງເທິງ.
2. ກົດ **KGS IT → 1) ຕັ້ງຄ່າຄັ້ງທຳອິດ (setup)**.
3. ອະນຸຍາດສິດ: Review permissions → ເລືອກບັນຊີ → Advanced → Go to … → Allow.
4. ກົດເມນູ setup ອີກເທື່ອໜຶ່ງ. ລະບົບຈະສ້າງແຖບ `Intake` ແລະ `Config`. Pull Key ຢູ່ທີ່ **Config!B3**.

### B4. Deploy ເປັນ Web App

1. ໃນ Apps Script ໄປທີ່ **Deploy → New deployment** → ⚙ **Web app**.
2. ຕັ້ງຄ່າ:
   - Execute as: **Me**
   - Who has access: **Anyone**
3. ກົດ Deploy → copy **Web app URL** (ລົງທ້າຍດ້ວຍ `/exec`).

### B5. ເຊື່ອມ Supabase

1. ໃນ Sheet ກົດ **KGS IT → 2) ເຊື່ອມ Supabase**.
2. ໃສ່ 4 ຢ່າງ:
   - Project URL
   - Publishable key
   - email ຂອງ **user Sheet** (A2)
   - ລະຫັດຜ່ານຂອງ user ນີ້
3. ຂຶ້ນ "✓ ເຊື່ອມ Supabase ສຳເລັດ (role: sheet)" ແມ່ນໃຊ້ໄດ້ແລ້ວ.

ຖ້າ Supabase ຍັງບໍ່ມີຂໍ້ມູນ ແຖບໂມດູນຈະຍັງບໍ່ຂຶ້ນ. ມັນຈະຂຶ້ນເອງ ຫຼັງຈາກເຮັດ C1 ແລ້ວປະມານ 5 ນາທີ.

---

## ພາກ C — ໃນລະບົບ KGS IT

### C1. ເຊື່ອມ Supabase

1. ເປີດ ⚙ → **🔗 ການເຊື່ອມຕໍ່ Backend** → ໄປທີ່ກາດ **Supabase**.
2. ໃສ່ Project URL + Publishable key → **ບັນທຶກ & ທົດສອບ**.
3. ໃສ່ email + ລະຫັດຜ່ານ **ຂອງເຈົ້າ** (user ຄົນທີ 1) → **ເຂົ້າລະບົບ Supabase**.
4. ເລືອກວິທີຊິງຄ໌ຄັ້ງທຳອິດ:
   - **ເຄື່ອງຫຼັກ** (ເຄື່ອງທີ່ມີຂໍ້ມູນຄົບ) → **⬆ ເອົາຂໍ້ມູນເຄື່ອງນີ້ຂຶ້ນ Supabase**
   - **ເຄື່ອງອື່ນ** ຫຼື github.io → **⬇ ໃຊ້ຂໍ້ມູນຈາກ Supabase ແທນເຄື່ອງນີ້**

### C2. ເຊື່ອມ Google Sheet

1. ໃນກາດ **Google Sheet** ໃສ່ Web app URL + Pull Key → **ເຊື່ອມ & ທົດສອບ**.
2. ຕ້ອງຂຶ້ນ "Google Sheet ເຊື່ອມ Supabase ແລ້ວ".

### C3. ພິມ QR ແລະ ທົດສອບ

1. ພິມ QR ໄປຕິດ.
2. ທົດສອບ: ສະແກນ QR ດ້ວຍມືຖື → ສົ່ງເລື່ອງທົດລອງ.
3. ພາຍໃນປະມານ 20 ວິນາທີ ເລື່ອງຕ້ອງຂຶ້ນໃນ **Support Inbox (QR)**.

---

## ກວດວ່າເຮັດວຽກແລ້ວ

| ກວດ | ຕ້ອງເຫັນ |
|---|---|
| ປຸ່ມ ☁ ເທິງຫົວລະບົບ | ຈຸດສີຂຽວ |
| Sheet ແຖບ `ສາລະບານ` | ລາຍຊື່ໂມດູນ ແລະ ຈຳນວນລາຍການ |
| Sheet ແຖບ `Config` | ມີເວລາຊິງຄ໌ລ່າສຸດ ແລະ ສຳຮອງລ່າສຸດ, ບໍ່ມີບັນຫາ |
| Google Drive | ມີໂຟນເດີ `KGS_IT_Backups` ແລະ ມີໄຟລ໌ຂອງມື້ນີ້ |

## ເມື່ອມີບັນຫາ

| ອາການ | ແກ້ |
|---|---|
| ບໍ່ເຫັນເມນູ KGS IT ໃນ Sheet | Reload Sheet ແລ້ວລໍຖ້າ 5–10 ວິນາທີ |
| "user ນີ້ຍັງບໍ່ຢູ່ໃນ kgs_members" | ຣັນ SQL ຂັ້ນ A3 ໃໝ່ ແລະ ກວດ email ໃຫ້ຖືກ |
| "ຍັງບໍ່ໄດ້ຣັນ KGS_Supabase_SETUP.sql" | ເຮັດຂັ້ນ A1 ໃໝ່ |
| ໃນ Sheet ກົດ KGS IT → ກວດສະຖານະ ແລ້ວມີບັນຫາ | ເບິ່ງ "ບັນຫາລ່າສຸດ" ໃນແຖບ `Config` |
| ແກ້ `Code.gs` ພາຍຫຼັງ | Deploy → Manage deployments → ✏ → Version: **New version** → Deploy. URL ເດີມ, ບໍ່ຕ້ອງພິມ QR ໃໝ່ |
| Supabase pause (Free plan, ບໍ່ມີຄົນໃຊ້ 7 ມື້) | ເຂົ້າ Supabase ກົດ Restore. ຂໍ້ມູນບໍ່ຫາຍ |
| ກາດຮູບຫຼັກຖານຂຶ້ນ "ຍັງບໍ່ໄດ້ຕັ້ງ Storage" | ຣັນ `KGS_Supabase_PHOTOS_r43.sql` ແລ້ວກົດ ກວດອີກຄັ້ງ |

## ຂໍ້ຄວນລະວັງ

- ຢ່າແຊຣ໌ Sheet, Pull Key ແລະ ລະຫັດຜ່ານຂອງ user Sheet.
- ແຖບໂມດູນໃນ Sheet ເປັນສຳເນົາ. ຖ້າແກ້ໃນ Sheet ລະບົບຈະຂຽນທັບ. ໃຫ້ແກ້ໃນລະບົບ KGS IT ເທົ່ານັ້ນ.
- ຢ່າລຶບ ຫຼື ຈັດລຽງແຖວໃນແຖບ `Intake`.

## ປ່ຽນແປງ

- **Code.gs v2.3.1 (23/12/2026):** ແຕ່ລະຄັ້ງເຮັດວຽກບໍ່ເກີນ ~4 ນາທີ (Google ຢຸດທີ່ 6 ນາທີ). ແຖບທີ່ຍັງບໍ່ທັນ ຈະເຮັດຕໍ່ໃນຄັ້ງຕໍ່ໄປເອງ (ທຸກ 5 ນາທີ ຫຼື ກົດເມນູອີກຄັ້ງ).
- **Code.gs v2.3 (23/12/2026) — ຟອນຕາມມາດຕະຖານ KGS ໃນທຸກແຖບ:** ຊ່ອງທີ່ມີພາສາລາວ = **Phetsarath**, ອັງກິດ / ຕົວເລກ / ລະຫັດ = **Times New Roman**. ການຊິງຄ໌ເຕັມ (ຊິງຄ໌ດຽວນີ້ / ເຊື່ອມ Supabase) ລ້າງແຖບຂອງໂມດູນທີ່ບໍ່ມີຂໍ້ມູນແລ້ວນຳ. ເມນູໃໝ່: KGS IT › ຈັດຟອນທຸກແຖບ.
  - ອັບເດດ: Apps Script → ວາງ `Code.gs` ໃໝ່ທັບທັງໝົດ → Save → Deploy → Manage deployments → ✏ → **New version** → Deploy.

- **r43 (22/12/2026) — ຮູບຫຼັກຖານເກັບໃນ Supabase Storage.** ເຮັດຄັ້ງດຽວ, ບໍ່ຕ້ອງແກ້ Google Sheet ຫຼື Apps Script:
  1. **Supabase:** SQL Editor → New query → ວາງ `KGS_Supabase_PHOTOS_r43.sql` → Run. ແຖວທ້າຍຕ້ອງສະແດງ `kgs-photos` (public = false) ແລະ 3 policy: `kgs_photos_read`, `kgs_photos_insert`, `kgs_photos_update`.
  2. **ໃນລະບົບ:** Settings → Backend → ກາດ **ຮູບຫຼັກຖານ** → ກົດ **ກວດອີກຄັ້ງ**. ຕ້ອງຂຶ້ນ "ໃຊ້ງານແລ້ວ". ຮູບເກົ່າຈະຍ້າຍເຂົ້າ Storage ເອງ (ຫຼື ກົດ ⬆ ຍ້າຍ / ຊິງຄ໌ຮູບດຽວນີ້).
  - bucket ເປັນແບບ **ສ່ວນຕົວ**: ເປີດຮູບໄດ້ສະເພາະບັນຊີ officer ທີ່ເຂົ້າລະບົບແລ້ວ. ບໍ່ມີໃຜລຶບຮູບໄດ້ (ເກັບເປັນຫຼັກຖານ). user Sheet ເບິ່ງບໍ່ໄດ້.
  - ໃນ browser ເກັບແຕ່ຮູບນ້ອຍ (≈5–10 KB/ຮູບ). ຮູບເຕັມທີ່ເຄີຍເປີດແລ້ວ ເກັບໄວ້ໃນເຄື່ອງ (IndexedDB) ເພື່ອເບິ່ງ ແລະ ພິມຕອນບໍ່ມີເນັດ.
  - **Backup:** Backup JSON ແລະ Backup ລາຍວັນໃນ Google Drive ມີແຕ່ຮູບນ້ອຍ. ຕອນສຳຮອງປະຈຳເດືອນ / ປິດປີ ໃຫ້ກົດ **⬇ ດາວໂຫຼດຮູບທັງໝົດ (zip)** ໃນກາດຮູບຫຼັກຖານ ແລ້ວເກັບໄວ້ Synology ນຳ.
  - ປິດປີ (Settings → ປິດປີ) ລ້າງລາຍການຮູບໃນລະບົບ ແຕ່ຮູບເຕັມຍັງຢູ່ໃນ Storage.
  - ພື້ນທີ່ Storage ຟຣີ 1 GB (ກວດເມື່ອ 18/12/2026). ກວດໄດ້ທີ່ Supabase → Storage → kgs-photos.

- **r41 · Code.gs v2.2 (21/12/2026) — ລິ້ງໃຫ້ເຊັນເອກະສານ.** ເຮັດ 3 ຂັ້ນ ຄັ້ງດຽວ:
  1. **Supabase:** SQL Editor → New query → ວາງ `KGS_Supabase_SIGN_r41.sql` → Run. ແຖວສຸດທ້າຍຕ້ອງສະແດງ `intake` ແລະ `signResp`.
     (ໃຫ້ user Sheet ເພີ່ມຄຳຕອບການເຊັນໄດ້ ແຕ່ແກ້ ຫຼື ລົບຫຍັງບໍ່ໄດ້.)
  2. **Apps Script:** ວາງ `Code.gs` ໃໝ່ທັບທັງໝົດ → ກົດ ＋ → HTML → ຕັ້ງຊື່ `Sign` (S ໃຫຍ່) → ວາງ `Sign.html` → Save.
  3. **Deploy:** Deploy → Manage deployments → ✏ → Version: **New version** → Deploy. URL ເດີມ, QR ເກົ່າໃຊ້ໄດ້ຄືເກົ່າ.
  - ທົດສອບ: ໃນລະບົບ ເປີດໃບສະເໜີຂາຍ → ຊ່ອງ CEO → 📨 ສົ່ງລິ້ງ → ເປີດລິ້ງໃນໂທລະສັບ. ຖ້າຂຶ້ນ "ລະບົບຍັງບໍ່ພ້ອມ" ແມ່ນ Sheet ຍັງບໍ່ເຊື່ອມ Supabase.
  - ແຖບໃໝ່ `SignLog` ໃນ Sheet: ບັນທຶກທຸກການເຊັນ (ເວລາ, ເອກະສານ, ຜູ້ເຊັນ, ຄຳຕັດສິນ). ຮູບລາຍເຊັນ ແລະ ລິ້ງ ບໍ່ສະແດງໃນ Sheet.

- **Form.html v2.2 (10/12/2026):** ຟອມ QR ສະແດງໂລໂກ້ແບບເຄື່ອນໄຫວ (ຫົວໃຈເຕັ້ນ) ຄືກັນກັບໃນລະບົບ ແລະ ໃຫຍ່ຂຶ້ນ (64px). `Code.gs` ບໍ່ປ່ຽນ.
  - ອັບເດດ: Apps Script → ເປີດ `Form.html` → ວາງອັນໃໝ່ທັບທັງໝົດ → Save → Deploy → Manage deployments → ✏ → **New version** → Deploy. URL ເດີມ, ບໍ່ຕ້ອງພິມ QR ໃໝ່.
- **v2.1 (09/12/2026):** `Code.gs` ອັບເດດ.
  - ລາຍການທີ່ "ຍົກເລີກ" ໃນລະບົບ ບໍ່ສະແດງໃນ Sheet.
  - ບໍ່ສ້າງແຖບປະຫວັດການແກ້ໄຂ (auditLog). ປະຫວັດຍັງເກັບໃນ Supabase ແລະ ໃນ Backup ລາຍວັນ.
  - ໂມດູນໃໝ່ (Accessories Stock, Handover Log, Disposal Log, Revision History) ມີແຖບຂອງມັນເອງໂດຍອັດຕະໂນມັດ.
  - ຖ້າເຄີຍຕັ້ງ v2.0 ແລ້ວ: ເປີດ Apps Script → ວາງ `Code.gs` ໃໝ່ທັບທັງໝົດ → Save → Deploy → Manage deployments → ✏ → **New version** → Deploy. ບໍ່ຕ້ອງຕັ້ງຄ່າໃໝ່.
- **Supabase:** ບໍ່ຕ້ອງແກ້ SQL. ຕາຕະລາງ `kgs_records` ຮັບທຸກໂມດູນໃໝ່ຢູ່ແລ້ວ.
