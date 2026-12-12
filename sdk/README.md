# SDK الإعلانات — كود واحد يشتغل في أي صفحة HTML

مكتبة واحدة بتعرض إعلان مناسب في صفحتك، وتختاره بالوزن من بيانات الأعلانات، وتسجل الظهور والنقرات.
بتشتغل حتى لو اللعبة ملف مفتوح من الجهاز (file://) أو من موبايل من غير سيرفر.

## الكود الجاهز (انسخه زي ما هو)

```html
<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.data.js"></script>
<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.js"
        data-key="dmp_live_demo_anas" data-placement="banner"></script>
<div id="ad-slot"></div>
```

سطرين تحميل + عنصر واحد مكان الإعلان. خلاص.

## ليه سطرين تحميل؟

- `dmp-ads.data.js` = الأعلانات نفسها (بيانات مضمّنة جوه ملف JS).
- `dmp-ads.js` = المكتبة اللي بتختار وترسم وتسجل.

السبب إن المتصفح بيمنع أي `fetch` لملف محلي لما الصفحة تكون مفتوحة من الجهاز (file://)، فالمكتبة كانت مش بتلاقي `ads.json` في الحالة دي. الملف المضمّن بيتحمّل بسكريبت عادي، وده مسموح من أي مكان.

> لو الصفحة على سيرفر عادي، المكتبة بتقدر تجيب `ads.json` بنفسها من غير الملف المضمّن. بس سيب الاتنين مع بعض، أبسط وأضمن.

## شرح في 3 سطور

1. `dmp-ads.js` بتقرا الإعدادات من تاج السكريبت (`data-key`, `data-placement`)، وتاخد الأعلانات من `dmp-ads.data.js` (أو `ads.json` لو الملف المضمّن مش موجود).
2. بتفلتر: لازم `status=approved` و`payment_status=paid` والموضع يطابق، وبعدها بتختار بالوزن (`weight`) من غير ما تكرر نفس الإعلان مرتين ورا بعض، وبترسمه في `<div id="ad-slot">` بتصميم RTL نضيف مع زر الإجراء وزر واتساب.
3. أول ما الإعلان يفضل ثانية في الشاشة بتتسجل "ظهور"، وأول ضغطة على الزر بتتسجل "نقرة" — كله في `localStorage` تحت المفاتيح `dmp_sdk_stats_v1` و`dmp_sdk_events_v1`.

## المواضع (data-placement)

| القيمة | الشكل | المكان المقترح |
| --- | --- | --- |
| `banner` | شريط أفقي مضغوط | أسفل الشاشة أو تحت الهيدر |
| `native_card` | كارت مربع بصورة كبيرة | بين عناصر القائمة |
| `sidebar` | كارت جانبي بصورة عريضة | جانب الصفحة في نسخ الويب |
| `after_deal` | كارت متوسط في النص | بعد إتمام صفقة أو خطوة مهمة |
| `fullscreen` | كارت كبير | أول ما اللعبة تفتح |

## سمات اختيارية على تاج السكريبت

| السمة | الافتراضي | الوظيفة |
| --- | --- | --- |
| `data-key` | — | مفتاح التطبيق من لوحة العملاء (`dmp_live_...`). مطلوب. |
| `data-placement` | `banner` | الموضع اللي عايز تعرض فيه. |
| `data-slot` | `#ad-slot` | أي محدد CSS لمكان الإعلان. |
| `data-feed` | `ads.json` | مسار ملف الأعلانات لو مش عايز الملف المضمّن. |
| `data-debug` | — | لو موجود، بيظهر على الصفحة سبب عدم ظهور الإعلان، وبيطبع مصدر البيانات في الكونسول. |

## أكتر من موضع في نفس الصفحة

```html
<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.data.js"></script>

<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.js"
        data-key="dmp_live_demo_anas" data-placement="banner"></script>
<div id="ad-slot"></div>

<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.js"
        data-key="dmp_live_demo_anas" data-placement="native_card" data-slot="#ad-slot-2"></script>
<div id="ad-slot-2"></div>
```

## من غير تاج (لو بتحمّل المكتبة بطريقة تانية)

```html
<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.data.js"></script>
<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.js"></script>
<script>
  DMPAds.mount({ key: 'dmp_live_demo_anas', placement: 'sidebar', slot: '#ad-slot' });
</script>
```

## قراءة الأرقام

```js
DMPAds.stats();    // { total: { impressions, clicks, ctr }, byAd: { cmp_x: {...} } }
DMPAds.events();   // آخر 500 حدث بالتفصيل (نوع، إعلان، وقت، صفحة)
DMPAds.source();   // 'inline' أو 'fetch' — البيانات جت منين
DMPAds.reset();    // تصفير العدادات
```

## ملف ads.json (المصدر)

```json
{
  "version": 1,
  "ads": [
    {
      "id": "cmp_sport_shoes",
      "brand": "متجر الرياضة",
      "title": "خصم 25% على أحذية الجري",
      "body": "توصيل لكل المحافظات خلال 48 ساعة.",
      "image_url": "../assets/img/creative-sport.png",
      "click_url": "https://example.com/sport",
      "cta": "اتسوّق دلوقتي",
      "whatsapp": "201158501482",
      "placement": "banner",
      "format": "banner",
      "weight": 50,
      "status": "approved",
      "payment_status": "paid",
      "starts_at": "2026-11-29T00:00:00Z",
      "ends_at": null
    }
  ]
}
```

- `weight` — نصيب الإعلان من الظهور مقارنة بباقي إعلانات نفس الموضع (وزن 50 مع وزن 30 يعني 62.5% مقابل 37.5%).
- `status` لازم `approved`، و`payment_status` لازم `paid`. أي حملة مستنية الدفع مش هتظهر.
- `apps` — اختياري: لو حطيت فيه مفاتيح تطبيقات، الإعلان يظهر عندهم بس. فاضي = كل التطبيقات.
- `starts_at` / `ends_at` — اختياري: جدولة.
- `image_url` — نسبي بالنسبة لمكان `ads.json` (أو الملف المضمّن)، أو لينك كامل.

### بعد أي تعديل على ads.json

الملف المضمّن لازم يتولّد من جديد:

```bash
node tools/build-sdk-data.js
```

## تجربة سريعة

افتح `sdk/demo.html` بالدبل كليك من الجهاز — صفحة لعبة صغيرة فيها نفس الكود بالظبط، وتحت الإعلان عدّاد الظهور والنقرات.

## ملاحظات مهمة

- النسخة دي ستاتيك: الأرقام بتتسجل في متصفح كل لاعب لوحده. التجميع الحقيقي لكل اللاعبين بيتم على السيرفر (النسخة Node اللي في نفس المشروع، اللي بتاخد المفتاح من `/api/v1/ad`).
- الصور بتتحمّل من لينك كامل، فبتظهر عادي من file://.
- لو الملف المضمّن مش موجود والصفحة من file://، المكتبة مش بتكسر الصفحة: بتطبع في الكونسول السبب والحل، ومش بترسم حاجة.
- المكتبة مش بتعمل أي حاجة لو الموضع مالوش إعلان متاح — مفيش مساحات فاضية ولا أخطاء على الصفحة.
