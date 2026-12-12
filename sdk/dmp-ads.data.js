/*!
 * DMP Ads — بيانات الإعلانات (نسخة مضمّنة)
 * ملف متولّد تلقائيًا من ads.json — متعدّلوش بإيدك.
 * التحديث: node tools/build-sdk-data.js
 *
 * ليه الملف ده؟ لأن المتصفح بيمنع قراءة ads.json بالـfetch لو الصفحة مفتوحة
 * من الجهاز (file://). تحميل البيانات بسكريبت عادي بيشتغل من أي مكان،
 * حتى لو اللعبة ملف على الموبايل مفتوح من غير سيرفر.
 */
window.DMP_ADS_DATA = {
  "version": 1,
  "network": "مصمم يبقى مبرمج",
  "updated_at": "2026-12-12",
  "whatsapp": "201158501482",
  "currency": "EGP",
  "note": "كل الإعلانات هنا تجريبية. الإعلان بيظهر بس لو status=approved و payment_status=paid.",
  "apps": {
    "dmp_live_demo_anas": {
      "name": "سمسار لعيبة",
      "platform": "web",
      "status": "active"
    }
  },
  "ads": [
    {
      "id": "cmp_sport_shoes",
      "campaign_id": "CMP-PAID-1",
      "brand": "متجر الرياضة",
      "advertiser": "متجر الرياضة",
      "title": "خصم 25% على أحذية الجري",
      "body": "توصيل لكل المحافظات خلال 48 ساعة، والاستبدال مجاني.",
      "image_url": "../assets/img/creative-sport.png",
      "click_url": "https://example.com/sport",
      "cta": "اتسوّق دلوقتي",
      "whatsapp": "201158501482",
      "placement": "banner",
      "format": "banner",
      "weight": 50,
      "apps": [],
      "status": "approved",
      "payment_status": "paid",
      "starts_at": "2026-11-29T00:00:00Z",
      "ends_at": null
    },
    {
      "id": "cmp_gym_month",
      "campaign_id": "CMP-PAID-2",
      "brand": "نادي القوة",
      "advertiser": "نادي القوة",
      "title": "شهر مجاني لأول 100 مشترك",
      "body": "أقرب فرع ليك على 3 دقايق، ومدرب متابعة أسبوعي.",
      "image_url": "../assets/img/creative-gym.png",
      "click_url": "https://example.com/gym",
      "cta": "اشترك دلوقتي",
      "whatsapp": "201158501482",
      "placement": "banner",
      "format": "banner",
      "weight": 30,
      "apps": [],
      "status": "approved",
      "payment_status": "paid",
      "starts_at": "2026-12-04T00:00:00Z",
      "ends_at": null
    },
    {
      "id": "cmp_code_kids",
      "campaign_id": "CMP-PAID-3",
      "brand": "أكاديمية كود",
      "advertiser": "أكاديمية كود",
      "title": "كورس برمجة للأطفال",
      "body": "أونلاين من 8 لـ14 سنة، مجموعات صغيرة، ومشروع تخرج لكل طالب.",
      "image_url": "../assets/img/creative-code.png",
      "click_url": "https://example.com/code",
      "cta": "احجز مكان",
      "whatsapp": "201158501482",
      "placement": "native_card",
      "format": "card",
      "weight": 100,
      "apps": [],
      "status": "approved",
      "payment_status": "paid",
      "starts_at": "2026-12-10T00:00:00Z",
      "ends_at": null
    },
    {
      "id": "cmp_sport_winter",
      "campaign_id": "CMP-PAID-4",
      "brand": "متجر الرياضة",
      "advertiser": "متجر الرياضة",
      "title": "عرض الشتاء على الملابس",
      "body": "خصم 20% على كل الجواكيت لحد آخر الشهر.",
      "image_url": "../assets/img/creative-sport.png",
      "click_url": "https://example.com/winter",
      "cta": "اتفرج",
      "whatsapp": "201158501482",
      "placement": "sidebar",
      "format": "sidebar",
      "weight": 100,
      "apps": [],
      "status": "approved",
      "payment_status": "paid",
      "starts_at": "2026-12-11T00:00:00Z",
      "ends_at": null
    },
    {
      "id": "cmp_gym_fullscreen",
      "campaign_id": "CMP-PAID-5",
      "brand": "نادي القوة",
      "advertiser": "نادي القوة",
      "title": "جرّب النادي أسبوع مجانًا",
      "body": "من غير اشتراك ومن غير أي التزام. ابدأ النهاردة.",
      "image_url": "../assets/img/creative-gym.png",
      "click_url": "https://example.com/gym-trial",
      "cta": "ابدأ الأسبوع المجاني",
      "whatsapp": "201158501482",
      "placement": "after_deal",
      "format": "interstitial",
      "weight": 100,
      "apps": [],
      "status": "approved",
      "payment_status": "paid",
      "starts_at": "2026-12-08T00:00:00Z",
      "ends_at": null
    },
    {
      "id": "cmp_waiting_payment",
      "campaign_id": "CMP-CLAIM",
      "brand": "أكاديمية كود",
      "advertiser": "أكاديمية كود",
      "title": "حملة لسه مستنية تأكيد الدفع",
      "body": "الإعلان ده المفروض ميبانش خالص، لأن الحملة مش مدفوعة.",
      "image_url": "../assets/img/creative-code.png",
      "click_url": "https://example.com/nope",
      "cta": "متظهرش",
      "placement": "banner",
      "format": "banner",
      "weight": 999,
      "apps": [],
      "status": "approved",
      "payment_status": "unpaid",
      "starts_at": "2026-12-01T00:00:00Z",
      "ends_at": null
    }
  ]
};

(function () {
  var s = document.currentScript;
  if (s && s.src) {
    try { window.DMP_ADS_DATA.__base = new URL('ads.json', s.src).href; } catch (e) {}
  }
})();
