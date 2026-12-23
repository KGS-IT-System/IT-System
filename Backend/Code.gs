/**
 * KGS IT System — Google Sheet + Supabase (v2 · r17)
 * One Google Sheet does 3 jobs:
 *   1) QR form for staff (Web App) → sheet "Intake" → straight into Supabase (Support Inbox)
 *   2) Readable copy of every module from Supabase (one tab per module, refreshed every 5 minutes)
 *   3) Daily backup file (.json, same format as the app's Backup — can be restored in the app), keeps 30 days
 * Setup: paste this file + Form.html, reload the Sheet, then use the menu "KGS IT" (see the setup guide).
 * The Supabase password of the "sheet" user is kept in Script Properties (only editors of this script can see it).
 * Never use the secret / service_role key here.
 */
/* v2.1 (2026-12-09): no tab for the change history (auditLog: kept in Supabase + daily backup); cancelled records hidden. */
/* v2.2 (2026-12-21, app r41): signing page — a one-time link (?sign=<id>&t=<token>) shows the document; the signer signs
   with a finger and approves / rejects. The answer goes to Supabase (collection signResp) and a short line to the tab
   "SignLog". Needs Sign.html (file name "Sign") and the SQL file KGS_Supabase_SIGN_r41.sql (lets the Sheet user add signResp). */
/* v2.3 (2026-12-23): KGS font rule in every tab — any cell with Lao text = Phetsarath, everything else (English, numbers, IDs) = Times New Roman.
   A full sync (menu "ຊິງຄ໌ດຽວນີ້" or connecting Supabase) also refreshes tabs whose module is now empty (e.g. after moving to a new project).
   v2.3.1: Apps Script stops a run after 6 minutes. Each run now works at most ~4 minutes; tabs not done yet are kept in
   PENDING_TABS and finished by the next run (every 5 minutes, or press the menu again). Same for "ຈັດຟອນທຸກແຖບ". */
var NO_MIRROR = ['auditLog', 'signReq', 'signResp'];
var FONT_LO = 'Phetsarath', FONT_EN = 'Times New Roman', LAO_RX = /[\u0E80-\u0EFF]/;
function fontsFor_(vals){ return vals.map(function(r){ return r.map(function(c){ return LAO_RX.test(String(c == null ? '' : c)) ? FONT_LO : FONT_EN; }); }); }
function fonts_(rg, vals){ try{ rg.setFontFamilies(fontsFor_(vals || rg.getDisplayValues())); }catch(e){} }
function fontSheet_(sh){ try{ var r = sh.getLastRow(), c = sh.getLastColumn(); if(r && c) fonts_(sh.getRange(1, 1, r, c)); }catch(e){} }
var BUDGET_MS = 240000;
function fontAll(){
  var t0 = Date.now(), all = SpreadsheetApp.getActiveSpreadsheet().getSheets(), done = 0, p = P_(), from = Number(p.getProperty('FONT_NEXT') || 0);
  if(from >= all.length) from = 0;
  for(var i = from; i < all.length; i++){ if(Date.now() - t0 > BUDGET_MS){ p.setProperty('FONT_NEXT', String(i)); break; } fontSheet_(all[i]); done++; }
  var left = i < all.length;
  if(!left) p.deleteProperty('FONT_NEXT');
  try{ SpreadsheetApp.getUi().alert(left ? '⏳ ຈັດຟອນແລ້ວ ' + done + ' ແຖບ — ຍັງເຫຼືອ ' + (all.length - i) + ' ແຖບ. ກົດ "ຈັດຟອນທຸກແຖບ" ອີກຄັ້ງເພື່ອເຮັດຕໍ່.' : '✓ ຈັດຟອນແລ້ວທຸກແຖບ (ລາວ = Phetsarath · ອັງກິດ = Times New Roman)'); }catch(e){}
}
var VER = '2.3.1', SHEET = 'Intake', CFG = 'Config', INDEX = 'ສາລະບານ', TZ_DEF = 'Asia/Vientiane';
var HEAD = ['Timestamp','RefNo','ReceivedDate','EmpCode','Category','Description','Urgency','Location','Status','Supabase'];
var CATS = ['Job365','ລົງທະບຽນ / ຖອນສິດພະນັກງານ','ບັນຊີ / ອີເມວ / ລະຫັດ (ຊ່ວຍຕັ້ງຄ່າ)','ຊອບແວ / ແອັບ ວິທີໃຊ້','ເອກະສານ / ຂໍ້ມູນ / ລາຍງານ','ຊ່ວຍເລື່ອງເນັດທົ່ວໄປ','ພັດທະນາລະບົບ / ແອັບ','ຄອມ / ອຸປະກອນມີບັນຫາ','ອື່ນໆ'];
var URG = ['Low','Medium','High'];
var T = 'kgs_records', KEEP_BACKUPS = 30;

