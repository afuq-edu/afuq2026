/* أيقونات وقوس النافذة وأدوات صغيرة */
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}); }
var P = {
  home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z', form:'M7 3h8l4 4v14H5V3zM14 3v5h5M8 12h8M8 16h6', talk:'M4 5h12v9H9l-4 4v-4H4zM17 9h3v8h-1v3l-3-3h-4', plan:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4',
  team:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 010 6M17 14c2.5.6 4 2.5 4 6', eye:'M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  gear:'M4 7h10M18 7h2M4 17h2M10 17h10M16 9.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM8 19.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z', plus:'M12 5v14M5 12h14', print:'M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z', pdf:'M12 4v11M7 11l5 5 5-5M4 20h16',
  x:'M6 6l12 12M18 6L6 18', back:'M9 5l7 7-7 7', next:'M15 5l-7 7 7 7', trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', lock:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3', out:'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9', check:'M5 12.5l4.5 4.5L19 7',
  pen:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', clock:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', cam:'M4 8h4l2-3h4l2 3h4v11H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z', wand:'M5 19L15 9M17 3v4M15 5h4M19 11v3M17.5 12.5h3M8 4v3M6.5 5.5h3', theme:'M12 3a9 9 0 109 9 7 7 0 01-9-9z', up:'M12 19V6M6 11l6-6 6 6', file:'M4 6h6l2 2h8v11H4z', install:'M7 3h10v18H7zM11 18h2M12 7v6M9.5 11l2.5 2.5 2.5-2.5'
};
function ic(n){ return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'"/></svg>'; }
/* صورة بديلة حتى تصل الصورة الحقيقية */
var TONES = [['#2C5B63','#E9C9A8','#CFE0DF'],['#7A2E52','#E3BC98','#EFD9E2'],['#38506F','#EACBAB','#D5DEE9'],['#8A6428','#DDB48E','#EFE3CB'],['#4A5D43','#E6C3A0','#DCE5D6'],['#5A4A78','#E9C8A9','#E0DAEB']];
function face(d){
  if (d.photo) return '<img src="'+esc(d.photo)+'" alt="">';
  var h=0; String(d.sid||d.name).split('').forEach(function(c){h=(h*31+c.charCodeAt(0))%997}); var t=TONES[(d.ord!=null?d.ord:h)%6];
  return '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="100" height="130" fill="'+t[2]+'"/><path d="M8 130c0-26 16-36 42-36s42 10 42 36z" fill="'+t[0]+'"/><path d="M50 24c21 0 29 16 29 36 0 22-6 34-10 42-10 7-28 7-38 0-4-8-10-20-10-42 0-20 8-36 29-36z" fill="'+t[0]+'"/><path d="M50 38c13 0 18 9 18 21 0 14-8 25-18 25S32 73 32 59c0-12 5-21 18-21z" fill="'+t[1]+'"/><path d="M31 57c1-14 8-21 19-21s18 7 19 21c-5-9-11-13-19-13s-14 4-19 13z" fill="'+t[0]+'" opacity=".55"/><path d="M27 88c12 14 34 15 46 0l2 12c-16 12-34 12-50 0z" fill="#fff" opacity=".13"/></svg>';
}
/* النافذة المقوسة: open يفتح المصراعين */
function win(d, o){ o=o||{};
  return '<span class="win '+(o.cls||'')+'"><span class="arch"><span class="pane">'+(d?face(d):'')+'</span><i class="sh r"></i><i class="sh l"></i></span><span class="sill"></span></span>';
}
var MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'], DAY=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function pd(s){ var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||''); return m?new Date(+m[1],m[2]-1,+m[3]):null; }
function iso(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function today(){ return iso(new Date()); }
function fd(s, long){ var d=pd(s); return d ? (long?DAY[d.getDay()]+' ':'')+d.getDate()+' '+MON[d.getMonth()]+(long?' '+d.getFullYear():'') : 'بلا تاريخ'; }
function near(s){ var d=pd(s); if(!d) return ''; var n=Math.round((d-pd(today()))/864e5); return n===0?'اليوم':n===1?'غدًا':n===2?'بعد يومين':n>2&&n<11?'بعد '+n+' أيام':n>10?'بعد '+n+' يومًا':n===-1?'أمس':n===-2?'قبل يومين':n>-11?'قبل '+(-n)+' أيام':'قبل '+(-n)+' يومًا'; }
/* المعدود: cnt(3,'زيارة','زيارتان','زيارات') */
function cnt(n, one, two, few){ return n===0?'لا '+few:n===1?one+' واحدة':n===2?two:n<11?n+' '+few:n+' '+one; }
function toast(t, bad){ [].forEach.call(document.querySelectorAll('.toast'),function(x){x.remove()}); var e=document.createElement('div'); e.className='toast'+(bad?' bad':''); e.setAttribute('role','status'); e.textContent=t; document.body.appendChild(e); setTimeout(function(){e.classList.add('go')},3200); setTimeout(function(){e.remove()},3700); }
/* نافذة منبثقة */
function sheet(html, cls){
  closeSheet(); var o=document.createElement('div'); o.className='ov'; o.innerHTML='<div class="sheet '+(cls||'')+'" role="dialog" aria-modal="true"><button class="x" data-a="close" aria-label="إغلاق">'+ic('x')+'</button>'+html+'</div>';
  o._back=document.activeElement; document.body.appendChild(o);
  o.addEventListener('pointerdown',function(e){ if(e.target===o) o._d=1; else o._d=0; }); o.addEventListener('click',function(e){ if(e.target===o&&o._d&&!cls) closeSheet(); });
  var f=o.querySelector('[autofocus],input:not([type=hidden]):not([type=file]),textarea,select'); if(f) f.focus(); return o;
}
function closeSheet(){ var o=document.querySelector('.ov'); if(o){ o.remove(); if(o._back&&o._back.isConnected) o._back.focus(); } }
function ask(q, yes, fn){ var o=sheet('<h2>'+esc(q)+'</h2><div class="row end"><button class="btn ghost" data-a="close">تراجع</button><button class="btn warn" id="yes">'+esc(yes)+'</button></div>','small'); o.querySelector('#yes').onclick=function(){ closeSheet(); fn(); }; }
/* تصغير صورة إلى JPEG */
function shrink(file, w, h, cb){
  var u=URL.createObjectURL(file), im=new Image(); im.onload=function(){ var c=document.createElement('canvas'), r=w/h, iw=im.naturalWidth, ih=im.naturalHeight, sw=Math.min(iw,ih*r), sh=sw/r; c.width=w; c.height=h; c.getContext('2d').drawImage(im,(iw-sw)/2,(ih-sh)*.22,sw,sh,0,0,w,h); URL.revokeObjectURL(u); cb(c.toDataURL('image/jpeg',.84)); };
  im.onerror=function(){ toast('تعذّر فتح هذه الصورة. جرّبي صورة JPG أو PNG.',1) }; im.src=u;
}
function fit(file, max, cb){ var u=URL.createObjectURL(file), im=new Image(); im.onload=function(){ var k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=im.naturalWidth*k; c.height=im.naturalHeight*k; c.getContext('2d').drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u); cb(c.toDataURL('image/png')); }; im.onerror=function(){toast('تعذّر فتح هذه الصورة.',1)}; im.src=u; }
/* التوقيع: مسار SVG خفيف بدل صورة */
function sigSvg(p){ return p?'<svg class="sig" viewBox="0 0 320 120"><path d="'+esc(p)+'" fill="none" stroke="#14315c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>':''; }
function sigPad(title, cur, fn){
  var path='', o=sheet('<h2>'+esc(title)+'</h2><p class="mut">وقّعي بالإصبع أو القلم داخل المربع.</p><div class="pad"><svg viewBox="0 0 320 120"><path d="M20 92H300" stroke="#b9c4c6" stroke-dasharray="3 5"/><path id="pp" fill="none" stroke="#14315c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="row end"><button class="btn ghost" id="clr">مسح</button><button class="btn" id="ok">اعتماد التوقيع</button></div>','fix');
  var v=o.querySelector('.pad svg'), pp=o.querySelector('#pp'), on=false; path=cur||''; pp.setAttribute('d',path);
  function pt(e){ var r=v.getBoundingClientRect(); return ((e.clientX-r.left)*320/r.width).toFixed(1)+' '+((e.clientY-r.top)*120/r.height).toFixed(1); }
  v.addEventListener('pointerdown',function(e){ on=true; v.setPointerCapture(e.pointerId); path+='M'+pt(e)+'l.1 0'; pp.setAttribute('d',path); e.preventDefault(); });
  v.addEventListener('pointermove',function(e){ if(!on||path.length>9000) return; path+='L'+pt(e); pp.setAttribute('d',path); });
  ['pointerup','pointercancel'].forEach(function(n){v.addEventListener(n,function(){on=false})});
  o.querySelector('#clr').onclick=function(){path='';pp.setAttribute('d','')}; o.querySelector('#ok').onclick=function(){closeSheet();fn(path)};
}
