export const PRIVACY_UPDATED_AR = '٢٣ ديسمبر ٢٠٢٦';
export const PRIVACY_URL = 'https://jannati-f7fw.vercel.app/privacy';

export async function wipeAllData() {
  try { localStorage.clear(); } catch (e) { /* ignore */ }
  try {
    if (window.JannatiNative && window.JannatiNative.stopAdhan) window.JannatiNative.stopAdhan();
  } catch (e) { /* ignore */ }
  try {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
  } catch (e) { /* ignore */ }
  try { if ('serviceWorker' in navigator) { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map((r) => r.unregister())); } } catch (e) { /* ignore */ }
  location.hash = '';
  location.reload();
}

export function privacyHtml() {
  return `
      <p>تطبيق «جنتي» لا يجمع أي بيانات شخصية، ولا يرسل بياناتك إلى أي جهة، ولا يحتوي على إعلانات ولا أدوات تتبع ولا تحليلات.</p>

      <h3>ما يُحفظ على جهازك فقط</h3>
      <ul>
        <li>إعداداتك: المدينة، طريقة حساب المواقيت، القارئ، الصوت، اللغة، حجم الخط.</li>
        <li>آخر سورة وآخر آية قرأتها، وعلاماتك في المصحف.</li>
        <li>السور والتلاوات والأذكار التي حمّلتها للعمل بدون إنترنت، وصوت الأذان إن حفظته.</li>
      </ul>
      <p>هذه البيانات تبقى على جهازك ولا تُرسل إلى أحد، وتقدر تمسحها كلها في أي وقت.</p>

      <h3>الموقع الجغرافي</h3>
      <p>لما تضغط «استخدام موقعي» التطبيق يطلب إذن الموقع عشان يحسب مواقيت الصلاة واتجاه القبلة على جهازك. الإحداثيات مش بتتبعت لخادمنا ولا لأي طرف تالت، ومش بتتحفظ بعد ما تقفل الشاشة، إلا كمدينة اخترتها.</p>

      <h3>الاتصال بالإنترنت</h3>
      <p>لما تشغّل تلاوة أو تحمّل سورة، التطبيق بيتصل بخوادم mp3quran.net، ولما تشغّل أذان مش محفوظ بيتصل بخوادم archive.org. الخوادم دي ممكن تسجّل عنوان IP زي أي موقع. نصوص القرآن والأحاديث والأذكار كلها جوّه التطبيق ومش محتاجة إنترنت.</p>

      <h3>الأطفال</h3>
      <p>التطبيق مش موجّه للأطفال تحت ١٣ سنة، ومش بيجمع عنهم أي بيانات.</p>

      <h3>حذف البيانات</h3>
      <p>حذف التطبيق من الجهاز بيحذف كل حاجة. وفيه زر «امسح كل بياناتي» جوّه التطبيق.</p>

      <h3>التواصل</h3>
      <p>لأي سؤال عن الخصوصية: <a href="mailto:Farag20014@gmail.com">Farag20014@gmail.com</a></p>

      <h3>Política de privacidad (Español)</h3>
      <p>«Jannati» no recopila datos personales, no envía tus datos a terceros y no contiene anuncios, rastreadores ni analíticas.</p>
      <ul>
        <li>Se guarda solo en tu dispositivo: tus ajustes (ciudad, método de cálculo, recitador, voz, idioma, tamaño de letra), tu última lectura y tus marcadores, y las suras, recitaciones, adhkar y el adhan que descargues.</li>
        <li>Ubicación: se usa en el dispositivo para calcular los horarios de oración y la dirección de la alquibla. No se envía a ningún servidor ni se conserva salvo la ciudad que elijas.</li>
        <li>Internet: al reproducir o descargar una recitación se contacta con mp3quran.net, y al reproducir un adhan no guardado con archive.org. Esos servidores pueden registrar tu IP. Los textos del Corán, los hadices y el dhikr están dentro de la app.</li>
        <li>Menores: la app no está dirigida a menores de 13 años y no recopila sus datos.</li>
        <li>Eliminación: al desinstalar la app se borra todo; también puedes usar «Borrar todos mis datos» dentro de la app.</li>
        <li>Contacto: <a href="mailto:Farag20014@gmail.com">Farag20014@gmail.com</a></li>
      </ul>`;
}
