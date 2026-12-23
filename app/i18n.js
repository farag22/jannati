// Spanish (and Arabic) interface strings. The Arabic source text is the key,
// so any screen that renders Arabic chrome gets translated in one pass.
import { store } from './store.js';

const DICT = {
  // ---------- shell / nav ----------
  'جنتي': 'Jannati',
  'قرآن • حديث • أذكار': 'Corán • Hadices • Dhikr',
  'الرئيسية': 'Inicio',
  'القرآن': 'Corán',
  'المواقيت': 'Horarios',
  'الحديث': 'Hadices',
  'الأذكار': 'Dhikr',
  'الإعدادات': 'Ajustes',
  'الاستغفار': 'Istighfar',
  'التحميلات': 'Descargas',
  'التنقل': 'Navegación',
  'رجوع': 'Volver',
  'إغلاق': 'Cerrar',
  'تم': 'Listo',
  'التالي': 'Siguiente',
  'السابق': 'Anterior',
  'الكل': 'Todo',
  'مميز': 'Destacado',
  'حذف': 'Borrar',
  'تغيير': 'Cambiar',
  'تفعيل': 'Activar',
  'مفعّل': 'Activado',
  'غير مفعّل': 'Desactivado',
  'إصلاح': 'Corregir',
  'متصل': 'En línea',
  'عاد الاتصال': 'Conexión restaurada',
  'بدون نت': 'Sin conexión',
  'أنت الآن بدون إنترنت — السور المحفوظة تعمل': 'Sin conexión: las suras guardadas siguen funcionando',
  'يعمل بدون إنترنت': 'Funciona sin conexión',

  // ---------- home ----------
  'آية اليوم': 'Verso del día',
  'آية اليوم —': 'Verso del día —',
  'آية': 'verso',
  'الآية': 'Verso',
  'اقرأ السورة': 'Leer la sura',
  'أذكار اليوم': 'Dhikr de hoy',
  'أكمل من حيث توقفت': 'Continúa donde lo dejaste',
  'اضغط للمتابعة': 'Toca para continuar',
  'تشغيل': 'Reproducir',
  'ابدأ من هنا': 'Empieza aquí',
  'القرآن الكريم': 'El Sagrado Corán',
  '١١٤ سورة • كل المشايخ': '114 suras • todos los recitadores',
  'الأحاديث الصحيحة': 'Hadices auténticos',
  'مواقيت الصلاة': 'Horarios de oración',
  'والقبلة والتاريخ الهجري': 'Qibla y calendario hijri',
  'عدّادك اليومي والإجمالي': 'Tu contador diario y total',
  'محفوظة': 'Guardadas',
  'ابحث في القرآن': 'Buscar en el Corán',
  'كل آية في المصحف — ٦٢٣٦ آية': 'Todos los versos del Corán — 6236',
  'القارئ الحالي': 'Recitador actual',
  'أذكار سريعة': 'Dhikr rápido',
  'الصلاة القادمة': 'Próxima oración',
  'فجر الغد': 'Fajr de mañana',
  'الأذان': 'Adhan',
  'أضف «جنتي» إلى شاشة هاتفك ليفتح كتطبيق مستقل ويعمل بدون إنترنت': 'Añade «Jannati» a tu pantalla de inicio para abrirlo como app y usarlo sin conexión',
  'تثبيت التطبيق': 'Instalar la app',
  'من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية» — التطبيق يثبّت نفسه من هناك': 'En el menú del navegador elige «Añadir a pantalla de inicio»: la app se instala desde ahí',
  'صباح الخير': 'Buenos días',
  'طاب مساؤك': 'Buenas tardes',
  'مساء الخير': 'Buenas noches',
  'تم بحمد الله': 'Completado, alhamdulillah',

  // ---------- quran ----------
  'اختر القارئ': 'Elegir recitador',
  'اختيار القارئ': 'Elegir recitador',
  'ابحث باسم الشيخ أو الرواية': 'Buscar por recitador o riwaya',
  'رواية كاملة': 'riwaya completa',
  'رواية': 'riwaya',
  'حفص عن عاصم': 'Hafs de Asim',
  'كل المشايخ': 'Todos los recitadores',
  'لا يوجد قارئ بهذا الاسم': 'Ningún recitador con ese nombre',
  'ابحث باسم السورة أو رقمها': 'Busca la sura por nombre o número',
  'لا توجد سورة بهذا الاسم': 'No hay ninguna sura con ese nombre',
  'مكية': 'Mequí',
  'مدنية': 'Medinense',
  'سورة': 'Sura',
  'سجدة': 'Sajda',
  'تحميل': 'Descargar',
  'تحميل السورة': 'Descargar la sura',
  'محفوظة على جهازك — تعمل بدون إنترنت': 'Guardada en tu dispositivo: funciona sin conexión',
  'بدون إنترنت — هذه السورة غير محفوظة': 'Sin conexión: esta sura no está guardada',
  'أنت بدون اتصال وهذه السورة غير محفوظة.': 'Estás sin conexión y esta sura no está guardada.',
  'السورة محفوظة بالفعل': 'La sura ya está guardada',
  'السورة محفوظة بالفعل — اضغط مطولًا لحذفها': 'La sura ya está guardada: mantén pulsado para borrarla',
  'تم حفظ السورة': 'Sura guardada',
  'تم حفظ السورة للاستخدام بدون إنترنت': 'Sura guardada para uso sin conexión',
  'جارٍ تحميل السورة…': 'Cargando la sura…',
  'جارٍ التحميل…': 'Cargando…',
  'جارٍ التحميل… قد يستغرق دقيقة': 'Cargando… puede tardar un minuto',
  'جارٍ الإيقاف…': 'Deteniendo…',
  'تعذر التحميل': 'No se pudo cargar',
  'تعذر التحميل — حاول مرة أخرى': 'No se pudo cargar. Inténtalo de nuevo.',
  'تعذر تحميل السورة': 'No se pudo cargar la sura',
  'تعذر عرض الصفحة': 'No se pudo mostrar la página',
  'حاول مرة أخرى': 'Inténtalo de nuevo',
  'حاول مرة أخرى.': 'Inténtalo de nuevo.',
  'تعذر التشغيل — تحقق من الاتصال': 'No se pudo reproducir: revisa la conexión',
  'تعذر التشغيل — تحقق من الاتصال أو حمّل السورة': 'No se pudo reproducir: revisa la conexión o descarga la sura',
  'تعذر التشغيل — جرّب تحميل السورة': 'No se pudo reproducir: prueba a descargar la sura',
  'لا يوجد اتصال — التحميل يحتاج إنترنت': 'Sin conexión: la descarga necesita internet',
  'فتح السورة': 'Abrir la sura',
  'اختر المدينة': 'Elegir ciudad',
  'الصلاة': 'Oración',
  'مشاركة الآية': 'Compartir el verso',
  'تفسير الآية': 'Tafsir del verso',
  'تفسير الميسر': 'Tafsir al-Muyassar',
  'تفسير ابن كثير': 'Tafsir Ibn Kathir',
  'الميسر': 'Muyassar',
  'ابن كثير': 'Ibn Kathir',
  'التفسير الافتراضي': 'Tafsir por defecto',
  'تم اختيار التفسير الافتراضي': 'Tafsir por defecto guardado',
  'لا يوجد نص تفسير لهذه الآية في هذا المصدر': 'Este tafsir no tiene texto para este verso',
  'تعذر تحميل التفسير — يحتاج اتصالًا في أول مرة فقط': 'No se pudo cargar el tafsir: solo necesita conexión la primera vez',
  'تم حفظ الصورة': 'Imagen guardada',
  'تعذر إنشاء الصورة': 'No se pudo crear la imagen',
  'تم فتح المشاركة': 'Compartir abierto',
  'أُلغيت المشاركة': 'Compartir cancelado',

  // ---------- search ----------
  'بحث في القرآن': 'Buscar en el Corán',
  'بحث في كل آيات القرآن': 'Buscar en todos los versos',
  'اكتب كلمة أو جزءًا من آية': 'Escribe una palabra o parte de un verso',
  'اكتب كلمة للبحث في كل آيات المصحف': 'Escribe una palabra para buscar en todo el Corán',
  'اكتب حرفين على الأقل': 'Escribe al menos dos letras',
  'لا توجد آية بهذه الكلمات': 'Ningún verso con esas palabras',
  'تعذر تحميل فهرس البحث': 'No se pudo cargar el índice de búsqueda',
  'تظهر أول ٨٠ نتيجة — جرّب كلمات أدق': 'Se muestran los primeros 80 resultados: prueba palabras más precisas',
  '٦٢٣٦ آية — البحث يعمل بدون إنترنت': '6236 versos — la búsqueda funciona sin conexión',

  // ---------- hadith ----------
  'الكتاب كامل': 'Libro completo',
  'الكتاب غير موجود': 'Libro no encontrado',
  'الباب غير موجود': 'Capítulo no encontrado',
  'تعذر تحميل الباب': 'No se pudo cargar el capítulo',
  'هذا الباب غير محفوظ بعد.': 'Este capítulo aún no está guardado.',
  'صحيح': 'Auténtico',
  'حسن': 'Bueno',
  'متفق عليه': 'Acordado',
  'صحيح الإسناد': 'Cadena auténtica',
  'حسن صحيح': 'Bueno auténtico',
  'كتب': 'libros',
  'حديث': 'hadiz',
  'حديثًا': 'hadices',
  'باب': 'capítulo',
  'بابًا': 'capítulos',
  'باب حديث': 'Capítulo de hadices',
  'رواه أبو داود والترمذي': 'Narrado por Abu Dawud y al-Tirmidhi',

  // ---------- adhkar ----------
  'الأذكار — حصن المسلم': 'Dhikr — Fortaleza del musulmán',
  'من حصن المسلم': 'De Fortaleza del musulmán',
  'بابًا من حصن المسلم': 'capítulos de Fortaleza del musulmán',
  'باب أذكار': 'Capítulo de dhikr',

  // ---------- prayer ----------
  'الفجر': 'Fajr',
  'الشروق': 'Amanecer',
  'الظهر': 'Dhuhr',
  'العصر': 'Asr',
  'المغرب': 'Maghrib',
  'العشاء': 'Isha',
  'الفجر (غدًا)': 'Fajr (mañana)',
  'القبلة': 'Qibla',
  'اتجاه الكعبة من موقعك': 'Dirección de la Kaaba desde tu posición',
  'من الشمال': 'desde el norte',
  'تفعيل البوصلة الحية': 'Activar brújula en vivo',
  'البوصلة تعمل — حرّك الهاتف': 'Brújula activa: mueve el teléfono',
  'البوصلة غير متاحة على هذا الجهاز — استخدم الرقم': 'Brújula no disponible en este dispositivo: usa el número',
  'لم يُسمح باستخدام البوصلة — استخدم الرقم': 'Brújula no permitida: usa el número',
  'تُحسب على جهازك بدون إنترنت': 'Se calcula en tu dispositivo, sin conexión',
  'اختر مدينتك مرة واحدة، أو استخدم موقعك الحالي. الحساب كله يتم داخل التطبيق ولا يرسل موقعك لأي جهة': 'Elige tu ciudad una vez o usa tu ubicación. Todo se calcula dentro de la app y tu ubicación no se envía a nadie.',
  'اختيار الدولة والمدينة': 'Elegir país y ciudad',
  'استخدام موقعي': 'Usar mi ubicación',
  'موقعي': 'Mi ubicación',
  'جارٍ تحديد موقعك…': 'Obteniendo tu ubicación…',
  'الجهاز لا يدعم تحديد الموقع': 'Este dispositivo no admite ubicación',
  'تعذر تحديد الموقع — اختر المدينة يدويًا': 'No se pudo obtener la ubicación: elige la ciudad manualmente',
  'ابحث باسم المدينة أو الدولة': 'Busca por ciudad o país',
  'لا مدينة بهذا الاسم': 'Ninguna ciudad con ese nombre',
  'تظهر أول ٢٠٠ مدينة — اكتب حروفًا أكثر': 'Se muestran las primeras 200 ciudades: escribe más letras',
  'مدينة — البحث يعمل بدون إنترنت': 'ciudades — la búsqueda funciona sin conexión',
  'طريقة الحساب': 'Método de cálculo',
  'رابطة العالم الإسلامي': 'Liga Mundial Islámica',
  'الهيئة المصرية العامة للمساحة': 'Autoridad Egipcia de Topografía',
  'أم القرى (مكة)': 'Umm al-Qura (La Meca)',
  'جامعة العلوم الإسلامية بكراتشي': 'Universidad de Ciencias Islámicas de Karachi',
  'تُحسب المواقيت فلكيًا على الجهاز، والمقارنة مع مرجع خارجي أعطت فروقًا أقل من دقيقة. طريقة العصر: الجمهور (الشافعي)': 'Los horarios se calculan astronómicamente en el dispositivo y difieren menos de un minuto de una referencia externa. Asr: mayoría (Shafií).',
  'مواقيت الصلاة والأذان': 'Horarios de oración y adhan',
  'اختر مدينتك مرة واحدة — بدون إنترنت': 'Elige tu ciudad una vez — sin conexión',

  // ---------- adhan ----------
  'تشغيل الأذان عند دخول الوقت': 'Reproducir el adhan al entrar la oración',
  'سيُشغَّل الأذان عند دخول الوقت': 'El adhan sonará al entrar la oración',
  'تم إيقاف الأذان': 'Adhan desactivado',
  'إيقاف الصوت': 'Detener el sonido',
  'تم إيقاف الصوت': 'Sonido detenido',
  'حفظ بدون نت': 'Guardar sin conexión',
  'كل اسم مرة واحدة': 'cada nombre una vez',
  'مؤذنًا': 'muecines',
  'صوت واحد في المرة': 'Un sonido a la vez',
  'صوت واحد في المرة: أي تشغيل جديد يوقف اللي شغال فورًا': 'Un sonido a la vez: cualquier reproducción nueva detiene la anterior',
  'صوت واحد في المرة: تشغيل أي صوت يوقف اللي قبله، والخروج من الشاشة يوقفه': 'Un sonido a la vez: reproducir uno detiene el anterior, y salir de la pantalla lo detiene.',
  'اختر صوتًا أولًا': 'Elige un sonido primero',
  'تجربة': 'Probar',
  'تجربة أذان': 'Probar adhan',
  'جارٍ حفظ الأذان…': 'Guardando el adhan…',
  'جارٍ حفظ الأذان على الجهاز…': 'Guardando el adhan en el dispositivo…',
  'تم حفظ الأذان — يعمل بدون إنترنت': 'Adhan guardado: funciona sin conexión',
  'تعذر حفظ الأذان': 'No se pudo guardar el adhan',
  'التنزيل يحتاج إنترنت': 'La descarga necesita internet',
  'كل صوت جُرّب وتأكد أنه يعمل قبل إدراجه': 'Cada sonido se probó y se verificó antes de añadirlo',
  'حالة الأذان على الجهاز': 'Estado del adhan en el dispositivo',
  'فحص حقيقي': 'Comprobación real',
  'جارٍ الفحص…': 'Comprobando…',
  'تعذر قراءة حالة الجهاز': 'No se pudo leer el estado del dispositivo',
  'إذن المنبهات الدقيقة': 'Permiso de alarmas exactas',
  'إذن الإشعارات': 'Permiso de notificaciones',
  'مستثنى من توفير البطارية': 'Excluida del ahorro de batería',
  'آخر منبه': 'Última alarma',
  'لا يوجد منبه اشتغل بعد': 'Todavía no ha sonado ninguna alarma',
  'المنبهات القادمة': 'Próximas alarmas',
  'المنبه اشتغل والخدمة بدأت': 'La alarma sonó y el servicio arrancó',
  'المنبه اشتغل لكن النظام منع تشغيل الصوت': 'La alarma sonó pero el sistema bloqueó el audio',
  'المنبه وصل': 'La alarma llegó',
  'جرّب الأذان بعد دقيقة': 'Probar el adhan en un minuto',
  'التجربة بتمشي على نفس مسار المنبه الحقيقي — بعد دقيقة قفل الشاشة أو سيب التطبيق وانتظر': 'La prueba usa el mismo camino que una alarma real: bloquea la pantalla o sal de la app y espera un minuto.',
  'اتظبط منبه بعد دقيقة. اقفل الشاشة وانتظر — لو سمعت الأذان يبقى كل حاجة سليمة': 'Alarma puesta para dentro de un minuto. Bloquea la pantalla y espera: si oyes el adhan, todo funciona.',
  'تم ضبط منبه تجربة بعد دقيقة': 'Alarma de prueba puesta para dentro de un minuto',
  'التجربة تعمل داخل التطبيق فقط': 'La prueba solo funciona dentro de la app',
  'تم طلب الإذن من النظام': 'Permiso solicitado al sistema',
  'دقيقة': 'minuto',
  'حان وقت صلاة': 'Es la hora de',
  'تجربة أذان ': 'Prueba de adhan ',

  // ---------- notifications ----------
  'الإشعارات': 'Notificaciones',
  'إشعار عند دخول وقت الصلاة': 'Aviso al entrar la oración',
  'تذكير الورد اليومي': 'Recordatorio del wird diario',
  'تفعيل إذن الإشعارات': 'Activar permiso de notificaciones',
  'تم تفعيل الإشعارات': 'Notificaciones activadas',
  'تم ضبط تذكير الورد': 'Recordatorio del wird guardado',
  'الإشعارات مرفوضة من إعدادات النظام. افتح إعدادات الموقع/التطبيق في المتصفح واسمح بالإشعارات.': 'Notificaciones rechazadas en el sistema. Ábrelas en los ajustes del navegador o de la app y permítelas.',
  'الإشعارات مسموحة. ستصل الإشعارات والأذان طالما التطبيق مفتوح؛ بعض الأنظمة تسمح بها وهي مغلقة، وكثير منها لا يسمح — لا أعدك بما لا يضمنه النظام.': 'Notificaciones permitidas. Llegan mientras la app está abierta; algunos sistemas las permiten cerrada y otros no, así que no prometo lo que el sistema no garantiza.',
  'لم يُطلب الإذن بعد. الأذان يحتاج أن يكون التطبيق مفتوحًا على الأقل.': 'Aún no se pidió permiso. El adhan necesita al menos la app abierta.',
  'وردك اليومي': 'Tu wird diario',
  'لم يفت الوقت — افتح جنتي واقرأ وردك من القرآن والأذكار.': 'Aún hay tiempo: abre Jannati y lee tu wird del Corán y del dhikr.',

  // ---------- istighfar ----------
  'عدّادك محفوظ على جهازك': 'Tu contador se guarda en tu dispositivo',
  'اليوم': 'Hoy',
  'الإجمالي منذ البداية': 'Total desde el principio',
  'تصفير عدّاد اليوم': 'Reiniciar el contador de hoy',
  'تم تصفير عدّاد اليوم — الإجمالي محفوظ': 'Contador de hoy reiniciado: el total se conserva',
  'صيغ الاستغفار': 'Fórmulas de istighfar',
  'سيد الاستغفار — رواه البخاري': 'Sayyid al-Istighfar — narrado por al-Bujari',
  'مع مصدرها': 'con su fuente',
  'أستغفر الله': 'Astaghfirullah',

  // ---------- downloads / settings / about ----------
  'لا توجد سور محفوظة بعد': 'Aún no hay suras guardadas',
  'افتح أي سورة واضغط «تحميل» لتشتغل بدون إنترنت': 'Abre cualquier sura y pulsa «Descargar» para usarla sin conexión',
  'حذف كل التحميلات': 'Borrar todas las descargas',
  'تم حذف السورة': 'Sura borrada',
  'تم حذف كل التحميلات': 'Todas las descargas borradas',
  'تم إيقاف التحميل بعد': 'Descarga detenida tras',
  'تم تحميل': 'Descargado',
  'تم تحميل كل السور': 'Todas las suras descargadas',
  'تحميل كل السور للقارئ الحالي': 'Descargar todas las suras del recitador actual',
  'سيتم تحميل ١١٤ سورة للقارئ الحالي على الجهاز. قد تحتاج مساحة أكبر من جيجابايت. نكمل؟': 'Se descargarán las 114 suras del recitador actual. Puede necesitar más de un GB. ¿Continuamos?',
  'كل سورة تُحمَّل مرة واحدة وتبقى على الجهاز': 'Cada sura se descarga una vez y queda en el dispositivo',
  'التخزين': 'Almacenamiento',
  'المستخدم على الجهاز': 'Usado en el dispositivo',
  'المتاح': 'Disponible',
  'المعروض': 'Estimado',
  'التطبيق على الشاشة': 'App en pantalla',
  'حجم خط المصحف': 'Tamaño de letra del Corán',
  'صغير': 'Pequeña',
  'عادي': 'Normal',
  'كبير': 'Grande',
  'تم تغيير حجم الخط': 'Tamaño de letra cambiado',
  'تكرار السورة': 'Repetir la sura',
  'تكرار السورة مُفعّل': 'Repetición activada',
  'تم إيقاف التكرار': 'Repetición desactivada',
  'مؤقت النوم': 'Temporizador de sueño',
  'النوم بعد': 'Dormir en',
  'سيتوقف التشغيل بعد': 'La reproducción parará en',
  'تم إلغاء مؤقت النوم': 'Temporizador cancelado',
  'تم الإيقاف': 'Detenido',
  'إيقاف': 'Detener',
  'إيقاف التعلّم': 'Detener el aprendizaje',
  'وضع التعلّم': 'Modo aprendizaje',
  'إشارة': 'Marcador',
  'تمت الإشارة إلى الآية': 'Verso marcado',
  'تم إلغاء الإشارة': 'Marcador quitado',
  'القارئ': 'Recitador',
  'التلاوات —': 'Recitaciones —',
  'الأحاديث —': 'Hadices —',
  'من ١١٤ —': 'de 114 —',
  'المزيد (': 'Más (',
  'متبقٍ)': 'restantes)',
  'عن التطبيق': 'Acerca de',
  'الإصدار ١.٠ — يعمل بدون إنترنت بعد تحميل السور. نصوص القرآن والأحاديث والأذكار كلها محفوظة داخل التطبيق': 'Versión 1.0 — funciona sin conexión tras descargar las suras. Los textos del Corán, los hadices y el dhikr están guardados dentro de la app.',
  'المصادر والرخص': 'Fuentes y licencias',
  'المصادر: نص القرآن برواية حفص عن عاصم (رسم عثماني) من مشروع التنزيل، والتلاوات من': 'Fuentes: el texto coránico en la riwaya de Hafs (grafía uthmani) del Tanzil Project, y las recitaciones de',
  'نص القرآن الكريم لا يُعدَّل، ويُعرض كما ورد من مشروع التنزيل. التلاوات ملك أصحابها وتُبثّ من خوادم': 'El texto del Corán no se modifica y se muestra tal como lo entrega el Tanzil Project. Las recitaciones pertenecen a sus dueños y se emiten desde los servidores de',
  'والأحاديث من مجموعات سنّة.كوم المصنّفة، والأذكار من حصن المسلم. التفاصيل في الإعدادات': 'y los hadices de las colecciones clasificadas de sunnah.com, y el dhikr de Fortaleza del musulmán. Detalles en Ajustes.',
  'المصدر: تسجيلات منشورة على': 'Fuente: grabaciones publicadas en',
  'المجانية': 'Gratis',
  'اللغة': 'Idioma',
  'العربية': 'Árabe',
  'الإسبانية': 'Español',

  // ---------- misc counts ----------
  'الصحيحان كاملان بكل أحاديثهما. والسنن والموطأ مقتصرة على ما حكم المصدر بصحته (صحيح، صحيح الإسناد، حسن صحيح، متفق عليه)، وكل حديث يظهر بحكمه': 'Los dos Sahih están completos. Las Sunan y el Muwatta solo incluyen lo que la fuente calificó como auténtico, y cada hadiz muestra su calificación.',
  'من حصن المسلم': 'De Fortaleza del musulmán',
  'رواية كاملة': 'riwaya completa',

  // ---------- composed / with punctuation ----------
  'مساء الخير — آية اليوم': 'Buenas noches — verso del día',
  'صباح الخير — آية اليوم': 'Buenos días — verso del día',
  'طاب مساؤك — آية اليوم': 'Buenas tardes — verso del día',
  'صوت واحد في المرة: تشغيل أي صوت يوقف اللي قبله، والخروج من الشاشة يوقفه.': 'Un sonido a la vez: reproducir uno detiene el anterior, y salir de la pantalla lo detiene.',
  'تُحسب المواقيت فلكيًا على الجهاز، والمقارنة مع مرجع خارجي أعطت فروقًا أقل من دقيقة. طريقة العصر: الجمهور (الشافعي).': 'Los horarios se calculan astronómicamente en el dispositivo y difieren menos de un minuto de una referencia externa. Asr: mayoría (Shafií).',
  'أضف «جنتي» إلى شاشة هاتفك ليفتح كتطبيق مستقل ويعمل بدون إنترنت.': 'Añade «Jannati» a la pantalla de inicio para abrirlo como app y usarlo sin conexión.',
  'الخصوصية': 'Privacidad',
  'سياسة الخصوصية': 'Política de privacidad',
  'مفيش جمع بيانات — كل حاجة على جهازك': 'Sin recogida de datos: todo en tu dispositivo',
  'قصص الأنبياء الخمسة والعشرون': 'Las historias de los veinticinco profetas',
  'من القرآن والسنة الصحيحة فقط': 'Solo del Corán y la Sunna auténtica',
  'ابحث في القصص…': 'Buscar en las historias…',
  'من القرآن': 'Del Corán',
  'من السنة': 'De la Sunna',
  '‹ كل القصص': '‹ Todas las historias',
  'مفيش نتيجة للبحث ده.': 'No hay resultados para esa búsqueda.',
  'الإصدار 1.8 — يعمل بدون إنترنت بعد تحميل السور. نصوص القرآن والأحاديث والأذكار كلها محفوظة داخل التطبيق.': 'Versión 1.8 — funciona sin conexión tras descargar las suras. Los textos del Corán, los hadices y el dhikr están dentro de la app.',
  'جديد في 1.8: قصص الأنبياء الخمسة والعشرون بمصادرها، وسياسة خصوصية داخل التطبيق، وتحضير للنشر على Google Play.': 'Novedad en 1.8: las historias de los veinticinco profetas con sus fuentes, política de privacidad dentro de la app y preparación para Google Play.',
  'قصص الأنبياء': 'Historias de los profetas',
  'من القرآن والسنة': 'Del Corán y la Sunna',
  'ابحث في القصص…': 'Buscar en las historias…',
  'الإصدار 1.7 — يعمل بدون إنترنت بعد تحميل السور. نصوص القرآن والأحاديث والأذكار كلها محفوظة داخل التطبيق.': 'Versión 1.7 — funciona sin conexión tras descargar las suras. Los textos del Corán, los hadices y el dhikr están dentro de la app.',
  'جديد في 1.7: الأذان — كل صلاة تشغّل أذانها، والفجر بصيغته (الصلاة خير من النوم)، وإشعار الصلاة من غير نغمة زيادة.': 'Novedad en 1.7: el adhan — cada oración suena con su propio adhan, el Fajr con su fórmula (as-salat khayrun min an-nawm) y el aviso sin tono extra.',
  'الإصدار ١.٠ — يعمل بدون إنترنت بعد تحميل السور. نصوص القرآن والأحاديث والأذكار كلها محفوظة داخل التطبيق.': 'Versión 1.0 — funciona sin conexión tras descargar las suras. Los textos del Corán, los hadices y el dhikr están dentro de la app.',
  'لا توجد سور محفوظة بعد.': 'Aún no hay suras guardadas.',
  'افتح أي سورة واضغط «تحميل» لتشتغل بدون إنترنت.': 'Abre cualquier sura y pulsa «Descargar» para usarla sin conexión.',
  'الإشعارات مسموحة. ستصل الإشعارات والأذان طالما التطبيق مفتوح؛ بعض الأنظمة تسمح بها وهي مغلقة، وكثير منها لا يسمح — لا أعدك بما لا يضمنه النظام.': 'Notificaciones permitidas. Llegan mientras la app está abierta; algunos sistemas las permiten cerrada y otros no, así que no prometo lo que el sistema no garantiza.',
  'لم يُطلب الإذن بعد. الأذان يحتاج أن يكون التطبيق مفتوحًا على الأقل.': 'Aún no se pidió permiso. El adhan necesita al menos la app abierta.',
  'الإشعارات مرفوضة من إعدادات النظام. افتح إعدادات الموقع/التطبيق في المتصفح واسمح بالإشعارات.': 'Notificaciones rechazadas en el sistema. Ábrelas en los ajustes y permítelas.',
  'اتظبط منبه بعد دقيقة. اقفل الشاشة وانتظر — لو سمعت الأذان يبقى كل حاجة سليمة.': 'Alarma puesta para dentro de un minuto. Bloquea la pantalla y espera: si oyes el adhan, todo funciona.',
  'التجربة بتمشي على نفس مسار المنبه الحقيقي — بعد دقيقة قفل الشاشة أو سيب التطبيق وانتظر.': 'La prueba usa el mismo camino que una alarma real: bloquea la pantalla o sal de la app y espera un minuto.',
  'المصدر: تسجيلات منشورة على archive.org. كل صوت جُرّب وتأكد أنه يعمل قبل إدراجه.': 'Fuente: grabaciones publicadas en archive.org. Cada sonido se probó y se verificó antes de añadirlo.',
  'الصحيحان كاملان بكل أحاديثهما. والسنن والموطأ مقتصرة على ما حكم المصدر بصحته (صحيح، صحيح الإسناد، حسن صحيح، متفق عليه)، وكل حديث يظهر بحكمه.': 'Los dos Sahih están completos. Las Sunan y el Muwatta solo incluyen lo que la fuente calificó como auténtico, y cada hadiz muestra su calificación.',
  'تُحسب على جهازك بدون إنترنت': 'Se calcula en tu dispositivo, sin conexión',
  'محفوظ على الجهاز': 'Guardado en el dispositivo',
  'الكل': 'Todo',
  'لكل صلاة صوتها': 'Cada oración con su voz',
  'وضع التعلّم': 'Modo aprendizaje',
  'جارٍ تجهيز صوت الآيات…': 'Preparando el audio de los versos…',
  'تعذر تحميل صوت الآيات — تحقق من الاتصال': 'No se pudo cargar el audio: revisa la conexión',
  'لا تتوفر ترجمة إسبانية معتمدة لهذا النص': 'No hay traducción española certificada para este texto',
  'أو أدخل الإحداثيات مباشرة — التوقيت الزمني يُؤخذ من الجهاز.': 'O introduce las coordenadas directamente: la zona horaria se toma del dispositivo.',
  'خط العرض': 'Latitud',
  'خط الطول': 'Longitud',
  'استخدام': 'Usar',
  'أدخل إحداثيات صحيحة': 'Introduce coordenadas válidas',
  'إسبانيا': 'España',
  'موقعي': 'Mi ubicación',
  'مرتل': 'murattal',
  'ترتيبها': 'orden',
  'صحيحًا': 'auténticos',
  'حديثًا': 'hadices',
  'بابًا': 'capítulos',
  'قرآن وأحاديث وأذكار': 'Corán, hadices y dhikr',
  'ك.ب': 'KB',
  'م.ب': 'MB',
  'ج.ب': 'GB',
  'نص القرآن': 'Texto del Corán',
  'رسم عثماني': 'grafía uthmani',
  'عبر': 'vía',
};

