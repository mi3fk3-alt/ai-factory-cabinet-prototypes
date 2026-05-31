/* Фазы 3–4, viewable: строит 5 системных секций и рендерит дашборд-графики
   (Фаза 3) в стиле каждой дизайн-системы (Фаза 4). Графики читают AIF_DATA. */
import { DATA } from '../shared/mock-data/data.js';

/* ---------- 5 дизайн-систем (мета для showcase) -------------------------- */
const SYSTEMS = [
  { cls:'ds-a', id:'A', key:'a-neo-mission-control', name:'Neo Mission Control',
    tag:'Refined dark, точная сетка, сигнальный янтарь. Терминальная ясность: плотно, но читабельно — пульт управления портфелем.',
    fonts:'Space Grotesk · Archivo · IBM Plex Mono',
    pal:[['--ds-bg','BG'],['--ds-surface','Surface'],['--ds-border','Border'],['--ds-text','Text'],['--ds-accent','Accent · Янтарь'],['--ds-accent-2','Azure'],['--ds-success','Success'],['--ds-danger','Danger']] },
  { cls:'ds-b', id:'B', key:'b-aurora-glass', name:'Aurora Glass',
    tag:'Премиальный глассморфизм: сумеречный градиент, фрост-панели, иридесцентный champagne-свет. Глубина и элегантность.',
    fonts:'Clash Display · General Sans · Spline Mono',
    pal:[['--ds-bg','BG'],['--ds-accent','Champagne'],['--ds-accent-2','Лиловое'],['--ds-chart-3','Аква'],['--ds-success','Success'],['--ds-warn','Warn'],['--ds-danger','Danger'],['--ds-text','Text']] },
  { cls:'ds-c', id:'C', key:'c-editorial-calm', name:'Editorial Calm',
    tag:'Светлый, воздушный, журнальная типографика на serif. Данные как тихие красивые графики, много воздуха и ритма.',
    fonts:'Fraunces · Spline Sans · Spline Mono',
    pal:[['--ds-bg','Бумага'],['--ds-surface','Surface'],['--ds-text','Чернила'],['--ds-accent','Вермильон'],['--ds-accent-2','Бутыл.'],['--ds-warn','Охра'],['--ds-info','Синий'],['--ds-border','Border']] },
  { cls:'ds-d', id:'D', key:'d-kinetic-futurism', name:'Kinetic Futurism',
    tag:'Bold, motion-led: электрический лайм/циан, анимированные данные, динамичные переходы и крупные кинетические числа.',
    fonts:'Sora · Manrope · JetBrains Mono',
    pal:[['--ds-bg','BG'],['--ds-accent','Лайм'],['--ds-accent-2','Циан'],['--ds-success','Mint'],['--ds-warn','Amber'],['--ds-danger','Roze'],['--ds-chart-6','Violet'],['--ds-text','Text']] },
  { cls:'ds-e', id:'E', key:'e-brutalist-data', name:'Brutalist Data',
    tag:'Высокий контраст, сырая структурная сетка, гигантские числа. Видимые границы, моно, нулевые радиусы, утилитарный характер.',
    fonts:'Anton · Space Mono',
    pal:[['--ds-bg','Бумага'],['--ds-surface-2','Лист'],['--ds-text','Чёрный'],['--ds-accent','Orange'],['--ds-accent-2','Ультрамарин'],['--ds-success','Зелёный'],['--ds-warn','Жжёный'],['--ds-border','Граница']] },
];

/* ---------- утилиты ------------------------------------------------------- */
const el = (html) => { const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild; };
const C = (i) => `var(--ds-chart-${i})`;
const polyPts = (vals, w, h, pad=2) => {
  const max = Math.max(...vals), min = Math.min(...vals);
  const rng = (max-min)||1;
  return vals.map((v,i)=>{
    const x = pad + i*(w-2*pad)/(vals.length-1);
    const y = h-pad - (v-min)/rng*(h-2*pad);
    return [x,y];
  });
};