function P_(){ return PropertiesService.getScriptProperties(); }
function tz_(){ return Session.getScriptTimeZone() || TZ_DEF; }
function now_(){ return Utilities.formatDate(new Date(), tz_(), 'yyyy-MM-dd HH:mm:ss'); }

/* ================= menu ================= */
function onOpen(){
  SpreadsheetApp.getUi().createMenu('KGS IT')
    .addItem('1) ຕັ້ງຄ່າຄັ້ງທຳອິດ (setup)', 'setup')
    .addItem('2) ເຊື່ອມ Supabase', 'connectSupabase')
    .addSeparator()
    .addItem('ຊິງຄ໌ດຽວນີ້', 'syncNow')
    .addItem('ສຳຮອງດຽວນີ້ (.json → Drive)', 'backupNow')
    .addItem('ກວດສະຖານະ', 'showStatus')
    .addItem('ຈັດຟອນທຸກແຖບ (ລາວ / ອັງກິດ)', 'fontAll')
    .addSeparator()
    .addItem('ຕັດການເຊື່ອມ Supabase', 'disconnectSupabase')
    .addToUi();
}

function setup(){
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if(sh.getLastRow() === 0){ sh.appendRow(HEAD); }
  else if(String(sh.getRange(1, HEAD.length).getValue()) !== 'Supabase'){ sh.getRange(1, HEAD.length).setValue('Supabase'); }
  sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold'); fontSheet_(sh);
  var key = P_().getProperty('PULL_KEY');
  if(!key){ key = Utilities.getUuid().replace(/-/g,'').slice(0,24); P_().setProperty('PULL_KEY', key); }
  writeConfig_();
  try{ SpreadsheetApp.getUi().alert('✓ ຕັ້ງຄ່າແລ້ວ\n\nPull Key ຢູ່ທີ່ຊີດ Config (B3).\nຕໍ່ໄປ: Deploy → New deployment → Web app (Execute as: Me · Who has access: Anyone).'); }catch(e){}
}

function writeConfig_(){
  var ss = SpreadsheetApp.getActiveSpreadsheet(), cf = ss.getSheetByName(CFG) || ss.insertSheet(CFG), p = P_();
  var rows = [
    ['ລາຍການ', 'ຄ່າ'],
    ['ເວີຊັນ', 'KGS IT Sheet v' + VER],
    ['Pull Key (ໃສ່ໃນລະບົບ KGS IT)', p.getProperty('PULL_KEY') || '— ກົດ KGS IT › 1) setup'],
    ['Supabase', p.getProperty('SB_URL') ? ('ເຊື່ອມແລ້ວ · ' + (p.getProperty('SB_EMAIL') || '')) : 'ຍັງບໍ່ເຊື່ອມ — ກົດ KGS IT › 2) ເຊື່ອມ Supabase'],
    ['ຊິງຄ໌ລ່າສຸດ', p.getProperty('LAST_SYNC') || '—'],
    ['ສຳຮອງລ່າສຸດ', p.getProperty('LAST_BACKUP') || '—'],
    ['ບັນຫາລ່າສຸດ', p.getProperty('LAST_ERROR') || '—'],
    ['ໝາຍເຫດ', 'ຢ່າແຊຣ໌ Sheet ນີ້ ແລະ Pull Key. ແຖບຂໍ້ມູນແຕ່ລະໂມດູນເປັນສຳເນົາອ່ານຢ່າງດຽວ — ແກ້ໄຂໃນລະບົບ KGS IT ເທົ່ານັ້ນ.']
  ];
  cf.clear(); cf.getRange(1, 1, rows.length, 2).setValues(rows); fonts_(cf.getRange(1, 1, rows.length, 2), rows);
  cf.getRange(1, 1, 1, 2).setFontWeight('bold'); cf.setColumnWidth(1, 240); cf.setColumnWidth(2, 520);
}

