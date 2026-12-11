/* GetSafe – address-based project check wizard (no storage, no external calls). */
(function () {
  'use strict';
  var root = document.getElementById('wz');
  if (!root || !window.GS_RULES || !window.GS_WZ || !window.GS_LOC) { return; }
  var D = window.GS_WZ, L = window.GS_LOC, RULES = window.GS_RULES;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ROOT = (document.querySelector('link[rel="stylesheet"]').getAttribute('href') || '').replace(/assets\/style\.css.*$/, '');

  // ---------- localities ----------
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/["'״׳`\-־–—.,()]/g, '').replace(/\s+/g, '')
      .replace(/יי/g, 'י').replace(/וו/g, 'ו');
  }
  var LOCS = L.l.map(function (r, i) { return { i: i, name: r[0], d: L.d[r[1]], a: r[2], c: L.c[r[3]] || '', pop: r[4] || 0, slug: r[5] || '', av: r[6] || '', n: norm(r[0]) }; });
  var BYN = {}; LOCS.forEach(function (x) { if (!BYN[x.n]) BYN[x.n] = x; });
  function search(q) {
    var n = norm(q); if (!n) return [];
    var a = [], b = [];
    LOCS.forEach(function (x) { var p = x.n.indexOf(n); if (p === 0) a.push(x); else if (p > 0) b.push(x); });
    var s = function (x, y) { return y.pop - x.pop || x.name.localeCompare(y.name, 'he'); };
    return a.sort(s).concat(b.sort(s)).slice(0, 8);
  }

  var city = $('#wz-city'), list = $('#wz-city-list'), locBox = $('#wz-loc'), sel = null, opts = [], act = -1;
  function closeList() { list.hidden = true; city.setAttribute('aria-expanded', 'false'); city.removeAttribute('aria-activedescendant'); act = -1; }
  function render() {
    list.innerHTML = '';
    if (!opts.length) { closeList(); $('#wz-city-st').textContent = city.value.trim() ? 'לא נמצא יישוב מתאים' : ''; return; }
    opts.forEach(function (x, i) {
      var li = document.createElement('li');
      li.id = 'wz-opt-' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === act ? 'true' : 'false');
      li.innerHTML = '<strong>' + esc(x.name) + '</strong><span>' + esc(x.d ? 'מחוז ' + x.d : '') + (x.a ? ' · ' + esc(x.a) : '') + '</span>';
      li.addEventListener('mousedown', function (e) { e.preventDefault(); choose(x); });
      list.appendChild(li);
    });
    list.hidden = false; city.setAttribute('aria-expanded', 'true');
    $('#wz-city-st').textContent = opts.length + ' יישובים מתאימים. אפשר לבחור בחיצים ובמקש Enter.';
    if (act >= 0) { city.setAttribute('aria-activedescendant', 'wz-opt-' + act); var el = $('#wz-opt-' + act); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }
    else city.removeAttribute('aria-activedescendant');
  }
  function showLoc() {
    if (!sel) { locBox.hidden = true; locBox.innerHTML = ''; return; }
    var h = '<dl class="wz-dl"><div><dt>יישוב</dt><dd>' + esc(sel.name) + '</dd></div><div><dt>מחוז</dt><dd>' + esc(sel.d || 'לא צוין') + '</dd></div><div><dt>רשות מקומית</dt><dd>' + esc(sel.a || 'לא צוין') + '</dd></div><div><dt>ועדה לתכנון ובנייה</dt><dd>' + esc(sel.c || 'לא צוין בקובץ') + '</dd></div></dl>';
    if (sel.slug) h += '<p><a href="' + ROOT + 'authorities/' + sel.slug + '.html">ההנחיות והמסמכים של ' + esc(sel.av || sel.name) + ' ←</a></p>';
    if (sel.d === 'אזור יהודה ושומרון') h += '<p class="small">ביישובים באזור יהודה ושומרון התכנון והרישוי כפופים גם למנהל האזרחי ולמועצת התכנון העליונה. בכפוף לבדיקה.</p>';
    h += '<p class="small muted">מקור: קובץ היישובים של הלשכה המרכזית לסטטיסטיקה, data.gov.il. שיוך הוועדה הוא לפי הקובץ ויש לאמת אותו בתיק המידע.</p>';
    locBox.innerHTML = h; locBox.hidden = false;
  }
  function choose(x) { sel = x; city.value = x.name; closeList(); showLoc(); $('#wz-city-st').textContent = 'נבחר: ' + x.name; }
  city.addEventListener('input', function () { sel = null; showLoc(); opts = search(city.value); act = -1; render(); });
  city.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) { opts = search(city.value); } act = Math.min(act + 1, opts.length - 1); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); act = Math.max(act - 1, 0); render(); }
    else if (e.key === 'Enter') { if (!list.hidden && act >= 0 && opts[act]) { e.preventDefault(); choose(opts[act]); } else if (!list.hidden && opts.length === 1) { e.preventDefault(); choose(opts[0]); } }
    else if (e.key === 'Escape') { if (!list.hidden) { e.preventDefault(); closeList(); } }
  });
  city.addEventListener('blur', function () { setTimeout(closeList, 120); if (!sel) { var m = BYN[norm(city.value)]; if (m) choose(m); } });

  // ---------- steps ----------
  var steps = $$('.wz-step', root), prog = $$('.wz-progress li', root), cur = 0;
  function go(i) {
    cur = i;
    steps.forEach(function (s, j) { s.hidden = j !== i; });
    prog.forEach(function (p, j) { if (j === i) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current'); p.classList.toggle('done', j < i); });
    var h = $('h2', steps[i]); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
  }
  function err(i, msg) { var e = $('.wz-err', steps[i]); e.textContent = msg; e.hidden = !msg; if (msg) e.focus(); }
  function radio(name) { var r = $('input[name="' + name + '"]:checked', root); return r ? r.value : ''; }
  function validate(i) {
    if (i === 0) {
      if (!sel) { var m = BYN[norm(city.value)]; if (m) choose(m); }
      if (!sel) { err(0, 'נא לבחור יישוב מתוך הרשימה. מתחילים להקליד ובוחרים את היישוב מההצעות.'); city.focus(); return false; }
    }
    if (i === 1) {
      if (!radio('wz-type')) { err(1, 'נא לבחור סוג פרויקט.'); return false; }
      if (!radio('wz-stage')) { err(1, 'נא לבחור שלב תכנוני.'); return false; }
    }
    err(i, ''); return true;
  }
  $$('[data-next]', root).forEach(function (b) { b.addEventListener('click', function () { if (validate(cur)) { if (cur === 2) { build(); } go(cur + 1); } }); });
  $$('[data-prev]', root).forEach(function (b) { b.addEventListener('click', function () { go(Math.max(0, cur - 1)); }); });
  $$('.wz-progress button', root).forEach(function (b, j) { b.addEventListener('click', function () { if (j <= cur) { go(j); return; } for (var k = cur; k < j; k++) { if (!validate(k)) { go(k); validate(k); return; } } if (j === 3) build(); go(j); }); });

  // ---------- report ----------
  var LV = { req: ['כנראה נדרש', 'lvl-req'], often: ['נדרש לעיתים קרובות', 'lvl-often'], check: ['כדאי לבדוק', 'lvl-check'] };
  var IMPN = { H: 'גבוהה', M: 'בינונית', L: 'נמוכה' };
  var LIKN = { req: 'גבוהה', often: 'בינונית', check: 'נמוכה' };
  var OVR = { H: ['סיכון כולל גבוה', 'risk-h', 'יש כמה נושאים שעלולים לעכב את הפרויקט או לחייב תיקון תכנון אם לא מטפלים בהם מוקדם.'],
              M: ['סיכון כולל בינוני', 'risk-m', 'יש נושאים שכדאי להכניס לתכנון כבר עכשיו כדי למנוע תיקונים ועיכובים.'],
              L: ['סיכון כולל נמוך', 'risk-l', 'לא זוהו נושאים בעלי השפעה גבוהה, אבל עדיין כדאי לאמת מול תיק המידע.'] };
  var last = null;
  function state() {
    var fl = {}; $$('input[name="wz-f"]:checked', root).forEach(function (c) { fl[c.value] = true; });
    return { city: sel, street: $('#wz-street').value.trim(), num: $('#wz-num').value.trim(), pt: radio('wz-type'), st: radio('wz-stage'),
      units: $('#wz-units').value.trim(), area: $('#wz-area').value.trim(), floors: $('#wz-floors').value.trim(), base: $('#wz-base').value.trim(), fl: fl };
  }
  function srcLinks(k, s) {
    var out = (D.req[k].src || []).map(function (x) { return '<li><a href="' + esc(x[1]) + '" rel="noopener">' + esc(x[0]) + '</a></li>'; });
    if (s.city && s.city.slug && D.auth[s.city.slug] && D.auth[s.city.slug][k]) {
      D.auth[s.city.slug][k].forEach(function (x) { out.push('<li><a href="' + esc(x[1]) + '" rel="noopener">' + esc(x[0]) + '</a> <span class="host">מאתר הרשות</span></li>'); });
    }
    return out.join('');
  }
  function build() {
    var s = state();
    var res = RULES.evaluate({ st: s.st, pt: s.pt, floors: s.floors, units: s.units, fl: s.fl, auth: s.city ? (s.city.av || s.city.name) : '' });
    last = { s: s, r: res };
    var ph = res.phase, addr = [s.street, s.num].filter(Boolean).join(' ');
    var h = '';
    h += '<div class="wz-rep-head"><div><p class="kicker">דוח דרישות ראשוני · בכפוף לבדיקה</p><h2 id="wz-rep-h" tabindex="-1">הדרישות הסביבתיות לפרויקט ב' + esc(s.city.name) + '</h2>';
    h += '<ul class="wz-facts"><li><strong>כתובת:</strong> ' + esc(addr ? addr + ', ' + s.city.name : s.city.name) + '</li><li><strong>סוג:</strong> ' + esc(D.ptype[s.pt]) + '</li><li><strong>שלב:</strong> ' + esc(D.stage[s.st]) + '</li>';
    var size = []; if (s.units) size.push(s.units + ' יח״ד'); if (s.area) size.push(s.area + ' מ״ר'); if (s.floors) size.push(s.floors + ' קומות מעל הקרקע'); if (s.base) size.push(s.base + ' קומות מרתף');
    if (size.length) h += '<li><strong>גודל:</strong> ' + esc(size.join(', ')) + '</li>';
    h += '<li><strong>רשות:</strong> ' + esc(s.city.a || '') + '</li><li><strong>ועדה:</strong> ' + esc(s.city.c || 'לאמת בתיק המידע') + '</li></ul></div>';
    var o = OVR[res.overall];
    h += '<div class="wz-overall ' + o[1] + '"><strong>' + o[0] + '</strong><span>' + o[2] + '</span></div></div>';
    if (res.notes.length) h += '<p class="note-box small">' + res.notes.map(esc).join(' ') + '</p>';
    // matrix
    var cells = {}; res.items.forEach(function (it) { var key = it.l + it.imp; (cells[key] = cells[key] || []).push(it); });
    h += '<section class="wz-block" aria-labelledby="wz-mx-h"><h3 id="wz-mx-h">מטריצת סיכונים</h3><p class="small muted">שורות: ההשפעה אם מטפלים באיחור. עמודות: הסבירות שהנושא יידרש בפרויקט. כל נושא מופיע במשבצת אחת.</p>';
    h += '<div class="wz-matrix" role="table" aria-label="מטריצת סיכונים: השפעה מול סבירות"><div role="row" class="mx-row mx-headrow"><span role="columnheader" class="mx-corner">השפעה \\ סבירות</span>';
    ['check', 'often', 'req'].forEach(function (l) { h += '<span role="columnheader">' + LIKN[l] + '</span>'; });
    h += '</div>';
    ['H', 'M', 'L'].forEach(function (im) {
      h += '<div role="row" class="mx-row"><span role="rowheader" class="mx-rh">' + IMPN[im] + '</span>';
      ['check', 'often', 'req'].forEach(function (l) {
        var sc = { req: 3, often: 2, check: 1 }[l] * { H: 3, M: 2, L: 1 }[im];
        var cls = sc >= 6 ? 'mx-h' : (sc >= 3 ? 'mx-m' : 'mx-l');
        var its = (cells[l + im] || []).map(function (it) { return '<a href="#wz-it-' + it.k + '">' + esc(D.svc[it.k][0]) + '</a>'; }).join('');
        h += '<span role="cell" class="mx-cell ' + cls + '">' + (its || '<span class="mx-empty">–</span>') + '</span>';
      });
      h += '</div>';
    });
    h += '</div></section>';
    // items
    h += '<section class="wz-block" aria-labelledby="wz-it-h"><h3 id="wz-it-h">הדרישות, אחת אחת (' + res.items.length + ')</h3><ol class="wz-items">';
    res.items.forEach(function (it) {
      var q = D.req[it.k], sv = D.svc[it.k];
      h += '<li class="wz-item" id="wz-it-' + it.k + '"><div class="wz-item-head"><h4>' + esc(sv[0]) + '</h4><span class="lvl ' + LV[it.l][1] + '">' + LV[it.l][0] + '</span><span class="risk-chip risk-' + it.imp.toLowerCase() + '">השפעה באיחור: ' + IMPN[it.imp] + '</span></div>';
      h += '<p class="wz-why">' + it.w.map(esc).join(' · ') + '</p>';
      h += '<dl class="wz-kv"><div><dt>מה נדרש</dt><dd>' + esc(q.what) + '</dd></div><div><dt>באיזה שלב</dt><dd>' + esc(q.when[ph]) + '</dd></div><div><dt>המשמעות</dt><dd>' + esc(q.meaning) + '</dd></div><div><dt>הסיכון אם לא מטפלים בזמן</dt><dd>' + q.risks.map(esc).join(', ') + '. ' + esc(q.late) + '</dd></div><div><dt>טיפול מוקדם</dt><dd>' + esc(q.early) + '</dd></div></dl>';
      h += '<details><summary>מקורות רשמיים</summary><ul class="doclist">' + srcLinks(it.k, s) + '</ul></details>';
      h += '<p class="wz-links"><a href="' + ROOT + sv[1] + '">על הייעוץ: ' + esc(sv[0]) + '</a>' + (sv[2] ? ' · <a href="' + esc(sv[2]) + '" rel="noopener">' + esc(sv[3]) + '</a>' : '') + '</p></li>';
    });
    h += '</ol>';
    if (res.other.length) h += '<div class="res-other"><h4>נושאים נוספים לבדיקה (מחוץ לתחומי הייעוץ שלנו או תלויי רשות)</h4><ul>' + res.other.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '</section>';
    // early vs late
    h += '<section class="wz-block" aria-labelledby="wz-el-h"><h3 id="wz-el-h">טיפול מוקדם מול טיפול מאוחר</h3><div class="table-wrap" tabindex="0" role="region" aria-label="טבלת השוואה: טיפול מוקדם ומאוחר"><table class="wz-table"><caption class="sr-only">השוואה בין טיפול מוקדם לטיפול מאוחר בנספחים</caption><thead><tr><th scope="col">היבט</th><th scope="col">טיפול מוקדם</th><th scope="col">טיפול מאוחר</th></tr></thead><tbody>';
    D.earlyLate.forEach(function (r) { h += '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'; });
    res.items.filter(function (i) { return i.score >= 6; }).forEach(function (it) { h += '<tr><th scope="row">' + esc(D.svc[it.k][0]) + '</th><td>' + esc(D.req[it.k].early) + '</td><td>' + esc(D.req[it.k].late) + '</td></tr>'; });
    h += '</tbody></table></div></section>';
    // razore
    h += '<section class="wz-block wz-razore" aria-labelledby="wz-rz-h"><h3 id="wz-rz-h">איך רזאור מצמצמת את הסיכון</h3><p>מצמצמים את הסיכון לעלויות ולעיכובים למינימום, כי כל הנספחים מתוכננים יחד ומוקדם.</p><div class="grid g2">';
    D.way.forEach(function (w) { h += '<div class="card"><h4>' + esc(w[1]) + '</h4><p>' + esc(w[2]) + '</p></div>'; });
    h += '</div></section>';
    h += '<p class="res-disc">בכפוף לבדיקה: הדוח הוא תמונה ראשונית שמבוססת על אוגדן הדרישות הסביבתיות, הנחיות מינהל התכנון, תקני מכון התקנים ומסמכי הרשויות. הדרישות המחייבות הן אלה שבתיק המידע, בהוראות התכנית ובהנחיות הרשות. רמות הסיכון איכותיות ואינן הערכה כספית. נוצר בתאריך ' + new Date().toLocaleDateString('he-IL') + '.</p>';
    h += '<div class="btn-row wz-noprint"><button type="button" class="btn btn-amber" id="wz-send">שלחו לי את הדוח והצעת מחיר משולבת</button><button type="button" class="btn btn-ghost-dark" id="wz-print">הדפסה או שמירה כ־PDF</button><button type="button" class="btn btn-light" data-prev>שינוי הנתונים</button></div>';
    h += '<p class="print-only small">GetSafe · רזאור הנדסה וייעוץ בע״מ · קבוצת רזאור · ויטל הררי · טלפון 03-6022210 · info@razore.co.il · getsafe.co.il</p>';
    var rep = $('#wz-report'); rep.innerHTML = h;
    $('#wz-print').addEventListener('click', function () { window.print(); });
    $('#wz-send').addEventListener('click', toForm);
    $('[data-prev]', rep).addEventListener('click', function () { go(2); });
  }

  // ---------- lead form prefill ----------
  function setHidden(f, name, val) { var i = f.querySelector('input[type="hidden"][name="' + name + '"]'); if (!i) { i = document.createElement('input'); i.type = 'hidden'; i.name = name; f.insertBefore(i, f.firstChild); } i.value = val; }
  function toForm() {
    if (!last) return;
    var f = document.getElementById('wzl'); if (!f) return;
    var s = last.s, r = last.r, addr = [s.street, s.num].filter(Boolean).join(' ');
    var a = f.querySelector('[name="רשות"]'); if (a) a.value = s.city.av || s.city.name;
    var stg = f.querySelector('[name="שלב"]'); if (stg) { var want = D.stageForm[s.st] || ''; Array.prototype.forEach.call(stg.options, function (o) { if (o.value === want) stg.value = want; }); }
    var pt = f.querySelector('[name="סוג פרויקט"]'); if (pt) { var sz = []; if (s.units) sz.push(s.units + ' יח״ד'); if (s.area) sz.push(s.area + ' מ״ר'); if (s.floors) sz.push(s.floors + ' קומות'); pt.value = D.ptype[s.pt] + (sz.length ? ' (' + sz.join(', ') + ')' : ''); }
    $$('input[data-svc]', f).forEach(function (c) { c.checked = r.items.some(function (i) { return i.k === c.getAttribute('data-svc') && i.l !== 'check'; }); });
    var msg = f.querySelector('[name="הודעה"]');
    var feats = Object.keys(s.fl).map(function (k) { return D.feat[k]; }).filter(Boolean);
    if (msg && !msg.value) msg.value = 'כתובת הפרויקט: ' + (addr ? addr + ', ' : '') + s.city.name + (feats.length ? '\nמאפיינים: ' + feats.join('; ') : '');
    setHidden(f, 'כתובת הפרויקט', (addr ? addr + ', ' : '') + s.city.name);
    setHidden(f, 'יישוב, מחוז וועדה', s.city.name + ' | מחוז ' + (s.city.d || '') + ' | ' + (s.city.a || '') + ' | ' + (s.city.c || ''));
    setHidden(f, 'רמת סיכון כוללת', OVR[r.overall][0]);
    var sum = r.items.map(function (i) { return D.svc[i.k][0] + ': ' + LV[i.l][0] + ', השפעה ' + IMPN[i.imp]; }).join(' | ');
    var hid = f.querySelector('[name="תוצאת בודק הדרישות"]'); if (hid) hid.value = sum.slice(0, 1800);
    var note = document.querySelector('#wzl-wrap .prefill-note'); if (note) { note.textContent = 'הטופס מולא מראש לפי הדוח. נשאר להשלים שם, טלפון ודוא״ל.'; note.hidden = false; }
    var w = document.getElementById('wzl-wrap'); if (w && w.scrollIntoView) w.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var n = f.querySelector('[name="שם"]'); if (n) setTimeout(function () { n.focus(); }, 350);
  }

  var opened = [];
  window.addEventListener('beforeprint', function () { opened = $$('#wz-report details:not([open])'); opened.forEach(function (d) { d.open = true; }); });
  window.addEventListener('afterprint', function () { opened.forEach(function (d) { d.open = false; }); opened = []; });

  // ---------- URL prefill (?city=&type=&stage=) ----------
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('city')) { var m = BYN[norm(q.get('city'))]; if (m) choose(m); else city.value = q.get('city').slice(0, 40); }
    if (q.get('type')) { var t = $('input[name="wz-type"][value="' + q.get('type').replace(/[^a-z]/g, '') + '"]', root); if (t) t.checked = true; }
    if (q.get('stage')) { var g2 = $('input[name="wz-stage"][value="' + q.get('stage').replace(/[^a-z0-9]/g, '') + '"]', root); if (g2) g2.checked = true; }
  } catch (e) { }
  steps.forEach(function (s, j) { s.hidden = j !== 0; });
  root.classList.add('wz-ready');

  // ---------- library filter (regulations page) ----------
})();

/* regulations library filter */
(function () {
  var box = document.getElementById('lib');
  if (!box) return;
  var q = document.getElementById('lib-q'), cnt = document.getElementById('lib-count'), topic = '';
  var items = Array.prototype.slice.call(box.querySelectorAll('[data-topic]'));
  function apply() {
    var t = (q.value || '').trim(), n = 0;
    items.forEach(function (li) { var ok = (!topic || li.getAttribute('data-topic') === topic) && (!t || li.textContent.indexOf(t) >= 0); li.hidden = !ok; if (ok) n++; });
    cnt.textContent = 'מוצגים ' + n + ' מסמכים';
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-libtopic]'), function (b) {
    b.addEventListener('click', function () {
      topic = b.getAttribute('data-libtopic');
      Array.prototype.forEach.call(document.querySelectorAll('[data-libtopic]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      apply();
    });
  });
  q.addEventListener('input', apply);
  apply();
})();
