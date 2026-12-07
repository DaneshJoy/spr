# spr — شناسایی آماری الگو

دورهٔ «شناسایی آماری الگو» با مرکز `shahed`. ده جلسهٔ HTML از منبع Desktop در این مخزن نشسته‌اند و با VitePress 1.6.4 ساخته می‌شوند. فهرست و ترتیب جلسه‌ها از `course.json` می‌آید.

## اجرا

```bash
npm install
npm run dev        # توسعهٔ محلی
npm run check:html # قرارداد قطعه‌های HTML + Sanitizer + فرمول‌ها
npm run build      # check:html + ساخت خروجی در .vitepress/dist
npm run preview    # پیش‌نمایش خروجی ساخته‌شده
```

از ریشهٔ Workspace هم `python3 workspace-tools/serve.py` صفحهٔ فرود موقت و مسیر `/courses/spr/` را سرو می‌کند. این صفحهٔ فرود (`index.html` + `assets/`) پروتوتایپ Stage 1 است و با Build جایگزین می‌شود؛ آن را با `file://` باز نکنید چون `course.json` با `fetch` خوانده می‌شود.

## ساختار

| مسیر | نقش |
|---|---|
| `docs/lessons/<id>.md` | Entry هر جلسه؛ فقط `<HtmlLesson id="<id>" />` |
| `docs/lessons/html/<id>.html` | منبع خام جلسه (کپی‌شده از Desktop، بدون بازنویسی محتوا) |
| `src/lessons/<id>.js` | Script تعاملی هر جلسه |
| `.vitepress/theme/styles/lesson.css` | CSS جلسه‌ها، Scoped زیر `.l-lesson` |
| `scripts/` | Sanitizer (parse5)، کامپایل KaTeX و بررسی قرارداد |

## نکته‌ها

- فرمول‌های منبع با MathJax محلی رندر می‌شدند؛ اینجا در زمان Build با KaTeX کامپایل می‌شوند.
- Scriptهای منبع IIFEهای مستقل‌اند؛ Build آن‌ها را به `mount(root)` با `document` محدود به Root جلسه تبدیل می‌کند.
- Shell ارائه (top-bar و حالت ارائه) پورت نشده است؛ «حالت ارائه» در VitePress وجود ندارد و اعلان داخل جلسه‌ها بدون دکمه باقی می‌ماند.
