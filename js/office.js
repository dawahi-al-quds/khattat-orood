/* الربط مع PowerPoint. خارج PowerPoint تبقى أزرار التنزيل تعمل. */
(function (root) {
  'use strict';
  const { T } = root.KI18n;
  let inPpt = false;

  const ready = new Promise(resolve => {
    if (!root.Office || !root.Office.onReady) return resolve(false);
    const t = setTimeout(() => resolve(false), 6000);
    root.Office.onReady(info => {
      clearTimeout(t);
      inPpt = !!info && info.host === root.Office.HostType.PowerPoint;
      resolve(inPpt);
    });
  });

  const supports = (set, v) => inPpt && root.Office.context.requirements.isSetSupported(set, v);
  const outside = () => new Error(T('هذا الزر يعمل داخل PowerPoint. يمكنك تنزيل الملف بدلًا من ذلك.'));

  async function insertSlides(base64) {
    if (!inPpt) throw outside();
    if (!supports('PowerPointApi', '1.2')) throw new Error(T('إصدار PowerPoint لا يدعم إدراج الشرائح. استعمل «تنزيل pptx» ثم: شريحة جديدة ← إعادة استخدام الشرائح.'));
    await root.PowerPoint.run(async context => {
      const slides = context.presentation.slides;
      slides.load('items');
      await context.sync();
      const options = { formatting: 'KeepSourceFormatting' };
      if (slides.items.length) options.targetSlideId = slides.items[slides.items.length - 1].id; /* بعد آخر شريحة */
      context.presentation.insertSlidesFromBase64(base64, options);
      await context.sync();
    });
  }

  /* صورة على الشريحة الحالية؛ الأبعاد بالنقاط */
  function insertImage(dataUrl, width, height) {
    if (!inPpt) return Promise.reject(outside());
    return new Promise((resolve, reject) => {
      root.Office.context.document.setSelectedDataAsync(
        dataUrl.split(',')[1],
        { coercionType: root.Office.CoercionType.Image, imageWidth: width, imageHeight: height },
        r => r.status === root.Office.AsyncResultStatus.Succeeded ? resolve() : reject(new Error(T('تعذر الإدراج:') + ' ' + r.error.message + ' — ' + T('حدّد شريحة ثم أعد المحاولة.')))
      );
    });
  }

  function exportPdf() {
    if (!inPpt) return Promise.reject(outside());
    const Office = root.Office;
    const fail = r => new Error(T('تعذر التصدير:') + ' ' + (r.error && r.error.message) + ' — ' + T('استعمل: ملف ← تصدير ← PDF.'));
    return new Promise((resolve, reject) => {
      Office.context.document.getFileAsync(Office.FileType.Pdf, { sliceSize: 65536 }, res => {
        if (res.status !== Office.AsyncResultStatus.Succeeded) return reject(fail(res));
        const file = res.value, parts = [];
        const next = i => file.getSliceAsync(i, s => {
          if (s.status !== Office.AsyncResultStatus.Succeeded) return file.closeAsync(() => reject(fail(s)));
          parts.push(new Uint8Array(s.value.data));
          if (i + 1 < file.sliceCount) next(i + 1);
          else file.closeAsync(() => resolve(new Blob(parts, { type: 'application/pdf' })));
        });
        next(0);
      });
    });
  }

  root.KOffice = { ready, insertSlides, insertImage, exportPdf, get inPowerPoint() { return inPpt; } };
})(window);
