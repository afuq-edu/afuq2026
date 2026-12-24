(function(){
'use strict';
var S = Store.S, app = document.getElementById('app'), R = {p:'home'}, cur = null, opened = false;
var filt = {q:'', st:''};

/* ---- قراءة البيانات ---- */
function sid(){ return S.me.sid; }
function own(){ return Store.one(sid()) || {name:'', title:''}; }
function recs(k, s){ var b = Store.box(s||sid()), o=[]; for (var i in b.recs) { var r=b.recs[i]; if (r.k===k && !r.del && (k==='mem' || r.y===S.cfg.year)) o.push(r); } return o; }
function rec(id){ return Store.box(sid()).recs[id]; }
function visits(s){ return recs('visit',s).sort(function(a,b){return (b.d.h.date||'9').localeCompare(a.d.h.date||'9')}); }
function delibs(s){ return recs('delib',s).sort(function(a,b){return (b.d.date||'').localeCompare(a.d.date||'')}); }
function plans(s){ var V={}; visits(s).forEach(function(v){ if(v.d.st==='done') V[v.id]=1; }); return recs('plan',s).map(function(r){ r.d._done=!!(r.d.visit&&V[r.d.visit])||r.d.visit==='x'; return r; }).sort(function(a,b){return (a.d.date||'9').localeCompare(b.d.date||'9')}); }
function mems(s){ return recs('mem',s).sort(function(a,b){return a.d.n.localeCompare(b.d.n,'ar')}); }
function late(r){ return !r.d._done && r.d.date && r.d.date < today(); }
function neu(k, d){ return {id:Store.rid(), k:k, y:S.cfg.year, d:d, ut:0}; }
function rated(d){ var f=formById(d.form,S.cfg), n=0; f.items.forEach(function(_,i){ if((d.r||{})[i+1]) n++; }); return {n:n, of:f.items.length}; }
function strip(d){ var a=[0,0,0,0,0], f=formById(d.form,S.cfg), t=0; f.items.forEach(function(_,i){var v=(d.r||{})[i+1]; if(v){a[v-1]++;t++}}); return '<span class="strip" title="'+LEVELS.map(function(l,i){return l.t+' '+a[i]}).join('، ')+'">'+(t?a.map(function(n,i){return n?'<i class="b'+(i+1)+'" style="flex:'+n+'"></i>':''}).join(''):'')+(t<f.items.length?'<i style="flex:'+(f.items.length-t)+'"></i>':'')+'</span>'; }

/* ---- المدخل: واجهة المدرسة بنوافذها ---- */
function facade(){
  var door = S.door, has = door && door.length, shut = !door;
  var lead = has ? door.filter(function(d){return d.lead}) : [], rest = has ? door.filter(function(d){return !d.lead}) : [];
  function w(d,i){ return '<button class="who" data-a="who" data-id="'+d.sid+'" style="--i:'+i+'">'+win(d,{cls:opened?'open':'opening'})+'<span class="plate"><b>'+esc(d.name)+'</b><small>'+esc(d.title)+'</small></span></button>'; }
  var body;
  if (shut) body = '<div class="row-w blind">'+[0,1,2].map(function(){return win(null)}).join('')+'</div><form class="code-door" data-f="door"><h2>'+ic('lock')+' رمز المدرسة</h2><p>يُدخل مرة واحدة على هذا الجهاز، ثم تظهر نوافذ الموظفات.</p><label class="sr" for="dc">رمز المدرسة</label><input id="dc" name="code" type="password" autocomplete="off" placeholder="رمز المدرسة" required><button class="btn">فتح النوافذ</button><p class="err" role="alert">'+(S.doorErr==='permission-denied'?'الخدمة لم تُفعَّل بعد على الخادم.':'')+'</p></form>';
  else if (!has) body = '<div class="row-w blind">'+[0,1,2].map(function(){return win(null)}).join('')+'</div><div class="code-door"><h2>لم تُضف الموظفات بعد</h2><p>تدخل مسؤولة التطبيق من «الإدارة» وتضيف الاسم والمنصب والصورة والرمز لكل موظفة.</p><button class="btn" data-a="who" data-id="admin">دخول الإدارة</button></div>';
  else if (door.length<=4) body = '<div class="row-w solo">'+door.map(w).join('')+'</div>';
  else body = (lead.length?'<div class="row-w lead">'+lead.map(w).join('')+'</div>':'')+(rest.length?'<div class="row-w">'+rest.map(function(d,i){return w(d,i+lead.length)}).join('')+'</div>':'');
  app.innerHTML = '<div class="facade'+(has?'':' few')+'"><div class="skyb"></div><div class="merl"></div><div class="wall"><div class="frz"></div><img class="bloom" src="img/bloom.svg" alt=""><img class="palm" src="img/palm.svg" alt=""><img class="palm p2" src="img/palm.svg" alt="">'
    +'<header class="fh">'+(S.cfg.logo?'<img class="slogo" src="'+esc(S.cfg.logo)+'" alt="">':'')+'<h1>الزيارات الإشرافية</h1><p>'+(S.cfg.school?esc([S.cfg.school,S.cfg.stages].filter(Boolean).join(' ')):'لكل موظفة نافذتها، ولا يفتحها غير رمزها')+'</p></header>'
    +body+'<footer class="ff">'+(S.demo?'<span class="demo">عرض تجريبي بأسماء متخيَّلة. رمز كل النوافذ '+Demo.code+' <button data-a="demo-reset">إعادة ضبط العرض</button></span>':'')+'<span class="fb"><button data-a="install" class="inst">'+ic('install')+' تثبيت التطبيق</button><button data-a="theme">'+ic('theme')+' المظهر</button>'+(door&&(!has||central()||/[?&]admin=1/.test(location.search))?'<button data-a="who" data-id="admin">'+ic('gear')+' الإدارة</button>':'')+'</span></footer></div></div>';
  if (has && !opened) requestAnimationFrame(function(){ requestAnimationFrame(function(){ app.querySelectorAll('.win.opening').forEach(function(e){e.classList.add('open')}); opened = true; }); });
}
function own_dev(){ return navigator.standalone||matchMedia('(display-mode:standalone),(max-width:760px)').matches; }
function whoSheet(id){
  var d = id==='admin' ? {name:'إدارة التطبيق', title:'إضافة الموظفات والاستمارات والهوية', sid:'admin'} : Store.one(id); if(!d) return;
  sheet('<form class="enter" data-f="login" data-id="'+id+'">'+(id==='admin'?'':win(d,{cls:'ajar'}))+'<div><h2>'+esc(d.name)+'</h2><p class="mut">'+esc(d.title)+'</p><label for="lc">الرمز الخاص</label><input id="lc" name="code" type="password" autocomplete="off" required autofocus>'
    +'<label class="chk"><input type="checkbox" name="keep"'+(own_dev()?' checked':'')+'><span>هذا جهازي الخاص، أبقيني داخلة<small>يلزم للتعبئة داخل الحصة بلا إنترنت</small></span></label><button class="btn wide">دخول</button><p class="err" role="alert"></p>'+(S.demo?'<p class="mut">الرمز في العرض التجريبي: '+Demo.code+'</p>':'<p class="mut">نسيتِ الرمز؟ '+(central()?'تُصدر لك مسؤولة التطبيق رمزًا جديدًا':'اطلبي رمزًا جديدًا ممن سلّمك التطبيق')+'، وتبقى استماراتك كما هي.</p>')+'</div></form>');
}

/* الدخول الأول: رمز الإدارة مؤقت، وتختار صاحبة النافذة رمزها */
function vPick(d){
  app.innerHTML = '<div class="facade few"><div class="skyb"></div><div class="merl"></div><div class="wall"><div class="frz"></div><img class="palm" src="img/palm.svg" alt=""><header class="fh"><h1>أهلًا '+esc(d.name)+'</h1><p>'+esc(d.title)+'</p></header><div class="row-w solo">'+win(d,{cls:'open'})+'</div>'
    +'<form class="code-door" data-f="pick"><h2>'+ic('lock')+' اختاري رمزك</h2><p>الرمز الذي دخلتِ به مؤقت. اكتبي رمزًا لا يعرفه غيرك، وستدخلين به من الآن.</p><label for="pn">رمزك الجديد</label><input id="pn" name="n" type="password" minlength="6" required autocomplete="new-password" placeholder="ستة أحرف أو أرقام على الأقل"><label for="pm">أعيدي كتابته</label><input id="pm" name="m" type="password" minlength="6" required autocomplete="new-password"><button class="btn">حفظ الرمز والدخول</button><p class="err" role="alert"></p><button type="button" class="lk" data-a="out">خروج</button></form></div></div>';
}

/* ---- الهيكل ---- */
var NAV = [['home','home','نافذتي'],['forms','form','الاستمارات'],['delibs','talk','المداولة'],['plan','plan','الخطة'],['team','team','معلماتي']];
function shell(body){
  var d = S.me.sid ? Store.one(S.me.sid)||{name:''} : {name:'إدارة التطبيق', title:'', sid:'admin'};
  var nav = S.me.sid ? NAV.slice() : []; if (S.me.adm) nav.push(['admin','gear','الإدارة']);
  var on = {visit:'forms', delib:'delibs'}[R.p]||R.p;
  app.innerHTML = '<div class="shell"><header class="top"><a class="brand" href="#/'+(S.me.sid?'home':'admin')+'"><span class="logo"></span><span><b>الزيارات الإشرافية</b><small>'+esc(S.cfg.school||'')+'</small></span></a><nav>'
    +nav.map(function(n){return '<a href="#/'+n[0]+'"'+(on===n[0]?' aria-current="page"':'')+'>'+ic(n[1])+'<span>'+n[2]+'</span></a>'}).join('')
    +'</nav><div class="tools"><span class="sync" id="sync"></span><button class="ib" data-a="theme" aria-label="المظهر" title="المظهر">'+ic('theme')+'</button>'+(S.me.sid?'<button class="av" data-a="me" aria-label="حسابي" title="حسابي">'+face(d)+'</button>':'')+'<button class="ib" data-a="out" aria-label="خروج" title="خروج">'+ic('out')+'</button></div></header>'
    
    +'<main id="main">'+body+'</main></div>';
  syncTag();
}
function syncTag(){ var E=app.querySelectorAll('.sync'); if(!E.length) return; var n=Store.pending(), t = S.demo?['ok','تجريبي']:S.sync==='quota'?['bad','بلغت الخدمة حدها اليومي، والعمل محفوظ على هذا الجهاز']:!navigator.onLine||S.sync==='off'?['wait','دون اتصال، وعملك محفوظ على الجهاز']:S.sync==='err'?['bad','تعذّرت المزامنة، محفوظ على الجهاز']:n||S.sync==='wait'?['wait','محفوظ على الجهاز، ويُرفع…']:['ok','محفوظ']; [].forEach.call(E,function(e){ e.className=e.className.replace(/ (ok|wait|bad)/,'')+' '+t[0]; e.innerHTML='<i></i>'+t[1]; }); }
function head(t, sub, act){ return '<div class="ttl"><img class="palm" src="img/palm.svg" alt=""><div><h1>'+t+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+(act?'<div class="row">'+act+'</div>':'')+'</div>'; }
function empty(t, sub, act){ return '<div class="empty">'+win(null)+'<div><h3>'+t+'</h3><p>'+sub+'</p>'+(act||'')+'</div></div>'; }

/* ---- نافذتي ---- */
function vHome(){
  var d=own(), V=visits(), Pn=plans(), D=delibs(), done=Pn.filter(function(r){return r.d._done}).length, next=Pn.filter(function(r){return !r.d._done}), lt=next.filter(late), dr=V.filter(function(v){return v.d.st!=='done'});
  var h=new Date().getHours();
  var acts=[]; D.forEach(function(x){(x.d.acts||[]).forEach(function(a,i){ if(!a.ok&&a.t) acts.push({r:x,a:a,i:i}); })}); acts.sort(function(a,b){return (a.a.by||'9').localeCompare(b.a.by||'9')});
  var n0=lt[0]||next[0];
  return '<section class="room"><img class="palm" src="img/palm.svg" alt="">'+win(d,{cls:'open big'})+'<div class="rt"><p class="hi">'+(h<12?'صباح الخير':'مساء الخير')+'</p><h1>'+esc(d.name)+'</h1><p>'+esc(d.title)+'، العام الدراسي '+esc(S.cfg.year)+'</p>'
    +('<div class="row"><a class="btn sun" href="#/forms">'+ic('form')+' تعبئة استمارة</a><button class="btn glass" data-a="new-delib">'+ic('talk')+' توثيق مداولة</button></div>')
    +'<p class="priv">'+ic('lock')+' '+'لا يفتح استماراتك غير رمزك'+'</p></div>'
    +(n0?'<div class="nextv"><small>'+(late(n0)?'زيارة فات موعدها':'الزيارة القادمة')+'</small><b>'+esc(n0.d.teacher)+'</b><span>'+fd(n0.d.date,1)+'، '+near(n0.d.date)+'</span>'+('<button class="btn sun sm" data-a="do-plan" data-id="'+n0.id+'">'+(n0.d.visit&&rec(n0.d.visit)&&!rec(n0.d.visit).del?'أكملي الاستمارة':'ابدئي الزيارة')+'</button>')+'</div>':'')+'</section>'
    +'<div class="grid2"><section class="card"><div class="ch"><h2>مسار الخطة</h2><a href="#/plan">الخطة كاملة</a></div>'+(Pn.length?'<p class="big-n"><b>'+done+'</b> من '+Pn.length+' زيارة نُفذت'+(lt.length?'، <span class="late">و'+cnt(lt.length,'زيارة','زيارتان','زيارات')+' متأخرة</span>':'')+'</p>'+arcade(Pn)+'<ul class="list">'+next.slice(0,4).map(function(r){return '<li><span class="dt">'+dcal(r.d.date)+'</span><span class="g"><b>'+esc(r.d.teacher)+'</b><small>'+esc(r.d.style)+'، الزيارة '+esc(r.d.no)+'</small></span><span class="when'+(late(r)?' late':'')+'">'+near(r.d.date)+'</span></li>'}).join('')+'</ul>':'<p class="mut">لا خطة بعد. أضيفي معلماتك ثم وزّعي الزيارات تلقائيًا.</p>'+('<a class="btn sm" href="#/plan">إعداد الخطة</a>'))+'</section>'
    +'<section class="card"><div class="ch"><h2>آخر الاستمارات</h2><a href="#/forms">الكل ('+V.length+')</a></div>'+(V.length?'<ul class="list">'+V.slice(0,5).map(vRow).join('')+'</ul>'+(dr.length?'<p class="mut">'+(dr.length===1?'استمارة واحدة لم تكتمل':dr.length===2?'استمارتان لم تكتملا':dr.length+' استمارات لم تكتمل')+'.</p>':''):'<p class="mut">تظهر هنا الاستمارات التي تعبئينها.</p>')+'</section></div>'
    +(acts.length?'<section class="card"><div class="ch"><h2>ما اتُّفق عليه في المداولات</h2><a href="#/delibs">المداولات</a></div><ul class="list acts">'+acts.slice(0,6).map(function(x){return '<li><label class="chk"><input type="checkbox" data-a="act-ok" data-id="'+x.r.id+'" data-i="'+x.i+'"'+('')+'><span class="g"><b>'+esc(x.a.t)+'</b><small>'+esc(x.r.d.teacher)+'</small></span></label><span class="when'+(x.a.by&&x.a.by<today()?' late':'')+'">'+(x.a.by?near(x.a.by):'')+'</span></li>'}).join('')+'</ul></section>':'');
}
function dcal(s){ var d=pd(s); return d?'<b>'+d.getDate()+'</b><small>'+MON[d.getMonth()]+'</small>':'<b>؟</b>'; }
/* رواق الخطة: قوس لكل زيارة */
function arcade(Pn){ return '<div class="arcade" role="img" aria-label="'+Pn.filter(function(r){return r.d._done}).length+' زيارة منفذة من '+Pn.length+'">'+Pn.slice(0,60).map(function(r){return '<i class="'+(r.d._done?'on':late(r)?'lt':'')+'" title="'+esc(r.d.teacher+'، '+fd(r.d.date))+'"></i>'}).join('')+'</div>'; }
function vRow(v){ var h=v.d.h||{}, c=rated(v.d), f=formById(v.d.form,S.cfg); return '<li><a class="g" href="#/visit/'+v.id+'"><b>'+esc(h.teacher||'بلا اسم')+(v.d.copy?' (نسخة من جهاز آخر)':'')+'</b><small>'+esc(f.short||f.title)+'، '+fd(h.date)+(h.no?'، الزيارة '+esc(h.no):'')+'</small></a><span class="side">'+strip(v.d)+'<em class="st '+(v.d.st==='done'?'ok':'')+'">'+(v.d.st==='done'?'مكتملة':c.n+' من '+c.of)+'</em></span></li>'; }

/* ---- الاستمارات ---- */
function vForms(){
  var V=visits(), q=filt.q.trim(), L=V.filter(function(v){return (!q||JSON.stringify([v.d.h.teacher,v.d.h.lesson,v.d.h.subj]).indexOf(q)>=0)&&(!filt.st||(filt.st==='done')===(v.d.st==='done'))});
  return head('الاستمارات','اختاري نوع الاستمارة، ثم ابدئي التعبئة.')
    +('<section class="card pick"><label for="ft">نوع الاستمارة</label><div class="pickrow"><select id="ft">'+allForms(S.cfg).map(function(f){return '<option value="'+f.id+'">'+esc(f.title)+'</option>'}).join('')+'</select><button class="btn" data-a="new-visit">'+ic('plus')+' بدء التعبئة</button></div><p class="mut" id="fd"></p></section>')
    +(V.length?'<div class="bar"><input type="search" id="q" placeholder="بحث باسم المعلمة أو الدرس" aria-label="بحث" value="'+esc(filt.q)+'"><div class="seg">'+[['','الكل'],['done','مكتملة'],['draft','لم تكتمل']].map(function(x){return '<button data-a="fst" data-v="'+x[0]+'" aria-pressed="'+(filt.st===x[0])+'">'+x[1]+'</button>'}).join('')+'</div></div><section class="card"><ul class="list roomy">'+(L.map(vRow).join('')||'<li class="mut">لا نتائج لهذا البحث.</li>')+'</ul></section>'
      :empty('لا استمارات بعد','تُحفظ هنا كل استمارة تعبئينها، ولا يفتحها غير رمزك.'));
}
function pickInfo(){ var s=document.getElementById('ft'), e=document.getElementById('fd'); if(s&&e){ var f=formById(s.value,S.cfg); e.innerHTML='<b class="pfull">'+esc(f.title)+'</b>'+f.items.length+' بندًا بخمسة مستويات، ثم صفحة الاستكمال: '+f.nar.map(function(n){return n[1]}).join('، ')+'.'; } }
function newVisit(form, pre, plan){
  pre=pre||{}; var t=pre.teacher, prev=t?visits().filter(function(v){return v.d.h.teacher===t}):[];
  var h=Object.assign({date:today(), no:t?String(prev.length+1):''}, pre), m=mems().filter(function(x){return x.d.n===t})[0];
  if (m) { h.subj=h.subj||m.d.s||''; h.file=h.file||m.d.f||''; }
  var r=neu('visit',{form:form, st:'draft', h:h, r:{}, n:{}, sg:{}, plan:plan||''}); Store.put(r); location.hash='#/visit/'+r.id;
}
function vVisit(){
  var r=rec(R.id); if(!r||r.del) return empty('لم نجد هذه الاستمارة','ربما حُذفت من جهاز آخر.','<a class="btn" href="#/forms">الاستمارات</a>');
  if (!cur||cur.id!==r.id) cur=JSON.parse(JSON.stringify(r)); var d=cur.d, f=formById(d.form,S.cfg), dis='', h=d.h;
  return '<div class="fill"><div class="fhead"><a class="crumb" href="#/forms">'+ic('back')+' الاستمارات</a><h1>'+esc(f.title)+'</h1><p>العام الدراسي '+esc(cur.y)+(S.cfg.school?'، '+esc(S.cfg.school):'')+'</p><span class="sync here"></span></div>'
    +'<nav class="steps" aria-label="أجزاء الاستمارة"><a href="#s1" data-a="jump">بيانات<span class="lg-l">الزيارة</span></a><a href="#s2" data-a="jump">البنود <em id="cn"></em></a><a href="#s3" data-a="jump">الاستكمال</a><a href="#s4" data-a="jump">التواقيع</a></nav>'
    +'<section class="card" id="s1"><h2>بيانات الزيارة</h2><div class="fields"><label class="w2">'+f.name+'<input data-h="teacher" data-tn role="combobox" aria-expanded="false" aria-autocomplete="list" placeholder="اختاري من القائمة أو اكتبي الاسم" value="'+esc(h.teacher)+'" autocomplete="off"'+dis+'></label>'
    +f.head.map(function(k){var x=HEAD[k]; return '<label'+(x.wide?' class="w2"':'')+'>'+x.l+(x.auto?'<input value="'+esc(S.cfg.school)+'" readonly tabindex="-1">':'<input data-h="'+k+'" type="'+(x.type||'text')+'"'+(x.type==='number'?' min="1" inputmode="numeric"':'')+' value="'+esc(h[k])+'"'+dis+'>')+'</label>'}).join('')+'</div>'+'</section>'
    +'<section class="card" id="s2"><div class="ch"><h2>بنود التقويم</h2><span id="dist"></span></div><div class="legend">'+LEVELS.map(function(l){return '<span><i class="b'+l.n+'">'+l.n+'</i>'+l.t+'</span>'}).join('')+'</div><ol class="items">'
    +f.items.map(function(t,i){var n=i+1,v=d.r[n]; return '<li data-n="'+n+'"><p><span class="no">'+n+'</span>'+esc(t)+'</p><div class="rate" role="radiogroup" aria-label="تقدير البند '+n+'">'+LEVELS.map(function(l){return '<label title="'+l.t+'"><input type="radio" name="r'+n+'" value="'+l.n+'"'+(v==l.n?' checked':'')+dis+'><span class="c'+l.n+'">'+l.n+'</span></label>'}).join('')+'<em class="lv"></em></div>'+('<button class="tonar" data-a="tonar" data-n="'+n+'" hidden></button>')+'</li>'}).join('')+'</ol></section>'
    +'<section class="card" id="s3"><h2>استكمال الاستمارة</h2>'+f.nar.map(function(n){return '<label class="ta">'+n[1]+'<textarea data-n="'+n[0]+'" rows="4"'+dis+'>'+esc(d.n[n[0]])+'</textarea></label>'}).join('')+'</section>'
    +'<section class="card" id="s4"><h2>التواقيع</h2><p class="mut">'+f.visitor+': '+esc(own().name)+'، الوظيفة: '+esc(own().title)+'</p><div class="signs">'+sgBox('t',f.sT)+sgBox('p',f.sP)+'</div><p class="mut">تبقى الخانة فارغة في الورقة إن كان التوقيع سيُكتب بعد الطباعة.</p></section>'
    +'<div class="dock">'+('<button class="btn" data-a="done">'+ic('check')+' '+(d.st==='done'?'<span>حفظ<span class="tx2"> التعديل</span></span>':'<span>اعتماد<span class="tx2"> الاستمارة</span></span>')+'</button>')+'<button class="btn ghost" data-a="print">'+ic('print')+'<span class="tx">طباعة</span></button><button class="btn ghost" data-a="pdf">'+ic('pdf')+' PDF</button>'+('<button class="btn ghost" data-a="to-delib">'+ic('talk')+'<span class="tx">المداولة</span></button><button class="ib" data-a="del" aria-label="حذف الاستمارة" title="حذف">'+ic('trash')+'</button>')+'</div></div>';
}
function sgBox(k,l){ var p=(cur.d.sg||{})[k]; return '<button class="sgb'+(p?' has':'')+'" data-a="sign" data-k="'+k+'" data-l="'+esc(l)+'"'+('')+'><span>'+esc(l)+'</span>'+(p?sigSvg(p):'<em>'+(ic('pen')+' توقيع على الشاشة')+'</em>')+'</button>'; }
/* معلماتي أولًا، ثم بقية قائمة المدرسة */
function people(){ var my=S.me&&S.me.sid?mems():[], H={}; my.forEach(function(m){H[Names.norm(m.d.n)]=1}); return my.map(function(m){return {n:m.d.n,s:m.d.s,c:m.d.c,f:m.d.f,g:'معلماتي'}}).concat(S.list.filter(function(x){return !H[Names.norm(x.n)]}).map(function(x){return {n:x.n,s:x.s,c:x.c,g:'قائمة المدرسة'}})); }
Names.source(people);
function central(){ return (S.door||[]).some(function(d){return d.adm}); }
function paintVisit(){
  if(R.p!=='visit'||!cur) return; var c=rated(cur.d), e=document.getElementById('cn'); if(!e) return; e.textContent=c.n+' من '+c.of; document.getElementById('dist').innerHTML=strip(cur.d);
  app.querySelectorAll('.items li').forEach(function(li){ var n=li.dataset.n, v=cur.d.r[n], b=li.querySelector('.tonar'); li.classList.toggle('set',!!v); li.querySelector('.lv').textContent=v?LEVELS[v-1].t:'';
    if(b){ var k=v&&v<=2?'strong':v>=3?'dev':'', has=k&&(cur.d.n[k]||'').indexOf(li._t||(li._t=formById(cur.d.form,S.cfg).items[n-1]))>=0; b.hidden=!k||has; if(k) b.innerHTML=ic('plus')+(k==='strong'?'أضيفيه إلى جوانب الإجادة':'أضيفيه إلى جوانب التطوير'); b.dataset.k=k; } });
}
function touch(now){ if(cur) { var l=rec(cur.id); if(l&&l.ut>cur.ut) cur.ut=l.ut; Store.put(JSON.parse(JSON.stringify(cur)),now); } }
/* خروج من الاستمارة: ما كُتب يُرفع، والفارغة تمامًا تُحذف */
function leave(){ if(cur){ var d=cur.d, r=rec(cur.id); if(r&&!r.del&&cur.k==='visit'&&d.st!=='done'&&!d.h.teacher&&!Object.keys(d.r).length&&!Object.keys(d.n).some(function(k){return d.n[k]})) { r.del=true; Store.put(r,1); } else Store.flush(); } cur=null; }

/* ---- المداولة ---- */
function vDelibs(){
  var D=delibs(); return head('المداولة الإشرافية','وثّقي الحوار الذي يلي الزيارة، وما اتُّفق عليه ومتى يُتابَع.','<button class="btn" data-a="new-delib">'+ic('plus')+' مداولة جديدة</button>')
    +(D.length?'<div class="cards">'+D.map(function(r){var d=r.d,a=(d.acts||[]).filter(function(x){return x.t}),o=a.filter(function(x){return x.ok}).length; return '<a class="card dl" href="#/delib/'+r.id+'"><span class="dt">'+dcal(d.date)+'</span><b>'+esc(d.teacher||'بلا اسم')+'</b><p>'+esc((d.n.points||d.n.dev||d.n.strong||'لم تُكتب محاور النقاش بعد').slice(0,130))+'</p><span class="ft">'+(a.length?'<span>'+o+' من '+a.length+' أُنجز</span>':'<span>بلا إجراءات</span>')+(d.follow?'<span>المتابعة '+fd(d.follow)+'</span>':'')+'</span></a>'}).join('')+'</div>'
      :empty('لا مداولات بعد','ابدئي من هنا، أو من زر «المداولة» داخل أي استمارة فتنتقل إليها جوانب الإجادة والتطوير.','<button class="btn" data-a="new-delib">مداولة جديدة</button>'));
}
function newDelib(v){
  var ex=v&&delibs().filter(function(x){return x.d.visit===v.id})[0]; if(ex){ location.hash='#/delib/'+ex.id; return; }
  var r=neu('delib',{st:'draft', visit:v?v.id:'', teacher:v?v.d.h.teacher||'':'', date:today(), time:'', place:'', dur:'', n:v?{strong:v.d.n.strong||'', dev:v.d.n.dev||'', support:v.d.n.support||''}:{}, acts:[{t:'',by:'',ok:false}], follow:'', sg:{}});
  Store.put(r); location.hash='#/delib/'+r.id;
}
function vDelib(){
  var r=rec(R.id); if(!r||r.del) return empty('لم نجد هذه المداولة','ربما حُذفت من جهاز آخر.','<a class="btn" href="#/delibs">المداولات</a>');
  if (!cur||cur.id!==r.id) cur=JSON.parse(JSON.stringify(r)); var d=cur.d, dis='', V=visits();
  function fi(k,l,t){ return '<label>'+l+'<input data-d="'+k+'" type="'+(t||'text')+'" value="'+esc(d[k])+'"'+dis+'></label>'; }
  return '<div class="fill"><div class="fhead"><a class="crumb" href="#/delibs">'+ic('back')+' المداولات</a><h1>'+DELIB.title+'</h1><p>العام الدراسي '+esc(cur.y)+'</p><span class="sync here"></span></div>'
    +'<section class="card"><h2>بيانات المداولة</h2><div class="fields"><label class="w2">اسم المعلمة<input data-d="teacher" data-tn role="combobox" aria-expanded="false" aria-autocomplete="list" placeholder="اختاري من القائمة أو اكتبي الاسم" value="'+esc(d.teacher)+'" autocomplete="off"'+dis+'></label><label class="w2">الزيارة المرتبطة<select data-d="visit"'+dis+'><option value="">بلا زيارة</option>'+V.map(function(v){return '<option value="'+v.id+'"'+(v.id===d.visit?' selected':'')+'>'+esc((v.d.h.teacher||'بلا اسم')+'، '+fd(v.d.h.date))+'</option>'}).join('')+'</select></label>'
    +fi('date','التاريخ','date')+fi('time','الوقت','time')+fi('dur','المدة بالدقائق','number')+fi('place','المكان')+'</div>'+'</section>'
    +'<section class="card"><h2>مجريات المداولة</h2>'+DELIB.nar.map(function(n){return '<label class="ta">'+n[1]+'<textarea data-n="'+n[0]+'" rows="3"'+dis+'>'+esc(d.n[n[0]])+'</textarea></label>'}).join('')+'</section>'
    +'<section class="card"><h2>الإجراءات المتفق عليها</h2><div class="actrows">'+(d.acts||[]).map(function(a,i){return '<div class="actr"><input type="checkbox" data-ac="ok" data-i="'+i+'" aria-label="أُنجز"'+(a.ok?' checked':'')+dis+'><input data-ac="t" data-i="'+i+'" placeholder="الإجراء" aria-label="الإجراء" value="'+esc(a.t)+'"'+dis+'><input type="date" data-ac="by" data-i="'+i+'" aria-label="الموعد" value="'+esc(a.by)+'"'+dis+'>'+('<button class="ib" data-a="ac-del" data-i="'+i+'" aria-label="حذف الإجراء">'+ic('x')+'</button>')+'</div>'}).join('')+'</div>'+('<button class="btn ghost sm" data-a="ac-add">'+ic('plus')+' إجراء آخر</button>')+'<div class="fields fol">'+fi('follow','موعد المتابعة القادمة','date')+'</div></section>'
    +'<section class="card"><h2>التواقيع</h2><div class="signs">'+sgBox('t','توقيع المعلمة')+sgBox('v','توقيع المشرفة')+'</div></section>'
    +'<div class="dock">'+('<button class="btn" data-a="done">'+ic('check')+' <span>حفظ<span class="tx2"> المداولة</span></span></button>')+'<button class="btn ghost" data-a="print">'+ic('print')+'<span class="tx">طباعة</span></button><button class="btn ghost" data-a="pdf">'+ic('pdf')+' PDF</button>'+('<button class="ib" data-a="del" aria-label="حذف المداولة" title="حذف">'+ic('trash')+'</button>')+'</div></div>';
}

/* ---- الخطة ---- */
function vPlan(){
  var L=plans(), dn=L.filter(function(r){return r.d._done}).length, M={}; L.forEach(function(r){var k=(r.d.date||'').slice(0,7); (M[k]=M[k]||[]).push(r)});
  return head('خطة تنفيذ الزيارات الإشرافية',L.length?'نُفذ '+dn+' من '+L.length+' في العام الدراسي '+esc(S.cfg.year):'العام الدراسي '+esc(S.cfg.year),'<button class="btn" data-a="auto-plan">'+ic('wand')+' توزيع تلقائي</button><button class="btn ghost" data-a="add-plan">'+ic('plus')+' زيارة</button>')
    +(L.length?'<section class="card">'+arcade(L)+'<div class="legend"><span><i class="k on"></i>نُفذت</span><span><i class="k"></i>قادمة</span><span><i class="k lt"></i>فات موعدها</span><span class="sp"></span><button class="btn ghost sm" data-a="plan-print">'+ic('print')+' طباعة</button><button class="btn ghost sm" data-a="plan-pdf">'+ic('pdf')+' PDF</button></div></section>'
      +Object.keys(M).sort(function(a,b){return (a||'9').localeCompare(b||'9')}).map(function(k){var p=k.split('-'); return '<section class="month"><h2>'+(k?MON[p[1]-1]+' <small>'+p[0]+'</small>':'بلا موعد')+'</h2><div class="card"><ul class="list roomy">'+M[k].map(function(r){var d=r.d; return '<li class="'+(d._done?'isd':'')+'"><span class="dt">'+dcal(d.date)+'</span><span class="g"><b>'+esc(d.teacher)+'</b><small>'+esc([d.subj,d.style,'الزيارة '+d.no].filter(Boolean).join('، '))+(d.goal?'<br>'+esc(d.goal):'')+'</small></span><span class="side">'+(d._done?'<em class="st ok">نُفذت</em>'+(d.visit!=='x'?'<a class="btn ghost sm" href="#/visit/'+d.visit+'">الاستمارة</a>':''):'<em class="when'+(late(r)?' late':'')+'">'+near(d.date)+'</em>'+('<button class="btn sm" data-a="do-plan" data-id="'+r.id+'">'+(d.visit&&rec(d.visit)&&!rec(d.visit).del?'إكمال':'تنفيذ')+'</button>'))+('<button class="ib" data-a="ed-plan" data-id="'+r.id+'" aria-label="تعديل">'+ic('pen')+'</button>')+'</span></li>'}).join('')+'</ul></div></section>'}).join('')
      :empty('لا خطة بعد','اختاري المعلمات وعدد الزيارات والفترة، فتُوزَّع المواعيد على أيام الدوام ثم تعدّلينها كما تشائين.','<button class="btn" data-a="auto-plan">توزيع تلقائي</button>'));
}
var STY=['زيارة صفية','زيارة تبادلية','حصة نموذجية','زيارة استطلاعية','زيارة متابعة'];
function planSheet(id){
  var r=id?rec(id):null, d=r?r.d:{teacher:'',subj:'',form:allForms(S.cfg)[0].id,date:'',no:'1',style:STY[0],goal:''};
  sheet('<form data-f="plan" data-id="'+(id||'')+'"><h2>'+(id?'تعديل الزيارة':'زيارة في الخطة')+'</h2><div class="fields"><label class="w2">المعلمة<input name="teacher" data-tn role="combobox" aria-expanded="false" aria-autocomplete="list" placeholder="اختاري من القائمة أو اكتبي الاسم" required value="'+esc(d.teacher)+'" autocomplete="off"></label><label>التاريخ<input name="date" type="date" required value="'+esc(d.date)+'"></label><label>رقم الزيارة<input name="no" type="number" min="1" value="'+esc(d.no)+'"></label><label>المادة<input name="subj" value="'+esc(d.subj)+'"></label><label>الأسلوب الإشرافي<input name="style" list="sl" value="'+esc(d.style)+'"></label><label class="w2">الاستمارة<select name="form">'+fopts(d.form)+'</select></label><label class="w2">الهدف<input name="goal" value="'+esc(d.goal)+'"></label></div>'+'<datalist id="sl">'+STY.map(function(s){return '<option value="'+s+'">'}).join('')+'</datalist>'
    +(id&&!(d.visit&&rec(d.visit)&&!rec(d.visit).del)?'<label class="chk"><input type="checkbox" name="x"'+(d.visit==='x'?' checked':'')+'><span>نُفذت خارج التطبيق</span></label>':'')+'<div class="row end">'+(id?'<button type="button" class="btn ghost" data-a="del-plan" data-id="'+id+'">حذف</button>':'')+'<button class="btn">حفظ</button></div></form>');
}
function fopts(v){ return allForms(S.cfg).map(function(f){return '<option value="'+f.id+'"'+(f.id===v?' selected':'')+'>'+esc(f.title)+'</option>'}).join(''); }
function autoSheet(){
  var m=mems(); if(!m.length) { toast('أضيفي معلماتك أولًا ليُوزَّع عليهن.'); location.hash='#/team'; return; }
  var e=new Date(); e.setDate(e.getDate()+60);
  sheet('<form data-f="auto"><h2>توزيع الزيارات</h2><fieldset><legend>المعلمات</legend><div class="chks">'+m.map(function(x){return '<label class="chk"><input type="checkbox" name="t" value="'+x.id+'" checked><span>'+esc(x.d.n)+'</span></label>'}).join('')+'</div></fieldset><div class="fields"><label>زيارات لكل معلمة<input name="k" type="number" min="1" max="10" value="2" required></label><label>الأسلوب<input name="style" value="'+STY[0]+'"></label><label>من<input name="a" type="date" value="'+today()+'" required></label><label>إلى<input name="b" type="date" value="'+iso(e)+'" required></label><label class="w2">الاستمارة<select name="form">'+fopts()+'</select></label></div><p class="mut" id="ap"></p><p class="err" role="alert"></p><div class="row end"><button class="btn">إضافة إلى الخطة</button></div></form>');
  autoInfo();
}
function autoRows(f){
  var ts=[].filter.call(f.querySelectorAll('[name=t]'),function(x){return x.checked}).map(function(x){return rec(x.value)}), k=Math.min(10,+f.k.value||0), a=pd(f.a.value), b=pd(f.b.value), days=[]; if(!a||!b||b<a||!ts.length||!k) return [];
  for(var d=new Date(a);d<=b&&days.length<400;d.setDate(d.getDate()+1)) if(d.getDay()!==5&&d.getDay()!==6) days.push(iso(d)); if(!days.length) return [];
  var n=ts.length*k, out=[]; for(var i=0;i<n;i++){ var t=ts[i%ts.length], pre=plans().filter(function(r){return r.d.teacher===t.d.n}).length; out.push({teacher:t.d.n,subj:t.d.s||'',form:f.form.value,date:days[Math.min(days.length-1,Math.floor((i+.5)*days.length/n))],no:String(pre+Math.floor(i/ts.length)+1),style:f.style.value,goal:'',visit:''}); } return out;
}
function autoInfo(){ var f=document.querySelector('[data-f=auto]'); if(!f) return; var o=autoRows(f); document.getElementById('ap').textContent=o.length?'تُضاف '+cnt(o.length,'زيارة','زيارتان','زيارات')+' من '+fd(o[0].date,1)+' إلى '+fd(o[o.length-1].date,1)+'، دون الجمعة والسبت.':'اختاري معلمة واحدة على الأقل وفترة صحيحة.'; }
function doPlan(id){ var r=rec(id), d=r.d, v=d.visit&&rec(d.visit); if(v&&!v.del){ location.hash='#/visit/'+d.visit; return; } newVisit(d.form,{teacher:d.teacher,subj:d.subj,no:d.no},id); d.visit=location.hash.split('/')[2]; Store.put(r,1); }

/* ---- معلماتي ---- */
function vTeam(){
  var m=mems(), V=visits(), Pn=plans();
  return head('معلماتي','تظهر أسماؤهن للاختيار في الاستمارات والخطة.','<button class="btn" data-a="add-mem">'+ic('plus')+' إضافة معلمات</button>')
   +(m.length?'<div class="cards">'+m.map(function(x){ var vs=V.filter(function(v){return v.d.h.teacher===x.d.n}).reverse(), nx=Pn.filter(function(p){return p.d.teacher===x.d.n&&!p.d._done})[0]; return '<section class="card mem"><div class="ch"><div><h3>'+esc(x.d.n)+'</h3><small>'+esc([x.d.s,x.d.c].filter(Boolean).join('، '))+'</small></div>'+('<button class="ib" data-a="ed-mem" data-id="'+x.id+'" aria-label="تعديل">'+ic('pen')+'</button>')+'</div>'+(vs.length?'<ul class="tl">'+vs.map(function(v){return '<li><a href="#/visit/'+v.id+'"><span>'+fd(v.d.h.date)+'</span>'+strip(v.d)+'</a></li>'}).join('')+'</ul>':'<p class="mut">لم تُزَر بعد.</p>')+'<p class="ft"><span>'+(nx?'القادمة '+fd(nx.d.date)+'، '+near(nx.d.date):'لا زيارة قادمة')+'</span>'+('<button class="lk" data-a="mem-visit" data-n="'+esc(x.d.n)+'">زيارة الآن</button>')+'</p></section>'}).join('')+'</div>'
     :empty('أضيفي معلماتك','اكتبي الأسماء أو الصقيها قائمة كاملة، اسم في كل سطر.','<button class="btn" data-a="add-mem">إضافة معلمات</button>'));
}
function memSheet(id){ var x=id&&rec(id), rest=people().filter(function(p){return p.g!=='معلماتي'});
  sheet(x?'<form data-f="mem" data-id="'+id+'"><h2>بيانات المعلمة</h2><div class="fields"><label class="w2">الاسم<input name="n" required value="'+esc(x.d.n)+'"></label><label>المادة<input name="s" value="'+esc(x.d.s)+'"></label><label>الصفوف<input name="c" value="'+esc(x.d.c)+'"></label><label>رقم الملف<input name="f" value="'+esc(x.d.f)+'"></label></div><div class="row end"><button type="button" class="btn ghost" data-a="del-mem" data-id="'+id+'">حذف من القائمة</button><button class="btn">حفظ</button></div></form>'
   :'<form data-f="mems"><h2>إضافة معلمات</h2>'+(rest.length?'<label class="ta">من قائمة المدرسة<input type="search" data-find placeholder="ابحثي عن اسم" autocomplete="off"></label><div class="chks pk">'+rest.map(function(x){return '<label class="chk"><input type="checkbox" name="k" value="'+esc(x.n)+'"><span>'+esc(x.n)+'</span></label>'}).join('')+'</div>':'')+'<p class="mut">'+(rest.length?'ولمن ليست في القائمة، اكتبي ':'')+'اسم في كل سطر. ويمكن إضافة المادة والصفوف بعد فاصلة: مريم الشقصية، لغة عربية، 1/2</p><label class="ta">الأسماء<textarea name="l" rows="'+(rest.length?3:7)+'"></textarea></label><div class="row end"><button class="btn">إضافة</button></div></form>'); }

/* ---- الإدارة ---- */
function vAdmin(){
  var c=S.cfg; return head('إدارة التطبيق','الموظفات ورموزهن، وهوية المدرسة، وأنواع الاستمارات.')
   +'<section class="card"><div class="ch"><h2>الموظفات</h2><button class="btn sm" data-a="ed-staff">'+ic('plus')+' إضافة موظفة</button></div>'+(S.door&&S.door.length?'<ul class="list roomy staff">'+S.door.map(function(d,i){return '<li><span class="avs">'+face(d)+'</span><span class="g"><b>'+esc(d.name)+'</b><small>'+esc(d.title)+'</small></span><span class="side">'+(d.all?'<em class="st see">'+ic('eye')+' ترى الكل</em>':'')+(d.tmp?'<em class="st">لم تختر رمزها بعد</em>':'')+(d.adm?'<em class="st">الإدارة</em>':'')+(i?'<button class="ib" data-a="st-up" data-id="'+d.sid+'" aria-label="تقديم">'+ic('up')+'</button>':'')+'<button class="ib" data-a="ed-staff" data-id="'+d.sid+'" aria-label="تعديل">'+ic('pen')+'</button></span></li>'}).join('')+'</ul>':'<p class="mut">أضيفي أول موظفة: الاسم والمنصب والصورة والرمز.</p>')+(S.door&&S.door.length&&!central()?'<p class="mut">لا تدير التطبيق أي موظفة، فزر الإدارة مخفي عنهن. افتحي هذه الشاشة من الرابط المنتهي بـ <span dir="ltr">?admin=1</span></p>':'')+'</section>'
   +'<section class="card"><div class="ch"><h2>قائمة المعلمات</h2><button class="btn sm" data-a="ed-list">'+ic(S.list.length?'pen':'plus')+(S.list.length?' تعديل القائمة':' إدخال القائمة')+'</button></div><p class="mut">'+(S.list.length?'في القائمة '+(S.list.length>10?S.list.length+' اسمًا':cnt(S.list.length,'اسم','اسمان','أسماء').replace('واحدة','واحد'))+'. تختار منها كل موظفة اسم المعلمة المزارة.':'الصقي الأسماء أو ارفعي ملف Excel، ثم تختار منها كل موظفة اسم المعلمة المزارة.')+'</p></section>'
   +'<div class="grid2"><form class="card" data-f="cfg"><h2>هوية المدرسة</h2><div class="fields"><label class="w2">اسم المدرسة<input name="school" value="'+esc(c.school)+'"></label><label>الصفوف<input name="stages" value="'+esc(c.stages)+'" placeholder="للصفوف (1–4)"></label><label>المحافظة<input name="gov" value="'+esc(c.gov||'محافظة شمال الباطنة')+'"></label><label class="w2">العام الدراسي<input name="year" value="'+esc(c.year)+'" required></label></div><div class="logos">'+lg('logo','شعار المدرسة')+lg('moe','شعار الورقة (بدل شعار الدولة)')+'</div><div class="row end"><button class="btn">حفظ الهوية</button></div></form>'
   +'<section class="card"><div class="ch"><h2>أنواع الاستمارات</h2><button class="btn sm" data-a="ed-form">'+ic('plus')+' نوع جديد</button></div><ul class="list">'+allForms(c).map(function(f){var cu=(c.forms||[]).indexOf(f)>=0; return '<li><span class="g"><b>'+esc(f.title)+'</b><small>'+f.items.length+' بندًا'+(cu?'':'، من البوابة')+'</small></span>'+(cu?'<button class="ib" data-a="ed-form" data-id="'+f.id+'" aria-label="تعديل">'+ic('pen')+'</button>':'')+'</li>'}).join('')+'</ul></section></div>'
   +'<section class="card"><h2>رمز المدرسة</h2><p class="mut">الرمز الذي يفتح النوافذ أول مرة على كل جهاز. الأجهزة التي فُتحت من قبل تطلبه من جديد خلال ساعة تقريبًا.</p><form class="fields" data-f="chdoor"><label>الرمز الحالي<input name="o" type="password" required autocomplete="off"></label><label>الرمز الجديد<input name="n" required minlength="6" autocomplete="off"></label><div class="row end w2"><p class="err" role="alert"></p><button class="btn">تغيير رمز المدرسة</button></div></form></section>';
}
function listSheet(){ sheet('<form data-f="list"><h2>قائمة المعلمات</h2><p class="mut">اسم في كل سطر. ويمكن إضافة المادة والصفوف بعد فاصلة.</p><label class="btn ghost sm">'+ic('file')+' رفع ملف Excel<input type="file" accept=".xlsx,.csv,.txt" data-names class="sr"></label><label class="ta">الأسماء<textarea name="l" rows="11">'+esc(Names.text(S.list))+'</textarea></label><p class="mut" id="lc2"></p><p class="err" role="alert"></p><div class="row end"><button class="btn">حفظ القائمة</button></div></form>'); listInfo(); }
function listInfo(){ var t=document.querySelector('[data-f=list] textarea'); if(!t) return; var r=Names.parse(t.value); document.getElementById('lc2').textContent='عدد الأسماء: '+r.l.length+(r.dup?'، وأُهمل المكرر: '+r.dup:''); }
function lg(k,l){ return '<label class="lgb">'+(S.cfg[k]?'<img src="'+esc(S.cfg[k])+'" alt="">':ic('cam'))+'<span>'+l+'</span><input type="file" accept="image/*" data-logo="'+k+'" class="sr"></label>'; }
function staffSheet(id){ var d=id?Store.one(id):{name:'',title:'',photo:''}, code=id?'':String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
  var o=sheet('<form data-f="staff" data-id="'+(id||'')+'"><h2>'+(id?'تعديل بيانات الموظفة':'إضافة موظفة')+'</h2><div class="stf"><label class="phb">'+win(Object.assign({},d,{sid:id||'new'}),{cls:'open'})+'<span>'+ic('cam')+' الصورة</span><input type="file" accept="image/*" data-photo class="sr"></label><div class="fields one"><label>الاسم<input name="name" required value="'+esc(d.name)+'"></label><label>المنصب<input name="title" list="tt" required value="'+esc(d.title)+'"></label><label>'+(id?'رمز مؤقت جديد (اتركيه فارغًا ليبقى رمزها)':'رمز مؤقت للدخول الأول')+'<input name="code" '+(id?'':'required ')+'minlength="6" autocomplete="off" value="'+code+'" dir="ltr"></label></div></div><datalist id="tt"><option value="مديرة المدرسة"><option value="مساعدة المديرة"><option value="معلمة أولى، مجال أول"><option value="معلمة أولى، مجال ثاني"><option value="معلمة أولى، لغة إنجليزية"></datalist>'
   +'<label class="chk"><input type="checkbox" name="lead"'+(d.lead?' checked':'')+'><span>من إدارة المدرسة (تظهر في الصف الأعلى)</span></label><label class="chk"><input type="checkbox" name="adm"'+(d.adm?' checked':'')+'><span>تدير التطبيق (الموظفات والرموز والاستمارات)</span></label><p class="err" role="alert"></p><div class="row end">'+(id?'<button type="button" class="btn ghost" data-a="del-staff" data-id="'+id+'">إزالة</button>':'')+'<button class="btn">حفظ</button></div></form>'); o._photo=d.photo||''; }
function formSheet(id){ var f=id?formById(id,S.cfg):{title:'',items:[],head:FORMS[0].head,nar:FORMS[0].nar};
  sheet('<form data-f="form" data-id="'+(id||'')+'"><h2>'+(id?'تعديل الاستمارة':'نوع استمارة جديد')+'</h2><label class="ta">اسم الاستمارة<input name="title" required value="'+esc(f.title)+'"></label><label class="ta">البنود، بند في كل سطر<textarea name="items" rows="9" required>'+esc(f.items.join('\n'))+'</textarea></label><fieldset><legend>حقول الرأس</legend><div class="chks">'+Object.keys(HEAD).map(function(k){return '<label class="chk"><input type="checkbox" name="h" value="'+k+'"'+(f.head.indexOf(k)>=0?' checked':'')+'><span>'+HEAD[k].l+'</span></label>'}).join('')+'</div></fieldset><fieldset><legend>خانات الاستكمال</legend><div class="chks">'+FORMS[0].nar.map(function(n){return '<label class="chk"><input type="checkbox" name="n" value="'+n[0]+'"'+(f.nar.some(function(x){return x[0]===n[0]})?' checked':'')+'><span>'+n[1]+'</span></label>'}).join('')+'</div></fieldset><p class="mut">التقدير بالمستويات الخمسة نفسها.</p><div class="row end">'+(id?'<button type="button" class="btn ghost" data-a="del-form" data-id="'+id+'">حذف</button>':'')+'<button class="btn">حفظ</button></div></form>'); }
function meSheet(){ var d=Store.one(S.me.sid); sheet('<div class="stf"><label class="phb">'+win(d,{cls:'open'})+'<span>'+ic('cam')+' تغيير الصورة</span><input type="file" accept="image/*" data-myphoto class="sr"></label><div><h2>'+esc(d.name)+'</h2><p class="mut">'+esc(d.title)+'</p><form data-f="mycode"><label class="ta">الرمز الحالي<input name="o" type="password" required autocomplete="off"></label><label class="ta">الرمز الجديد (ستة أحرف أو أرقام على الأقل)<input name="n" type="password" required minlength="6" autocomplete="off"></label><p class="err" role="alert"></p><button class="btn wide">تغيير الرمز</button></form><div class="row"><button class="btn ghost sm" data-a="backup">'+ic('pdf')+' نسخة احتياطية</button><label class="btn ghost sm">'+ic('file')+' استعادة نسخة<input type="file" accept=".json" data-restore class="sr"></label><button class="btn ghost sm inst" data-a="install">'+ic('install')+' تثبيت التطبيق</button></div></div></div>'); }

/* ---- التوجيه والرسم ---- */
var VIEWS={home:vHome,forms:vForms,visit:vVisit,delibs:vDelibs,delib:vDelib,plan:vPlan,team:vTeam,admin:vAdmin};
function route(){
  var a=location.hash.replace(/^#\/?/,'').split('/'); if(/^s\d$/.test(a[0])) return; closeSheet(); leave();
  R={p:VIEWS[a[0]]?a[0]:'home', id:a[1]}; draw(1);
}
function draw(fresh){
  if(!S.me){ document.title='الزيارات الإشرافية'; return facade(); }
  if(S.me.sid&&own().tmp){ if(S.tmpCode) return vPick(own()); toast('ادخلي بالرمز المؤقت مرة أخرى لتختاري رمزك.',1); return Store.logout(); }
  if(!S.me.sid) R.p='admin'; if(R.p==='admin'&&!S.me.adm) R.p='home';
  var b=(R.p!=='admin')&&Store.box(sid()), y=scrollY; if(b&&!b.ready) { shell('<div class="load">'+win(null)+'<p>تُفتح نافذتك…</p></div>'); return; }
  shell(VIEWS[R.p]()); var m=document.getElementById('main'); if(fresh){ m.classList.add('in'); scrollTo(0,0); } else scrollTo(0,y);
  pickInfo(); paintVisit();
}
function on(w){
  if(w==='sync') return syncTag();
  if(w==='list'){ if(S.me&&R.p==='admin'&&!document.querySelector('.ov')&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName)) draw(); return; }
  if(w==='out'){ cur=null; opened=false; closeSheet(); if(S.revoked){ S.revoked=false; toast('تغيّر رمز نافذتك. ادخلي بالرمز الجديد.',1); } if(location.hash&&location.hash!=='#/home') history.replaceState(null,'',location.pathname+location.search); return draw(1); }
  if(w&&w.moved){ if(cur&&cur.id===w.moved[0]){ cur.id=w.moved[1]; cur.d.copy=1; R.id=cur.id; history.replaceState(null,'','#/'+R.p+'/'+cur.id); } toast('عُدّل هذا السجل من جهاز آخر، فحُفظت النسختان.'); return; }
  if(!S.me){ if(document.querySelector('.ov')||(document.activeElement&&document.activeElement.id==='dc'&&!S.door)) return; return draw(); }
  if(S.me.sid&&own().tmp&&app.querySelector('[data-f=pick]')) return;
  if(document.querySelector('.ov')) { on.late=1; return syncTag(); }
  if(cur&&(R.p==='visit'||R.p==='delib')){ var r=rec(cur.id); if(r&&!r.del&&r.ut<=cur.ut||(r&&JSON.stringify(r.d)===JSON.stringify(cur.d))){ if(r.ut) cur.ut=r.ut; return syncTag(); } if(r&&!r.del&&Store.pending()) return syncTag(); cur=null; }
  if(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&app.contains(document.activeElement)&&R.p!=='home') return syncTag();
  draw();
}

/* ---- الأفعال ---- */
var A={
  'demo-reset':function(){ Demo.reset(); toast('عاد العرض إلى حالته الأولى'); },
  close:function(){ closeSheet(); if(on.late){on.late=0;draw()} }, who:function(b){ whoSheet(b.dataset.id); }, out:function(){ var n=Store.pending(); if(n&&!S.demo) { Store.flush(); return ask('لم يُرفع بعد '+cnt(n,'تعديل','تعديلان','تعديلات')+'. يبقى محفوظًا على هذا الجهاز ويُرفع عند دخولك القادم منه.','خروج',Store.logout); } Store.logout(); },
  theme:function(){ var T=['day','rose','night'], N=['نهار','جهنمية','ليل'], i=(T.indexOf(document.documentElement.dataset.theme)+1)%3; document.documentElement.dataset.theme=T[i]; try{localStorage.setItem('zyr_theme',T[i])}catch(e){} toast('مظهر '+N[i]); },
  me:meSheet, 'new-visit':function(){ newVisit(document.getElementById('ft').value); }, 'new-delib':function(){ newDelib(); }, 'to-delib':function(){ var v=cur; touch(1); newDelib(v); },
  fst:function(b){ filt.st=b.dataset.v; draw(); }, jump:function(b,e){ e.preventDefault(); document.querySelector(b.getAttribute('href')).scrollIntoView({behavior:'smooth'}); },
  tonar:function(b){ var k=b.dataset.k, t=formById(cur.d.form,S.cfg).items[b.dataset.n-1], e=app.querySelector('textarea[data-n='+k+']'); e.value=(e.value?e.value.replace(/\s+$/,'')+'\n':'')+t+'. الدليل: '; cur.d.n[k]=e.value; touch(); paintVisit(); toast(k==='strong'?'أُضيف إلى جوانب الإجادة، ويبقى أن تكتبي الدليل.':'أُضيف إلى جوانب التطوير، ويبقى أن تكتبي الدليل.'); },
  done:function(){ var d=cur.d; if(cur.k==='visit'){ if(!d.h.teacher){ toast('اكتبي الاسم أولًا.',1); app.querySelector('[data-h=teacher]').focus(); return; } var c=rated(d); if(c.n<c.of&&d.st!=='done') return ask('بقي '+cnt(c.of-c.n,'بند','بندان','بنود').replace('بند واحدة','بند واحد')+' بلا تقدير. هل تُعتمد الاستمارة كما هي؟','اعتماد',fin); } else if(!d.teacher){ toast('اكتبي اسم المعلمة أولًا.',1); return; } fin();
    function fin(){ var first=d.st!=='done'; d.st='done'; touch(1); if(first) { if(cur.k==='visit') draw(); seal(cur.k==='visit'?'اعتُمدت الاستمارة':'وُثّقت المداولة'); } else toast('حُفظ التعديل'); } },
  del:function(){ var c=cur; ask(c.k==='visit'?'تُحذف هذه الاستمارة نهائيًا.':'تُحذف هذه المداولة نهائيًا.','حذف',function(){ cur=null; rm(c.id); location.hash=c.k==='visit'?'#/forms':'#/delibs'; }); },
  print:function(){ Paper.print(Paper[cur.k](cur,own())); }, pdf:function(){ Paper.pdf(Paper[cur.k](cur,own()),(cur.k==='visit'?'visit-':'deliberation-')+((cur.k==='visit'?cur.d.h.date:cur.d.date)||today())); },
  'plan-print':function(){ Paper.print(Paper.plan(plans(),own())); }, 'plan-pdf':function(){ Paper.pdf(Paper.plan(plans(),own()),'visits-plan'); },
  sign:function(b){ var k=b.dataset.k; sigPad(b.dataset.l,cur.d.sg[k],function(p){ cur.d.sg[k]=p; touch(1); app.querySelector('[data-a=sign][data-k='+k+']').outerHTML=sgBox(k,b.dataset.l); }); },
  'ac-add':function(){ cur.d.acts.push({t:'',by:'',ok:false}); draw(); var l=app.querySelectorAll('[data-ac=t]'); l[l.length-1].focus(); }, 'ac-del':function(b){ cur.d.acts.splice(+b.dataset.i,1); touch(); draw(); },
  'act-ok':function(b){ var r=rec(b.dataset.id); r.d.acts[+b.dataset.i].ok=true; Store.put(r,1); toast('أُنجز الإجراء'); draw(); },
  'add-plan':function(){ planSheet(); }, 'ed-plan':function(b){ planSheet(b.dataset.id); }, 'auto-plan':autoSheet, 'do-plan':function(b){ doPlan(b.dataset.id); }, 'del-plan':function(b){ closeSheet(); rm(b.dataset.id); draw(); },
  'add-mem':function(){ memSheet(); }, 'ed-mem':function(b){ memSheet(b.dataset.id); }, 'del-mem':function(b){ closeSheet(); rm(b.dataset.id); draw(); }, 'mem-visit':function(b){ var n=b.dataset.n, l=visits().filter(function(v){return v.d.h.teacher===n})[0], p=plans().filter(function(x){return x.d.teacher===n&&!x.d._done})[0]; if(p) return doPlan(p.id); newVisit(l?l.d.form:FORMS[0].id,{teacher:n}); },
  'ed-staff':function(b){ staffSheet(b.dataset.id); }, 'del-staff':function(b){ var id=b.dataset.id; ask('تُزال '+Store.one(id).name+' ويتوقف رمزها. تبقى استماراتها محفوظة على الخادم.','إزالة',function(){ Store.dropStaff(id).catch(fail); }); },
  'st-up':function(b){ var L=S.door, i=L.map(function(x){return x.sid}).indexOf(b.dataset.id), x=L[i], y=L[i-1]; x.ord=i-1; y.ord=i; Store.saveStaff(x).then(function(){return Store.saveStaff(y)}).then(function(){ L.sort(function(a,b){return a.ord-b.ord}); draw(); },fail); },
  'ed-list':listSheet, 'ed-form':function(b){ formSheet(b.dataset.id); }, 'del-form':function(b){ var id=b.dataset.id; closeSheet(); Store.saveCfg({forms:S.cfg.forms.map(function(f){return f.id===id?Object.assign({},f,{off:1}):f})}).catch(fail); draw(); },
  backup:function(){ var b=Store.box(S.me.sid), a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'ziyarat',at:today(),recs:b.recs})],{type:'application/json'})); a.download='ziyarat-'+today()+'.json'; a.click(); },
  install:function(){ if(dip){ dip.prompt(); dip=null; return; } sheet('<h2>تثبيت التطبيق</h2><ol class="how"><li>في الآيفون والآيباد: افتحي الرابط في Safari، ثم زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».</li><li>في الأندرويد والحاسوب: من قائمة Chrome اختاري «تثبيت التطبيق».</li></ol>'); }
};
function seal(t){ var e=document.createElement('div'); e.className='seal'; e.setAttribute('role','status'); e.innerHTML=win(null)+'<span>'+t+'</span>'; e.querySelector('.pane').innerHTML=ic('check'); document.body.appendChild(e); setTimeout(function(){e.querySelector('.win').classList.add('open')},80); setTimeout(function(){e.classList.add('go')},1900); setTimeout(function(){e.remove()},2300); e.onclick=function(){e.remove()}; }
function rm(id){ var r=rec(id); if(!r) return; r.del=true; Store.put(r,1); if(r.k==='visit') plans().forEach(function(p){ if(p.d.visit===id){ p.d.visit=''; Store.put(p,1); } }); }
function why(e){ var c=(e&&e.code)||''; return /wrong-password|invalid-credential|invalid-login|user-not-found/.test(c)?'الرمز غير صحيح.':/too-many/.test(c)?'محاولات كثيرة. انتظري بضع دقائق ثم أعيدي المحاولة.':/network|unavailable/.test(c)?'لا يوجد اتصال بالإنترنت.':/weak-password/.test(c)?'الرمز قصير. يلزم ستة أحرف أو أرقام على الأقل.':/permission/.test(c)?'لا تملكين صلاحية هذا الإجراء.':/exhausted/.test(c)?'بلغت الخدمة حدها اليومي. أعيدي المحاولة لاحقًا.':c==='gone'?'أُوقف هذا الرمز. اطلبي رمزًا جديدًا.':'تعذّر إتمام العملية. أعيدي المحاولة.'; }
function fail(e){ console.warn(e); toast(why(e),1); }
var F={
  door:function(f){ return Store.openDoor(f.code.value); },
  login:function(f){ var id=f.dataset.id, w=f.querySelector('.win'); return Store.login(id,f.code.value,f.keep.checked).then(function(){ if(w) w.classList.add('open'); return new Promise(function(ok){setTimeout(ok,w?650:0)}); }).then(function(){ closeSheet(); location.hash=S.me.sid?'#/home':'#/admin'; route(); }); },
  plan:function(f){ var id=f.dataset.id, r=id?rec(id):neu('plan',{visit:''}); ['teacher','date','no','subj','style','form','goal'].forEach(function(k){r.d[k]=f[k].value.trim()}); if(f.x) r.d.visit=f.x.checked?'x':(r.d.visit==='x'?'':r.d.visit); Store.put(r,1); closeSheet(); draw(); },
  auto:function(f){ var o=autoRows(f); if(!o.length) return Promise.reject({msg:'اختاري معلمة واحدة على الأقل وفترة صحيحة.'}); o.forEach(function(d){Store.put(neu('plan',d),1)}); closeSheet(); draw(); toast('أُضيفت '+cnt(o.length,'زيارة','زيارتان','زيارات')+' إلى الخطة'); },
  mem:function(f){ var r=rec(f.dataset.id), old=r.d.n; ['n','s','c','f'].forEach(function(k){r.d[k]=f[k].value.trim()}); Store.put(r,1); if(old!==r.d.n) recs('plan').concat(recs('visit'),recs('delib')).forEach(function(x){ var h=x.k==='visit'?x.d.h:x.d; if(h.teacher===old){ h.teacher=r.d.n; Store.put(x,1); } }); closeSheet(); draw(); },
  mems:function(f){ var h={}; mems().forEach(function(m){h[m.d.n]=1}); var n=0; [].filter.call(f.querySelectorAll('[name=k]'),function(b){return b.checked}).forEach(function(b){ var p=S.list.filter(function(x){return x.n===b.value})[0]; h[p.n]=1; n++; Store.put(neu('mem',{n:p.n,s:p.s||'',c:p.c||''}),1); }); if(!n&&!f.l.value.trim()) return Promise.reject({msg:'اختاري اسمًا أو اكتبيه أولًا.'}); f.l.value.split('\n').forEach(function(l){ var p=l.split(/[،,\t]/).map(function(x){return x.trim()}); if(p[0]&&!h[p[0]]){ h[p[0]]=1; n++; Store.put(neu('mem',{n:p[0],s:p[1]||'',c:p.slice(2).join('، ')}),1); } }); closeSheet(); draw(); toast(n?'أُضيفت الأسماء: '+n:'هذه الأسماء موجودة من قبل'); },
  staff:function(f){ var o=f.closest('.ov'), code=Store.digits(f.code.value), nm=f.name.value.trim(); return Store.saveStaff({sid:f.dataset.id||'',name:nm,title:f.elements.title.value.trim(),photo:o._photo,adm:f.adm.checked,lead:f.lead.checked},code).then(function(){ closeSheet(); draw(); if(code) sheet('<h2>الرمز المؤقت: '+esc(nm)+'</h2><p class="codebig" dir="ltr">'+esc(code)+'</p><p class="mut">سلّميه لصاحبته الآن، فلن يظهر مرة أخرى. وعند أول دخول تختار رمزها بنفسها، ويتوقف هذا الرمز.</p>'); }); },
  cfg:function(f){ return Store.saveCfg({school:f.school.value.trim(),stages:f.stages.value.trim(),gov:f.gov.value.trim(),year:f.year.value.trim()}).then(function(){ toast('حُفظت الهوية'); document.activeElement.blur(); draw(); }); },
  list:function(f){ var r=Names.parse(f.l.value); return Store.saveList(r.l).then(function(){ closeSheet(); draw(); toast('حُفظت القائمة، وعدد الأسماء: '+r.l.length); }); },
  form:function(f){ var ck=function(n){return [].filter.call(f.querySelectorAll('[name='+n+']'),function(x){return x.checked}).map(function(x){return x.value})}, h=ck('h'), n=ck('n'), id=f.dataset.id||'c'+Store.rid(6);
    var v={id:id,title:f.elements.title.value.trim(),short:f.elements.title.value.trim(),name:'اسم المعلمة',visitor:'اسم الزائرة',sT:'توقيع المعلمة',sP:'توقيع مديرة المدرسة',head:h,items:f.items.value.split('\n').map(function(x){return x.replace(/^\s*\d+\s*[-.)ـ]?\s*/,'').trim()}).filter(Boolean)}; var N=FORMS[0].nar.filter(function(x){return n.indexOf(x[0])>=0}); v.narK=N.map(function(x){return x[0]});
    var L=(S.cfg.forms||[]).filter(function(x){return x.id!==id}).map(raw).concat(raw(v)); return Store.saveCfg({forms:L}).then(function(){ closeSheet(); draw(); toast('حُفظت الاستمارة'); }); },
  pick:function(f){ if(f.n.value!==f.m.value) return Promise.reject({msg:'الرمزان غير متطابقين.'}); return Store.pickCode(f.n.value).then(function(){ route(); toast('حُفظ رمزك'); }); },
  chdoor:function(f){ return Store.changeDoor(f.o.value,f.n.value).then(function(){ f.reset(); toast('تغيّر رمز المدرسة'); }); },
  mycode:function(f){ return Store.changeCode(f.o.value,f.n.value).then(function(){ closeSheet(); toast('تغيّر رمزك'); }); }
};
function raw(f){ var o={}; ['id','title','short','name','visitor','sT','sP','head','items','narK','off'].forEach(function(k){ if(f[k]!=null) o[k]=f[k]; }); return o; }

