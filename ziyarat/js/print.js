/* ورقة A4 بترتيب استمارات البوابة: صفحة البنود ثم صفحة الاستكمال */
var Paper = (function(){
  var cfg = function(){ return Store.S.cfg; };
  function top(title, pg, of){
    var c=cfg(), n=new Date();
    return '<header class="ph"><div>سلطنة عمان<br>وزارة التعليم<br>المديرية العامة للتعليم<br>'+esc(c.gov||'محافظة شمال الباطنة')+'<br>'+esc(c.school||'')+(c.stages?' ('+esc(c.stages)+')':'')+'</div>'
      +'<div class="lg">'+(c.moe?'<img src="'+esc(c.moe)+'" alt="">':'')+(c.logo?'<img src="'+esc(c.logo)+'" alt="">':'')+'</div>'
      +'<div class="pi">الصفحة: '+pg+' من '+of+'<br>التاريخ: '+n.getDate()+'/'+(n.getMonth()+1)+'/'+n.getFullYear()+'<br>الساعة: '+n.getHours()+':'+('0'+n.getMinutes()).slice(-2)+'<br>العام الدراسي: '+esc(c.year)+'</div></header><h1>'+esc(title)+'</h1>';
  }
  function cells(a){ return '<div class="pc">'+a.map(function(x){ return '<div'+(x[2]?' class="w"':'')+'><b>'+esc(x[0])+':</b> '+esc(x[1]||'')+'</div>'; }).join('')+'</div>'; }
  function signs(a){ return '<div class="ps">'+a.map(function(x){ return '<div><b>'+esc(x[0])+'</b>'+(x[2]!=null?'<div class="sg">'+sigSvg(x[2])+'</div>':'<div class="nm">'+esc(x[1]||'')+'</div>')+'</div>'; }).join('')+'</div>'; }
  function nar(list, n){ return list.map(function(x){ return '<section class="pn"><h3>'+esc(x[1])+'</h3><p>'+esc((n||{})[x[0]]||'')+'</p></section>'; }).join(''); }
  function dt(s){ var d=pd(s); return d?d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear():''; }
  function visit(r, owner){
    var d=r.d, f=formById(d.form,cfg()), h=d.h||{}, title=f.title+' '+r.y, foot=[[f.visitor,owner.name],['الوظيفة',owner.title],[f.sT,0,(d.sg||{}).t||''],[f.sP,0,(d.sg||{}).p||'']];
    var hd=[[f.name,h.teacher]].concat(f.head.map(function(k){ return [HEAD[k].l, k==='school'?cfg().school:k==='date'?dt(h.date):h[k], HEAD[k].wide]; }));
    var a='<article class="paper">'+top(title,1,2)+cells(hd)+'<table class="pt"><thead><tr><th rowspan="2" class="i">م</th><th rowspan="2">بنود التقويم</th><th colspan="5">مستويات التقدير</th></tr><tr>'+LEVELS.map(function(l){return '<th class="l">'+l.t+'<br>('+l.n+')</th>'}).join('')+'</tr></thead><tbody>'
      +f.items.map(function(t,i){ var v=(d.r||{})[i+1]; return '<tr><td class="i">'+(i+1)+'</td><td>'+esc(t)+'</td>'+LEVELS.map(function(l){return '<td class="l">'+(v==l.n?'✓':'')+'</td>'}).join('')+'</tr>'; }).join('')+'</tbody></table>'+signs(foot)+'</article>';
    return a+'<article class="paper p2">'+top('استكمال '+title,2,2)+cells([[f.name,h.teacher],['تاريخ الزيارة',dt(h.date)]])+nar(f.nar,d.n)+signs(foot)+'</article>';
  }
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
