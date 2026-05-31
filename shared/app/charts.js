/* ============================================================================
 * AI Factory · Командный центр — БИБЛИОТЕКА ГРАФИКОВ (Фаза 3, портативная)
 * ----------------------------------------------------------------------------
 * Самописный inline-SVG. Каждый график читает только токены активной системы
 * (--ds-chart-*, --ds-text, --ds-font-*), поэтому переносим между 5 системами
 * без изменений. Без внешних библиотек → ноль зависимостей, ноль бэкенда.
 *
 * Подключение глобалом:  <script src="charts.js"></script> → window.AIFCharts
 * Все функции возвращают строку SVG (вставляется через innerHTML).
 * ========================================================================== */
(function (root) {
  'use strict';

  const C = (i) => `var(--ds-chart-${i})`;
  const TXT = 'var(--ds-text)';
  const MUT = 'var(--ds-text-muted)';
  const GRID = 'var(--ds-chart-grid)';
  const TRACK = 'var(--ds-chart-track)';
  const MONO = 'var(--ds-font-mono)';
  const NUM = 'var(--ds-num-font)';

  // уникальный id для defs (несколько графиков на странице не конфликтуют)
  let _uid = 0;
  const uid = (p) => `${p}-${(_uid++).toString(36)}`;

  function polyPts(vals, w, h, pad = 2, padTop = 2) {
    const max = Math.max(...vals), min = Math.min(...vals);
    const rng = (max - min) || 1;
    return vals.map((v, i) => {
      const x = pad + i * (w - 2 * pad) / Math.max(1, vals.length - 1);
      const y = (h - pad) - (v - min) / rng * (h - pad - padTop);
      return [x, y];
    });
  }
  const smooth = (pts) => {
    // мягкая кривая Catmull-Rom → cubic bezier
    if (pts.length < 3) return 'M' + pts.map(p => p.join(',')).join(' L');
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
    }
    return d;
  };

  /* — Кольцо готовности ---------------------------------------------------- */
  function ring(pct, label = 'ГОТОВНОСТЬ', size = 132) {
    const r = 46, cx = 60, cy = 60, circ = 2 * Math.PI * r;
    const off = circ * (1 - pct / 100);
    return `<svg class="aif-chart" viewBox="0 0 120 120" style="width:${size}px;height:${size}px" role="img" aria-label="${label} ${pct}%">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${TRACK}" stroke-width="11"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C(1)}" stroke-width="11" stroke-linecap="round"
        stroke-dasharray="${circ}" stroke-dashoffset="${off}" transform="rotate(-90 ${cx} ${cy})">
        <animate attributeName="stroke-dashoffset" from="${circ}" to="${off}" dur="1.1s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" values="${circ};${off}"/>
      </circle>
      <text x="60" y="57" text-anchor="middle" font-size="27" font-weight="700" fill="${TXT}" font-family="${NUM}">${pct}<tspan font-size="13">%</tspan></text>
      <text x="60" y="75" text-anchor="middle" font-size="8.5" fill="${MUT}" font-family="${MONO}" letter-spacing="1.2">${label}</text>
    </svg>`;
  }

  /* — Кольцо-микс статусов (донат) ----------------------------------------- */
  function donut(rows, total) {
    const r = 46, cx = 60, cy = 60, circ = 2 * Math.PI * r, sw = 16;
    const sum = total || rows.reduce((a, b) => a + b.value, 0);
    let acc = 0;
    const tone = { done: C(3), running: C(1), waiting: C(5), error: C(4) };
    const segs = rows.map(rw => {
      const frac = rw.value / sum, len = circ * frac, gap = 2;
      const dash = `${Math.max(0, len - gap)} ${circ - Math.max(0, len - gap)}`;
      const offset = -acc * circ;
      acc += frac;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${tone[rw.status] || C(2)}" stroke-width="${sw}"
        stroke-dasharray="${dash}" stroke-dashoffset="${offset}" transform="rotate(-90 ${cx} ${cy})" stroke-linecap="butt"/>`;
    }).join('');
    return `<svg class="aif-chart" viewBox="0 0 120 120" style="width:128px;height:128px" role="img" aria-label="Распределение статусов">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${TRACK}" stroke-width="${sw}"/>
      ${segs}
      <text x="60" y="56" text-anchor="middle" font-size="26" font-weight="700" fill="${TXT}" font-family="${NUM}">${sum}</text>
      <text x="60" y="73" text-anchor="middle" font-size="8" fill="${MUT}" font-family="${MONO}" letter-spacing="1">ПРОЕКТОВ</text>
    </svg>`;
  }

  /* — Спарклайн ------------------------------------------------------------ */
  function spark(vals, color = C(2), h = 36) {
    const w = 120, pts = polyPts(vals, w, h, 3, 4);
    const line = pts.map(p => p.join(',')).join(' ');
    const id = uid('sp');
    return `<svg class="aif-chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="height:${h}px;width:100%">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".22"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      <path d="M${pts[0][0]},${h} L${line.replace(/ /g, ' L')} L${pts.at(-1)[0]},${h} Z" fill="url(#${id})"/>
      <polyline points="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      <circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="2.6" fill="${color}"/>
    </svg>`;
  }

  /* — Area: пропускная способность (пик подсвечен, кривая) ----------------- */
  function throughput(rows) {
    const w = 460, h = 168, padX = 24, padTop = 22, padBot = 26;
    const vals = rows.map(r => r.done);
    const pts = polyPts(vals, w, h - padBot, padX, padTop);
    const path = smooth(pts);
    const peak = vals.indexOf(Math.max(...vals));
    const id = uid('th');
    const grid = [0, 1, 2, 3].map(i => {
      const y = padTop + i * (h - padBot - padTop) / 3;
      return `<line x1="${padX}" x2="${w - padX}" y1="${y}" y2="${y}" stroke="${GRID}" stroke-width="1"/>`;
    }).join('');
    const labels = rows.map((r, i) => `<text x="${pts[i][0]}" y="${h - 8}" text-anchor="middle" font-size="9.5" fill="${MUT}" font-family="${MONO}">${r.d}</text>`).join('');
    return `<svg class="aif-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Пропускная способность по дням">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C(1)}" stop-opacity=".34"/><stop offset="1" stop-color="${C(1)}" stop-opacity="0"/></linearGradient></defs>
      ${grid}
      <path class="aif-draw" d="${path} L${pts.at(-1)[0]},${h - padBot} L${pts[0][0]},${h - padBot} Z" fill="url(#${id})" stroke="none"/>
      <path class="aif-line" d="${path}" fill="none" stroke="${C(1)}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${pts[peak][0]}" cy="${pts[peak][1]}" r="4.5" fill="${C(1)}" stroke="var(--ds-surface)" stroke-width="2"/>
      <text x="${pts[peak][0]}" y="${pts[peak][1] - 9}" text-anchor="middle" font-size="11" font-weight="700" fill="${TXT}" font-family="${NUM}">${vals[peak]}</text>
      ${labels}
    </svg>`;
  }

  /* — Воронка завершения --------------------------------------------------- */
  function funnel(rows) {
    const w = 460, rh = 30, gap = 9, max = Math.max(...rows.map(r => r.value));
    const labelW = 116;
    return `<svg class="aif-chart" viewBox="0 0 ${w} ${rows.length * (rh + gap)}" role="img" aria-label="Воронка завершения">${rows.map((r, i) => {
      const bw = (r.value / max) * (w - labelW);
      const y = i * (rh + gap);
      return `<rect x="0" y="${y}" width="${bw}" height="${rh}" rx="var(--ds-radius-sm)" fill="${C(2)}" opacity="${(1 - i * 0.14).toFixed(2)}">
          <animate attributeName="width" from="0" to="${bw}" dur=".7s" begin="${(i * 0.07).toFixed(2)}s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" values="0;${bw}"/>
        </rect>
        <text x="${bw + 10}" y="${y + rh / 2 + 4}" font-size="11" fill="${TXT}" font-family="${MONO}">${r.stage}</text>
        <text x="${bw - 9}" y="${y + rh / 2 + 4.5}" text-anchor="end" font-size="13" font-weight="700" fill="var(--ds-on-accent, #fff)" font-family="${NUM}">${r.value}</text>`;
    }).join('')}</svg>`;
  }

  /* — Время в фазе (столбцы) ----------------------------------------------- */
  function bars(rows, key = 'hours', unit = 'ч', labelKey = 'phase') {
    const w = 460, h = 168, pad = 26, bw = 36; const max = Math.max(...rows.map(r => r[key]));
    const step = (w - 2 * pad) / rows.length;
    return `<svg class="aif-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Столбчатая диаграмма">${rows.map((r, i) => {
      const bh = (r[key] / max) * (h - 52); const x = pad + i * step + (step - bw) / 2; const y = h - 28 - bh;
      return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="var(--ds-radius-sm)" fill="${C(3)}">
          <animate attributeName="height" from="0" to="${bh}" dur=".8s" begin="${(i * 0.08).toFixed(2)}s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" values="0;${bh}"/>
          <animate attributeName="y" from="${h - 28}" to="${y}" dur=".8s" begin="${(i * 0.08).toFixed(2)}s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" values="${h - 28};${y}"/>
        </rect>
        <text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${TXT}" font-family="${NUM}">${r[key]}${unit}</text>
        <text x="${x + bw / 2}" y="${h - 10}" text-anchor="middle" font-size="9" fill="${MUT}" font-family="${MONO}">${r[labelKey]}</text>`;
    }).join('')}</svg>`;
  }

  /* — Удачи vs ошибки (парные столбцы) ------------------------------------- */
  function winsErrors(rows) {
    const w = 460, h = 168, pad = 26, bw = 11, gap = 3; const max = Math.max(...rows.map(r => r.wins));
    const step = (w - 2 * pad) / rows.length;
    return `<svg class="aif-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Удачи против ошибок">${rows.map((r, i) => {
      const x = pad + i * step + (step - 2 * bw - gap) / 2;
      const wh = (r.wins / max) * (h - 46), eh = (r.errors / max) * (h - 46);
      return `<rect x="${x}" y="${h - 26 - wh}" width="${bw}" height="${wh}" rx="var(--ds-radius-sm)" fill="${C(3)}">
          <animate attributeName="height" from="0" to="${wh}" dur=".7s" begin="${(i * 0.06).toFixed(2)}s" fill="freeze" keySplines="0.22 1 0.36 1" calcMode="spline" keyTimes="0;1" values="0;${wh}"/>
          <animate attributeName="y" from="${h - 26}" to="${h - 26 - wh}" dur=".7s" begin="${(i * 0.06).toFixed(2)}s" fill="freeze" keySplines="0.22 1 0.36 1" calcMode="spline" keyTimes="0;1" values="${h - 26};${h - 26 - wh}"/>
        </rect>
        <rect x="${x + bw + gap}" y="${h - 26 - eh}" width="${bw}" height="${eh}" rx="var(--ds-radius-sm)" fill="${C(5)}"/>
        <text x="${x + bw + gap / 2}" y="${h - 10}" text-anchor="middle" font-size="9" fill="${MUT}" font-family="${MONO}">${r.d}</text>`;
    }).join('')}</svg>`;
  }

  /* — Полу-кольцевой гейдж (токены) ---------------------------------------- */
  function gauge(pct, label, sub) {
    const r = 40, circ = Math.PI * r; const off = circ * (1 - pct / 100);
    const danger = pct >= 80 ? C(4) : pct >= 50 ? C(5) : C(1);
    return `<svg class="aif-chart" viewBox="0 0 110 78" style="width:100%;max-width:130px" role="img" aria-label="${label} ${pct}%">
      <path d="M15,57 A${r},${r} 0 0 1 95,57" fill="none" stroke="${TRACK}" stroke-width="9" stroke-linecap="round"/>
      <path d="M15,57 A${r},${r} 0 0 1 95,57" fill="none" stroke="${danger}" stroke-width="9" stroke-linecap="round"
        stroke-dasharray="${circ}" stroke-dashoffset="${off}">
        <animate attributeName="stroke-dashoffset" from="${circ}" to="${off}" dur="1s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" values="${circ};${off}"/>
      </path>
      <text x="55" y="52" text-anchor="middle" font-size="21" font-weight="700" fill="${TXT}" font-family="${NUM}">${pct}<tspan font-size="11">%</tspan></text>
      <text x="55" y="70" text-anchor="middle" font-size="9" fill="${MUT}" font-family="${MONO}">${label} · ${sub}</text>
    </svg>`;
  }

  /* — Мини-пайплайн этапов (для вкладки «Этапы» / карточки) ---------------- */
  function pipeline(stages) {
    const w = 460, h = 56, n = stages.length, pad = 16;
    const step = (w - 2 * pad) / (n - 1);
    const tone = { done: C(3), running: C(1), queued: TRACK, error: C(4) };
    const dots = stages.map((s, i) => {
      const x = pad + i * step, y = 24, col = tone[s.status] || TRACK;
      const conn = i < n - 1 ? `<line x1="${x}" y1="${y}" x2="${x + step}" y2="${y}" stroke="${stages[i + 1].status === 'queued' ? TRACK : C(3)}" stroke-width="3"/>` : '';
      const pulse = s.status === 'running' ? `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${col}" stroke-width="1.5" opacity=".5"><animate attributeName="r" values="7;14;7" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".5;0;.5" dur="1.8s" repeatCount="indefinite"/></circle>` : '';
      return `${conn}${pulse}<circle cx="${x}" cy="${y}" r="7" fill="${s.status === 'queued' ? 'var(--ds-surface)' : col}" stroke="${col}" stroke-width="2"/>
        <text x="${x}" y="${h - 4}" text-anchor="middle" font-size="8.5" fill="${MUT}" font-family="${MONO}">${i + 1}</text>`;
    }).join('');
    return `<svg class="aif-chart" viewBox="0 0 ${w} ${h}" style="width:100%" role="img" aria-label="Пайплайн этапов">${dots}</svg>`;
  }

  /* — Карта мозга (граф знаний, детерминированная радиальная раскладка) ---- */
  function brainGraph(brain) {
    const w = 520, h = 360, cx = w / 2, cy = h / 2;
    const groupColor = { core: C(1), design: C(2), content: C(3), tech: C(4), project: C(5) };
    const nodes = brain.nodes;
    const root = nodes.find(n => n.group === 'core') || nodes[0];
    const others = nodes.filter(n => n !== root);
    const pos = {};
    pos[root.id] = [cx, cy];
    others.forEach((n, i) => {
      const ang = (i / others.length) * Math.PI * 2 - Math.PI / 2;
      const rad = 132 + (i % 2) * 26;
      pos[n.id] = [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad];
    });
    const links = brain.links.map(([a, b]) => {
      const pa = pos[a], pb = pos[b]; if (!pa || !pb) return '';
      return `<line x1="${pa[0].toFixed(1)}" y1="${pa[1].toFixed(1)}" x2="${pb[0].toFixed(1)}" y2="${pb[1].toFixed(1)}" stroke="${GRID}" stroke-width="1.4"/>`;
    }).join('');
    const dots = nodes.map((n, i) => {
      const [x, y] = pos[n.id]; const r = 8 + n.size * 5; const col = groupColor[n.group] || C(2);
      return `<g class="aif-node" style="--d:${(i * 0.06).toFixed(2)}s">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="var(--ds-surface)" stroke="${col}" stroke-width="2"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r * 0.45}" fill="${col}"/>
        <text x="${x.toFixed(1)}" y="${(y + r + 13).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="${TXT}" font-family="var(--ds-font-body)" font-weight="600">${n.label}</text>
      </g>`;
    }).join('');
    return `<svg class="aif-chart aif-brain" viewBox="0 0 ${w} ${h}" style="width:100%" role="img" aria-label="Карта мозга — граф знаний">${links}${dots}</svg>`;
  }

  /* — Горизонтальный стек-бар (распределение, напр. удачи/ошибки в карточке) */
  function stackBar(parts) {
    const total = parts.reduce((a, p) => a + p.value, 0) || 1;
    let acc = 0;
    const segs = parts.map(p => {
      const x = (acc / total) * 100; const wd = (p.value / total) * 100; acc += p.value;
      return `<rect x="${x}%" y="0" width="${wd}%" height="100%" fill="${p.color}"/>`;
    }).join('');
    return `<svg class="aif-chart" viewBox="0 0 100 6" preserveAspectRatio="none" style="width:100%;height:6px;border-radius:var(--ds-radius-pill);overflow:hidden">${segs}</svg>`;
  }

  root.AIFCharts = { ring, donut, spark, throughput, funnel, bars, winsErrors, gauge, pipeline, brainGraph, stackBar };
})(typeof window !== 'undefined' ? window : globalThis);