/* ---- الأحداث ---- */
document.addEventListener('click',function(e){ var b=e.target.closest('[data-a]'); if(!b||b.disabled) return; var f=A[b.dataset.a]; if(f) f(b,e); });
document.addEventListener('submit',function(e){ var f=e.target; if(!f.dataset.f) return; e.preventDefault(); if(f._b) return; f._b=1; var er=f.querySelector('.err'), bt=f.querySelector('button.btn:not([type=button])'); if(er) er.textContent=''; if(bt) bt.classList.add('busy');
  Promise.resolve().then(function(){return F[f.dataset.f](f)}).catch(function(x){ var t=(x&&x.msg)||why(x); if(!(x&&(x.code||x.msg))) console.error(x); if(er) er.textContent=t; else toast(t,1); var c=f.querySelector('.enter,.code-door')||f; c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }).then(function(){ f._b=0; if(bt) bt.classList.remove('busy'); }); });
document.addEventListener('input',function(e){ var t=e.target, D=t.dataset; if(t.id==='q'){ filt.q=t.value; var p=t.selectionStart; draw(); var q=document.getElementById('q'); q.focus(); q.setSelectionRange(p,p); return; } if(t.id==='ft') return pickInfo(); if(t.closest('[data-f=auto]')) return autoInfo(); if(t.closest('[data-f=list]')) return listInfo(); if('find' in D){ t.closest('form').querySelectorAll('.pk .chk').forEach(function(l){ l.hidden=!Names.hit(l.textContent,t.value); }); return; } if(!cur||!app.contains(t)) return;
  if(D.h) cur.d.h[D.h]=t.value; else if(t.name&&/^r\d+$/.test(t.name)) cur.d.r[t.name.slice(1)]=+t.value; else if(t.tagName==='TEXTAREA'&&D.n) cur.d.n[D.n]=t.value; else if(D.d) cur.d[D.d]=t.value; else if(D.ac) cur.d.acts[+D.i][D.ac]=t.type==='checkbox'?t.checked:t.value; else return; touch(); paintVisit(); });
