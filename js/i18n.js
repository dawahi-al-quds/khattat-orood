/* اللغة: الصفحة التي تحمل lang="en" تعمل بالإنجليزية. T(نص عربي) يعيد مقابله. */
(function (root) {
  'use strict';
  const EN = !!root.document && root.document.documentElement.lang === 'en';
  const D = {
    /* الواجهة */
    'خطّاط العروض': 'Slides Writer',
    'خطّاط العروض — إعداد وتطوير: أ. عبد عمار': 'Slides Writer — by Abd Ammar',
    'إعداد وتطوير: أ. عبد عمار': 'Created by Abd Ammar',
    'الدرس': 'Lesson', 'المعادلات': 'Equations', 'الرسوم': 'Figures', 'الوسائط': 'Media', 'أدوات الصف': 'Class tools',
    '١. الدرس': '1. Lesson', 'الصف': 'Grade', 'من المكتبة': 'From library', 'عنوان الدرس': 'Lesson title', 'اكتب العنوان': 'Type a title',
    'المعلم/ة': 'Teacher', 'المدرسة': 'School', 'التاريخ': 'Date', 'اختياري': 'Optional',
    'أي درس آخر غير الموجود في المكتبة': 'Any other lesson',
    'اكتب العنوان والصف أعلاه، ثم: ١) انسخ الطلب. ٢) الصقه في أي مساعد ذكي. ٣) الصق رده هنا واعتمده. راجع المحتوى قبل التدريس.': 'Set the title and grade above, then: 1) copy the request, 2) paste it into any AI assistant, 3) paste the reply here. Review it before teaching.',
    '١. انسخ طلب الدرس': '1. Copy the lesson request', 'رد المساعد': 'Assistant reply', 'الصق الرد هنا': 'Paste the reply here', '٢. اعتمد المحتوى': '2. Use this content',
    'نص الطلب': 'Request text',
    '٢. المحتوى': '2. Content', 'تعديل محتوى الدرس': 'Edit lesson content',
    'الأقسام بين [ ]. المعادلة في سطر يبدأ بـ «معادلة:». الإجابة بعد «::». الخيار الصحيح يبدأ بـ «*».': 'Sections are in [ ]. An equation line starts with "Eq:". Answers follow "::". The correct choice starts with "*".',
    'استعادة محتوى المكتبة': 'Restore library content',
    '٣. القالب': '3. Theme', 'التصميم': 'Layout', '٤. البناء': '4. Build',
    'ابنِ العرض في PowerPoint': 'Build in PowerPoint', 'تنزيل pptx': 'Download pptx', 'تنزيل قالب potx': 'Download potx template', 'تصدير PDF': 'Export PDF',
    'قوالبي المحفوظة': 'My saved lessons', 'حفظ الدرس الحالي': 'Save this lesson', 'تصدير نسخة احتياطية': 'Export backup', 'استيراد': 'Import',
    'محرر المعادلات العربي': 'Equation editor', 'المعادلة': 'Equation', 'اللون': 'Color', 'الحجم': 'Size', 'صغير': 'Small', 'متوسط': 'Medium', 'كبير': 'Large',
    'إدراج في الشريحة الحالية': 'Insert on current slide', 'شريحة جديدة': 'New slide', 'تنزيل PNG': 'Download PNG', 'قوانين الصف': 'Grade formulas',
    'الرسوم الهندسية': 'Geometry figures', 'نوع الرسم': 'Figure type', 'إدراج (أشكال قابلة للتعديل)': 'Insert (editable shapes)', 'إدراج صورة في الشريحة الحالية': 'Insert as picture',
    'صورة أو فيديو أو صوت': 'Picture, video or audio', 'اختر ملفًا (حتى ٣٠ ميغابايت)': 'Choose a file (up to 30 MB)',
    'صورة في الشريحة الحالية': 'Picture on current slide', 'في شريحة جديدة': 'On a new slide',
    'الفيديو والصوت يُدرجان في شريحة جديدة. إن لم يشتغل الملف بعد الإدراج فاستعمل: إدراج ← فيديو/صوت من PowerPoint.': 'Video and audio go on a new slide. If a file does not play, use Insert > Video/Audio in PowerPoint.',
    'هذه اللوحة تختفي أثناء «عرض الشرائح». للعمل أثناء العرض أضف إضافة «أدوات الصف» على شريحة (manifest-tools.xml) أو افتح': 'This pane is hidden during Slide Show. Add the class-tools add-in to a slide (manifest-tools-en.xml) or open',
    'في نافذة.': 'in a window.',
    'تثبيت التطبيق على الجهاز': 'Install the app',
    /* رسائل */
    'جارٍ العمل…': 'Working…', 'تم.': 'Done.',
    'محتوى جاهز. راجعه وطابقه مع الكتاب المقرر قبل التدريس.': 'Ready-made content. Check it against your textbook before teaching.',
    'لا يوجد محتوى جاهز لهذا العنوان: سيُبنى هيكل تملؤه من «تعديل محتوى الدرس».': 'No ready content for this title: an outline is built for you to fill in.',
    'عنوان آخر…': 'Another title…', 'اكتب عنوان الدرس أولًا.': 'Type the lesson title first.',
    'الشرائح': 'Slides', 'تنبيه: أسطر لم تُفهم:': 'Note: lines not understood:',
    'فُتح قالب محفوظ.': 'Saved lesson opened.', 'فتح': 'Open', 'حذف': 'Delete', 'تأكيد الحذف': 'Confirm delete', 'لا توجد قوالب محفوظة بعد.': 'Nothing saved yet.',
    'معاينة المعادلة': 'Equation preview', 'استعمال': 'Use', 'لا توجد قوانين لهذا الصف.': 'No formulas for this grade.',
    'تعذر تحويل الرسم إلى صورة': 'Could not turn the figure into a picture', 'اختر ملفًا أولًا.': 'Choose a file first.', 'الملف أكبر من ٣٠ ميغابايت.': 'The file is larger than 30 MB.',
    'نوع غير مدعوم. المدعوم: PNG، JPG، GIF، MP4، MP3، M4A، WAV.': 'Unsupported type. Use PNG, JPG, GIF, MP4, MP3, M4A or WAV.',
    'تعذرت قراءة الملف.': 'Could not read the file.', 'الصورة تالفة.': 'The picture is damaged.',
    'صورة': 'Picture', 'شاهد ثم ناقش': 'Watch and discuss', 'استمع': 'Listen',
    'نُسخ الطلب. الصقه في المساعد الذكي.': 'Request copied. Paste it into the assistant.', 'حدّد النص الظاهر في المربع وانسخه يدويًا.': 'Select the text in the box and copy it.',
    'الرد ناقص أو بصيغة أخرى. الأقسام المفقودة:': 'The reply is incomplete or in another format. Missing:', 'معادلة لم تُفهم:': 'Equation not understood:',
    'محتوى من مساعد ذكي: راجعه قبل التدريس.': 'AI-written content: review it before teaching.', 'اعتُمد المحتوى. اضغط «ابنِ العرض».': 'Content applied. Now build the deck.',
    'استُعيد محتوى المكتبة.': 'Library content restored.',
    'هذا الزر يعمل داخل PowerPoint. استعمل «تنزيل pptx».': 'This button works inside PowerPoint. Use "Download pptx".',
    'أُضيفت الشرائح بعد آخر شريحة:': 'Slides added after the last slide:', 'جُهّز ملف العرض. عدد الشرائح:': 'Deck ready. Slides:', 'جُهّز القالب.': 'Template ready.',
    'العرض': 'Presentation', 'جُهّز PDF للعرض المفتوح كاملًا. إن لم يظهر التنزيل: ملف ← تصدير ← PDF.': 'PDF of the open presentation is ready. If nothing downloads: File > Export > PDF.',
    'تعذر الحفظ على هذا الجهاز.': 'Could not save on this device.', 'حُفظ القالب على هذا الجهاز.': 'Saved on this device.', 'لا توجد قوالب لتصديرها.': 'Nothing to export.', 'صُدّرت القوالب.': 'Backup exported.',
    'استُوردت القوالب:': 'Imported:', 'ملف القوالب غير صالح.': 'Invalid backup file.', 'فُتح القالب.': 'Opened.', 'حُذف القالب.': 'Deleted.',
    'أُدرجت المعادلة.': 'Equation inserted.', 'معادلة': 'Equation', 'أُضيفت شريحة المعادلة.': 'Equation slide added.', 'جُهّزت الصورة.': 'Picture ready.',
    'أُضيفت شريحة الرسم. عناصره أشكال يمكنك تعديلها.': 'Figure slide added. Its parts are editable shapes.', 'أُدرج الرسم.': 'Figure inserted.', 'جُهّز الملف.': 'File ready.',
    'الملف جاهز.': 'File ready.', 'الفيديو والصوت يُدرجان في شريحة جديدة.': 'Video and audio go on a new slide.', 'أُدرجت الصورة.': 'Picture inserted.', 'أُضيفت الشريحة.': 'Slide added.',
    'وضع المتصفح: نزّل الملف وافتحه في PowerPoint.': 'Web app: download the file and open it in PowerPoint.',
    'هذا الزر يعمل داخل PowerPoint. يمكنك تنزيل الملف بدلًا من ذلك.': 'This button works inside PowerPoint. Download the file instead.',
    'إصدار PowerPoint لا يدعم إدراج الشرائح. استعمل «تنزيل pptx» ثم: شريحة جديدة ← إعادة استخدام الشرائح.': 'This PowerPoint cannot insert slides. Download the pptx, then use New Slide > Reuse Slides.',
    'تعذر الإدراج:': 'Insert failed:', 'حدّد شريحة ثم أعد المحاولة.': 'Select a slide and try again.', 'تعذر التصدير:': 'Export failed:', 'استعمل: ملف ← تصدير ← PDF.': 'Use File > Export > PDF.',
    /* المحرر والرسوم */
    'قوس إغلاق زائد': 'Extra closing bracket', 'ينقص قوس إغلاق': 'Missing closing bracket', 'عدد المدخلات غير صحيح في': 'Wrong number of inputs in',
    'المعادلة غير مكتملة': 'Incomplete equation', 'رمز في غير موضعه': 'Misplaced symbol', 'اكتب معادلة أولًا': 'Write an equation first',
    'مثلث': 'Triangle', 'دائرة': 'Circle', 'زاوية': 'Angle', 'مستقيم الأعداد': 'Number line', 'المستوى الإحداثي': 'Coordinate plane', 'رسم اقتران': 'Function graph', 'رسم': 'Figure',
    'القاعدة ب جـ': 'Base BC', 'الضلع أ جـ': 'Side AC', 'الضلع أ ب': 'Side AB', 'نصف القطر': 'Radius', 'الوحدة': 'Unit', 'رسم القطر (نعم/لا)': 'Show diameter (yes/no)',
    'قياس الزاوية (١–٣٥٩)': 'Angle measure (1–359)', 'من': 'From', 'إلى': 'To', 'نقاط مميزة (بفواصل)': 'Marked points (comma separated)',
    'مدى المحاور': 'Axis range', 'نقاط: س،ص ؛ س،ص': 'Points: x,y ; x,y', 'وصل النقاط (نعم/لا)': 'Join points (yes/no)', 'اتجاه س الموجب (يمين/يسار)': 'Positive x direction (right/left)', 'ق(س) =': 'f(x) =',
    'أدخل أطوالًا موجبة': 'Enter positive lengths', 'هذه الأطوال لا تكوّن مثلثًا (متباينة المثلث)': 'These lengths do not make a triangle (triangle inequality)',
    'أدخل نصف قطر موجبًا': 'Enter a positive radius', 'القياس بين ١ و٣٥٩': 'Measure must be between 1 and 359',
    'أدخل عددين صحيحين، والفرق بينهما من ١ إلى ٣٠': 'Enter two integers 1 to 30 apart', 'النقاط المميزة يجب أن تقع ضمن المجال': 'Marked points must be inside the range',
    'اكتب كل نقطة هكذا: س،ص ضمن مدى المحاور': 'Write each point as x,y inside the axis range', 'مدى المحاور من ٢ إلى ٥٠': 'Axis range is 2 to 50',
    'لا يظهر الاقتران ضمن هذا المدى': 'The function is not visible in this range', 'ينقص قوس في الاقتران': 'Missing bracket in the function', 'اكتب قوسًا بعد': 'Put a bracket after',
    'تعذر فهم الاقتران. مثال: س^٢ - ٤': 'Function not understood. Example: x^2 - 4', 'تعذر فهم الاقتران. مثال: ٢س + ١': 'Function not understood. Example: 2x + 1', 'نوع رسم غير معروف': 'Unknown figure',
    'حادة': 'Acute angle', 'قائمة': 'Right angle', 'منفرجة': 'Obtuse angle', 'مستقيمة': 'Straight angle', 'منعكسة': 'Reflex angle',
    /* الشرائح */
    'زيتوني': 'Olive', 'أزرق البحر': 'Sea blue', 'تطريز': 'Tatreez', 'برتقال يافا': 'Jaffa orange', 'بنفسجي': 'Violet', 'السبورة (داكن)': 'Chalkboard (dark)',
    'ترويسة علوية': 'Top header', 'شريط جانبي': 'Side bar', 'إطار': 'Frame',
    'العنوان': 'Title', 'الرياضيات — الصف': 'Mathematics — Grade', 'المعلم/ة:': 'Teacher:', 'المدرسة:': 'School:', 'التاريخ:': 'Date:',
    'أهداف الدرس': 'Lesson objectives', 'تمهيد: موقف حياتي': 'Warm-up: a real-life situation', 'شرح المفاهيم خطوة خطوة': 'Concepts step by step', 'مثال': 'Example',
    'اختر الإجابة الصحيحة': 'Choose the correct answer', 'أكمل الفراغ': 'Fill in the blank', 'الإجابة:': 'Answer:', 'صح أم خطأ': 'True or false', '✓ صح': '✓ True', '✗ خطأ': '✗ False',
    'نشاط جماعي': 'Group activity', 'نشاط فردي': 'Individual activity', 'التقويم الختامي': 'Final assessment', 'الواجب البيتي': 'Homework', 'الختام': 'Closing', 'شكرًا لكم': 'Thank you',
    'المدة': 'Time', 'دقائق — انقر لبدء العدّ': 'minutes — click to start', '(تابع)': '(cont.)', 'معادلة:': 'Equation:',
    /* الموشن والمفاتيح */
    '٣. قوالب الموشن جرافيك': '3. Motion graphics templates', 'المعاينة هنا تقريبية. الحركة الفعلية تظهر في «عرض الشرائح».': 'This preview is approximate. The real motion plays in Slide Show.', 'الألوان': 'Colors',
    'انسياب': 'Flow', 'ديناميكي': 'Dynamic', 'هندسي': 'Geometric', 'سينمائي': 'Cinematic', 'سبورة حيّة': 'Live chalkboard', 'مرح': 'Playful', 'بلا حركة': 'No motion',
    '▶ يمين': '▶ Right', '◀ يسار': '◀ Left', 'الخانة التالية': 'Next box', '⌫ حذف': '⌫ Delete', '🗑 مسح الكل': '🗑 Clear all',
    /* أدوات الصف */
    'مؤقّت النشاط': 'Activity timer', 'د': 'min', 'ابدأ': 'Start', 'إيقاف مؤقت': 'Pause', 'إعادة': 'Reset',
    'عدّاد النقاط': 'Scoreboard', 'إضافة فريق': 'Add team', 'تصفير النقاط': 'Zero scores', 'اختيار طالب عشوائي': 'Random student picker',
    'أسماء الطلبة (اسم في كل سطر)': 'Student names (one per line)', 'اختر طالبًا': 'Pick a student', 'جولة جديدة': 'New round',
    'الفريق الأول': 'Team 1', 'الفريق الثاني': 'Team 2', 'فريق': 'Team', 'اسم الفريق': 'Team name', 'إنقاص': 'Minus', 'زيادة': 'Plus', 'حذف الفريق': 'Remove team',
    'اكتب الأسماء أولًا': 'Type the names first', 'المتبقي في الجولة:': 'Left in this round:'
  };
  const T = s => (EN && Object.prototype.hasOwnProperty.call(D, s) ? D[s] : s);
  /* ترجمة نصوص الصفحة الثابتة */
  function page(doc) {
    if (!EN) return;
    const tr = v => { const k = v.trim(); return T(k) === k ? v : v.replace(k, T(k)); };
    const walk = doc.createTreeWalker(doc.body, 4);
    let n;
    while ((n = walk.nextNode())) if (!/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) n.nodeValue = tr(n.nodeValue);
    doc.querySelectorAll('[placeholder],[aria-label],[alt]').forEach(el => ['placeholder', 'aria-label', 'alt'].forEach(a => { if (el.hasAttribute(a)) el.setAttribute(a, T(el.getAttribute(a))); }));
    doc.title = tr(doc.title.split(' — ')[0]) + ' — by Abd Ammar';
  }
  root.KI18n = { EN, T, page, dict: D };
})(typeof window !== 'undefined' ? window : globalThis);
