/* محرك المعادلات العربية: تحليل صيغة خطية ثم رسمها من اليمين إلى اليسار على canvas.
   كل رمز يُرسم في موضع محسوب، فلا يتدخل ترتيب النص ثنائي الاتجاه ولا تختلف النتيجة من جهاز لآخر. */
(function (root) {
  'use strict';
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const { EN, T } = root.KI18n;
  const ALIAS = { frac: 'كسر', sqrt: 'جذر', sum: 'مجموع', int: 'تكامل', lim: 'نها', abs: 'مطلق', vec: 'متجه', seg: 'قطعة' };
  const toAr = s => EN ? String(s) : String(s).replace(/[0-9]/g, d => AR[d]).replace(/([٠-٩])\.(?=[٠-٩])/g, '$1٫');
  const toEn = s => String(s).replace(/[٠-٩]/g, d => AR.indexOf(d)).replace(/٫/g, '.');

  const FUNCS = { 'كسر': 2, 'جذر': 1, 'مجموع': 3, 'تكامل': 1, 'نها': 3, 'مطلق': 1, 'متجه': 1, 'قطعة': 1 };
  /* المدخل بترتيبه المنطقي (س < ٣)، والشكل المرسوم يُعكس ليقرأ من اليمين */
  const MIRROR = { '<': '>', '>': '<', '≤': '≥', '≥': '≤', '→': '←', '←': '→', '⊂': '⊃', '⊃': '⊂', '⊆': '⊇', '⊇': '⊆', '∈': '∋', '∋': '∈' };
  const SPACED = new Set(['=', '+', '−', '×', '÷', '<', '>', '≤', '≥', '≠', '≈', '±', '→', '←', '⇒', '⇔', '∈', '∉', '⊂', '⊆', '∪', '∩']);

  function tokenize(src) {
    const s = toAr(String(src)).replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/!=/g, '≠').replace(/->/g, '→').replace(/\*/g, '×').replace(/-/g, '−');
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      let m;
      if (/\s/.test(c)) { i++; continue; }
      if ((m = /^[0-9٠-٩]+([.٫][0-9٠-٩]+)?/.exec(s.slice(i)))) { out.push({ t: 'num', v: m[0] }); i += m[0].length; continue; }
      if (EN && (m = /^[A-Za-z]+/.exec(s.slice(i)))) { out.push({ t: 'word', v: m[0] }); i += m[0].length; continue; }
      if ((m = /^[\u0621-\u065F\u0670-\u06D3]+/.exec(s.slice(i)))) { out.push({ t: 'word', v: m[0] }); i += m[0].length; continue; }
      if (c === '،' || c === ',') out.push({ t: 'sep' });
      else if ('([{'.includes(c)) out.push({ t: 'open', v: c });
      else if (')]}'.includes(c)) out.push({ t: 'close', v: c });
      else if (c === '^' || c === '_') out.push({ t: c });
      else if (c === "'" || c === '′') out.push({ t: 'prime' });
      else out.push({ t: 'op', v: c });
      i++;
    }
    return out;
  }

  function parse(src) {
    const tk = tokenize(src);
    let p = 0;
    const peek = () => tk[p];

    function row(stopAtSep, closer) {
      const items = [];
      while (p < tk.length) {
        const t = peek();
        if (t.t === 'close') { if (closer) break; throw new Error(T('قوس إغلاق زائد')); }
        if (t.t === 'sep') {
          if (stopAtSep) break;
          p++; items.push({ k: 'op', v: EN ? ',' : '،' }); continue;
        }
        items.push(postfix(atom()));
      }
      return { k: 'row', items };
    }

    function group() {
      const o = tk[p++];
      const inner = row(false, true);
      const c = tk[p++];
      if (!c) throw new Error(T('ينقص قوس إغلاق'));
      return { k: 'br', open: o.v, close: c.v, body: inner };
    }

    function args(name) {
      p++; /* ( */
      const list = [];
      for (;;) {
        list.push(row(true, true));
        const t = tk[p++];
        if (!t) throw new Error(T('ينقص قوس إغلاق') + ': ' + name);
        if (t.t === 'close') break;
      }
      const need = FUNCS[name];
      const ok = name === 'جذر' ? list.length <= 2 : name === 'تكامل' ? (list.length === 1 || list.length === 3) : list.length === need;
      if (!ok || list.some(a => !a.items.length)) throw new Error(T('عدد المدخلات غير صحيح في') + ' ' + name);
      return { k: 'fn', name, args: list };
    }

    function atom() {
      const t = tk[p];
      if (!t) throw new Error(T('المعادلة غير مكتملة'));
      if (t.t === 'open') return group();
      p++;
      if (t.t === 'word') {
        const fname = EN ? ALIAS[t.v] : t.v;
        if (fname && FUNCS[fname] && peek() && peek().t === 'open') return args(fname);
        return { k: 'word', v: t.v };
      }
      if (t.t === 'num') return { k: 'num', v: t.v };
      if (t.t === 'op') return { k: 'op', v: t.v };
      throw new Error(T('رمز في غير موضعه'));
    }

    /* محتوى الأس أو الدليل: تُنزع الأقواس الدائرية الخارجية */
    function script() {
      if (peek() && peek().t === 'op' && (peek().v === '−' || peek().v === '+')) {
        const sign = atom();
        return { k: 'row', items: [sign, atom()] };
      }
      const a = atom();
      return a.k === 'br' && a.open === '(' ? a.body : a;
    }

    function postfix(base) {
      let node = base;
      while (peek() && (peek().t === '^' || peek().t === '_' || peek().t === 'prime')) {
        if (peek().t === 'prime') {
          let n = 0;
          while (peek() && peek().t === 'prime') { p++; n++; }
          node = { k: 'prime', base: node, n };
          continue;
        }
        const type = tk[p++].t === '^' ? 'sup' : 'sub';
        if (node.k !== 'script' || node[type]) node = { k: 'script', base: node };
        node[type] = script();
      }
      return node;
    }

    const tree = row(false, false);
    if (!tree.items.length) throw new Error(T('اكتب معادلة أولًا'));
    return tree;
  }

  /* ---------- التخطيط والرسم ---------- */
  const FONT = 'KOAmiri, Amiri, "Times New Roman", serif';

  /* في الإنجليزية يُعكس رسم الرموز (الجذر والمجموع والتكامل والسهم) حول منتصف الصندوق */
  function mirrored(ctx, x, w, fn) {
    ctx.save();
    if (EN) { ctx.translate(2 * x + w, 0); ctx.scale(-1, 1); }
    fn(); ctx.restore();
  }
  const place = (x, w, at, bw) => EN ? 2 * x + w - at - bw : at;

  function textBox(ctx, str, size, dir, pad, color) {
    if (EN) dir = 'ltr';
    ctx.font = size + 'px ' + FONT;
    ctx.direction = dir;
    const m = ctx.measureText(str);
    const w = m.width + pad * 2;
    return {
      w,
      a: Math.max(m.actualBoundingBoxAscent || size * 0.7, size * 0.35),
      d: Math.max(m.actualBoundingBoxDescent || size * 0.2, 0),
      draw(x, y) {
        ctx.font = size + 'px ' + FONT;
        ctx.direction = dir;
        ctx.textAlign = 'left';
        ctx.fillStyle = color;
        ctx.fillText(str, x + pad, y);
      }
    };
  }

  function rowBox(boxes) {
    return {
      w: boxes.reduce((s, b) => s + b.w, 0),
      a: Math.max(0, ...boxes.map(b => b.a)),
      d: Math.max(0, ...boxes.map(b => b.d)),
      draw(x, y) {
        let cur = EN ? x : x + this.w;
        for (const b of boxes) { if (EN) { b.draw(cur, y); cur += b.w; } else { cur -= b.w; b.draw(cur, y); } } /* العربية: الأول في أقصى اليمين */
      }
    };
  }

  function stroke(ctx, color, lw, fn) {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); fn(ctx); ctx.stroke(); ctx.restore();
  }

  /* side: 'right' حاجز على يمين المحتوى (قوس الفتح في العربية)، 'left' على يساره */
  function bracket(ctx, ch, side, a, d, size, color) {
    if (EN) side = side === 'right' ? 'left' : 'right';
    const curly = ch === '{' || ch === '}';
    const square = ch === '[' || ch === ']';
    const abs = ch === '|';
    const w = abs ? size * 0.22 : curly ? size * 0.42 : size * 0.34;
    return {
      w, a: a + size * 0.08, d: d + size * 0.08,
      draw(x, y) {
        const top = y - this.a, bot = y + this.d, mid = (top + bot) / 2;
        /* out: الحافة البعيدة عن المحتوى، inn: الحافة القريبة */
        const out = side === 'right' ? x + w * 0.75 : x + w * 0.25;
        const inn = side === 'right' ? x + w * 0.2 : x + w * 0.8;
        stroke(ctx, color, Math.max(1, size * 0.055), c => {
          if (abs) { c.moveTo(x + w / 2, top); c.lineTo(x + w / 2, bot); }
          else if (square) { c.moveTo(inn, top); c.lineTo(out, top); c.lineTo(out, bot); c.lineTo(inn, bot); }
          else if (curly) {
            const m = (out + inn) / 2;
            c.moveTo(inn, top);
            c.quadraticCurveTo(m, top, m, top + (mid - top) * 0.45);
            c.quadraticCurveTo(m, mid, out, mid);
            c.quadraticCurveTo(m, mid, m, mid + (bot - mid) * 0.55);
            c.quadraticCurveTo(m, bot, inn, bot);
          } else { c.moveTo(inn, top); c.quadraticCurveTo(out + (out - inn) * 0.6, mid, inn, bot); }
        });
      }
    };
  }

  function layout(ctx, n, size, color) {
    const L = (node, s) => layout(ctx, node, s === undefined ? size : s, color);
    const axis = size * 0.28; /* ارتفاع محور الكسر عن السطر */
    const lw = Math.max(1, size * 0.055);
    switch (n.k) {
      case 'row': {
        const boxes = n.items.map((it, i) => {
          if (it.k === 'op') {
            const prev = n.items[i - 1];
            const unary = (it.v === '−' || it.v === '+' || it.v === '±') && (!prev || prev.k === 'op');
            const glyph = (!EN && MIRROR[it.v]) || it.v;
            const pad = it.v === '،' || it.v === ',' ? size * 0.1 : !unary && SPACED.has(it.v) ? size * 0.22 : size * 0.03;
            return textBox(ctx, glyph, size, it.v === '،' ? 'rtl' : 'ltr', pad, color);
          }
          return L(it);
        });
        return rowBox(boxes);
      }
      case 'num': return textBox(ctx, n.v, size, 'ltr', size * 0.02, color);
      case 'word': return textBox(ctx, n.v, size, 'rtl', size * 0.05, color);
      case 'br': {
        const b = L(n.body);
        const a = Math.max(b.a, size * 0.75), d = Math.max(b.d, size * 0.22);
        return rowBox([bracket(ctx, n.open, 'right', a, d, size, color), b, bracket(ctx, n.close, 'left', a, d, size, color)]);
      }
      case 'script': {
        const b = L(n.base), s = size * 0.66;
        const sup = n.sup && L(n.sup, s), sub = n.sub && L(n.sub, s);
        const up = sup ? Math.max(b.a * 0.75, size * 0.4) + sup.d * 0.3 : 0;
        const dn = sub ? Math.max(b.d, size * 0.12) + sub.a * 0.3 : 0;
        const sw = Math.max(sup ? sup.w : 0, sub ? sub.w : 0);
        return {
          w: b.w + sw,
          a: Math.max(b.a, sup ? up + sup.a : 0),
          d: Math.max(b.d, sub ? dn + sub.d : 0),
          draw(x, y) {
            b.draw(EN ? x : x + sw, y);
            /* الأس ملاصق ليسار الأساس في العربية وليمينه في الإنجليزية */
            if (sup) sup.draw(EN ? x + b.w : x + sw - sup.w, y - up);
            if (sub) sub.draw(EN ? x + b.w : x + sw - sub.w, y + dn);
          }
        };
      }
      case 'prime': {
        const b = L(n.base), step = size * 0.13, w = step * n.n + size * 0.04;
        const a = Math.max(b.a, size * 0.6);
        return {
          w: b.w + w, a: a + size * 0.1, d: b.d,
          draw(x, y) {
            b.draw(EN ? x : x + w, y);
            for (let i = 0; i < n.n; i++) {
              const px = EN ? x + b.w + step * i + size * 0.02 : x + w - step * (i + 1) + size * 0.03;
              stroke(ctx, color, lw * 1.3, c => { c.moveTo(px, y - a - size * 0.06); c.lineTo(px + size * 0.06, y - a + size * 0.18); });
            }
          }
        };
      }
      case 'fn': return fnBox(ctx, n, size, color, axis, lw);
    }
    throw new Error('عنصر غير معروف');
  }

  function fnBox(ctx, n, size, color, axis, lw) {
    const L = (node, s) => layout(ctx, node, s, color);
    const A = n.args;
    if (n.name === 'كسر') {
      const s = size * 0.86, num = L(A[0], s), den = L(A[1], s);
      const gap = size * 0.14, w = Math.max(num.w, den.w) + size * 0.3;
      return {
        w: w + size * 0.1,
        a: axis + gap + num.d + num.a,
        d: Math.max(0, -axis + gap + den.a + den.d),
        draw(x, y) {
          const x0 = x + size * 0.05, ly = y - axis;
          num.draw(x0 + (w - num.w) / 2, ly - gap - num.d);
          den.draw(x0 + (w - den.w) / 2, ly + gap + den.a);
          stroke(ctx, color, lw, c => { c.moveTo(x0, ly); c.lineTo(x0 + w, ly); });
        }
      };
    }
    if (n.name === 'جذر') {
      const b = L(A[0], size), idx = A[1] && L(A[1], size * 0.55);
      const gap = size * 0.14, hook = size * 0.6;
      const top = Math.max(b.a, size * 0.65) + gap, bot = Math.max(b.d, size * 0.1);
      const extra = idx ? Math.max(0, idx.w - hook * 0.5) : 0;
      return {
        w: b.w + hook + size * 0.12 + extra,
        a: Math.max(top + lw, idx ? top * 0.45 + idx.d + idx.a + size * 0.1 : 0),
        d: bot + lw,
        draw(x, y) {
          const x0 = x + size * 0.08, xr = x0 + b.w; /* بداية الخطاف يمين المحتوى */
          const total = this.w;
          b.draw(place(x, total, x0, b.w), y);
          mirrored(ctx, x, total, () => stroke(ctx, color, lw, c => {
            c.moveTo(xr + hook, y - top * 0.32);
            c.lineTo(xr + hook * 0.78, y - top * 0.45);
            c.lineTo(xr + hook * 0.45, y + bot);
            c.lineTo(xr + hook * 0.08, y - top);
            c.lineTo(x0 - size * 0.05, y - top);
          }));
          if (idx) idx.draw(place(x, total, xr + hook * 0.55, idx.w), y - top * 0.45 - size * 0.08 - idx.d);
        }
      };
    }
    if (n.name === 'مجموع' || n.name === 'تكامل') {
      const isSum = n.name === 'مجموع';
      const has = A.length === 3;
      const from = has && L(A[0], size * 0.6), to = has && L(A[1], size * 0.6);
      const body = L(A[has ? 2 : 0], size);
      const sw = isSum ? size * 0.85 : size * 0.6, sh = isSum ? size * 1.15 : size * 1.6;
      const col = Math.max(sw, has ? from.w : 0, has ? to.w : 0);
      const top = axis + sh / 2, bot = sh / 2 - axis;
      const gap = size * 0.1;
      const op = {
        w: col + size * 0.14,
        a: has ? top + gap + to.d + to.a : top,
        d: has ? bot + gap + from.a + from.d : bot,
        draw(x, y) {
          const sx = x + size * 0.07 + (col - sw) / 2, t = y - top, b = y + bot, m = (t + b) / 2;
          mirrored(ctx, sx, sw, () => stroke(ctx, color, lw * (isSum ? 1.5 : 1.4), c => {
            if (isSum) { /* سيغما معكوسة */
              c.moveTo(sx, t + sh * 0.12); c.lineTo(sx, t); c.lineTo(sx + sw, t);
              c.lineTo(sx + sw * 0.42, m);
              c.lineTo(sx + sw, b); c.lineTo(sx, b); c.lineTo(sx, b - sh * 0.12);
            } else { /* تكامل معكوس: الخطاف العلوي يسارًا والسفلي يمينًا */
              c.moveTo(sx + sw * 0.08, t + sh * 0.08);
              c.bezierCurveTo(sx + sw * 0.15, t - sh * 0.04, sx + sw * 0.42, t - sh * 0.02, sx + sw * 0.45, t + sh * 0.22);
              c.bezierCurveTo(sx + sw * 0.47, t + sh * 0.4, sx + sw * 0.53, b - sh * 0.4, sx + sw * 0.55, b - sh * 0.22);
              c.bezierCurveTo(sx + sw * 0.58, b + sh * 0.02, sx + sw * 0.85, b + sh * 0.04, sx + sw * 0.92, b - sh * 0.08);
            }
          }));
          if (has) {
            to.draw(x + size * 0.07 + (col - to.w) / 2, t - gap - to.d);
            from.draw(x + size * 0.07 + (col - from.w) / 2, b + gap + from.a);
          }
        }
      };
      return rowBox([op, body]);
    }
    if (n.name === 'نها') {
      const s = size * 0.6;
      const word = textBox(ctx, EN ? 'lim' : 'نها', size, 'rtl', size * 0.04, color);
      const under = rowBox([L(A[0], s), textBox(ctx, EN ? '→' : '←', s, 'ltr', s * 0.15, color), L(A[1], s)]);
      const body = L(A[2], size);
      const col = Math.max(word.w, under.w);
      const drop = Math.max(word.d, size * 0.15) + size * 0.08 + under.a;
      const op = {
        w: col + size * 0.18, a: word.a, d: drop + under.d,
        draw(x, y) {
          word.draw(x + size * 0.09 + (col - word.w) / 2, y);
          under.draw(x + size * 0.09 + (col - under.w) / 2, y + drop);
        }
      };
      return rowBox([op, body]);
    }
    if (n.name === 'مطلق') {
      const b = L(A[0], size);
      const a = Math.max(b.a, size * 0.75), d = Math.max(b.d, size * 0.22);
      return rowBox([bracket(ctx, '|', 'right', a, d, size, color), b, bracket(ctx, '|', 'left', a, d, size, color)]);
    }
    /* متجه / قطعة */
    const b = L(A[0], size), vec = n.name === 'متجه';
    const lift = b.a + size * 0.18;
    return {
      w: b.w + size * 0.08, a: lift + size * 0.14, d: b.d,
      draw(x, y) {
        b.draw(x + size * 0.04, y);
        const l = x + size * 0.06, r = x + size * 0.04 + b.w, t = y - lift;
        mirrored(ctx, l, r - l, () => stroke(ctx, color, lw, c => {
          c.moveTo(r, t); c.lineTo(l, t);
          if (vec) { c.moveTo(l + size * 0.16, t - size * 0.1); c.lineTo(l, t); c.lineTo(l + size * 0.16, t + size * 0.1); }
        }));
      }
    };
  }

  function render(src, opts) {
    const o = Object.assign({ size: 40, color: '#1b2430', scale: 4 }, opts);
    const tree = parse(src);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const box = layout(ctx, tree, o.size, o.color);
    const pad = o.size * 0.2;
    const w = Math.ceil(box.w + pad * 2), h = Math.ceil(box.a + box.d + pad * 2);
    let scale = o.scale;
    if (w * scale > 4000) scale = 4000 / w;
    canvas.width = Math.ceil(w * scale); canvas.height = Math.ceil(h * scale);
    ctx.scale(scale, scale);
    ctx.textBaseline = 'alphabetic';
    box.draw(pad, pad + box.a);
    return { dataUrl: canvas.toDataURL('image/png'), w, h, canvas };
  }

  async function ready() {
    if (!document.fonts) return;
    try {
      await Promise.all([document.fonts.load('40px KOAmiri', 'س١'), document.fonts.load('bold 40px KOAmiri', 'س١')]);
    } catch (e) { /* يُستعمل خط النظام */ }
  }

  root.KMath = { parse, render, ready, toAr, toEn, tokenize };
})(typeof window !== 'undefined' ? window : globalThis);
