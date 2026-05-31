# Фаза 8 — Заметки по подключению к бэкенду (handoff)

Все пять прототипов — **один движок, пять оболочек**. Поэтому инструкция по интеграции
общая: подключаете выбранную систему один раз, остальное идентично. Ниже — точки инъекции,
контракты данных и границы компонентов/состояния.

---

## 1. Архитектура переносимого пакета

Выбранный прототип переносится вместе с папкой **`shared/`** и своей папкой `prototypes/<x>/`:

```
prototypes/<x>/index.html      # ставит class="ds-<x>" на <html>, грузит 3 общих файла + skin.css
prototypes/<x>/skin.css        # только визуальные приёмы стиля (не трогает данные/логику)
shared/tokens/design-systems.css   # токены всех систем (можно оставить только нужный блок)
shared/app/app.css                 # структурный каркас (общий, не трогаем)
shared/app/charts.js               # 11 inline-SVG графиков → window.AIFCharts (без зависимостей)
shared/app/app.js                  # SPA-движок: роутер + страницы (читает только данные и графики)
shared/mock-data/data.js           # ← ЕДИНСТВЕННАЯ точка инъекции данных
```

Зависимости движка — ровно две глобали:
`window.AIF_DATA` (данные) и `window.AIFCharts` (графики). Бэкенда, сборщика, фреймворка нет.

---

## 2. Главная точка инъекции данных

Файл `shared/mock-data/data.js` собирает объект `DATA` и публикует его:

```js
if (typeof window !== 'undefined') { window.AIF_DATA = DATA; }
export default DATA;
```

Чтобы подключить живые данные, замените статический `DATA` на загрузку с API **той же формы**.
Движок ждёт готовый объект к моменту первого `render()`, поэтому грузим данные до старта:

```html
<!-- index.html: вместо <script type="module" src="../../shared/mock-data/data.js"> -->
<script type="module">
  const res = await fetch('/api/cabinet/snapshot', { credentials: 'include' });
  window.AIF_DATA = await res.json();          // см. контракт ниже
  await import('../../shared/app/charts.js');   // ставит window.AIFCharts
  await import('../../shared/app/app.js');       // движок сам стартует на DOMContentLoaded/readyState
</script>
```

Если API отдаёт данные по частям — соберите их в один объект `AIF_DATA` перед импортом `app.js`.
Для живого обновления (кнопка «Обновить» / LIVE-таймер) достаточно переустановить `window.AIF_DATA`
и вызвать перерисовку текущего маршрута (см. §5).

---

## 3. Контракт данных (форма `AIF_DATA`)

Эталон формы — текущий `data.js`. Ключи и обязательные поля:

| Ключ | Тип | Назначение | Ключевые поля |
|---|---|---|---|
| `STATUS` | map | словарь статусов → бейдж | `{id,label,tone}`; tone ∈ `success/active/warn/danger/muted` |
| `kpis` | object | плитки шапки и хаба | `total/running/waiting/done/avgProgress/sessions/parallel/timeSpent`; у каждой `{label,value,delta,spark[]}` (+`unit`) |
| `tokens` | object | индикатор токенов «13%·2ч / 32%·5дн» | `window5h{pct,label,used}`, `week{pct,label,used}` |
| `projects` | array | портфель (карточки + деталь) | `id,name,desc,status,progress,stage,stagesDone,stagesTotal,sessions,time,wins,errors,mode,tags[],updated,next,prodUrl?` |
| `drafts` | array | черновики | `name,note,urgency(high/med/low),created,deadline?` |
| `notes` | array | заметки | `title,body,category(Задача/Заметка/Идея),status,project?,created` |
| `deploys` | array | деплои | `project,env,status,commit,took,at,url?` |
| `edits` | array | мои правки | `text,project,status(Применено/Принято),at` |
| `activity` | array | живая лента | `text,kind(success/active/warn/danger),t` |
| `reports` | object | аналитика/отчёты | `period,summary{}, statusMix[], throughput[], funnel[], timeInPhase[], winsErrors[]` |
| `brain` | object | карта мозга | `nodes[{id,label,group,size}], links[[a,b]], files[{name,size,updated}]` |
| `projectDetail` | object | вкладки детали | `stages[], chat[], logs[], sessions[]` |
| `live` | object | LIVE | `timer,refreshedAt` |

