# التاريخ الهجري (أم القرى) في التطبيقات

> النسخة الإنجليزية: [SKILL.md](SKILL.md). أجب باللغة التي يكتب بها المستخدم.

معظم أخطاء التاريخ الهجري تأتي من ثلاث عادات: الثقة بالتقويم الافتراضي للغة، والحساب داخل التقويم الهجري، وتخزين نصوص منسَّقة. تستبدلها هذه المهارة بنموذج واحد: خزّن اللحظة الزمنية، وحوّل عند العرض، وسمِّ كل تاريخ.

## متى تستخدم هذه المهارة

- عرض تاريخ هجري في واجهة أو ملف PDF أو فاتورة أو عقد أو مسيّر رواتب أو إشعار.
- استقبال تاريخ هجري من المستخدم (تاريخ الميلاد، انتهاء الهوية، بداية العقد) وتخزينه.
- تتبّع خطأ «التاريخ الهجري متأخر يومًا» أو «`ar-SA` يعرض ميلاديًا على جهاز وهجريًا على آخر».
- مراجعة شيفرة التواريخ في تطبيق موجّه لمستخدمين في السعودية أو الخليج.

## متى لا تستخدمها

- تحديد المناسبات الدينية (بداية رمضان، العيد). تُعلَن من الجهات المختصة بناءً على رؤية الهلال، وقد تختلف عن أي تقويم محسوب. اعرض التاريخ المعلَن ولا تحسبه.
- التقويم الهجري الشمسي (الإيراني / الأفغاني): هو تقويم `persian`، نظام مختلف.
- حسابات مواقيت الصلاة الفلكية.

## المنهجية

1. **خزّن اللحظات الزمنية لا النصوص الهجرية.** احفظ طوابع زمنية بالتوقيت العالمي (UTC) أو صيغة ISO 8601 (`2026-11-16T09:00:00Z`)، أو تاريخًا ميلاديًا مدنيًا (`2026-11-16`) للحقول التي هي تاريخ فقط. الهجري طريقة عرض لتلك القيمة.
2. **سمِّ التقويم دائمًا.** استخدم `ar-SA-u-ca-islamic-umalqura` (أو `Intl.Locale` مع `calendar: 'islamic-umalqura'`). التقويم الافتراضي لـ `ar-SA` وحدها يعتمد على إصدار بيانات ICU / CLDR في بيئة التشغيل: في Node 22 تُرجع `new Intl.DateTimeFormat('ar-SA').resolvedOptions().calendar` القيمة `"gregory"`، بينما كانت بيئات أقدم تفترض تقويمًا هجريًا.
3. **مرّر المنطقة الزمنية (timeZone) دائمًا.** للمستخدمين في السعودية استخدم `Asia/Riyadh` (UTC+3 دون توقيت صيفي). اللحظة نفسها قد تكون يومين هجريين مختلفين بين UTC والرياض. واجهة Intl تغيّر اليوم الهجري عند منتصف الليل المحلي، لا عند الغروب.
4. **اختر الأرقام عن قصد.** `-nu-arab` تعطي `١٤٤٨`، و`-nu-latn` تعطي `1448`. كلاهما مقبول في الواجهات العربية؛ اختر واحدًا للمنتج والتزم به.
5. **اقرأ الأرقام عبر `formatToParts`**، ولا تقسّم نصًا منسَّقًا. اطلب `en-u-ca-islamic-umalqura-nu-latn` لتحصل على أرقام لاتينية.
6. **حوّل من الهجري إلى الميلادي بالبحث.** واجهة Intl تنسّق ولا تحلّل النصوص. قدّر اليوم الميلادي، ثم تقدّم يومًا بيوم حتى تطابق `formatToParts` (انظر `scripts/hijri.mjs`). ارفض الأيام غير الموجودة (اليوم 30 في شهر من 29 يومًا).
7. **احسب بالميلادي أو باللحظات.** «أضف شهرًا هجريًا» تعني: حوّل، غيّر الشهر الهجري، أعِد التحويل، وقرّر مصير اليوم 30. لا تضف 30 يومًا وتسمّيها شهرًا.
8. **سمِّ التقويمين في المستندات.** `٦ جمادى الآخرة ١٤٤٨ هـ — ١٦ نوفمبر ٢٠٢٦ م`. الرمز `هـ` للهجري، و`م` للميلادي.