const RULES = [
  [/^الصلاة القادمة: (.+)$/, 'Próxima oración: $1'],
  [/^فجر الغد — (.+)$/, 'Fajr de mañana — $1'],
  [/^يُشغَّل الآن أذان (.+)\. اضغط «إيقاف الصوت» لإسكاته\.$/, 'Reproduciendo el adhan de $1. Pulsa «Detener» para silenciarlo.'],
  [/^([٠-٩\d]+) ذكر$/, '$1 dhikr'],
  [/^([٠-٩\d]+) سورة$/, '$1 suras'],
  [/^([٠-٩\d]+) آية$/, '$1 versos'],
  [/^([٠-٩\d]+) حديث$/, '$1 hadices'],
  [/^([٠-٩\d]+) باب$/, '$1 capítulos'],
  [/^([٠-٩\d]+) كتب$/, '$1 libros'],
  [/^سورة (.+)$/, 'Sura $1'],
  [/^حان وقت صلاة (.+)$/, 'Es la hora de $1'],
  [/^المعروض: (.+) صحيحًا من (.+)$/, 'Mostrados: $1 de $2'],
  [/^([٠-٩\d]+) صحيحًا من ([٠-٩\d]+)$/, '$1 de $2'],
];

const NAMES = Object.create(null);   // أسماء السور والكتب والمؤذنين والدول
const SUBS = [];                      // بدائل داخل نصوص مركّبة

