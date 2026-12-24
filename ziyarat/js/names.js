/* أسماء المعلمات: قراءة القائمة من نص أو Excel، وحقل اختيار فيه بحث */
var Names = (function(){
  function clean(s){ return String(s==null?'':s).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').replace(/\s+/g,' ').trim(); }
  /* للبحث فقط: توحيد الهمزات والتاء والياء وإهمال التشكيل */
  function norm(s){ return clean(s).replace(/[\u064b-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').toLowerCase(); }
  function hit(n, q){ var a = norm(n); return norm(q).split(' ').every(function(w){ return a.indexOf(w) >= 0; }); }

  /* سطر لكل معلمة: الاسم، المادة، الصفوف. يُهمل الترقيم والعنوان والمكرر */
  function parse(text){
    var seen = {}, out = [], dup = 0;
    text.split(/\r?\n/).forEach(function(l, i){
      var p = l.split(/[،,;\t]/).map(clean), n = p[0].replace(/^[\d٠-٩]+\s*[-.)ـ]*\s*/,''); 
      if (!n && p[1]) { p.shift(); n = p[0]; }
      if (!n || /^(الاسم|اسم المعلمة|الأسماء|م)$/.test(n)) return;
      if (seen[norm(n)]) { dup++; return; } seen[norm(n)] = 1;
      var o = {n:n}; if (p[1]) o.s = p[1]; if (p[2]) o.c = p.slice(2).filter(Boolean).join('، '); out.push(o);
    });
    return {l:out, dup:dup};
  }
  function text(l){ return l.map(function(x){ return [x.n, x.s||'', x.c||''].join('، ').replace(/(، )+$/,''); }).join('\n'); }

  /* ملف xlsx حزمة zip فيها XML، ويفك المتصفح ضغطها دون مكتبة */
  function unzip(buf){
    var v = new DataView(buf), u = new Uint8Array(buf), e = buf.byteLength - 22, F = {};
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw {msg:'هذا ليس ملف Excel حديثًا (xlsx). احفظيه بهذه الصيغة، أو انسخي الأسماء والصقيها.'};
    var n = v.getUint16(e+10, true), p = v.getUint32(e+16, true), td = new TextDecoder();
    for (; n--;) { var nl = v.getUint16(p+28,true); F[td.decode(u.subarray(p+46,p+46+nl))] = {m:v.getUint16(p+10,true), s:v.getUint32(p+20,true), o:v.getUint32(p+42,true)}; p += 46 + nl + v.getUint16(p+30,true) + v.getUint16(p+32,true); }
    return function(name){
      var f = F[name]; if (!f) return Promise.resolve(null);
      var o = f.o + 30 + v.getUint16(f.o+26,true) + v.getUint16(f.o+28,true), d = u.subarray(o, o+f.s);
      return (f.m ? new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : Promise.resolve(td.decode(d))).then(function(x){ return new DOMParser().parseFromString(x,'text/xml'); });
    };
  }
  function tags(d, t){ return d ? [].slice.call(d.getElementsByTagNameNS('*', t)) : []; }
  function say(el){ return tags(el,'t').filter(function(t){ return t.parentNode.localName !== 'rPh'; }).map(function(t){ return t.textContent; }).join(''); }
  function xlsx(buf){
    var get = unzip(buf);
    return Promise.all([get('xl/sharedStrings.xml'), get('xl/workbook.xml'), get('xl/_rels/workbook.xml.rels')]).then(function(r){
      var ss = tags(r[0],'si').map(say), s1 = tags(r[1],'sheet')[0], id = s1 && [].filter.call(s1.attributes,function(a){ return a.localName==='id'; })[0];
      var rel = id && tags(r[2],'Relationship').filter(function(x){ return x.getAttribute('Id')===id.value; })[0], t = rel ? rel.getAttribute('Target') : 'worksheets/sheet1.xml';
      return get(t[0]==='/' ? t.slice(1) : 'xl/'+t).then(function(d){
        return tags(d,'row').map(function(row){ var o = []; tags(row,'c').forEach(function(c, i){
          var ref = (c.getAttribute('r')||'').replace(/\d/g,''), k = ref ? ref.split('').reduce(function(a,x){ return a*26+x.charCodeAt(0)-64; },0)-1 : i, v = tags(c,'v')[0], ty = c.getAttribute('t');
          o[k] = clean(ty==='s' ? ss[+(v&&v.textContent)] : ty==='inlineStr' ? say(c) : v ? v.textContent : ''); }); return o; });
      });
    });
  }
  /* أعمدة الاسم والمادة والصفوف من صف العناوين، وإلا فأكثر عمود فيه نص */
  function rows(R){
    var hi = -1, c = {};
    R.slice(0,15).some(function(r,i){ var k = -1; for (var j=0;j<r.length;j++) if (/^(ال)?اسم|^الأسماء/.test(r[j]||'') && !/مدرس[ةه]/.test(r[j])) { k=j; break; } if (k<0) return false; hi=i; c.n=k; r.forEach(function(x,j){ if (j===k||!x) return; if (c.s==null && /ماد|مجال|تخصص/.test(x)) c.s=j; else if (c.c==null && /صف|صفوف|شعب/.test(x)) c.c=j; }); return true; });
    if (hi < 0) { var cnt = []; R.forEach(function(r){ r.forEach(function(x,j){ if (/[^\d\s.\/-]/.test(x||'')) cnt[j]=(cnt[j]||0)+1; }); }); var best=0; cnt.forEach(function(n,j){ if (n>(cnt[best]||0)) best=j; }); c.n=best; }
    var f = function(x){ return (x||'').replace(/[،,;]/g,' ').replace(/\s+/g,' ').trim(); };
    return R.slice(hi+1).filter(function(r){ return r[c.n]; }).map(function(r){ return {n:f(r[c.n]), s:c.s!=null?f(r[c.s]):'', c:c.c!=null?clean(r[c.c]).replace(/\s*[،,;]\s*/g,'، '):''}; });
  }
  function file(fl){
    if (/\.(csv|txt)$/i.test(fl.name)) return fl.text().then(function(t){ return text(rows(t.split(/\r?\n/).map(function(l){ return l.split(/[,;\t]/).map(function(x){ return clean(x).replace(/^"|"$/g,''); }); }))); });
    return fl.arrayBuffer().then(xlsx).then(function(R){ return text(rows(R)); });
  }

  /* حقل الاختيار: input[data-tn]. تبقى الكتابة اليدوية ممكنة دائمًا */
  var src = function(){ return []; }, inp = null, box = null, at = -1;
  function shut(){ if (box) box.remove(); if (inp) { inp.setAttribute('aria-expanded','false'); inp.removeAttribute('aria-activedescendant'); } box = null; inp = null; at = -1; }
  function show(t, all){
    var L = src(), q = all ? '' : t.value, M = L.filter(function(x){ return !q || hit(x.n, q); });
    if (inp !== t) { shut(); if (!L.length) return; inp = t; box = document.createElement('div'); box.className = 'cb'; box.id = 'cb'; t.parentNode.appendChild(box); t.setAttribute('aria-controls','cb'); t.setAttribute('aria-expanded','true');
      /* لوحة مفاتيح الهاتف تغطي ما تحت الحقل، فيُرفع الحقل إلى أعلى الشاشة */
      if (matchMedia('(pointer:coarse)').matches) setTimeout(function(){ if (inp === t) t.parentNode.scrollIntoView({block:'start',behavior:'smooth'}); }, 280); }
    at = -1; var g = null;
    box.innerHTML = '<div role="listbox" aria-label="أسماء المعلمات">'+M.map(function(x,i){ var h = x.g!==g ? '<p>'+esc(x.g)+'</p>' : ''; g = x.g; return h+'<div role="option" id="cb'+i+'" data-v="'+esc(x.n)+'"'+(x.n===t.value?' class="sel"':'')+'><b>'+esc(x.n)+'</b>'+(x.s||x.c?'<small>'+esc([x.s,x.c].filter(Boolean).join('، '))+'</small>':'')+'</div>'; }).join('')+'</div>'
      +(M.length?'':'<p class="no">لا اسم مطابق في القائمة. سيُحفظ الاسم كما كتبتِه.</p>');
  }
  function pick(v){ var t = inp; t.value = v; shut(); t.dispatchEvent(new Event('input',{bubbles:true})); shut(); t.dispatchEvent(new Event('change',{bubbles:true})); t.blur(); }
  function move(d){ var O = box.querySelectorAll('[role=option]'); if (!O.length) return; if (O[at]) O[at].classList.remove('on'); at = (at+d+O.length)%O.length; O[at].classList.add('on'); O[at].scrollIntoView({block:'nearest'}); inp.setAttribute('aria-activedescendant', O[at].id); }
  function isF(t){ return t && t.matches && t.matches('input[data-tn]:not([disabled])'); }
  document.addEventListener('focusin', function(e){ if (isF(e.target)) show(e.target, true); else if (box && !box.contains(e.target)) shut(); });
  document.addEventListener('focusout', function(e){ if (e.target === inp) setTimeout(function(){ if (inp && document.activeElement !== inp) shut(); }, 0); });
  document.addEventListener('input', function(e){ if (e.isTrusted && isF(e.target)) show(e.target, !e.target.value); });
  document.addEventListener('pointerdown', function(e){ if (box && box.contains(e.target)) e.preventDefault(); else if (isF(e.target) && !box) show(e.target, true); });
  document.addEventListener('mousedown', function(e){ if (box && box.contains(e.target)) e.preventDefault(); });
  document.addEventListener('click', function(e){ if (!box || !box.contains(e.target)) return; e.preventDefault(); var o = e.target.closest('[role=option]'); if (o) pick(o.dataset.v); });
  document.addEventListener('keydown', function(e){ if (!box || e.target !== inp) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); move(at<0?0:-1); }
    else if (e.key === 'Enter' && at >= 0) { e.preventDefault(); pick(box.querySelectorAll('[role=option]')[at].dataset.v); }
    else if (e.key === 'Escape') { e.stopImmediatePropagation(); shut(); } }, true);
  return {parse:parse, text:text, file:file, hit:hit, norm:norm, source:function(f){ src = f; }};
})();
