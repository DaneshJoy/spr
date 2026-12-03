const I18N = {
  fa: {
    docTitle: '{title} — DaneshJoy',
    portal: 'دوره‌ها',
    home: 'خانه',
    lessonsTitle: 'جلسه‌ها',
    lessonsEmpty: 'هنوز جلسه‌ای منتشر نشده است.',
    lessonsCount: '{n} جلسه',
    sessionLabel: 'جلسه {n}',
    error: 'دادهٔ دوره بارگذاری نشد.',
    footer: '© ۱۴۰۵ سعید محققی',
    themeLabel: 'تغییر پوسته',
    langLabel: 'تغییر زبان',
  },
  en: {
    docTitle: '{title} — DaneshJoy',
    portal: 'Courses',
    home: 'Home',
    lessonsTitle: 'Lessons',
    lessonsEmpty: 'No lessons published yet.',
    lessonsCount: '{n} lessons',
    sessionLabel: 'Lesson {n}',
    error: 'Course data failed to load.',
    footer: '© 2026 Saeed Mohagheghi',
    themeLabel: 'Toggle theme',
    langLabel: 'Switch language',
  },
};

const root = document.documentElement;
const $ = (sel) => document.querySelector(sel);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

const state = { lang: 'fa', course: null };

const num = (n, lang) => (lang === 'fa'
  ? String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
  : String(n));

// Manifest files are relative to the docs source root; the built route swaps .md for .html.
const lessonHref = (lesson) => (typeof lesson.file === 'string' && lesson.file
  ? lesson.file.replace(/\.md$/, '.html')
  : '');

function t(key, vars) {
  let text = (I18N[state.lang] || I18N.fa)[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) text = text.replace(`{${name}}`, value);
  }
  return text;
}

function courseText(field) {
  const data = state.course;
  return data ? (data[field][state.lang] || data[field].fa || '') : '';
}

function validCourse(data) {
  return Boolean(data) && typeof data.id === 'string' && data.title
    && typeof data.title.fa === 'string' && data.summary
    && typeof data.summary.fa === 'string'
    && (data.lessons === undefined || (Array.isArray(data.lessons) && data.lessons.every(
      (lesson) => Boolean(lesson) && typeof lesson === 'object' && Boolean(lesson.title)
        && typeof lesson.title === 'object')));
}

function syncUrl() {
  const url = new URL(location.href);
  if (state.lang === 'fa') url.searchParams.delete('lang');
  else url.searchParams.set('lang', state.lang);
  history.replaceState(null, '', url);
}

function renderCourse() {
  const data = state.course;
  const title = courseText('title');

  $('#course-title').textContent = title;
  $('#crumb-title').textContent = title;
  $('#course-summary').textContent = courseText('summary');

  const lessons = Array.isArray(data.lessons) ? data.lessons : [];
  $('#course-meta').textContent = t('lessonsCount', { n: num(lessons.length, state.lang) });
  $('#lessons-empty').hidden = lessons.length > 0;

  const list = $('#lessons');
  list.innerHTML = '';
  let index = 0;
  for (const lesson of lessons) {
    index += 1;
    const card = document.createElement('li');
    card.className = 'session';

    const href = lessonHref(lesson);
    const sheet = document.createElement(href ? 'a' : 'div');
    sheet.className = 'card';
    if (href) sheet.setAttribute('href', href);

    const head = document.createElement('div');
    head.className = 'head';

    const numBadge = document.createElement('div');
    numBadge.className = 'num';
    numBadge.setAttribute('role', 'img');
    numBadge.setAttribute('aria-label', t('sessionLabel', { n: num(index, state.lang) }));
    const digit = document.createElement('b');
    digit.textContent = num(index, state.lang);
    numBadge.appendChild(digit);
    head.appendChild(numBadge);

    const heading = document.createElement('h3');
    heading.className = 'title';
    heading.textContent = lesson.title ? (lesson.title[state.lang] || lesson.title.fa) : '';
    head.appendChild(heading);

    const line = document.createElement('hr');
    line.className = 'line';
    line.setAttribute('aria-hidden', 'true');

    sheet.appendChild(head);
    sheet.appendChild(line);

    const summary = lesson.summary ? (lesson.summary[state.lang] || lesson.summary.fa) : '';
    if (summary) {
      const desc = document.createElement('p');
      desc.className = 'desc';
      desc.textContent = summary;
      sheet.appendChild(desc);
    }
    card.appendChild(sheet);
    list.appendChild(card);
  }
}

function applyLang(lang) {
  state.lang = lang;
  root.lang = lang;
  root.dir = lang === 'en' ? 'ltr' : 'rtl';

  document.title = t('docTitle', { title: state.course ? courseText('title') : 'دوره' });
  if (state.course) {
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = courseText('summary');
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });

  const langBtn = $('.lang-toggle');
  if (langBtn) langBtn.textContent = lang === 'fa' ? 'EN' : 'فا';

  store.set('lang', lang);
  syncUrl();

  if (state.course) renderCourse();
}

function toggleTheme() {
  const isDark = root.dataset.theme
    ? root.dataset.theme === 'dark'
    : matchMedia('(prefers-color-scheme: dark)').matches;
  const next = isDark ? 'light' : 'dark';
  root.dataset.theme = next;
  store.set('theme', next);
}

function showError() {
  document.querySelectorAll('.page > :not(#error)').forEach((el) => { el.hidden = true; });
  $('#error').hidden = false;
}

async function boot() {
  const params = new URLSearchParams(location.search);
  state.lang = params.get('lang') === 'en'
    ? 'en'
    : (params.get('lang') === 'fa' ? 'fa' : (store.get('lang') === 'en' ? 'en' : 'fa'));
  applyLang(state.lang);

  $('.theme-toggle')?.addEventListener('click', toggleTheme);
  $('.lang-toggle')?.addEventListener('click', () => {
    applyLang(state.lang === 'fa' ? 'en' : 'fa');
  });

  let data = null;
  try {
    const response = await fetch('./course.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(String(response.status));
    data = await response.json();
    if (!validCourse(data)) throw new Error('invalid course.json');
  } catch (error) {
    showError();
    return;
  }

  state.course = data;
  applyLang(state.lang);
}

boot();
