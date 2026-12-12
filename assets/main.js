/* GetSafe – קבוצת רזאור · ויטל הררי */
(function(){
  'use strict';
  var ROOT=(document.querySelector('link[rel="stylesheet"]').getAttribute('href')||'').replace('assets/style.css','');
  // nav
  var t=document.querySelector('.navtoggle'),n=document.getElementById('mainnav');
  if(t&&n){t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false');});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){n.classList.remove('open');t.setAttribute('aria-expanded','false');t.focus();}});}
  // cookie notice: no trackers, nothing stored
  var c=document.querySelector('.cookie');
  if(c){var ok=false;ok=!!window.GS_ACK;
    if(!ok){c.classList.add('show');}
    var cb=c.querySelector('button');if(cb){cb.addEventListener('click',function(){c.classList.remove('show');window.GS_ACK=1;});}}

  // ---------- services catalogue ----------
  var SV={
    green:['בנייה ירוקה ת״י 5281','services/green-building-5281.html'],
    thermal:['דוח בידוד תרמי ת״י 1045','services/thermal-1045.html'],
    rating:['דירוג אנרגטי ת״י 5282','services/energy-rating-5282.html'],
    survey:['סקר אנרגיה','services/energy-survey.html'],
    micro:['נספח מיקרו־אקלים (רוחות, הצללה, סינוור)','services/microclimate.html'],
    acoustic:['אקוסטיקה ורעש','services/acoustics.html'],
    radiation:['קרינה','services/radiation.html'],
    hydro:['הידרולוגיה וניהול נגר','services/hydrology.html'],
    env:['נספח / חוות דעת סביבתית','services/environmental-appendix.html'],
    air:['איכות אוויר','services/air-quality.html'],
    soil:['קרקע וסקר היסטורי','services/soil-historical-survey.html'],
    waste:['פסולת בניין','services/construction-waste.html']
  };
  var FORMLABEL={green:'בנייה ירוקה ת״י 5281',thermal:'דוח תרמי ת״י 1045',rating:'דירוג אנרגטי ת״י 5282',survey:'סקר אנרגיה',micro:'מיקרו־אקלים (רוחות, הצללה, סינוור)',acoustic:'אקוסטיקה ורעש',radiation:'קרינה',hydro:'הידרולוגיה וניהול נגר',env:'נספח / חוות דעת סביבתית',air:'איכות אוויר',soil:'קרקע וסקר היסטורי',waste:'פסולת בניין',objection:'חוות דעת להתנגדות'};
  var STAGE={tabaa:'תב״ע / שינוי תכנית',info:'בקשה לתיק מידע',heter:'היתר בנייה',works:'תחילת עבודות',tofes4:'טופס 4 / תעודת גמר',tama:'תמ״א 38',urban:'התחדשות עירונית / פינוי־בינוי',objection:'התנגדות לתכנית'};
  var PTYPE={house:'צמוד קרקע / עד 5 יח״ד',res:'בניין מגורים (6 יח״ד ומעלה)',tower:'מגדל / בנייה גבוהה (20 קומות ומעלה)',comm:'מסחר, משרדים או מלונאות',public:'מבנה ציבור או חינוך',industry:'תעשייה או לוגיסטיקה',infra:'תשתית או מתקן הנדסי'};
  var LV={req:['כנראה נדרש','lvl-req'],often:['נדרש לעיתים קרובות','lvl-often'],check:['כדאי לבדוק','lvl-check']};
  var RANK={req:3,often:2,check:1};

  function evaluate(st,pt,fl,auth){
    var R={},O=[];
    function add(k,l,why){if(!R[k]||RANK[l]>RANK[R[k].l]){R[k]={l:l,w:[why]};}else if(R[k].w.indexOf(why)<0){R[k].w.push(why);}}
    var bld=['house','res','tower','comm','public','industry'].indexOf(pt)>=0;
    var heterish=['info','heter','works','tama','urban'].indexOf(st)>=0;
    var plan=(st==='tabaa'||st==='urban'||st==='objection');
    var gbMand=['res','tower','comm','public'].indexOf(pt)>=0;
    // green building
    if(gbMand&&(heterish||st==='tofes4')){add('green','req',st==='tofes4'?'לתעודת גמר נדרש אישור שלב ב׳ של מעבדה מאושרת':'בבניין מסוג זה חלה בדרך כלל חובת ת״י 5281, ואישור מקדמי הוא תנאי להגשה');}
    if(gbMand&&st==='tabaa'){add('green','often','תכניות רבות כוללות הוראה לעמידה בתקן הבנייה הירוקה');}
    if(pt==='house'&&heterish){add('green','check','מתחת לספי החובה, אלא אם התכנית או הרשות דורשות');}
    if(pt==='industry'&&heterish){add('green','check','תלוי בשימוש ובספים שבתקנות');}
    // thermal
    if(bld&&pt!=='industry'&&(heterish)){add('thermal','req','תכנון לפי ת״י 1045 חלק 1, לפי האוגדן');}
    if(pt==='industry'&&heterish){add('thermal','check','תלוי בשימוש ובחלות התקן');}
    if(bld&&st==='tofes4'){add('thermal','often','בדיקה בגמר במכון בקרה, במעבדה או ברשות, לפי סוג הבניין');}
    // rating
    if(gbMand&&(heterish||st==='tofes4')){add('rating','often','פרק האנרגיה של ת״י 5281 נשען על דירוג לפי ת״י 5282');}
    // energy survey
    if(pt==='industry'||pt==='comm'){if(st==='other'||st==='tofes4'){add('survey','check','במבנה פעיל שצורך יותר מ־1,250 טש״ן בשנה, סקר אנרגיה כל ארבע וחצי שנים');}}
    // microclimate
    if(pt==='tower'&&(plan||heterish)){add('micro','req',st==='tabaa'||st==='urban'?'בתכנית לבניינים של 20 קומות ומעלה זה תנאי סף לקליטה':'נדרש כשהתכנית קובעת, והאוגדן ממליץ על ספי ת״י 5281 (60 מטר ומעלה)');}
    if(pt==='tower'&&st==='tofes4'){add('micro','often','אישור ביצוע האמצעים לפי הדוח, כשנדרש דוח');}
    if((pt==='res'||pt==='comm'||pt==='public')&&plan){add('micro','often','בתכניות לבנייה גבוהה או ליד מרחב ציבורי רגיש');}
    if((pt==='res'||pt==='comm')&&heterish){add('micro','check','נדרש כשהתכנית קובעת, או בבניין ארוך או גבוה');}
    if(fl.coast&&(pt==='res'||pt==='comm'||pt==='tower')){add('micro','often','עד 500 מטר מהים, סף הגובה לפי האוגדן הוא 45 מטר');}
    // acoustics
    if(fl.road){add('acoustic','req',plan?'חיזוי רעש מתחבורה ומיגון בתכנית':'מיגון מפני רעש תחבורה בבניין');}
    if(fl.mech&&(heterish||st==='tofes4')){add('acoustic','req','מערכות מכניות הן מקור רעש שדורש בדיקה');}
    if((pt==='res'||pt==='tower')&&heterish){add('acoustic','often','תקנות האקוסטיקה התש״ף–2019 חלות על מגורים חדשים');}
    if(pt==='industry'){add('acoustic','often','רעש מהמתקן לשימושים סמוכים');}
    if((pt==='public'||pt==='comm')&&heterish){add('acoustic','often','מערכות מיזוג ושימושים רגישים');}
    if(plan&&!fl.road&&(pt==='res'||pt==='tower')){add('acoustic','often','מוסדות תכנון מבקשים לעיתים חיזוי רעש');}
    // radiation
    if(fl.elec){add('radiation','req',st==='tofes4'?'אישור יועץ קרינה על ביצוע אמצעי ההפחתה':'מקור קרינה בבניין או סמוך לו מחייב דוח הערכת רמות חשיפה');}
    if(!fl.elec&&(pt==='tower'||pt==='res'||pt==='comm'||pt==='public')&&heterish){add('radiation','often','בבניינים כאלה מתוכנן בדרך כלל חדר שנאים');}
    if(pt==='infra'){add('radiation','often','במתקני חשמל ושידור');}
    if(auth==='תל אביב־יפו'&&fl.elec){add('radiation','req','בתל אביב־יפו: דוח קרינה בבנייה פחות מ־6 מטר מחדר שנאים קיים');}
    // hydrology
    if(plan&&st!=='objection'){add('hydro','req','נספח ניהול נגר לפי תמ״א 1 ומדיניות רשות המים');}
    if(heterish&&bld){add('hydro','often','תכנון לפי נספח הנגר שאושר בתכנית, גם בחפירה ודיפון');}
    if(fl.basement){add('hydro','often','מרתף נרחב מקטין שטחי חלחול');}
    if(st==='tofes4'){add('hydro','often','פרוטוקול תפעול ותחזוקה לאמצעי הנגר');}
    if(pt==='infra'){add('hydro','often','השפעה על ניקוז ועל זרימה עילית');}
    // environmental appendix
    if(st==='objection'){add('env','req','חוות דעת סביבתית מקצועית שאפשר לצרף להתנגדות');}
    if(plan&&(pt==='industry'||pt==='infra'||pt==='tower'||pt==='comm')){add('env','req','מוסדות תכנון דורשים נספח סביבתי, ובמקרים מסוימים תסקיר');}
    if(plan&&(pt==='res'||pt==='public'||pt==='house')){add('env','often','לפי דרישת מוסד התכנון');}
    if(heterish&&(pt==='industry'||pt==='infra')){add('env','often','פרשה טכנית סביבתית להתייחסות המשרד');}
    // air
    if(fl.emis){add('air','req','פליטות או חומרים מסוכנים מחייבים פרשה טכנית, ולעיתים מודל פיזור');}
    if(pt==='industry'&&!fl.emis){add('air','often','מבני תעשייה העלולים לייצר פליטות');}
    if(pt==='comm'&&heterish){add('air','check','בעסקי מזון, מלון או אולם אירועים: סימון ארובה עד מעל הגג העליון');}
    if(pt==='infra'){add('air','often','מתקנים הנדסיים העלולים לייצר פליטות');}
    // soil
    if(fl.contam){add('soil','req','קרקע חשודה כמזוהמת: סקר היסטורי ותכנית דיגום כבר בשלב המידע');}
    if(!fl.contam&&pt==='industry'){add('soil','often','מגרשי תעשייה נמצאים לא פעם בשכבת הקרקעות החשודות');}
    if(!fl.contam&&(plan||heterish)){add('soil','check','כדאי לבדוק אם המגרש בשכבת הקרקעות המזוהמות ב־GovMap');}
    // waste
    if(heterish||st==='works'){add('waste','req','הצהרה, אומדן והסכם עם אתר מורשה לפני תחילת עבודות');}
    if(st==='tofes4'){add('waste','req','אסמכתאות לפינוי פסולת הבניין');}
    if(fl.old&&!R.waste){add('waste','req','הריסה או תוספת מייצרות פסולת בניין');}
    // other topics (not our services)
    if(fl.old){O.push('סקר אסבסט של סוקר מורשה (מבנה שנבנה עד שנת 2000)');}
    if(['ירושלים','כרמיאל','ערד'].indexOf(auth)>=0&&['industry','infra'].indexOf(pt)<0){O.push('מפרט איטום מפני גז ראדון ('+auth+')');}
    if(fl.coast){O.push('מסמך סביבתי לסביבה החופית (עד 300 מטר מקו החוף)');}
    if(fl.basement){O.push('אוורור מרתפים ופתחי אוורור בתכנית הראשית');}
    if(heterish&&bld){O.push('אצירת אשפה לפי תקנות 2019 ומדיניות הרשות');O.push('מיגון, בטיחות אש ונגישות (יועצים ייעודיים)');}
    if(fl.emis){O.push('היתר רעלים או היתר פליטה, כשנדרשים');}
    if(st==='tama'){O.push('בדיקת המסלול התכנוני מול הוועדה (תמ״א 38 פגה; התחדשות בניינית או תיקון 139)');}
    if(auth==='תל אביב־יפו'){O.push('הנחיות מרחביות בנושא איכות הסביבה של עיריית תל אביב־יפו');}
    return {r:R,o:O};
  }

  var ck=document.getElementById('checker');
  if(ck){
    var res=document.getElementById('ck-result'),list=document.getElementById('ck-list'),oth=document.getElementById('ck-other'),sum=document.getElementById('ck-summary'),go=document.getElementById('ck-go'),last=null;
    ck.addEventListener('submit',function(e){e.preventDefault();
      var st=(ck.querySelector('[name=ck-stage]:checked')||{}).value,pt=(ck.querySelector('[name=ck-type]:checked')||{}).value;
      var err=document.getElementById('ck-err');
      if(!st||!pt){err.hidden=false;err.focus();return;}err.hidden=true;
      var fl={};ck.querySelectorAll('[name=ck-flag]:checked').forEach(function(x){fl[x.value]=true;});
      var auth=document.getElementById('ck-auth').value;
      var out=evaluate(st,pt,fl,auth),keys=Object.keys(out.r).sort(function(a,b){return RANK[out.r[b].l]-RANK[out.r[a].l];});
      list.innerHTML='';
      keys.forEach(function(k){var it=out.r[k],li=document.createElement('li');li.className='res-item';
        li.innerHTML='<span class="lvl '+LV[it.l][1]+'">'+LV[it.l][0]+'</span><b>'+SV[k][0]+'</b><p>'+it.w.join('. ')+'. <a href="'+ROOT+SV[k][1]+'">מה זה כולל</a></p>';list.appendChild(li);});
      oth.innerHTML='';
      if(out.o.length){var h=document.createElement('h4');h.textContent='נושאים נוספים לבדיקה מול הרשות (לא בשירותינו)';oth.appendChild(h);var ul=document.createElement('ul');out.o.forEach(function(x){var li=document.createElement('li');li.textContent=x;ul.appendChild(li);});oth.appendChild(ul);}
      if(auth&&window.GS_AUTH&&window.GS_AUTH[auth]){var ap=document.createElement('p');ap.className='res-auth';var aa=document.createElement('a');aa.href=ROOT+'authorities/'+window.GS_AUTH[auth]+'.html';aa.textContent='המסמכים וההנחיות של '+auth+' במרכז ההנחיות';ap.appendChild(document.createTextNode('ההנחיות המקומיות: '));ap.appendChild(aa);oth.appendChild(ap);}
      sum.textContent='שלב: '+STAGE[st]+' · סוג פרויקט: '+PTYPE[pt]+(auth?' · רשות: '+auth:'')+' · נמצאו '+keys.length+' ייעוצים רלוונטיים.';
      res.hidden=false;res.setAttribute('tabindex','-1');res.focus();
      last={st:st,pt:pt,auth:auth,svc:keys.filter(function(k){return out.r[k].l!=='check';}),txt:keys.map(function(k){return SV[k][0]+' ('+LV[out.r[k].l][0]+')';}).join('; ')};
    });
    try{var qa=new URLSearchParams(location.search).get('auth');if(qa){var sel=document.getElementById('ck-auth');for(var j=0;j<sel.options.length;j++){if(sel.options[j].value===qa||sel.options[j].text===qa){sel.selectedIndex=j;}}}}catch(e){}
    if(go){go.addEventListener('click',function(){if(!last){return;}
      prefill(document.getElementById('lead'),{svc:last.svc,stage:STAGE[last.st],ptype:PTYPE[last.pt],auth:last.auth,summary:last.txt});
      var w=document.getElementById('lead-wrap');if(w){w.scrollIntoView({behavior:'smooth',block:'start'});var nm=document.getElementById('lead-name');if(nm){setTimeout(function(){nm.focus();},400);}}
    });}
  }

  function prefill(f,d){if(!f){return;}
    if(d.svc){f.querySelectorAll('[data-svc]').forEach(function(x){x.checked=d.svc.indexOf(x.getAttribute('data-svc'))>=0;});}
    if(d.stage){var s=f.querySelector('[name="שלב"]');if(s){for(var i=0;i<s.options.length;i++){if(s.options[i].value===d.stage){s.selectedIndex=i;}}}}
    if(d.ptype){var p=f.querySelector('[name="סוג פרויקט"]');if(p){p.value=d.ptype;}}
    if(d.auth){var a=f.querySelector('[name="רשות"]');if(a){a.value=d.auth;}}
    if(d.summary){var h=f.querySelector('[name="תוצאת בודק הדרישות"]');if(h){h.value=d.summary;}}
    var note=f.parentNode.querySelector('.prefill-note');
    if(note&&(d.svc&&d.svc.length)){note.textContent='מילאנו מראש את הייעוצים לפי תוצאת בודק הדרישות. אפשר לשנות לפני השליחה.';note.hidden=false;}
  }
  // prefill from URL (contact.html?svc=green,thermal&stage=heter&type=res&auth=...)
  var lf=document.getElementById('lead');
  if(lf&&location.search){try{var q=new URLSearchParams(location.search),d={};
    if(q.get('svc')){d.svc=q.get('svc').split(',');}
    if(q.get('stage')&&STAGE[q.get('stage')]){d.stage=STAGE[q.get('stage')];}
    if(q.get('type')&&PTYPE[q.get('type')]){d.ptype=PTYPE[q.get('type')];}
    if(q.get('auth')){d.auth=q.get('auth').slice(0,60);}
    prefill(lf,d);}catch(e){}}

  // ---------- lead forms ----------
  var FS_AJAX='https://formsubmit.co/ajax/475b3f586f0f0b23b7e3ad938a823eb4';
  document.querySelectorAll('form.form').forEach(function(f){
    var err=f.querySelector('.form-err');
    f.addEventListener('submit',function(e){e.preventDefault();
      if(!f.checkValidity()){f.reportValidity();return;}
      var hp=f.querySelector('[name="_honey"]');if(hp&&hp.value){return;}
      var src=f.querySelector('[name="עמוד מקור"]');if(src){src.value=location.href;}
      var b=f.querySelector('button[type="submit"]');
      var fi=f.querySelector('input[type="file"]'),fe=f.querySelector('.file-err');if(fe){fe.hidden=true;fe.textContent='';}
      if(fi&&fi.files&&fi.files.length){var tot=0,i;for(i=0;i<fi.files.length;i++){tot+=fi.files[i].size;}
        if(tot>10*1024*1024){if(fe){fe.textContent='הקבצים גדולים מדי ('+(tot/1048576).toFixed(1)+'MB). המגבלה היא 10MB בסך הכול. אפשר להקטין אותם או להדביק קישור לכונן רשת בשדה הבא.';fe.hidden=false;fe.focus();}return;}
        // קבצים: שליחה רגילה (multipart) עם חזרה לעמוד התודה
        var nx=f.querySelector('[name="_next"]');if(nx){nx.value=new URL(ROOT+'thank-you.html',location.href).href;}
        if(b){b.disabled=true;b.setAttribute('aria-busy','true');}
        f.submit();return;}
      var data={},fd=new FormData(f);
      fd.forEach(function(v,k){if(k==='_honey'||k==='_next'||typeof v!=='string'||v===''){return;}data[k]=data[k]?data[k]+', '+v:v;});
      data._subject='ליד GetSafe';data._cc='info@razore.co.il';data._template='table';data._captcha='false';
      if(b){b.disabled=true;b.setAttribute('aria-busy','true');}if(err){err.hidden=true;}
      fetch(FS_AJAX,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
        .then(function(r){if(!r.ok){throw new Error('HTTP '+r.status);}return r.json().catch(function(){return {};});})
        .then(function(j){if(j&&(j.success===false||j.success==='false')){throw new Error('rejected');}
          if(b){b.removeAttribute('aria-busy');}var ok=f.parentNode.querySelector('.form-success');f.hidden=true;if(ok){ok.classList.add('show');ok.setAttribute('tabindex','-1');ok.focus();}})
        .catch(function(){if(b){b.disabled=false;b.removeAttribute('aria-busy');}if(err){err.hidden=false;err.focus();}});
    });
  });

  // ---------- tools ----------
  document.querySelectorAll('[data-print]').forEach(function(b){b.addEventListener('click',function(){window.print();});});
  document.querySelectorAll('[data-clear]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll(b.getAttribute('data-clear')+' input[type=checkbox]').forEach(function(x){x.checked=false;});});});
  var cl=document.querySelector('.checklist');
  if(cl){
    cl.addEventListener('change',function(){var o={};cl.querySelectorAll('input:checked').forEach(function(x){o[x.id]=1;});window.GS_CL=o;});
    cl.addEventListener('submit',function(e){e.preventDefault();});}
  document.querySelectorAll('[data-filter]').forEach(function(inp){var items=document.querySelectorAll(inp.getAttribute('data-filter'));
    inp.addEventListener('input',function(){var v=norm(inp.value);items.forEach(function(it){it.hidden=v&&norm(it.textContent).indexOf(v)<0;});});});
  function norm(t){return (t||'').toLowerCase().replace(/[\u0591-\u05C7]/g,'').replace(/[״"׳'\-־]/g,'').replace(/\s+/g,' ').trim();}
  var sq=document.getElementById('gs-q');
  if(sq){var out=document.getElementById('gs-results'),cnt=document.getElementById('gs-count'),T;
    var sf=sq.form;if(sf){sf.addEventListener('submit',function(e){e.preventDefault();run();});}
    function run(){var idx=window.GS_INDEX||[],q=norm(sq.value),terms=q.split(' ').filter(function(x){return x.length>1;});out.innerHTML='';
      if(!terms.length){cnt.textContent='';return;}
      var res=[];idx.forEach(function(p){var t=norm(p.t),d=norm(p.d),h=norm(p.h),x=norm(p.x),sc=0,all=true;
        terms.forEach(function(w){var s0=(t.indexOf(w)>=0?10:0)+(h.indexOf(w)>=0?4:0)+(d.indexOf(w)>=0?3:0)+(x.indexOf(w)>=0?1:0);if(!s0){all=false;}sc+=s0;});
        if(all&&sc){res.push([sc,p]);}});
      res.sort(function(a,b){return b[0]-a[0];});
      cnt.textContent=res.length?('נמצאו '+res.length+' תוצאות'):'לא נמצאו תוצאות. נסו מילה אחרת, או פנו אלינו.';
      res.slice(0,40).forEach(function(r){var li=document.createElement('li'),a=document.createElement('a'),pp=document.createElement('p');a.href=ROOT+r[1].u;a.textContent=r[1].t;pp.textContent=r[1].d;li.appendChild(a);li.appendChild(pp);out.appendChild(li);});}
    sq.addEventListener('input',function(){clearTimeout(T);T=setTimeout(run,150);});
    try{var q0=new URLSearchParams(location.search).get('q');if(q0){sq.value=q0.slice(0,80);}}catch(e){}
    if(document.readyState==='complete'){run();}else{window.addEventListener('load',run);}
  }
})();

/* qa:video facade */
(function(){document.querySelectorAll('.yt-facade').forEach(function(w){var b=w.querySelector('.yt-play');if(!b)return;b.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+w.getAttribute('data-yt')+'?autoplay=1&rel=0';f.title=w.getAttribute('data-title')||'סרטון';f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';f.setAttribute('allowfullscreen','');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');w.innerHTML='';w.appendChild(f);f.focus();});});})();

/* qa:cookie-strip */
(function(){function m(){var h=0;document.querySelectorAll('.lseo-fab,.callbar,.mob-cta,.qa-mbar').forEach(function(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);if(s.position==='fixed'&&s.display!=='none'&&r.height>0&&r.bottom>=innerHeight-2)h=Math.max(h,r.height);});document.documentElement.style.setProperty('--qa-fab-h',h+'px');}if(document.readyState!=='loading')m();else document.addEventListener('DOMContentLoaded',m);addEventListener('load',m);addEventListener('resize',m);})();