Замечания для бэкенда:
- `delta` — число (можно строку с `+/-`), знак рисует ▲/▼.
- Даты — ISO-строки (`fmtTime()` режет до `ДД.ММ ЧЧ:ММ`).
- `spark[]` — массив чисел (мини-график за 7 дней).
- Графики читают только токены `--ds-chart-*`, перекрашивать данными не нужно.
- `projectDetail` сейчас один на демо; для прода свяжите его с `projects[i].id`
  (движок берёт деталь по маршруту `#/project/<id>`).

---

## 4. Соответствие страниц → источники (data contracts)

| Маршрут | Функция движка | Что отдаёт API |
|---|---|---|
| `#/hub` | `pageHub` | `kpis, projects, reports.statusMix/throughput, activity` |
| `#/analytics` | `pageAnalytics` | `reports.*, tokens, kpis.avgProgress` |
| `#/projects` | `pageProjects` | `projects` (фильтр на клиенте) |
| `#/new` | `pageNew` | `projectDetail.stages` (превью пайплайна); POST формы — ваш эндпоинт |
| `#/drafts` | `pageDrafts` | `drafts` |
| `#/notes` | `pageNotes` | `notes` (фильтр категорий на клиенте) |
| `#/brain` | `pageBrain` | `brain.nodes/links/files` |
| `#/reports` | `pageReports` | `reports.summary, projects` |
| `#/deploys` | `pageDeploys` | `deploys` |
| `#/edits` | `pageEdits` | `edits` |
| `#/project/<id>` | `pageDetail` | `projects.find(id)` + `projectDetail` |

Фильтры/поиск (`projFilter/notesFilter/editsFilter`, `#projSearch`) работают на клиенте —
для серверной фильтрации замените обработчики в `bindEvents()` на запрос и переустановку `AIF_DATA`.

---

## 5. Границы компонентов и состояния

- **Единый стор UI** — объект `state` в начале `app.js`
  (`route, param, фильтры, detailTab`). Это вся клиентская память; данные — в `AIF_DATA`.
- **Чистый рендер** — `render()` собирает HTML строкой из `AIF_DATA` и `state`,
  заменяет `#app.innerHTML`, навешивает события (`bindEvents`) и оборачивает таблицы
  (`wrapTables`) для адаптива. Перерисовка маршрута = повторный `render()`.
- **Точка перерисовки для live-данных**: после `window.AIF_DATA = newSnapshot` вызвать
  внутренний `render()`. Сейчас `render` приватный в IIFE — для интеграции добавьте
  `window.AIF_REFRESH = render;` в конце движка (одна строка) и дёргайте её из вашего polling/SSE.
- **Действия-заглушки** (создать проект, деплой, отправить правку, выбор файлов) сейчас
  показывают тост «(демо)». Это явные швы под мутации: ищите `toast(...)` и `#createBtn/#drop`
  в `bindEvents()` — замените на `fetch(POST ...)` и переустановку снапшота.
- **Графики** изолированы в `charts.js` (чистые функции `data → SVG-строка`), без состояния и
  без сети — переносятся как есть.

---

## 6. Что отделяет стиль от логики (для смены/допиливания концепции)

- Вся визуальная идентичность — в `shared/tokens/design-systems.css` (токены `--ds-*`)
  и в `prototypes/<x>/skin.css`. **Ни данные, ни роутер их не знают.**
- Сменить концепцию = сменить класс `.ds-a…e` на `<html>` и `skin.css`. Движок и данные те же.
- Подключить к продукту можно любую из пяти, не трогая интеграционный слой — выбор чисто визуальный.

---

## 7. Чек-лист подключения к живым данным

1. Поднять эндпоинт, отдающий объект формы из §3 (или склеить из нескольких).
2. В `index.html` выбранного прототипа заменить загрузку `data.js` на `fetch` (см. §2).
3. Добавить `window.AIF_REFRESH = render;` в конец `app.js` и завести polling/SSE на LIVE+«Обновить».
4. Заменить `toast('…(демо)')` в `bindEvents()` на реальные мутации (создание/деплой/правки/файлы).
5. Связать `projectDetail` с конкретным `projects[i].id` (сейчас общий демо-объект).
6. Прогнать адаптив (desktop+mobile) — каркас уже адаптивен, проверять только новые поля.
