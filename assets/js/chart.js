// ```chart 코드 블록을 그래프로 바꿈
// 사용법: /.example.chart.md, 스타일: _sass/bluenlive/_chart.scss
(function () {
  'use strict';

  if (!window.echarts) return; // ECharts를 불러오지 못하면 적어 둔 표를 그대로 보여줌

  const COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
  const LINE_COLORS = { 회색: '#7b838c', 빨강: '#d92d20', 파랑: '#2563eb', 초록: '#15803d', 주황: '#ea7317' };
  const SYMBOLS = ['circle', 'rect', 'triangle', 'diamond'];
  const INK = '#222', SUB = '#666', GRID = '#e9ecef', AXIS = '#adb5bd';
  const FONT = getComputedStyle(document.body).fontFamily;
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const BARS = ['막대', '세로막대'];
  const PIES = ['파이', '도넛'];
  const KINDS = [...BARS, '꺾은선', ...PIES];

  // 설정별로 쓸 수 있는 그래프
  const SETTINGS = {
    설명: KINDS,
    단위: KINDS,
    정렬: [...BARS, ...PIES],
    기준: BARS,
    강조: BARS,
    숨김: [...BARS, '꺾은선'],
    가로: [...BARS, '꺾은선'],
    세로: [...BARS, '꺾은선'],
    가로범위: ['꺾은선'],
    세로범위: ['꺾은선'],
    가로선: ['세로막대', '꺾은선'],
    세로선: ['막대', '꺾은선']
  };
  const REPEATABLE = ['강조', '숨김', '가로선', '세로선'];

  const esc = (s) => echarts.format.encodeHTML(String(s));
  // 이름 안의 <br>은 줄바꿈. 풍선말이나 설정에서 비교할 때는 공백으로 봄
  const BR = /\s*<br\s*\/?>\s*/gi;
  const breakLines = (s) => s.replace(BR, '\n').trim();
  const oneLine = (s) => s.replace(BR, ' ').replace(/\n/g, ' ').trim();
  const fail = (message) => { throw new Error(message); };

  // ======================= 입력 해석 =======================

  // |로 칸을 나눔 (\|는 글자로 처리)
  function splitPipe(text) {
    return text.replace(/\\\|/g, '\0').split('|').map((s) => s.replace(/\0/g, '|').trim());
  }

  const hasPipe = (text) => /\|/.test(text.replace(/\\\|/g, ''));

  function splitRow(text, pipe) {
    if (!pipe) return text.split('\t').map((s) => s.trim());

    let row = text.trim();
    if (row.startsWith('|')) row = row.slice(1).replace(/(^|[^\\])\|$/, '$1'); // 마크다운 표의 바깥쪽 |
    return splitPipe(row);
  }

  const isNumber = (s) => /^[-+]?(\d{1,3}(,\d{3})+(\.\d+)?|\d+(\.\d*)?|\.\d+)(e[-+]?\d+)?$/i.test(s);
  const toNumber = (s) => parseFloat(s.replace(/,/g, ''));
  const decimals = (s) => (s.match(/\.(\d+)/) || ['', ''])[1].length;

  function parse(text) {
    const lines = text.split(/\r?\n/).map((s, i) => ({ text: s, no: i + 1 }));
    while (lines.length && !lines[0].text.trim()) lines.shift();

    // 첫 줄: 그래프 종류와 제목
    const head = lines.length && lines.shift().text.match(/^\s*([^\s:]+)\s*:\s*(.*)$/);
    if (!head || !KINDS.includes(head[1])) fail('그래프 종류를 알 수 없습니다.');

    const chart = { kind: head[1], title: head[2].trim(), set: {}, hidden: [], marks: [], lines: [] };
    const isLine = chart.kind === '꺾은선';

    // 빈 줄까지: 설정
    while (lines.length && lines[0].text.trim()) readSetting(chart, lines.shift());

    // 나머지: 표
    const raw = lines.filter((l) => l.text.trim());
    if (!raw.length) fail('표가 없습니다. 설정과 표 사이에 빈 줄이 있어야 합니다.');
    if (GROUP.test(raw[0].text)) {
      readGroups(chart, raw);
      check(chart);
      return chart;
    }

    const pipe = raw.some((l) => hasPipe(l.text));
    if (!pipe && !raw.some((l) => l.text.includes('\t'))) fail('표의 칸을 |로 나누어야 합니다.');

    const rows = raw.map((l) => ({ no: l.no, cells: splitRow(l.text, pipe) }));

    // 제목 줄. 마크다운 표의 구분선(---)이 있으면 그 윗줄은 항상 제목 줄
    const marked = rows.length > 1 && rows[1].cells.every((c) => /^:?-{2,}:?$/.test(c));
    if (marked) rows.splice(1, 1);

    const isHeader = marked || !rows[0].cells.slice(1).some(isNumber);
    if (!isHeader && (isLine || rows[0].cells.length > 2)) fail('제목 줄이 없습니다.');

    let names = [chart.title];
    if (isHeader) {
      const header = rows.shift().cells;
      chart.firstName = oneLine(header[0]);
      names = header.slice(1).map(oneLine);
      if (!names.length || names.includes('')) fail('제목 줄에 빈 이름이 있습니다.');
      if (new Set(names).size < names.length) fail('제목 줄에 같은 이름이 있습니다.');
    }
    if (!rows.length) fail('표에 값이 없습니다.');
    if (PIES.includes(chart.kind) && names.length > 1) fail('파이와 도넛에는 값을 한 열만 쓸 수 있습니다.');

    chart.series = names.map((name) => ({ name, digits: 0 }));
    chart.rows = rows.map(({ no, cells }) => {
      if (!cells[0]) fail(`${no}번째 줄에 이름이 없습니다.`);
      if (cells.length > names.length + 1) fail(`${no}번째 줄의 칸이 너무 많습니다.`);

      const values = names.map((_, i) => {
        const cell = cells[i + 1] || '';
        if (!cell) return null;
        if (!isNumber(cell)) fail(`${no}번째 줄의 값이 숫자가 아닙니다: ${cell}`);

        const value = toNumber(cell);
        if (value < 0 && PIES.includes(chart.kind)) fail('파이와 도넛에는 음수를 쓸 수 없습니다.');
        chart.series[i].digits = Math.max(chart.series[i].digits, decimals(cell));
        return value;
      });
      return { name: breakLines(cells[0]), values };
    });

    check(chart);
    return chart;
  }

  // 꺾은선을 선마다 따로 적은 표. [선 이름] 줄 아래에 '가로값 | 세로값'을 적음
  const GROUP = /^\s*\[(.*)\]\s*$/;

  function readGroups(chart, raw) {
    if (chart.kind !== '꺾은선') fail('선마다 따로 적는 표는 꺾은선에만 쓸 수 있습니다.');

    const pipe = raw.some((l) => hasPipe(l.text));
    if (!pipe && !raw.some((l) => l.text.includes('\t'))) fail('표의 칸을 |로 나누어야 합니다.');

    const groups = [];
    raw.forEach(({ text, no }) => {
      const m = text.match(GROUP);
      if (m) {
        const name = oneLine(m[1]);
        if (!name) fail(`${no}번째 줄에 선 이름이 없습니다.`);
        if (groups.some((g) => g.name === name)) fail(`같은 선 이름이 두 번 있습니다: ${name}`);
        groups.push({ name, points: [] });
        return;
      }

      const group = groups[groups.length - 1];
      const cells = splitRow(text, pipe);
      while (cells.length > 2 && !cells[cells.length - 1]) cells.pop();
      if (cells.length !== 2) fail(`${no}번째 줄에는 가로값과 세로값 두 칸만 적어야 합니다.`);

      // 엑셀에서 함께 복사한 제목 줄 (예: kbps | VMAF)
      if (!group.points.length && !group.header && !cells.some(isNumber)) {
        group.header = cells;
        chart.firstName = chart.firstName || oneLine(cells[0]);
        return;
      }
      cells.forEach((c) => isNumber(c) || fail(`${no}번째 줄의 값이 숫자가 아닙니다: ${c || '(빈 칸)'}`));
      group.points.push({ no, x: cells[0], y: cells[1] });
    });

    groups.forEach((g) => g.points.length || fail(`'${g.name}' 선에 값이 없습니다.`));
    chart.firstName = chart.firstName || '';
    chart.series = groups.map((g) => ({ name: g.name, digits: Math.max(...g.points.map((p) => decimals(p.y))) }));

    // 가로값이 같은 점끼리 한 줄로 모아 여러 열로 적은 표와 같은 모양으로 만듦
    const rows = new Map();
    groups.forEach((g, i) => g.points.forEach((p) => {
      const x = toNumber(p.x);
      if (!rows.has(x)) rows.set(x, { name: p.x, values: groups.map(() => null) });
      const row = rows.get(x);
      if (row.values[i] !== null) fail(`${p.no}번째 줄의 가로값이 '${g.name}' 선에 두 번 있습니다: ${p.x}`);
      row.values[i] = toNumber(p.y);
    }));
    chart.rows = [...rows.values()];
  }

  function readSetting(chart, { text, no }) {
    const m = text.match(/^\s*([^\s:|]+)\s*:\s*(.*?)\s*$/);
    const key = m && m[1];

    if (!key || !Object.hasOwn(SETTINGS, key)) {
      if (hasPipe(text) || text.includes('\t')) fail('설정과 표 사이에 빈 줄이 있어야 합니다.');
      fail(`${no}번째 줄은 알 수 없는 설정입니다: ${text.trim()}`);
    }
    if (!SETTINGS[key].includes(chart.kind)) fail(`이 그래프에는 쓸 수 없는 설정입니다: ${key}`);
    if (!REPEATABLE.includes(key) && key in chart.set) fail(`같은 설정이 두 번 있습니다: ${key}`);

    const value = m[2];
    if (key === '숨김') {
      chart.hidden.push(oneLine(value));
    } else if (key === '강조') {
      const [name, color = '빨강'] = splitPipe(value);
      if (!Object.hasOwn(LINE_COLORS, color || '빨강')) fail(`${no}번째 줄의 색을 알 수 없습니다: ${color}`);
      chart.marks.push({ name: oneLine(name), color: LINE_COLORS[color || '빨강'] });
    } else if (key === '가로선' || key === '세로선') {
      const [at, label = '', color = '회색'] = splitPipe(value);
      if (!Object.hasOwn(LINE_COLORS, color || '회색')) fail(`${no}번째 줄의 색을 알 수 없습니다: ${color}`);
      chart.lines.push({ key, no, at, label, color: LINE_COLORS[color || '회색'] });
    } else {
      chart.set[key] = value;
    }
    if (key === '가로범위' || key === '세로범위') {
      const ends = splitPipe(value);
      if (ends.length !== 2 || ends.some((s) => s && !isNumber(s))) fail(`${no}번째 줄의 범위를 '시작 | 끝'으로 적어야 합니다.`);
      chart.set[key] = ends.map((s) => (s ? toNumber(s) : null));
    }
  }

  // 표까지 읽은 뒤에 알 수 있는 것들을 확인
  function check(chart) {
    const { kind, set, rows, series } = chart;

    chart.numericX = kind === '꺾은선' && rows.every((r) => isNumber(r.name));

    if (set.정렬 && !['큰값', '작은값', '없음'].includes(set.정렬)) fail("정렬은 '큰값', '작은값', '없음' 중 하나여야 합니다.");
    if (set.정렬 === '큰값' || set.정렬 === '작은값') {
      const sign = set.정렬 === '큰값' ? -1 : 1;
      // 빈 칸은 항상 마지막
      rows.sort((a, b) => (a.values[0] === null) - (b.values[0] === null) || sign * (a.values[0] - b.values[0]));
    }

    if (set.기준 && !rows.some((r) => oneLine(r.name) === oneLine(set.기준))) fail(`'기준'에 적은 이름이 표에 없습니다: ${set.기준}`);
    chart.marks.forEach(({ name, color }) => {
      if (series.length > 1) fail("'강조'는 값이 한 열일 때만 쓸 수 있습니다.");
      const found = rows.filter((r) => oneLine(r.name) === name);
      if (!found.length) fail(`'강조'에 적은 이름이 표에 없습니다: ${name}`);
      found.forEach((r) => { r.color = color; });
    });
    chart.hidden.forEach((name) => {
      if (series.length < 2) fail("'숨김'은 값이 여러 열일 때만 쓸 수 있습니다.");
      if (!series.some((s) => s.name === name)) fail(`'숨김'에 적은 이름이 표에 없습니다: ${name}`);
    });
    if (set.가로범위 && !chart.numericX) fail("'가로범위'는 가로축이 숫자일 때만 쓸 수 있습니다.");

    chart.lines.forEach((line) => {
      if (kind === '꺾은선' && line.key === '세로선' && !chart.numericX) {
        const row = rows.find((r) => oneLine(r.name) === oneLine(line.at));
        if (!row) fail(`${line.no}번째 줄의 값이 가로축에 없습니다: ${line.at}`);
        line.value = row.name;
      } else {
        if (!isNumber(line.at)) fail(`${line.no}번째 줄의 값이 숫자가 아닙니다: ${line.at}`);
        line.value = toNumber(line.at);
      }
    });

    if (PIES.includes(kind) && !rows.some((r) => r.values[0] > 0)) fail('표에 0보다 큰 값이 있어야 합니다.');
  }

  // ======================= 그래프 설정 =======================

  const format = (v, digits) => v.toLocaleString('en', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  // 축의 숫자. 연도에 쉼표가 붙지 않도록 다섯 자리부터 쉼표를 넣음
  const axisNumber = (v) => (Math.abs(v) < 10000 ? String(+v.toFixed(10)) : v.toLocaleString('en'));

  // 글자가 차지할 대략의 폭
  const textWidth = (s, size) => [...s].reduce((w, c) => w + (c.charCodeAt(0) > 255 ? 1 : 0.6), 0) * size;

  function base(chart, animate) {
    const unit = chart.set.단위 ? ' ' + chart.set.단위 : '';
    chart.show = (v, i) => esc(format(v, chart.series[i].digits) + unit);
    return {
      color: COLORS,
      textStyle: { fontFamily: FONT },
      animation: animate && !STILL,
      animationDuration: 1300,
      animationEasing: 'cubicOut',
      tooltip: { confine: true, backgroundColor: '#fff', borderColor: '#d5dae0', textStyle: { color: INK, fontSize: 14 } },
      graphic: { type: 'text', right: 4, bottom: 2, silent: true, style: { text: 'TEUS.me', fill: '#b4bac1', font: '600 12px ' + FONT } }
    };
  }

  function legend(chart, narrow) {
    return {
      show: chart.series.length > 1,
      type: 'scroll',
      top: 0,
      left: 0,
      right: !narrow && chart.kind === '꺾은선' ? 130 : 0,
      data: chart.series.map((s) => s.name),
      selected: Object.fromEntries(chart.hidden.map((name) => [name, false])),
      textStyle: { color: INK, fontSize: narrow ? 12 : 14 }
    };
  }

  // 의미를 부여하는 선. 값이 자료의 범위를 벗어나도 보이도록 투명한 점을 함께 둠
  function guideLines(chart, point) {
    if (!chart.lines.length) return [];
    let count = 0;
    return [{
      type: 'scatter',
      silent: true,
      symbolSize: 0,
      tooltip: { show: false },
      data: chart.lines.map((l) => point(l)),
      markLine: {
        silent: true,
        symbol: 'none',
        animation: false,
        data: chart.lines.map((l) => ({
          [l.key === '가로선' ? 'yAxis' : 'xAxis']: l.value,
          lineStyle: { color: l.color, type: 'dashed', width: 1.4 },
          label: {
            formatter: () => breakLines(l.label || l.at),
            color: l.color === LINE_COLORS.회색 ? SUB : l.color,
            fontSize: 12,
            position: l.key === '가로선' ? 'insideEndTop' : chart.kind === '막대' ? 'start' : 'end', // 막대는 세로축이 뒤집혀 있음
            distance: l.key === '가로선' ? 3 : 4 + (count++ % 2) * 16 // 이웃한 설명이 겹치지 않게 번갈아 올림
          }
        }))
      }
    }];
  }

  // 세로선의 설명이 들어갈 높이
  const uprightSpace = (chart) => Math.min(chart.lines.filter((l) => l.key === '세로선').length, 2) * 16;

  function topMargin(chart, hasName) {
    return 12 + (chart.series.length > 1 || chart.kind === '꺾은선' ? 30 : 0) + (hasName ? 22 : 0) + uprightSpace(chart);
  }

  const bottomName = (name) => (name ? { name, nameLocation: 'middle', nameGap: 30, nameTextStyle: { color: SUB, fontSize: 13 } } : {});
  const leftName = (name, chart) => (name ? { name, nameLocation: 'end', nameGap: 10 + uprightSpace(chart), nameTextStyle: { color: SUB, fontSize: 13, align: 'left' } } : {});

  function barOption(chart, box, animate) {
    const { set, rows, series } = chart;
    const flat = chart.kind === '막대';
    const narrow = box.narrow;
    const size = narrow ? 12 : 14;
    const all = rows.flatMap((r) => r.values).filter((v) => v !== null);
    const negative = all.some((v) => v < 0);
    const labelWidth = Math.max(...rows.flatMap((r) => r.values.map((v, i) => (v === null ? 0 : textWidth(format(v, series[i].digits), size)))));
    const cell = box.width * 0.88 / rows.length; // 세로막대 한 칸의 폭
    const labelled = flat ? series.length <= 3 : rows.length * series.length <= (narrow ? 5 : 12) || (series.length === 1 && labelWidth + 4 <= cell);
    // 세로막대에서 칸에 안 들어가는 영어 단어가 있으면 이름을 기울임
    const slanted = !flat && rows.some((r) => (r.name.match(/[!-~]+/g) || []).some((w) => textWidth(w, size) > Math.max(24, cell - 6)));
    const option = base(chart, animate);
    const gradient = (from, to) => new echarts.graphic.LinearGradient(0, flat ? 0 : 1, flat ? 1 : 0, 0, [{ offset: 0, color: from }, { offset: 1, color: to }]);

    const category = {
      type: 'category',
      data: rows.map((r) => r.name),
      inverse: flat,
      axisTick: { show: false },
      axisLine: { onZero: !negative, lineStyle: { color: AXIS } },
      axisLabel: Object.assign(
        { color: (_, i) => rows[i].color || INK, fontSize: size, interval: 0 },
        slanted ? { rotate: 45, formatter: oneLine } : { overflow: 'break', width: flat ? (narrow ? 100 : 200) : Math.max(24, cell - 6) }
      )
    };
    const value = {
      type: 'value',
      axisLabel: { color: SUB, formatter: axisNumber, hideOverlap: true },
      splitNumber: flat && narrow ? 3 : 5,
      splitLine: { lineStyle: { color: GRID } }
    };
    const xName = bottomName(set.가로), yName = leftName(set.세로, chart);
    const base0 = set.기준 && rows.find((r) => oneLine(r.name) === oneLine(set.기준));

    return Object.assign(option, {
      legend: legend(chart, narrow),
      grid: { left: flat && negative && labelled ? labelWidth : 4, right: flat && labelled ? labelWidth + 12 : 8, top: topMargin(chart, set.세로) + (flat ? 0 : 16), bottom: set.가로 ? 48 : 26, containLabel: true },
      tooltip: Object.assign(option.tooltip, {
        trigger: 'item',
        formatter: (p) => {
          if (p.seriesType !== 'bar') return '';
          const i = p.seriesIndex, b = base0 && base0.values[i];
          let html = `<b>${esc(oneLine(p.name))}</b><br>` + (series.length > 1 ? `${p.marker}${esc(p.seriesName)} ` : '') + `<b>${chart.show(p.data.value, i)}</b>`;
          if (b && p.name !== base0.name) html += `<br>${esc(oneLine(set.기준))}의 <b>${(p.data.value / b).toFixed(2)}배</b>`;
          return html;
        }
      }),
      xAxis: Object.assign(flat ? value : category, xName),
      yAxis: Object.assign(flat ? category : value, yName, flat && set.세로 ? { nameLocation: 'start' } : {}),
      series: series.map((s, i) => ({
        type: 'bar',
        name: s.name,
        barMaxWidth: series.length > 1 ? 26 : flat ? 24 : 52,
        barCategoryGap: '35%',
        barGap: '8%',
        animationDelay: (n) => n * 110,
        itemStyle: {
          color: series.length > 1 ? COLORS[i % COLORS.length]
            : gradient('#5aa2ee', '#257de0')
        },
        data: rows.map((r) => {
          const v = r.values[i];
          if (v === null) return { value: null };
          const up = v >= 0;
          return {
            value: v,
            itemStyle: Object.assign(
              { borderRadius: flat ? (up ? [0, 4, 4, 0] : [4, 0, 0, 4]) : (up ? [4, 4, 0, 0] : [0, 0, 4, 4]) },
              r.color && { color: gradient(echarts.color.lift(r.color, 0.3), r.color) }
            ),
            // 강조한 막대에는 항상 값을 표시
            label: Object.assign({ position: flat ? (up ? 'right' : 'left') : (up ? 'top' : 'bottom') }, r.color && { show: true, color: r.color })
          };
        }),
        label: { show: labelled, color: INK, fontWeight: 600, fontSize: size, valueAnimation: true, formatter: (p) => (typeof p.value === 'number' ? format(p.value, s.digits) : '') }
      })).concat(guideLines(chart, (l) => (flat ? [l.value, rows[0].name] : [rows[0].name, l.value])))
    });
  }

  function lineOption(chart, box, animate) {
    const { set, rows, series, numericX } = chart;
    const narrow = box.narrow;
    const option = base(chart, animate);
    const points = numericX ? rows.map((r) => ({ x: toNumber(r.name), values: r.values })).sort((a, b) => a.x - b.x) : null;
    const name0 = numericX ? points[0].x : rows[0].name;
    const y0 = rows.flatMap((r) => r.values).find((v) => v !== null);
    const named = series.length > 1 && series.length <= 4 && !narrow;
    const xRange = set.가로범위 || [], yRange = set.세로범위 || [];
    const gap = named ? 16 + Math.max(...series.map((s) => textWidth(s.name, 12))) : 24;

    return Object.assign(option, {
      legend: legend(chart, narrow),
      // 구간 확대: 아래의 막대를 끌어 구간을 고름. PC에서는 휠로 확대하고 끌어서 옮길 수도 있음
      dataZoom: box.zoom ? [
        { type: 'slider', filterMode: 'none', left: 48, right: 72, bottom: 8, height: 24, showDetail: false, brushSelect: false },
        { type: 'inside', filterMode: 'none', disabled: narrow }
      ] : [],
      grid: { left: 4, right: gap, top: topMargin(chart, set.세로), bottom: (set.가로 ? 48 : 26) + (box.zoom ? 44 : 0), containLabel: true },
      tooltip: Object.assign(option.tooltip, numericX ? {
        trigger: 'item',
        formatter: (p) => (p.seriesType === 'line'
          ? `${p.marker}<b>${esc(p.seriesName)}</b><br>${esc(set.가로 || chart.firstName)} ${axisNumber(p.value[0])}<br>${esc(set.세로 || '')} <b>${chart.show(p.value[1], p.seriesIndex)}</b>` : '')
      } : {
        trigger: 'axis',
        formatter: (list) => {
          const items = list.filter((p) => p.seriesType === 'line' && typeof p.value === 'number');
          return items.length ? `<b>${esc(oneLine(items[0].name))}</b>` + items.map((p) => `<br>${p.marker}${esc(p.seriesName)} <b>${chart.show(p.value, p.seriesIndex)}</b>`).join('') : '';
        }
      }),
      xAxis: Object.assign({
        axisLine: { onZero: false, lineStyle: { color: AXIS } },
        splitLine: { show: false }
      }, numericX ? {
        type: 'value',
        scale: true,
        min: xRange[0] ?? undefined,
        max: xRange[1] ?? undefined,
        minInterval: points.every((p) => Number.isInteger(p.x)) ? 1 : 0,
        splitNumber: narrow ? 4 : 6,
        // 확대하면 구간의 양 끝이 어중간한 값이 되므로 끝의 눈금은 숨김
        axisLabel: { color: SUB, formatter: axisNumber, hideOverlap: true, showMinLabel: !box.zoom, showMaxLabel: !box.zoom }
      } : {
        type: 'category',
        boundaryGap: false,
        data: rows.map((r) => r.name),
        axisLabel: { color: SUB, hideOverlap: true }
      }, bottomName(set.가로)),
      yAxis: Object.assign({
        type: 'value',
        scale: true,
        min: yRange[0] ?? undefined,
        max: yRange[1] ?? undefined,
        axisLabel: { color: SUB, formatter: axisNumber, showMinLabel: !box.zoom, showMaxLabel: !box.zoom },
        splitLine: { lineStyle: { color: GRID } }
      }, leftName(set.세로, chart)),
      series: series.map((s, i) => ({
        type: 'line',
        name: s.name,
        data: numericX ? points.filter((p) => p.values[i] !== null).map((p) => [p.x, p.values[i]]) : rows.map((r) => r.values[i]),
        connectNulls: true,
        showAllSymbol: true,
        symbol: SYMBOLS[i % SYMBOLS.length],
        symbolSize: rows.length > 40 ? 5 : 9,
        color: COLORS[i % COLORS.length],
        lineStyle: { width: 2.5 },
        itemStyle: { borderColor: '#fff', borderWidth: rows.length > 40 ? 0 : 1.5 },
        emphasis: { focus: 'series', scale: 1.7 },
        endLabel: { show: named && !box.zoom, formatter: () => s.name, color: INK, fontWeight: 600, fontSize: 12 },
        labelLayout: { moveOverlap: 'shiftY' }
      })).concat(guideLines(chart, (l) => (l.key === '가로선' ? [name0, l.value] : [l.value, y0])))
    });
  }

  function pieOption(chart, box, animate) {
    const option = base(chart, animate);
    const ring = chart.kind === '도넛';
    const outer = box.narrow ? 64 : 74;
    const rows = chart.rows.filter((r) => r.values[0] !== null);
    const total = rows.reduce((sum, r) => sum + r.values[0], 0);

    if (ring) {
      option.title = {
        text: chart.show(total, 0),
        subtext: '합계',
        left: 'center',
        top: 'middle',
        itemGap: 2,
        textStyle: { color: INK, fontSize: box.narrow ? 15 : 20 },
        subtextStyle: { color: SUB, fontSize: 13 }
      };
    }
    return Object.assign(option, {
      tooltip: Object.assign(option.tooltip, {
        trigger: 'item',
        formatter: (p) => `${p.marker}<b>${esc(oneLine(p.name))}</b><br>${chart.show(p.value, 0)} (<b>${p.percent}%</b>)`
      }),
      series: [{
        type: 'pie',
        radius: [ring ? outer * 0.6 + '%' : 0, outer + '%'],
        center: ['50%', '50%'],
        itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 4 },
        emphasis: { scaleSize: 6 },
        label: { color: INK, fontSize: box.narrow ? 12 : 14, lineHeight: box.narrow ? 16 : 19, formatter: (p) => `${p.name}\n${p.percent}%` },
        labelLine: { length: box.narrow ? 6 : 14, length2: box.narrow ? 6 : 12 },
        data: rows.map((r) => ({ name: r.name, value: r.values[0] }))
      }]
    });
  }

  function height(chart, narrow, zoom) {
    const rows = chart.rows.length, cols = chart.series.length;
    if (chart.kind === '막대') {
      const nameLines = Math.max(...chart.rows.map((r) => r.name.split('\n').length));
      const row = Math.max(cols > 1 ? cols * 24 + 18 : 44, nameLines * 18 + 14);
      return rows * row + topMargin(chart, chart.set.세로) + (chart.set.가로 ? 72 : 50);
    }
    if (PIES.includes(chart.kind)) return narrow ? 280 : 360;
    return (narrow ? 330 : 380) + (chart.set.가로 ? 20 : 0) + (zoom ? 44 : 0);
  }

  // ======================= 화면에 표시 =======================

  function element(className, text) {
    const e = document.createElement('div');
    e.className = className;
    if (text) e.textContent = text;
    return e;
  }

  const views = [];

  const observer = new IntersectionObserver((entries) => entries.forEach((e) => {
    const view = views.find((v) => v.area === e.target);
    if (e.isIntersecting && !view.instance) view.draw(true);
  }), { threshold: 0.2 });

  // 구간 확대: 보이는 구간의 값에 맞춰 세로축을 다시 잡음
  function fitY(chart, instance) {
    const now = instance.getOption();
    const zoom = now.dataZoom && now.dataZoom[0];
    if (!zoom) return;

    const range = chart.set.세로범위 || [];
    if (zoom.start <= 0 && zoom.end >= 100) {
      instance.setOption({ yAxis: { min: range[0] ?? null, max: range[1] ?? null } });
      return;
    }

    const shown = (now.legend && now.legend[0].selected) || {};
    const ys = [];
    now.series.forEach((s) => {
      if (s.type !== 'line' || shown[s.name] === false) return;
      s.data.forEach((d, i) => {
        const [x, y] = Array.isArray(d) ? d : [i, d];
        if (y !== null && y !== undefined && x >= zoom.startValue && x <= zoom.endValue) ys.push(y);
      });
    });
    if (!ys.length) return;

    let lo = Math.min(...ys), hi = Math.max(...ys);
    const span = hi - lo || Math.abs(hi) || 1;
    const step = Math.pow(10, Math.floor(Math.log10(span)));
    lo = Math.floor((lo - span * 0.05) / step) * step;
    hi = Math.ceil((hi + span * 0.05) / step) * step;
    instance.setOption({ yAxis: { min: range[0] ?? lo, max: range[1] ?? hi } });
  }

  // 글자 폭에 맞춰 줄을 나눔 (그림 저장의 설명 줄)
  function wrap(ctx, text, width) {
    const lines = [];
    let line = '';
    text.split(' ').forEach((word) => {
      const next = line ? line + ' ' + word : word;
      if (line && ctx.measureText(next).width > width) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    });
    return lines.concat(line ? [line] : []);
  }

  // 지금 보이는 모습 그대로, 제목을 붙여 PNG로 저장
  function savePicture(chart, view, note) {
    const width = view.area.clientWidth, h = height(chart, view.narrow, false);
    const holder = document.createElement('div');
    holder.style.cssText = `position:fixed;left:-99999px;top:0;width:${width}px;height:${h}px`;
    document.body.append(holder);

    const copy = echarts.init(holder, null, { renderer: 'canvas' });
    const now = view.instance.getOption();
    const option = view.build(view.size(), false);
    if (option.legend && now.legend) option.legend.selected = now.legend[0].selected;
    if (view.zoom) {
      // 확대한 구간은 유지하고, 아래의 막대는 빼고 저장
      option.dataZoom = [{ type: 'inside', start: now.dataZoom[0].start, end: now.dataZoom[0].end, filterMode: 'none' }];
      option.grid.bottom -= 44;
      option.yAxis.min = now.yAxis[0].min;
      option.yAxis.max = now.yAxis[0].max;
    }
    copy.setOption(option);

    const scale = 2, pad = 20 * scale;
    const picture = copy.getRenderedCanvas({ pixelRatio: scale, backgroundColor: '#fff' });
    copy.dispose();
    holder.remove();

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const titleFont = `700 ${18 * scale}px ${FONT}`, noteFont = `${13 * scale}px ${FONT}`;
    ctx.font = noteFont;
    const noteLines = note ? wrap(ctx, note, picture.width - pad * 2) : [];
    const top = pad + (chart.title ? 26 * scale : 0) + noteLines.length * 20 * scale + 8 * scale;

    canvas.width = picture.width;
    canvas.height = top + picture.height;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textBaseline = 'top';
    let y = pad;
    if (chart.title) {
      ctx.font = titleFont;
      ctx.fillStyle = INK;
      ctx.fillText(chart.title, pad, y);
      y += 26 * scale;
    }
    ctx.font = noteFont;
    ctx.fillStyle = SUB;
    noteLines.forEach((line) => {
      ctx.fillText(line, pad, y);
      y += 20 * scale;
    });
    ctx.drawImage(picture, 0, top);

    canvas.toBlob((blob) => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = (chart.title || 'chart').replace(/[\\/:*?"<>|]/g, '_') + '.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
  }

  function button(text) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chart-button';
    b.textContent = text;
    return b;
  }

  function show(pre, chart, text) {
    const box = element('chart-box');
    const head = element('chart-head');
    const titles = element('chart-titles');
    const note = [chart.set.설명, chart.set.단위 && '단위: ' + chart.set.단위].filter(Boolean).join(' · ');
    if (chart.title) titles.append(element('chart-title', chart.title));
    if (note) titles.append(element('chart-note', note));

    const buttons = element('chart-buttons');
    const zoom = chart.kind === '꺾은선' ? button('구간 확대') : null;
    const save = button('그림 저장');
    const replay = button('다시 재생');
    if (zoom) buttons.append(zoom);
    buttons.append(save);
    if (!STILL) buttons.append(replay);
    head.append(titles, buttons);

    const area = element('chart-area');
    area.setAttribute('role', 'img');
    area.setAttribute('aria-label', text.trim());
    box.append(head, area);
    pre.replaceWith(box);

    const isNarrow = () => area.clientWidth < 520;
    const build = BARS.includes(chart.kind) ? barOption : chart.kind === '꺾은선' ? lineOption : pieOption;
    const view = {
      area,
      instance: null,
      narrow: isNarrow(),
      zoom: false,
      build: (size, animate) => build(chart, size, animate),
      size: () => ({ narrow: view.narrow, width: area.clientWidth, zoom: view.zoom }),
      draw(animate) {
        if (view.instance) view.instance.dispose();
        view.narrow = isNarrow();
        area.style.height = height(chart, view.narrow, view.zoom) + 'px';
        view.instance = echarts.init(area, null, { renderer: 'svg' });
        view.instance.setOption(view.build(view.size(), animate));
        view.instance.on('datazoom', () => fitY(chart, view.instance));
        view.instance.on('legendselectchanged', () => fitY(chart, view.instance));
      },
      resize() {
        if (!view.instance) area.style.height = height(chart, isNarrow(), view.zoom) + 'px';
        else if (view.narrow !== isNarrow()) view.draw(false);
        else view.instance.resize();
      }
    };

    area.style.height = height(chart, view.narrow, false) + 'px';
    replay.addEventListener('click', () => view.draw(true));
    save.addEventListener('click', () => {
      if (!view.instance) view.draw(false);
      savePicture(chart, view, note);
    });
    if (zoom) {
      zoom.setAttribute('aria-pressed', 'false');
      zoom.addEventListener('click', () => {
        view.zoom = !view.zoom;
        zoom.textContent = view.zoom ? '전체 보기' : '구간 확대';
        zoom.setAttribute('aria-pressed', String(view.zoom));
        view.draw(false);
      });
    }
    views.push(view);
    observer.observe(area);

    let width = area.clientWidth;
    new ResizeObserver(() => {
      if (area.clientWidth === width || !area.clientWidth) return;
      width = area.clientWidth;
      view.resize();
    }).observe(area);
  }

  document.querySelectorAll('pre > code.language-chart').forEach((code) => {
    const pre = code.parentElement;
    let chart;
    try {
      chart = parse(code.textContent);
    } catch (e) {
      pre.before(element('chart-error', '그래프를 그릴 수 없습니다. ' + e.message));
      return;
    }
    show(pre, chart, code.textContent);
  });

  // 인쇄할 때는 아직 화면에 나오지 않은 그래프도 그림
  addEventListener('beforeprint', () => views.forEach((v) => v.instance || v.draw(false)));
})();
