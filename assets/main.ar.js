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
    green:['البناء الأخضر – المواصفة 5281','services/green-building-5281.html'],
    thermal:['تقرير العزل الحراري – المواصفة الإسرائيلية 1045 (ת״י 1045)','services/thermal-1045.html'],
    rating:['التصنيف الطاقي – المواصفة 5282','services/energy-rating-5282.html'],
    survey:['مسح الطاقة','services/energy-survey.html'],
    micro:['ملحق (נספח) المناخ المحلي (الرياح، التظليل، الوهج)','services/microclimate.html'],
    acoustic:['الصوتيات والضجيج','services/acoustics.html'],
    radiation:['الإشعاع','services/radiation.html'],
    hydro:['الهيدرولوجيا وإدارة الجريان السطحي','services/hydrology.html'],
    env:['ملحق (נספח) / رأي بيئي','services/environmental-appendix.html'],
    air:['جودة الهواء','services/air-quality.html'],
    soil:['التربة والمسح التاريخي','services/soil-historical-survey.html'],
    waste:['نفايات البناء','services/construction-waste.html']
  };
  var FORMLABEL={green:'البناء الأخضر – المواصفة 5281',thermal:'تقرير حراري – المواصفة 1045',rating:'التصنيف الطاقي – المواصفة 5282',survey:'مسح الطاقة',micro:'المناخ المحلي (ميكرو-مناخ): الرياح والتظليل والوهج',acoustic:'الصوتيات والضجيج',radiation:'الإشعاع',hydro:'الهيدرولوجيا وإدارة الجريان السطحي',env:'ملحق (נספח) / رأي بيئي',air:'جودة الهواء',soil:'التربة والمسح التاريخي',waste:'نفايات البناء',objection:'رأي خبير (חוות דעת) للاعتراض'};
  var STAGE={tabaa:'مخطط هيكلي (תב״ע) / تعديل مخطط',info:'طلب ملف معلومات',heter:'رخصة بناء (היתר בנייה)',works:'بدء الأعمال',tofes4:'نموذج 4 (טופס 4) / شهادة إتمام (תעודת גמר)',tama:'الخطة القطرية 38 (תמ״א 38)',urban:'التجديد الحضري / الإخلاء والبناء (פינוי־בינוי)',objection:'اعتراض على مخطط'};
  var PTYPE={house:'ملاصق للأرض / حتى 5 وحدات سكنية',res:'مبنى سكني (6 وحدات سكنية فأكثر)',tower:'برج / بناء مرتفع (20 طابقًا فأكثر)',comm:'تجارة أو مكاتب أو فندقة',public:'مبنى عام أو تعليمي',industry:'صناعة أو لوجستيات',infra:'بنية تحتية أو منشأة هندسية'};
  var LV={req:['على الأرجح مطلوب','lvl-req'],often:['مطلوب في كثير من الأحيان','lvl-often'],check:['يُستحسن الفحص','lvl-check']};
  var RANK={req:3,often:2,check:1};

  function evaluate(st,pt,fl,auth){
    var R={},O=[];
    function add(k,l,why){if(!R[k]||RANK[l]>RANK[R[k].l]){R[k]={l:l,w:[why]};}else if(R[k].w.indexOf(why)<0){R[k].w.push(why);}}
    var bld=['house','res','tower','comm','public','industry'].indexOf(pt)>=0;
    var heterish=['info','heter','works','tama','urban'].indexOf(st)>=0;
    var plan=(st==='tabaa'||st==='urban'||st==='objection');
    var gbMand=['res','tower','comm','public'].indexOf(pt)>=0;
    // green building
    if(gbMand&&(heterish||st==='tofes4')){add('green','req',st==='tofes4'?'لشهادة الإتمام (תעודת גמר) يلزم تصديق المرحلة ب من مختبر معتمد':'في هذا النوع من المباني تسري عادةً المواصفة الإسرائيلية 5281 (ת״י 5281)، وتُعدّ الموافقة المبدئية شرطًا للتقديم');}
    if(gbMand&&st==='tabaa'){add('green','often','تتضمن مخططات كثيرة بندًا يلزم بالامتثال لمواصفة البناء الأخضر');}
    if(pt==='house'&&heterish){add('green','check','دون عتبات الإلزام، ما لم يطلب المخطط أو السلطة ذلك');}
    if(pt==='industry'&&heterish){add('green','check','يعتمد على الاستخدام والحدود المنصوص عليها في الأنظمة');}
    // thermal
    if(bld&&pt!=='industry'&&(heterish)){add('thermal','req','التصميم وفق المواصفة الإسرائيلية 1045 (ת״י 1045) الجزء 1، بحسب الدليل');}
    if(pt==='industry'&&heterish){add('thermal','check','يعتمد على الاستخدام ومدى انطباق المواصفة');}
    if(bld&&st==='tofes4'){add('thermal','often','فحص عند الإتمام في معهد رقابة (מכון בקרה) أو في مختبر أو لدى السلطة، بحسب نوع المبنى');}
    // rating
    if(gbMand&&(heterish||st==='tofes4')){add('rating','often','يستند فصل الطاقة في المواصفة الإسرائيلية 5281 (ת״י 5281) إلى التصنيف وفق المواصفة الإسرائيلية 5282 (ת״י 5282)');}
    // energy survey
    if(pt==='industry'||pt==='comm'){if(st==='other'||st==='tofes4'){add('survey','check','في مبنى قائم يستهلك أكثر من 1,250 طنًا مكافئًا للنفط (טש״ן) سنويًا، مسح طاقة كل أربع سنوات ونصف');}}
    // microclimate
    if(pt==='tower'&&(plan||heterish)){add('micro','req',st==='tabaa'||st==='urban'?'في مخطط لمبانٍ من 20 طابقًا فأكثر يُعدّ هذا شرط عتبة للقبول':'مطلوب عندما يحدد المخطط ذلك، ويوصي الدليل بحدود المواصفة الإسرائيلية 5281 (ת״י 5281) (60 مترًا فأكثر)');}
    if(pt==='tower'&&st==='tofes4'){add('micro','often','اعتماد تنفيذ الإجراءات وفق التقرير، عندما يكون التقرير مطلوبًا');}
    if((pt==='res'||pt==='comm'||pt==='public')&&plan){add('micro','often','في المخططات الخاصة بالبناء المرتفع أو بالقرب من حيّز عام حسّاس');}
    if((pt==='res'||pt==='comm')&&heterish){add('micro','check','مطلوب عندما يحدد المخطط ذلك، أو في المباني الطويلة أو المرتفعة');}
    if(fl.coast&&(pt==='res'||pt==='comm'||pt==='tower')){add('micro','often','حتى 500 متر من البحر، حد الارتفاع وفق الدليل هو 45 مترًا');}
    // acoustics
    if(fl.road){add('acoustic','req',plan?'توقّع الضجيج الناتج عن المواصلات والحماية منه في المخطط':'الحماية من ضجيج المواصلات في المبنى');}
    if(fl.mech&&(heterish||st==='tofes4')){add('acoustic','req','الأنظمة الميكانيكية مصدر ضجيج يستدعي الفحص');}
    if((pt==='res'||pt==='tower')&&heterish){add('acoustic','often','تسري أنظمة الصوتيات (תקנות האקוסטיקה) لسنة 2019 (התש״ף) على المباني السكنية الجديدة');}
    if(pt==='industry'){add('acoustic','often','الضجيج الصادر عن المنشأة تجاه الاستخدامات المجاورة');}
    if((pt==='public'||pt==='comm')&&heterish){add('acoustic','often','أنظمة التكييف والاستخدامات الحساسة');}
    if(plan&&!fl.road&&(pt==='res'||pt==='tower')){add('acoustic','often','تطلب مؤسسات التخطيط أحيانًا توقّع الضجيج');}
    // radiation
    if(fl.elec){add('radiation','req',st==='tofes4'?'موافقة مستشار الإشعاع على تنفيذ إجراءات التخفيف':'وجود مصدر إشعاع في المبنى أو بجواره يستوجب تقرير تقييم مستويات التعرّض');}
    if(!fl.elec&&(pt==='tower'||pt==='res'||pt==='comm'||pt==='public')&&heterish){add('radiation','often','في مثل هذه المباني يُخطَّط عادةً لوجود غرفة محولات');}
    if(pt==='infra'){add('radiation','often','في منشآت الكهرباء والبث');}
    if(auth==='تل أبيب–يافا'&&fl.elec){add('radiation','req','في تل أبيب-يافا: تقرير إشعاع عند البناء على مسافة أقل من 6 أمتار من غرفة محولات قائمة');}
    // hydrology
    if(plan&&st!=='objection'){add('hydro','req','ملحق (נספח) إدارة الجريان السطحي وفق الخطة القطرية الإطارية 1 (תמ״א 1) وسياسة سلطة المياه (רשות המים)');}
    if(heterish&&bld){add('hydro','often','التصميم وفق ملحق الجريان السطحي المصادق عليه في المخطط، بما في ذلك الحفر والدعم الجانبي');}
    if(fl.basement){add('hydro','often','القبو الواسع يقلّل مساحات الرشح');}
    if(st==='tofes4'){add('hydro','often','بروتوكول تشغيل وصيانة لوسائل إدارة الجريان السطحي');}
    if(pt==='infra'){add('hydro','often','التأثير على التصريف وعلى الجريان السطحي');}
    // environmental appendix
    if(st==='objection'){add('env','req','رأي بيئي مهني (חוות דעת) يمكن إرفاقه بالاعتراض');}
    if(plan&&(pt==='industry'||pt==='infra'||pt==='tower'||pt==='comm')){add('env','req','تطلب مؤسسات التخطيط ملحقًا (נספח) بيئيًا، وفي بعض الحالات دراسة تقييم الأثر (תסקיר)');}
    if(plan&&(pt==='res'||pt==='public'||pt==='house')){add('env','often','بحسب طلب مؤسسة التخطيط');}
    if(heterish&&(pt==='industry'||pt==='infra')){add('env','often','بيان فني بيئي لمراجعة الوزارة');}
    // air
    if(fl.emis){add('air','req','الانبعاثات أو المواد الخطرة تستوجب بيانًا فنيًا، وأحيانًا نموذج انتشار');}
    if(pt==='industry'&&!fl.emis){add('air','often','مبانٍ صناعية قد تنتج انبعاثات');}
    if(pt==='comm'&&heterish){add('air','check','في المصالح التجارية الغذائية أو الفنادق أو قاعات المناسبات: تحديد المدخنة حتى ما فوق السطح الأعلى');}
    if(pt==='infra'){add('air','often','منشآت هندسية قد تنتج انبعاثات');}
    // soil
    if(fl.contam){add('soil','req','أرض مشتبه بتلوثها: مسح تاريخي وخطة أخذ عينات منذ مرحلة المعلومات');}
    if(!fl.contam&&pt==='industry'){add('soil','often','كثيرًا ما تقع القسائم الصناعية ضمن طبقة الأراضي المشتبه بها');}
    if(!fl.contam&&(plan||heterish)){add('soil','check','يُستحسن التحقق مما إذا كانت القسيمة ضمن طبقة الأراضي الملوّثة في GovMap');}
    // waste
    if(heterish||st==='works'){add('waste','req','إقرار وتقدير كميات واتفاقية مع موقع مرخّص قبل بدء الأعمال');}
    if(st==='tofes4'){add('waste','req','مستندات إثبات لإخلاء نفايات البناء');}
    if(fl.old&&!R.waste){add('waste','req','الهدم أو الإضافة ينتجان نفايات بناء');}
    // other topics (not our services)
    if(fl.old){O.push('مسح الأسبستوس من قبل مساح مرخّص (مبنى أُنشئ حتى عام 2000)');}
    if(['القدس','كرميئيل','عراد'].indexOf(auth)>=0&&['industry','infra'].indexOf(pt)<0){O.push('مواصفات العزل ضد غاز الرادون ('+auth+')');}
    if(fl.coast){O.push('وثيقة بيئية للبيئة الساحلية (حتى 300 متر من خط الشاطئ)');}
    if(fl.basement){O.push('تهوية الطوابق السفلية وفتحات التهوية في المخطط الرئيسي');}
    if(heterish&&bld){O.push('تجميع النفايات وفق أنظمة 2019 وسياسة السلطة');O.push('الحماية وسلامة الحريق وإمكانية الوصول (مستشارون مختصون)');}
    if(fl.emis){O.push('رخصة مواد سامة (היתר רעלים) أو رخصة انبعاثات، عند الحاجة');}
    if(st==='tama'){O.push('فحص المسار التخطيطي أمام اللجنة (תמ״א 38 انتهى سريانها؛ التجديد العمراني أو التعديل 139)');}
    if(auth==='تل أبيب–يافا'){O.push('توجيهات مكانية بشأن جودة البيئة صادرة عن بلدية تل أبيب-يافا (עיריית תל אביב־יפו)');}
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
        li.innerHTML='<span class="lvl '+LV[it.l][1]+'">'+LV[it.l][0]+'</span><b>'+SV[k][0]+'</b><p>'+it.w.join('. ')+'. <a href="'+ROOT+SV[k][1]+'">ماذا يشمل ذلك</a></p>';list.appendChild(li);});
      oth.innerHTML='';
      if(out.o.length){var h=document.createElement('h4');h.textContent='مواضيع إضافية للتحقق منها لدى السلطة (ليست ضمن خدماتنا)';oth.appendChild(h);var ul=document.createElement('ul');out.o.forEach(function(x){var li=document.createElement('li');li.textContent=x;ul.appendChild(li);});oth.appendChild(ul);}
      if(auth&&window.GS_AUTH&&window.GS_AUTH[auth]){var ap=document.createElement('p');ap.className='res-auth';var aa=document.createElement('a');aa.href=ROOT+'authorities/'+window.GS_AUTH[auth]+'.html';aa.textContent='المستندات والتوجيهات الخاصة بـ '+auth+' في مركز الإرشادات';ap.appendChild(document.createTextNode('التوجيهات المحلية: '));ap.appendChild(aa);oth.appendChild(ap);}
      sum.textContent='المرحلة: '+STAGE[st]+' · نوع المشروع: '+PTYPE[pt]+(auth?' · السلطة: '+auth:'')+' · تم العثور على '+keys.length+' استشارات ذات صلة.';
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
    if(d.stage){var s=f.querySelector('[name="المرحلة"]');if(s){for(var i=0;i<s.options.length;i++){if(s.options[i].value===d.stage){s.selectedIndex=i;}}}}
    if(d.ptype){var p=f.querySelector('[name="نوع المشروع"]');if(p){p.value=d.ptype;}}
    if(d.auth){var a=f.querySelector('[name="السلطة"]');if(a){a.value=d.auth;}}
    if(d.summary){var h=f.querySelector('[name="نتيجة فاحص المتطلبات"]');if(h){h.value=d.summary;}}
    var note=f.parentNode.querySelector('.prefill-note');
    if(note&&(d.svc&&d.svc.length)){note.textContent='قمنا بتعبئة الاستشارات مسبقًا وفق نتيجة فاحص المتطلبات. يمكن التعديل قبل الإرسال.';note.hidden=false;}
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
      var src=f.querySelector('[name="الصفحة المصدر"]');if(src){src.value=location.href;}
      var b=f.querySelector('button[type="submit"]');
      var fi=f.querySelector('input[type="file"]'),fe=f.querySelector('.file-err');if(fe){fe.hidden=true;fe.textContent='';}
      if(fi&&fi.files&&fi.files.length){var tot=0,i;for(i=0;i<fi.files.length;i++){tot+=fi.files[i].size;}
        if(tot>10*1024*1024){if(fe){fe.textContent='الملفات كبيرة جدًا ('+(tot/1048576).toFixed(1)+'MB). الحد الأقصى هو 10MB في المجموع. يمكن تصغيرها أو لصق رابط لمحرك أقراص شبكي في الحقل التالي.';fe.hidden=false;fe.focus();}return;}
        // קבצים: שליחה רגילה (multipart) עם חזרה לעמוד התודה
        var nx=f.querySelector('[name="_next"]');if(nx){nx.value=new URL(ROOT+'thank-you.html',location.href).href;}
        if(b){b.disabled=true;b.setAttribute('aria-busy','true');}
        f.submit();return;}
      var data={},fd=new FormData(f);
      fd.forEach(function(v,k){if(k==='_honey'||k==='_next'||typeof v!=='string'||v===''){return;}data[k]=data[k]?data[k]+', '+v:v;});
      data._subject='بالقرب من GetSafe';data._cc='info@razore.co.il';data._template='table';data._captcha='false';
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
      cnt.textContent=res.length?('تم العثور على '+res.length+' نتائج'):'لم يتم العثور على نتائج. جرّبوا كلمة أخرى، أو تواصلوا معنا.';
      res.slice(0,40).forEach(function(r){var li=document.createElement('li'),a=document.createElement('a'),pp=document.createElement('p');a.href=ROOT+r[1].u;a.textContent=r[1].t;pp.textContent=r[1].d;li.appendChild(a);li.appendChild(pp);out.appendChild(li);});}
    sq.addEventListener('input',function(){clearTimeout(T);T=setTimeout(run,150);});
    try{var q0=new URLSearchParams(location.search).get('q');if(q0){sq.value=q0.slice(0,80);}}catch(e){}
    if(document.readyState==='complete'){run();}else{window.addEventListener('load',run);}
  }
})();

/* qa:video facade */
(function(){document.querySelectorAll('.yt-facade').forEach(function(w){var b=w.querySelector('.yt-play');if(!b)return;b.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+w.getAttribute('data-yt')+'?autoplay=1&rel=0';f.title=w.getAttribute('data-title')||'فيديو';f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';f.setAttribute('allowfullscreen','');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');w.innerHTML='';w.appendChild(f);f.focus();});});})();

/* qa:cookie-strip */
(function(){function m(){var h=0;document.querySelectorAll('.lseo-fab,.callbar,.mob-cta,.qa-mbar').forEach(function(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);if(s.position==='fixed'&&s.display!=='none'&&r.height>0&&r.bottom>=innerHeight-2)h=Math.max(h,r.height);});document.documentElement.style.setProperty('--qa-fab-h',h+'px');}if(document.readyState!=='loading')m();else document.addEventListener('DOMContentLoaded',m);addEventListener('load',m);addEventListener('resize',m);})();
