/* قوالب الموشن جرافيك: انتقال الشرائح، دخول العناصر، وزخارف متحركة — كلها حركات PowerPoint أصلية. */
(function (root) {
  'use strict';
  const { EN, T } = root.KI18n;

  /* fx: fade | fly | wipe | zoom — trans: داخل <p:transition> */
  const MOTIONS = {
    flow: { name: 'انسياب', theme: 'sea', design: 'band', trans: '<p:fade/>', title: 'fly', body: 'fade', click: 'fade', loop: 'float', shape: 'ellipse' },
    dynamic: { name: 'ديناميكي', theme: 'violet', design: 'side', trans: '<p:push dir="l"/>', title: 'fly', body: 'fly', click: 'fly', loop: 'spin', shape: 'donut' },
    geo: { name: 'هندسي', theme: 'olive', design: 'frame', trans: '<p:split orient="vert" dir="out"/>', title: 'zoom', body: 'zoom', click: 'zoom', loop: 'spin', shape: 'hexagon' },
    cinema: { name: 'سينمائي', theme: 'tatreez', design: 'band', trans: '<p:fade thruBlk="1"/>', title: 'wipe', body: 'fade', click: 'wipe', loop: 'pulse', shape: 'diamond' },
    chalk: { name: 'سبورة حيّة', theme: 'board', design: 'frame', trans: '<p:wipe dir="l"/>', title: 'wipe', body: 'wipe', click: 'wipe', loop: 'pulse', shape: 'star5' },
    joy: { name: 'مرح', theme: 'sunset', design: 'side', trans: '<p:circle/>', title: 'zoom', body: 'fly', click: 'zoom', loop: 'float', shape: 'triangle' },
    none: { name: 'بلا حركة', theme: null, design: null }
  };
  Object.values(MOTIONS).forEach(m => { m.label = T(m.name); });

  /* مواضع الزخارف (بوصة): أطراف لا يصلها المحتوى */
  const SPOTS = {
    content: [[0.32, 6.05, 0.55], [1.2, 6.55, 0.32], [11.55, 6.45, 0.42]],
    cover: [[0.5, 5.6, 1.0], [11.7, 0.5, 1.1], [12.1, 3.4, 0.6], [0.35, 3.0, 0.55]]
  };
  const LOOPS = ['spin', 'float', 'pulse'];

  function decorate(builder, s, kind) {
    const m = builder.motion;
    if (!m.trans) return;
    const t = builder.theme;
    SPOTS[kind].forEach(([x, y, d], i) => {
      const loop = i % 2 ? LOOPS[(LOOPS.indexOf(m.loop) + 1) % 3] : m.loop;
      s.addShape(m.shape, {
        x, y, w: d, h: d, objectName: 'loop:' + loop,
        fill: { color: kind === 'cover' ? (i % 2 ? t.soft : t.accent) : (i % 2 ? t.main : t.accent), transparency: kind === 'cover' ? 30 : 55 },
        line: { color: t.accent, width: 0.5, transparency: 100 }
      });
    });
  }

  /* ---------- XML ---------- */
  function timingXml(motion, entrances, loops, groups, timers) {
    let id = 2;
    const bld = new Map();
    const next = () => ++id;
    const tgt = sp => `<p:tgtEl><p:spTgt spid="${sp}"/></p:tgtEl>`;
    const show = sp => `<p:set><p:cBhvr><p:cTn id="${next()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>${tgt(sp)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>`;
    const prop = (sp, attr, from, to, dur) => `<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="${next()}" dur="${dur}" fill="hold"/>${tgt(sp)}<p:attrNameLst><p:attrName>${attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="${from}"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="${to}"/></p:val></p:tav></p:tavLst></p:anim>`;
    const effect = (sp, filter, dur) => `<p:animEffect transition="in" filter="${filter}"><p:cBhvr><p:cTn id="${next()}" dur="${dur}"/>${tgt(sp)}</p:cBhvr></p:animEffect>`;

    /* دخول عنصر */
    const enter = (it, fx, node, delay) => {
      bld.set(it.spid, it);
      const ctn = next();
      let preset, sub = 0, body;
      const side = EN ? 'left' : 'right';
      if (fx === 'fly') { preset = 2; sub = EN ? 8 : 2; body = show(it.spid) + prop(it.spid, 'ppt_x', EN ? '0-#ppt_w/2' : '1+#ppt_w/2', '#ppt_x', 600) + prop(it.spid, 'ppt_y', '#ppt_y', '#ppt_y', 600); }
      else if (fx === 'wipe') { preset = 22; sub = EN ? 8 : 2; body = show(it.spid) + effect(it.spid, `wipe(${side})`, 600); }
      else if (fx === 'zoom') { preset = 23; sub = 16; body = show(it.spid) + prop(it.spid, 'ppt_w', '0', '#ppt_w', 500) + prop(it.spid, 'ppt_h', '0', '#ppt_h', 500); }
      else if (fx === 'fade') { preset = 10; body = show(it.spid) + effect(it.spid, 'fade', 600); }
      else { preset = 1; body = show(it.spid); }
      return `<p:par><p:cTn id="${ctn}" presetID="${preset}" presetClass="entr" presetSubtype="${sub}" fill="hold" grpId="0" nodeType="${node}"><p:stCondLst><p:cond delay="${delay}"/></p:stCondLst><p:childTnLst>${body}</p:childTnLst></p:cTn></p:par>`;
    };
    /* حركة مستمرة */
    const loop = (it, i) => {
      const ctn = next();
      bld.set(it.spid, it);
      let preset, cls = 'emph', body;
      if (it.kind === 'spin') { preset = 8; body = `<p:animRot by="${i % 2 ? -21600000 : 21600000}"><p:cBhvr><p:cTn id="${next()}" dur="${14000 + i * 2000}" repeatCount="indefinite" fill="hold"/>${tgt(it.spid)}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>`; }
      else if (it.kind === 'pulse') { preset = 6; body = `<p:animScale><p:cBhvr><p:cTn id="${next()}" dur="${1600 + i * 250}" autoRev="1" repeatCount="indefinite" fill="hold"/>${tgt(it.spid)}</p:cBhvr><p:by x="125000" y="125000"/></p:animScale>`; }
      else { preset = 42; cls = 'path'; body = `<p:animMotion origin="layout" path="M 0 0 L 0 ${i % 2 ? '0.035' : '-0.035'} E" pathEditMode="relative" ptsTypes="AA"><p:cBhvr><p:cTn id="${next()}" dur="${2600 + i * 300}" autoRev="1" repeatCount="indefinite" fill="hold"/>${tgt(it.spid)}<p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr></p:animMotion>`; }
      return `<p:par><p:cTn id="${ctn}" presetID="${preset}" presetClass="${cls}" presetSubtype="0" fill="hold" grpId="0" nodeType="withEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${body}</p:childTnLst></p:cTn></p:par>`;
    };
    const wrap = (cond, fx) => {
      const outer = next(), inner = next();
      return { outer, xml: inner2 => `<p:par><p:cTn id="${outer}" fill="hold"><p:stCondLst>${cond}</p:stCondLst><p:childTnLst><p:par><p:cTn id="${inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${inner2}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>` };
    };

    let pars = '';
    if (entrances.length || loops.length) {
      const w = wrap('<p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>');
      let body = 0, draw = 0, first = true;
      const fx = entrances.map(it => {
        const delay = it.kind === 'bar' ? 100 : it.kind === 'title' ? 0 : it.kind === 'draw' ? 250 + draw++ * 45 : 350 + Math.min(body++, 12) * 160;
        const type = it.kind === 'title' ? motion.title : it.kind === 'bar' ? 'wipe' : it.kind === 'draw' ? 'fade' : motion.body;
        const x = enter(it, type, first ? 'afterEffect' : 'withEffect', delay);
        first = false;
        return x;
      }).join('') + loops.map(loop).join('');
      pars += w.xml(fx);
    }
    groups.forEach(g => {
      const w = wrap('<p:cond delay="indefinite"/>');
      pars += w.xml(g.map((it, i) => enter(it, motion.click || 'appear', i ? 'withEffect' : 'clickEffect', 0)).join(''));
    });
    timers.forEach(it => {
      /* خروج بالمسح: الشريط يتناقص خلال المدة */
      const w = wrap('<p:cond delay="indefinite"/>');
      bld.set(it.spid, it);
      pars += w.xml(`<p:par><p:cTn id="${next()}" presetID="22" presetClass="exit" presetSubtype="8" fill="hold" grpId="0" nodeType="clickEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wipe(left)"><p:cBhvr><p:cTn id="${next()}" dur="${it.dur}"/>${tgt(it.spid)}</p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="${next()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="${it.dur - 1}"/></p:stCondLst></p:cTn>${tgt(it.spid)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par>`);
    });
    if (!pars) return '';
    const list = [...bld.values()].filter(x => x.isShape).map(x => `<p:bldP spid="${x.spid}" grpId="0" animBg="1"/>`).join('');
    return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${pars}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>${list ? '<p:bldLst>' + list + '</p:bldLst>' : ''}</p:timing>`;
  }

  /* يقرأ أسماء العناصر في شريحة ويضيف الانتقال والحركات */
  function apply(xml, motion) {
    const entrances = [], loops = [], groups = new Map(), timers = [];
    const re = /<p:cNvPr id="(\d+)" name="(anim|timer|in|loop):(\w+)"/g;
    let m;
    while ((m = re.exec(xml))) {
      const before = xml.slice(0, m.index);
      const it = { spid: m[1], isShape: before.lastIndexOf('<p:sp>') > before.lastIndexOf('<p:pic>'), kind: m[3] };
      if (m[2] === 'timer') timers.push(Object.assign(it, { dur: Number(m[3]) * 1000 }));
      else if (m[2] === 'in') entrances.push(it);
      else if (m[2] === 'loop') loops.push(it);
      else {
        const k = Number(m[3]);
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(it);
      }
    }
    const ordered = [...groups.keys()].sort((a, b) => a - b).map(k => groups.get(k));
    const transition = motion.trans ? `<p:transition spd="med">${motion.trans}</p:transition>` : '';
    const extra = transition + timingXml(motion, motion.trans ? entrances : [], motion.trans ? loops : [], ordered, timers);
    return extra ? xml.replace('</p:sld>', extra + '</p:sld>') : xml;
  }

  root.KMotion = { MOTIONS, decorate, apply };
})(typeof window !== 'undefined' ? window : globalThis);
