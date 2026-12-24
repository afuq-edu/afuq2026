/* ورقة A4 بشكل الاستمارات الأصلية: صفحة البنود ثم صفحة الاستكمال */
var Paper = (function(){
  var cfg = function(){ return Store.S.cfg; };
  function gov(){ return cfg().gov||'محافظة شمال الباطنة'; }
  function school(){ return [cfg().school,cfg().stages].filter(Boolean).join(' '); }
  function top(title, pg, of){
    var c=cfg(), n=new Date();
    return '<header class="ph"><div>سلطنة عمان<br>وزارة التعليم<br>المديرية العامة للتعليم<br>'+esc(gov())+'<br>'+esc(school())+'</div>'
      +'<div class="lg">'+'<img src="'+esc(c.moe||'img/emblem.png')+'" alt="">'+(c.logo?'<img src="'+esc(c.logo)+'" alt="">':'')+'</div>'
      +'<div class="pi">الصفحة: '+pg+' من '+of+'<br>التاريخ: '+n.getDate()+'/'+(n.getMonth()+1)+'/'+n.getFullYear()+'<br>الساعة: '+n.getHours()+':'+('0'+n.getMinutes()).slice(-2)+'<br>العام الدراسي: '+esc(c.year)+'</div></header><h1>'+esc(title)+'</h1>';
  }
  function cells(a){ return '<div class="pc">'+a.map(function(x){ return '<div'+(x[2]?' class="w"':'')+'><b>'+esc(x[0])+':</b> '+esc(x[1]||'')+'</div>'; }).join('')+'</div>'; }
  function signs(a){ return '<div class="ps">'+a.map(function(x){ return '<div><b>'+esc(x[0])+'</b>'+(x[2]!=null?'<div class="sg">'+sigSvg(x[2])+'</div>':'<div class="nm">'+esc(x[1]||'')+'</div>')+'</div>'; }).join('')+'</div>'; }
  function nar(list, n){ return list.map(function(x){ return '<section class="pn"><h3>'+esc(x[1])+'</h3><p>'+esc((n||{})[x[0]]||'')+'</p></section>'; }).join(''); }
  function dt(s){ var d=pd(s); return d?d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear():''; }
  function val(k, h){ return k==='school'?school():k==='date'?dt(h.date):h[k]||''; }
  function lv(sep){ return LEVELS.map(function(l){ return l.t+' ('+l.n+')'; }).join(sep); }
  function table(f, d, cls){ return '<table class="pt '+cls+'"><thead><tr><th class="i">م</th><th>بنود التقويم</th><th class="v">المستوى</th></tr></thead><tbody>'+f.items.map(function(t,i){ return '<tr><td class="i">'+(i+1)+'</td><td>'+esc(t)+'</td><td class="v">'+((d.r||{})[i+1]||'')+'</td></tr>'; }).join('')+'</tbody></table>'; }
  /* الشكل أ: استمارة معلم المجال، سطور منقطة بلا إطارات */
  function dot(l, v, g){ return '<span class="dl-f" style="flex:'+(g||1)+'"><b>'+esc(l)+':</b><i>'+esc(v||'')+'</i></span>'; }
  function footA(f, d, o){ return '<div class="fa"><p>'+dot(f.visitor,o.name)+dot('الوظيفة',o.title)+'</p><p class="sgl">'+[[f.sT,'t'],[f.sP,'p']].map(function(x){ return '<span class="dl-f"><b>'+esc(x[0])+':</b><i>'+sigSvg((d.sg||{})[x[1]]||'')+'</i></span>'; }).join('')+'</p></div>'; }
  function visitA(r, o, f){
    var d=r.d, h=d.h||{}, L=f.head.filter(function(k){return k!=='school'}), rows=[[[f.name,h.teacher,2]]], w={clsec:1.2,subj:1.3,lesson:2,date:1};
    if (L.indexOf('date')>=0) { rows[0].push(['تاريخ الزيارة',dt(h.date),1]); L=L.filter(function(k){return k!=='date'}); }
    for (var i=0;i<L.length;i+=3) rows.push(L.slice(i,i+3).map(function(k){ return [HEAD[k].l,val(k,h),w[k]||1]; }));
    var P=function(a){ return '<p>'+a.map(function(x){return dot(x[0],x[1],x[2])}).join('')+'</p>'; };
    return '<article class="paper a"><div class="ah">'+(cfg().logo?'<img src="'+esc(cfg().logo)+'" alt="">':'')+'<b>سلطنة عُمان | وزارة التعليم | المديرية العامة للتعليم ب'+esc(gov())+'</b><b>'+esc(school())+'</b><b>'+esc(f.title)+'</b><span>العام الدراسي: '+esc(r.y)+'</span></div><div class="af">'+rows.map(P).join('')+'<p>مستويات التقدير: '+lv(' - ')+'</p></div>'+table(f,d,'ta4')+footA(f,d,o)+'</article>'
      +'<article class="paper a"><div class="ah"><b>استكمال استمارة الزيارة الإشرافية</b></div><div class="af">'+P([[f.name,h.teacher,2],['تاريخ الزيارة',dt(h.date),1]])+'</div>'+f.nar.map(function(n){ return '<section class="an"><h3>'+esc(n[1])+'</h3><p>'+esc((d.n||{})[n[0]]||'')+'</p></section>'; }).join('')+footA(f,d,o)+'</article>';
  }
  /* الشكل ب: استمارتا اللغة الإنجليزية، برأس الوزارة وجدول رمادي وإطارات */
  function footB(f, d, o){ return '<div class="fb4"><p><b>'+esc(f.visitor)+'</b> : '+esc(o.name)+'</p><p><b>الوظيفة</b> : '+esc(o.title)+'</p><div>'+[[f.sT,'t'],[f.sP,'p']].map(function(x){ return '<span><b>'+esc(x[0])+' :</b><i>'+sigSvg((d.sg||{})[x[1]]||'')+'</i></span>'; }).join('')+'</div></div>'; }
  function visitB(r, o, f){
    var d=r.d, h=d.h||{}, n=new Date(), c=function(l,v){ return '<div><b>'+esc(l)+'</b><span>: '+esc(v||'')+'</span></div>'; };
    return '<article class="paper b"><header class="bh"><div>سلطنة عُـمان<br>وزارة التعليم<br>المديرية العامة للتعليم<br>'+esc(gov())+'</div><img src="'+esc(cfg().moe||'img/emblem.png')+'" alt=""><div class="bi">'+c('رقم الصفحة','1')+c('التاريخ',n.getDate()+'/'+(n.getMonth()+1)+'/'+n.getFullYear())+c('الساعة',n.getHours()+':'+('0'+n.getMinutes()).slice(-2))+c('العام الدراسي',r.y)+'</div></header><h1>'+esc(f.title)+(f.yearIn?' '+esc(r.y):'')+'</h1><p class="bs">'+esc(school())+'</p><div class="bf">'
      +c(f.name,h.teacher)+f.head.filter(function(k){return k!=='school'}).map(function(k){ return c(HEAD[k].l,val(k,h)); }).join('')+'</div><p class="bl">'+lv('&nbsp;&nbsp;')+'</p>'+table(f,d,'tb4')+footB(f,d,o)+'</article>'
      +'<article class="paper b">'+f.nar.map(function(x){ return '<section class="bn"><h3>'+esc(x[1])+'</h3><p>'+esc((d.n||{})[x[0]]||'')+'</p></section>'; }).join('')+footB(f,d,o)+'</article>';
  }
  function visit(r, o){ var f=formById(r.d.form,cfg()); return (f.paper==='b'?visitB:visitA)(r,o,f); }
  function delib(r, owner){
    var d=r.d, ac=d.acts||[];
    return '<article class="paper p2">'+top(DELIB.title,1,1)+cells([['اسم المعلمة',d.teacher],['التاريخ',dt(d.date)],['الوقت',d.time],['المدة (دقيقة)',d.dur],['المكان',d.place],['المتابعة القادمة',dt(d.follow)]])+nar(DELIB.nar,d.n)
      +(ac.length?'<table class="pt"><thead><tr><th class="i">م</th><th>الإجراء المتفق عليه</th><th class="d">الموعد</th><th class="d">أُنجز</th></tr></thead><tbody>'+ac.map(function(x,i){return '<tr><td class="i">'+(i+1)+'</td><td>'+esc(x.t)+'</td><td class="d">'+dt(x.by)+'</td><td class="d">'+(x.ok?'✓':'')+'</td></tr>'}).join('')+'</tbody></table>':'')
      +signs([['اسم المشرفة',owner.name],['الوظيفة',owner.title],['توقيع المعلمة',0,(d.sg||{}).t||''],['توقيع المشرفة',0,(d.sg||{}).v||'']])+'</article>';
  }
  function plan(rows, owner){
    var per=20, n=Math.max(1,Math.ceil(rows.length/per)), out='';
    for (var p=0;p<n;p++) out+='<article class="paper">'+top('خطة تنفيذ الزيارات الإشرافية '+cfg().year,p+1,n)+cells([['الاسم',owner.name],['الوظيفة',owner.title]])+'<table class="pt"><thead><tr><th class="i">م</th><th>المعلمة</th><th>المادة</th><th class="d">التاريخ</th><th class="i">الزيارة</th><th>الأسلوب</th><th>الهدف</th><th class="d">التنفيذ</th></tr></thead><tbody>'
      +rows.slice(p*per,p*per+per).map(function(r,i){var d=r.d;return '<tr><td class="i">'+(p*per+i+1)+'</td><td>'+esc(d.teacher)+'</td><td>'+esc(d.subj)+'</td><td class="d">'+dt(d.date)+'</td><td class="i">'+esc(d.no)+'</td><td>'+esc(d.style)+'</td><td>'+esc(d.goal)+'</td><td class="d">'+(d._done?'✓':'')+'</td></tr>'}).join('')+'</tbody></table></article>';
    return out;
  }
  function host(html){ var h=document.getElementById('print'); h.innerHTML=html; return h; }
  function print(html){ host(html); setTimeout(function(){ window.print(); },60); }
  var libs;
  function load(){ return libs||(libs=['vendor/html2canvas.min.js','vendor/jspdf.umd.min.js'].reduce(function(p,u){return p.then(function(){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=function(){libs=null;no()};document.head.appendChild(s)})})},Promise.resolve())); }
  function pdf(html, name){
    var h=host(html); h.classList.add('shot'); toast('يُجهَّز ملف PDF…');
    return load().then(function(){return document.fonts.ready}).then(function(){
      var doc=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true}), a=[].slice.call(h.querySelectorAll('.paper'));
      return a.reduce(function(p,el,i){return p.then(function(){return html2canvas(el,{scale:2,backgroundColor:'#fff',logging:false})}).then(function(c){ if(i) doc.addPage(); var H=c.height*210/c.width, u=c.toDataURL('image/jpeg',.9), k=0; do { if (k) doc.addPage(); doc.addImage(u,'JPEG',0,-297*k,210,H); k++; } while (H-297*k > 3); })},Promise.resolve()).then(function(){ doc.save(name+'.pdf'); });
    }).catch(function(){ toast('تعذّر إنشاء الملف. استعملي زر الطباعة ثم «حفظ بصيغة PDF».',1); }).then(function(){ h.classList.remove('shot'); });
  }
  return {visit:visit, delib:delib, plan:plan, print:print, pdf:pdf};
})();
