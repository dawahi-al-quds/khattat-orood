/* الرسوم الهندسية: كل رسم قائمة عناصر أولية تُعرض SVG في اللوحة وأشكالًا أصلية قابلة للتعديل في PowerPoint.
   وحدات الرسم: عرض 600 × ارتفاع 420. */
(function (root) {
  'use strict';
  const W = 600, H = 420;
  const { EN, T } = root.KI18n;
  const toAr = s => root.KMath.toAr(s).replace(/-/g, '−');
  const yes = v => /^(نعم|yes)$/i.test(String(v).trim());
  const num = v => Number(root.KMath.toEn(String(v).trim()).replace(/−/g, '-'));
  const list = v => String(v).split(/[،,]/).map(num);
  const fmt = v => toAr(Math.round(v * 100) / 100);
  const need = (c, m) => { if (!c) throw new Error(m); };

  const line = (x1, y1, x2, y2, o) => Object.assign({ t: 'line', x1, y1, x2, y2, color: '#1b2430', w: 2 }, o);
  const text = (x, y, s, o) => Object.assign({ t: 'text', x, y, s: String(s), size: 22, color: '#1b2430' }, o);
  const ellipse = (cx, cy, rx, ry, o) => Object.assign({ t: 'ellipse', cx, cy, rx, ry, stroke: '#1b2430', fill: null, w: 2 }, o);
  const poly = (pts, o) => Object.assign({ t: 'poly', pts, closed: false, stroke: '#1b2430', fill: null, w: 2 }, o);
  const arcPts = (cx, cy, r, a0, a1) => {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) / 5));
    return Array.from({ length: n + 1 }, (_, i) => {
      const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
      return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
    });
  };

  const TYPES = {
    triangle: {
      title: 'مثلث',
      fields: [['a', 'القاعدة ب جـ', '٦'], ['b', 'الضلع أ جـ', '٥'], ['c', 'الضلع أ ب', '٤']],
      build(p, color) {
        const a = num(p.a), b = num(p.b), c = num(p.c);
        need([a, b, c].every(v => v > 0 && v < 1e6), T('أدخل أطوالًا موجبة'));
        need(a + b > c && a + c > b && b + c > a, T('هذه الأطوال لا تكوّن مثلثًا (متباينة المثلث)'));
        /* ب على اليمين وجـ على اليسار */
        const d = (c * c + a * a - b * b) / (2 * a), h = Math.sqrt(Math.max(c * c - d * d, 0));
        const raw = (EN ? [[d, -h], [0, 0], [a, 0]] : [[a - d, -h], [a, 0], [0, 0]]); /* أ، ب، جـ — الإنجليزية: B على اليسار */
        const xs = raw.map(q => q[0]), ys = raw.map(q => q[1]);
        const k = Math.min(440 / (Math.max(...xs) - Math.min(...xs)), 290 / (h || 1));
        const ox = W / 2 - k * (Math.max(...xs) + Math.min(...xs)) / 2, oy = H / 2 - k * (Math.max(...ys) + Math.min(...ys)) / 2;
        const [A, B, C] = raw.map(q => [ox + k * q[0], oy + k * q[1]]);
        const cen = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
        const away = (q, dist) => { const dx = q[0] - cen[0], dy = q[1] - cen[1], l = Math.hypot(dx, dy) || 1; return [q[0] + dx / l * dist, q[1] + dy / l * dist]; };
        const mid = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
        return [
          poly([A, B, C], { closed: true, fill: color + '22', stroke: color, w: 3 }),
          text(...away(A, 24), EN ? 'A' : 'أ'), text(...away(B, 26), EN ? 'B' : 'ب'), text(...away(C, 26), EN ? 'C' : 'جـ'),
          text(...away(mid(B, C), 26), fmt(a)), text(...away(mid(A, C), 26), fmt(b)), text(...away(mid(A, B), 26), fmt(c))
        ];
      }
    },
    circle: {
      title: 'دائرة',
      fields: [['r', 'نصف القطر', '٧'], ['unit', 'الوحدة', EN ? 'cm' : 'سم'], ['d', 'رسم القطر (نعم/لا)', EN ? 'no' : 'لا']],
      build(p, color) {
        const r = num(p.r); need(r > 0, T('أدخل نصف قطر موجبًا'));
        const R = 170, cx = W / 2, cy = H / 2, u = p.unit || '';
        const dia = yes(p.d);
        return [
          ellipse(cx, cy, R, R, { stroke: color, fill: color + '18', w: 3 }),
          ellipse(cx, cy, 5, 5, { fill: '#1b2430' }),
          text(cx, cy + 24, EN ? 'O' : 'م'),
          dia ? line(cx - R, cy, cx + R, cy, { color, w: 3 }) : line(cx, cy, cx + R * Math.cos(Math.PI / 5), cy - R * Math.sin(Math.PI / 5), { color, w: 3 }),
          dia ? text(cx, cy - 24, (EN ? 'd = ' : 'ق = ') + fmt(2 * r) + ' ' + u) : text(cx + 40, cy - 80, (EN ? 'r = ' : 'نق = ') + fmt(r) + ' ' + u)
        ];
      }
    },
    angle: {
      title: 'زاوية',
      fields: [['deg', 'قياس الزاوية (١–٣٥٩)', '٦٠']],
      build(p, color) {
        const g = num(p.deg); need(g > 0 && g < 360, T('القياس بين ١ و٣٥٩'));
        const V = [W / 2, g > 180 ? H / 2 : H * 0.72], L = 170;
        const E = [V[0] + L * Math.cos(g * Math.PI / 180), V[1] - L * Math.sin(g * Math.PI / 180)];
        const half = g * Math.PI / 360;
        const out = [line(V[0], V[1], V[0] + L, V[1], { w: 3, arrow: true }), line(V[0], V[1], E[0], E[1], { w: 3, arrow: true })];
        if (g === 90) out.push(poly([[V[0] + 32, V[1]], [V[0] + 32, V[1] - 32], [V[0], V[1] - 32]], { stroke: color, w: 3 }));
        else out.push(poly(arcPts(V[0], V[1], 50, 0, g), { stroke: color, w: 3 }));
        out.push(ellipse(V[0], V[1], 5, 5, { fill: '#1b2430' }));
        out.push(text(V[0] + 90 * Math.cos(half), V[1] - 90 * Math.sin(half), toAr(g) + '°', { color }));
        out.push(text(V[0] - 16, V[1] + 24, EN ? 'B' : 'ب'), text(V[0] + L + 4, V[1] + 24, EN ? 'A' : 'أ'), text(E[0], E[1] - 24, EN ? 'C' : 'جـ'));
        const kind = T(g < 90 ? 'حادة' : g === 90 ? 'قائمة' : g < 180 ? 'منفرجة' : g === 180 ? 'مستقيمة' : 'منعكسة');
        out.push(text(W / 2, H - 22, EN ? kind : 'زاوية ' + kind));
        return out;
      }
    },
    numberline: {
      title: 'مستقيم الأعداد',
      fields: [['from', 'من', '-٥'], ['to', 'إلى', '٥'], ['marks', 'نقاط مميزة (بفواصل)', '-٣، ٢']],
      build(p, color) {
        const a = num(p.from), b = num(p.to);
        need(Number.isInteger(a) && Number.isInteger(b) && b > a && b - a <= 30, T('أدخل عددين صحيحين، والفرق بينهما من ١ إلى ٣٠'));
        const x = v => 40 + (v - a) / (b - a) * 520, y = H / 2;
        const out = [line(15, y, 585, y, { w: 3, arrow: true, arrowStart: true })];
        for (let v = a; v <= b; v++) {
          out.push(line(x(v), y - 9, x(v), y + 9));
          if (b - a <= 16 || v % 2 === 0) out.push(text(x(v), y + 36, fmt(v), { size: 20 }));
        }
        String(p.marks || '').trim() && list(p.marks).forEach(m => {
          need(m >= a && m <= b, T('النقاط المميزة يجب أن تقع ضمن المجال'));
          out.push(ellipse(x(m), y, 9, 9, { fill: color, stroke: color }), text(x(m), y - 34, fmt(m), { color }));
        });
        return out;
      }
    },
    plane: {
      title: 'المستوى الإحداثي',
      fields: [['range', 'مدى المحاور', '٦'], ['points', 'نقاط: س،ص ؛ س،ص', '٢،٣ ؛ -٤،١'], ['join', 'وصل النقاط (نعم/لا)', EN ? 'no' : 'لا'], ['dir', 'اتجاه س الموجب (يمين/يسار)', EN ? 'right' : 'يمين']],
      build(p, color) {
        const g = grid(p);
        const pts = String(p.points || '').split(/[؛;]/).filter(s => s.trim()).map(s => {
          const v = list(s);
          need(v.length === 2 && v.every(n => Math.abs(n) <= g.r), T('اكتب كل نقطة هكذا: س،ص ضمن مدى المحاور'));
          return v;
        });
        if (yes(p.join) && pts.length > 1) g.out.push(poly(pts.map(([s, t]) => [g.x(s), g.y(t)]), { stroke: color, w: 3, closed: pts.length > 2 }));
        pts.forEach(([s, t]) => g.out.push(ellipse(g.x(s), g.y(t), 6, 6, { fill: color, stroke: color }), text(g.x(s), g.y(t) - 20, '(' + fmt(s) + (EN ? ', ' : '، ') + fmt(t) + ')', { size: 18, color })));
        return g.out;
      }
    },
    func: {
      title: 'رسم اقتران',
      fields: [['expr', 'ق(س) =', EN ? 'x^2 - 4' : 'س^٢ - ٤'], ['range', 'مدى المحاور', '٦'], ['dir', 'اتجاه س الموجب (يمين/يسار)', EN ? 'right' : 'يمين']],
      build(p, color) {
        const g = grid(p), f = compile(p.expr);
        let seg = [];
        const flush = () => { if (seg.length > 1) g.out.push(poly(seg, { stroke: color, w: 3.5 })); seg = []; };
        let any = false;
        for (let i = 0; i <= 480; i++) {
          const s = -g.r + 2 * g.r * i / 480, t = f(s);
          if (Number.isFinite(t) && Math.abs(t) <= g.r) { seg.push([g.x(s), g.y(t)]); any = true; }
          else flush();
        }
        flush();
        need(any, T('لا يظهر الاقتران ضمن هذا المدى'));
        g.out.push(text(W / 2, H - 12, (EN ? 'f(x) = ' : 'ق(س) = ') + toAr(p.expr), { size: 18, color }));
        return g.out;
      }
    }
  };

  function grid(p) {
    const r = num(p.range); need(r >= 2 && r <= 50, T('مدى المحاور من ٢ إلى ٥٠'));
    const flip = /^(يسار|left)$/i.test(String(p.dir).trim()) ? -1 : 1;
    const k = 190 / r, cx = W / 2, cy = 202;
    const x = s => cx + flip * k * s, y = t => cy - k * t;
    const out = [], step = r <= 10 ? 1 : Math.ceil(r / 8);
    for (let v = -Math.floor(r / step) * step; v <= r; v += step) {
      out.push(line(x(v), y(r), x(v), y(-r), { color: '#d5dbe3', w: 1 }), line(x(-r), y(v), x(r), y(v), { color: '#d5dbe3', w: 1 }));
      if (v !== 0) out.push(text(x(v), cy + 15, fmt(v), { size: 13 }), text(cx - flip * 15, y(v), fmt(v), { size: 13 }));
    }
    out.push(
      line(x(-r - 0.5), cy, x(r + 0.5), cy, { w: 2.5, arrow: true }),
      line(cx, y(-r - 0.3), cx, y(r + 0.3), { w: 2.5, arrow: true }),
      text(x(r + 0.5) + flip * 18, cy, EN ? 'x' : 'س'), text(cx + flip * 18, y(r), EN ? 'y' : 'ص'), text(cx - flip * 12, cy + 15, EN ? 'O' : 'م', { size: 14 })
    );
    return { out, r, x, y };
  }

  /* مقيّم تعابير آمن (دون eval) */
  function compile(src) {
    let s = root.KMath.toEn(String(src)).replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '')
      .replace(/sin/gi, 'جا').replace(/cos/gi, 'جتا').replace(/tan/gi, 'ظا').replace(/sqrt/gi, 'جذر').replace(/abs/gi, 'مطلق').replace(/pi/gi, 'π').replace(/x/gi, 'س').replace(/e/g, 'هـ');
    const toks = s.match(/\d+(\.\d+)?|جتا|جا|ظا|جذر|مطلق|هـ|π|س|[-+*/^()]|./g) || [];
    const F = { 'جا': Math.sin, 'جتا': Math.cos, 'ظا': Math.tan, 'جذر': Math.sqrt, 'مطلق': Math.abs };
    let i = 0;
    const expr = () => { let a = term(); while (toks[i] === '+' || toks[i] === '-') { const op = toks[i++], l = a, r = term(); a = op === '+' ? x => l(x) + r(x) : x => l(x) - r(x); } return a; };
    const term = () => {
      let a = unary();
      for (;;) {
        const t = toks[i];
        if (t === '*' || t === '/') { i++; const l = a, r = unary(); a = t === '*' ? x => l(x) * r(x) : x => l(x) / r(x); }
        else if (t !== undefined && (t === 'س' || t === '(' || t === 'π' || t === 'هـ' || F[t] || /^\d/.test(t))) { const l = a, r = power(); a = x => l(x) * r(x); }
        else return a;
      }
    };
    const unary = () => { if (toks[i] === '-') { i++; const a = unary(); return x => -a(x); } if (toks[i] === '+') i++; return power(); };
    const power = () => { const a = atom(); if (toks[i] === '^') { i++; const e = unary(); return x => Math.pow(a(x), e(x)); } return a; };
    const atom = () => {
      const t = toks[i++];
      if (t === 'س') return x => x;
      if (t === 'π') return () => Math.PI;
      if (t === 'هـ') return () => Math.E;
      if (t !== undefined && /^\d/.test(t)) { const v = Number(t); return () => v; }
      if (t === '(') { const a = expr(); need(toks[i++] === ')', T('ينقص قوس في الاقتران')); return a; }
      if (F[t]) { need(toks[i] === '(', T('اكتب قوسًا بعد') + ' ' + t); const a = atom(); return x => F[t](a(x)); }
      throw new Error(T('تعذر فهم الاقتران. مثال: س^٢ - ٤'));
    };
    const f = expr();
    need(i === toks.length, T('تعذر فهم الاقتران. مثال: ٢س + ١'));
    return f;
  }

  function build(type, params, color) {
    const d = TYPES[type];
    need(d, T('نوع رسم غير معروف'));
    const p = {};
    d.fields.forEach(([k, , def]) => { p[k] = params && params[k] !== undefined ? params[k] : def; });
    return d.build(p, color || '#1f6f8b');
  }

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sup = s => String(s).split(/\^([٠-٩]+|[^\s])/).map((part, i) => i % 2 ? `<tspan baseline-shift="super" font-size="70%">${esc(part)}</tspan>` : esc(part)).join('');
  function svg(prims) {
    const paint = c => !c ? 'fill="none"' : c.length === 9 ? `fill="${c.slice(0, 7)}" fill-opacity="${(parseInt(c.slice(7), 16) / 255).toFixed(2)}"` : `fill="${c}"`;
    const head = (x, y, ang, c) => `<path d="M${x} ${y}L${x - 13 * Math.cos(ang - 0.45)} ${y - 13 * Math.sin(ang - 0.45)}L${x - 13 * Math.cos(ang + 0.45)} ${y - 13 * Math.sin(ang + 0.45)}Z" fill="${c}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` + prims.map(p => {
      if (p.t === 'line') {
        const a = Math.atan2(p.y2 - p.y1, p.x2 - p.x1);
        return `<line x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" stroke="${p.color}" stroke-width="${p.w}"/>` +
          (p.arrow ? head(p.x2, p.y2, a, p.color) : '') + (p.arrowStart ? head(p.x1, p.y1, a + Math.PI, p.color) : '');
      }
      if (p.t === 'ellipse') return `<ellipse cx="${p.cx}" cy="${p.cy}" rx="${p.rx}" ry="${p.ry}" stroke="${p.stroke}" stroke-width="${p.w}" ${paint(p.fill)}/>`;
      if (p.t === 'poly') return `<path d="M${p.pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}${p.closed ? 'Z' : ''}" stroke="${p.stroke}" stroke-width="${p.w}" ${paint(p.fill)}/>`;
      return `<text x="${p.x}" y="${p.y}" font-size="${p.size}" fill="${p.color}" text-anchor="middle" dominant-baseline="middle" direction="${EN ? 'ltr' : 'rtl'}" font-family="KOAmiri, serif">${sup(p.s)}</text>`;
    }).join('') + '</svg>';
  }

  root.KDiagrams = { TYPES, build, svg, compile, W, H };
})(typeof window !== 'undefined' ? window : globalThis);