const RECITER_LATIN = {
  'عبدالباسط عبدالصمد': 'Abdul Basit Abdus Samad', 'عبد الباسط عبد الصمد': 'Abdul Basit Abdus Samad',
  'محمد صديق المنشاوي': 'Muhammad Siddiq al-Minshawi', 'محمد صديق المنشاوى': 'Muhammad Siddiq al-Minshawi',
  'مشاري راشد العفاسي': 'Mishary Rashid Alafasy', 'مشاري العفاسي': 'Mishary Rashid Alafasy',
  'محمود خليل الحصري': 'Mahmud Khalil al-Husary', 'عبد الرحمن السديس': 'Abdul Rahman al-Sudais',
  'سعد الغامدي': 'Saad al-Ghamdi', 'ماهر المعيقلي': 'Maher al-Muaiqly', 'ياسر الدوسري': 'Yasser al-Dosari',
  'أحمد بن علي العجمي': 'Ahmad al-Ajmi', 'إبراهيم الأخضر': 'Ibrahim al-Akhdar', 'محمد أيوب': 'Muhammad Ayyub',
  'علي الحذيفي': 'Ali al-Hudhaify', 'عبدالله بصفر': 'Abdullah Basfar', 'أبو بكر الشاطري': 'Abu Bakr al-Shatri',
};

