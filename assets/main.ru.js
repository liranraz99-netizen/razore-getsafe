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
    green:['Зелёное строительство SI 5281','services/green-building-5281.html'],
    thermal:['Отчёт по теплоизоляции, стандарт SI 1045 (ת״י 1045)','services/thermal-1045.html'],
    rating:['Энергетический рейтинг SI 5282','services/energy-rating-5282.html'],
    survey:['энергетическое обследование','services/energy-survey.html'],
    micro:['приложение (נספח): микроклимат (ветер, затенение, ослепляющие блики)','services/microclimate.html'],
    acoustic:['Акустика и шум','services/acoustics.html'],
    radiation:['излучение','services/radiation.html'],
    hydro:['Гидрология и управление поверхностным стоком','services/hydrology.html'],
    env:['приложение (נספח) / экологическое заключение','services/environmental-appendix.html'],
    air:['Качество воздуха','services/air-quality.html'],
    soil:['грунт и историческое обследование','services/soil-historical-survey.html'],
    waste:['строительные отходы','services/construction-waste.html']
  };
  var FORMLABEL={green:'Зелёное строительство SI 5281',thermal:'Теплотехнический отчёт SI 1045',rating:'Энергетический рейтинг SI 5282',survey:'энергетическое обследование',micro:'Микроклимат (ветер, затенение, ослепляющие блики)',acoustic:'Акустика и шум',radiation:'излучение',hydro:'Гидрология и управление поверхностным стоком',env:'приложение (נספח) / экологическое заключение',air:'Качество воздуха',soil:'грунт и историческое обследование',waste:'строительные отходы',objection:'Экспертное заключение (חוות דעת) для возражения'};
  var STAGE={tabaa:'градостроительный план (תב״ע) / изменение плана',info:'Запрос информационного досье',heter:'Разрешение на строительство (היתר בנייה)',works:'начало работ',tofes4:'«Форма 4» (טופס 4) / свидетельство о завершении (תעודת גמר)',tama:'национальный план 38 (תמ״א 38)',urban:'Городское обновление / «снос и застройка» (פינוי־בינוי)',objection:'Возражение против плана'};
  var PTYPE={house:'дом на земле / до 5 жилых единиц',res:'Жилое здание (6 и более жилых единиц)',tower:'Башня / высотное строительство (от 20 этажей)',comm:'Торговля, офисы или гостиничный бизнес',public:'Общественное или образовательное здание',industry:'промышленность или логистика',infra:'инфраструктура или инженерное сооружение'};
  var LV={req:['Скорее всего, требуется','lvl-req'],often:['требуется часто','lvl-often'],check:['Стоит проверить','lvl-check']};
  var RANK={req:3,often:2,check:1};

  function evaluate(st,pt,fl,auth){
    var R={},O=[];
    function add(k,l,why){if(!R[k]||RANK[l]>RANK[R[k].l]){R[k]={l:l,w:[why]};}else if(R[k].w.indexOf(why)<0){R[k].w.push(why);}}
    var bld=['house','res','tower','comm','public','industry'].indexOf(pt)>=0;
    var heterish=['info','heter','works','tama','urban'].indexOf(st)>=0;
    var plan=(st==='tabaa'||st==='urban'||st==='objection');
    var gbMand=['res','tower','comm','public'].indexOf(pt)>=0;
    // green building
    if(gbMand&&(heterish||st==='tofes4')){add('green','req',st==='tofes4'?'Для свидетельства о завершении (תעודת גמר) требуется подтверждение этапа Б от утверждённой лаборатории':'Для здания такого типа, как правило, действует обязанность соблюдения стандарта SI 5281 (ת״י 5281), а предварительное одобрение является условием подачи');}
    if(gbMand&&st==='tabaa'){add('green','often','многие планы содержат требование соответствовать стандарту зелёного строительства');}
    if(pt==='house'&&heterish){add('green','check','Ниже обязательных порогов, если только план или орган власти не требуют иного');}
    if(pt==='industry'&&heterish){add('green','check','зависит от назначения и пороговых значений, установленных в правилах');}
    // thermal
    if(bld&&pt!=='industry'&&(heterish)){add('thermal','req','проектирование по стандарту SI 1045 (ת״י 1045), часть 1, согласно руководству');}
    if(pt==='industry'&&heterish){add('thermal','check','зависит от назначения и применимости стандарта');}
    if(bld&&st==='tofes4'){add('thermal','often','Проверка при завершении в институте технического контроля (מכון בקרה), лаборатории или органе власти — в зависимости от типа здания');}
    // rating
    if(gbMand&&(heterish||st==='tofes4')){add('rating','often','энергетический раздел стандарта SI 5281 (ת״י 5281) опирается на рейтинг по стандарту SI 5282 (ת״י 5282)');}
    // energy survey
    if(pt==='industry'||pt==='comm'){if(st==='other'||st==='tofes4'){add('survey','check','В действующем здании, потребляющем более 1,250 тонн нефтяного эквивалента (טש״ן) в год, — энергетическое обследование каждые четыре с половиной года');}}
    // microclimate
    if(pt==='tower'&&(plan||heterish)){add('micro','req',st==='tabaa'||st==='urban'?'В плане для зданий от 20 этажей это пороговое условие для приёма':'требуется, если это предусмотрено планом; руководство рекомендует пороговые значения стандарта SI 5281 (ת״י 5281) (от 60 метров)');}
    if(pt==='tower'&&st==='tofes4'){add('micro','often','Подтверждение выполнения мер согласно отчёту, когда отчёт требуется');}
    if((pt==='res'||pt==='comm'||pt==='public')&&plan){add('micro','often','В проектах высотного строительства или рядом с чувствительным общественным пространством');}
    if((pt==='res'||pt==='comm')&&heterish){add('micro','check','требуется, если это предусмотрено планом, а также в протяжённом или высоком здании');}
    if(fl.coast&&(pt==='res'||pt==='comm'||pt==='tower')){add('micro','often','до 500 метров от моря порог высоты по руководству составляет 45 метров');}
    // acoustics
    if(fl.road){add('acoustic','req',plan?'Прогноз транспортного шума и защита от него в плане':'Защита здания от транспортного шума');}
    if(fl.mech&&(heterish||st==='tofes4')){add('acoustic','req','Механические системы — источник шума, требующий проверки');}
    if((pt==='res'||pt==='tower')&&heterish){add('acoustic','often','Правила по акустике (תקנות האקוסטיקה) 2019 года (התש״ף) распространяются на новое жилое строительство');}
    if(pt==='industry'){add('acoustic','often','шум от установки для соседних объектов');}
    if((pt==='public'||pt==='comm')&&heterish){add('acoustic','often','Системы кондиционирования и чувствительные виды использования');}
    if(plan&&!fl.road&&(pt==='res'||pt==='tower')){add('acoustic','often','Планирующие органы иногда запрашивают прогноз шума');}
    // radiation
    if(fl.elec){add('radiation','req',st==='tofes4'?'Подтверждение консультанта по излучению о выполнении мер по снижению':'Источник излучения в здании или рядом с ним требует отчёта об оценке уровней воздействия');}
    if(!fl.elec&&(pt==='tower'||pt==='res'||pt==='comm'||pt==='public')&&heterish){add('radiation','often','В таких зданиях, как правило, предусматривается трансформаторная');}
    if(pt==='infra'){add('radiation','often','На электрических и передающих объектах');}
    if(auth==='Тель-Авив–Яффо'&&fl.elec){add('radiation','req','В Тель-Авиве–Яффо: отчёт об излучении при строительстве менее чем в 6 метрах от существующей трансформаторной');}
    // hydrology
    if(plan&&st!=='objection'){add('hydro','req','приложение (נספח) по управлению поверхностным стоком согласно национальному плану 1 (תמ״א 1) и политике Управления водных ресурсов (רשות המים)');}
    if(heterish&&bld){add('hydro','often','проектирование по приложению о стоке, утверждённому в плане, в том числе при земляных работах и устройстве ограждения котлована');}
    if(fl.basement){add('hydro','often','Обширный подвал сокращает площади инфильтрации');}
    if(st==='tofes4'){add('hydro','often','протокол эксплуатации и обслуживания систем управления поверхностным стоком');}
    if(pt==='infra'){add('hydro','often','Влияние на дренаж и поверхностный сток');}
    // environmental appendix
    if(st==='objection'){add('env','req','Профессиональное экологическое заключение (חוות דעת), которое можно приложить к возражению');}
    if(plan&&(pt==='industry'||pt==='infra'||pt==='tower'||pt==='comm')){add('env','req','Планирующие органы требуют экологическое приложение (נספח), а в ряде случаев — оценку воздействия (תסקיר)');}
    if(plan&&(pt==='res'||pt==='public'||pt==='house')){add('env','often','По требованию планирующего органа');}
    if(heterish&&(pt==='industry'||pt==='infra')){add('env','often','техническая экологическая справка для рассмотрения министерством');}
    // air
    if(fl.emis){add('air','req','выбросы или опасные вещества требуют технической справки, а иногда и модели рассеивания');}
    if(pt==='industry'&&!fl.emis){add('air','often','Промышленные здания, способные создавать выбросы');}
    if(pt==='comm'&&heterish){add('air','check','В пищевом бизнесе, отеле или банкетном зале: обозначение дымохода до уровня выше верхней кровли');}
    if(pt==='infra'){add('air','often','Инженерные сооружения, способные создавать выбросы');}
    // soil
    if(fl.contam){add('soil','req','грунт с подозрением на загрязнение: историческое обследование и план отбора проб уже на стадии получения информации');}
    if(!fl.contam&&pt==='industry'){add('soil','often','Промышленные участки нередко находятся в слое земель, находящихся под подозрением');}
    if(!fl.contam&&(plan||heterish)){add('soil','check','Стоит проверить, находится ли участок в слое загрязнённых земель на GovMap');}
    // waste
    if(heterish||st==='works'){add('waste','req','Декларация, смета и договор с лицензированным объектом до начала работ');}
    if(st==='tofes4'){add('waste','req','Подтверждающие документы о вывозе строительных отходов');}
    if(fl.old&&!R.waste){add('waste','req','Снос или пристройка образуют строительные отходы');}
    // other topics (not our services)
    if(fl.old){O.push('обследование на асбест лицензированным специалистом (здание, построенное до 2000 года)');}
    if(['Иерусалим','Кармиэль','Арад'].indexOf(auth)>=0&&['industry','infra'].indexOf(pt)<0){O.push('Спецификация защитной изоляции от газа радона ('+auth+')');}
    if(fl.coast){O.push('Экологический документ для прибрежной зоны (до 300 метров от береговой линии)');}
    if(fl.basement){O.push('Вентиляция подвалов и вентиляционные отверстия в основном плане');}
    if(heterish&&bld){O.push('Накопление мусора согласно правилам 2019 года и политике органа власти');O.push('Защита, пожарная безопасность и доступность (специализированные консультанты)');}
    if(fl.emis){O.push('Разрешение на токсичные вещества (היתר רעלים) или разрешение на выбросы, когда они требуются');}
    if(st==='tama'){O.push('Проверка планировочного маршрута в комиссии (תמ״א 38 утратила силу; обновление застройки или поправка 139)');}
    if(auth==='Тель-Авив–Яффо'){O.push('Пространственные рекомендации по качеству окружающей среды муниципалитета Тель-Авива–Яффо (עיריית תל אביב־יפו)');}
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
        li.innerHTML='<span class="lvl '+LV[it.l][1]+'">'+LV[it.l][0]+'</span><b>'+SV[k][0]+'</b><p>'+it.w.join('. ')+'. <a href="'+ROOT+SV[k][1]+'">Что это включает</a></p>';list.appendChild(li);});
      oth.innerHTML='';
      if(out.o.length){var h=document.createElement('h4');h.textContent='дополнительные вопросы для проверки в органе власти (не входят в наши услуги)';oth.appendChild(h);var ul=document.createElement('ul');out.o.forEach(function(x){var li=document.createElement('li');li.textContent=x;ul.appendChild(li);});oth.appendChild(ul);}
      if(auth&&window.GS_AUTH&&window.GS_AUTH[auth]){var ap=document.createElement('p');ap.className='res-auth';var aa=document.createElement('a');aa.href=ROOT+'authorities/'+window.GS_AUTH[auth]+'.html';aa.textContent='Документы и рекомендации '+auth+' в центре руководств';ap.appendChild(document.createTextNode('Местные рекомендации: '));ap.appendChild(aa);oth.appendChild(ap);}
      sum.textContent='Этап: '+STAGE[st]+' · Тип проекта: '+PTYPE[pt]+(auth?' · Орган власти: '+auth:'')+' · найдено '+keys.length+' релевантных консультаций.';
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
    if(d.stage){var s=f.querySelector('[name="Этап"]');if(s){for(var i=0;i<s.options.length;i++){if(s.options[i].value===d.stage){s.selectedIndex=i;}}}}
    if(d.ptype){var p=f.querySelector('[name="Тип проекта"]');if(p){p.value=d.ptype;}}
    if(d.auth){var a=f.querySelector('[name="Орган власти"]');if(a){a.value=d.auth;}}
    if(d.summary){var h=f.querySelector('[name="Результат проверки требований"]');if(h){h.value=d.summary;}}
    var note=f.parentNode.querySelector('.prefill-note');
    if(note&&(d.svc&&d.svc.length)){note.textContent='Мы заранее заполнили консультации по результату проверки требований. Можно изменить перед отправкой.';note.hidden=false;}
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
      var src=f.querySelector('[name="Страница-источник"]');if(src){src.value=location.href;}
      var b=f.querySelector('button[type="submit"]');
      var fi=f.querySelector('input[type="file"]'),fe=f.querySelector('.file-err');if(fe){fe.hidden=true;fe.textContent='';}
      if(fi&&fi.files&&fi.files.length){var tot=0,i;for(i=0;i<fi.files.length;i++){tot+=fi.files[i].size;}
        if(tot>10*1024*1024){if(fe){fe.textContent='Файлы слишком большие ('+(tot/1048576).toFixed(1)+'MB). Ограничение — 10MB в сумме. Можно уменьшить их или вставить ссылку на сетевой диск в следующем поле.';fe.hidden=false;fe.focus();}return;}
        // קבצים: שליחה רגילה (multipart) עם חזרה לעמוד התודה
        var nx=f.querySelector('[name="_next"]');if(nx){nx.value=new URL(ROOT+'thank-you.html',location.href).href;}
        if(b){b.disabled=true;b.setAttribute('aria-busy','true');}
        f.submit();return;}
      var data={},fd=new FormData(f);
      fd.forEach(function(v,k){if(k==='_honey'||k==='_next'||typeof v!=='string'||v===''){return;}data[k]=data[k]?data[k]+', '+v:v;});
      data._subject='Рядом с GetSafe';data._cc='info@razore.co.il';data._template='table';data._captcha='false';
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
      cnt.textContent=res.length?('Найдено '+res.length+' результатов'):'Ничего не найдено. Попробуйте другое слово или свяжитесь с нами.';
      res.slice(0,40).forEach(function(r){var li=document.createElement('li'),a=document.createElement('a'),pp=document.createElement('p');a.href=ROOT+r[1].u;a.textContent=r[1].t;pp.textContent=r[1].d;li.appendChild(a);li.appendChild(pp);out.appendChild(li);});}
    sq.addEventListener('input',function(){clearTimeout(T);T=setTimeout(run,150);});
    try{var q0=new URLSearchParams(location.search).get('q');if(q0){sq.value=q0.slice(0,80);}}catch(e){}
    if(document.readyState==='complete'){run();}else{window.addEventListener('load',run);}
  }
})();

/* qa:video facade */
(function(){document.querySelectorAll('.yt-facade').forEach(function(w){var b=w.querySelector('.yt-play');if(!b)return;b.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+w.getAttribute('data-yt')+'?autoplay=1&rel=0';f.title=w.getAttribute('data-title')||'Видео';f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';f.setAttribute('allowfullscreen','');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');w.innerHTML='';w.appendChild(f);f.focus();});});})();

/* qa:cookie-strip */
(function(){function m(){var h=0;document.querySelectorAll('.lseo-fab,.callbar,.mob-cta,.qa-mbar').forEach(function(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);if(s.position==='fixed'&&s.display!=='none'&&r.height>0&&r.bottom>=innerHeight-2)h=Math.max(h,r.height);});document.documentElement.style.setProperty('--qa-fab-h',h+'px');}if(document.readyState!=='loading')m();else document.addEventListener('DOMContentLoaded',m);addEventListener('load',m);addEventListener('resize',m);})();
