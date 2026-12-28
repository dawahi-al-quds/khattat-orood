/* أدوات الصف: مؤقت، عدّاد نقاط، اختيار طالب. تعمل في اللوحة الجانبية وفي tools.html. */
(function (root) {
  'use strict';
  const { EN, T } = root.KI18n;
  const toAr = s => EN ? String(s) : String(s).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const store = {
    get(k, d) { try { const v = localStorage.getItem((EN ? 'ko.en.' : 'ko.') + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem((EN ? 'ko.en.' : 'ko.') + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function mount(host) {
    host.innerHTML = `
      <section class="card"><h2>${T('مؤقّت النشاط')}</h2>
        <div class="clock" data-id="clock" role="timer"></div>
        <div class="row">${[1, 3, 5, 10, 15].map(m => `<button data-min="${m}">${toAr(m)} ${T('د')}</button>`).join('')}</div>
        <div class="row"><button class="primary" data-act="start">${T('ابدأ')}</button><button data-act="pause">${T('إيقاف مؤقت')}</button><button data-act="reset">${T('إعادة')}</button></div>
      </section>
      <section class="card"><h2>${T('عدّاد النقاط')}</h2>
        <div data-id="teams"></div>
        <div class="row"><button data-act="addTeam">${T('إضافة فريق')}</button><button data-act="zero">${T('تصفير النقاط')}</button></div>
      </section>
      <section class="card"><h2>${T('اختيار طالب عشوائي')}</h2>
        <label>${T('أسماء الطلبة (اسم في كل سطر)')}<textarea data-id="names" rows="4"></textarea></label>
        <div class="picked" data-id="picked" aria-live="polite">—</div>
        <div class="row"><button class="primary" data-act="pick">${T('اختر طالبًا')}</button><button data-act="newRound">${T('جولة جديدة')}</button></div>
        <small data-id="left"></small>
      </section>`;
    const $ = id => host.querySelector(`[data-id="${id}"]`);

    let total = 300, left = 300, tick = null, end = 0, audio = null;
    const show = () => {
      const t = Math.ceil(left);
      $('clock').textContent = toAr(String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'));
      $('clock').classList.toggle('done', t === 0);
    };
    const stop = () => { clearInterval(tick); tick = null; };
    const beep = () => {
      if (!audio) return;
      [0, 0.35, 0.7].forEach(d => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = 880; g.gain.value = 0.2; o.connect(g); g.connect(audio.destination);
        o.start(audio.currentTime + d); o.stop(audio.currentTime + d + 0.22);
      });
    };
    const start = () => {
      if (tick) return;
      if (left <= 0) left = total;
      try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { audio = null; }
      end = Date.now() + left * 1000;
      tick = setInterval(() => {
        left = Math.max(0, (end - Date.now()) / 1000);
        show();
        if (left === 0) { stop(); beep(); }
      }, 200);
    };

    let teams = store.get('teams', [{ n: T('الفريق الأول'), s: 0 }, { n: T('الفريق الثاني'), s: 0 }]);
    const drawTeams = () => {
      $('teams').innerHTML = teams.map((t, i) => `<div class="team"><input value="${esc(t.n)}" data-name="${i}" aria-label="${T('اسم الفريق')}"><button data-d="-1" data-i="${i}" aria-label="${T('إنقاص')}">−</button><b>${toAr(t.s)}</b><button data-d="1" data-i="${i}" aria-label="${T('زيادة')}">+</button><button data-del="${i}" aria-label="${T('حذف الفريق')}">✕</button></div>`).join('');
      store.set('teams', teams);
    };

    let used = [];
    $('names').value = store.get('names', '');
    const names = () => $('names').value.split(/\n/).map(s => s.trim()).filter(Boolean);
    $('names').addEventListener('input', () => { store.set('names', $('names').value); used = []; });
    const pick = () => {
      const all = names();
      if (!all.length) { $('picked').textContent = T('اكتب الأسماء أولًا'); return; }
      let pool = all.map((n, i) => i).filter(i => !used.includes(i));
      if (!pool.length) { used = []; pool = all.map((n, i) => i); }
      const r = new Uint32Array(1); crypto.getRandomValues(r);
      const i = pool[r[0] % pool.length];
      used.push(i);
      $('picked').textContent = all[i];
      $('left').textContent = T('المتبقي في الجولة:') + ' ' + toAr(all.length - used.length);
    };

    host.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (d.min) { stop(); total = left = d.min * 60; show(); }
      else if (d.act === 'start') start();
      else if (d.act === 'pause') stop();
      else if (d.act === 'reset') { stop(); left = total; show(); }
      else if (d.act === 'addTeam') { if (teams.length < 8) teams.push({ n: T('فريق') + ' ' + toAr(teams.length + 1), s: 0 }); drawTeams(); }
      else if (d.act === 'zero') { teams.forEach(t => { t.s = 0; }); drawTeams(); }
      else if (d.d) { teams[d.i].s += Number(d.d); drawTeams(); }
      else if (d.del !== undefined) { teams.splice(Number(d.del), 1); drawTeams(); }
      else if (d.act === 'pick') pick();
      else if (d.act === 'newRound') { used = []; $('picked').textContent = '—'; $('left').textContent = ''; }
    });
    host.addEventListener('change', e => {
      if (e.target.dataset.name !== undefined) { teams[e.target.dataset.name].n = e.target.value; store.set('teams', teams); }
    });
    drawTeams(); show();
  }

  root.KTools = { mount, store };
})(window);
