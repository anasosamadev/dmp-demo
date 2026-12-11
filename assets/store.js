/*!
 * «مصمم يبقى مبرمج» — نسخة ديمو ستاتيك
 * كل البيانات في المتصفح (localStorage)، مفيش سيرفر ولا API.
 * نفس منطق المنصة الحقيقية: حملات، دفع مقدم بالواتساب، توزيع بأوزان، أرباح 50/50.
 */
(function (global) {
  'use strict';

  const KEY = 'dmp_demo_v1';
  const SETTINGS = { platformShare: 50, whatsapp: '201158501482', minBudget: 100 };

  const PLACEMENTS = [
    { key: 'banner', label: 'شريط (Banner)', desc: 'شريط ثابت أسفل الشاشة أو في التذييل.' },
    { key: 'after_deal', label: 'بعد كل صفقة', desc: 'شاشة تظهر بعد إتمام صفقة أو خطوة مهمة.' },
    { key: 'native_card', label: 'كارت مدمج', desc: 'كارت إعلاني بين عناصر القائمة.' },
    { key: 'sidebar', label: 'جانبي', desc: 'مساحة على جانب الصفحة في نسخ الويب.' },
    { key: 'fullscreen', label: 'شاشة كاملة', desc: 'إعلان يغطي الشاشة عند فتح التطبيق.' },
  ];

  const PLATFORMS = {
    web: 'موقع / ويب', react: 'React / Next.js', unity: 'Unity (C#)', android: 'Android',
    flutter: 'Flutter', reactnative: 'React Native', python: 'Python', php: 'PHP', other: 'منصة تانية',
  };

  const PAY_STATUS = {
    unpaid: ['badge-danger', 'مش مدفوعة'],
    claimed: ['badge-warn', 'بانتظار تأكيد الدفع'],
    paid: ['badge-ok', 'مدفوعة'],
    refunded: ['badge', 'مرتجعة'],
  };

  const C_STATUS = {
    pending: ['badge-warn', 'بانتظار المراجعة'],
    approved: ['badge-ok', 'شغالة'],
    rejected: ['badge-danger', 'مرفوضة'],
    paused: ['badge', 'موقوفة'],
    ended: ['badge', 'خلصت'],
  };

  /* ---------------- أدوات ---------------- */
  const uid = (p) => p + Math.random().toString(36).slice(2, 10);
  const now = () => new Date().toISOString();
  const daysAgo = (d) => new Date(Date.now() - d * 864e5).toISOString();
  const money = (n) => Math.round(Number(n || 0) * 100) / 100;
  const egp = (n) => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ج.م';
  const num = (n) => Number(n || 0).toLocaleString('en-US');
  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function code(id) {
    return 'CMP-' + String(id).replace(/^cmp_/, '').slice(0, 6).toUpperCase();
  }

  function whatsappLink(text) {
    return 'https://wa.me/' + SETTINGS.whatsapp + '?text=' + encodeURIComponent(text);
  }

  function paymentMessage(c) {
    return [
      'مرحبًا، عايز أدفع حملة إعلانية على منصة «مصمم يبقى مبرمج».',
      'رقم الحملة: ' + code(c.id),
      'اسم الحملة: ' + c.title,
      'المبلغ: ' + egp(c.budget),
      'هبعت التحويل وأبعت صورة الإيصال هنا.',
    ].join('\n');
  }

  /* ---------------- التخزين ---------------- */
  function emptyDB() {
    return { users: [], apps: [], campaigns: [], dist: [], events: [], payouts: [], session: null, v: 1 };
  }

  function loadStored() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const db = JSON.parse(raw);
      if (!db || !db.users || !db.users.length) return null;
      return db;
    } catch (e) {
      return null;
    }
  }

  function save(db) {
    localStorage.setItem(KEY, JSON.stringify(db));
  }

  function commit() {
    save(DB);
  }

  /* ---------------- بيانات تجريبية ---------------- */
  function seed() {
    const db = emptyDB();
    const pass = 'demo1234';

    const anas = { id: uid('usr_'), email: 'anas@demo.com', name: 'أنس أسامة', company: null, phone: '01158501482', pass, role: 'publisher', created_at: daysAgo(20) };
    const mostafa = { id: uid('usr_'), email: 'mostafa@demo.com', name: 'مصطفى حسن', company: null, phone: '01000000002', pass, role: 'publisher', created_at: daysAgo(16) };
    const sport = { id: uid('usr_'), email: 'sport@demo.com', name: 'محمد فتحي', company: 'متجر الرياضة', phone: '01001234567', pass, role: 'advertiser', created_at: daysAgo(14) };
    const codeAc = { id: uid('usr_'), email: 'code@demo.com', name: 'هند سامي', company: 'أكاديمية كود', phone: '01109876543', pass, role: 'advertiser', created_at: daysAgo(11) };
    db.users = [anas, mostafa, sport, codeAc];

    const samsar = { id: uid('app_'), user_id: anas.id, name: 'سمسار لعيبة', platform: 'web', package_id: null, website: 'https://samsartrack.pythonanywhere.com/game', api_key: 'dmp_live_' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2), status: 'active', created_at: daysAgo(19) };
    const blockchain = { id: uid('app_'), user_id: anas.id, name: 'بلوك تشين نيوز', platform: 'android', package_id: 'com.anas.chainnews', website: '', api_key: 'dmp_live_' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2), status: 'active', created_at: daysAgo(12) };
    const kora = { id: uid('app_'), user_id: mostafa.id, name: 'كورة لايف', platform: 'flutter', package_id: null, website: '', api_key: 'dmp_live_' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2), status: 'active', created_at: daysAgo(10) };
    db.apps = [samsar, blockchain, kora];

    const mkCampaign = (adv, o) => ({
      id: uid('cmp_'), advertiser_id: adv.id, brand: o.brand, title: o.title, body: o.body,
      image_url: o.image, click_url: o.click, cta: o.cta, placement: o.placement, budget: o.budget,
      contact_name: adv.name, contact_phone: adv.phone, contact_email: adv.email,
      status: o.status, admin_note: o.admin_note || null,
      payment_status: o.payment_status, payment_method: 'whatsapp', payment_ref: o.ref || null,
      paid_at: o.payment_status === 'paid' ? daysAgo(6) : null, created_at: daysAgo(o.days),
    });

    const c1 = mkCampaign(sport, { brand: 'متجر الرياضة', title: 'خصم 25% على أحذية الجري', body: 'توصيل لكل المحافظات خلال 48 ساعة.', image: 'assets/img/creative-sport.png', click: 'https://example.com/sport', cta: 'اتسوّق دلوقتي', placement: 'banner', budget: 5000, status: 'approved', payment_status: 'paid', ref: 'CMP-PAID-1', days: 13, admin_note: 'اتوزعت على 3 تطبيقات.' });
    const c2 = mkCampaign(codeAc, { brand: 'أكاديمية كود', title: 'كورس برمجة للأطفال', body: 'أونلاين من 8 لـ14 سنة، مجموعات صغيرة.', image: 'assets/img/creative-code.png', click: 'https://example.com/code', cta: 'احجز مكان', placement: 'native_card', budget: 3000, status: 'pending', payment_status: 'claimed', ref: 'CMP-CLAIM', days: 2 });
    const c3 = mkCampaign(sport, { brand: 'نادي القوة', title: 'شهر مجاني لأول 100 مشترك', body: 'أقرب فرع ليك على 3 دقايق.', image: 'assets/img/creative-gym.png', click: 'https://example.com/gym', cta: 'اشترك دلوقتي', placement: 'after_deal', budget: 2000, status: 'approved', payment_status: 'paid', ref: 'CMP-PAID-2', days: 8 });
    const c4 = mkCampaign(sport, { brand: 'متجر الرياضة', title: 'عرض الشتاء على الملابس', body: 'خصم 20% على كل الجواكيت لحد آخر الشهر.', image: 'assets/img/creative-sport.png', click: 'https://example.com/winter', cta: 'اتفرج', placement: 'sidebar', budget: 1200, status: 'pending', payment_status: 'unpaid', days: 1 });
    db.campaigns = [c1, c2, c3, c4];

    const addDist = (c, pairs) => {
      const total = pairs.reduce((s, p) => s + p.weight, 0);
      pairs.forEach((p) => {
        db.dist.push({ id: uid('ca_'), campaign_id: c.id, app_id: p.app.id, weight: p.weight, share_percent: +((p.weight / total) * 100).toFixed(2), status: 'active', created_at: now() });
      });
    };
    addDist(c1, [{ app: samsar, weight: 50 }, { app: kora, weight: 30 }, { app: blockchain, weight: 20 }]);
    addDist(c3, [{ app: samsar, weight: 70 }, { app: kora, weight: 30 }]);

    // ترافيك تجريبي للرسوم
    const addEvents = (c, app, perDay) => {
      for (let d = 13; d >= 0; d--) {
        const imp = Math.max(1, Math.round(perDay * (0.65 + Math.random() * 0.7)));
        for (let i = 0; i < imp; i++) db.events.push({ campaign_id: c.id, app_id: app.id, type: 'impression', created_at: new Date(Date.now() - d * 864e5 - Math.random() * 8 * 3600e3).toISOString() });
        const clk = Math.max(0, Math.round(imp * (0.03 + Math.random() * 0.05)));
        for (let i = 0; i < clk; i++) db.events.push({ campaign_id: c.id, app_id: app.id, type: 'click', created_at: new Date(Date.now() - d * 864e5 - Math.random() * 8 * 3600e3).toISOString() });
      }
    };
    addEvents(c1, samsar, 70);
    addEvents(c1, kora, 28);
    addEvents(c1, blockchain, 14);
    addEvents(c3, samsar, 24);
    addEvents(c3, kora, 10);

    computePayouts(db, c1.id);
    computePayouts(db, c3.id);
    return db;
  }

  /* ---------------- منطق مشترك ---------------- */
  function poolOf(c) {
    return money((c.budget * (100 - SETTINGS.platformShare)) / 100);
  }

  function computePayouts(db, campaignId) {
    const c = db.campaigns.find((x) => x.id === campaignId);
    if (!c) return;
    const dist = db.dist.filter((d) => d.campaign_id === campaignId);
    const paidApps = new Set(db.payouts.filter((p) => p.campaign_id === campaignId && p.status === 'paid').map((p) => p.app_id));
    db.payouts = db.payouts.filter((p) => !(p.campaign_id === campaignId && p.status === 'pending'));
    const pool = money((c.budget * (100 - SETTINGS.platformShare)) / 100);
    dist.forEach((d) => {
      if (paidApps.has(d.app_id)) return;
      const app = db.apps.find((a) => a.id === d.app_id);
      if (!app) return;
      const impressions = db.events.filter((e) => e.campaign_id === campaignId && e.app_id === d.app_id && e.type === 'impression').length;
      const clicks = db.events.filter((e) => e.campaign_id === campaignId && e.app_id === d.app_id && e.type === 'click').length;
      db.payouts.push({
        id: uid('pay_'), campaign_id: campaignId, app_id: d.app_id, publisher_id: app.user_id,
        amount: money((pool * d.share_percent) / 100), impressions, clicks, status: 'pending', created_at: now(), paid_at: null,
      });
    });
  }

  function rebuildPayouts(campaignId) {
    computePayouts(DB, campaignId);
    commit();
  }

  function statsFor(campaignId, appId) {
    const ev = DB.events.filter((e) => e.campaign_id === campaignId && (!appId || e.app_id === appId));
    const impressions = ev.filter((e) => e.type === 'impression').length;
    const clicks = ev.filter((e) => e.type === 'click').length;
    return { impressions, clicks, ctr: impressions ? +((clicks / impressions) * 100).toFixed(2) : 0 };
  }

  function appStats(appId) {
    const ev = DB.events.filter((e) => e.app_id === appId);
    const impressions = ev.filter((e) => e.type === 'impression').length;
    const clicks = ev.filter((e) => e.type === 'click').length;
    const earn = DB.payouts.filter((p) => p.app_id === appId).reduce((s, p) => s + p.amount, 0);
    const pending = DB.payouts.filter((p) => p.app_id === appId && p.status === 'pending').reduce((s, p) => s + p.amount, 0);
    return {
      impressions, clicks,
      ctr: impressions ? +((clicks / impressions) * 100).toFixed(2) : 0,
      earnings: money(earn), earnings_pending: money(pending),
      active_campaigns: DB.dist.filter((d) => d.app_id === appId && d.status === 'active').length,
    };
  }

  function seriesFor(filterFn) {
    const out = [];
    for (let d = 13; d >= 0; d--) {
      const day = new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
      const ev = DB.events.filter((e) => e.created_at.slice(0, 10) === day && (!filterFn || filterFn(e)));
      out.push({
        day,
        impressions: ev.filter((e) => e.type === 'impression').length,
        clicks: ev.filter((e) => e.type === 'click').length,
      });
    }
    return out;
  }

  /* ---------------- التهيئة ---------------- */
  let DB = loadStored();
  if (!DB) {
    DB = seed();
    save(DB);
  }

  /* ---------------- API محلي ---------------- */
  const api = {
    settings: SETTINGS,
    placements: PLACEMENTS,
    platforms: PLATFORMS,
    payStatus: PAY_STATUS,
    campaignStatus: C_STATUS,
    code, egp, num, esc, whatsappLink, paymentMessage, poolOf,

    reset() {
      localStorage.removeItem(KEY);
      DB = seed();
      save(DB);
    },

    /* -- جلسة -- */
    me() {
      if (!DB.session) return null;
      const u = DB.users.find((x) => x.id === DB.session);
      return u ? { id: u.id, name: u.name, email: u.email, company: u.company, phone: u.phone, role: u.role } : null;
    },
    logout() { DB.session = null; commit(); },
    login(email, pass) {
      const u = DB.users.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
      if (!u || u.pass !== pass) return { error: 'الإيميل أو الباسورد غلط.' };
      DB.session = u.id;
      commit();
      return { user: api.me() };
    },
    register({ name, email, password, role, company, phone }) {
      name = String(name || '').trim();
      email = String(email || '').trim().toLowerCase();
      if (name.length < 2) return { error: 'اكتب اسمك.' };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: 'الإيميل مش صحيح.' };
      if (String(password || '').length < 8) return { error: 'الباسورد لازم 8 حروف على الأقل.' };
      if (role === 'advertiser' && !String(company || '').trim()) return { error: 'اكتب اسم الشركة.' };
      if (DB.users.some((u) => u.email === email)) return { error: 'الإيميل ده مسجل قبل كده.' };
      const u = { id: uid('usr_'), email, name, company: String(company || '').trim() || null, phone: String(phone || '').trim() || null, pass: password, role: role === 'advertiser' ? 'advertiser' : 'publisher', created_at: now() };
      DB.users.push(u);
      DB.session = u.id;
      commit();
      return { user: api.me() };
    },

    /* -- صاحب تطبيق -- */
    myApps() {
      const me = api.me();
      if (!me) return [];
      return DB.apps.filter((a) => a.user_id === me.id).map((a) => ({ ...a, ...appStats(a.id) }));
    },
    app(id) {
      const a = DB.apps.find((x) => x.id === id);
      if (!a) return null;
      return {
        app: { ...a, ...appStats(a.id) },
        campaigns: DB.dist.filter((d) => d.app_id === id).map((d) => {
          const c = DB.campaigns.find((x) => x.id === d.campaign_id) || {};
          const s = statsFor(c.id, id);
          const earn = DB.payouts.filter((p) => p.campaign_id === c.id && p.app_id === id).reduce((t, p) => t + p.amount, 0);
          return {
            ...c, weight: d.weight, share_percent: d.share_percent, dist_status: d.status,
            impressions: s.impressions, clicks: s.clicks, earn: money(earn),
            advertiser_company: (DB.users.find((u) => u.id === c.advertiser_id) || {}).company,
          };
        }),
        payouts: DB.payouts.filter((p) => p.app_id === id).map((p) => ({ ...p, campaign_title: (DB.campaigns.find((c) => c.id === p.campaign_id) || {}).title })),
        series: seriesFor((e) => e.app_id === id),
      };
    },
    addApp({ name, platform, package_id, website }) {
      const me = api.me();
      if (!me) return { error: 'لازم تدخل الأول.' };
      if (String(name || '').trim().length < 2) return { error: 'اكتب اسم التطبيق.' };
      const a = {
        id: uid('app_'), user_id: me.id, name: String(name).trim(), platform: platform || 'web',
        package_id: String(package_id || '').trim() || null, website: String(website || '').trim() || null,
        api_key: 'dmp_live_' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2),
        status: 'active', created_at: now(),
      };
      DB.apps.push(a);
      commit();
      return { app: { ...a, ...appStats(a.id) } };
    },
    rotateKey(appId) {
      const a = DB.apps.find((x) => x.id === appId);
      if (!a) return { error: 'مش موجود' };
      a.api_key = 'dmp_live_' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      commit();
      return { api_key: a.api_key };
    },
    publisherOverview() {
      const me = api.me();
      const apps = DB.apps.filter((a) => a.user_id === me.id);
      let impressions = 0, clicks = 0, active = 0;
      apps.forEach((a) => { const s = appStats(a.id); impressions += s.impressions; clicks += s.clicks; active += s.active_campaigns; });
      const payouts = DB.payouts.filter((p) => p.publisher_id === me.id);
      const total = payouts.reduce((s, p) => s + p.amount, 0);
      const pending = payouts.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0);
      const paid = payouts.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
      return {
        totals: { apps: apps.length, impressions, clicks, ctr: impressions ? +((clicks / impressions) * 100).toFixed(2) : 0, active_campaigns: active, earnings: money(total), earnings_pending: money(pending), earnings_paid: money(paid) },
        series: seriesFor((e) => apps.some((a) => a.id === e.app_id)),
      };
    },

    /* -- معلن -- */
    myCampaigns() {
      const me = api.me();
      if (!me) return [];
      return DB.campaigns.filter((c) => c.advertiser_id === me.id)
        .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        .map((c) => ({ ...c, stats: statsFor(c.id), apps: DB.dist.filter((d) => d.campaign_id === c.id).length }));
    },
    campaign(id) {
      const c = DB.campaigns.find((x) => x.id === id);
      if (!c) return null;
      const adv = DB.users.find((u) => u.id === c.advertiser_id) || {};
      return {
        ...c, code: code(c.id), stats: statsFor(c.id),
        platform_cut: money((c.budget * SETTINGS.platformShare) / 100),
        apps_pool: poolOf(c),
        whatsapp: whatsappLink(paymentMessage(c)),
        advertiser_name: adv.name, advertiser_company: adv.company,
        distribution: DB.dist.filter((d) => d.campaign_id === id).map((d) => {
          const app = DB.apps.find((a) => a.id === d.app_id) || {};
          const pub = DB.users.find((u) => u.id === app.user_id) || {};
          const s = statsFor(id, d.app_id);
          return { ...d, app_name: app.name, platform: app.platform, publisher_name: pub.name, publisher_email: pub.email, impressions: s.impressions, clicks: s.clicks, amount: money((poolOf(c) * d.share_percent) / 100) };
        }),
      };
    },
    createCampaign(data) {
      const me = api.me();
      if (!me || me.role !== 'advertiser') return { error: 'الحساب ده مش حساب معلن.' };
      const budget = Number(data.budget || 0);
      if (!(budget >= SETTINGS.minBudget)) return { error: 'أقل ميزانية للحملة ' + SETTINGS.minBudget + ' جنيه.' };
      if (!/^https?:\/\/.+/i.test(String(data.click_url || ''))) return { error: 'لينك الإعلان لازم يبدأ بـhttp أو https.' };
      if (String(data.title || '').trim().length < 2) return { error: 'اكتب عنوان الإعلان.' };
      const c = {
        id: uid('cmp_'), advertiser_id: me.id, brand: String(data.brand || me.company || '').trim() || null,
        title: String(data.title).trim(), body: String(data.body || '').trim() || null,
        image_url: String(data.image_url || '').trim() || null, click_url: String(data.click_url).trim(),
        cta: String(data.cta || '').trim() || 'اعرف أكتر', placement: data.placement || 'banner',
        budget: money(budget), contact_name: me.name, contact_phone: me.phone, contact_email: me.email,
        status: 'pending', admin_note: null, payment_status: 'unpaid', payment_method: null, payment_ref: null, paid_at: null,
        created_at: now(),
      };
      DB.campaigns.push(c);
      commit();
      return { campaign: api.campaign(c.id) };
    },
    payCampaign(id) {
      const c = DB.campaigns.find((x) => x.id === id);
      if (!c) return { error: 'مش موجود' };
      if (c.payment_status === 'paid') return { error: 'الحملة مدفوعة بالفعل.' };
      c.payment_status = 'claimed';
      c.payment_method = 'whatsapp';
      c.payment_ref = code(c.id);
      commit();
      return { campaign: api.campaign(c.id) };
    },
    advertiserOverview() {
      const me = api.me();
      const list = DB.campaigns.filter((c) => c.advertiser_id === me.id);
      let impressions = 0, clicks = 0, budget = 0;
      list.forEach((c) => { const s = statsFor(c.id); impressions += s.impressions; clicks += s.clicks; budget += c.budget; });
      return {
        totals: {
          campaigns: list.length,
          pending: list.filter((c) => c.status === 'pending').length,
          active: list.filter((c) => c.status === 'approved').length,
          impressions, clicks, ctr: impressions ? +((clicks / impressions) * 100).toFixed(2) : 0,
          budget: money(budget),
        },
        series: seriesFor((e) => list.some((c) => c.id === e.campaign_id)),
      };
    },

    /* -- إدارة -- */
    adminOverview() {
      const paidCamps = DB.campaigns.filter((c) => c.status === 'approved' || c.status === 'ended');
      const budget = paidCamps.reduce((s, c) => s + c.budget, 0);
      return {
        totals: {
          publishers: DB.users.filter((u) => u.role === 'publisher').length,
          advertisers: DB.users.filter((u) => u.role === 'advertiser').length,
          apps: DB.apps.length,
          pending: DB.campaigns.filter((c) => c.status === 'pending').length,
          active_campaigns: DB.campaigns.filter((c) => c.status === 'approved').length,
          impressions_today: DB.events.filter((e) => e.type === 'impression' && e.created_at.slice(0, 10) === new Date().toISOString().slice(0, 10)).length,
          impressions_total: DB.events.filter((e) => e.type === 'impression').length,
          clicks_total: DB.events.filter((e) => e.type === 'click').length,
          budget_total: money(budget),
          platform_revenue: money((budget * SETTINGS.platformShare) / 100),
          payouts_pending: money(DB.payouts.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0)),
          payouts_paid: money(DB.payouts.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0)),
          payments_claimed: DB.campaigns.filter((c) => c.payment_status === 'claimed').length,
        },
        series: seriesFor(),
        topApps: DB.apps.map((a) => {
          const s = appStats(a.id);
          return { id: a.id, name: a.name, platform: a.platform, email: (DB.users.find((u) => u.id === a.user_id) || {}).email, impressions: s.impressions, clicks: s.clicks, earn: s.earnings };
        }).sort((x, y) => y.impressions - x.impressions).slice(0, 8),
      };
    },
    adminCampaigns(status) {
      const list = DB.campaigns
        .filter((c) => status === 'all' || c.status === status)
        .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        .map((c) => {
          const adv = DB.users.find((u) => u.id === c.advertiser_id) || {};
          const s = statsFor(c.id);
          return { ...c, advertiser_name: adv.name, advertiser_company: adv.company, advertiser_email: adv.email, apps_count: DB.dist.filter((d) => d.campaign_id === c.id).length, impressions: s.impressions, clicks: s.clicks };
        });
      return list;
    },
    confirmPayment(id, note) {
      const c = DB.campaigns.find((x) => x.id === id);
      if (!c) return { error: 'مش موجود' };
      c.payment_status = 'paid';
      c.paid_at = now();
      if (note) c.admin_note = note;
      commit();
      return { campaign: api.campaign(id) };
    },
    rejectPayment(id, note) {
      const c = DB.campaigns.find((x) => x.id === id);
      if (!c) return { error: 'مش موجود' };
      c.payment_status = 'unpaid';
      c.payment_ref = null;
      if (note) c.admin_note = note;
      commit();
      return { campaign: api.campaign(id) };
    },
    distribute(id, items, note) {
      const c = DB.campaigns.find((x) => x.id === id);
      if (!c) return { error: 'مش موجود' };
      const clean = items.filter((it) => DB.apps.some((a) => a.id === it.app_id));
      if (!clean.length) return { error: 'اختار تطبيق واحد على الأقل.' };
      const total = clean.reduce((s, x) => s + Math.max(1, Number(x.weight) || 1), 0);
      DB.dist = DB.dist.filter((d) => d.campaign_id !== id);
      clean.forEach((it) => {
        DB.dist.push({
          id: uid('ca_'), campaign_id: id, app_id: it.app_id,
          weight: Math.max(1, Number(it.weight) || 1),
          share_percent: +(((Math.max(1, Number(it.weight) || 1)) / total) * 100).toFixed(2),
          status: 'active', created_at: now(),
        });
      });
      if (note !== undefined) c.admin_note = note || null;
      commit();
      rebuildPayouts(id);
      return { campaign: api.campaign(id) };
    },
    approve(id) {
      const c = DB.campaigns.find((x) => x.id === id);
      if (!c) return { error: 'مش موجود' };
      if (c.payment_status !== 'paid') return { error: 'الحملة مش مدفوعة. أكّد الدفع الأول قبل ما تشتغل.' };
      c.status = 'approved';
      commit();
      return { campaign: api.campaign(id) };
    },
    reject(id, note) {
      const c = DB.campaigns.find((x) => x.id === id);
      if (!c) return { error: 'مش موجود' };
      c.status = 'rejected';
      c.admin_note = note || null;
      DB.payouts = DB.payouts.filter((p) => !(p.campaign_id === id && p.status === 'pending'));
      commit();
      return { ok: true };
    },
    setStatus(id, status) {
      const c = DB.campaigns.find((x) => x.id === id);
      if (!c) return { error: 'مش موجود' };
      c.status = status;
      commit();
      return { ok: true };
    },
    payouts() {
      return DB.payouts.map((p) => {
        const c = DB.campaigns.find((x) => x.id === p.campaign_id) || {};
        const app = DB.apps.find((a) => a.id === p.app_id) || {};
        const pub = DB.users.find((u) => u.id === p.publisher_id) || {};
        return { ...p, campaign_title: c.title, app_name: app.name, publisher_name: pub.name, publisher_email: pub.email };
      }).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    },
    markPaid(payoutId) {
      const p = DB.payouts.find((x) => x.id === payoutId);
      if (!p) return { error: 'مش موجود' };
      p.status = 'paid';
      p.paid_at = now();
      commit();
      return { ok: true };
    },
    recomputeAll() {
      const ids = [...new Set(DB.payouts.filter((p) => p.status === 'pending').map((p) => p.campaign_id))];
      ids.forEach(rebuildPayouts);
      return { ok: true, campaigns: ids.length };
    },
    publishers() {
      return DB.users.filter((u) => u.role === 'publisher').map((u) => {
        const apps = DB.apps.filter((a) => a.user_id === u.id);
        const st = apps.reduce((acc, a) => { const s = appStats(a.id); acc.impressions += s.impressions; acc.clicks += s.clicks; return acc; }, { impressions: 0, clicks: 0 });
        const payouts = DB.payouts.filter((p) => p.publisher_id === u.id);
        return { ...u, apps: apps.length, impressions: st.impressions, clicks: st.clicks, earn: money(payouts.reduce((s, p) => s + p.amount, 0)), pending: money(payouts.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0)) };
      });
    },
    advertisers() {
      return DB.users.filter((u) => u.role === 'advertiser').map((u) => {
        const cs = DB.campaigns.filter((c) => c.advertiser_id === u.id);
        let impressions = 0;
        cs.forEach((c) => { impressions += statsFor(c.id).impressions; });
        return { ...u, campaigns: cs.length, budget: money(cs.filter((c) => c.status === 'approved' || c.status === 'ended').reduce((s, c) => s + c.budget, 0)), impressions };
      });
    },
    allApps() {
      return DB.apps.map((a) => {
        const s = appStats(a.id);
        const pub = DB.users.find((u) => u.id === a.user_id) || {};
        return { ...a, publisher_name: pub.name, publisher_email: pub.email, ...s, campaigns_count: s.active_campaigns, earn: s.earnings };
      });
    },

    /** محاكاة اختيار الإعلان: اختيار مرجّح بالوزن */
    serveAd(appKey, placement) {
      const app = DB.apps.find((a) => a.api_key === appKey);
      if (!app) return { error: 'invalid_key' };
      const rows = DB.dist.filter((d) => d.app_id === app.id && d.status === 'active')
        .map((d) => ({ d, c: DB.campaigns.find((x) => x.id === d.campaign_id) }))
        .filter((x) => x.c && x.c.status === 'approved' && (!placement || x.c.placement === placement));
      if (!rows.length) return { ad: null };
      const total = rows.reduce((s, x) => s + x.d.weight, 0);
      let r = Math.random() * total;
      let picked = rows[rows.length - 1];
      for (const row of rows) { r -= row.d.weight; if (r <= 0) { picked = row; break; } }
      DB.events.push({ campaign_id: picked.c.id, app_id: app.id, type: 'impression', created_at: now() });
      commit();
      return { ad: picked.c, app };
    },
    clickAd(campaignId, appId) {
      DB.events.push({ campaign_id: campaignId, app_id: appId, type: 'click', created_at: now() });
      commit();
    },
  };

  global.DemoAPI = api;
})(window);