/* ---------- графики (Фаза 3) → SVG строки -------------------------------- */
function ringChart(pct){
  const r=46, cx=60, cy=60, circ=2*Math.PI*r;
  const off = circ*(1-pct/100);
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Готовность ${pct}%">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--ds-chart-track)" stroke-width="11"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C(1)}" stroke-width="11" stroke-linecap="round"
      stroke-dasharray="${circ}" stroke-dashoffset="${off}" transform="rotate(-90 ${cx} ${cy})">
      <animate attributeName="stroke-dashoffset" from="${circ}" to="${off}" dur="1.1s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" values="${circ};${off}"/>
    </circle>
    <text class="ring-center" x="60" y="56" text-anchor="middle" font-size="26" fill="var(--ds-text)">${pct}<tspan font-size="13">%</tspan></text>
    <text x="60" y="74" text-anchor="middle" font-size="9" fill="var(--ds-text-muted)" font-family="var(--ds-font-mono)" letter-spacing="1">ГОТОВНОСТЬ</text>
  </svg>`;
}
function sparkline(vals, color=C(2)){
  const w=120,h=34, pts=polyPts(vals,w,h,2);
  const line = pts.map(p=>p.join(',')).join(' ');
  const area = `M${pts[0][0]},${h} L`+line.replace(/ /g,' L')+` L${pts.at(-1)[0]},${h} Z`;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="height:34px">
    <path d="${area}" fill="${color}" opacity=".12"/>
    <polyline points="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="2.6" fill="${color}"/>
  </svg>`;
}
function areaThroughput(rows){
  const w=440,h=150,pad=22; const vals=rows.map(r=>r.done);
  const pts=polyPts(vals,w,h-10,pad);
  const line=pts.map(p=>p.join(',')).join(' ');
  const peak=vals.indexOf(Math.max(...vals));
  const grid=[0,1,2,3].map(i=>`<line x1="${pad}" x2="${w-pad}" y1="${pad+i*(h-10-2*pad)/3}" y2="${pad+i*(h-10-2*pad)/3}" stroke="var(--ds-chart-grid)" stroke-width="1"/>`).join('');
  const labels=rows.map((r,i)=>`<text x="${pts[i][0]}" y="${h-4}" text-anchor="middle" font-size="9" fill="var(--ds-text-muted)" font-family="var(--ds-font-mono)">${r.d}</text>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}">
    ${grid}
    <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C(1)}" stop-opacity=".35"/><stop offset="1" stop-color="${C(1)}" stop-opacity="0"/></linearGradient></defs>
    <path d="M${pts[0][0]},${h-14} L${line.replace(/ /g,' L')} L${pts.at(-1)[0]},${h-14} Z" fill="url(#ag)"/>
    <polyline points="${line}" fill="none" stroke="${C(1)}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${pts[peak][0]}" cy="${pts[peak][1]}" r="4.5" fill="${C(1)}" stroke="var(--ds-surface)" stroke-width="2"/>
    <text x="${pts[peak][0]}" y="${pts[peak][1]-9}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ds-text)" font-family="var(--ds-num-font)">${vals[peak]}</text>
    ${labels}
  </svg>`;
}
function funnelChart(rows){
  const w=440, rh=26, gap=8, max=Math.max(...rows.map(r=>r.value));
  return `<svg viewBox="0 0 ${w} ${rows.length*(rh+gap)}">${rows.map((r,i)=>{
    const bw=(r.value/max)*(w-140), x=(w-140-bw)/2+0;
    const y=i*(rh+gap);
    return `<rect x="0" y="${y}" width="${bw}" height="${rh}" rx="4" fill="${C(2)}" opacity="${1-i*0.13}"/>
      <text x="${bw+8}" y="${y+rh/2+4}" font-size="11" fill="var(--ds-text)" font-family="var(--ds-font-mono)">${r.stage}</text>
      <text x="${bw-8}" y="${y+rh/2+4}" text-anchor="end" font-size="12" font-weight="700" fill="#fff" font-family="var(--ds-num-font)">${r.value}</text>`;
  }).join('')}</svg>`;
}
function timeInPhase(rows){
  const w=440,h=150,pad=24,bw=34; const max=Math.max(...rows.map(r=>r.hours));
  const step=(w-2*pad)/rows.length;
  return `<svg viewBox="0 0 ${w} ${h}">${rows.map((r,i)=>{
    const bh=(r.hours/max)*(h-44); const x=pad+i*step+(step-bw)/2; const y=h-26-bh;
    return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="${C(3)}">
        <animate attributeName="height" from="0" to="${bh}" dur=".8s" begin="${i*0.08}s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" values="0;${bh}"/>
        <animate attributeName="y" from="${h-26}" to="${y}" dur=".8s" begin="${i*0.08}s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" values="${h-26};${y}"/>
      </rect>
      <text x="${x+bw/2}" y="${y-5}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ds-text)" font-family="var(--ds-num-font)">${r.hours}ч</text>
      <text x="${x+bw/2}" y="${h-10}" text-anchor="middle" font-size="9" fill="var(--ds-text-muted)" font-family="var(--ds-font-mono)">${r.phase}</text>`;
  }).join('')}</svg>`;
}
function winsErrors(rows){
  const w=440,h=150,pad=24,bw=10,gap=3; const max=Math.max(...rows.map(r=>r.wins));
  const step=(w-2*pad)/rows.length;
  return `<svg viewBox="0 0 ${w} ${h}">${rows.map((r,i)=>{
    const x=pad+i*step+(step-2*bw-gap)/2;
    const wh=(r.wins/max)*(h-40), eh=(r.errors/max)*(h-40);
    return `<rect x="${x}" y="${h-24-wh}" width="${bw}" height="${wh}" rx="2" fill="${C(3)}"/>
      <rect x="${x+bw+gap}" y="${h-24-eh}" width="${bw}" height="${eh}" rx="2" fill="${C(5)}"/>
      <text x="${x+bw+gap/2}" y="${h-10}" text-anchor="middle" font-size="9" fill="var(--ds-text-muted)" font-family="var(--ds-font-mono)">${r.d}</text>`;
  }).join('')}</svg>`;
}
function gauge(pct,label,sub){
  const r=40,cx=55,cy=55, circ=Math.PI*r; const off=circ*(1-pct/100);
  return `<svg viewBox="0 0 110 76">
    <path d="M15,55 A${r},${r} 0 0 1 95,55" fill="none" stroke="var(--ds-chart-track)" stroke-width="9" stroke-linecap="round"/>
    <path d="M15,55 A${r},${r} 0 0 1 95,55" fill="none" stroke="${C(1)}" stroke-width="9" stroke-linecap="round"
      stroke-dasharray="${circ}" stroke-dashoffset="${off}">
      <animate attributeName="stroke-dashoffset" from="${circ}" to="${off}" dur="1s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" values="${circ};${off}"/>
    </path>
    <text x="55" y="50" text-anchor="middle" font-size="20" font-weight="700" fill="var(--ds-text)" font-family="var(--ds-num-font)">${pct}<tspan font-size="11">%</tspan></text>
    <text x="55" y="68" text-anchor="middle" font-size="9" fill="var(--ds-text-muted)" font-family="var(--ds-font-mono)">${label} · ${sub}</text>
  </svg>`;
}

/* ---------- блоки секции ------------------------------------------------- */
function palette(sys){
  return `<div class="swatches">${sys.pal.map(([v,name])=>`
    <div class="swatch"><div class="chip" style="background:var(${v})"></div>
      <div class="meta"><b>${name}</b><span>${v}</span></div></div>`).join('')}</div>`;
}
function typography(){
  return `<div class="panel">
    <div class="type-row"><span class="lbl">Display</span><span class="t-display">Командный центр</span></div>
    <div class="type-row"><span class="lbl">Heading</span><span class="t-h">Здоровье портфеля</span></div>
    <div class="type-row"><span class="lbl">Body</span><span class="t-body">Спокойный читабельный текст интерфейса для описаний проектов и подсказок.</span></div>
    <div class="type-row"><span class="lbl">Numeric</span><span class="t-num">24 · 68% · 142</span></div>
    <div class="type-row"><span class="lbl">Mono</span><span class="t-mono">13%·2ч / 32%·5дн · LIVE 00:14:32</span></div>
  </div>`;
}
function metricbar(){
  const k=DATA.kpis, t=DATA.tokens;
  const kpi=(o)=>`<div class="kpi"><span class="k-lbl">${o.label}</span><span class="k-val">${o.value}</span>
    <span class="k-delta ${o.delta>0?'delta-up':o.delta<0?'delta-down':'delta-flat'}">${o.delta>0?'▲':o.delta<0?'▼':'•'} ${Math.abs(o.delta)}</span></div>`;
  return `<div class="metricbar">
    ${kpi(k.total)}${kpi(k.running)}${kpi(k.waiting)}${kpi(k.done)}
    <span class="spacer"></span>
    <span class="token-ind">${t.display}</span>
    <span class="live"><span class="dot"></span>LIVE 00:14:32</span>
    <button class="icon-btn" aria-label="Обновить">⟳</button>
  </div>`;
}
function sidebar(){
  return `<div class="panel"><div class="nav-demo">
    <div class="nav-group">Обзор</div>
    <div class="navitem active"><span class="ic">◎</span>Командный центр</div>
    <div class="navitem"><span class="ic">📈</span>Аналитика</div>
    <div class="nav-group">Проекты</div>
    <div class="navitem"><span class="ic">▦</span>Все проекты<span class="count">24</span></div>
    <div class="navitem"><span class="ic">＋</span>Новый проект</div>
    <div class="navitem"><span class="ic">✎</span>Черновики<span class="count">5</span></div>
    <div class="nav-group">Знания</div>
    <div class="navitem"><span class="ic">✦</span>Заметки<span class="count">6</span></div>
    <div class="navitem"><span class="ic">⬡</span>Карта мозга</div>
    <div class="navitem"><span class="ic">▤</span>Отчёты фабрики</div>
    <div class="nav-group">Доставка</div>
    <div class="navitem"><span class="ic">▲</span>Деплои<span class="count">5</span></div>
    <div class="navitem"><span class="ic">✓</span>Мои правки</div>
  </div></div>`;
}
function components(){
  return `<div class="grid g-2">
    <div class="panel">
      <div class="sub" style="margin-top:0">Бейджи статусов</div>
      <div class="badges">
        <span class="badge success"><span class="d"></span>Готово</span>
        <span class="badge active"><span class="d"></span>В работе</span>
        <span class="badge warn"><span class="d"></span>Ждут вас</span>
        <span class="badge danger"><span class="d"></span>Ошибка</span>
        <span class="badge muted"><span class="d"></span>В очереди</span>
      </div>
      <div class="sub">Фильтр-бар</div>
      <div class="chips"><span class="chip-f on">Все</span><span class="chip-f">Задача</span><span class="chip-f">Заметка</span><span class="chip-f">Идея</span></div>
      <div class="sub">Кнопки</div>
      <div class="btns"><button class="btn primary">Новый проект</button><button class="btn ghost">Следующий шаг</button></div>
    </div>
    <div class="panel">
      <div class="sub" style="margin-top:0">Поле ввода</div>
      <div class="input"><label>Название проекта</label><input class="field" value="AURÈNE — парфюм"></div>
      <div class="sub">Прогресс этапа</div>
      <div class="progress"><span style="width:72%"></span></div>
      <div class="sub">Карточка проекта (фид-паттерн)</div>
      <div class="proj-card">
        <div class="pc-top"><h4>Copy brain</h4><span class="badge active"><span class="d"></span>В работе</span></div>
        <p class="pc-desc">Хранилище и переиспользование «мозга» копирайтинга.</p>
        <div class="progress"><span style="width:72%"></span></div>
        <div class="pc-foot"><span>Этап 4/6 · Сборка интерфейса</span><span>72%</span></div>
      </div>
    </div>
  </div>`;
}
function dashboard(){
  const r=DATA.reports, k=DATA.kpis, t=DATA.tokens;
  return `<div class="grid g-3">
    <div class="panel chart-card" style="align-items:center">
      <div class="ch-head" style="width:100%"><span class="ch-title">Здоровье портфеля</span></div>
      ${ringChart(k.avgProgress.value)}
      <div class="legend"><span><i style="background:var(--ds-chart-1)"></i>Средний прогресс</span></div>
    </div>
    <div class="panel chart-card">
      <div class="ch-head"><span class="ch-title">Динамика KPI</span><span class="ch-sub">7 дней</span></div>
      ${['total','done','waiting'].map(key=>`<div style="display:flex;align-items:center;gap:10px">
        <span style="flex:none;width:78px;font-family:var(--ds-font-mono);font-size:10.5px;color:var(--ds-text-muted)">${k[key].label}</span>
        <span style="flex:1">${sparkline(k[key].spark, key==='waiting'?'var(--ds-chart-5)':C(2))}</span>
        <b style="font-family:var(--ds-num-font);font-size:14px">${k[key].value}</b></div>`).join('')}
    </div>
    <div class="panel chart-card">
      <div class="ch-head"><span class="ch-title">Токены</span><span class="ch-sub">окно / неделя</span></div>
      <div class="grid g-2" style="gap:6px">
        ${gauge(t.window5h.pct,'2ч','окно')}
        ${gauge(t.week.pct,'5дн','неделя')}
      </div>
    </div>
    <div class="panel chart-card" style="grid-column:span 2">
      <div class="ch-head"><span class="ch-title">Пропускная способность</span><span class="ch-sub">завершено этапов / день · пик подсвечен</span></div>
      ${areaThroughput(r.throughput)}
    </div>
    <div class="panel chart-card">
      <div class="ch-head"><span class="ch-title">Воронка завершения</span><span class="ch-sub">проекты по фазам</span></div>
      ${funnelChart(r.funnel)}
    </div>
    <div class="panel chart-card">
      <div class="ch-head"><span class="ch-title">Время в фазе</span><span class="ch-sub">среднее, часы</span></div>
      ${timeInPhase(r.timeInPhase)}
    </div>
    <div class="panel chart-card" style="grid-column:span 2">
      <div class="ch-head"><span class="ch-title">Удачи vs ошибки</span><span class="ch-sub">по дням недели</span></div>
      ${winsErrors(r.winsErrors)}
      <div class="legend"><span><i style="background:var(--ds-chart-3)"></i>Удачи</span><span><i style="background:var(--ds-chart-5)"></i>Ошибки</span></div>
    </div>
  </div>`;
}

/* ---------- сборка секции ------------------------------------------------ */
function buildSection(sys){
  const s = el(`<section class="system ${sys.cls}" id="${sys.cls}"><div class="sys-wrap"></div></section>`);
  const w = s.querySelector('.sys-wrap');
  w.appendChild(el(`<div class="sys-head">
    <div><div class="sys-id">Прототип ${sys.id} · /${sys.key}</div>
      <h2 class="sys-title">${sys.name}</h2>
      <p class="sys-tagline">${sys.tag}</p></div>
    <div class="t-mono" style="text-align:right">${sys.fonts}</div>
  </div>`));
  w.appendChild(el(`<div class="sub">Палитра / токены</div>`)); w.appendChild(el(palette(sys)));
  w.appendChild(el(`<div class="sub">Типографика</div>`)); w.appendChild(el(typography()));
  w.appendChild(el(`<div class="sub">Метрик-бар (постоянный, backbone)</div>`)); w.appendChild(el(metricbar()));
  w.appendChild(el(`<div class="sub">Навигация + ядро компонентов</div>`));
  const row = el(`<div class="grid" style="grid-template-columns:260px 1fr"></div>`);
  row.appendChild(el(sidebar()));
  row.appendChild(el(`<div>${components()}</div>`));
  w.appendChild(row);
  w.appendChild(el(`<div class="sub">Дашборды и датавиз (Фаза 3) в этой системе</div>`));
  w.appendChild(el(dashboard()));
  return s;
}

/* ---------- mount -------------------------------------------------------- */
const root = document.getElementById('systems');
SYSTEMS.forEach(sys => root.appendChild(buildSection(sys)));

// TOC
const toc = document.getElementById('toc');
SYSTEMS.forEach(sys => toc.appendChild(el(`<a href="#${sys.cls}"><span>${sys.id} ·</span> ${sys.name}</a>`)));
