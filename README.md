# spr — شناسایی آماری الگو

صفحهٔ فرود پروتوتایپ دوره (کارت‌های flat-paper) با مرکز `shahed`. هنوز Build ندارد و جلسه‌ای در `course.json` ثبت نشده است، بنابراین حالت خالی نمایش داده می‌شود.

## اجرا

از ریشهٔ Workspace:

```bash
python3 workspace-tools/serve.py
```

سپس `http://127.0.0.1:8000/courses/spr/`.

`index.html` را با `file://` باز نکنید؛ `course.json` با `fetch` خوانده می‌شود و به سرور نیاز دارد.
