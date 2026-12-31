#!/usr/bin/env node
// build.mjs — يقرأ data.json ويبني index.html (بلا أي مكتبات خارجية)
// الاستخدام: node build.mjs [مسار الإخراج]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, 'data.json'), 'utf8'));
const out = process.argv[2] || join(here, 'index.html');

const ads = data.ads;
const known = ads.filter(a => a.salary_known);
const unknown = ads.filter(a => !a.salary_known);
const markets = [...new Set(ads.map(a => a.market))];
const cities = [...new Set(ads.map(a => a.city.replace(/\s*\(.*\)\s*/, '').split(' / ')[0]))];
const recent = ads.filter(a => a.within_30_days === true);
const recentEm = recent.filter(a => a.market === 'الإمارات').length;
const recentSa = recent.filter(a => a.market === 'السعودية').length;

const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = n => String(n).replace(/[0-9]/g, d => AR[+d]);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const row = a => `
      <article class="row" data-market="${esc(a.market)}" data-known="${a.salary_known ? '1' : '0'}">
        <div class="cell company">
          <h3 class="co">${esc(a.company)}</h3>
          <p class="city">${esc(a.city)} · ${esc(a.market)}</p>
        </div>
        <div class="cell role">
          <span class="lbl">المسمّى</span>
          <p class="title">${esc(a.title)}</p>
        </div>
        <div class="cell pay">
          <span class="lbl">الراتب المعلن</span>
          <p class="sal${a.salary_known ? '' : ' none'}">${esc(a.salary_display)}</p>
          <p class="src">${esc(a.salary_note)}</p>
        </div>
        <div class="cell when">
          <span class="lbl">تاريخ النشر</span>
          <p class="date">${esc(a.date_display)}</p>
          ${a.date_hijri ? `<p class="hij">${esc(a.date_hijri)}</p>` : ''}
        </div>
        <div class="cell state">
          <span class="lbl">الحالة</span>
          <p><span class="badge ${esc(a.status_kind)}">${esc(a.status_label || a.status)}</span></p>
          <p class="src">${esc(a.status_note)}</p>
        </div>
        <div class="cell link">
          <a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">الإعلان الأصلي<span aria-hidden="true"> ↗</span></a>
          <p class="src">${esc(a.source)}</p>
        </div>
      </article>`;

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>من يوظّف الأتمتة في الخليج هذا الأسبوع؟ | ${ar(ads.length)} إعلانات موثّقة</title>
<meta name="description" content="لوحة إعلانات وظائف الأتمتة ووكلاء الذكاء الاصطناعي في الخليج، من إعلانات منشورة علنًا. آخر تحديث ${esc(data.meta.updated_display)}.">
<meta name="theme-color" content="#0b3b3f">
<style>
*,*::before,*::after{box-sizing:border-box}
:root{
  --paper:#fbfaf7; --ink:#121a20; --muted:#5c6873; --line:#e3ded4;
  --accent:#0b5c63; --accent-ink:#08434a; --accent-soft:#e4efef;
  --amber:#9a5b0e; --amber-soft:#fbeed8; --gray:#4b5560; --gray-soft:#eceff1;
  --radius:14px;
}
html{-webkit-text-size-adjust:100%}
body{
  margin:0; background:var(--paper); color:var(--ink);
  font-family:"Segoe UI","Noto Naskh Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif;
  font-size:16px; line-height:1.65;
}
a{color:var(--accent-ink); text-underline-offset:3px}
.wrap{width:100%; max-width:1120px; margin:0 auto; padding:0 18px}