document.addEventListener('change',function(e){ var t=e.target, D=t.dataset; 
  if(D.h==='teacher'&&cur){ var m=people().filter(function(x){return x.n===t.value})[0]; if(m) [['subj','s'],['file','f']].forEach(function(p){ var i=app.querySelector('[data-h='+p[0]+']'); if(i&&!i.value&&m[p[1]]){ i.value=m[p[1]]; cur.d.h[p[0]]=i.value; } }); var no=app.querySelector('[data-h=no]'); if(no&&!no.value){ no.value=visits().filter(function(v){return v.d.h.teacher===t.value&&v.id!==cur.id}).length+1; cur.d.h.no=no.value; } touch(); }
  if(!t.files||!t.files[0]) return; var fl=t.files[0];
  if('names' in D){ var nf=t.closest('form'), ne=nf.querySelector('.err'); ne.textContent=''; Names.file(fl).then(function(x){ if(!x) throw {msg:'لم نجد أسماء في هذا الملف.'}; nf.l.value=x; listInfo(); }).catch(function(e){ console.warn(e); ne.textContent=(e&&e.msg)||'تعذّرت قراءة الملف. انسخي الأسماء منه والصقيها هنا.'; }); t.value=''; return; }
  if('photo' in D) shrink(fl,360,480,function(u){ t.closest('.ov')._photo=u; t.closest('.phb').querySelector('.pane').innerHTML='<img src="'+u+'" alt="">'; });
  if('myphoto' in D) shrink(fl,360,480,function(u){ Store.savePhoto(u).then(function(){ closeSheet(); draw(); toast('تغيّرت صورتك'); },fail); });
  if(D.logo) fit(fl,360,function(u){ var o={}; o[D.logo]=u; Store.saveCfg(o).then(function(){ draw(); toast('حُفظ الشعار'); },fail); });
  if('restore' in D) fl.text().then(function(x){ var j=JSON.parse(x); if(j.app!=='ziyarat') throw 0; var b=Store.box(S.me.sid), n=0; Object.keys(j.recs).forEach(function(id){ var r=j.recs[id]; if(!r.del&&['visit','delib','plan','mem'].indexOf(r.k)>=0&&(!b.recs[id]||b.recs[id].del)){ r.ut=b.recs[id]?b.recs[id].ut:0; Store.put(r,1); n++; } }); closeSheet(); draw(); toast(n?'استُعيدت السجلات الناقصة: '+n:'كل ما في النسخة موجود من قبل'); }).catch(function(){ toast('هذا الملف ليس نسخة من التطبيق.',1); });
});
document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!document.querySelector('.ov .pad')) A.close(); });
addEventListener('hashchange',function(){ if(S.me) route(); });
document.addEventListener('visibilitychange',function(){ if(document.hidden) Store.flush(); });
/* الجهاز المشترك: خروج تلقائي بعد ربع ساعة بلا استعمال */
var idle; function tick(){ clearTimeout(idle); if(S.me&&!S.remember&&!S.demo) idle=setTimeout(function(){ Store.flush(); Store.logout().then(function(){toast('أُغلقت النافذة لعدم الاستعمال. عملك محفوظ.')}); },15*60000); } ['pointerdown','keydown'].forEach(function(n){addEventListener(n,tick,true)});
if(navigator.standalone) document.documentElement.classList.add('standalone');
addEventListener('appinstalled',function(){ dip=null; toast('ثُبّت التطبيق. تجدينه بين تطبيقات هاتفك.'); });
var dip; addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); dip=e; });
if('serviceWorker' in navigator&&location.protocol==='https:') navigator.serviceWorker.register('sw.js');
/* خانات الاستكمال تُخزَّن بمفاتيحها فقط، لأن Firestore لا يقبل مصفوفة داخل مصفوفة */
var _all=allForms; allForms=function(c){ return FORMS.concat(((c&&c.forms)||[]).filter(function(f){return !f.off}).map(hyd)); };
formById=function(id,c){ return FORMS.concat(((c&&c.forms)||[]).map(hyd)).filter(function(f){return f.id===id})[0]||FORMS[0]; };
function hyd(f){ if(!f.nar) f.nar=FORMS[0].nar.filter(function(x){return (f.narK||[]).indexOf(x[0])>=0}); return f; }
app.innerHTML='<div class="load">'+win(null)+'<p>الزيارات الإشرافية</p></div>';
Store.start(on).then(function(){ if(S.me) route(); else if(S.demo||!S.door) draw(1); });
window.ZYR={S:S};
})();