export async function loadNames() {
  const put = (ar, es) => { if (ar && es && !NAMES[ar]) NAMES[ar] = es; };
  Object.entries(RECITER_LATIN).forEach(([ar, es]) => put(ar, es));
  try {
    const idx = await (await fetch('/data/quran/index.json')).json();
    idx.forEach((s) => put(s.name, s.en || ('Sura ' + s.n)));
  } catch (e) { /* ignore */ }
  try {
    const books = await (await fetch('/data/hadith/manifest.json')).json();
    const bookEs = { bukhari: 'Sahih al-Bujari', muslim: 'Sahih Muslim', abudawud: 'Sunan Abu Dawud', tirmidhi: 'Yami al-Tirmidhi', nasai: 'Sunan al-Nasai', ibnmajah: 'Sunan Ibn Mayah', malik: 'Muwatta Malik', nawawi: '40 Hadices de al-Nawawi', qudsi: '40 Hadices Qudsi', dehlawi: '40 Hadices de Dehlawi' };
    books.forEach((b) => put(b.title, bookEs[b.id] || b.title));
  } catch (e) { /* ignore */ }
  try {
    const adh = await (await fetch('/data/adhans.json')).json();
    const mz = { 'مشاري راشد العفاسي': 'Mishary Rashid Alafasy', 'إبراهيم البلوشي': 'Ibrahim Al-Balushi', 'علي بن أحمد ملا': 'Ali bin Ahmad Mulla', 'محمد باسعد': 'Muhammad Basaad', 'راغب مصطفى غلوش': 'Ragheb Mustafa Gholush', 'مصطفى إسماعيل': 'Mustafa Ismail', 'أبوبكر مومني': 'Abubakr Moumeni' };
    const where = { 'الكويت': 'Kuwait', 'الإمارات': 'Emiratos Árabes Unidos', 'الحرم المكي': 'La Meca', 'مصر': 'Egipto', 'الجزائر': 'Argelia' };
    adh.forEach((a) => { put(a.muezzin, mz[a.muezzin] || a.muezzin); put(a.where, where[a.where] || a.where); });
  } catch (e) { /* ignore */ }
  try {
    const cities = await (await fetch('/data/cities.json')).json();
    const seen = new Set();
    const dn = typeof Intl !== 'undefined' && Intl.DisplayNames ? new Intl.DisplayNames(['es'], { type: 'region' }) : null;
    cities.forEach((c) => {
      const [, cc, ar] = c;
      if (!cc || !dn) return;
      let label = cc;
      try { label = dn.of(cc) || cc; } catch (e) { label = cc; }
      COUNTRY[cc] = label;
      if (ar) put(ar, label);
      if (!seen.has(cc)) seen.add(cc);
    });
  } catch (e) { /* ignore */ }
  buildSubs();
}

