# SDK الإعلانات — كود واحد يشتغل في أي صفحة HTML

مكتبة واحدة (`dmp-ads.js`) بتقرا `ads.json` اللي جنبها، تختار إعلان مناسب للموضع بالوزن، تعرضه في العنصر اللي تحدده، وتسجل الظهور والنقرات في متصفح اللاعب.

## الكود الجاهز (انسخه زي ما هو)

```html
<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.js"
        data-key="dmp_live_demo_anas"
        data-placement="banner"></script>
<div id="ad-slot"></div>
```

خلاص. السطر الأول بيحمّل المكتبة، والسطر التاني مكان الإعلان.

## شرح في 3 سطور

1. `dmp-ads.js` بتروح تجيب `ads.json` من نفس مجلدها (فمش محتاجة أي إعداد)، وتفلتر الإعلانات اللي `status=approved` و`payment_status=paid` والموضع بتاعها يطابق `data-placement`.
2. بتختار إعلان عشوائي بالوزن (`weight`)، ومبتكررش نفس الإعلان مرتين ورا بعض، وبترسمه جوه `<div id="ad-slot">` بتصميم RTL نضيف مع زر الإجراء وزر واتساب.
3. أول ما الإعلان يظهر ثانية في الشاشة بتتسجل "ظهور"، وأول ما حد يضغط زر الإجراء بتتسجل "نقرة" — كله في `localStorage` تحت المفاتيح `dmp_sdk_stats_v1` و`dmp_sdk_events_v1`.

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
| `data-slot` | `#ad-slot` | أي محدد CSS لمكان الإعلان لو مش عايز تستخدم `#ad-slot`. |
| `data-feed` | `ads.json` | مسار ملف الأعلانات لو غيّرته. |
| `data-debug` | — | لو موجود، بيظهر على الصفحة سبب عدم ظهور الإعلان (مفيد وقت التركيب). |

## أكتر من موضع في نفس الصفحة

كل تاج سكريبت بياخد موضع ومكان خاص بيه:

```html
<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.js"
        data-key="dmp_live_demo_anas" data-placement="banner"></script>
<div id="ad-slot"></div>

<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.js"
        data-key="dmp_live_demo_anas" data-placement="native_card" data-slot="#ad-slot-2"></script>
<div id="ad-slot-2"></div>
```

## من غير تاج (لو بتحمّل المكتبة بطريقة تانية)

```html
<script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.js"></script>
<script>
  DMPAds.mount({ key: 'dmp_live_demo_anas', placement: 'sidebar', slot: '#ad-slot' });
</script>
```

## قراءة الأرقام

```js
DMPAds.stats();   // { total: { impressions, clicks, ctr }, byAd: { cmp_x: {...} } }
DMPAds.events();  // آخر 500 حدث بالتفصيل (نوع، إعلان، وقت، صفحة)
DMPAds.reset();   // تصفير العدادات
```

## ملف ads.json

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
- `status` — لازم `approved`، و`payment_status` لازم `paid`. أي حملة مستنية الدفع مش هتظهر.
- `apps` — اختياري: لو حطيت فيه مفاتيح تطبيقات، الإعلان يظهر عندهم بس. فاضي = كل التطبيقات.
- `starts_at` / `ends_at` — اختياري: جدولة.
- `image_url` — نسبي بالنسبة لمكان `ads.json`، أو لينك كامل.

## تجربة سريعة

افتح `sdk/demo.html` — صفحة لعبة صغيرة فيها نفس الكود بالظبط. بتلاقي تحت الإعلان عدّاد الظهور والنقرات اللي بيتسجل.

## ملاحظات مهمة

- النسخة دي ستاتيك: مفيش سيرفر، فالأرقام بتتسجل في متصفح كل لاعب لوحده. التجميع الحقيقي لكل اللاعبين محتاج الـAPI (النسخة Node اللي في نفس المشروع).
- أي صفحة تفتح من `file://` مباشرة مش هتقدر تجيب `ads.json` بسبب حماية المتصفح. لازم ترفعها على استضافة أو تشغل سيرفر محلي (`python -m http.server`).
- المكتبة مش بتعمل أي حاجة لو الموضع مالوش إعلان متاح — مفيش مساحات فاضية ولا أخطاء على الصفحة.
