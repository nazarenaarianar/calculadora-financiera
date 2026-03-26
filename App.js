let chart, mode = 'simple', unidad = 'anios', isDark = false;

function toggleTheme() {
  isDark = !isDark;
  document.getElementById('root').classList.toggle('dark-mode', isDark);
  const icon = document.getElementById('themeIcon');
  const label = document.getElementById('themeLabel');
  if (isDark) {
    icon.innerHTML = '<path d="M15 12.5A6 6 0 0 1 7.5 3a7 7 0 1 0 7.5 9.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>';
    icon.style.color = '#a78bfa';
    label.textContent = 'Modo claro';
  } else {
    icon.innerHTML = '<path d="M9 3V1M9 17v-2M3 9H1M17 9h-2M4.22 4.22L2.81 2.81M15.19 15.19l-1.41-1.41M4.22 13.78l-1.41 1.41M15.19 2.81l-1.41 1.41M12 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>';
    icon.style.color = '';
    label.textContent = 'Modo oscuro';
  }
  recalc();
}

function setMode(m, el) {
  mode = m;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  recalc();
}

function setUnidad(u) {
  unidad = u;
  ['dias', 'meses', 'anios'].forEach(k => document.getElementById('btn-' + k).classList.remove('active'));
  document.getElementById('btn-' + u).classList.add('active');
  recalc();
}

function fmt(n) {
  return '$' + Math.round(n).toLocaleString('es-AR');
}

function fmtPct(n, c) {
  return '+' + ((n / c) * 100).toFixed(1) + '%';
}

function recalc() {
  const C = parseFloat(document.getElementById('capital').value) || 0;
  const iAnual = parseFloat(document.getElementById('tasa').value) / 100;
  const t = parseInt(document.getElementById('tiempo').value) || 0;
  const iPeriodo = unidad === 'dias' ? iAnual / 365 : unidad === 'meses' ? iAnual / 12 : iAnual;

  const step = t <= 80 ? 1 : Math.ceil(t / 80);
  const puntos = [];
  for (let x = 0; x <= t; x += step) puntos.push(x);
  if (puntos[puntos.length - 1] !== t) puntos.push(t);

  //FORMULAS
  const simple    = puntos.map(x => C + C * iPeriodo * x);
  const compuesto = puntos.map(x => C * Math.pow(1 + iPeriodo, x));
  const labels    = puntos.map(x => unidad === 'dias' ? x + 'd' : unidad === 'meses' ? x + 'm' : 'A' + x);

  document.getElementById('mCapital').textContent = fmt(C);

  const pill = document.getElementById('infoPill');
  if (unidad !== 'anios') {
    const eq = (unidad === 'dias' ? t / 365 : t / 12).toFixed(2);
    pill.textContent = t + ' ' + (unidad === 'dias' ? 'días' : 'meses') + ' = ' + eq + ' años · tasa equivalente aplicada';
    pill.style.display = 'inline-block';
  } else {
    pill.style.display = 'none';
  }

  const simpleC    = isDark ? '#a78bfa' : '#7C3AED';
  const simpleFill = isDark ? 'rgba(167,139,250,0.10)' : 'rgba(124,58,237,0.08)';
  const compC      = isDark ? '#22d3ee' : '#06B6D4';
  const compFill   = isDark ? 'rgba(34,211,238,0.10)' : 'rgba(6,182,212,0.08)';
  const gridC      = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
  const tickC      = isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.38)';
  const tooltipBg   = isDark ? '#1a1826' : '#ffffff';
  const tooltipText = isDark ? '#f0eeff' : '#1a1917';

  let datasets = [];

  if (mode === 'simple') {
    const fin = simple[simple.length - 1];
    document.getElementById('mLabel1').textContent = 'Monto final';
    document.getElementById('mLabel2').textContent = 'Ganancia total';
    document.getElementById('mFinal').textContent = fmt(fin);
    document.getElementById('mGanancia').textContent = fmt(fin - C);
    document.getElementById('mPct').textContent = fmtPct(fin - C, C);
    datasets = [{ label: 'Interés simple', data: simple, borderColor: simpleC, backgroundColor: simpleFill, fill: true, tension: 0.3, pointRadius: 0, borderWidth: 2 }];
    setLegend([{ color: simpleC, label: 'Interés simple', val: fmt(fin) }]);

  } else if (mode === 'compuesto') {
    const fin = compuesto[compuesto.length - 1];
    document.getElementById('mLabel1').textContent = 'Monto final';
    document.getElementById('mLabel2').textContent = 'Ganancia total';
    document.getElementById('mFinal').textContent = fmt(fin);
    document.getElementById('mGanancia').textContent = fmt(fin - C);
    document.getElementById('mPct').textContent = fmtPct(fin - C, C);
    datasets = [{ label: 'Interés compuesto', data: compuesto, borderColor: compC, backgroundColor: compFill, fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2 }];
    setLegend([{ color: compC, label: 'Interés compuesto', val: fmt(fin) }]);

  } else {
    const fs = simple[simple.length - 1];
    const fc = compuesto[compuesto.length - 1];
    document.getElementById('mLabel1').textContent = 'Simple final';
    document.getElementById('mLabel2').textContent = 'Compuesto final';
    document.getElementById('mFinal').textContent = fmt(fs);
    document.getElementById('mGanancia').textContent = fmt(fc);
    document.getElementById('mPct').textContent = '+' + (((fc - fs) / fs) * 100).toFixed(1) + '% más';
    datasets = [
      { label: 'Simple',    data: simple,    borderColor: simpleC, backgroundColor: simpleFill, fill: true, tension: 0.3, pointRadius: 0, borderWidth: 2 },
      { label: 'Compuesto', data: compuesto, borderColor: compC,   backgroundColor: compFill,   fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2 }
    ];
    setLegend([
      { color: simpleC, label: 'Simple',    val: fmt(fs) },
      { color: compC,   label: 'Compuesto', val: fmt(fc) }
    ]);
  }

  if (chart) chart.destroy();
  chart = new Chart(document.getElementById('grafico'), {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: tooltipBg,
          titleColor: tooltipText,
          bodyColor: tooltipText,
          borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)',
          borderWidth: 0.5,
          padding: 10,
          callbacks: {
            label: ctx => '  ' + ctx.dataset.label + ': ' + fmt(ctx.parsed.y),
            title: arr => arr[0].label
          },
          bodyFont: { family: 'DM Mono', size: 13 },
          titleFont: { family: 'Outfit', size: 12, weight: '500' }
        }
      },
      scales: {
        x: {
          grid: { color: gridC },
          ticks: { color: tickC, font: { family: 'DM Mono', size: 11 }, maxTicksLimit: 10, autoSkip: true }
        },
        y: {
          grid: { color: gridC },
          ticks: {
            color: tickC,
            font: { family: 'DM Mono', size: 11 },
            callback: v => v >= 1000000 ? '$' + (v / 1000000).toFixed(1) + 'M' : v >= 1000 ? '$' + (v / 1000).toFixed(0) + 'k' : '$' + v
          }
        }
      }
    }
  });
}

function setLegend(items) {
  document.getElementById('legend').innerHTML = items.map(it =>
    `<div class="legend-item"><div class="legend-dot" style="background:${it.color}"></div><span>${it.label} — ${it.val}</span></div>`
  ).join('');
}

recalc();