export const COUNTRY = Object.create(null);

// أسماء لاتينية للمدن الشائعة (المصدر بيخزّن الاسم العربي فقط)
const CITY_LATIN = {
  'القاهرة': 'El Cairo', 'الإسكندرية': 'Alejandría', 'الجيزة': 'Giza', 'مكة': 'La Meca', 'مكة المكرمة': 'La Meca',
  'المدينة': 'Medina', 'المدينة المنورة': 'Medina', 'الرياض': 'Riad', 'جدة': 'Yeda', 'الدمام': 'Dammam',
  'دبي': 'Dubái', 'أبوظبي': 'Abu Dabi', 'الشارقة': 'Sharjah', 'الدوحة': 'Doha', 'الكويت': 'Kuwait',
  'المنامة': 'Manama', 'مسقط': 'Mascate', 'صنعاء': 'Saná', 'عدن': 'Adén', 'عمّان': 'Amán', 'عمان': 'Amán',
  'بيروت': 'Beirut', 'دمشق': 'Damasco', 'حلب': 'Alepo', 'بغداد': 'Bagdad', 'البصرة': 'Basora',
  'القدس': 'Jerusalén', 'غزة': 'Gaza', 'رام الله': 'Ramala', 'نابلس': 'Nablus',
  'الخرطوم': 'Jartum', 'طرابلس': 'Trípoli', 'تونس': 'Túnez', 'الجزائر': 'Argel', 'وهران': 'Orán',
  'الرباط': 'Rabat', 'الدار البيضاء': 'Casablanca', 'مراكش': 'Marrakech', 'فاس': 'Fez', 'طنجة': 'Tánger',
  'نواكشوط': 'Nuakchot', 'مقديشو': 'Mogadiscio', 'إستانبول': 'Estambul', 'اسطنبول': 'Estambul',
  'أنقرة': 'Ankara', 'طهران': 'Teherán', 'كراتشي': 'Karachi', 'لاهور': 'Lahore', 'إسلام آباد': 'Islamabad',
  'دكا': 'Daca', 'كوالالمبور': 'Kuala Lumpur', 'جاكرتا': 'Yakarta', 'لندن': 'Londres', 'باريس': 'París',
  'برلين': 'Berlín', 'روما': 'Roma', 'أمستردام': 'Ámsterdam', 'بروكسل': 'Bruselas', 'ستوكهولم': 'Estocolmo',
  'أوسلو': 'Oslo', 'كوبنهاجن': 'Copenhague', 'فيينا': 'Viena', 'موسكو': 'Moscú', 'تورونتو': 'Toronto',
  'نيويورك': 'Nueva York', 'سيدني': 'Sídney', 'ملبورن': 'Melbourne', 'مدريد': 'Madrid', 'برشلونة': 'Barcelona',
};

