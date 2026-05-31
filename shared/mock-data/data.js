/*
 * AI Factory · Командный центр — ПОРТАТИВНЫЕ ДЕМО-ДАННЫЕ
 * ----------------------------------------------------------------------------
 * Единый источник мок-данных для всех 5 прототипов (Фаза 5).
 * Формы сущностей повторяют реальный инвентарь (docs/phase0-inventory.md).
 * НЕТ живых вызовов бэкенда — только локальные данные демонстрации.
 *
 * Использование:
 *   - как ES-модуль:  import { DATA } from './data.js'
 *   - как глобал:      <script src="data.js"></script>  →  window.AIF_DATA
 *
 * Точка инъекции реальных данных (Фаза 8): заменить объект DATA результатом
 * fetch('/api/...') c той же формой полей. Все компоненты читают только DATA.
 */

export const DATA = (() => {
  // — Справочники статусов (реальные лейблы кабинета) ------------------------
  const STATUS = {
    done:    { id: 'done',    label: 'Готово',   tone: 'success' },
    running: { id: 'running', label: 'В работе', tone: 'active'  },
    waiting: { id: 'waiting', label: 'Ждут вас', tone: 'warn'    },
    error:   { id: 'error',   label: 'Ошибка',   tone: 'danger'  },
    queued:  { id: 'queued',  label: 'В очереди', tone: 'muted'   },
  };

  // — Глобальные KPI (метрик-бар: Всего/В работе/Ждут вас/Готово) ------------
  const kpis = {
    total:   { label: 'Всего',    value: 24, delta: +3,  spark: [18,19,19,20,21,22,23,24] },
    running: { label: 'В работе', value: 7,  delta: +1,  spark: [5,6,5,7,6,7,8,7] },
    waiting: { label: 'Ждут вас', value: 4,  delta: -2,  spark: [7,6,6,5,5,4,5,4] },
    done:    { label: 'Готово',   value: 13, delta: +2,  spark: [9,10,10,11,11,12,12,13] },
    avgProgress: { label: 'Средний прогресс', value: 68, unit: '%', delta: +4 },
    sessions:    { label: 'Сессии Claude',     value: 142, delta: +11 },
    parallel:    { label: 'Параллельно',       value: 3,  delta: 0 },
    timeSpent:   { label: 'Время за неделю',    value: '37ч', delta: '+5ч' },
  };

  // — Индикатор токенов (статичный мок из брифа) ----------------------------
  const tokens = {
    window5h: { pct: 13, label: '2ч',  used: '1.3M', limit: '10M' },
    week:     { pct: 32, label: '5дн', used: '64M',  limit: '200M' },
    display:  '13%·2ч / 32%·5дн',
  };

  // — Проекты (портфель) ----------------------------------------------------
  const projects = [
    {
      id: 'p-watch-landing', name: 'Лендинг часов', status: 'done', progress: 100,
      stage: 'Завершён', stagesDone: 6, stagesTotal: 6, sessions: 14, time: '8ч 20м',
      mode: 'Авто', wins: 23, errors: 1, parallel: false,
      prodUrl: 'https://watch-landing.aifactory.app', updated: '2026-05-30T18:40:00',
      next: 'Опубликовано', desc: 'Премиальный одностраничник для коллекции механических часов.',
      tags: ['Лендинг', 'Маркетинг'],
    },
    {
      id: 'p-copy-brain', name: 'Copy brain', status: 'running', progress: 72,
      stage: 'Сборка интерфейса', stagesDone: 4, stagesTotal: 6, sessions: 31, time: '15ч 05м',
      mode: 'Авто', wins: 41, errors: 4, parallel: true,
      prodUrl: null, updated: '2026-05-31T09:12:00',
      next: 'Подключить редактор промптов', desc: 'Хранилище и переиспользование «мозга» копирайтинга.',
      tags: ['Инструмент', 'ИИ'],
    },
    {
      id: 'p-aurene', name: 'AURÈNE — парфюм', status: 'running', progress: 54,
      stage: 'Дизайн-система', stagesDone: 3, stagesTotal: 6, sessions: 22, time: '11ч 40м',
      mode: 'Ручной', wins: 28, errors: 2, parallel: true,
      prodUrl: null, updated: '2026-05-31T08:02:00',
      next: 'Утвердить палитру флакона', desc: 'Витрина нишевого парфюмерного бренда.',
      tags: ['E-commerce', 'Бренд'],
    },
    {
      id: 'p-claude-portal', name: 'Claude Code портал', status: 'waiting', progress: 40,
      stage: 'Нужно ваше решение', stagesDone: 2, stagesTotal: 5, sessions: 9, time: '4ч 50м',
      mode: 'Авто', wins: 12, errors: 0, parallel: false,
      prodUrl: null, updated: '2026-05-31T07:30:00',
      next: 'Выбрать модель навигации (2 варианта)', desc: 'Внутренний портал документации по Claude Code.',
      tags: ['Внутренний', 'Документация'],
    },
    {
      id: 'p-hello-static', name: 'Hello-static витрина', status: 'waiting', progress: 33,
      stage: 'Ждёт вашей правки', stagesDone: 1, stagesTotal: 4, sessions: 5, time: '2ч 10м',
      mode: 'Ручной', wins: 6, errors: 1, parallel: false,
      prodUrl: null, updated: '2026-05-30T21:15:00',
      next: 'Согласовать текст героя', desc: 'Минималистичная статичная витрина-визитка.',
      tags: ['Лендинг'],
    },
    {
      id: 'p-fleet-ops', name: 'Fleet Ops панель', status: 'running', progress: 61,
      stage: 'Графики и метрики', stagesDone: 3, stagesTotal: 5, sessions: 18, time: '9ч 30м',
      mode: 'Авто', wins: 19, errors: 3, parallel: false,
      prodUrl: null, updated: '2026-05-31T06:48:00',
      next: 'Сверстать дашборд флота', desc: 'Операционная панель управления автопарком.',
      tags: ['Дашборд', 'B2B'],
    },
    {
      id: 'p-bistro-menu', name: 'Bistro — меню', status: 'done', progress: 100,
      stage: 'Завершён', stagesDone: 5, stagesTotal: 5, sessions: 11, time: '6ч 05м',
      mode: 'Авто', wins: 17, errors: 0, parallel: false,
      prodUrl: 'https://bistro-menu.aifactory.app', updated: '2026-05-29T14:20:00',
      next: 'Опубликовано', desc: 'Цифровое меню и бронирование для городского бистро.',
      tags: ['E-commerce', 'QR'],
    },
    {
      id: 'p-photo-portfolio', name: 'Фотопортфолио NOIR', status: 'error', progress: 47,
      stage: 'Сбой деплоя', stagesDone: 2, stagesTotal: 4, sessions: 8, time: '3ч 55м',
      mode: 'Авто', wins: 9, errors: 5, parallel: false,
      prodUrl: null, updated: '2026-05-31T05:10:00',
      next: 'Починить сборку галереи', desc: 'Тёмное портфолио фотографа с полноэкранной галереей.',
      tags: ['Портфолио'],
    },
  ];

  // — Черновики проектов (метки срочности) ----------------------------------
  const drafts = [
    { id: 'd-1', name: 'Сервис подписки на кофе', urgency: 'high',   deadline: '2026-06-02', note: 'Клиент ждёт смету', created: '2026-05-30' },
    { id: 'd-2', name: 'Редизайн блога о путешествиях', urgency: 'med', deadline: '2026-06-08', note: 'Собрать референсы', created: '2026-05-29' },
    { id: 'd-3', name: 'Лендинг вебинара по ИИ', urgency: 'high',   deadline: '2026-06-01', note: 'Дата вебинара близко', created: '2026-05-31' },
    { id: 'd-4', name: 'Каталог керамики ручной работы', urgency: 'low', deadline: null,    note: 'Идея на потом', created: '2026-05-24' },
    { id: 'd-5', name: 'Промо мобильного приложения', urgency: 'med', deadline: '2026-06-12', note: 'Нужны скриншоты', created: '2026-05-28' },
  ];

  // — Заметки (Задача / Заметка / Идея) -------------------------------------
  const notes = [
    { id: 'n-1', category: 'Задача',  status: 'open',  title: 'Проверить контраст бейджей статуса', body: 'Готово/Ошибка на тёмном фоне — проверить AA.', project: 'Copy brain', created: '2026-05-31' },
    { id: 'n-2', category: 'Идея',    status: 'open',  title: 'Озвучка прогресса голосом', body: 'Короткие аудио-уведомления о завершении этапа.', project: null, created: '2026-05-30' },
    { id: 'n-3', category: 'Заметка', status: 'done',  title: 'Палитра AURÈNE утверждена', body: 'Шампань + графит + матовое золото.', project: 'AURÈNE — парфюм', created: '2026-05-29' },
    { id: 'n-4', category: 'Задача',  status: 'open',  title: 'Добавить пустые состояния в Деплои', body: 'Когда ещё нет ни одного деплоя.', project: 'Fleet Ops панель', created: '2026-05-31' },
    { id: 'n-5', category: 'Идея',    status: 'open',  title: 'Карта мозга: кластеризация по темам', body: 'Группировать узлы цветом по разделу знаний.', project: null, created: '2026-05-28' },
    { id: 'n-6', category: 'Заметка', status: 'done',  title: 'Сбой фотопортфолио — причина', body: 'Тяжёлые изображения ломали бюджет сборки.', project: 'Фотопортфолио NOIR', created: '2026-05-31' },
  ];

  // — Деплои -----------------------------------------------------------------
  const deploys = [
    { id: 'dep-1', project: 'Лендинг часов',    status: 'done',    env: 'Прод', url: 'https://watch-landing.aifactory.app', at: '2026-05-30T18:42:00', commit: 'a3f9c1', took: '54с' },
    { id: 'dep-2', project: 'Bistro — меню',    status: 'done',    env: 'Прод', url: 'https://bistro-menu.aifactory.app',  at: '2026-05-29T14:22:00', commit: 'b1d077', took: '1м 12с' },
    { id: 'dep-3', project: 'Copy brain',       status: 'running', env: 'Превью', url: null,                                at: '2026-05-31T09:05:00', commit: 'c8e210', took: '—' },
    { id: 'dep-4', project: 'Фотопортфолио NOIR', status: 'error', env: 'Прод', url: null,                                at: '2026-05-31T05:08:00', commit: 'd44a9b', took: '0с' },
    { id: 'dep-5', project: 'Fleet Ops панель', status: 'queued',  env: 'Превью', url: null,                                at: '2026-05-31T09:20:00', commit: 'e7720f', took: '—' },
  ];

  // — Мои правки (Применено / Принято) --------------------------------------
  const edits = [
    { id: 'e-1', project: 'Copy brain',     text: 'Уменьшить отступы в шапке редактора', status: 'Применено', at: '2026-05-31T08:55:00' },
    { id: 'e-2', project: 'AURÈNE — парфюм', text: 'Заменить шрифт заголовков на serif', status: 'Принято',   at: '2026-05-31T08:10:00' },
    { id: 'e-3', project: 'Fleet Ops панель', text: 'Поднять контраст линий на графиках', status: 'Применено', at: '2026-05-30T20:30:00' },
    { id: 'e-4', project: 'Лендинг часов',   text: 'Добавить секцию отзывов', status: 'Принято', at: '2026-05-30T17:00:00' },
    { id: 'e-5', project: 'Hello-static витрина', text: 'Сократить текст героя до 2 строк', status: 'Применено', at: '2026-05-30T19:40:00' },
  ];

  // — Лента живой активности (сессии / время / параллельно) -----------------
  const activity = [
    { id: 'a-1', kind: 'success', text: 'Copy brain — этап «Сборка интерфейса» завершён', t: '2026-05-31T09:10:00' },
    { id: 'a-2', kind: 'active',  text: 'AURÈNE — запущена сессия Claude #22', t: '2026-05-31T09:02:00' },
    { id: 'a-3', kind: 'warn',    text: 'Claude Code портал — нужно ваше решение по навигации', t: '2026-05-31T07:30:00' },
    { id: 'a-4', kind: 'danger',  text: 'Фотопортфолио NOIR — сбой деплоя на прод', t: '2026-05-31T05:08:00' },
    { id: 'a-5', kind: 'active',  text: 'Fleet Ops — параллельный прогон графиков', t: '2026-05-31T06:48:00' },
    { id: 'a-6', kind: 'success', text: 'Лендинг часов — опубликован на прод', t: '2026-05-30T18:42:00' },
    { id: 'a-7', kind: 'muted',   text: 'Fleet Ops — деплой превью поставлен в очередь', t: '2026-05-31T09:20:00' },
  ];

  // — Отчёты фабрики (агрегаты под дашборды) --------------------------------
  const reports = {
    period: 'Последние 7 дней',
    summary: { projectsTouched: 11, sessions: 142, time: '37ч', wins: 174, errors: 19, deploys: 12 },
    // throughput: завершено этапов по дням
    throughput: [
      { d: 'Пн', done: 6,  started: 8 },
      { d: 'Вт', done: 9,  started: 7 },
      { d: 'Ср', done: 5,  started: 9 },
      { d: 'Чт', done: 11, started: 6 },
      { d: 'Пт', done: 8,  started: 10 },
      { d: 'Сб', done: 4,  started: 3 },
      { d: 'Вс', done: 7,  started: 5 },
    ],
    // воронка завершения: проекты по фазам
    funnel: [
      { stage: 'Идея/черновик', value: 24 },
      { stage: 'В работе',      value: 17 },
      { stage: 'Дизайн готов',  value: 13 },
      { stage: 'Деплой',        value: 11 },
      { stage: 'На проде',      value: 8  },
    ],
    // среднее время в фазе (часы)
    timeInPhase: [
      { phase: 'Бриф',     hours: 1.2 },
      { phase: 'Дизайн',   hours: 4.8 },
      { phase: 'Сборка',   hours: 6.3 },
      { phase: 'Правки',   hours: 3.1 },
      { phase: 'Деплой',   hours: 0.9 },
    ],
    // удачи vs ошибки по дням
    winsErrors: [
      { d: 'Пн', wins: 21, errors: 3 },
      { d: 'Вт', wins: 28, errors: 2 },
      { d: 'Ср', wins: 19, errors: 5 },
      { d: 'Чт', wins: 33, errors: 2 },
      { d: 'Пт', wins: 26, errors: 4 },
      { d: 'Сб', wins: 14, errors: 1 },
      { d: 'Вс', wins: 23, errors: 2 },
    ],
    // распределение статусов портфеля (для кольца)
    statusMix: [
      { status: 'done',    label: 'Готово',   value: 13 },
      { status: 'running', label: 'В работе', value: 7  },
      { status: 'waiting', label: 'Ждут вас', value: 4  },
    ],
  };

  // — Карта мозга (граф знаний + файлы) -------------------------------------
  const brain = {
    nodes: [
      { id: 'b-root', label: 'Мозг фабрики', group: 'core', size: 3 },
      { id: 'b-brand', label: 'Бренд-гайды', group: 'design', size: 2 },
      { id: 'b-copy',  label: 'Тон голоса',  group: 'content', size: 2 },
      { id: 'b-ui',    label: 'UI-паттерны', group: 'design', size: 2 },
      { id: 'b-data',  label: 'Формы данных', group: 'tech', size: 2 },
      { id: 'b-deploy',label: 'Регламент деплоя', group: 'tech', size: 1 },
      { id: 'b-aurene',label: 'AURÈNE контекст', group: 'project', size: 1 },
      { id: 'b-watch', label: 'Часы контекст', group: 'project', size: 1 },
    ],
    links: [
      ['b-root','b-brand'], ['b-root','b-copy'], ['b-root','b-ui'], ['b-root','b-data'],
      ['b-ui','b-deploy'], ['b-brand','b-aurene'], ['b-copy','b-watch'], ['b-data','b-deploy'],
    ],
    files: [
      { id: 'f-1', name: 'brand-voice.md',    size: '4.2 КБ', group: 'content', updated: '2026-05-29' },
      { id: 'f-2', name: 'ui-patterns.md',    size: '8.1 КБ', group: 'design',  updated: '2026-05-30' },
      { id: 'f-3', name: 'data-shapes.json',  size: '2.7 КБ', group: 'tech',    updated: '2026-05-31' },
      { id: 'f-4', name: 'deploy-runbook.md', size: '3.4 КБ', group: 'tech',    updated: '2026-05-28' },
      { id: 'f-5', name: 'aurene-context.md', size: '5.9 КБ', group: 'project', updated: '2026-05-31' },
    ],
  };

  // — Деталь проекта: вкладки Чат / Этапы / Логи / Сессии --------------------
  const projectDetail = {
    chat: [
      { role: 'user', text: 'Сделай шапку плотнее и добавь индикатор токенов.', t: '09:01' },
      { role: 'ai',   text: 'Готово. Уменьшил высоту шапки до 56px, добавил метрик-бар с токенами 13%·2ч / 32%·5дн.', t: '09:02' },
      { role: 'user', text: 'Отлично. Теперь займись графиком пропускной способности.', t: '09:05' },
      { role: 'ai',   text: 'Беру в работу. Предложу area-chart с подсветкой пиковой точки.', t: '09:05' },
    ],
    stages: [
      { id: 's1', name: 'Бриф и инвентарь', status: 'done',    progress: 100 },
      { id: 's2', name: 'Информационная архитектура', status: 'done', progress: 100 },
      { id: 's3', name: 'Дизайн-система', status: 'done',    progress: 100 },
      { id: 's4', name: 'Сборка интерфейса', status: 'running', progress: 60 },
      { id: 's5', name: 'Правки и полировка', status: 'queued', progress: 0 },
      { id: 's6', name: 'Деплой', status: 'queued', progress: 0 },
    ],
    logs: [
      { level: 'info', text: 'Старт сессии #31', t: '09:00:02' },
      { level: 'info', text: 'Прочитано 12 файлов контекста', t: '09:00:14' },
      { level: 'ok',   text: 'Компонент Header собран', t: '09:01:40' },
      { level: 'warn', text: 'Контраст бейджа «Ждут вас» ниже AA — поправлено', t: '09:02:55' },
      { level: 'ok',   text: 'Метрик-бар добавлен', t: '09:03:20' },
      { level: 'err',  text: 'Тест прогресс-бара упал — повтор', t: '09:04:10' },
      { level: 'ok',   text: 'Тест прогресс-бара пройден', t: '09:04:38' },
    ],
    sessions: [
      { id: '#31', date: '2026-05-31', dur: '1ч 12м', wins: 9, errors: 1, mode: 'Авто' },
      { id: '#30', date: '2026-05-30', dur: '2ч 05м', wins: 14, errors: 2, mode: 'Авто' },
      { id: '#29', date: '2026-05-30', dur: '0ч 48м', wins: 6, errors: 0, mode: 'Ручной' },
    ],
  };

  return {
    STATUS, kpis, tokens, projects, drafts, notes, deploys, edits,
    activity, reports, brain, projectDetail,
    live: { timer: '00:14:32', refreshedAt: '2026-05-31T09:21:00' },
  };
})();

// Глобал для не-модульного подключения
if (typeof window !== 'undefined') { window.AIF_DATA = DATA; }

export default DATA;
