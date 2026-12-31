# gulf-automation-jobs

صفحة واحدة ثابتة تجيب سؤالًا واحدًا: **من يوظّف الأتمتة في الخليج هذا الأسبوع؟**

- `data.json` — البيانات: `meta` (تاريخ آخر تحديث بالميلادي والهجري) و`ads` (الإعلانات).
- `build.mjs` — يقرأ `data.json` ويكتب `index.html`. بلا أي مكتبات خارجية: `node build.mjs`.
- `index.html` — الصفحة الناتجة، منشورة على GitHub Pages. لا تعدّلها يدويًا؛ عدّل `data.json` ثم أعد البناء.

## إضافة إعلان

أضف كائنًا في `ads` بالحقول نفسها:

```json
{
  "id": "short-id",
  "company": "الشركة",
  "city": "المدينة",
  "market": "السعودية",
  "title": "المسمّى كما في الإعلان",
  "salary_display": "من ٨٬٠٠٠ إلى ٩٬٠٠٠ ريال شهريًا",
  "salary_note": "مصدر الرقم",
  "salary_known": true,
  "date_display": "٣١ ديسمبر ٢٠٢٦",
  "date_hijri": "٢٢ رجب ١٤٤٨",
  "status_label": "مفتوح",
  "status_kind": "open",
  "status_note": "لا تاريخ إغلاق معلن",
  "url": "https://…",
  "source": "example.com",
  "within_30_days": true
}
```

`status_kind`: `open` أو `closing` أو `stale` أو `undated`. الراتب غير المنشور يُكتب `"salary_display": "غير معلن"` مع `"salary_known": false` — لا تقدير.

ثم: `node build.mjs` وارفع `data.json` و`index.html`.

## المصدر

كل صف مأخوذ من إعلان وظيفة منشور علنًا. لا جمع بيانات خاصة، ولا شعار، ولا ادعاء شراكة.