export function cityLabel(prayer) {
  if (!prayer) return '';
  if (prayer.cityLatin) return prayer.cityLatin;
  const raw = prayer.city || '';
  if (CITY_LATIN[raw]) return CITY_LATIN[raw];
  if (raw === 'موقعي') return 'Mi ubicación';
  return raw;
}

function buildSubs() {
  SUBS.length = 0;
  Object.entries(DICT).forEach(([ar, es]) => { if (ar.length > 2) SUBS.push([ar, es]); });
  Object.entries(NAMES).forEach(([ar, es]) => SUBS.push([ar, es]));
  SUBS.sort((a, b) => b[0].length - a[0].length);
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const LATIN = '0123456789';
const CONTENT = '.ayah,.ayah-text,.bism,.hadith-text,.hadith-body,.dhikr-text,.dhikr-ar,.tafsir-text,.dua,.istighfar-text,.quran-text,.surah-text,.adhkar-text';

export let lang = 'ar';
export const isEs = () => lang === 'es';
export const dirOf = () => (lang === 'es' ? 'ltr' : 'rtl');

export const toLatinDigits = (s) => String(s).replace(/[٠-٩]/g, (d) => LATIN[AR_DIGITS.indexOf(d)]);
const toArabicDigits = (s) => String(s).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);

