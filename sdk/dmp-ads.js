/*!
 * DMP Ads — SDK الويب (نسخة ستاتيك)
 * منصة «مصمم يبقى مبرمج»
 * نسخة 1.0 — ملف واحد، من غير أي مكتبات خارجية.
 *
 * الاستخدام:
 *   <script src="https://anasosamadev.github.io/dmp-demo/sdk/dmp-ads.js"
 *           data-key="dmp_live_demo_anas" data-placement="banner"></script>
 *   <div id="ad-slot"></div>
 *
 * اختياري: data-slot="#ad-slot"  data-feed="ads.json"  data-debug="1"
 */
(function (global) {
  'use strict';

  var SCRIPT = document.currentScript || (function () {
    var all = document.querySelectorAll('script[data-key]');
    return all.length ? all[all.length - 1] : null;
  })();

  var CFG = {
    key: SCRIPT ? SCRIPT.getAttribute('data-key') : null,
    placement: (SCRIPT && SCRIPT.getAttribute('data-placement')) || 'banner',
    slot: (SCRIPT && SCRIPT.getAttribute('data-slot')) || '#ad-slot',
    feed: (SCRIPT && SCRIPT.getAttribute('data-feed')) || 'ads.json',
    debug: !!(SCRIPT && SCRIPT.hasAttribute('data-debug'))
  };

  var SRC = SCRIPT && SCRIPT.src ? SCRIPT.src : location.href;
  var FEED_URL;
  try { FEED_URL = new URL(CFG.feed, SRC).href; } catch (e) { FEED_URL = CFG.feed; }

  var LS = {
    events: 'dmp_sdk_events_v1',
    stats: 'dmp_sdk_stats_v1',
    last: 'dmp_sdk_last_v1',
    session: 'dmp_sdk_session_v1'
  };

  var mounted = false;
  var lastSource = null;

  /* ---------------- تخزين ---------------- */
  function readJSON(k, fallback) {
    try {
      var raw = localStorage.getItem(k);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }

  function writeJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  function sessionId() {
    var s = null;
    try { s = sessionStorage.getItem(LS.session); } catch (e) {}
    if (!s) {
      s = 's_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      try { sessionStorage.setItem(LS.session, s); } catch (e) {}
    }
    return s;
  }

  function track(type, ad, placement) {
    var ev = {
      type: type,
      ad_id: ad ? ad.id : null,
      campaign_id: ad ? (ad.campaign_id || ad.id) : null,
      app_key: CFG.key,
      placement: placement || CFG.placement,
      session: sessionId(),
      url: location.href,
      ts: new Date().toISOString()
    };
    var events = readJSON(LS.events, []);
    events.push(ev);
    if (events.length > 500) events = events.slice(events.length - 500);
    writeJSON(LS.events, events);

    if (ad) {
      var stats = readJSON(LS.stats, {});
      var k = ad.id;
      if (!stats[k]) stats[k] = { impressions: 0, clicks: 0, title: ad.title || '', brand: ad.brand || '' };
      if (type === 'impression') stats[k].impressions += 1;
      if (type === 'click') stats[k].clicks += 1;
      stats[k].last_at = ev.ts;
      writeJSON(LS.stats, stats);
    }
    return ev;
  }

  /* ---------------- تحميل الأعلانات ---------------- */
  function fetchFeed() {
    return fetch(FEED_URL, { cache: 'no-store', credentials: 'omit' }).then(function (r) {
      if (!r.ok) throw new Error('dmp_feed_http_' + r.status);
      return r.json();
    });
  }

  /** بيانات مضمّنة جاهزة (من dmp-ads.data.js) — شغالة حتى لو الصفحة من file:// */
  function inlineData() {
    var d = global.DMP_ADS_DATA;
    return d && Object.prototype.toString.call(d.ads) === '[object Array]' ? d : null;
  }

  function explainError(err) {
    var reason = (err && err.message) || String(err);
    if (location.protocol === 'file:') {
      return {
        short:
          'الإعلان مش ظاهر: الصفحة مفتوحة من الجهاز (file://) والمتصفح بيمنع قراءة ads.json. ' +
          'ضيف dmp-ads.data.js قبل dmp-ads.js.',
        full:
          'مش قادر يقرا ads.json لأن الصفحة مفتوحة من الجهاز (file://) والمتصفح بيمنع القراءة. ' +
          'الحل: ضيف السطر ده قبل سكريبت dmp-ads.js:  <script src=".../sdk/dmp-ads.data.js"><\/script>'
      };
    }
    return {
      short: 'الإعلان مش ظاهر: تعذّر تحميل بيانات الإعلانات (' + reason + '). شوف الكونسول.',
      full:
        'تعذّر تحميل ads.json من ' + FEED_URL + ' (' + reason + '). ' +
        'لو اللعبة على دومين تاني، استخدم dmp-ads.data.js بدل الـfetch.'
    };
  }

  function activeAds(feed, placement) {
    var list = (feed && feed.ads) || [];
    var now = Date.now();
    return list.filter(function (a) {
      if (!a || !a.id) return false;
      if (a.status && a.status !== 'approved') return false;
      if (a.payment_status && a.payment_status !== 'paid') return false;
      var places = a.placements || (a.placement ? [a.placement] : []);
      if (placement && places.length && places.indexOf(placement) === -1) return false;
      if (a.apps && a.apps.length && CFG.key && a.apps.indexOf(CFG.key) === -1 && a.apps.indexOf('*') === -1) return false;
      if (a.starts_at && new Date(a.starts_at).getTime() > now) return false;
      if (a.ends_at && new Date(a.ends_at).getTime() < now) return false;
      return true;
    });
  }

  /** اختيار مرجّح بالوزن، مع تجنّب تكرار نفس الإعلان مرتين ورا بعض */
  function pick(ads, placement) {
    if (!ads.length) return null;
    var last = readJSON(LS.last, {});
    var lastId = last[placement || 'any'];
    var pool = ads.length > 1 ? ads.filter(function (a) { return a.id !== lastId; }) : ads;
    if (!pool.length) pool = ads;
    var total = pool.reduce(function (s, a) { return s + (Number(a.weight) > 0 ? Number(a.weight) : 1); }, 0);
    var r = Math.random() * total;
    var chosen = pool[pool.length - 1];
    for (var i = 0; i < pool.length; i++) {
      r -= (Number(pool[i].weight) > 0 ? Number(pool[i].weight) : 1);
      if (r <= 0) { chosen = pool[i]; break; }
    }
    last[placement || 'any'] = chosen.id;
    writeJSON(LS.last, last);
    return chosen;
  }

  /* ---------------- ستايل ---------------- */
  var CSS = [
    '.dmp-ad{direction:rtl;text-align:right;font-family:"Cairo","Noto Sans Arabic","Segoe UI",Tahoma,sans-serif;color:#0e1120;box-sizing:border-box;position:relative;background:#fff;border:1px solid #e6e8f2;border-radius:16px;box-shadow:0 10px 30px -22px rgba(16,20,40,.45);overflow:hidden}',
    '.dmp-ad *{box-sizing:border-box;margin:0;padding:0;font-family:inherit}',
    '.dmp-ad .dmp-tag{align-self:flex-start;font-size:9.5px;font-weight:700;letter-spacing:.3px;color:#8b90a6;background:#f4f5fb;border-radius:6px;padding:2px 6px}',
    '.dmp-ad .dmp-x{position:absolute;top:8px;inset-inline-end:8px;width:26px;height:26px;border:0;border-radius:8px;background:rgba(255,255,255,.94);box-shadow:0 2px 8px -4px rgba(16,20,40,.5);color:#6b7185;font-size:13px;line-height:1;cursor:pointer;z-index:3}',
    '.dmp-ad .dmp-x:hover{background:#e6e8f2;color:#0e1120}',
    '.dmp-ad .dmp-text{display:flex;flex-direction:column;gap:6px;min-width:0}',
    '.dmp-ad .dmp-thumb{width:100%;display:block;object-fit:cover;background:#eef0f7}',
    '.dmp-ad .dmp-in{padding:14px 16px;display:flex;flex-direction:column;gap:10px}',
    '.dmp-ad .dmp-brand{font-size:11px;font-weight:800;color:#5b4bff;letter-spacing:.2px}',
    '.dmp-ad .dmp-title{font-size:15px;font-weight:800;line-height:1.45;color:#0e1120}',
    '.dmp-ad .dmp-body{font-size:12.5px;line-height:1.65;color:#6b7185}',
    '.dmp-ad .dmp-actions{display:flex;align-items:center;gap:8px;margin-top:2px;flex-wrap:wrap}',
    '.dmp-ad .dmp-cta{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 16px;border:0;border-radius:10px;background:#5b4bff;color:#fff;font-weight:800;font-size:12.5px;text-decoration:none;cursor:pointer}',
    '.dmp-ad .dmp-cta:hover{background:#4436d6}',
    '.dmp-ad .dmp-wa{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px;border-radius:10px;border:1px solid #d6f0e2;background:#effaf4;color:#128c5b;font-weight:800;font-size:12px;text-decoration:none}',
    '.dmp-ad .dmp-wa:hover{background:#e2f6ec}',
    '.dmp-ad .dmp-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px dashed #eceefa;padding:8px 16px;font-size:10.5px;color:#a7abbb}',
    '.dmp-ad.dmp-fmt-banner{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px}',
    '.dmp-ad.dmp-fmt-banner .dmp-thumb{order:1;width:56px;height:56px;border-radius:12px;flex:none}',
    '.dmp-ad.dmp-fmt-banner .dmp-in{order:2;padding:0;flex:1;min-width:0;flex-direction:row;align-items:center;justify-content:space-between;gap:10px}',
    '.dmp-ad.dmp-fmt-banner .dmp-text{gap:3px;flex:1}',
    '.dmp-ad.dmp-fmt-banner .dmp-brand{font-size:10.5px}',
    '.dmp-ad.dmp-fmt-banner .dmp-title{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.dmp-ad.dmp-fmt-banner .dmp-body{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.dmp-ad.dmp-fmt-banner .dmp-tag{display:none}',
    '.dmp-ad.dmp-fmt-banner .dmp-actions{flex:none;margin:0}',
    '.dmp-ad.dmp-fmt-banner .dmp-cta{height:34px;padding:0 14px;flex:none}',
    '.dmp-ad.dmp-fmt-banner .dmp-wa{display:none}',
    '.dmp-ad.dmp-fmt-banner .dmp-x{order:3;position:static;flex:none}',
    '@media (max-width:520px){',
    '  .dmp-ad.dmp-fmt-banner{flex-wrap:wrap}',
    '  .dmp-ad.dmp-fmt-banner .dmp-in{flex-direction:column;align-items:stretch;gap:8px}',
    '  .dmp-ad.dmp-fmt-banner .dmp-title,.dmp-ad.dmp-fmt-banner .dmp-body{white-space:normal;overflow:visible;text-overflow:clip}',
    '  .dmp-ad.dmp-fmt-banner .dmp-cta{width:100%;justify-content:center;height:38px}',
    '  .dmp-ad.dmp-fmt-banner .dmp-x{align-self:flex-start}',
    '  .dmp-ad .dmp-in{padding:12px 14px}',
    '}',
    '.dmp-ad.dmp-fmt-sidebar .dmp-thumb{height:132px}',
    '.dmp-ad.dmp-fmt-interstitial{max-width:380px;margin:0 auto}',
    '.dmp-ad.dmp-fmt-interstitial .dmp-thumb{height:170px}',
    '.dmp-ad.dmp-fmt-interstitial .dmp-title{font-size:17px;text-align:center}',
    '.dmp-ad.dmp-fmt-interstitial .dmp-body{text-align:center}',
    '.dmp-ad.dmp-fmt-interstitial .dmp-actions{justify-content:center}',
    '.dmp-ad .dmp-note{font-size:10.5px;color:#c0392b;background:#fdecea;border-radius:8px;padding:6px 8px}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('dmp-ads-css')) return;
    var s = document.createElement('style');
    s.id = 'dmp-ads-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------- رسم الإعلان ---------------- */
  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  function resolveAsset(path, ad) {
    if (!path) return '';
    if (/^(https?:|data:|\/)/i.test(path)) return path;
    var base = (ad && ad.__base) || FEED_URL;
    try { return new URL(path, base).href; } catch (e) { return path; }
  }

  function waLink(ad) {
    var num = ad.whatsapp || '';
    if (!num) return '';
    var msg = 'مرحبًا، شفت إعلان «' + (ad.title || '') + '» على منصة «مصمم يبقى مبرمج» وعايز أعرف أكتر.';
    return 'https://wa.me/' + String(num).replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent(msg);
  }

  function render(ad, container, placement) {
    injectCSS();
    var fmt = String(ad.format || placement || 'banner').replace(/[^a-z_]/g, '');
    var box = el('div', 'dmp-ad dmp-fmt-' + fmt);
    box.setAttribute('data-dmp-ad', ad.id);
    box.setAttribute('dir', 'rtl');

    var close = el('button', 'dmp-x');
    close.type = 'button';
    close.setAttribute('aria-label', 'إغلاق الإعلان');
    close.textContent = '✕';
    close.addEventListener('click', function () { box.remove(); });
    box.appendChild(close);

    if (ad.image_url) {
      var img = el('img', 'dmp-thumb');
      img.src = resolveAsset(ad.image_url, ad);
      img.alt = ad.brand || ad.title || '';
      img.loading = 'lazy';
      box.appendChild(img);
    }

    var inner = el('div', 'dmp-in');
    var textWrap = el('div', 'dmp-text');

    var tag = el('span', 'dmp-tag');
    tag.textContent = 'إعلان';
    textWrap.appendChild(tag);

    if (ad.brand) {
      var brand = el('div', 'dmp-brand');
      brand.textContent = ad.brand;
      textWrap.appendChild(brand);
    }
    var title = el('div', 'dmp-title');
    title.textContent = ad.title || '';
    textWrap.appendChild(title);

    if (ad.body) {
      var body = el('div', 'dmp-body');
      body.textContent = ad.body;
      textWrap.appendChild(body);
    }
    inner.appendChild(textWrap);

    var actions = el('div', 'dmp-actions');
    var cta = el('a', 'dmp-cta');
    cta.href = ad.click_url || '#';
    cta.target = '_blank';
    cta.rel = 'noopener sponsored';
    cta.textContent = ad.cta || 'اعرف أكتر';
    cta.addEventListener('click', function () { track('click', ad, placement); });
    actions.appendChild(cta);

    var wa = waLink(ad);
    if (wa) {
      var w = el('a', 'dmp-wa');
      w.href = wa;
      w.target = '_blank';
      w.rel = 'noopener';
      w.textContent = 'واتساب';
      w.addEventListener('click', function () { track('click', ad, placement); });
      actions.appendChild(w);
    }
    inner.appendChild(actions);
    box.appendChild(inner);

    if (fmt !== 'banner') {
      var foot = el('div', 'dmp-foot');
      var left = el('span');
      left.textContent = 'إعلان من شبكة «مصمم يبقى مبرمج»';
      var right = el('span');
      right.textContent = 'Sponsored';
      foot.appendChild(left);
      foot.appendChild(right);
      box.appendChild(foot);
    }

    container.innerHTML = '';
    container.appendChild(box);

    // الظهور بيتسجل بعد ثانية واحدة من ظهور الإعلان في الشاشة
    if ('IntersectionObserver' in global) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            io.disconnect();
            setTimeout(function () { track('impression', ad, placement); }, 1000);
          }
        });
      }, { threshold: 0.5 });
      io.observe(box);
    } else {
      setTimeout(function () { track('impression', ad, placement); }, 1000);
    }

    return box;
  }

  function debugNote(container, text) {
    if (!CFG.debug || !container) return;
    injectCSS();
    var d = el('div', 'dmp-ad');
    var p = el('div', 'dmp-in');
    var n = el('div', 'dmp-note');
    n.textContent = 'DMPAds (تشخيص): ' + text;
    p.appendChild(n);
    d.appendChild(p);
    container.innerHTML = '';
    container.appendChild(d);
  }

  function findSlot(sel) {
    if (!sel) return null;
    if (typeof sel === 'string' && sel.charAt(0) === '#') return document.getElementById(sel.slice(1));
    return document.querySelector(sel);
  }

  /* ---------------- التشغيل ---------------- */
  function init(opts) {
    opts = opts || {};
    if (opts.key) CFG.key = opts.key;
    if (opts.placement) CFG.placement = opts.placement;
    if (opts.slot) CFG.slot = opts.slot;
    if (opts.feed) {
      CFG.feed = opts.feed;
      try { FEED_URL = new URL(opts.feed, SRC).href; } catch (e) { FEED_URL = opts.feed; }
    }
    if (opts.debug) CFG.debug = true;

    var container = findSlot(CFG.slot);
    if (!container) {
      console.warn('[DMPAds] مفيش عنصر للموضع: ' + CFG.slot);
      return Promise.resolve(null);
    }
    if (!CFG.key) {
      console.warn('[DMPAds] ناقص data-key في تاج السكريبت');
      debugNote(container, 'ناقص data-key في تاج السكريبت');
      return Promise.resolve(null);
    }
    if (mounted && !opts.force) return Promise.resolve(null);

    var inline = inlineData();
    var loaded = inline ? Promise.resolve(inline) : fetchFeed();
    lastSource = inline ? 'inline' : 'fetch';
    if (CFG.debug) {
      console.info('[DMPAds] مصدر البيانات: ' + (inline ? 'dmp-ads.data.js (مضمّنة، من غير fetch)' : FEED_URL));
    }

    return loaded.then(function (feed) {
      var base = (feed && feed.__base) || FEED_URL;
      var ads = activeAds(feed, CFG.placement).map(function (a) {
        if (!a.__base) a.__base = base;
        return a;
      });
      if (!ads.length) {
        console.info('[DMPAds] مفيش إعلان متاح للموضع: ' + CFG.placement);
        return null;
      }
      var ad = pick(ads, CFG.placement);
      mounted = true;
      render(ad, container, CFG.placement);
      return ad;
    }).catch(function (err) {
      var info = explainError(err);
      console.warn('[DMPAds] ' + info.full);
      debugNote(container, info.short);
      return null;
    });
  }

  var API = {
    version: '1.0',
    config: CFG,
    init: init,
    mount: init,
    feedUrl: function () { return FEED_URL; },
    source: function () { return lastSource; },
    stats: function () {
      var stats = readJSON(LS.stats, {});
      var total = { impressions: 0, clicks: 0 };
      Object.keys(stats).forEach(function (k) {
        total.impressions += stats[k].impressions || 0;
        total.clicks += stats[k].clicks || 0;
      });
      total.ctr = total.impressions ? Math.round((total.clicks / total.impressions) * 10000) / 100 : 0;
      return { total: total, byAd: stats };
    },
    events: function () { return readJSON(LS.events, []); },
    reset: function () {
      [LS.events, LS.stats, LS.last].forEach(function (k) {
        try { localStorage.removeItem(k); } catch (e) {}
      });
      return true;
    }
  };

  global.DMPAds = API;

  function boot() { init(); }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
