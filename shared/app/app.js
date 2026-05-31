/* ============================================================================
 * AI Factory · Командный центр — ДВИЖОК ПРИЛОЖЕНИЯ (Фаза 5)
 * ----------------------------------------------------------------------------
 * Единый SPA-каркас «Триаж-хаб PRO», общий для всех 5 прототипов. Рендерит
 * весь инвентарь (11 страниц + деталь проекта с вкладками), все ключевые
 * состояния (пусто/загрузка/ховер/актив/фильтр-без-результатов), хэш-роутинг,
 * микро-взаимодействия и каскадное появление. Зависит ТОЛЬКО от:
 *   window.AIF_DATA    (shared/mock-data/data.js)
 *   window.AIFCharts   (shared/app/charts.js)
 * Без бэкенда. Точка инъекции реальных данных (Фаза 8) — заменить AIF_DATA.
 * ========================================================================== */
(function () {
  'use strict';
  const D = window.AIF_DATA, CH = window.AIFCharts;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  // — состояние UI ---------------------------------------------------------
  const state = { route: 'hub', param: null, notesFilter: 'Все', editsFilter: 'Все', projFilter: 'Все', detailTab: 'overview' };

  // — навигация ------------------------------------------------------------
  const NAV = [
    { group: 'Обзор', items: [
      { id: 'hub', label: 'Командный центр', ic: '◎' },
      { id: 'analytics', label: 'Аналитика', ic: '📈' },
    ]},
    { group: 'Проекты', items: [
      { id: 'projects', label: 'Все проекты', ic: '▦', count: D.projects.length },
      { id: 'new', label: 'Новый проект', ic: '+' },
      { id: 'drafts', label: 'Черновики', ic: '✎', count: D.drafts.length },
    ]},
    { group: 'Знания', items: [
      { id: 'notes', label: 'Заметки', ic: '✦', count: D.notes.length },
      { id: 'brain', label: 'Карта мозга', ic: '⬡' },
      { id: 'reports', label: 'Отчёты фабрики', ic: '▤' },
    ]},
    { group: 'Доставка', items: [
      { id: 'deploys', label: 'Деплои', ic: '▲', count: D.deploys.length },
      { id: 'edits', label: 'Мои правки', ic: '✓', count: D.edits.length },
    ]},
  ];
  const TABBAR = [
    { id: 'hub', label: 'Обзор', ic: '◎' },
    { id: 'projects', label: 'Проекты', ic: '▦' },
    { id: 'new', label: '', ic: '+', fab: true },
    { id: 'brain', label: 'Знания', ic: '⬡' },
    { id: 'deploys', label: 'Доставка', ic: '▲' },
  ];

  // — утилиты --------------------------------------------------------------
  const badge = (status) => { const s = D.STATUS[status]; return `<span class="badge ${s.tone}"><span class="d"></span>${s.label}</span>`; };
  const fmtTime = (iso) => { const m = iso.match(/(\d{4})-(\d{2})-(\d{2})T?(\d{2})?:?(\d{2})?/); if (!m) return iso; return m[4] ? `${m[3]}.${m[2]} ${m[4]}:${m[5]}` : `${m[3]}.${m[2]}`; };
  const tokenInd = () => { const t = D.tokens; return `<span class="token-ind"><span class="tk-w">${t.window5h.pct}%·${t.window5h.label}</span><span class="tk-sep">/</span><span class="tk-week">${t.week.pct}%·${t.week.label}</span></span>`; };

  // — шапка: метрик-бар ----------------------------------------------------
  function metricbar() {
    const k = D.kpis;
    const kpi = (o) => `<div class="kpi"><span class="k-lbl">${o.label}</span><div class="k-row"><span class="k-val">${o.value}</span><span class="k-delta ${o.delta > 0 ? 'delta-up' : o.delta < 0 ? 'delta-down' : 'delta-flat'}">${o.delta > 0 ? '▲' : o.delta < 0 ? '▼' : '•'}${Math.abs(o.delta)}</span></div></div>`;
    return `<header class="metricbar">
      <button class="burger" id="burger" aria-label="Меню">☰</button>
      <div class="mb-kpis carousel">${kpi(k.total)}${kpi(k.running)}${kpi(k.waiting)}${kpi(k.done)}</div>
      <div class="mb-right">
        ${tokenInd()}
        <span class="live"><span class="dot"></span>LIVE ${D.live.timer}</span>
        <button class="icon-btn" id="refresh" aria-label="Обновить" title="Обновить">⟳</button>
      </div>
    </header>`;
  }

  // — сайдбар --------------------------------------------------------------
  function sidebar() {
    const groups = NAV.map(g => `<div class="nav-group">${g.group}</div>` + g.items.map(it =>
      `<a class="navitem ${state.route === it.id ? 'active' : ''}" href="#/${it.id}"><span class="ic">${it.ic}</span>${it.label}${it.count != null ? `<span class="count">${it.count}</span>` : ''}</a>`
    ).join('')).join('');
    return `<aside class="sidebar" id="sidebar">
      <div class="brand"><div class="logo">AF</div><div><div class="bt">AI Factory</div><div class="bs">Командный центр</div></div></div>
      ${groups}
      <div class="spacer"></div>
      <div class="side-foot">v5 · прототип<br>демо-данные · без бэкенда</div>
    </aside>`;
  }
  function tabbar() {
    return `<nav class="tabbar">${TABBAR.map(t =>
      `<a class="${state.route === t.id ? 'active' : ''} ${t.fab ? 'fab' : ''}" href="#/${t.id}"><span class="ic">${t.ic}</span>${t.label}</a>`
    ).join('')}</nav>`;
  }

  // ========================================================================
  //  СТРАНИЦЫ
  // ========================================================================

  // — Командный центр (хаб) ------------------------------------------------
  function pageHub() {
    const waiting = D.projects.filter(p => p.status === 'waiting' || p.status === 'error');
    const recent = [...D.projects].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 4);
    const queue = waiting.map(p => `<a class="queue-item" href="#/project/${p.id}">
        <span class="qi-icon">${p.status === 'error' ? '⚠' : '◷'}</span>
        <span class="qi-body"><div class="qi-title">${esc(p.name)}</div><div class="qi-sub">${esc(p.next)}</div></span>
        ${badge(p.status)}<span class="qi-go">→</span></a>`).join('');
    const k = D.kpis;
    return `
    <div class="page-head reveal">
      <div><div class="crumbs">Обзор / Командный центр</div>
        <h1 class="page-title">Командный центр</h1>
        <p class="page-sub">Диспетчерская портфеля: что требует решения, здоровье портфеля и живая активность фабрики.</p></div>
      <div style="display:flex;gap:9px"><a class="btn ghost" href="#/analytics">Аналитика</a><a class="btn primary" href="#/new">+ Новый проект</a></div>
    </div>

    <div class="grid g-4 reveal" style="animation-delay:.05s;margin-bottom:16px">
      ${statTile(k.avgProgress)}${statTile(k.sessions)}${statTile(k.parallel)}${statTile(k.timeSpent)}
    </div>

    <div class="grid" style="grid-template-columns:1.15fr 1fr;align-items:start">
      <div class="card accent-edge reveal" style="animation-delay:.1s">
        <div class="card-h"><span class="card-title">Ждут вас · приоритет</span><span class="card-sub">${waiting.length} в очереди</span></div>
        <div class="queue">${queue || emptyInline('Очередь пуста', 'Все проекты в работе или завершены.')}</div>
      </div>
      <div class="card reveal" style="animation-delay:.15s;display:flex;flex-direction:column;align-items:center;gap:6px">
        <div class="card-h" style="width:100%"><span class="card-title">Здоровье портфеля</span><span class="card-sub">статус-микс</span></div>
        ${CH.donut(D.reports.statusMix)}
        <div class="legend">${D.reports.statusMix.map((r, i) => `<span><i style="background:var(--ds-chart-${r.status === 'done' ? 3 : r.status === 'running' ? 1 : 5})"></i>${r.label} · ${r.value}</span>`).join('')}</div>
      </div>
    </div>

    <div class="grid g-3 reveal" style="animation-delay:.2s;margin-top:16px">
      ${['total', 'done', 'waiting'].map(key => `<div class="card">
        <div class="card-h"><span class="card-title">${k[key].label}</span><b style="font-family:var(--ds-num-font);font-size:18px">${k[key].value}</b></div>
        ${CH.spark(k[key].spark, key === 'waiting' ? 'var(--ds-chart-5)' : key === 'done' ? 'var(--ds-chart-3)' : 'var(--ds-chart-2)')}
        <div class="card-sub" style="margin-top:8px">за 7 дней · дельта ${k[key].delta > 0 ? '+' : ''}${k[key].delta}</div>
      </div>`).join('')}
    </div>

    <div class="grid reveal" style="grid-template-columns:1fr 1fr;align-items:start;margin-top:16px;animation-delay:.25s">
      <div class="card">
        <div class="card-h"><span class="card-title">Пропускная способность</span><span class="card-sub">завершено этапов / день</span></div>
        ${CH.throughput(D.reports.throughput)}
      </div>
      <div class="card">
        <div class="card-h"><span class="card-title">Живая активность</span><span class="card-sub">сессии · время · параллельно</span></div>
        <div class="activity">${D.activity.map(a => `<div class="act-item"><span class="act-dot" style="background:var(--ds-tone-${a.kind})"></span><div class="act-body"><div class="act-text">${esc(a.text)}</div><div class="act-time">${fmtTime(a.t)}</div></div></div>`).join('')}</div>
      </div>
    </div>

    <h3 class="card-title reveal" style="margin:26px 0 12px;font-size:16px;animation-delay:.3s">Недавние проекты</h3>
    <div class="feed reveal" style="animation-delay:.32s">${recent.map(projCard).join('')}</div>`;
  }

  function statTile(o) {
    return `<div class="card stat-tile"><span class="st-lbl">${o.label}</span><span class="st-val">${o.value}${o.unit || ''}</span>
      <span class="st-foot"><span class="k-delta ${(typeof o.delta === 'number' ? o.delta > 0 : String(o.delta).includes('+')) ? 'delta-up' : o.delta === 0 ? 'delta-flat' : 'delta-down'}">${typeof o.delta === 'number' ? (o.delta > 0 ? '▲' : o.delta < 0 ? '▼' : '•') + Math.abs(o.delta) : o.delta}</span> за неделю</span></div>`;
  }
  function projCard(p) {
    return `<a class="card proj-card reveal" href="#/project/${p.id}">
      <div class="pc-top"><h4>${esc(p.name)}</h4>${badge(p.status)}</div>
      <p class="pc-desc">${esc(p.desc)}</p>
      <div class="progress"><span style="width:${p.progress}%"></span></div>
      <div class="pc-foot"><span>Этап ${p.stagesDone}/${p.stagesTotal} · ${esc(p.stage)}</span><b style="color:var(--ds-text)">${p.progress}%</b></div>
      <div class="pc-meta"><span><b>${p.sessions}</b> сессий</span><span><b>${p.time}</b></span><span style="color:var(--ds-success)"><b>${p.wins}</b> удач</span><span style="color:var(--ds-danger)"><b>${p.errors}</b> ошиб</span><span>${p.mode}</span></div>
      <div class="pc-tags">${p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    </a>`;
  }
  function emptyInline(t, s) { return `<div class="empty-state"><div class="es-ic">✓</div><div class="es-t">${t}</div><div class="es-s">${s}</div></div>`; }

  // — Аналитика ------------------------------------------------------------
  function pageAnalytics() {
    const r = D.reports, t = D.tokens;
    return `
    <div class="page-head reveal"><div><div class="crumbs">Обзор / Аналитика</div>
      <h1 class="page-title">Аналитика</h1><p class="page-sub">Поток, скорость и качество работы фабрики за период: ${r.period}.</p></div>
      <div class="filter-bar" style="margin:0"><span class="chip-f on">7 дней</span><span class="chip-f">30 дней</span><span class="chip-f">Квартал</span></div>
    </div>
    <div class="grid g-3 reveal" style="animation-delay:.05s;margin-bottom:16px">
      ${[['Проектов затронуто', r.summary.projectsTouched], ['Сессий Claude', r.summary.sessions], ['Время', r.summary.time], ['Удач', r.summary.wins], ['Ошибок', r.summary.errors], ['Деплоев', r.summary.deploys]].map(([l, v]) =>
        `<div class="card stat-tile"><span class="st-lbl">${l}</span><span class="st-val">${v}</span></div>`).join('')}
    </div>
    <div class="grid" style="grid-template-columns:1fr 1fr;align-items:start">
      <div class="card reveal" style="animation-delay:.1s"><div class="card-h"><span class="card-title">Пропускная способность</span><span class="card-sub">завершено / день · пик подсвечен</span></div>${CH.throughput(r.throughput)}</div>
      <div class="card reveal" style="animation-delay:.12s"><div class="card-h"><span class="card-title">Воронка завершения</span><span class="card-sub">проекты по фазам</span></div>${CH.funnel(r.funnel)}</div>
      <div class="card reveal" style="animation-delay:.14s"><div class="card-h"><span class="card-title">Среднее время в фазе</span><span class="card-sub">часы</span></div>${CH.bars(r.timeInPhase)}</div>
      <div class="card reveal" style="animation-delay:.16s"><div class="card-h"><span class="card-title">Удачи vs ошибки</span><span class="card-sub">по дням</span></div>${CH.winsErrors(r.winsErrors)}
        <div class="legend"><span><i style="background:var(--ds-chart-3)"></i>Удачи</span><span><i style="background:var(--ds-chart-5)"></i>Ошибки</span></div></div>
    </div>
    <div class="grid g-2 reveal" style="animation-delay:.2s;margin-top:16px">
      <div class="card"><div class="card-h"><span class="card-title">Расход токенов</span><span class="card-sub">окно 5ч / неделя</span></div>
        <div class="grid g-2" style="place-items:center">${CH.gauge(t.window5h.pct, '2ч', 'окно ' + t.window5h.used)}${CH.gauge(t.week.pct, '5дн', 'нед. ' + t.week.used)}</div></div>
      <div class="card" style="display:flex;flex-direction:column;align-items:center"><div class="card-h" style="width:100%"><span class="card-title">Готовность портфеля</span><span class="card-sub">средний прогресс</span></div>${CH.ring(D.kpis.avgProgress.value)}</div>
    </div>`;
  }

  // — Все проекты ----------------------------------------------------------
  function pageProjects() {
    const filters = ['Все', 'В работе', 'Ждут вас', 'Готово', 'Ошибка'];
    const map = { 'В работе': 'running', 'Ждут вас': 'waiting', 'Готово': 'done', 'Ошибка': 'error' };
    const list = D.projects.filter(p => state.projFilter === 'Все' || p.status === map[state.projFilter]);
    return `
    <div class="page-head reveal"><div><div class="crumbs">Проекты / Все проекты</div>
      <h1 class="page-title">Все проекты</h1><p class="page-sub">${D.projects.length} проектов в портфеле. Карточка → детальная рабочая область.</p></div>
      <a class="btn primary" href="#/new">+ Новый проект</a></div>
    <div class="filter-bar reveal" style="animation-delay:.04s">
      <div class="search"><span class="si">⌕</span><input placeholder="Поиск по проектам…" id="projSearch"></div>
      ${filters.map(f => `<span class="chip-f ${state.projFilter === f ? 'on' : ''}" data-pf="${f}">${f}</span>`).join('')}
    </div>
    <div class="feed" id="projFeed">${list.length ? list.map(projCard).join('') : emptyFilter()}</div>`;
  }
  function emptyFilter() { return `<div class="empty-state" style="grid-column:1/-1"><div class="es-ic">⌕</div><div class="es-t">Ничего не найдено</div><div class="es-s">Под выбранный фильтр нет проектов. Сбросьте фильтр или измените запрос.</div></div>`; }

  // — Новый проект ---------------------------------------------------------
  function pageNew() {
    return `
    <div class="page-head reveal"><div><div class="crumbs">Проекты / Новый проект</div>
      <h1 class="page-title">Новый проект</h1><p class="page-sub">Опишите задачу — фабрика соберёт бриф, дизайн-систему и интерфейс.</p></div></div>
    <div class="grid" style="grid-template-columns:1.4fr 1fr;align-items:start">
      <form class="card reveal" id="newForm" style="animation-delay:.05s" onsubmit="return false">
        <div class="field-row"><label>Название проекта</label><input class="field" placeholder="напр. Лендинг часов" value=""></div>
        <div class="field-row"><label>Что нужно сделать</label><textarea class="field" placeholder="Опишите цель, аудиторию, тон, ключевые экраны…"></textarea></div>
        <div class="grid g-2">
          <div class="field-row"><label>Режим</label><select class="field"><option>Авто</option><option>Ручной</option></select></div>
          <div class="field-row"><label>Тип</label><select class="field"><option>Лендинг</option><option>E-commerce</option><option>Дашборд</option><option>Портфолио</option><option>Инструмент</option></select></div>
        </div>
        <div class="field-row"><label>Файлы и референсы</label><div class="dropzone" id="drop">↑ Перетащите скриншоты, брендбук, PDF<br><span class="hint">или нажмите, чтобы выбрать (демо)</span></div></div>
        <div style="display:flex;gap:10px;margin-top:6px"><button class="btn primary" id="createBtn">Создать проект</button><button class="btn ghost">Сохранить черновик</button></div>
      </form>
      <div class="card reveal" style="animation-delay:.1s">
        <div class="card-h"><span class="card-title">Что произойдёт</span></div>
        <div class="stage-list">${D.projectDetail.stages.map((s, i) => `<div class="stage-item"><span class="si-n">${i + 1}</span><div class="si-body"><div class="si-name">${esc(s.name)}</div></div></div>`).join('')}</div>
        <p class="hint" style="margin-top:14px">После создания проект появится в «Все проекты» и в очереди «Ждут вас», если потребуется ваше решение.</p>
      </div>
    </div>`;
  }

  // — Черновики ------------------------------------------------------------
  function pageDrafts() {
    const ur = { high: ['Срочно', 'danger'], med: ['Скоро', 'warn'], low: ['Не горит', 'muted'] };
    return `
    <div class="page-head reveal"><div><div class="crumbs">Проекты / Черновики</div>
      <h1 class="page-title">Черновики проектов</h1><p class="page-sub">${D.drafts.length} идей в очереди. Метки срочности помогают не упустить дедлайн.</p></div></div>
    <div class="feed reveal" style="animation-delay:.05s">${D.drafts.map(d => {
      const [lbl, tone] = ur[d.urgency];
      return `<div class="card proj-card">
        <div class="pc-top"><h4>${esc(d.name)}</h4><span class="badge ${tone}"><span class="d"></span>${lbl}</span></div>
        <p class="pc-desc">${esc(d.note)}</p>
        <div class="pc-foot"><span>Создан ${fmtTime(d.created)}</span><span>${d.deadline ? 'Дедлайн ' + fmtTime(d.deadline) : 'Без срока'}</span></div>
        <div style="display:flex;gap:8px;margin-top:4px"><button class="btn sm primary">В работу</button><button class="btn sm ghost">Изменить</button></div>
      </div>`;
    }).join('')}</div>`;
  }

  // — Заметки --------------------------------------------------------------
  function pageNotes() {
    const cats = ['Все', 'Задача', 'Заметка', 'Идея'];
    const list = D.notes.filter(n => state.notesFilter === 'Все' || n.category === state.notesFilter);
    const tone = { 'Задача': 'active', 'Заметка': 'muted', 'Идея': 'warn' };
    return `
    <div class="page-head reveal"><div><div class="crumbs">Знания / Заметки</div>
      <h1 class="page-title">Заметки</h1><p class="page-sub">Задачи, заметки и идеи по проектам в одном месте.</p></div>
      <button class="btn primary">+ Новая заметка</button></div>
    <div class="filter-bar reveal" style="animation-delay:.04s">${cats.map(c => `<span class="chip-f ${state.notesFilter === c ? 'on' : ''}" data-nf="${c}">${c}</span>`).join('')}<span class="spacer"></span><span class="card-sub">${list.length} из ${D.notes.length}</span></div>
    <div class="feed" id="notesFeed">${list.length ? list.map(n => `<div class="card proj-card">
      <div class="pc-top"><h4 style="font-size:14.5px">${esc(n.title)}</h4><span class="badge ${tone[n.category]}"><span class="d"></span>${n.category}</span></div>
      <p class="pc-desc">${esc(n.body)}</p>
      <div class="pc-foot"><span>${n.project ? esc(n.project) : 'Без проекта'}</span><span>${n.status === 'done' ? '✓ Закрыто' : '○ Открыто'} · ${fmtTime(n.created)}</span></div>
    </div>`).join('') : emptyFilter()}</div>`;
  }

  // — Карта мозга ----------------------------------------------------------
  function pageBrain() {
    const gcol = { content: 3, design: 2, tech: 4, project: 5, core: 1 };
    return `
    <div class="page-head reveal"><div><div class="crumbs">Знания / Карта мозга</div>
      <h1 class="page-title">Карта мозга</h1><p class="page-sub">Граф знаний фабрики: бренд-гайды, тон голоса, UI-паттерны, формы данных и контексты проектов.</p></div></div>
    <div class="grid" style="grid-template-columns:1.6fr 1fr;align-items:start">
      <div class="card reveal" style="animation-delay:.05s">${CH.brainGraph(D.brain)}
        <div class="legend">${[['core', 'Ядро'], ['design', 'Дизайн'], ['content', 'Контент'], ['tech', 'Техника'], ['project', 'Проекты']].map(([g, l]) => `<span><i style="background:var(--ds-chart-${gcol[g]})"></i>${l}</span>`).join('')}</div>
      </div>
      <div class="card reveal" style="animation-delay:.1s"><div class="card-h"><span class="card-title">Файлы знаний</span><span class="card-sub">${D.brain.files.length}</span></div>
        <table class="table"><tbody>${D.brain.files.map(f => `<tr><td><b>${esc(f.name)}</b><div class="card-sub">обновлён ${fmtTime(f.updated)}</div></td><td class="num" style="text-align:right;color:var(--ds-text-muted)">${f.size}</td></tr>`).join('')}</tbody></table>
      </div>
    </div>`;
  }

  // — Отчёты фабрики -------------------------------------------------------
  function pageReports() {
    const r = D.reports;
    return `
    <div class="page-head reveal"><div><div class="crumbs">Знания / Отчёты фабрики</div>
      <h1 class="page-title">Отчёты фабрики</h1><p class="page-sub">Сводка за период: ${r.period}. Экспорт и сравнение по проектам.</p></div>
      <button class="btn ghost">↓ Экспорт</button></div>
    <div class="grid g-3 reveal" style="animation-delay:.05s;margin-bottom:16px">
      ${[['Сессий', r.summary.sessions], ['Время', r.summary.time], ['Деплоев', r.summary.deploys]].map(([l, v]) => `<div class="card stat-tile"><span class="st-lbl">${l}</span><span class="st-val">${v}</span></div>`).join('')}
    </div>
    <div class="card reveal" style="animation-delay:.1s"><div class="card-h"><span class="card-title">По проектам</span><span class="card-sub">прогресс · сессии · удачи/ошибки</span></div>
      <table class="table"><thead><tr><th>Проект</th><th>Статус</th><th>Прогресс</th><th class="num">Сессии</th><th class="num">Время</th><th class="num">Удачи/Ошибки</th></tr></thead>
      <tbody>${D.projects.map(p => `<tr onclick="location.hash='#/project/${p.id}'" style="cursor:pointer">
        <td><a class="link"><b>${esc(p.name)}</b></a></td><td>${badge(p.status)}</td>
        <td><div style="display:flex;align-items:center;gap:8px"><div class="progress" style="width:80px"><span style="width:${p.progress}%"></span></div><span class="num">${p.progress}%</span></div></td>
        <td class="num">${p.sessions}</td><td class="num">${p.time}</td>
        <td class="num"><span style="color:var(--ds-success)">${p.wins}</span> / <span style="color:var(--ds-danger)">${p.errors}</span></td></tr>`).join('')}</tbody></table>
    </div>`;
  }

  // — Деплои ---------------------------------------------------------------
  function pageDeploys() {
    return `
    <div class="page-head reveal"><div><div class="crumbs">Доставка / Деплои</div>
      <h1 class="page-title">Деплои</h1><p class="page-sub">Прод-ссылки и статус сборок. ${D.deploys.filter(d => d.status === 'done').length} на проде.</p></div></div>
    <div class="card reveal" style="animation-delay:.05s">
      <table class="table"><thead><tr><th>Проект</th><th>Окружение</th><th>Статус</th><th>Коммит</th><th class="num">Время</th><th>Ссылка</th></tr></thead>
      <tbody>${D.deploys.map(d => `<tr>
        <td><b>${esc(d.project)}</b><div class="card-sub">${fmtTime(d.at)}</div></td>
        <td><span class="tag">${d.env}</span></td>
        <td>${badge(d.status)}</td>
        <td class="num" style="color:var(--ds-text-muted)">${d.commit}</td>
        <td class="num">${d.took}</td>
        <td>${d.url ? `<a class="link" href="${d.url}" target="_blank" rel="noopener" style="color:var(--ds-accent-2)">↗ открыть</a>` : '<span style="color:var(--ds-text-muted)">—</span>'}</td>
      </tr>`).join('')}</tbody></table>
    </div>`;
  }

  // — Мои правки -----------------------------------------------------------
  function pageEdits() {
    const filters = ['Все', 'Применено', 'Принято'];
    const list = D.edits.filter(e => state.editsFilter === 'Все' || e.status === state.editsFilter);
    return `
    <div class="page-head reveal"><div><div class="crumbs">Доставка / Мои правки</div>
      <h1 class="page-title">Мои правки</h1><p class="page-sub">История ваших правок и их статус применения фабрикой.</p></div></div>
    <div class="filter-bar reveal" style="animation-delay:.04s">${filters.map(f => `<span class="chip-f ${state.editsFilter === f ? 'on' : ''}" data-ef="${f}">${f}</span>`).join('')}</div>
    <div class="card reveal" id="editsBox" style="animation-delay:.06s">
      ${list.length ? `<table class="table"><thead><tr><th>Правка</th><th>Проект</th><th>Статус</th><th class="num">Когда</th></tr></thead>
      <tbody>${list.map(e => `<tr><td>${esc(e.text)}</td><td>${esc(e.project)}</td><td><span class="badge ${e.status === 'Применено' ? 'success' : 'active'}"><span class="d"></span>${e.status}</span></td><td class="num">${fmtTime(e.at)}</td></tr>`).join('')}</tbody></table>` : emptyFilter()}
    </div>`;
  }

  // — Деталь проекта -------------------------------------------------------
  function pageDetail(id) {
    const p = D.projects.find(x => x.id === id);
    if (!p) return `<div class="empty-state"><div class="es-ic">?</div><div class="es-t">Проект не найден</div><a class="btn ghost" href="#/projects">← К проектам</a></div>`;
    const pd = D.projectDetail;
    const tabs = [['overview', 'Обзор'], ['chat', 'Чат с ИИ'], ['stages', 'Этапы'], ['logs', 'Логи'], ['sessions', 'Сессии'], ['edits', 'Правки'], ['deploy', 'Деплой']];
    return `
    <div class="page-head reveal"><div><div class="crumbs"><a href="#/projects">Проекты</a> / ${esc(p.name)}</div>
      <h1 class="page-title">${esc(p.name)}</h1><p class="page-sub">${esc(p.desc)}</p></div>
      <div style="display:flex;gap:9px;flex-wrap:wrap">${p.prodUrl ? `<a class="btn ghost" href="${p.prodUrl}" target="_blank" rel="noopener">↗ Прод</a>` : ''}<button class="btn ghost danger">Удалить</button><button class="btn primary">Следующий шаг →</button></div>
    </div>
    <div class="detail-stats reveal" style="animation-delay:.05s;margin-bottom:8px">
      ${[['Прогресс', p.progress + '%'], ['Этап', p.stagesDone + '/' + p.stagesTotal], ['Сессии', p.sessions], ['Время', p.time], ['Режим', p.mode], ['Удачи/Ошиб', p.wins + '/' + p.errors], ['Статус', D.STATUS[p.status].label]].map(([l, v]) => `<div class="ds-cell"><div class="dsv">${v}</div><div class="dsl">${l}</div></div>`).join('')}
    </div>
    <div class="tabs reveal" id="detailTabs" style="animation-delay:.08s">${tabs.map(([id2, l]) => `<div class="tab ${state.detailTab === id2 ? 'on' : ''}" data-tab="${id2}">${l}</div>`).join('')}</div>
    <div id="tabBody" class="reveal" style="animation-delay:.1s">${detailTab(p, pd)}</div>`;
  }
  function detailTab(p, pd) {
    switch (state.detailTab) {
      case 'overview': return `<div class="grid" style="grid-template-columns:1.3fr 1fr;align-items:start">
        <div class="card"><div class="card-h"><span class="card-title">Прогресс по этапам</span><span class="card-sub">мини-конвейер</span></div>${CH.pipeline(pd.stages)}
          <div class="stage-list" style="margin-top:14px">${pd.stages.map((s, i) => stageRow(s, i)).join('')}</div></div>
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="card" style="display:flex;flex-direction:column;align-items:center">${CH.ring(p.progress, 'ПРОГРЕСС')}</div>
          <div class="card"><div class="card-h"><span class="card-title">Следующий шаг</span></div><p style="margin:0 0 12px;font-size:14px">${esc(p.next)}</p><button class="btn primary" style="width:100%">Выполнить →</button></div>
        </div></div>`;
      case 'chat': return `<div class="card"><div class="chat">${pd.chat.map(m => `<div class="msg ${m.role}">${esc(m.text)}<span class="mt">${m.t}</span></div>`).join('')}</div>
        <div class="chat-input"><input class="field" placeholder="Напишите правку или вопрос ИИ-ассистенту…"><button class="btn primary">↑</button></div></div>`;
      case 'stages': return `<div class="card"><div class="card-h"><span class="card-title">Этапы проекта</span><span class="card-sub">${pd.stages.filter(s => s.status === 'done').length}/${pd.stages.length} завершено</span></div>
        ${CH.pipeline(pd.stages)}<div class="stage-list" style="margin-top:16px">${pd.stages.map((s, i) => stageRow(s, i)).join('')}</div></div>`;
      case 'logs': return `<div class="card"><div class="card-h"><span class="card-title">Логи сессии #31</span><span class="badge active"><span class="d"></span>live</span></div>
        <div class="logs">${pd.logs.map(l => `<div class="log-line"><span class="lt">${l.t}</span><span class="ll ${l.level}">${l.level.toUpperCase()}</span><span>${esc(l.text)}</span></div>`).join('')}</div></div>`;
      case 'sessions': return `<div class="card"><div class="card-h"><span class="card-title">Сессии Claude</span><span class="card-sub">${pd.sessions.length} последних</span></div>
        <table class="table"><thead><tr><th>Сессия</th><th>Дата</th><th class="num">Длит.</th><th class="num">Удачи</th><th class="num">Ошибки</th><th>Режим</th></tr></thead>
        <tbody>${pd.sessions.map(s => `<tr><td class="num"><b>${s.id}</b></td><td>${fmtTime(s.date)}</td><td class="num">${s.dur}</td><td class="num" style="color:var(--ds-success)">${s.wins}</td><td class="num" style="color:var(--ds-danger)">${s.errors}</td><td><span class="tag">${s.mode}</span></td></tr>`).join('')}</tbody></table></div>`;
      case 'edits': { const list = D.edits.filter(e => e.project === p.name);
        return `<div class="card">${list.length ? `<table class="table"><thead><tr><th>Правка</th><th>Статус</th><th class="num">Когда</th></tr></thead><tbody>${list.map(e => `<tr><td>${esc(e.text)}</td><td><span class="badge ${e.status === 'Применено' ? 'success' : 'active'}"><span class="d"></span>${e.status}</span></td><td class="num">${fmtTime(e.at)}</td></tr>`).join('')}</tbody></table>` : `<div class="empty-state"><div class="es-ic">✎</div><div class="es-t">Правок пока нет</div><div class="es-s">Откройте вкладку «Чат с ИИ» и предложите изменение — оно появится здесь.</div></div>`}</div>`; }
      case 'deploy': { const list = D.deploys.filter(d => d.project === p.name);
        return `<div class="card">${list.length ? `<table class="table"><thead><tr><th>Окружение</th><th>Статус</th><th>Коммит</th><th>Ссылка</th></tr></thead><tbody>${list.map(d => `<tr><td><span class="tag">${d.env}</span></td><td>${badge(d.status)}</td><td class="num">${d.commit}</td><td>${d.url ? `<a class="link" href="${d.url}" target="_blank" rel="noopener" style="color:var(--ds-accent-2)">↗ открыть</a>` : '—'}</td></tr>`).join('')}</tbody></table>` : `<div class="empty-state"><div class="es-ic">▲</div><div class="es-t">Ещё не деплоилось</div><div class="es-s">Проект не публиковался. Завершите этапы и запустите деплой на прод.</div><button class="btn primary">Деплой на прод</button></div>`}</div>`; }
    }
  }
  function stageRow(s, i) {
    return `<div class="stage-item ${s.status}"><span class="si-n">${s.status === 'done' ? '✓' : i + 1}</span>
      <div class="si-body"><div class="si-name">${esc(s.name)}</div></div>
      ${s.status === 'running' ? `<div class="si-prog"><div class="progress"><span style="width:${s.progress}%"></span></div></div>` : badge(s.status === 'queued' ? 'queued' : s.status === 'done' ? 'done' : 'running')}</div>`;
  }

  // ========================================================================
  //  РОУТЕР + МОНТАЖ
  // ========================================================================
  const ROUTES = { hub: pageHub, analytics: pageAnalytics, projects: pageProjects, new: pageNew, drafts: pageDrafts, notes: pageNotes, brain: pageBrain, reports: pageReports, deploys: pageDeploys, edits: pageEdits };

  function parseHash() {
    const hash = location.hash.replace(/^#\//, '') || 'hub';
    const parts = hash.split('/');
    if (parts[0] === 'project' && parts[1]) { state.route = 'project'; state.param = parts[1]; }
    else { state.route = ROUTES[parts[0]] ? parts[0] : 'hub'; state.param = null; }
  }

  function render() {
    parseHash();
    const app = $('#app');
    app.classList.add('app');   // активируем grid-оболочку (#app — это .app)
    let body;
    if (state.route === 'project') body = pageDetail(state.param);
    else body = ROUTES[state.route]();
    app.innerHTML = `${sidebar()}<div class="main">${metricbar()}<main class="page">${body}</main></div>${tabbar()}`;
    wrapTables(app);
    // каскад появления
    app.querySelectorAll('.reveal').forEach((n, i) => { if (!n.style.animationDelay) n.style.animationDelay = (i * 0.04) + 's'; });
    bindEvents();
    document.querySelector('.main').scrollTop = 0; window.scrollTo(0, 0);
  }

  // оборачиваем широкие таблицы в горизонтальный скролл-контейнер,
  // чтобы на узких экранах скроллилась таблица, а не вся страница
  function wrapTables(root) {
    root.querySelectorAll('table.table').forEach(t => {
      if (t.parentElement && t.parentElement.classList.contains('table-scroll')) return;
      const w = document.createElement('div'); w.className = 'table-scroll';
      t.replaceWith(w); w.appendChild(t);
    });
  }

  function toast(msg) {
    let wrap = $('.toast-wrap'); if (!wrap) { wrap = h('<div class="toast-wrap"></div>'); document.body.appendChild(wrap); }
    const t = h(`<div class="toast">${msg}</div>`); wrap.appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 320); }, 2200);
  }

  function bindEvents() {
    const app = $('#app');
    // burger / мобильный сайдбар
    const burger = $('#burger'), sb = $('#sidebar');
    if (burger) burger.onclick = () => sb.classList.toggle('open');
    app.querySelectorAll('.sidebar .navitem, .tabbar a').forEach(a => a.addEventListener('click', () => sb && sb.classList.remove('open')));
    // refresh
    const rf = $('#refresh');
    if (rf) rf.onclick = () => { rf.classList.add('spin'); setTimeout(() => rf.classList.remove('spin'), 650); toast('Данные обновлены'); };
    // фильтры проектов
    app.querySelectorAll('[data-pf]').forEach(c => c.onclick = () => { state.projFilter = c.dataset.pf; render(); });
    app.querySelectorAll('[data-nf]').forEach(c => c.onclick = () => { state.notesFilter = c.dataset.nf; render(); });
    app.querySelectorAll('[data-ef]').forEach(c => c.onclick = () => { state.editsFilter = c.dataset.ef; render(); });
    // поиск проектов (живой фильтр по DOM)
    const ps = $('#projSearch');
    if (ps) ps.oninput = () => {
      const q = ps.value.trim().toLowerCase(); const feed = $('#projFeed'); let shown = 0;
      feed.querySelectorAll('.proj-card').forEach(card => { const m = card.textContent.toLowerCase().includes(q); card.style.display = m ? '' : 'none'; if (m) shown++; });
      let e = feed.querySelector('.empty-state'); if (!shown && !e) feed.insertAdjacentHTML('beforeend', emptyFilter()); else if (shown && e) e.remove();
    };
    // вкладки детали
    app.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => {
      state.detailTab = t.dataset.tab;
      app.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === t));
      const p = D.projects.find(x => x.id === state.param);
      const body = $('#tabBody'); body.style.animation = 'none'; body.offsetHeight; body.style.animation = '';
      body.classList.add('reveal'); body.innerHTML = detailTab(p, D.projectDetail); wrapTables(body);
    });
    // форма нового проекта
    const cb = $('#createBtn'); if (cb) cb.onclick = () => toast('Проект создан (демо) · добавлен в портфель');
    const drop = $('#drop'); if (drop) drop.onclick = () => toast('Выбор файлов — демо-режим');
    app.querySelectorAll('.proj-card .btn, form .btn, .queue-item, .stage-item .btn').forEach(b => {
      if (b.tagName === 'BUTTON' && !b.id) b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); toast('Действие выполнено (демо)'); });
    });
  }

  // шов интеграции (Фаза 8): переустановить window.AIF_DATA и дёрнуть для перерисовки
  window.AIF_REFRESH = render;
  let _booted = false;
  const boot = () => { if (_booted) return; _booted = true; render(); };
  window.addEventListener('hashchange', render);
  document.addEventListener('DOMContentLoaded', boot);
  if (document.readyState !== 'loading') boot();
})();
