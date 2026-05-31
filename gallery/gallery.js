/* Лендинг «Выберите концепцию» — карточки 5 прототипов с живым превью палитры
   (каждая карточка обёрнута в свой класс .ds-x и красится реальными токенами). */
const PROTOS = [
  { cls:'ds-a', id:'A', dir:'a-neo-mission-control', name:'Neo Mission Control',
    tag:'Refined dark, точная сетка, сигнальный янтарь. Терминальная ясность — пульт управления портфелем.',
    fonts:'Space Grotesk · Archivo · IBM Plex Mono',
    pal:['--ds-accent','--ds-accent-2','--ds-success','--ds-danger'] },
  { cls:'ds-b', id:'B', dir:'b-aurora-glass', name:'Aurora Glass',
    tag:'Премиальный глассморфизм: сумеречный градиент, фрост-панели, иридесцентный champagne-свет. Глубина и элегантность.',
    fonts:'Clash Display · General Sans · Spline Mono',
    pal:['--ds-accent','--ds-accent-2','--ds-chart-3','--ds-success'] },
  { cls:'ds-c', id:'C', dir:'c-editorial-calm', name:'Editorial Calm',
    tag:'Светлый, воздушный, журнальная типографика на serif. Данные как тихие красивые графики, много воздуха.',
    fonts:'Fraunces · Spline Sans · Spline Mono',
    pal:['--ds-accent','--ds-accent-2','--ds-warn','--ds-info'] },
  { cls:'ds-d', id:'D', dir:'d-kinetic-futurism', name:'Kinetic Futurism',
    tag:'Bold, motion-led: электрический лайм/циан, анимированные данные, динамичные переходы и крупные кинетические числа.',
    fonts:'Sora · Manrope · JetBrains Mono',
    pal:['--ds-accent','--ds-accent-2','--ds-success','--ds-danger'] },
  { cls:'ds-e', id:'E', dir:'e-brutalist-data', name:'Brutalist Data',
    tag:'Высокий контраст, сырая структурная сетка, гигантские числа. Видимые границы, моно, нулевые радиусы.',
    fonts:'Anton · Space Mono',
    pal:['--ds-accent','--ds-accent-2','--ds-success','--ds-text'] },
  { cls:'ds-f', id:'F', dir:'f-aurora-clear', name:'Aurora Glass · Clear',
    tag:'Светлая, воздушная эволюция Aurora Glass: максимальная прозрачность, невесомые фрост-панели, тонкие хайрлайны, прохладные голубые акценты — «свежий воздух».',
    fonts:'Clash Display · General Sans · Spline Mono',
    pal:['--ds-accent','--ds-accent-2','--ds-chart-3','--ds-success'] },
  { cls:'ds-g', id:'G', dir:'g-aurora-greige', name:'Aurora Glass · Warm Greige',
    tag:'Тёплая «cozy premium» эволюция Aurora Glass: серо-бежевая среда, песочные/таупе акценты, та же стеклянная материальность — спокойно и уютно, без неона.',
    fonts:'Clash Display · General Sans · Spline Mono',
    pal:['--ds-accent','--ds-accent-2','--ds-chart-3','--ds-warn'] },
  { cls:'ds-h', id:'H', dir:'h-aurora-ember', name:'Aurora Glass · Ember HUD',
    tag:'Кинематографичная mission-control эволюция Aurora Glass: тёмное дымчатое стекло над сценой с янтарным заревом, HUD-радары и гейджи, светящиеся линии данных.',
    fonts:'Space Grotesk · Spline Sans · JetBrains Mono',
    pal:['--ds-accent','--ds-accent-2','--ds-warn','--ds-success'] },
  { cls:'ds-i', id:'I', dir:'i-aurora-ember-live', name:'Aurora Glass · Ember HUD · Live',
    tag:'Близнец Ember HUD, но живой: серое дымчатое стекло вместо near-black, пастельные тёплые тона (мягкий красный/жёлтый/оранжевый) и максимум движения — непрерывные пульсации, свипы радаров, дрейф бликов и узлов.',
    fonts:'Space Grotesk · Spline Sans · JetBrains Mono',
    pal:['--ds-accent','--ds-accent-2','--ds-warn','--ds-success'] },
];

const cards = document.getElementById('cards');
PROTOS.forEach((p, i) => {
  const a = document.createElement('a');
  a.className = `proto-card ${p.cls} reveal`;
  a.href = `../prototypes/${p.dir}/index.html`;
  a.style.animationDelay = (i * 0.08) + 's';
  a.innerHTML = `
    <div class="pc-preview">
      <div class="pv-bar"><span class="pv-dot"></span><span class="pv-dot"></span><span class="pv-dot"></span><span class="pv-kpi">13%·2ч / 32%·5дн</span></div>
      <div class="pv-body">
        <div class="pv-side"><span></span><span class="on"></span><span></span><span></span></div>
        <div class="pv-main">
          <div class="pv-tiles"><i></i><i></i><i></i></div>
          <div class="pv-chart">
            <svg viewBox="0 0 120 40" preserveAspectRatio="none"><polyline points="2,32 22,22 42,26 62,10 82,18 102,6 118,14" fill="none" stroke="var(--ds-accent)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
          </div>
          <div class="pv-ring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="none" stroke="var(--ds-chart-track)" stroke-width="5"/><circle cx="20" cy="20" r="15" fill="none" stroke="var(--ds-accent)" stroke-width="5" stroke-linecap="round" stroke-dasharray="94" stroke-dashoffset="30" transform="rotate(-90 20 20)"/></svg></div>
        </div>
      </div>
    </div>
    <div class="pc-info">
      <div class="pc-head"><span class="pc-id">${p.id}</span><h2>${p.name}</h2></div>
      <p class="pc-tag">${p.tag}</p>
      <div class="pc-swatches">${p.pal.map(v => `<span style="background:var(${v})"></span>`).join('')}</div>
      <div class="pc-fonts">${p.fonts}</div>
      <span class="pc-open">Открыть прототип <b>→</b></span>
    </div>`;
  cards.appendChild(a);
});
