# spr/ — SPR

Base Path: `/courses/spr/` — مرکز: `shahed`

## محتوا

- `course.json` مرجع متادیتا و ترتیب جلسات است؛ ترتیب نمایش از همین فایل می‌آید.
- هر Lesson: `id` پایدار، `title` (fa/en)، `file`، `format` (`markdown` | `html`) و برای HTML مقدار `htmlMode`.
- هر سه نوع جلسه در Layout مشترک نمایش داده می‌شوند؛ iframe پیش‌فرض نیست؛ `v-html` راه اجرای Script نیست.

## CSS و JavaScript

- CSS جلسه Scoped یا Namespace‌شده؛ Selector سراسری بدون استثنای مستند ممنوع.
- JS جلسه فقط `mount(root, context)` و `unmount(root, context)`؛ آزادسازی Listener، Timer و Observer.
- دسترسی DOM محدود به Root همان Lesson؛ وابستگی ضروری محلی و Bundle‌شدنی.

## نمایش

- سازگار با Display Controls: `--ui-scale` روی `font-size` ریشه، اندازه‌ها `rem`/`clamp()`، بدون اندازه ثابت پیکسلی برای متن و کانتینر؛ `user-scalable=no` ممنوع.
- ZIP آفلاین مستقل؛ بدون وابستگی به Portal یا شبکه.
- استایل طبق راهنمای طراحی Teaching Portal در Workspace.

## ممنوع

- بازنویسی یا حذف محتوای آموزشی بدون درخواست کاربر.
- Hardcode نام یا ID مرکز.

## وضعیت

Scaffold. `course.json` با `status: "draft"` و `lessons: []`؛ محتوا، Build و Theme در Stage 1.
