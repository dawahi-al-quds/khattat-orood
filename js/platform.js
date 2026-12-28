/* ربط منصة عبد عمار + معاينة تفاعلية */
(function(){
'use strict';
const PLATFORM='https://abd-math-ai.surge.sh/index.html';
const BOOK10='https://abd-math-ai.surge.sh/books/math10-2026.pdf';
const $=id=>document.getElementById(id);
function init(){
 const host=$('platform'); if(!host)return;
 host.innerHTML=`
 <section class="card"><h2>منصة عبد عمار</h2>
 <p class="hint">الكتب والدروس والملخصات من منصتك، ثم حوّل أي درس إلى عرض من تبويب الدرس.</p>
 <div class="row">
  <a class="filebtn" href="${PLATFORM}" target="_blank" rel="noopener">فتح المنصة</a>
  <a class="filebtn" href="${BOOK10}" target="_blank" rel="noopener">كتاب الصف العاشر ٢٠٢٦</a>
 </div>
 <label>ابحث في المنصة<input id="platQ" placeholder="اكتب اسم الدرس أو الكتاب"></label>
 <div class="row"><button id="platGo" class="primary">ابحث</button></div>
 </section>
 <section class="card"><h2>رسم هندسي خطوة خطوة</h2>
 <div id="animSvg" class="preview"></div>
 <div class="row"><button id="animPrev">السابق</button><button id="animNext" class="primary">التالي</button><span id="animStep"></span></div>
 </section>
 <section class="card"><h2>سؤال تفاعلي</h2>
 <p>ما ناتج ٥ + ٤ ؟</p><div id="quiz" class="row"></div><p id="quizMsg" class="note"></p>
 </section>`;
 $('platGo').onclick=()=>{const q=$('platQ').value.trim();window.open(PLATFORM+(q?'#'+encodeURIComponent(q):''),'_blank','noopener');};
 // animated triangle steps
 const steps=[
  '<line x1="60" y1="160" x2="260" y2="160" stroke="#1b2430" stroke-width="4"/><text x="150" y="185" font-size="20">القاعدة</text>',
  '<line x1="260" y1="160" x2="160" y2="40" stroke="#b8860b" stroke-width="4"/><text x="225" y="95" font-size="20">الضلع</text>',
  '<line x1="160" y1="40" x2="60" y2="160" stroke="#1e7a46" stroke-width="4"/><text x="70" y="95" font-size="20">الضلع</text>',
  '<text x="120" y="125" font-size="22" fill="#b42318">مجموع الزوايا ١٨٠°</text>'];
 let i=0;const draw=()=>{$('animSvg').innerHTML='<svg viewBox="0 0 320 200" width="100%">'+steps.slice(0,i+1).join('')+'</svg>';$('animStep').textContent='خطوة '+(i+1)+' من ٤';};
 $('animNext').onclick=()=>{i=Math.min(3,i+1);draw();};
 $('animPrev').onclick=()=>{i=Math.max(0,i-1);draw();};draw();
 ['٨','٩','١٠'].forEach(v=>{const b=document.createElement('button');b.textContent=v;b.onclick=()=>{$('quizMsg').textContent=v==='٩'?'أحسنت ✓':'حاول مرة أخرى';};$('quiz').appendChild(b);});
}
document.addEventListener('DOMContentLoaded',init);
window.KPlatform={PLATFORM,BOOK10};
})();
