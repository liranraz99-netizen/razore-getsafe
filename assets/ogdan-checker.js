/* בודק "מה אני צריך" לפי אוגדן הדרישות הסביבתיות */
(function(){
  'use strict';
  var f=document.getElementById('ogdan-check'); if(!f||!window.OGDAN){return;}
  var D=window.OGDAN, res=document.getElementById('og-result'), list=document.getElementById('og-list'), sum=document.getElementById('og-summary');
  function el(tag,txt,cls){var e=document.createElement(tag); if(txt){e.textContent=txt;} if(cls){e.className=cls;} return e;}
  function row(dl,k,v){if(!v){return;} dl.appendChild(el('dt',k)); dl.appendChild(el('dd',v));}
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var sv=(f.querySelector('input[name="og-stage"]:checked')||{}).value||'heter';
    var stage=D.stages.filter(function(s){return s.k===sv;})[0];
    var flags=[].slice.call(f.querySelectorAll('input[name="og-flag"]:checked')).map(function(x){return x.value;});
    var seen={}, topics=[];
    D.flags.forEach(function(fl){ if(flags.indexOf(fl.k)>-1){ fl.t.forEach(function(t){ if(!seen[t]){seen[t]=1; topics.push(t);} }); } });
    list.innerHTML='';
    if(!topics.length){sum.textContent='לא סימנתם מאפיינים. סמנו לפחות מאפיין אחד.'; res.hidden=false; res.focus(); return;}
    sum.textContent='נמצאו '+topics.length+' נושאים לשלב: '+stage.l+'.';
    topics.forEach(function(t){
      var s=D.topics[t]; if(!s){return;}
      var d=el('details','', 'og-item'), sm=el('summary', s.topic); d.appendChild(sm);
      var dl=el('dl');
      var txt=stage.labels.map(function(l){return s.stages[l];}).filter(Boolean).join(' ');
      row(dl,'מה נדרש בשלב הזה', txt || ('האוגדן לא מפרט דרישה נפרדת לשלב הזה. סיכום כל השלבים: '+s.stage_all));
      row(dl,'מתי זה חל', s.when);
      row(dl,'מסמכים ותנאים', s.docs);
      row(dl,'מי מטפל', s.by);
      row(dl,'חיקוקים', s.refs);
      d.appendChild(dl); list.appendChild(d);
    });
    res.hidden=false; res.focus();
  });
})();
