/* GetSafe – rules engine for the project check wizard.
   Shared by the browser (window.GS_RULES) and the build (node). Qualitative only. */
(function (g) {
  'use strict';
  var RANK = { req: 3, often: 2, check: 1 };
  var IMP = { H: 3, M: 2, L: 1 };
  function phaseOf(st) {
    if (st === 'tabaa' || st === 'urban') return 'plan';
    if (st === 'works') return 'works';
    if (st === 'tofes4') return 'final';
    return 'permit';
  }

  function base(st, pt, fl, auth) {
    var R = {}, O = [];
    function add(k, l, why) {
      if (!R[k] || RANK[l] > RANK[R[k].l]) { var w = R[k] ? R[k].w : []; R[k] = { l: l, w: w }; }
      if (R[k].w.indexOf(why) < 0) R[k].w.push(why);
    }
    function other(t) { if (O.indexOf(t) < 0) O.push(t); }
    var bld = ['house', 'res', 'tower', 'comm', 'public', 'industry'].indexOf(pt) >= 0;
    var heterish = ['info', 'heter', 'works', 'tama', 'urban'].indexOf(st) >= 0;
    var plan = (st === 'tabaa' || st === 'urban');
    var gbMand = ['res', 'tower', 'comm', 'public'].indexOf(pt) >= 0;
    var road = fl.road || fl.rail;
    var elec = fl.trafo || fl.power;
    var mech = fl.mech || fl.parking;
    // green building
    if (gbMand && (heterish || st === 'tofes4')) add('green', 'req', st === 'tofes4' ? 'לתעודת גמר נדרש אישור שלב ב׳ של מעבדה מאושרת' : 'בבניין מסוג זה חלה בדרך כלל חובת ת״י 5281, ואישור מקדמי הוא תנאי להגשה');
    if (gbMand && st === 'tabaa') add('green', 'often', 'תכניות רבות כוללות הוראה לעמידה בתקן הבנייה הירוקה');
    if (pt === 'house' && heterish) add('green', 'check', 'מתחת לספי החובה, אלא אם התכנית או הרשות דורשות');
    if (pt === 'industry' && heterish) add('green', 'check', 'תלוי בשימוש ובספים שבתקנות');
    // thermal
    if (bld && pt !== 'industry' && heterish) add('thermal', 'req', 'תכנון לפי ת״י 1045 חלק 1, לפי אוגדן הדרישות');
    if (pt === 'industry' && heterish) add('thermal', 'check', 'תלוי בשימוש ובחלות התקן');
    if (bld && st === 'tofes4') add('thermal', 'often', 'בדיקה בגמר במכון בקרה, במעבדה או ברשות, לפי סוג הבניין');
    if (fl.preserve && bld && heterish) add('thermal', 'often', 'במבנה לשימור צריך לתאם את פתרונות הבידוד עם הנחיות השימור');
    // energy rating
    if (gbMand && (heterish || st === 'tofes4')) add('rating', 'often', 'פרק האנרגיה של ת״י 5281 נשען על דירוג לפי ת״י 5282');
    // energy survey
    if ((pt === 'industry' || pt === 'comm') && st === 'tofes4') add('survey', 'check', 'במבנה פעיל שצורך יותר מ־1,250 טש״ן בשנה, סקר אנרגיה כל ארבע וחצי שנים');
    // microclimate
    if (pt === 'tower' && (plan || heterish)) add('micro', 'req', plan ? 'בתכנית לבניינים של 20 קומות ומעלה זה תנאי סף לקליטה' : 'נדרש כשהתכנית קובעת, והאוגדן ממליץ על הספים של ת״י 5281 (60 מטר ומעלה)');
    if (pt === 'tower' && st === 'tofes4') add('micro', 'often', 'אישור ביצוע האמצעים לפי הדוח, כשנדרש דוח');
    if ((pt === 'res' || pt === 'comm' || pt === 'public') && plan) add('micro', 'often', 'בתכניות לבנייה גבוהה או ליד מרחב ציבורי רגיש');
    if ((pt === 'res' || pt === 'comm') && heterish && !plan) add('micro', 'check', 'נדרש כשהתכנית קובעת, או בבניין ארוך או גבוה');
    if (fl.coast && (pt === 'res' || pt === 'comm' || pt === 'tower')) add('micro', 'often', 'עד 500 מטר מהים, סף הגובה לפי האוגדן הוא 45 מטר');
    // acoustics
    if (road) add('acoustic', 'req', plan ? 'חיזוי רעש מתחבורה ומיגון בתכנית' : 'מיגון מפני רעש תחבורה בבניין');
    if (mech && (heterish || st === 'tofes4')) add('acoustic', 'req', 'מערכות מכניות וחניונים הם מקור רעש שדורש בדיקה');
    if ((pt === 'res' || pt === 'tower') && heterish) add('acoustic', 'often', 'תקנות האקוסטיקה התש״ף–2019 חלות על מגורים חדשים');
    if (pt === 'industry') add('acoustic', 'often', 'רעש מהמתקן לשימושים סמוכים');
    if ((pt === 'public' || pt === 'comm') && heterish) add('acoustic', 'often', 'מערכות מיזוג ושימושים רגישים');
    if (fl.commercial && (pt === 'res' || pt === 'tower') && (heterish || plan)) add('acoustic', 'often', 'מסחר בקומת הקרקע מתחת לדירות: מערכות, פריקה וטעינה');
    if (plan && !road && (pt === 'res' || pt === 'tower')) add('acoustic', 'often', 'מוסדות תכנון מבקשים לעיתים חיזוי רעש');
    // radiation
    if (elec) add('radiation', 'req', st === 'tofes4' ? 'אישור יועץ קרינה על ביצוע אמצעי ההפחתה' : (fl.power && !fl.trafo ? 'קו מתח סמוך מחייב בדיקת מרחקים ודוח הערכת רמות חשיפה' : 'חדר שנאים בבניין או צמוד אליו מחייב דוח הערכת רמות חשיפה'));
    if (!elec && (pt === 'tower' || pt === 'res' || pt === 'comm' || pt === 'public') && heterish) add('radiation', 'often', 'בבניינים כאלה מתוכנן בדרך כלל חדר שנאים');
    if (pt === 'infra') add('radiation', 'often', 'במתקני חשמל ושידור');
    if (auth === 'תל אביב־יפו' && elec) add('radiation', 'req', 'בתל אביב־יפו: דוח קרינה בבנייה במרחק של פחות מ־6 מטר מחדר שנאים קיים');
    // hydrology
    if (plan) add('hydro', 'req', 'נספח ניהול נגר לפי תמ״א 1 ומדיניות רשות המים');
    if (heterish && bld) add('hydro', 'often', 'תכנון לפי נספח הנגר שאושר בתכנית, גם בחפירה ובדיפון');
    if (fl.basement || fl.parking) add('hydro', 'often', 'מרתף או חניון נרחב מקטינים את שטחי החלחול');
    if (fl.flood) add('hydro', 'req', 'מגרש סמוך לנחל, לערוץ ניקוז או במפלס נמוך מחייב בדיקת ניקוז והצפה');
    if (st === 'tofes4') add('hydro', 'often', 'הוראות תפעול ותחזוקה לאמצעי הנגר');
    if (pt === 'infra') add('hydro', 'often', 'השפעה על ניקוז ועל זרימה עילית');
    // environmental appendix
    if (plan && (pt === 'industry' || pt === 'infra' || pt === 'tower' || pt === 'comm')) add('env', 'req', 'מוסדות תכנון דורשים נספח סביבתי, ובמקרים מסוימים תסקיר');
    if (plan && (pt === 'res' || pt === 'public' || pt === 'house')) add('env', 'often', 'לפי דרישת מוסד התכנון');
    if (heterish && (pt === 'industry' || pt === 'infra')) add('env', 'often', 'פרשה טכנית סביבתית להתייחסות המשרד');
    // air
    if (fl.emis) add('air', 'req', 'פליטות או חומרים מסוכנים מחייבים פרשה טכנית, ולעיתים מודל פיזור');
    if (fl.kitchen) add('air', 'often', 'מטבח מסחרי: ארובה ופתחי פליטה עד מעל הגג העליון');
    if (fl.parking && heterish) add('air', 'check', 'פתחי אוורור של החניון: מיקום ביחס לפתחים ולמרחב הציבורי');
    if (pt === 'industry' && !fl.emis) add('air', 'often', 'מבני תעשייה העלולים לייצר פליטות');
    if ((pt === 'comm' || fl.commercial) && heterish && !fl.kitchen) add('air', 'check', 'בעסקי מזון, מלון או אולם אירועים: סימון ארובה עד מעל הגג העליון');
    if (pt === 'infra') add('air', 'often', 'מתקנים הנדסיים העלולים לייצר פליטות');
    // soil
    if (fl.contam) add('soil', 'req', 'קרקע חשודה כמזוהמת: סקר היסטורי ותכנית דיגום כבר בשלב המידע');
    if (!fl.contam && pt === 'industry') add('soil', 'often', 'מגרשי תעשייה נמצאים לא פעם בשכבת הקרקעות החשודות');
    if (!fl.contam && (plan || heterish)) add('soil', 'check', 'כדאי לבדוק ב־GovMap אם המגרש מופיע בשכבת הקרקעות החשודות כמזוהמות');
    // waste
    if (heterish) add('waste', 'req', 'הצהרה, אומדן והסכם עם אתר מורשה לפני תחילת עבודות');
    if (st === 'tofes4') add('waste', 'req', 'אסמכתאות לפינוי פסולת הבניין');
    if (fl.old && !R.waste) add('waste', 'req', 'הריסה או תוספת מייצרות פסולת בניין');
    // other topics outside our services
    if (fl.old) other('סקר אסבסט של סוקר מורשה (מבנה שנבנה עד שנת 2000)');
    if (['ירושלים', 'כרמיאל', 'ערד'].indexOf(auth) >= 0 && ['industry', 'infra'].indexOf(pt) < 0) other('מפרט איטום מפני גז ראדון (' + auth + ')');
    if (fl.coast) other('מסמך סביבתי לסביבה החופית (עד 300 מטר מקו החוף)');
    if (fl.basement || fl.parking) other('אוורור מרתפים וחניונים ופתחי אוורור בתכנית הראשית');
    if (fl.rail) other('רעידות ורעש נישא במבנה ממסילה: לבדוק את דרישות התכנית');
    if (fl.preserve) other('תיאום מוקדם עם מחלקת השימור ברשות: מעטפת, חלונות ומערכות על הגג');
    if (heterish && bld) { other('אצירת אשפה לפי התקנות ומדיניות הרשות'); other('מיגון, בטיחות אש ונגישות (יועצים ייעודיים)'); }
    if (fl.emis) other('היתר רעלים או היתר פליטה, כשנדרשים');
    if (st === 'tama') other('בדיקת המסלול התכנוני מול הוועדה (תמ״א 38 פגה; התחדשות בניינית או תיקון 139)');
    if (auth === 'תל אביב־יפו') other('הנחיות מרחביות בנושא איכות הסביבה של עיריית תל אביב־יפו');
    return { r: R, o: O };
  }

  function impact(k, ph, pt, fl, tall) {
    var elec = fl.trafo || fl.power, road = fl.road || fl.rail;
    switch (k) {
      case 'green': return ph === 'permit' || ph === 'final' ? 'H' : 'M';
      case 'thermal': return ph === 'permit' ? 'H' : 'M';
      case 'rating': return ph === 'final' ? 'H' : 'M';
      case 'survey': return 'L';
      case 'micro': return (ph === 'plan' || (ph === 'permit' && (pt === 'tower' || tall))) ? 'H' : 'M';
      case 'acoustic': return road && (ph === 'plan' || ph === 'permit') ? 'H' : 'M';
      case 'radiation': return elec && (ph === 'plan' || ph === 'permit') ? 'H' : 'M';
      case 'hydro': return ph === 'plan' || fl.flood ? 'H' : (ph === 'final' ? 'L' : 'M');
      case 'env': return ph === 'plan' ? 'H' : 'M';
      case 'air': return fl.emis ? 'H' : 'M';
      case 'soil': return fl.contam ? 'H' : 'L';
      case 'waste': return ph === 'works' || ph === 'final' ? 'H' : 'M';
    }
    return 'M';
  }

  /* input: {st, pt, floors, units, fl:{...}, auth} */
  function evaluate(inp) {
    var fl = inp.fl || {}, st = inp.st, pt = inp.pt, auth = inp.auth || '';
    var floors = parseInt(inp.floors, 10), units = parseInt(inp.units, 10);
    var notes = [];
    var tall = !isNaN(floors) && floors >= 20;
    if (pt === 'res' && !isNaN(units) && units <= 5 && !tall) { pt = 'house'; notes.push('עד 5 יחידות דיור: הבדיקה נעשתה כבית צמוד קרקע או בניין קטן.'); }
    if (pt === 'house' && !isNaN(units) && units > 5) { pt = 'res'; notes.push('יותר מ־5 יחידות דיור: הבדיקה נעשתה כבניין מגורים.'); }
    var types = pt === 'mixed' ? ['res', 'comm'] : [pt];
    if (tall) types = types.map(function (t) { return (t === 'res' || t === 'comm' || t === 'house') ? 'tower' : t; });
    if (tall && pt !== 'tower') notes.push('20 קומות ומעלה: הופעלו גם הכללים של בנייה גבוהה.');
    var R = {}, O = [];
    types.forEach(function (t) {
      var b = base(st, t, fl, auth);
      Object.keys(b.r).forEach(function (k) {
        var x = b.r[k];
        if (!R[k] || RANK[x.l] > RANK[R[k].l]) { var w = R[k] ? R[k].w : []; R[k] = { l: x.l, w: w.slice() }; }
        x.w.forEach(function (w) { if (R[k].w.indexOf(w) < 0) R[k].w.push(w); });
      });
      b.o.forEach(function (o) { if (O.indexOf(o) < 0) O.push(o); });
    });
    var ph = phaseOf(st), main = types[0];
    var items = Object.keys(R).map(function (k) {
      var im = impact(k, ph, main, fl, tall || main === 'tower');
      if (R[k].l === 'check' && im === 'H') im = 'M';
      return { k: k, l: R[k].l, w: R[k].w, imp: im, score: RANK[R[k].l] * IMP[im] };
    });
    var ORDER = ['green', 'thermal', 'rating', 'survey', 'micro', 'acoustic', 'radiation', 'hydro', 'env', 'air', 'soil', 'waste'];
    items.sort(function (a, b) { return b.score - a.score || ORDER.indexOf(a.k) - ORDER.indexOf(b.k); });
    var hi = items.filter(function (i) { return i.score >= 6; }).length;
    var overall = hi >= 3 ? 'H' : (hi >= 1 ? 'M' : 'L');
    return { items: items, other: O, phase: ph, notes: notes, overall: overall, effType: main };
  }

  var API = { evaluate: evaluate, phaseOf: phaseOf, RANK: RANK };
  g.GS_RULES = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