### معرّفات التقويم (ECMA-402 / CLDR)

| المعرّف | ما هو | الاستخدام |
|---|---|---|
| `islamic-umalqura` | أم القرى، قائم على جداول، ويُستخدم للأغراض المدنية في السعودية | التطبيقات الموجّهة للسعودية (الخيار الافتراضي) |
| `islamic-civil` | تقويم جدولي حسابي، بداية يوم الجمعة | التكامل مع أنظمة تشترطه |
| `islamic-tbla` | تقويم جدولي حسابي، بداية يوم الخميس (فلكية) | التكامل فقط |
| `islamic` | عام؛ سلوكه متروك للتطبيق | تجنّبه؛ نتائجه تختلف بين البيئات |
| `islamic-rgsa` | متغيّر سعودي قائم على الرؤية في CLDR؛ دعمه متفاوت | تجنّبه ما لم تختبر كل بيئة مستهدفة |

## قائمة التحقق

- [ ] كل `Intl.DateTimeFormat` للهجري يسمّي `islamic-umalqura` صراحة.
- [ ] كل منسِّق يمرّر `timeZone` (`Asia/Riyadh` لمستخدمي السعودية، أو منطقة المستخدم).
- [ ] قاعدة البيانات تخزّن لحظات UTC أو تواريخ ميلادية مدنية؛ لا نصوص هجرية في مفاتيح الفرز أو الفهارس.
- [ ] المدخل الهجري يُحوَّل إلى ميلادي في الخادم مع تحقق (الشهر 1-12، واليوم موجود).
- [ ] لا منطق «أضف 30 يومًا» أو «أضف 354 يومًا» بديلًا عن الشهور والسنوات الهجرية.
- [ ] المستندات تعرض التقويمين مع الرمزين `هـ` و`م`.
- [ ] الأرقام موحّدة في المنتج كله (`arab` أو `latn`).
- [ ] الاختبارات تثبّت المنطقة الزمنية وتتضمن تاريخًا قرب منتصف الليل المحلي.
- [ ] يُتحقق من دعم البيئة (`resolvedOptions().calendar === 'islamic-umalqura'`) مع بديل لائق.
- [ ] المناسبات الدينية تؤخذ من الإعلانات الرسمية، لا من حساب التقويم.

## افعل / لا تفعل

| افعل | لا تفعل |
|---|---|
| `new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { timeZone: 'Asia/Riyadh' })` | `new Intl.DateTimeFormat('ar-SA')` وتأمل أن يكون هجريًا |
| خزّن `2026-11-16T09:00:00Z` | تخزّن `"٦/٦/١٤٤٨"` |
| `formatToParts` لقراءة السنة والشهر واليوم | `str.split('/')` على مخرجات منسّقة محليًا |
| حوّل، عدّل، أعِد التحويل لحساب الشهور | `date + 30 * 86400000` بوصفه «شهرًا هجريًا» |
| اعرض تاريخ العيد المعلَن | تحسب العيد من التقويم في الإشعارات الرسمية |
| اختبر بمنطقة زمنية ثابتة | تترك ساعة UTC في بيئة التكامل المستمر تقرّر اليوم الهجري |

## أمثلة

تنسيق تاريخ اليوم بالعربية والإنجليزية:

```js
const d = new Date('2026-11-16T09:00:00Z');

new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { dateStyle: 'full', timeZone: 'Asia/Riyadh' }).format(d);
// "الاثنين، ٦ جمادى الآخرة ١٤٤٨ هـ"

new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { dateStyle: 'long', timeZone: 'Asia/Riyadh' }).format(d);
// "Jumada II 6, 1448 AH"
```

خطأ منتصف الليل:

```js
const t = new Date('2026-11-15T22:30:00Z'); // 01:30 on 16 Nov in Riyadh
toHijriParts(t, { timeZone: 'UTC' });         // { year: 1448, month: 6, day: 5 }
toHijriParts(t, { timeZone: 'Asia/Riyadh' }); // { year: 1448, month: 6, day: 6 }
```

مدخل هجري من نموذج:

```js
import { hijriToGregorian } from './hijri.mjs';

const { iso } = hijriToGregorian(1448, 6, 6); // "2026-11-16"
db.save({ contractStart: iso });                // store Gregorian civil date
// hijriToGregorian(y, m, 30) throws RangeError when month m of year y has 29 days
```

مكوّن React يعرض التقويمين:

```jsx
export function DualDate({ value }) {
  const d = new Date(value);
  const opts = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Riyadh' };
  const h = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', opts).format(d);
  const g = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', opts).format(d);
  return <time dateTime={d.toISOString()}>{h} — {g} م</time>;
}
```

ملاحظات للخوادم:

- **جافا**: `java.time.chrono.HijrahDate` مع متغيّر `Hijrah-umalqura` من `HijrahChronology` (انظر توثيق Oracle أدناه). القواعد نفسها: خزّن `Instant` / `LocalDate` وحوّل عند العرض.
- **بايثون**: المكتبة القياسية لا تتضمن تقويمًا هجريًا. حوّل في الواجهة عبر Intl، أو اختر مكتبة تُصان بانتظام وثبّتها باختبارات على تواريخ معروفة.
- **قواعد البيانات**: أبقِ أعمدة `timestamptz` / `DATE` بالميلادي؛ ولا تفهرس نصوصًا هجرية.

## السكربتات

`scripts/hijri.mjs` (Node 18 فأحدث / المتصفحات الحديثة، دون اعتماديات):

- `supportsUmalqura()`: فحص دعم البيئة.
- `toHijriParts(date, { timeZone })`: أرقام `{ year, month, day }`.
- `formatHijri(date, { locale, digits, timeZone, dateStyle })`.
- `formatDual(date, { digits, timeZone })`: `"٦ جمادى الآخرة ١٤٤٨ هـ — ١٦ نوفمبر ٢٠٢٦ م"`.
- `hijriToGregorian(y, m, d)`: يعيد `{ year, month, day, iso }`؛ ويرمي `RangeError` للأيام غير الصالحة أو غير الموجودة، وللسنوات خارج 1300-1600 هـ، وهو النطاق الذي يُتوقع عمومًا أن تغطيه بيانات ICU المستخدمة في Node والمتصفحات الكبرى؛ وخارجه قد تكون النتائج تقريبية.
- `gregorianToHijri(y, m, d)` و`hijriMonthLength(y, m)`.

شغّل الاختبارات من جذر المستودع: `node --test`.

النتائج تعتمد على بيانات ICU في بيئة التشغيل. اختبر على كل بيئة تنشر عليها (إصدار Node، وسفاري، وWebView في أندرويد)؛ فالمحركات الأقدم قد لا تدعم `islamic-umalqura` أو تنسّق بشكل مختلف.

## المراجع

- مواصفة ECMA-402، واجهة Intl.DateTimeFormat والتقاويم: https://tc39.es/ecma402/
- MDN، الدالة `Intl.Locale.prototype.getCalendars()` وأنواع التقاويم المدعومة: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getCalendars
- MDN، الدالة `Intl.DateTimeFormat.prototype.formatToParts()`: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatToParts
- معرّفات التقويم في Unicode CLDR / BCP 47 (المفتاح `ca`): https://github.com/unicode-org/cldr/blob/main/common/bcp47/calendar.xml
- Oracle، الصنف `HijrahChronology` (جافا 21): https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/chrono/HijrahChronology.html
- قاعدة بيانات المناطق الزمنية IANA (`Asia/Riyadh`): https://www.iana.org/time-zones

ما يتعلق بالاستخدام الرسمي للتقويم للاسترشاد فقط؛ تحقّق من المصدر الرسمي في كل ما له أثر نظامي أو ديني.
