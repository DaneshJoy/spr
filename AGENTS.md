# spr/ — SPR

Base Path: `/courses/spr/` — مرکز: `shahed`

## محتوا

- `course.json` مرجع متادیتا و ترتیب جلسات است؛ ترتیب نمایش از همین فایل می‌آید.
- هر Lesson: `id` پایدار، `title` (fa/en)، `file`، `format` (`markdown` | `html`) و برای HTML مقدار `htmlMode`.
- هر سه نوع جلسه در Layout مشترک نمایش داده می‌شوند؛ iframe پیش‌فرض نیست؛ `v-html` راه اجرای Script نیست.

## کارت جلسه (پروتوتایپ)

- `course.json` → `lessons[]`: `id` پایدار، `title` دوزبانه، `file` با قاعدهٔ `lessons/*.md`، `format: "markdown"` و `summary` دوزبانهٔ اختیاری (توضیح کارت).
- صفحهٔ پروتوتایپ جلسه‌ها را کارت شماره‌دار flat-paper دقیقاً طبق نمونهٔ `session-card-flat.html` و راهنمای استایل §۵ نشان می‌دهد: برگ `.card` با radius 15px و min-height 240px، بافت نویز، خط تأکید 3px، نوار 40px در بالا-راست با دو فیلت مقعر، سایهٔ curl و hover؛ لیست خالی همان empty state را نگه می‌دارد.
- فقط شمارهٔ جلسه (ارقام فارسی) داخل نوار دیده می‌شود؛ واژهٔ «جلسه» فقط در `aria-label` است.
- کارت جلسه با `file` یک لینک است و به صفحهٔ ساخته‌شدهٔ همان جلسه (`lessons/*.html`) می‌رود؛ بدون `file` کارت بدون لینک می‌ماند.
- Accent کارت جلسه فقط از متغیر محلی `--session-accent` در `assets/course.css` همین مخزن می‌آید؛ هر دوره رنگ خودش را ست می‌کند و از `centers.json` استنتاج یا کپی نمی‌شود.
- فیلد اختیاری `tags[]` در `course.json` برچسب‌های pill کارت دوره در پورتال را می‌سازد؛ محتوای قابل ویرایش است و در جستجو هم شرکت می‌کند.
- سیاست دادهٔ نمونه: جلسهٔ نمونه در این مخزن نیست؛ اگر اضافه شود باید در خود فایل به‌وضوح «نمونه» علامت‌گذاری شود و محتوای واقعی تلقی نشود.

## CSS و JavaScript

- CSS جلسه Scoped یا Namespace‌شده؛ Selector سراسری بدون استثنای مستند ممنوع. همهٔ قواعد منبع زیر `.l-lesson` در `.vitepress/theme/styles/lesson.css` قرار گرفته‌اند.
- Script هر جلسه در `src/lessons/<id>.js` است. منبع‌ها IIFE مستقل‌اند و در Build توسط Plugin `lesson-mount-wrapper` به `mount(root)` تبدیل می‌شوند؛ `document` داخل آن‌ها به Root جلسه محدود و Listenerهای سطح Document ردیابی و در Unmount آزاد می‌شوند.
- Runtime مشترک تب‌ها و پاسخ‌های `[data-reveal]` در `.vitepress/theme/lesson-runtime.ts` است.
- دسترسی DOM محدود به Root همان Lesson؛ وابستگی ضروری محلی و Bundle‌شدنی.

## نمایش

- سازگار با Display Controls: `--ui-scale` روی `font-size` ریشه، اندازه‌ها `rem`/`clamp()`، بدون اندازه ثابت پیکسلی برای متن و کانتینر؛ `user-scalable=no` ممنوع.
- ZIP آفلاین مستقل؛ بدون وابستگی به Portal یا شبکه.
- استایل طبق راهنمای طراحی Teaching Portal در Workspace.

## ممنوع

- بازنویسی یا حذف محتوای آموزشی بدون درخواست کاربر.
- Hardcode نام یا ID مرکز.

## Build و بررسی

- `npm run check:html`: Sanitizer (parse5، allowlist) و قرارداد «دقیقاً یک `div.l-lesson` در سطح بالا» و کامپایل شدن همهٔ فرمول‌ها را می‌آزماید.
- `npm run build`: `check:html` سپس `vitepress build`؛ فرمول شکسته باید Build را بشکند.
- ورودی HTML جلسه `format: "html"` و `htmlMode: "fragment"` دارد؛ Source خام در `docs/lessons/html/<id>.html` و Entry در `docs/lessons/<id>.md` است.

## وضعیت

Stage 1/2 فعال است: ده جلسهٔ HTML از منبع Desktop وارد شده‌اند، Sanitizer/KaTeX و CSS/JS جلسه‌ها در Build کار می‌کنند، `check:html` و `build` سبز هستند. Shell حالت ارائه پورت نشده است (VitePress دکمهٔ ارائه ندارد)؛ اعلان «حالت ارائه» داخل جلسه‌ها بدون دکمه می‌ماند.

## صفحهٔ فرود موقت

`index.html` + `assets/` یک صفحهٔ فرود بدون Build برای تست مسیر `/courses/<id>/` است؛ داده از `course.json` خوانده می‌شود. این پروتوتایپ حذف نشده و جایگزین خروجی Build نیست؛ مسیرهای واقعی جلسه‌ها زیر `/courses/spr/lessons/` با VitePress ساخته می‌شوند.