function tidy(t) {
  return t.replace(/\s*،\s*/g, ', ').replace(/\s*؛\s*/g, '; ').replace(/\s+([.,;:])/g, '$1');
}

function translateText(raw) {
  const text = raw.trim();
  if (!text) return null;
  if (DICT[text]) return raw.replace(text, DICT[text]);
  for (const [re, rep] of RULES) {
    if (re.test(text)) return raw.replace(text, text.replace(re, rep));
  }
  if (SUBS.length) {
    let out = text;
    for (const [ar, es] of SUBS) if (out.includes(ar)) out = out.split(ar).join(es);
    if (out !== text) return raw.replace(text, tidy(out));
  }
  if (/[،؛]/.test(text)) return raw.replace(text, tidy(text));
  return null;
}

let translating = false;

export function translateTree(root) {
  const node = root || document.body;
  if (!node || !isEs()) return;
  translating = true;
  try {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const el = n.parentElement;
      if (!el) continue;
      if (el.closest(CONTENT)) continue;
      if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
      const translated = translateText(n.nodeValue);
      if (translated !== null) n.nodeValue = translated;
      if (/[٠-٩]/.test(n.nodeValue)) n.nodeValue = toLatinDigits(n.nodeValue);
    }
    node.querySelectorAll('[placeholder],[aria-label],[title]').forEach((el) => {
      if (el.closest(CONTENT)) return;
      ['placeholder', 'aria-label', 'title'].forEach((attr) => {
        const v = el.getAttribute(attr);
        if (!v) return;
        const tr = translateText(v);
        if (tr !== null) el.setAttribute(attr, tr);
        if (/[٠-٩]/.test(el.getAttribute(attr) || '')) el.setAttribute(attr, toLatinDigits(el.getAttribute(attr)));
      });
    });
  } finally {
    translating = false;
  }
}

let observer = null;

export function observeDom() {
  if (observer || typeof MutationObserver === 'undefined') return;
  observer = new MutationObserver(() => {
    if (translating || !isEs()) return;
    translateTree(document.body);
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
}

export function applyLangToDocument() {
  document.documentElement.lang = lang;
  document.documentElement.dir = dirOf();
}

export function detectLang() {
  const saved = store.getSettings().lang;
  if (saved === 'ar' || saved === 'es') return saved;
  // أول تشغيل: عربي افتراضيًا، وزرار اللغة بيرجّع الإسباني لصاحبة النسخة.
  return 'ar';
}

export function setLang(next) {
  lang = next === 'es' ? 'es' : 'ar';
  store.setSettings({ lang });
  applyLangToDocument();
  if (isEs()) {
    observeDom();
    translateTree(document.body);
    loadNames().then(() => translateTree(document.body)).catch(() => {});
  }
}

export function initI18n() {
  lang = detectLang();
  applyLangToDocument();
  if (isEs()) {
    observeDom();
    translateTree(document.body);
    loadNames().then(() => translateTree(document.body)).catch(() => {});
  }
  return lang;
}

export { toArabicDigits };