/* ================= Web App (QR form + app link) ================= */
function doGet(e){
  var p = (e && e.parameter) || {};
  if(p.action === 'pull') return pull_(p);
  if(p.sign) return signPage_(p);
  if(p.action === 'ping') return out_(p, {ok:true, app:'KGS-IT-QR', ver:VER, supabase:!!P_().getProperty('SB_URL'), lastSync:P_().getProperty('LAST_SYNC') || '', time:new Date().toISOString()});
  var t = HtmlService.createTemplateFromFile('Form');
  t.loc = clean_(p.loc, 60).replace(/^'/, '');
  return t.evaluate().setTitle('KGS IT Support · ແຈ້ງບັນຫາ').addMetaTag('viewport','width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}
function getCats(){ return {cats:CATS}; }

/* called by Form.html */
function submit(rec){
  rec = rec || {};
  var code = clean_(rec.empCode, 30).toUpperCase(), desc = clean_(rec.description, 1500);
  var cat = CATS.indexOf(rec.category) > -1 ? rec.category : 'ອື່ນໆ';
  var urg = URG.indexOf(rec.urgency) > -1 ? rec.urgency : 'Medium';
  var loc = clean_(rec.location, 120);
  if(!code || !desc) throw new Error('ກະລຸນາໃສ່ລະຫັດພະນັກງານ ແລະ ລາຍລະອຽດ');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  var ref, row;
  try{
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
    if(!sh) throw new Error('ຍັງບໍ່ໄດ້ Run setup');
    var now = new Date(), y = Utilities.formatDate(now, tz_(), 'yyyy'), pre = 'QR-' + y + '-', mx = 0, n = sh.getLastRow();
    if(n > 1){ sh.getRange(2, 2, n-1, 1).getValues().forEach(function(r){ var t = String(r[0]); if(t.indexOf(pre) === 0){ var k = parseInt(t.slice(pre.length), 10); if(k > mx) mx = k; } }); }
    try{ mx = Math.max(mx, sbMaxRef_(pre)); }catch(e){}            /* also count Inbox items added inside the app */
    ref = pre + ('00' + (mx+1)).slice(-3);
    sh.appendRow([now, ref, Utilities.formatDate(now, tz_(), 'yyyy-MM-dd'), code, cat, desc, urg, loc, 'ໃໝ່', '']);
    row = sh.getLastRow(); fonts_(sh.getRange(row, 1, 1, HEAD.length));
  } finally { lock.releaseLock(); }
  try{ pushIntake_(); }catch(e){}                                 /* goes to Supabase now; if it fails the 5-minute job retries */
  return {refNo:ref};
}

/* app fallback: read Intake rows with the Pull Key (used when the app pulls directly) */
function pull_(p){
  var key = P_().getProperty('PULL_KEY');
  if(!key || p.key !== key) return out_(p, {ok:false, error:'bad key'});
  var since = parseInt(p.since || '0', 10) || 0, sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET), rows = [], n = sh ? sh.getLastRow() : 0;
  if(n > 1){
    var start = Math.max(2, since + 1);
    if(start <= n){
      sh.getRange(start, 1, n - start + 1, 9).getValues().forEach(function(r, i){ if(!r[1]) return;
        rows.push({row:start+i, refNo:String(r[1]), receivedDate:fmt_(r[2]), empCode:String(r[3]), category:String(r[4]), description:String(r[5]), urgency:String(r[6]), location:String(r[7])}); });
    }
  }
  return out_(p, {ok:true, last:n, rows:rows, supabase:!!P_().getProperty('SB_URL')});
}

/* ================= Supabase ================= */
function connectSupabase(){
  var ui = SpreadsheetApp.getUi(), p = P_();
  function ask(q, def){ var r = ui.prompt('ເຊື່ອມ Supabase', q + (def ? '\n(ປະວ່າງ = ໃຊ້ຄ່າເກົ່າ)' : ''), ui.ButtonSet.OK_CANCEL); if(r.getSelectedButton() !== ui.Button.OK) throw new Error('cancel'); return r.getResponseText().trim() || def || ''; }
  try{
    var url = ask('1/4  Project URL (https://xxxx.supabase.co)', p.getProperty('SB_URL')).replace(/\/+$/, '');
    if(!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(url)) return ui.alert('⚠ Project URL ບໍ່ຖືກ');
    var key = ask('2/4  Publishable key (sb_publishable_…)', p.getProperty('SB_KEY'));
    if(/^sb_secret_/i.test(key) || /service_role/.test(jwtRole_(key))) return ui.alert('⛔ ນີ້ແມ່ນ secret / service_role key — ຫ້າມໃຊ້. ໃຫ້ໃຊ້ Publishable key.');
    var em = ask('3/4  Email ຂອງ user "sheet" (ສ້າງໃນ Supabase › Authentication)', p.getProperty('SB_EMAIL'));
    var pw = ask('4/4  ລະຫັດຜ່ານຂອງ user ນີ້', p.getProperty('SB_PW') ? '(ເກົ່າ)' : '');
    if(pw === '(ເກົ່າ)') pw = p.getProperty('SB_PW');
    p.setProperties({SB_URL:url, SB_KEY:key, SB_EMAIL:em, SB_PW:pw}); p.deleteProperty('SB_REFRESH'); CacheService.getScriptCache().remove('SB_TOK');
    tok_(true);
    var who = sb_('GET', '/rest/v1/kgs_members?select=role&user_id=eq.' + encodeURIComponent(P_().getProperty('SB_UID')));
    if(!who || !who.length) throw new Error('user ນີ້ຍັງບໍ່ຢູ່ໃນ kgs_members — ຣັນ SQL ຂັ້ນ 2');
    installTriggers_();
    var r = syncCore_(true), b = '';
    try{ b = backupCore_(); }catch(e){ b = 'ສຳຮອງບໍ່ສຳເລັດ: ' + e.message; }
    writeConfig_();
    ui.alert('✓ ເຊື່ອມ Supabase ສຳເລັດ (role: ' + who[0].role + ')\n\nສົ່ງ Inbox ຂຶ້ນ: ' + r.pushed + ' · ອັບເດດແຖບ: ' + r.tabs.length + '\n' + b + '\n\nລະບົບຈະຊິງຄ໌ທຸກ 5 ນາທີ ແລະ ສຳຮອງທຸກມື້ ເວລາ 01:00.');
  }catch(e){
    if(e.message === 'cancel') return;
    P_().setProperty('LAST_ERROR', now_() + ' — ' + e.message); writeConfig_();
    ui.alert('⚠ ເຊື່ອມບໍ່ສຳເລັດ\n\n' + e.message);
  }
}
function disconnectSupabase(){
  var ui = SpreadsheetApp.getUi();
  if(ui.alert('ຕັດການເຊື່ອມ Supabase?', 'ຟອມ QR ຍັງໃຊ້ໄດ້ (ບັນທຶກໃນ Sheet). ແຖບສຳເນົາຈະບໍ່ອັບເດດ.', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  ['SB_URL','SB_KEY','SB_EMAIL','SB_PW','SB_REFRESH','SB_UID','SINCE'].forEach(function(k){ P_().deleteProperty(k); });
  CacheService.getScriptCache().remove('SB_TOK');
  ScriptApp.getProjectTriggers().forEach(function(t){ if(['syncJob','backupJob'].indexOf(t.getHandlerFunction()) > -1) ScriptApp.deleteTrigger(t); });
  writeConfig_(); ui.alert('ຕັດແລ້ວ');
}
function installTriggers_(){
  ScriptApp.getProjectTriggers().forEach(function(t){ if(['syncJob','backupJob'].indexOf(t.getHandlerFunction()) > -1) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('syncJob').timeBased().everyMinutes(5).create();
  ScriptApp.newTrigger('backupJob').timeBased().everyDays(1).atHour(1).create();
}
function jwtRole_(k){ try{ var s = String(k).split('.')[1]; return JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(s + '==='.slice((s.length + 3) % 4))).getDataAsString()).role || ''; }catch(e){ return ''; } }

function auth_(body, grant){
  var p = P_(), r = UrlFetchApp.fetch(p.getProperty('SB_URL') + '/auth/v1/token?grant_type=' + grant, {method:'post', contentType:'application/json', headers:{apikey:p.getProperty('SB_KEY')}, payload:JSON.stringify(body), muteHttpExceptions:true});
  var j = {}; try{ j = JSON.parse(r.getContentText() || '{}'); }catch(e){}
  if(r.getResponseCode() >= 300) throw new Error(/invalid/i.test(j.msg || j.error_description || j.code || '') ? 'Email ຫຼື ລະຫັດຜ່ານ Supabase ບໍ່ຖືກ' : ('Supabase auth ' + r.getResponseCode() + ' ' + (j.msg || j.message || '')));
  p.setProperty('SB_REFRESH', j.refresh_token); if(j.user) p.setProperty('SB_UID', j.user.id);
  CacheService.getScriptCache().put('SB_TOK', j.access_token, Math.max(60, Math.min(3000, (j.expires_in || 3600) - 300)));
  return j.access_token;
}
function tok_(force){
  var c = CacheService.getScriptCache(), t = force ? null : c.get('SB_TOK'), p = P_();
  if(t) return t;
  if(p.getProperty('SB_REFRESH')){ try{ return auth_({refresh_token:p.getProperty('SB_REFRESH')}, 'refresh_token'); }catch(e){} }
  return auth_({email:p.getProperty('SB_EMAIL'), password:p.getProperty('SB_PW')}, 'password');
}
function sb_(method, path, body, prefer, retried){
  var p = P_(); if(!p.getProperty('SB_URL')) throw new Error('ຍັງບໍ່ເຊື່ອມ Supabase');
  var h = {apikey:p.getProperty('SB_KEY'), Authorization:'Bearer ' + tok_()}; if(prefer) h.Prefer = prefer;
  var o = {method:method.toLowerCase(), headers:h, muteHttpExceptions:true}; if(body !== undefined){ o.contentType = 'application/json'; o.payload = JSON.stringify(body); }
  var r = UrlFetchApp.fetch(p.getProperty('SB_URL') + path, o), code = r.getResponseCode(), txt = r.getContentText();
  if(code === 401 && !retried){ CacheService.getScriptCache().remove('SB_TOK'); return sb_(method, path, body, prefer, true); }
  var j = null; try{ j = txt ? JSON.parse(txt) : null; }catch(e){}
  if(code >= 300){
    var m = j && (j.message || j.msg) || txt;
    if(j && (j.code === 'PGRST205' || j.code === '42P01')) m = 'ຍັງບໍ່ໄດ້ຣັນ KGS_Supabase_SETUP.sql';
    else if(j && j.code === '42501') m = 'user ນີ້ບໍ່ມີສິດ (ກວດ kgs_members / role)';
    throw new Error('Supabase ' + code + ' — ' + String(m).slice(0, 200));
  }
  return j;
}
function sbMaxRef_(pre){
  if(!P_().getProperty('SB_URL')) return 0;
  var rows = sb_('GET', '/rest/v1/' + T + '?select=ref:data->>refNo&coll=eq.intake&data->>refNo=like.' + encodeURIComponent(pre + '*')) || [], mx = 0;
  rows.forEach(function(r){ var k = parseInt(String(r.ref || '').slice(pre.length), 10); if(k > mx) mx = k; });
  return mx;
}

/* Intake rows → Supabase 'intake' (same id the app uses: qr_<RefNo>; never overwrites an item the officer already handled) */
function pushIntake_(){
  if(!P_().getProperty('SB_URL')) return 0;
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET); if(!sh) return 0;
  var n = sh.getLastRow(); if(n < 2) return 0;
  var v = sh.getRange(2, 1, n-1, HEAD.length).getValues(), recs = [], rowsIdx = [];
  v.forEach(function(r, i){
    if(!r[1] || String(r[9]).indexOf('ok') === 0) return;
    recs.push({coll:'intake', id:'qr_' + String(r[1]), deleted:false, data:{refNo:String(r[1]), receivedDate:fmt_(r[2]), empCode:String(r[3]), category:String(r[4]) || 'ອື່ນໆ', description:String(r[5]), urgency:String(r[6]) || 'Medium',
      location:String(r[7]), status:'ໃໝ່', source:'Google Sheet', _sheetRow:i + 2, _createdAt:(r[0] instanceof Date ? r[0] : new Date()).toISOString()}});
    rowsIdx.push(i + 2);
  });
  if(!recs.length) return 0;
  for(var k = 0; k < recs.length; k += 200){
    sb_('POST', '/rest/v1/' + T + '?on_conflict=coll,id', recs.slice(k, k + 200), 'resolution=ignore-duplicates,return=minimal');
  }
  var stamp = 'ok ' + now_();
  rowsIdx.forEach(function(rw){ sh.getRange(rw, HEAD.length).setValue(stamp); });
  return recs.length;
}

/* ================= readable copy: one tab per module ================= */
function syncJob(){ try{ syncCore_(false); }catch(e){ P_().setProperty('LAST_ERROR', now_() + ' — ' + e.message); } }
function syncNow(){
  var ui = SpreadsheetApp.getUi();
  try{ var r = syncCore_(true); writeConfig_(); ui.alert((r.left ? '⏳ ຊິງຄ໌ແລ້ວບາງສ່ວນ — ຍັງເຫຼືອ ' + r.left + ' ແຖບ. ກົດ "ຊິງຄ໌ດຽວນີ້" ອີກຄັ້ງ (ຫຼື ລໍຖ້າ 5 ນາທີ ລະບົບເຮັດຕໍ່ເອງ).' : '✓ ຊິງຄ໌ແລ້ວ') + '\nສົ່ງ Inbox ຂຶ້ນ: ' + r.pushed + '\nອັບເດດແຖບ: ' + (r.tabs.length || '—')); }
  catch(e){ P_().setProperty('LAST_ERROR', now_() + ' — ' + e.message); writeConfig_(); ui.alert('⚠ ' + e.message); }
}
function syncCore_(full){
  var t0 = Date.now(), lock = LockService.getScriptLock(); if(!lock.tryLock(25000)) return {pushed:0, tabs:[]};
  try{
    try{ var ih = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET); if(ih) fontSheet_(ih); }catch(e){}
    var p = P_(), pushed = pushIntake_(), since = full ? '' : (p.getProperty('SINCE') || ''), from = since ? new Date(new Date(since).getTime() - 120000).toISOString() : '';
    var changed = {}, maxTs = since, off = 0, page;
    do{
      page = sb_('GET', '/rest/v1/' + T + '?select=coll,updated_at&order=updated_at.asc&limit=1000&offset=' + off + (from ? '&updated_at=gte.' + encodeURIComponent(from) : '')) || [];
      page.forEach(function(r){ changed[r.coll] = 1; if(!maxTs || new Date(r.updated_at) > new Date(maxTs)) maxTs = r.updated_at; });
      off += 1000;
    } while(page.length === 1000);
    var meta = loadMeta_(changed['_meta'] || full), tabs = [];
    var pend = []; try{ pend = JSON.parse(p.getProperty('PENDING_TABS') || '[]'); }catch(e){}                     /* v2.3.1: finish what the last run left, first */
    if(full && !pend.length) Object.keys(p.getProperties()).forEach(function(k){ if(k.indexOf('TAB_') === 0) changed[k.slice(4)] = 1; });   /* v2.3: also clear tabs of modules that are now empty */
    var ok_ = function(c){ return c.charAt(0) !== '_' && NO_MIRROR.indexOf(c) < 0; }, todo = pend.filter(ok_), left = [];
    Object.keys(changed).filter(ok_).sort().forEach(function(c){ if(todo.indexOf(c) < 0) todo.push(c); });
    todo.forEach(function(c){ if(left.length || Date.now() - t0 > BUDGET_MS){ left.push(c); return; } writeTab_(c, meta); tabs.push(c); });
    if(left.length) p.setProperty('PENDING_TABS', JSON.stringify(left)); else p.deleteProperty('PENDING_TABS');
    if(tabs.length || full) writeIndex_(meta);
    if(maxTs) p.setProperty('SINCE', maxTs);
    p.setProperty('LAST_SYNC', now_()); p.deleteProperty('LAST_ERROR');
    return {pushed:pushed, tabs:tabs, left:left.length};
  } finally { lock.releaseLock(); }
}
function loadMeta_(refresh){
  var p = P_(), m = p.getProperty('META');
  if(refresh || !m){ var r = sb_('GET', '/rest/v1/' + T + '?select=data&coll=eq._meta&id=eq.labels') || []; m = JSON.stringify(r.length ? r[0].data : {}); try{ p.setProperty('META', m); }catch(e){} }
  try{ return JSON.parse(m) || {}; }catch(e){ return {}; }
}
function allRows_(coll){
  var out = [], off = 0, page;
  do{
    page = sb_('GET', '/rest/v1/' + T + '?select=id,data,updated_at&coll=eq.' + encodeURIComponent(coll) + '&deleted=is.false&order=id.asc&limit=1000&offset=' + off) || [];
    /* v2.1: records cancelled in the app (soft delete, data._deleted) are not shown in the Sheet */
    out = out.concat(page.filter(function(r){ return !(r.data && r.data._deleted === true); })); off += 1000;
  } while(page.length === 1000);
  return out;
}
function tabFor_(coll, title){
  var ss = SpreadsheetApp.getActiveSpreadsheet(), p = P_(), id = p.getProperty('TAB_' + coll), sh = null;
  if(id){ ss.getSheets().forEach(function(s){ if(String(s.getSheetId()) === id) sh = s; }); }
  var name = String(title || coll).replace(/[\[\]\*\?\/\\:]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90) || coll;
  if(!sh){ var nm = name, i = 2; while(ss.getSheetByName(nm)) nm = name + ' (' + (i++) + ')'; sh = ss.insertSheet(nm); p.setProperty('TAB_' + coll, String(sh.getSheetId())); }
  else if(sh.getName() !== name && !ss.getSheetByName(name)) sh.setName(name);
  return sh;
}
function cell_(v){
  if(v === null || v === undefined) return '';
  if(typeof v === 'object') v = JSON.stringify(v);
  v = String(v); if(v.length > 45000) v = v.slice(0, 45000) + '…';
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
function writeTab_(coll, meta){
  var mod = (meta.modules || {})[coll] || {}, rows = allRows_(coll), keys = [], seen = {}, labels = {};
  (mod.fields || []).forEach(function(f){ if(!seen[f[0]]){ seen[f[0]] = 1; keys.push(f[0]); labels[f[0]] = f[1]; } });
  rows.forEach(function(r){ Object.keys(r.data || {}).forEach(function(k){ if(!seen[k] && k.charAt(0) !== '_'){ seen[k] = 1; keys.push(k); } }); });
  var head = keys.map(function(k){ return labels[k] || k; }).concat(['ID ໃນລະບົບ', 'ອັບເດດ (Supabase)']);
  var vals = rows.map(function(r){ return keys.map(function(k){ return cell_((r.data || {})[k]); }).concat([r.id, Utilities.formatDate(new Date(r.updated_at), tz_(), 'yyyy-MM-dd HH:mm')]); });
  var sh = tabFor_(coll, mod.title ? mod.title : coll);
  sh.clear(); sh.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(function(x){ x.remove(); });
  var all = [head].concat(vals);
  var rg = sh.getRange(1, 1, all.length, head.length); rg.setNumberFormat('@'); rg.setValues(all); fonts_(rg, all);
  sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#0b2a4a').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  var pr = sh.protect(); pr.setDescription('ສຳເນົາຈາກ Supabase — ແກ້ໄຂໃນລະບົບ KGS IT'); pr.setWarningOnly(true);
  P_().setProperty('CNT_' + coll, String(rows.length));
}
function writeIndex_(meta){
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(INDEX) || ss.insertSheet(INDEX, 0), p = P_(), props = p.getProperties(), rows = [['ໂມດູນ', 'ຊື່', 'ຈຳນວນ', 'ແຖບ']];
  Object.keys(props).filter(function(k){ return k.indexOf('TAB_') === 0; }).map(function(k){ return k.slice(4); }).sort().forEach(function(c){
    var tab = null; ss.getSheets().forEach(function(s){ if(String(s.getSheetId()) === props['TAB_' + c]) tab = s; });
    if(!tab) return;
    rows.push([c, ((meta.modules || {})[c] || {}).title || c, Number(props['CNT_' + c] || 0), tab.getName()]);
  });
  sh.clear(); sh.getRange(1, 1, rows.length, 4).setValues(rows); sh.getRange(1, 1, 1, 4).setFontWeight('bold');
  sh.getRange(rows.length + 2, 1, 1, 2).setValues([['ອັບເດດ', now_() + ' · ທຸກແຖບເປັນສຳເນົາອ່ານຢ່າງດຽວ — ແກ້ໄຂໃນລະບົບ KGS IT']]);
  fontSheet_(sh);
  sh.setFrozenRows(1);
}

/* ================= daily backup (.json in Drive, same format as the app Backup) ================= */
function backupJob(){ try{ backupCore_(); }catch(e){ P_().setProperty('LAST_ERROR', now_() + ' — backup: ' + e.message); } }
function backupNow(){ var ui = SpreadsheetApp.getUi(); try{ var m = backupCore_(); writeConfig_(); ui.alert('✓ ' + m); }catch(e){ ui.alert('⚠ ' + e.message); } }
function backupCore_(){
  var out = {}, off = 0, page, n = 0;
  do{
    page = sb_('GET', '/rest/v1/' + T + '?select=coll,id,data&deleted=is.false&order=coll.asc,id.asc&limit=1000&offset=' + off) || [];
    page.forEach(function(r){ if(r.coll.charAt(0) === '_') return; (out[r.coll] = out[r.coll] || {})[r.id] = r.data; n++; });
    off += 1000;
  } while(page.length === 1000);
  var p = P_(), fid = p.getProperty('BACKUP_FOLDER'), folder = null;
  if(fid){ try{ folder = DriveApp.getFolderById(fid); if(folder.isTrashed()) folder = null; }catch(e){ folder = null; } }
  if(!folder){ folder = DriveApp.createFolder('KGS_IT_Backups'); p.setProperty('BACKUP_FOLDER', folder.getId()); }
  var name = 'kgs-it-backup-' + Utilities.formatDate(new Date(), tz_(), 'yyyy-MM-dd') + '.json';
  var old = folder.getFilesByName(name); while(old.hasNext()) old.next().setTrashed(true);
  folder.createFile(name, JSON.stringify(out, null, 1), 'application/json');
  var files = [], it = folder.getFiles(); while(it.hasNext()){ var f = it.next(); if(/^kgs-it-backup-.*\.json$/.test(f.getName())) files.push(f); }
  files.sort(function(a, b){ return b.getDateCreated() - a.getDateCreated(); });
  files.slice(KEEP_BACKUPS).forEach(function(f){ f.setTrashed(true); });
  p.setProperty('LAST_BACKUP', now_() + ' · ' + n + ' ລາຍການ · ' + name);
  return 'ສຳຮອງແລ້ວ ' + n + ' ລາຍການ → Drive/KGS_IT_Backups/' + name;
}

function showStatus(){
  writeConfig_(); var p = P_();
  SpreadsheetApp.getUi().alert('KGS IT Sheet v' + VER + '\n\nSupabase: ' + (p.getProperty('SB_URL') ? 'ເຊື່ອມແລ້ວ (' + p.getProperty('SB_EMAIL') + ')' : 'ຍັງບໍ່ເຊື່ອມ') +
    '\nຊິງຄ໌ລ່າສຸດ: ' + (p.getProperty('LAST_SYNC') || '—') + '\nສຳຮອງລ່າສຸດ: ' + (p.getProperty('LAST_BACKUP') || '—') + '\nບັນຫາ: ' + (p.getProperty('LAST_ERROR') || '—') +
    '\nTrigger: ' + ScriptApp.getProjectTriggers().map(function(t){ return t.getHandlerFunction(); }).join(', '));
}

/* ================= signing page (app r41) ================= */
var SIGN_LOG = 'SignLog', SIGN_HEAD = ['Timestamp','RequestId','Form','DocNo','Box','Signer','Decision','Note'];
var DEC_AP = ['Approved','Conditional','Rejected'], DEC_OT = ['Agree','Disagree'];
function signPage_(p){
  var t = HtmlService.createTemplateFromFile('Sign');
  var sid = String(p.sign || ''), tok = String(p.t || '');
  t.sid = /^sq_[A-Za-z0-9]{16}$/.test(sid) ? sid : ''; t.tok = /^[A-Za-z0-9]{32}$/.test(tok) ? tok : '';   /* only safe characters reach the page */
  return t.evaluate().setTitle('KGS · ເຊັນເອກະສານ / Sign document').addMetaTag('viewport','width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}
function sameTok_(a, b){ a = String(a || ''); b = String(b || ''); if(!a || a.length !== b.length) return false; var d = 0; for(var i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
/* checks the link; returns the request or a reason it cannot be used */
function signCheck_(id, tok){
  if(!/^sq_[A-Za-z0-9]{16}$/.test(String(id || '')) || !/^[A-Za-z0-9]{32}$/.test(String(tok || ''))) return {why:'bad'};
  if(!P_().getProperty('SB_URL')) return {why:'offline'};
  var rows = sb_('GET', '/rest/v1/' + T + '?select=data,deleted&coll=eq.signReq&id=eq.' + encodeURIComponent(id)) || [];
  if(!rows.length || rows[0].deleted || !rows[0].data || rows[0].data._deleted) return {why:'bad'};
  var q = rows[0].data;
  if(!sameTok_(q.tok, tok)) return {why:'bad'};
  var done = sb_('GET', '/rest/v1/' + T + '?select=id&coll=eq.signResp&id=eq.' + encodeURIComponent(id)) || [];
  if(done.length || q.status === 'signed' || q.status === 'rejected') return {why:'used', q:q};
  if(q.status === 'cancelled') return {why:'cancelled', q:q};
  if(!q.expires || new Date(q.expires).getTime() < Date.now()) return {why:'expired', q:q};
  return {q:q};
}
/* called by Sign.html */
function signLoad(id, tok){
  try{
    var c = signCheck_(id, tok), q = c.q || {};
    var head = {docNo:q.docNo || '', title:q.title || '', form:q.form || '', company:q.company || 'KGS', signerName:q.signerName || '', signerPos:q.signerPos || ''};
    if(c.why) return {ok:false, why:c.why, doc:head};
    head.slotLo = q.slotLo || ''; head.slotEn = q.slotEn || ''; head.slotPos = q.slotPos || ''; head.approver = !!q.approver;
    head.expires = q.expires; head.html = String(q.html || '');
    return {ok:true, doc:head};
  }catch(e){ P_().setProperty('LAST_ERROR', now_() + ' — sign: ' + e.message); return {ok:false, why:'error'}; }
}
function signSubmit(id, tok, f){
  f = f || {};
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try{
    var c = signCheck_(id, tok); if(c.why) return {ok:false, why:c.why};
    var q = c.q, dec = String(f.decision || ''), allowed = q.approver ? DEC_AP : DEC_OT;
    if(allowed.indexOf(dec) < 0) return {ok:false, why:'form', msg:'decision'};
    var note = txt_(f.note, 500), name = txt_(f.name, 80) || q.signerName;
    if(dec !== 'Approved' && dec !== 'Agree' && !note) return {ok:false, why:'form', msg:'note'};
    var d = String(f.d || '');
    if(d.length < 8 || d.length > 60000 || !/^[ML0-9 .l\-]+$/.test(d)) return {ok:false, why:'form', msg:'signature'};
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 200"><path d="' + d + '" fill="none" stroke="#0b1f3a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var at = new Date().toISOString();
    var data = {reqId:id, decision:dec, note:note, name:name, img:'data:image/svg+xml;base64,' + Utilities.base64Encode(svg, Utilities.Charset.UTF_8), at:at, ua:txt_(f.ua, 160), _createdAt:at};
    try{ sb_('POST', '/rest/v1/' + T, [{coll:'signResp', id:id, deleted:false, data:data}], 'return=minimal'); }
    catch(e){ if(/409|23505|duplicate/i.test(e.message)) return {ok:false, why:'used'}; throw e; }
    try{ logSign_(at, q, id, name, dec, note); }catch(e){}
    return {ok:true, at:at, decision:dec};
  }catch(e){ P_().setProperty('LAST_ERROR', now_() + ' — sign: ' + e.message); return {ok:false, why:'error'}; }
  finally { lock.releaseLock(); }
}
function logSign_(at, q, id, name, dec, note){
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(SIGN_LOG);
  if(!sh){ sh = ss.insertSheet(SIGN_LOG); sh.appendRow(SIGN_HEAD); sh.setFrozenRows(1); sh.getRange(1, 1, 1, SIGN_HEAD.length).setFontWeight('bold'); }
  sh.appendRow([new Date(at), id, clean_(q.form, 40), clean_(q.docNo, 40), clean_(q.slotEn, 40), clean_(name, 80), dec, clean_(note, 300)]);
  fontSheet_(sh);
}
function txt_(s, max){ return String(s == null ? '' : s).replace(/[\u0000-\u0009\u000b-\u001f<>]+/g, ' ').trim().slice(0, max); }

/* ================= helpers ================= */
function out_(p, obj){
  var s = JSON.stringify(obj), cb = String(p.callback || '');
  if(/^[A-Za-z_$][\w$]{0,60}$/.test(cb)) return ContentService.createTextOutput(cb + '(' + s + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON);
}
function clean_(s, max){ var t = String(s == null ? '' : s).replace(/[\u0000-\u0009\u000b-\u001f]+/g, ' ').trim().slice(0, max); return /^[=+\-@]/.test(t) ? "'" + t : t; }
function fmt_(d){ return d instanceof Date ? Utilities.formatDate(d, tz_(), 'yyyy-MM-dd') : String(d || ''); }
