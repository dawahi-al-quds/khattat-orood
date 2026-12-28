/* واجهة اللوحة الجانبية */
(function () {
  'use strict';
  const { KMath, KDiagrams, KLessons, KDeck, KTools, KOffice, KI18n } = window;
  const { EN, T } = window.KI18n;
  const $ = id => document.getElementById(id);
  const store = KTools.store, toAr = KMath.toAr;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const state = { theme: store.get('theme', 'olive'), media: null, busy: false };

  function status(msg, type) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = type || '';
  }
  /* تشغيل إجراء مع منع النقر المزدوج وإظهار الأخطاء */
  function action(id, fn) {
    $(id).addEventListener('click', async () => {
      if (state.busy) return;
      state.busy = true; document.body.classList.add('busy'); status(T('جارٍ العمل…'));
      try { status(await fn() || T('تم.'), 'ok'); }
      catch (e) { console.error(e); status(e.message || String(e), 'err'); }
      finally { state.busy = false; document.body.classList.remove('busy'); }
    });
  }
  function save(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name.replace(/[\\/:*?"<>|]+/g, ' ').trim();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const b64Blob = (b64, type) => new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type });
  const PPTX = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  const POTX = 'application/vnd.openxmlformats-officedocument.presentationml.template';

  /* ---------- التبويبات ---------- */
  function showTab(name) {
    if (!$('tab-' + name)) name = 'lesson';
    document.querySelectorAll('.panel').forEach(p => { p.hidden = p.id !== 'tab-' + name; });
    document.querySelectorAll('[role=tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
  }

  /* ---------- الدرس ---------- */
  const info = () => ({
    grade: Number($('grade').value), title: $('title').value.trim(), teacher: $('teacher').value.trim(),
    school: $('school').value.trim(), date: $('date').value.trim(), theme: state.theme, design: $('design').value
  });

  function fillLessons() {
    const g = Number($('grade').value);
    const list = KLessons.lessons.map((l, i) => [l, i]).filter(([l]) => l.grade === g);
    $('lesson').innerHTML = list.map(([l, i]) => `<option value="${i}">${esc(l.title)}</option>`).join('') + `<option value="">${T('عنوان آخر…')}</option>`;
    pickLesson();
  }
  function pickLesson() {
    const l = KLessons.lessons[$('lesson').value === '' ? -1 : Number($('lesson').value)];
    if (l) {
      $('title').value = l.title; $('content').value = l.body;
      $('note').textContent = T('محتوى جاهز. راجعه وطابقه مع الكتاب المقرر قبل التدريس.');
    } else {
      $('title').value = ''; $('content').value = KLessons.skeleton(T('الدرس'));
      $('note').textContent = T('لا يوجد محتوى جاهز لهذا العنوان: سيُبنى هيكل تملؤه من «تعديل محتوى الدرس».');
    }
    fillFormulas();
  }
  function titleTyped() {
    const t = $('title').value.trim(), g = Number($('grade').value);
    const i = KLessons.lessons.findIndex(l => l.grade === g && l.title === t);
    if (i >= 0) { $('lesson').value = String(i); pickLesson(); return; }
    /* لا يُستبدل محتوى كتبه المعلم */
    const cur = $('content').value;
    const untouched = KLessons.lessons.some(l => l.body === cur) || /\((المفهوم الأول|first concept)\)/.test(cur);
    if (untouched) {
      $('lesson').value = '';
      $('content').value = KLessons.skeleton(t || T('الدرس'));
      $('note').textContent = T('لا يوجد محتوى جاهز لهذا العنوان: سيُبنى هيكل تملؤه من «تعديل محتوى الدرس».');
    }
  }

  async function makeDeck(asTemplate) {
    const i = info();
    if (!i.title) throw new Error(T('اكتب عنوان الدرس أولًا.'));
    await KMath.ready();
    const data = KDeck.parseLesson($('content').value);
    const builder = KDeck.buildLesson(i, data);
    const b64 = await KDeck.finalize(builder, asTemplate);
    $('outline').textContent = T('الشرائح') + ' (' + toAr(builder.count) + '): ' + builder.outline.join(' • ');
    const warn = data.unknown.length ? ' ' + T('تنبيه: أسطر لم تُفهم:') + ' ' + toAr(data.unknown.length) : '';
    return { b64, count: builder.count, title: i.title, warn };
  }

  /* ---------- أي درس: طلب جاهز لمساعد ذكي، دون مفاتيح ---------- */
  function lessonPrompt(i) {
    if (EN) return `You are an expert mathematics teacher. Write the content of the lesson "${i.title}" for grade ${i.grade}.
Follow this format exactly: keep the headings in [ ], no introduction or ending, no Markdown or LaTeX.
Put each equation on its own line starting with "Eq:" and use: frac(top, bottom), sqrt(x), x^2, x_1, int(from, to, f dx), sum(k=1, n, k), lim(x, 2, f).
Write three objectives, at least four concept lines, two examples, two questions each for choice, blank and true/false, and two assessment questions.
In choice questions the correct option starts with "*" and the others with "-".

${KLessons.skeleton(i.title)}`;
    return `أنت معلم رياضيات خبير بالمنهاج الفلسطيني. أعد محتوى درس «${i.title}» للصف ${KDeck.GRADES[i.grade - 1]}.
التزم بالصيغة التالية حرفيًا: العناوين بين [ ] كما هي، دون مقدمة أو خاتمة، ودون Markdown أو LaTeX.
استعمل العربية الفصحى والأرقام ٠١٢٣٤٥٦٧٨٩ والرموز العربية (س، ص، ق(س)، جا، جتا، نها).
المعادلة في سطر مستقل يبدأ بـ «معادلة:» بهذه الدوال: كسر(البسط، المقام)، جذر(س)، س^٢، س_١، تكامل(من، إلى، ق دس)، مجموع(ر=١، ن، ر)، نها(س، ٢، ق).
اكتب ثلاثة أهداف، وأربعة أسطر مفاهيم على الأقل، ومثالين، وسؤالي اختيار وفراغ وصح أو خطأ، وسؤالي تقويم.
في الاختيار يبدأ الخيار الصحيح بـ «*» وغيره بـ «-».

${KLessons.skeleton(i.title)}`;
  }
  /* تنظيف ما تضيفه المساعدات عادة حول النص */
  const cleanReply = s => String(s).replace(/\r/g, '').split('\n')
    .filter(l => !/^\s*(```|---)/.test(l))
    .map(l => l.replace(/\*\*/g, '').replace(/^\s*#+\s*/, '').trim()).join('\n').replace(/^[^\[]*/, '').trim();

  /* ---------- القوالب ---------- */
  function drawThemes() {
    $('themes').innerHTML = Object.entries(KDeck.THEMES).map(([k, t]) =>
      `<button type="button" data-theme="${k}" aria-pressed="${k === state.theme}" style="--a:#${t.main};--b:#${t.accent};--c:#${t.bg}"><i></i>${t.name}</button>`).join('');
  }
  function drawTemplates() {
    const list = store.get('templates', []);
    $('tplList').innerHTML = list.length ? list.map((t, i) =>
      `<li><span>${esc(t.title)} — ${T('الصف')} ${toAr(t.grade)}</span><button data-load="${i}">${T('فتح')}</button><button data-remove="${i}">${T('حذف')}</button></li>`).join('') : `<li class="hint">${T('لا توجد قوالب محفوظة بعد.')}</li>`;
  }
  const validTpl = t => t && typeof t.title === 'string' && typeof t.content === 'string' && t.grade >= 1 && t.grade <= 12;
  function loadTemplate(t) {
    $('grade').value = t.grade; fillLessons();
    $('lesson').value = ''; $('title').value = t.title; $('content').value = t.content;
    if (KDeck.THEMES[t.theme]) state.theme = t.theme;
    if (KDeck.DESIGNS[t.design]) $('design').value = t.design;
    $('note').textContent = T('فُتح قالب محفوظ.');
    drawThemes(); fillFormulas();
  }

  /* ---------- المعادلات ---------- */
  const KEYS = [
    ['كسر', 'كسر(□، □)'], ['جذر', 'جذر(□)'], ['جذر ن', 'جذر(□، ٣)'], ['أس', '^(□)'], ['دليل', '_(□)'], ['مجموع', 'مجموع(ر=١، ن، □)'],
    ['تكامل', 'تكامل(□ دس)'], ['تكامل محدود', 'تكامل(٠، ١، □ دس)'], ['نها', 'نها(س، ٠، □)'], ['مشتقة', "ق'(س)"], ['دص/دس', 'كسر(دص، دس)'],
    ['مطلق', 'مطلق(□)'], ['متجه', 'متجه(□)'], ['قطعة', 'قطعة(أب)'], ['( )', '(□)'], ['{ }', '{□}'], ['[ ]', '[□]'],
    ...'س ص ع ن جـ هـ + - × ÷ = ≠ ≈ ± < > ≤ ≥ π ∞ ° ٪ ∈ ∉ ⊂ ∪ ∩ φ ∆ ∠ ⊥ → ⇒'.split(' ').map(s => [s, s]),
    ['∥', '∥'], ['جا', 'جا '], ['جتا', 'جتا '], ['ظا', 'ظا '], ['لو', 'لو_(□) '], ...'٠١٢٣٤٥٦٧٨٩'.split('').map(s => [s, s])
  ];
  const KEYS_EN = [
    ['frac', 'frac(□, □)'], ['√', 'sqrt(□)'], ['ⁿ√', 'sqrt(□, 3)'], ['power', '^(□)'], ['index', '_(□)'], ['∑', 'sum(k=1, n, □)'],
    ['∫', 'int(□ dx)'], ['∫ a→b', 'int(0, 1, □ dx)'], ['lim', 'lim(x, 0, □)'], ["f'", "f'(x)"], ['dy/dx', 'frac(dy, dx)'],
    ['|x|', 'abs(□)'], ['vector', 'vec(□)'], ['segment', 'seg(AB)'], ['( )', '(□)'], ['{ }', '{□}'], ['[ ]', '[□]'],
    ...'x y z n a b c θ + - × ÷ = ≠ ≈ ± < > ≤ ≥ π ∞ ° % ∈ ∉ ⊂ ∪ ∩ φ ∆ ∠ ⊥ → ⇒ ∥'.split(' ').map(s => [s, s]),
    ['sin', 'sin '], ['cos', 'cos '], ['tan', 'tan '], ['log', 'log_(□) '], ...'0123456789'.split('').map(s => [s, s])
  ];
  const keys = EN ? KEYS_EN : KEYS;
  function insertKey(tpl) {
    const el = $('eq'), a = el.selectionStart, z = el.selectionEnd;
    const sel = el.value.slice(a, z);
    let s = tpl, caret;
    const at = s.indexOf('□');
    if (at >= 0) {
      s = s.slice(0, at) + sel + s.slice(at + 1).replace(/□/g, ' ');
      caret = a + at + sel.length;
    } else caret = a + s.length;
    el.value = el.value.slice(0, a) + s + el.value.slice(z);
    el.focus(); el.setSelectionRange(caret, caret);
    previewEq();
  }
  function renderEq() {
    return KMath.render($('eq').value, { color: $('eqColor').value, size: 40 });
  }
  function previewEq() {
    const box = $('eqPreview');
    try {
      const r = renderEq();
      const img = new Image();
      img.src = r.dataUrl; img.alt = T('معاينة المعادلة'); img.width = r.w;
      box.replaceChildren(img);
    } catch (e) { box.textContent = e.message; }
  }
  function fillFormulas() {
    const g = Number($('grade').value);
    const list = KLessons.formulas.map((f, i) => [f, i]).filter(([f]) => f.grade <= g).reverse();
    $('formulas').innerHTML = list.length ? list.map(([f, i]) => `<li><span>${esc(f.name)}</span><button data-formula="${i}">${T('استعمال')}</button></li>`).join('') : `<li class="hint">${T('لا توجد قوانين لهذا الصف.')}</li>`;
  }

  /* ---------- الرسوم ---------- */
  const shapeParams = () => Object.fromEntries([...$('shapeFields').querySelectorAll('input')].map(i => [i.dataset.k, i.value]));
  const shapePrims = () => KDiagrams.build($('shape').value, shapeParams(), '#' + (KDeck.THEMES[state.theme].dark ? '1f6f54' : KDeck.THEMES[state.theme].main));
  function drawShapeFields() {
    $('shapeFields').innerHTML = KDiagrams.TYPES[$('shape').value].fields.map(([k, label, def]) =>
      `<label>${T(label)}<input data-k="${k}" value="${esc(EN ? KMath.toEn(def).replace(/،/g, ',').replace(/؛/g, ';') : def)}"></label>`).join('');
    previewShape();
  }
  function previewShape() {
    try { $('shapePreview').innerHTML = KDiagrams.svg(shapePrims()); }
    catch (e) { $('shapePreview').textContent = e.message; }
  }
  function svgPng(svg, w, h) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error(T('تعذر تحويل الرسم إلى صورة')));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${w}" height="${h}" `));
    });
  }
  const single = async item => {
    await KMath.ready();
    return KDeck.finalize(KDeck.buildSingle(info(), item));
  };
  const shapeItem = () => ({ title: T(KDiagrams.TYPES[$('shape').value].title), diagram: shapePrims() });

  /* ---------- الوسائط ---------- */
  function readMedia(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error(T('اختر ملفًا أولًا.')));
      if (file.size > 30 * 1024 * 1024) return reject(new Error(T('الملف أكبر من ٣٠ ميغابايت.')));
      const ext = file.name.split('.').pop().toLowerCase();
      const kind = /^(png|jpe?g|gif)$/.test(ext) ? 'image' : ext === 'mp4' ? 'video' : /^(mp3|m4a|wav)$/.test(ext) ? 'audio' : null;
      if (!kind) return reject(new Error(T('نوع غير مدعوم. المدعوم: PNG، JPG، GIF، MP4، MP3، M4A، WAV.')));
      const mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', mp4: 'video/mp4', mp3: 'audio/mp3', m4a: 'audio/m4a', wav: 'audio/wav' }[ext];
      const fr = new FileReader();
      fr.onerror = () => reject(new Error(T('تعذرت قراءة الملف.')));
      fr.onload = () => {
        const data = `data:${mime};base64,` + fr.result.split(',')[1];
        if (kind !== 'image') return resolve({ kind, data, name: file.name });
        const img = new Image();
        img.onload = () => resolve({ kind, data, name: file.name, width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = () => reject(new Error(T('الصورة تالفة.')));
        img.src = data;
      };
      fr.readAsDataURL(file);
    });
  }
  const needMedia = () => { if (!state.media) throw new Error(T('اختر ملفًا أولًا.')); return state.media; };
  const mediaItem = () => ({ title: T({ image: 'صورة', video: 'شاهد ثم ناقش', audio: 'استمع' }[needMedia().kind]), media: state.media });

  /* ---------- البدء ---------- */
  function init() {
    KI18n.page(document);
    if (EN) $('eq').value = 'x = frac(-b ± sqrt(b^2 - 4ac), 2a)';
    /* نسخة الويب: تُخفى أزرار PowerPoint ويظهر زر التثبيت */
    let installEvent = null;
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; $('install').hidden = false; });
    $('install').addEventListener('click', async () => { if (!installEvent) return; installEvent.prompt(); await installEvent.userChoice; $('install').hidden = true; });
    $('grade').innerHTML = KDeck.GRADES.map((g, i) => `<option value="${i + 1}">${g}</option>`).join('');
    $('grade').value = store.get('grade', 8);
    $('design').innerHTML = Object.entries(KDeck.DESIGNS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    $('design').value = store.get('design', 'band');
    $('teacher').value = store.get('teacher', '');
    $('school').value = store.get('school', '');
    ['teacher', 'school'].forEach(k => $(k).addEventListener('change', () => store.set(k, $(k).value)));
    $('grade').addEventListener('change', () => { store.set('grade', Number($('grade').value)); fillLessons(); });
    $('lesson').addEventListener('change', pickLesson);
    $('title').addEventListener('change', titleTyped);
    $('design').addEventListener('change', () => store.set('design', $('design').value));
    fillLessons(); drawThemes(); drawTemplates();

    document.querySelector('nav').addEventListener('click', e => { if (e.target.dataset.tab) showTab(e.target.dataset.tab); });
    $('themes').addEventListener('click', e => {
      const b = e.target.closest('[data-theme]');
      if (!b) return;
      state.theme = b.dataset.theme; store.set('theme', state.theme); drawThemes(); previewShape();
    });
    $('reloadLesson').addEventListener('click', () => { pickLesson(); status(T('استُعيد محتوى المكتبة.'), 'ok'); });

    action('build', async () => {
      if (!KOffice.inPowerPoint) throw new Error(T('هذا الزر يعمل داخل PowerPoint. استعمل «تنزيل pptx».'));
      const d = await makeDeck();
      await KOffice.insertSlides(d.b64);
      return T('أُضيفت الشرائح بعد آخر شريحة:') + ' ' + toAr(d.count) + d.warn;
    });
    action('download', async () => {
      const d = await makeDeck();
      save(b64Blob(d.b64, PPTX), d.title + '.pptx');
      return T('جُهّز ملف العرض. عدد الشرائح:') + ' ' + toAr(d.count) + d.warn;
    });
    action('potx', async () => {
      const d = await makeDeck(true);
      save(b64Blob(d.b64, POTX), d.title + '.potx');
      return T('جُهّز القالب.') + d.warn;
    });
    action('pdf', async () => {
      const blob = await KOffice.exportPdf();
      save(blob, ($('title').value || T('العرض')) + '.pdf');
      return T('جُهّز PDF للعرض المفتوح كاملًا. إن لم يظهر التنزيل: ملف ← تصدير ← PDF.');
    });

    action('copyPrompt', async () => {
      const i = info();
      if (!i.title) throw new Error(T('اكتب عنوان الدرس أولًا.'));
      const box = $('promptBox');
      box.value = lessonPrompt(i); box.hidden = false;
      try { await navigator.clipboard.writeText(box.value); return T('نُسخ الطلب. الصقه في المساعد الذكي.'); }
      catch (e) {
        box.select();
        return document.execCommand('copy') ? 'نُسخ الطلب.' : T('حدّد النص الظاهر في المربع وانسخه يدويًا.');
      }
    });
    action('useReply', async () => {
      const text = cleanReply($('reply').value);
      const d = KDeck.parseLesson(text);
      const missing = [['الأهداف', d.objectives], ['المفاهيم', d.concepts], ['الأمثلة', d.examples]].filter(x => !x[1].length).map(x => x[0]);
      if (missing.length) throw new Error(T('الرد ناقص أو بصيغة أخرى. الأقسام المفقودة:') + ' ' + missing.map(x => EN ? { 'الأهداف': 'Objectives', 'المفاهيم': 'Concepts', 'الأمثلة': 'Examples' }[x] : x).join(EN ? ', ' : '، '));
      /* فحص المعادلات قبل الاعتماد */
      for (const line of text.split('\n').filter(l => /^(معادلة|Eq):/i.test(l))) {
        const eq = line.replace(/^[^:]+:/, '').trim();
        try { KMath.parse(eq); }
        catch (e) { throw new Error(T('معادلة لم تُفهم:') + ' ' + eq + ' (' + e.message + ')'); }
      }
      $('content').value = text; $('lesson').value = '';
      $('note').textContent = T('محتوى من مساعد ذكي: راجعه قبل التدريس.');
      return T('اعتُمد المحتوى. اضغط «ابنِ العرض».');
    });

    action('saveTpl', async () => {
      const i = info();
      if (!i.title) throw new Error(T('اكتب عنوان الدرس أولًا.'));
      const list = store.get('templates', []).filter(t => !(t.title === i.title && t.grade === i.grade));
      list.unshift({ title: i.title, grade: i.grade, theme: i.theme, design: i.design, content: $('content').value });
      if (!store.set('templates', list)) throw new Error(T('تعذر الحفظ على هذا الجهاز.'));
      drawTemplates();
      return T('حُفظ القالب على هذا الجهاز.');
    });
    action('exportTpl', async () => {
      const list = store.get('templates', []);
      if (!list.length) throw new Error(T('لا توجد قوالب لتصديرها.'));
      save(new Blob([JSON.stringify(list, null, 1)], { type: 'application/json' }), 'khattat-templates.json');
      return T('صُدّرت القوالب.');
    });
    $('importTpl').addEventListener('change', async e => {
      try {
        const incoming = JSON.parse(await e.target.files[0].text()).filter(validTpl);
        if (!incoming.length) throw new Error();
        const old = store.get('templates', []).filter(o => !incoming.some(n => n.title === o.title && n.grade === o.grade));
        store.set('templates', incoming.concat(old)); drawTemplates();
        status(T('استُوردت القوالب:') + ' ' + toAr(incoming.length), 'ok');
      } catch (err) { status(T('ملف القوالب غير صالح.'), 'err'); }
      e.target.value = '';
    });
    $('tplList').addEventListener('click', e => {
      const d = e.target.dataset, list = store.get('templates', []);
      if (d.load !== undefined) { loadTemplate(list[d.load]); status(T('فُتح القالب.'), 'ok'); }
      if (d.remove !== undefined) {
        /* نقرتان للحذف: نوافذ confirm لا تعمل داخل Office */
        if (e.target.dataset.sure) { list.splice(Number(d.remove), 1); store.set('templates', list); drawTemplates(); status(T('حُذف القالب.'), 'ok'); }
        else { e.target.dataset.sure = '1'; e.target.textContent = T('تأكيد الحذف'); }
      }
    });

    $('keys').innerHTML = keys.map((k, i) => `<button type="button" data-key="${i}">${esc(k[0])}</button>`).join('');
    $('keys').addEventListener('click', e => { if (e.target.dataset.key !== undefined) insertKey(keys[e.target.dataset.key][1]); });
    $('eq').addEventListener('input', previewEq);
    $('eqColor').addEventListener('input', previewEq);
    $('formulas').addEventListener('click', e => {
      if (e.target.dataset.formula === undefined) return;
      $('eq').value = KLessons.formulas[e.target.dataset.formula].eq; previewEq(); $('eq').scrollIntoView({ block: 'center' });
    });
    action('eqInsert', async () => {
      const r = renderEq(), k = Number($('eqSize').value) * 0.7;
      const fit = Math.min(1, 800 / (r.w * k), 400 / (r.h * k));
      await KOffice.insertImage(r.dataUrl, r.w * k * fit, r.h * k * fit);
      return T('أُدرجت المعادلة.');
    });
    action('eqSlide', async () => { await KOffice.insertSlides(await single({ title: T('معادلة'), eq: $('eq').value })); return T('أُضيفت شريحة المعادلة.'); });
    action('eqPng', async () => {
      const r = renderEq();
      save(b64Blob(r.dataUrl.split(',')[1], 'image/png'), T('معادلة') + '.png');
      return T('جُهّزت الصورة.');
    });

    $('shape').innerHTML = Object.entries(KDiagrams.TYPES).map(([k, v]) => `<option value="${k}">${T(v.title)}</option>`).join('');
    $('shape').addEventListener('change', drawShapeFields);
    $('shapeFields').addEventListener('input', previewShape);
    action('shapeSlide', async () => { await KOffice.insertSlides(await single(shapeItem())); return T('أُضيفت شريحة الرسم. عناصره أشكال يمكنك تعديلها.'); });
    action('shapePng', async () => {
      const png = await svgPng(KDiagrams.svg(shapePrims()), 1800, 1260);
      await KOffice.insertImage(png, 500, 350);
      return T('أُدرج الرسم.');
    });
    action('shapeDown', async () => { save(b64Blob(await single(shapeItem()), PPTX), shapeItem().title + '.pptx'); return T('جُهّز الملف.'); });

    $('media').addEventListener('change', async e => {
      state.media = null; $('mediaPreview').textContent = '';
      try {
        state.media = await readMedia(e.target.files[0]);
        const el = document.createElement(state.media.kind === 'image' ? 'img' : state.media.kind);
        el.src = state.media.data; el.controls = true; el.alt = state.media.name;
        $('mediaPreview').replaceChildren(el);
        status(T('الملف جاهز.'), 'ok');
      } catch (err) { status(err.message, 'err'); }
    });
    action('mediaCurrent', async () => {
      const m = needMedia();
      if (m.kind !== 'image') throw new Error(T('الفيديو والصوت يُدرجان في شريحة جديدة.'));
      const k = Math.min(600 / m.width, 380 / m.height);
      await KOffice.insertImage(m.data, m.width * k, m.height * k);
      return T('أُدرجت الصورة.');
    });
    action('mediaSlide', async () => { await KOffice.insertSlides(await single(mediaItem())); return T('أُضيفت الشريحة.'); });
    action('mediaDown', async () => { const item = mediaItem(); save(b64Blob(await single(item), PPTX), item.title + '.pptx'); return T('جُهّز الملف.'); });

    KTools.mount($('tools'));
    showTab((new URLSearchParams(location.search)).get('tab') || 'lesson');
    drawShapeFields();
    KMath.ready().then(() => { previewEq(); previewShape(); });
    KOffice.ready.then(yes => {
      document.body.classList.toggle('web', !yes);
      if (yes) $('install').hidden = true;
      else if (!$('status').textContent) status(T('وضع المتصفح: نزّل الملف وافتحه في PowerPoint.'));
    });
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  init();
})();