/* ---------- hero ---------- */
.hero{
  background:
    radial-gradient(120% 90% at 85% -10%, #17727a 0%, rgba(23,114,122,0) 55%),
    linear-gradient(180deg,#0b3b3f 0%,#08303a 100%);
  color:#f4f7f6; padding:34px 0 30px;
}
.kicker{
  display:inline-flex; align-items:center; gap:8px; font-size:12.5px; letter-spacing:.2px;
  background:rgba(255,255,255,.12); border:1px solid rgba(255,255,255,.22);
  padding:5px 11px; border-radius:999px; margin:0 0 16px;
}
.dot{width:7px;height:7px;border-radius:50%;background:#57d9b0;display:inline-block}
h1{
  margin:0 0 12px; font-size:clamp(26px,6.4vw,42px); line-height:1.25; font-weight:800;
  letter-spacing:-.2px; max-width:20ch;
}
.answer{
  margin:0 0 14px; padding:11px 14px; border-radius:12px; max-width:62ch;
  background:rgba(255,255,255,.10); border:1px solid rgba(255,255,255,.20);
  font-size:clamp(13.5px,3.4vw,15.5px); color:#eaf3f2; line-height:1.7;
}
.answer b{color:#fff}
.lead{margin:0 0 18px; font-size:clamp(14.5px,3.6vw,17px); color:#d3e3e2; max-width:62ch}
.stamp{
  display:flex; flex-wrap:wrap; gap:6px 14px; align-items:baseline;
  font-size:13px; color:#bcd6d5; border-top:1px solid rgba(255,255,255,.16); padding-top:14px;
}
.stamp b{color:#fff; font-weight:700}

/* ---------- stats ---------- */
.stats{display:grid; grid-template-columns:repeat(2,1fr); gap:10px; margin:-22px 0 0}
.stat{
  background:#fff; border:1px solid var(--line); border-radius:var(--radius);
  padding:14px 14px 12px; box-shadow:0 6px 18px rgba(12,30,34,.06);
}
.stat .n{display:block; font-size:clamp(24px,7vw,32px); font-weight:800; color:var(--accent-ink); line-height:1.15}
.stat .k{display:block; font-size:12.5px; color:var(--muted); margin-top:2px}

/* ---------- filters ---------- */
.filters{display:flex; gap:8px; overflow-x:auto; padding:22px 0 4px; scrollbar-width:none}
.filters::-webkit-scrollbar{display:none}
.chip{
  flex:0 0 auto; font:inherit; font-size:13.5px; padding:7px 14px; border-radius:999px;
  border:1px solid var(--line); background:#fff; color:var(--ink); cursor:pointer;
}
.chip[aria-pressed="true"]{background:var(--accent); border-color:var(--accent); color:#fff}
.count{font-size:12.5px; color:var(--muted); margin:10px 2px 0}

/* ---------- list ---------- */
.list{margin:10px 0 0; display:grid; gap:10px}
.head{display:none}
.row{
  background:#fff; border:1px solid var(--line); border-radius:var(--radius);
  padding:13px 14px; display:grid; grid-template-columns:1fr 1fr; gap:10px 12px;
}
@media (max-width:819px){.row .company,.row .role,.row .pay,.row .link{grid-column:1 / -1}}
.row[hidden]{display:none}
.co{margin:0; font-size:16.5px; font-weight:800; line-height:1.35}
.city{margin:2px 0 0; font-size:12.5px; color:var(--muted)}
.lbl{display:block; font-size:11px; letter-spacing:.3px; color:var(--muted); margin-bottom:2px}
.title{margin:0; font-size:14.5px; line-height:1.5}
.sal{margin:0; font-size:15px; font-weight:700; color:var(--accent-ink)}
.sal.none{color:var(--gray); font-weight:600}
.src{margin:3px 0 0; font-size:11.5px; color:var(--muted); line-height:1.45}
.date{margin:0; font-size:14px}
.hij{margin:1px 0 0; font-size:11.5px; color:var(--muted)}
.badge{
  display:inline-block; font-size:12px; font-weight:700; padding:3px 10px; border-radius:999px;
  border:1px solid transparent;
}
.badge.open{background:var(--accent-soft); color:var(--accent-ink); border-color:#cfe2e2}
.badge.closing{background:var(--amber-soft); color:var(--amber); border-color:#f0dcb8}
.badge.stale,.badge.undated{background:var(--gray-soft); color:var(--gray); border-color:#dde2e6}
.link a{font-size:14px; font-weight:700; text-decoration:none; border-bottom:2px solid #cfe2e2}
.link a:hover{border-bottom-color:var(--accent)}

/* ---------- numbers ---------- */
.numbers{margin:34px 0 0}
h2{font-size:clamp(19px,4.6vw,24px); margin:0 0 12px; line-height:1.35}
.nums{display:grid; gap:10px}
.num{
  background:#fff; border:1px solid var(--line); border-right:4px solid var(--accent);
  border-radius:12px; padding:13px 15px;
}
.num .big{font-size:19px; font-weight:800; color:var(--accent-ink); display:block; line-height:1.4}
.num .cap{font-size:13px; color:var(--muted); margin:3px 0 0}
.num .calc{font-size:11.5px; color:var(--muted); margin:5px 0 0}

/* ---------- footer ---------- */
footer{margin:34px 0 0; padding:20px 0 34px; border-top:1px solid var(--line); color:var(--muted); font-size:12.5px}
footer p{margin:0 0 7px}
footer b{color:var(--ink)}

/* ---------- desktop ---------- */
@media (min-width:820px){
  .wrap{padding:0 26px}
  .hero{padding:46px 0 40px}
  .stats{grid-template-columns:repeat(4,1fr); gap:14px; margin-top:-26px}
  .stat{padding:16px 16px 14px}
  .head{
    display:grid; grid-template-columns:1.15fr 1.5fr 1.55fr .95fr 1.05fr .85fr;
    gap:14px; padding:0 15px; margin-top:6px; font-size:11.5px; color:var(--muted);
  }
  .row{grid-template-columns:1.15fr 1.5fr 1.55fr .95fr 1.05fr .85fr; gap:14px; align-items:start}
  .row > .cell{grid-column:auto}
  .row .lbl{display:none}
  .nums{grid-template-columns:repeat(2,1fr)}
  .list{gap:8px}
}
@media (prefers-reduced-motion:no-preference){
  .row{transition:border-color .15s ease, box-shadow .15s ease}
  .row:hover{border-color:#cdd8d8; box-shadow:0 4px 14px rgba(12,30,34,.05)}
}
</style>
</head>
<body>
<header class="hero">
  <div class="wrap">
    <p class="kicker"><span class="dot"></span>لوحة موثّقة · إعلانات منشورة علنًا</p>
    <h1>من يوظّف الأتمتة في الخليج هذا الأسبوع؟</h1>
    <p class="answer"><b>الجواب:</b> ${ar(recent.length)} إعلانات خلال آخر ٣٠ يومًا — ${ar(recentEm)} في الإمارات و${ar(recentSa)} في السعودية. أعلى راتب معلن حتى ٣٠٬٠٠٠ درهم شهريًا في أبوظبي، وأدنى نطاق معلن من ٨٬٠٠٠ إلى ٩٬٠٠٠ ريال شهريًا في جدة.</p>
    <p class="lead">${ar(ads.length)} إعلانات وظائف في الأتمتة ووكلاء الذكاء الاصطناعي، منشورة علنًا على مواقع التوظيف في السعودية والإمارات. ${ar(known.length)} منها تُعلن الراتب صريحًا، والباقي لا يذكره.</p>
    <div class="stamp">
      <span>آخر تحديث: <b>${esc(data.meta.updated_display)}</b></span>
      <span><b>${esc(data.meta.updated_hijri)}</b></span>
      <span>${esc(data.meta.verified_note)}</span>
    </div>
  </div>
</header>

<main class="wrap">
  <section class="stats" aria-label="أرقام سريعة">
    <div class="stat"><span class="n">${ar(ads.length)}</span><span class="k">إعلان موثّق</span></div>
    <div class="stat"><span class="n">${ar(known.length)}</span><span class="k">براتب معلن صريحًا</span></div>
    <div class="stat"><span class="n">${ar(recent.length)}</span><span class="k">منشور خلال ٣٠ يومًا</span></div>
    <div class="stat"><span class="n">${ar(markets.length)}</span><span class="k">سوقين: السعودية والإمارات</span></div>
  </section>

  <div class="filters" role="group" aria-label="تصفية">
    <button class="chip" data-f="all" aria-pressed="true">الكل</button>
    <button class="chip" data-f="market:السعودية" aria-pressed="false">السعودية</button>
    <button class="chip" data-f="market:الإمارات" aria-pressed="false">الإمارات</button>
    <button class="chip" data-f="known" aria-pressed="false">براتب معلن فقط</button>
  </div>
  <p class="count" id="count">${ar(ads.length)} إعلانًا معروضًا</p>

  <section class="list" aria-label="الإعلانات">
    <div class="head" aria-hidden="true">
      <span>الشركة</span><span>المسمّى</span><span>الراتب المعلن</span><span>تاريخ النشر</span><span>الحالة</span><span>الرابط</span>
    </div>${ads.map(row).join('')}
  </section>

  <section class="numbers">
    <h2>قراءة الأرقام</h2>
    <div class="nums">
      <div class="num">
        <span class="big">من ٨٬٠٠٠ إلى ٩٬٠٠٠ ريال شهريًا</span>
        <p class="cap">الطرف الأدنى المعلن — Petroraq Engineering، جدة (${ar(known.length)} من ${ar(ads.length)} تعلن الراتب).</p>
        <p class="calc">حساب من الإعلان (×١٢): من ٩٦٬٠٠٠ إلى ١٠٨٬٠٠٠ ريال سنويًا.</p>
      </div>
      <div class="num">
        <span class="big">حتى ٣٠٬٠٠٠ درهم شهريًا</span>
        <p class="cap">الطرف الأعلى المعلن — Leap29، أبوظبي. صفحة Qarera تعرض ٢١٬٠٠٠ للمقارنة.</p>
        <p class="calc">حساب من الإعلان (×١٢): حتى ٣٦٠٬٠٠٠ درهم سنويًا.</p>
      </div>
    </div>
  </section>
</main>

<footer>
  <div class="wrap">
    <p><b>المصدر:</b> كل ما في هذه الصفحة مأخوذ من إعلانات وظائف منشورة علنًا على مواقع التوظيف؛ لا نجمع بيانات خاصة ولا نطلبها.</p>
    <p>لا شعار ولا شراكة ولا علاقة رسمية بأي شركة مذكورة؛ الأسماء مذكورة للتوثيق فقط.</p>
    <p>الأرقام منقولة كما وردت في الإعلان، وما لم يُنشر مكتوب «غير معلن» بلا تقدير.</p>
    <p>آخر تحديث: ${esc(data.meta.updated_display)} — ${esc(data.meta.updated_hijri)}</p>
  </div>
</footer>

<script>
(function(){
  var chips = document.querySelectorAll('.chip');
  var rows = Array.prototype.slice.call(document.querySelectorAll('.row'));
  var count = document.getElementById('count');
  function apply(f){
    var shown = 0;
    rows.forEach(function(r){
      var ok = f === 'all'
        || (f === 'known' && r.dataset.known === '1')
        || (f.indexOf('market:') === 0 && r.dataset.market === f.slice(7));
      r.hidden = !ok;
      if (ok) shown++;
    });
    count.textContent = String(shown).replace(/[0-9]/g, function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];}) + ' إعلانًا معروضًا';
  }
  chips.forEach(function(c){
    c.addEventListener('click', function(){
      chips.forEach(function(x){ x.setAttribute('aria-pressed', String(x === c)); });
      apply(c.dataset.f);
    });
  });
})();
</script>
</body>
</html>
`;

writeFileSync(out, html, 'utf8');
console.log('built ' + out + ' — rows: ' + ads.length + ', known: ' + known.length + ', markets: ' + markets.length + ', cities: ' + cities.length + ', recent30: ' + recent.length);
