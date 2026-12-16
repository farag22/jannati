import fs from 'node:fs/promises';
const raw = await fs.readFile('/tmp/cities15000.txt', 'utf8');
const ARAB = new Set(['EG','SA','AE','KW','QA','BH','OM','YE','JO','PS','LB','SY','IQ','SD','LY','TN','DZ','MA','MR','SO','DJ','KM']);
const COUNTRY_AR = {EG:'مصر',SA:'السعودية',AE:'الإمارات',KW:'الكويت',QA:'قطر',BH:'البحرين',OM:'عمان',YE:'اليمن',JO:'الأردن',PS:'فلسطين',LB:'لبنان',SY:'سوريا',IQ:'العراق',SD:'السودان',LY:'ليبيا',TN:'تونس',DZ:'الجزائر',MA:'المغرب',MR:'موريتانيا',SO:'الصومال',DJ:'جيبوتي',KM:'جزر القمر',TR:'تركيا',US:'أمريكا',GB:'بريطانيا',DE:'ألمانيا',FR:'فرنسا',IT:'إيطاليا',ES:'إسبانيا',NL:'هولندا',BE:'بلجيكا',SE:'السويد',NO:'النرويج',DK:'الدنمارك',FI:'فنلندا',RU:'روسيا',CA:'كندا',AU:'أستراليا',MY:'ماليزيا',ID:'إندونيسيا',PK:'باكستان',IN:'الهند',BD:'بنغلاديش',IR:'إيران',AF:'أفغانستان',NG:'نيجيريا',KE:'كينيا',ZA:'جنوب أفريقيا',ET:'إثيوبيا',CN:'الصين',JP:'اليابان',KR:'كوريا',BR:'البرازيل',AR:'الأرجنتين',MX:'المكسيك',AT:'النمسا',CH:'سويسرا',GR:'اليونان',PT:'البرتغال',IE:'أيرلندا',PL:'بولندا',UA:'أوكرانيا',KZ:'كازاخستان',UZ:'أوزبكستان',AZ:'أذربيجان',SG:'سنغافورة',TH:'تايلاند',PH:'الفلبين',NZ:'نيوزيلندا',IE_:'أيرلندا'};
const isArabic = (s) => /[\u0600-\u06FF]/.test(s);
const rows = [];
for (const line of raw.split('\n')) {
  if (!line.trim()) continue;
  const f = line.split('\t');
  const [name, asci, alts, lat, lon, , , country, , , , , , , , , tz] = [f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8], f[9], f[10], f[11], f[12], f[13], f[14], f[15], f[16], f[17]];
  const pop = Number(f[14] || 0);
  const keep = ARAB.has(country) || pop > 900000;
  if (!keep) continue;
  let arName = '';
  for (const alt of String(alts || '').split(',')) if (isArabic(alt)) { arName = alt.trim(); break; }
  if (!arName && isArabic(name)) arName = name;
  rows.push({ n: arName || asci || name, e: asci || name, c: country, ca: COUNTRY_AR[country] || country, lat: Number(lat), lon: Number(lon), tz, p: pop });
}
rows.sort((a, b) => (a.ca === b.ca ? b.p - a.p : a.ca.localeCompare(b.ca, 'ar')));
const slim = rows.map((r) => [r.n, r.c, r.ca, Number(r.lat.toFixed(3)), Number(r.lon.toFixed(3)), r.tz]);
await fs.writeFile('/workspace/jannati/data/cities.json', JSON.stringify(slim));
console.log('cities', slim.length, 'countries', new Set(slim.map((r) => r[1])).size, 'bytes', (await fs.stat('/workspace/jannati/data/cities.json')).size);
console.log(slim.slice(0, 6));
