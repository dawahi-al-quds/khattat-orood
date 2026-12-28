/* تحليل محتوى الدرس وبناء ملف PowerPoint (أشكال أصلية، اتجاه من اليمين، ظهور تدريجي بالنقر). */
(function (root) {
  'use strict';
  const { EN, T } = root.KI18n;
  const APP = T('خطّاط العروض — إعداد وتطوير: أ. عبد عمار');
  const SECTIONS_EN = { objectives: 'الأهداف', 'warm-up': 'التمهيد', concepts: 'المفاهيم', figure: 'رسم', examples: 'الأمثلة', choice: 'اختيار', blank: 'فراغ', truefalse: 'صواب', group: 'جماعي', individual: 'فردي', assessment: 'تقويم', homework: 'واجب', closing: 'ختام' };
  const SECTIONS = ['الأهداف', 'التمهيد', 'المفاهيم', 'رسم', 'الأمثلة', 'اختيار', 'فراغ', 'صواب', 'جماعي', 'فردي', 'تقويم', 'واجب', 'ختام'];
  const GRADES = EN ? Array.from({ length: 12 }, (_, i) => String(i + 1)) : ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'];
  const toAr = s => root.KMath.toAr(s);

  const THEMES = {
    olive: { name: 'زيتوني', bg: 'FBFAF3', main: '4A5D23', accent: 'C08A1E', soft: 'EDEFDD', ink: '23291A' },
    sea: { name: 'أزرق البحر', bg: 'F5FAFD', main: '0F4C75', accent: 'E07A1F', soft: 'DCEDF7', ink: '14222E' },
    tatreez: { name: 'تطريز', bg: 'FFF9F6', main: '8E1B2E', accent: '1F6F54', soft: 'F7E3E3', ink: '2A1A1C' },
    sunset: { name: 'برتقال يافا', bg: 'FFF8EE', main: 'B4530A', accent: '2E5E4E', soft: 'FDEBD3', ink: '2E2014' },
    violet: { name: 'بنفسجي', bg: 'FAF8FE', main: '4C2A85', accent: 'C2410C', soft: 'ECE5F8', ink: '221A33' },
    board: { name: 'السبورة (داكن)', bg: '17352B', main: 'F2C14E', accent: '7FD1AE', soft: '24483B', ink: 'F5F5EC', dark: true }
  };
  const DESIGNS = { band: T('ترويسة علوية'), side: T('شريط جانبي'), frame: T('إطار') };
  Object.values(THEMES).forEach(t => { t.name = T(t.name); });

  /* ---------- تحليل النص ---------- */
  function parseLesson(src) {
    const sec = {};
    SECTIONS.forEach(s => { sec[s] = []; });
    const unknown = [];
    let cur = null;
    String(src).split(/\r?\n/).forEach(raw => {
      /* الكلمات الإنجليزية تُحوَّل إلى المفاتيح الداخلية */
      const l = raw.trim().replace(/^Eq:\s*/i, 'معادلة: ').replace(/^Q:\s*/i, 'س: ').replace(/^Step:\s*/i, 'حل: ').replace(/^Time:\s*/i, 'المدة: ')
        .replace(/^\[(.+)\]$/, (all, n) => '[' + (SECTIONS_EN[n.trim().toLowerCase()] || n) + ']');
      if (!l) return;
      const m = /^\[(.+)\]$/.exec(l);
      if (m) { cur = SECTIONS.includes(m[1].trim()) ? m[1].trim() : null; if (!cur) unknown.push(m[1]); return; }
      if (cur) sec[cur].push(l);
      else unknown.push(l);
    });
    const strip = l => l.replace(/^[-•]\s*/, '');
    const qa = l => { const i = l.indexOf('::'); return i < 0 ? { q: l, a: '' } : { q: l.slice(0, i).trim(), a: l.slice(i + 2).trim() }; };
    const block = l => l.startsWith('معادلة:') ? { eq: l.slice(7).trim() } : { text: toAr(strip(l)) };

    const examples = [];
    sec['الأمثلة'].forEach(l => {
      if (l.startsWith('س:') || !examples.length) examples.push({ q: [block(l.replace(/^س:\s*/, ''))], steps: [] });
      else {
        const ex = examples[examples.length - 1];
        if (l.startsWith('حل:')) ex.steps.push(block(l.slice(3).trim()));
        else if (l.startsWith('معادلة:') && !ex.steps.length && /[:：]$/.test(ex.q[ex.q.length - 1].text || '')) ex.q.push(block(l));
        else ex.steps.push(block(l));
      }
    });

    const mcq = [];
    sec['اختيار'].forEach(l => {
      if (/^[-*]\s/.test(l)) {
        const q = mcq[mcq.length - 1];
        if (!q) return unknown.push(l);
        if (l[0] === '*') q.correct = q.options.length;
        q.options.push(toAr(l.slice(1).trim()));
      } else mcq.push({ q: toAr(l), options: [], correct: -1 });
    });

    const group = name => {
      let minutes = 0;
      const items = [];
      sec[name].forEach(l => {
        const m = /^المدة:\s*([0-9٠-٩]+)/.exec(l);
        if (m) minutes = Number(root.KMath.toEn(m[1])); else items.push(block(l));
      });
      return { minutes, items };
    };

    const diagrams = sec['رسم'].map(l => {
      const [type, rest = ''] = l.split('|');
      const params = {};
      rest.split(';').forEach(kv => { const i = kv.indexOf('='); if (i > 0) params[kv.slice(0, i).trim()] = kv.slice(i + 1).trim(); });
      return { type: type.trim(), params };
    });

    const assess = [];
    let pending = [];
    sec['تقويم'].forEach(l => {
      if (l.startsWith('معادلة:')) pending.push(block(l));
      else { const x = qa(l); assess.push({ q: toAr(x.q), a: toAr(x.a), before: pending }); pending = []; }
    });

    return {
      objectives: sec['الأهداف'].map(l => toAr(strip(l))),
      warmup: sec['التمهيد'].map(block),
      concepts: sec['المفاهيم'].map(block),
      diagrams, examples, mcq,
      fill: sec['فراغ'].map(qa).map(x => ({ q: toAr(x.q), a: toAr(x.a) })),
      tf: sec['صواب'].map(qa).map(x => ({ q: toAr(x.q), a: x.a })),
      groupWork: group('جماعي'), soloWork: group('فردي'), assess,
      homework: sec['واجب'].map(block), closing: sec['ختام'].map(l => toAr(strip(l))),
      unknown
    };
  }

  /* ---------- نموذج الشرائح ---------- */
  const PAGE = { w: 13.333, h: 7.5 };
  const EQ_IN = 0.7 / 72; /* بوصة لكل بكسل من صورة المعادلة (≈٢٨ نقطة) */

  function area(design) {
    return design === 'side' ? { x: 0.6, y: 1.55, w: 11.3, h: 5.35 } : { x: 0.8, y: 1.55, w: 11.73, h: 5.35 };
  }
  const textHeight = (s, w, size) => Math.max(1, Math.ceil(s.length / Math.floor(w * 72 / (size * 0.48)))) * size * 1.55 / 72 + 0.12;

  class Builder {
    constructor(opts) {
      this.theme = THEMES[opts.theme] || THEMES.olive;
      this.design = DESIGNS[opts.design] ? opts.design : 'band';
      this.pptx = new root.PptxGenJS();
      this.pptx.layout = 'LAYOUT_WIDE';
      this.pptx.rtlMode = !EN;
      this.pptx.title = opts.title || APP;
      this.pptx.author = APP;
      this.count = 0;
      this.outline = [];
      this.eqCache = new Map();
    }
    base() {
      const s = this.pptx.addSlide(), t = this.theme;
      this.count++;
      s.background = { color: t.bg };
      /* الإنجليزية: يُقلب التخطيط أفقيًا (لا الرسوم) */
      if (EN) {
        const flip = o => (this.raw || o.x === undefined ? o : Object.assign({}, o, { x: PAGE.w - o.x - o.w }));
        const text = s.addText.bind(s), shape = s.addShape.bind(s), image = s.addImage.bind(s), media = s.addMedia.bind(s);
        s.addText = (c, o) => text(c, flip(o));
        s.addShape = (n, o) => shape(n, flip(o));
        s.addImage = o => image(flip(o));
        s.addMedia = o => media(flip(o));
      }
      return s;
    }
    text(s, str, o) {
      /* «س^٢» في النص العادي يُكتب أسًّا مرفوعًا */
      let content = str;
      if (String(str).includes('^')) {
        content = String(str).split(/\^(\([^)]*\)|[٠-٩]+|_+|[^\s])/).map((part, i) => ({ text: i % 2 ? part.replace(/^\((.*)\)$/, '$1').replace(/^_+$/, '□') : part, options: i % 2 ? { superscript: true } : {} })).filter(r => r.text);
      }
      const opts = Object.assign({ fontFace: 'Arial', color: this.theme.ink, align: 'right', valign: 'middle', rtlMode: !EN, lang: EN ? 'en-US' : 'ar-SA', margin: 4, fit: 'shrink' }, o);
      if (EN) opts.align = { right: 'left', left: 'right' }[opts.align] || opts.align;
      s.addText(content, opts);
    }
    rect(s, x, y, w, h, color, extra) {
      s.addShape(extra && extra.round ? 'roundRect' : 'rect', Object.assign({ x, y, w, h, fill: { color }, line: { color, width: 0 }, rectRadius: 0.12 }, extra && extra.name ? { objectName: extra.name } : {}));
    }
    /* شريحة محتوى بعنوان */
    slide(title) {
      const s = this.base(), t = this.theme, onMain = t.dark ? '17352B' : 'FFFFFF';
      this.outline.push(title);
      if (this.design === 'band') {
        this.rect(s, 0, 0, PAGE.w, 1.2, t.main);
        this.rect(s, 0, 1.2, PAGE.w, 0.07, t.accent);
        this.text(s, title, { x: 0.6, y: 0.15, w: 12.1, h: 0.9, fontSize: 32, bold: true, color: onMain });
      } else if (this.design === 'side') {
        this.rect(s, 12.45, 0, 0.89, PAGE.h, t.main);
        this.rect(s, 12.35, 0, 0.1, PAGE.h, t.accent);
        this.text(s, title, { x: 0.6, y: 0.3, w: 11.4, h: 0.9, fontSize: 32, bold: true, color: t.main });
        this.rect(s, 8.5, 1.25, 3.4, 0.07, t.accent);
      } else {
        s.addShape('rect', { x: 0.2, y: 0.2, w: 12.93, h: 7.1, line: { color: t.main, width: 3 } });
        s.addShape('rect', { x: 0.32, y: 0.32, w: 12.69, h: 6.86, line: { color: t.accent, width: 1 } });
        this.rect(s, 3.9, 0.45, 5.5, 0.9, t.soft, { round: true });
        this.text(s, title, { x: 4, y: 0.47, w: 5.3, h: 0.86, fontSize: 28, bold: true, color: t.main, align: 'center' });
      }
      this.text(s, toAr(this.count), { x: 0.4, y: 6.9, w: 0.8, h: 0.35, fontSize: 12, align: 'left' });
      return s;
    }
    equation(src) {
      let r = this.eqCache.get(src);
      if (!r) {
        r = root.KMath.render(src, { color: '#' + this.theme.ink, size: 40 });
        this.eqCache.set(src, r);
      }
      return r;
    }
    measure(b, w, size) {
      if (b.eq !== undefined) {
        const r = this.equation(b.eq), k = Math.min(1, w / (r.w * EQ_IN));
        return { h: r.h * EQ_IN * k + 0.1, img: r, iw: r.w * EQ_IN * k, ih: r.h * EQ_IN * k };
      }
      return { h: textHeight(b.text, w, size) };
    }
    put(s, b, m, x, y, w, o) {
      const name = o.name ? { objectName: o.name } : {};
      if (m.img) {
        if (this.theme.dark && o.card) this.rect(s, x, y, w, m.h - 0.04, this.theme.soft, { round: true, name: o.name });
        s.addImage(Object.assign({ data: m.img.dataUrl, x: x + w - m.iw - 0.15, y: y + 0.03, w: m.iw, h: m.ih, altText: T('معادلة:') + ' ' + b.eq }, name));
      } else {
        this.text(s, b.text, Object.assign({ x, y, w, h: m.h - 0.04, fontSize: o.size, color: o.color || this.theme.ink, bold: !!o.bold }, o.fill ? { fill: { color: o.fill } } : {}, name));
      }
    }
    /* توزيع كتل متتالية على شريحة أو أكثر؛ click: كل كتلة تظهر بنقرة */
    flow(title, blocks, o) {
      o = Object.assign({ size: 24, numbered: false, click: false }, o);
      const a = area(this.design);
      let s = null, y = 0, page = 0, n = 0;
      const open = () => { page++; s = this.slide(title + (page > 1 ? ' ' + T('(تابع)') : '')); y = a.y; };
      blocks.forEach(b => {
        const m = this.measure(b, a.w - 0.4, o.size);
        if (!s || y + m.h > a.y + a.h) open();
        const name = o.click || b.click ? 'anim:' + (++n) : undefined;
        let shown = b;
        if (o.numbered && b.text !== undefined) shown = { text: toAr(++this.num) + '.  ' + b.text };
        this.put(s, shown, m, a.x + 0.2, y, a.w - 0.4, { size: o.size, name, fill: o.fill && !m.img ? this.theme.soft : null });
        y += m.h + 0.14;
      });
      return s;
    }
    /* شريط زمني يتناقص بالنقر أثناء العرض */
    timerBar(s, minutes) {
      const t = this.theme;
      this.rect(s, 2.2, 6.82, 8.9, 0.22, t.soft, { round: true });
      this.rect(s, 2.2, 6.82, 8.9, 0.22, t.accent, { name: 'timer:' + Math.round(minutes * 60) });
      this.text(s, T('المدة') + ' ' + toAr(minutes) + ' ' + T('دقائق — انقر لبدء العدّ'), { x: 2.2, y: 6.4, w: 8.9, h: 0.38, fontSize: 14, align: 'center' });
    }
    diagram(s, prims, box) {
      const D = root.KDiagrams;
      if (EN) box = Object.assign({}, box, { x: PAGE.w - box.x - box.w });
      this.raw = true;
      const k = Math.min(box.w / D.W, box.h / D.H);
      const ox = box.x + (box.w - D.W * k) / 2, oy = box.y + (box.h - D.H * k) / 2;
      const X = v => ox + v * k, Y = v => oy + v * k;
      const dark = this.theme.dark;
      const col = c => { const h = c.slice(1, 7).toUpperCase(); return dark && h === '1B2430' ? this.theme.ink : dark && h === 'D5DBE3' ? '3C6353' : h; };
      const fill = c => c ? { color: col(c), transparency: c.length === 9 ? Math.round(100 - parseInt(c.slice(7), 16) / 2.55) : 0 } : { type: 'none' };
      prims.forEach(p => {
        if (p.t === 'line') {
          s.addShape('line', {
            x: X(Math.min(p.x1, p.x2)), y: Y(Math.min(p.y1, p.y2)),
            w: Math.abs(p.x2 - p.x1) * k, h: Math.abs(p.y2 - p.y1) * k,
            flipH: p.x2 < p.x1, flipV: p.y2 < p.y1,
            line: { color: col(p.color), width: Math.max(0.5, p.w * k * 72), endArrowType: p.arrow ? 'triangle' : 'none', beginArrowType: p.arrowStart ? 'triangle' : 'none' }
          });
        } else if (p.t === 'ellipse') {
          s.addShape('ellipse', { x: X(p.cx - p.rx), y: Y(p.cy - p.ry), w: 2 * p.rx * k, h: 2 * p.ry * k, fill: fill(p.fill), line: { color: col(p.stroke), width: Math.max(0.5, p.w * k * 72) } });
        } else if (p.t === 'poly') {
          const xs = p.pts.map(q => q[0]), ys = p.pts.map(q => q[1]);
          const x0 = Math.min(...xs), y0 = Math.min(...ys);
          const w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
          const points = p.pts.map((q, i) => Object.assign({ x: (q[0] - x0) * k, y: (q[1] - y0) * k }, i === 0 ? { moveTo: true } : {}));
          if (p.closed) points.push({ close: true });
          s.addShape('custGeom', { x: X(x0), y: Y(y0), w: Math.max(w * k, 0.01), h: Math.max(h * k, 0.01), points, fill: fill(p.fill), line: { color: col(p.stroke), width: Math.max(0.75, p.w * k * 72) } });
        } else {
          const w = Math.max(p.s.length * p.size * 0.65, 40), h = p.size * 1.6;
          this.text(s, p.s, { x: X(p.x - w / 2), y: Y(p.y - h / 2), w: w * k, h: h * k, fontSize: Math.max(8, p.size * k * 72), align: 'center', color: col(p.color), margin: 0, fit: 'none' });
        }
      });
      this.raw = false;
    }
  }

  /* ---------- بناء الدرس ---------- */
  function buildLesson(info, data) {
    const b = new Builder({ theme: info.theme, design: info.design, title: info.title });
    const t = b.theme, onMain = t.dark ? '17352B' : 'FFFFFF';
    const diagColor = '#' + (t.dark ? '7FD1AE' : t.main);
    b.num = 0;

    /* ١. العنوان */
    let s = b.base();
    b.outline.push(T('العنوان'));
    b.rect(s, 0, 0, PAGE.w, PAGE.h, t.main);
    s.addShape('ellipse', { x: -1.6, y: -1.8, w: 5, h: 5, fill: { color: t.accent, transparency: 35 } });
    s.addShape('ellipse', { x: 10.6, y: 4.9, w: 4.4, h: 4.4, fill: { color: t.accent, transparency: 55 } });
    b.rect(s, 1.4, 1.35, 10.53, 4.6, t.bg, { round: true });
    b.text(s, T('الرياضيات — الصف') + ' ' + GRADES[info.grade - 1], { x: 2, y: 1.65, w: 9.33, h: 0.7, fontSize: 24, color: t.accent, align: 'center', bold: true });
    b.text(s, toAr(info.title), { x: 1.8, y: 2.45, w: 9.73, h: 1.9, fontSize: 48, bold: true, color: t.main, align: 'center' });
    const meta = [info.teacher && T('المعلم/ة:') + ' ' + info.teacher, info.school && T('المدرسة:') + ' ' + info.school, info.date && T('التاريخ:') + ' ' + toAr(info.date)].filter(Boolean).join('     ');
    if (meta) b.text(s, meta, { x: 2, y: 4.55, w: 9.33, h: 0.6, fontSize: 18, align: 'center' });
    b.text(s, APP, { x: 2, y: 6.55, w: 9.33, h: 0.45, fontSize: 13, color: onMain, align: 'center' });

    /* ٢. الأهداف */
    if (data.objectives.length) { b.num = 0; b.flow(T('أهداف الدرس'), data.objectives.map(x => ({ text: x })), { numbered: true, size: 26, fill: true }); }
    /* ٣. التمهيد */
    if (data.warmup.length) b.flow(T('تمهيد: موقف حياتي'), data.warmup, { size: 30 });
    /* ٤. المفاهيم */
    if (data.concepts.length) b.flow(T('شرح المفاهيم خطوة خطوة'), data.concepts, { click: true, size: 26 });
    data.diagrams.forEach(d => {
      const sl = b.slide(T(root.KDiagrams.TYPES[d.type] ? root.KDiagrams.TYPES[d.type].title : 'رسم'));
      b.diagram(sl, root.KDiagrams.build(d.type, d.params, diagColor), area(b.design));
    });
    /* ٥. الأمثلة */
    data.examples.forEach((ex, i) => {
      const blocks = ex.q.concat(ex.steps.map(st => Object.assign({ click: true }, st)));
      b.flow(T('مثال') + ' ' + toAr(i + 1), blocks, { size: 24 });
    });
    /* ٦. الأسئلة التفاعلية */
    const a = area(b.design);
    const letters = EN ? ['A', 'B', 'C', 'D', 'E', 'F'] : ['أ', 'ب', 'جـ', 'د', 'هـ', 'و'];
    data.mcq.forEach((q, i) => {
      const sl = b.slide(T('اختر الإجابة الصحيحة') + ' (' + toAr(i + 1) + ')');
      b.text(sl, q.q, { x: a.x, y: a.y, w: a.w, h: 1.2, fontSize: 28, bold: true });
      const n = q.options.length, step = Math.min(1.05, 4 / Math.max(n, 1));
      q.options.forEach((o, j) => {
        const y = a.y + 1.35 + j * step;
        b.text(sl, letters[j] + ')   ' + o, { x: a.x + 1, y, w: a.w - 2, h: step - 0.15, fontSize: 24, fill: { color: t.soft }, shape: 'roundRect', rectRadius: 0.1 });
      });
      if (q.correct >= 0) {
        const y = a.y + 1.35 + q.correct * step;
        b.text(sl, letters[q.correct] + ')   ' + q.options[q.correct] + '   ✓', { x: a.x + 1, y, w: a.w - 2, h: step - 0.15, fontSize: 24, bold: true, color: 'FFFFFF', fill: { color: '1E7A46' }, shape: 'roundRect', rectRadius: 0.1, objectName: 'anim:1' });
      }
    });
    const paged = (title, list, per, draw) => {
      for (let i = 0; i < list.length; i += per) {
        const sl = b.slide(title + (i ? ' ' + T('(تابع)') : ''));
        list.slice(i, i + per).forEach((item, j) => draw(sl, item, j, i + j));
      }
    };
    paged(T('أكمل الفراغ'), data.fill, 4, (sl, q, j, k) => {
      const y = a.y + j * 1.3;
      b.text(sl, toAr(k + 1) + '.  ' + q.q, { x: a.x, y, w: a.w, h: 0.65, fontSize: 24 });
      b.text(sl, T('الإجابة:') + ' ' + q.a, { x: a.x + a.w - 5.5, y: y + 0.67, w: 5, h: 0.52, fontSize: 22, bold: true, color: 'FFFFFF', fill: { color: '1E7A46' }, objectName: 'anim:' + (j + 1) });
    });
    paged(T('صح أم خطأ'), data.tf, 5, (sl, q, j, k) => {
      const y = a.y + j * 1.04, yes = /^(صح|صواب|true)/i.test(q.a);
      b.text(sl, toAr(k + 1) + '.  ' + q.q, { x: a.x + 2.2, y, w: a.w - 2.2, h: 0.85, fontSize: 24, fill: { color: t.soft } });
      b.text(sl, yes ? T('✓ صح') : T('✗ خطأ'), { x: a.x, y, w: 2, h: 0.85, fontSize: 24, bold: true, align: 'center', color: 'FFFFFF', fill: { color: yes ? '1E7A46' : 'B42318' }, objectName: 'anim:' + (j + 1) });
    });
    /* ٧. الأنشطة */
    [[T('نشاط جماعي'), data.groupWork], [T('نشاط فردي'), data.soloWork]].forEach(([title, g]) => {
      if (!g.items.length) return;
      const sl = b.flow(title, g.items, { size: 28 });
      if (g.minutes > 0) b.timerBar(sl, g.minutes);
    });
    /* ٨. التقويم */
    paged(T('التقويم الختامي'), data.assess, 3, (sl, q, j, k) => {
      let y = a.y + j * 1.75;
      let qx = a.x, qw = a.w;
      if (q.before.length) {
        const m = b.measure(q.before[0], 4.5, 22);
        const scale = Math.min(1, 1.55 / m.ih);
        sl.addImage({ data: m.img.dataUrl, x: a.x, y, w: m.iw * scale, h: m.ih * scale });
        qx = a.x + 4.7; qw = a.w - 4.7;
      }
      b.text(sl, toAr(k + 1) + '.  ' + q.q, { x: qx, y, w: qw, h: 0.9, fontSize: 24 });
      if (q.a) b.text(sl, T('الإجابة:') + ' ' + q.a, { x: a.x + a.w - 6, y: y + 0.95, w: 5.5, h: 0.55, fontSize: 22, bold: true, color: 'FFFFFF', fill: { color: '1E7A46' }, objectName: 'anim:' + (j + 1) });
    });
    /* ٩. الواجب */
    if (data.homework.length) { b.num = 0; b.flow(T('الواجب البيتي'), data.homework, { numbered: true, size: 26, fill: true }); }
    /* ١٠. الختام */
    s = b.base();
    b.outline.push(T('الختام'));
    b.rect(s, 0, 0, PAGE.w, PAGE.h, t.main);
    b.rect(s, 2, 1.8, 9.33, 3.6, t.bg, { round: true });
    b.text(s, data.closing[0] || T('شكرًا لكم'), { x: 2.3, y: 2.3, w: 8.73, h: 1.8, fontSize: 40, bold: true, color: t.main, align: 'center' });
    b.text(s, APP, { x: 2.3, y: 4.4, w: 8.73, h: 0.6, fontSize: 16, color: t.accent, align: 'center' });
    return b;
  }

  /* شريحة واحدة: معادلة أو رسم أو وسائط */
  function buildSingle(info, item) {
    const b = new Builder({ theme: info.theme, design: info.design, title: item.title });
    const s = b.slide(item.title), a = area(b.design);
    if (item.eq) {
      const r = b.equation(item.eq);
      const k = Math.min(2.2, a.w / (r.w * EQ_IN), a.h / (r.h * EQ_IN));
      const w = r.w * EQ_IN * k, h = r.h * EQ_IN * k;
      s.addImage({ data: r.dataUrl, x: a.x + (a.w - w) / 2, y: a.y + (a.h - h) / 2, w, h, altText: T('معادلة:') + ' ' + item.eq });
    }
    if (item.diagram) b.diagram(s, item.diagram, a);
    if (item.media) {
      const m = item.media;
      if (m.kind === 'image') {
        const k = Math.min(a.w / m.width, a.h / m.height);
        s.addImage({ data: m.data, x: a.x + (a.w - m.width * k) / 2, y: a.y + (a.h - m.height * k) / 2, w: m.width * k, h: m.height * k });
      } else if (m.kind === 'video') s.addMedia({ type: 'video', data: m.data, x: a.x + 1.5, y: a.y, w: a.w - 3, h: a.h });
      else s.addMedia({ type: 'audio', data: m.data, x: a.x + a.w / 2 - 0.75, y: a.y + 2, w: 1.5, h: 1.5 });
    }
    return b;
  }

  /* ---------- معالجة XML: الاتجاه والحركات ---------- */
  function timingXml(groups, timers) {
    let id = 2;
    const bld = [];
    const effect = (spid, kind, dur) => {
      if (kind === 'appear') {
        return `<p:par><p:cTn id="${++id}" presetID="1" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="clickEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="${++id}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set></p:childTnLst></p:cTn></p:par>`;
      }
      /* خروج بالمسح: الشريط يتناقص خلال المدة */
      return `<p:par><p:cTn id="${++id}" presetID="22" presetClass="exit" presetSubtype="8" fill="hold" grpId="0" nodeType="clickEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wipe(left)"><p:cBhvr><p:cTn id="${++id}" dur="${dur}"/><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="${++id}" dur="1" fill="hold"><p:stCondLst><p:cond delay="${dur - 1}"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par>`;
    };
    const clicks = groups.map(g => ({ items: g, kind: 'appear' })).concat(timers.map(t => ({ items: [t], kind: 'timer' })));
    const pars = clicks.map(c => {
      const outer = ++id, inner = ++id;
      const fx = c.items.map(it => { bld.push(it); return effect(it.spid, c.kind, it.dur); }).join('');
      return `<p:par><p:cTn id="${outer}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="${inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${fx}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`;
    }).join('');
    const list = bld.filter(x => x.isShape).map(x => `<p:bldP spid="${x.spid}" grpId="0" animBg="1"/>`).join('');
    return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${pars}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>${list ? '<p:bldLst>' + list + '</p:bldLst>' : ''}</p:timing>`;
  }

  async function finalize(builder, asTemplate) {
    const buf = await builder.pptx.write({ outputType: 'arraybuffer' });
    const zip = await root.JSZip.loadAsync(buf);
    const slides = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n));
    for (const name of slides) {
      let xml = await zip.file(name).async('string');
      if (!EN) xml = xml.replace(/<a:pPr(?![^>]*\brtl=)/g, '<a:pPr rtl="1"');
      /* خصائص الفقرة لا تصح إلا في أولها، وpptxgenjs يكررها بين المقاطع */
      xml = xml.replace(/<\/a:r><a:pPr\b[^>]*?(?:\/>|>.*?<\/a:pPr>)/g, '</a:r>');
      /* pptxgenjs يكرر معرّف العنصر في شرائح الوسائط، ويصف الصوت بأنه فيديو */
      let uid = 1;
      xml = xml.replace(/<p:cNvPr id="\d+"/g, () => `<p:cNvPr id="${uid++}"`);
      const rels = await zip.file(name.replace('slides/', 'slides/_rels/') + '.rels').async('string');
      if (/relationships\/audio"/.test(rels)) xml = xml.replace(/<a:videoFile /g, '<a:audioFile ');
      const groups = new Map(), timers = [];
      const re = /<p:cNvPr id="(\d+)" name="(anim|timer):(\d+)"/g;
      let m;
      while ((m = re.exec(xml))) {
        const before = xml.slice(0, m.index);
        const isShape = before.lastIndexOf('<p:sp>') > before.lastIndexOf('<p:pic>');
        if (m[2] === 'timer') timers.push({ spid: m[1], isShape, dur: Number(m[3]) * 1000 });
        else {
          const k = Number(m[3]);
          if (!groups.has(k)) groups.set(k, []);
          groups.get(k).push({ spid: m[1], isShape });
        }
      }
      if (groups.size || timers.length) {
        const ordered = [...groups.keys()].sort((x, y) => x - y).map(k => groups.get(k));
        xml = xml.replace('</p:sld>', timingXml(ordered, timers) + '</p:sld>');
      }
      zip.file(name, xml);
    }
    /* pptxgenjs يسجّل أنواع محتوى لشرائح رئيسية غير موجودة في الحزمة */
    let ct = await zip.file('[Content_Types].xml').async('string');
    ct = ct.replace(/<Override PartName="\/([^"]+)"[^>]*\/>/g, (all, part) => zip.file(part) ? all : '');
    if (asTemplate) ct = ct.replace('presentationml.presentation.main+xml', 'presentationml.template.main+xml');
    zip.file('[Content_Types].xml', ct);
    Object.keys(zip.files).forEach(n => { if (zip.files[n].dir) delete zip.files[n]; });
    return zip.generateAsync({ type: 'base64', compression: 'DEFLATE' });
  }

  root.KDeck = { APP, SECTIONS, GRADES, THEMES, DESIGNS, parseLesson, buildLesson, buildSingle, finalize };
})(typeof window !== 'undefined' ? window : globalThis);
