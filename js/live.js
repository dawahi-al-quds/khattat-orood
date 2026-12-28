/* وضع الحصة الحية وأدوات تخدم المعلم: سؤال ومؤقّت ونتيجة فورية،
   اختيار طالب، تقسيم مجموعات، واجب، تقويم سريع.
   التصويت محلي على شاشة المعلم (نقرة لكل إجابة/مجموعة)؛ لا خادم هنا
   لتصويت الطلبة من هواتفهم. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const toAr = s => String(s).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ko.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ko.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const LETTERS = ['أ', 'ب', 'جـ', 'د'];

  function init() {
    const host = $('live');
    if (!host) return;
    host.innerHTML = `
    <section class="card"><h2>الحصة الحية: سؤال ومؤقّت ونتيجة فورية</h2>
      <p class="hint">اعرض السؤال، شغّل المؤقّت، وانقر الخيار مرة لكل إجابة أو مجموعة. النتيجة تظهر فورًا.</p>
      <label>السؤال<input id="liveQ" placeholder="اكتب السؤال"></label>
      <div class="grid">
        ${LETTERS.map((l, i) => `<label>الخيار ${l}<input id="liveOpt${i}" placeholder="اكتب الخيار"></label>`).join('')}
      </div>
      <div class="grid">
        <label>الإجابة الصحيحة<select id="liveCorrect">${LETTERS.map((l, i) => `<option value="${i}">${l}</option>`).join('')}</select></label>
        <label>الوقت<select id="liveSecs">${[15, 30, 45, 60, 90, 120].map(s => `<option value="${s}"${s === 30 ? ' selected' : ''}>${toAr(s)} ثانية</option>`).join('')}</select></label>
      </div>
      <div class="clock" id="liveClock" role="timer"></div>
      <div id="liveVote" class="liveVote"></div>
      <div class="row">
        <button id="liveStart" class="primary">ابدأ السؤال</button>
        <button id="liveShow">إظهار النتيجة</button>
        <button id="liveReset">تصفير</button>
      </div>
      <div id="liveResult" aria-live="polite"></div>
    </section>

    <section class="card"><h2>اختيار طالب وتقسيم مجموعات</h2>
      <label>أسماء الطلبة (اسم في كل سطر)<textarea id="liveNames" rows="4" placeholder="اكتب الأسماء"></textarea></label>
      <div class="picked" id="livePicked" aria-live="polite">—</div>
      <div class="grid">
        <label>عدد المجموعات<select id="liveGroupCount">${[2, 3, 4, 5, 6, 8].map(n => `<option value="${n}"${n === 4 ? ' selected' : ''}>${toAr(n)}</option>`).join('')}</select></label>
        <label>&nbsp;<button id="livePick" class="primary">اختر طالبًا</button></label>
      </div>
      <div class="row"><button id="liveGroups">قسّم إلى مجموعات</button><button id="liveCopyGroups">نسخ المجموعات</button></div>
      <div id="liveGroupOut" class="liveGroups"></div>
    </section>

    <section class="card"><h2>تقويم سريع (بطاقة خروج)</h2>
      <label>موضوع الحصة<input id="exitTopic" placeholder="اكتب الموضوع"></label>
      <div class="row"><button id="exitMake" class="primary">جهّز بطاقة الخروج</button><button id="exitCopy">نسخها</button></div>
      <textarea id="exitText" rows="6" readonly aria-label="بطاقة الخروج"></textarea>
      <p class="hint">سجّل فهم الطلبة بنقرة لكل طالب:</p>
      <div class="row" id="exitTally"></div>
      <div id="exitResult" aria-live="polite"></div>
    </section>

    <section class="card"><h2>الواجب</h2>
      <div class="grid">
        <label>موضوع الواجب<input id="hwTopic" placeholder="اكتب الموضوع"></label>
        <label>عدد الأسئلة<select id="hwCount">${[3, 5, 8, 10].map(n => `<option value="${n}"${n === 5 ? ' selected' : ''}>${toAr(n)}</option>`).join('')}</select></label>
      </div>
      <label>المستوى<select id="hwLevel"><option>تدرّب أساسي</option><option>تطبيق</option><option>تحدٍّ للمتفوقين</option></select></label>
      <div class="row"><button id="hwMake" class="primary">جهّز الواجب</button><button id="hwCopy">نسخه</button></div>
      <textarea id="hwText" rows="7" readonly aria-label="نص الواجب"></textarea>
    </section>`;

    /* ---- الحصة الحية ---- */
    let votes = [0, 0, 0, 0], tick = null, left = 0, shown = false;
    const clock = () => {
      const t = Math.ceil(left);
      $('liveClock').textContent = toAr(String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'));
      $('liveClock').classList.toggle('done', t === 0);
    };
    const drawVote = () => {
      $('liveVote').innerHTML = LETTERS.map((l, i) => {
        const v = $('liveOpt' + i).value.trim();
        return `<button data-vote="${i}"><b>${l}</b> ${esc(v || '—')} <span class="liveCount">${toAr(votes[i])}</span></button>`;
      }).join('');
    };
    const result = () => {
      const total = votes.reduce((a, b) => a + b, 0);
      const correct = Number($('liveCorrect').value);
      $('liveResult').innerHTML = `<p class="note">مجموع الإجابات: ${toAr(total)}` +
        (total ? ` — الصحيحة: ${toAr(votes[correct])} (${toAr(Math.round(votes[correct] * 100 / total))}٪)` : '') + '</p>' +
        LETTERS.map((l, i) => {
          const pct = total ? Math.round(votes[i] * 100 / total) : 0;
          return `<div class="liveBar${i === correct ? ' ok' : ''}"><span>${l} ${esc($('liveOpt' + i).value.trim() || '—')}${i === correct ? ' ✓' : ''}</span><i style="width:${pct}%"></i><b>${toAr(votes[i])} (${toAr(pct)}٪)</b></div>`;
        }).join('');
    };
    const stop = () => { clearInterval(tick); tick = null; };
    $('liveVote').addEventListener('click', e => {
      const b = e.target.closest('[data-vote]');
      if (!b) return;
      votes[Number(b.dataset.vote)]++;
      drawVote();
      if (shown) result();
    });
    LETTERS.forEach((l, i) => $('liveOpt' + i).addEventListener('input', drawVote));
    $('liveStart').onclick = () => {
      stop(); votes = [0, 0, 0, 0]; shown = false;
      $('liveResult').innerHTML = '';
      left = Number($('liveSecs').value);
      drawVote(); clock();
      const end = Date.now() + left * 1000;
      tick = setInterval(() => {
        left = Math.max(0, (end - Date.now()) / 1000);
        clock();
        if (left === 0) { stop(); shown = true; result(); }
      }, 200);
    };
    $('liveShow').onclick = () => { stop(); shown = true; result(); };
    $('liveReset').onclick = () => { stop(); votes = [0, 0, 0, 0]; shown = false; left = Number($('liveSecs').value); $('liveResult').innerHTML = ''; drawVote(); clock(); };
    left = Number($('liveSecs').value); drawVote(); clock();

    /* ---- طالب ومجموعات ---- */
    $('liveNames').value = store.get('names', '');
    const names = () => $('liveNames').value.split(/\n/).map(s => s.trim()).filter(Boolean);
    let used = [];
    $('liveNames').addEventListener('input', () => { store.set('names', $('liveNames').value); used = []; });
    const shuffle = a => {
      for (let i = a.length - 1; i > 0; i--) {
        const r = new Uint32Array(1); crypto.getRandomValues(r);
        const j = r[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    $('livePick').onclick = () => {
      const all = names();
      if (!all.length) { $('livePicked').textContent = 'اكتب الأسماء أولًا'; return; }
      let pool = all.map((n, i) => i).filter(i => !used.includes(i));
      if (!pool.length) { used = []; pool = all.map((n, i) => i); }
      const r = new Uint32Array(1); crypto.getRandomValues(r);
      const i = pool[r[0] % pool.length];
      used.push(i);
      $('livePicked').textContent = all[i];
    };
    let groupsText = '';
    $('liveGroups').onclick = () => {
      const all = shuffle(names().slice());
      if (!all.length) { $('liveGroupOut').innerHTML = '<p class="note">اكتب الأسماء أولًا</p>'; return; }
      const n = Math.min(Number($('liveGroupCount').value), all.length);
      const groups = Array.from({ length: n }, () => []);
      all.forEach((name, i) => groups[i % n].push(name));
      groupsText = groups.map((g, i) => `المجموعة ${toAr(i + 1)}: ${g.join('، ')}`).join('\n');
      $('liveGroupOut').innerHTML = groups.map((g, i) =>
        `<div class="liveGroup"><h3>المجموعة ${toAr(i + 1)} (${toAr(g.length)})</h3><p>${g.map(esc).join('، ')}</p></div>`).join('');
    };
    const copy = async (text, btn) => {
      if (!text) return;
      try { await navigator.clipboard.writeText(text); const old = btn.textContent; btn.textContent = 'تم النسخ ✓'; setTimeout(() => { btn.textContent = old; }, 1500); } catch (e) {}
    };
    $('liveCopyGroups').onclick = e => copy(groupsText, e.currentTarget);

    /* ---- تقويم سريع ---- */
    const tally = [0, 0, 0];
    const tallyLabels = ['فهمت ✓', 'فهمت تقريبًا', 'لم أفهم بعد'];
    const drawTally = () => {
      $('exitTally').innerHTML = tallyLabels.map((l, i) => `<button data-tally="${i}">${l} <span class="liveCount">${toAr(tally[i])}</span></button>`).join('') +
        '<button data-tally="reset">تصفير</button>';
      const total = tally.reduce((a, b) => a + b, 0);
      $('exitResult').innerHTML = total
        ? `<p class="note">المجموع: ${toAr(total)} — فهمت: ${toAr(Math.round(tally[0] * 100 / total))}٪، تقريبًا: ${toAr(Math.round(tally[1] * 100 / total))}٪، لم يفهم: ${toAr(Math.round(tally[2] * 100 / total))}٪</p>`
        : '';
    };
    $('exitTally').addEventListener('click', e => {
      const b = e.target.closest('[data-tally]');
      if (!b) return;
      if (b.dataset.tally === 'reset') tally.fill(0); else tally[Number(b.dataset.tally)]++;
      drawTally();
    });
    drawTally();
    $('exitMake').onclick = () => {
      const topic = $('exitTopic').value.trim() || 'درس اليوم';
      $('exitText').value = [
        `بطاقة خروج — ${topic}`,
        '١. اكتب أهم فكرة تعلمتها اليوم في سطر واحد.',
        `٢. حل سؤالًا واحدًا عن ${topic} من اختيارك وبيّن خطواتك.`,
        '٣. ما السؤال الذي ما زال عندك؟',
        'قيّم فهمك: فهمت ✓ / فهمت تقريبًا / لم أفهم بعد'
      ].join('\n');
    };
    $('exitCopy').onclick = e => copy($('exitText').value, e.currentTarget);

    /* ---- الواجب ---- */
    $('hwMake').onclick = () => {
      const topic = $('hwTopic').value.trim() || 'درس اليوم';
      const n = Number($('hwCount').value);
      const lines = [`واجب الرياضيات — ${topic} (${$('hwLevel').value})`, ''];
      for (let i = 1; i <= n; i++) lines.push(`${toAr(i)}. سؤال عن ${topic}: ………………………………`);
      lines.push('', 'اكتب خطوات الحل كاملة، وسلّم الواجب في الحصة القادمة.');
      $('hwText').value = lines.join('\n');
    };
    $('hwCopy').onclick = e => copy($('hwText').value, e.currentTarget);
  }

  document.addEventListener('DOMContentLoaded', init);
  window.KLive = { init };
})();
