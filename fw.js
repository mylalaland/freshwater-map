/* 한반도 민물 지도 (slowi.com). 자료: site/data (src/build-data.mjs 가 만듦)
 * 페이지에 <div id="fw"></div> 를 두고 maplibre-gl 과 이 파일을 부릅니다. 자료 주소는 window.FW_BASE (없으면 이 파일 옆 data/).
 * 언어는 사이트 설정(window.slwLang 또는 localStorage 'slw-lang')을 따릅니다. 종 이름은 국명과 학명으로 보여 줍니다. */
(function () {
  'use strict';
  var me = document.currentScript && document.currentScript.src;
  var BASE = window.FW_BASE || (me ? me.replace(/[^/]*$/, '') + 'data/' : 'data/');
  if (!/\/$/.test(BASE)) BASE += '/';

  // ---------- 언어 ----------
  var LANG = window.slwLang || '';
  try { LANG = LANG || localStorage.getItem('slw-lang') || ''; } catch (e) { }
  if (!/^(ko|en|ja|zh)$/.test(LANG)) { var m0 = /^(ko|ja|zh)/i.exec((navigator.languages && navigator.languages[0]) || navigator.language || 'ko'); LANG = m0 ? m0[1].toLowerCase() : 'en'; }
  var DICT = {
    '한반도 민물 지도': ['Freshwater Map of Korea', '朝鮮半島 淡水マップ', '朝鲜半岛淡水地图'],
    '어느 하천의 어느 지점에 어떤 민물고기와 수초가 사는지, 조사 보고서·논문·관찰 기록을 모아 지점으로 보여 줍니다.': ['Where each freshwater fish and aquatic plant has been recorded in Korea, point by point, from surveys, papers and observations.', '調査報告・論文・観察記録から、どの川のどの地点にどの淡水魚と水草がいるかを地点で示します。', '汇集调查报告、论文和观察记录，按地点显示各河流中的淡水鱼和水草。'],
    '물고기': ['Fish', '魚', '鱼'], '수초': ['Plants', '水草', '水草'],
    '종 이름이나 하천 이름 (예: 쉬리, 내성천, 함포천)': ['Species or stream name', '種名または川の名前', '物种或河流名称'],
    '고유종': ['Endemic', '固有種', '特有种'], '멸종위기': ['Endangered', '絶滅危惧', '濒危'], '천연기념물': ['Natural monument', '天然記念物', '天然纪念物'],
    '외래·교란': ['Introduced', '外来', '外来'], '회유': ['Migratory', '回遊', '洄游'], '기수역': ['Brackish', '汽水域', '咸淡水'],
    '북한 기록': ['North Korea', '北朝鮮の記録', '朝鲜记录'], '방류 기록': ['Released', '放流記録', '放流记录'],
    '종': ['species', '種', '种'], '기록': ['records', '記録', '记录'], '지점': ['sites', '地点', '地点'], '하천': ['Streams', '河川', '河流'],
    '더 보기': ['More', 'もっと見る', '更多'], '← 목록': ['← List', '← 一覧', '← 列表'],
    '조사': ['Survey', '調査', '调查'], '표본': ['Specimen', '標本', '标本'], '시민 관찰': ['Citizen obs.', '市民観察', '公众观察'], '문헌': ['Literature', '文献', '文献'], '방류': ['Release', '放流', '放流'], '직접 관찰': ['Own obs.', '直接観察', '亲自观察'],
    '전체 연도': ['All years', '全期間', '全部年份'], '2015년 이후': ['Since 2015', '2015年以降', '2015年以后'], '2005년 이후': ['Since 2005', '2005年以降', '2005年以后'], '1990년 이후': ['Since 1990', '1990年以降', '1990年以后'],
    '이 하천의 지점은 멸종위기종 기록뿐이거나 1990년 이전 기록뿐입니다.': ['Sites on this stream have only endangered-species or pre-1990 records.', 'この川の地点は絶滅危惧種か1990年以前の記録だけです。', '这条河的地点只有濒危物种或1990年以前的记录。'],
    '1990년 이전 기록': ['Records before 1990', '1990年以前の記録', '1990年以前的记录'], '1990년 이전 기록만 있습니다. 위의 단추로 켜 보세요.': ['Only records before 1990. Turn them on with the button above.', '1990年以前の記録だけです。上のボタンで表示できます。', '只有1990年以前的记录。可用上方按钮显示。'],
    '사는 하천': ['Streams recorded', '記録のある川', '有记录的河流'], '출처': ['Sources', '出典', '来源'],
    '정확한 지점은 암호를 넣어야 보입니다. 공개 화면에는 하천 이름만 보여 줍니다.': ['Exact sites are hidden; enter the password to see them. Only stream names are public.', '正確な地点はパスワードで表示されます。公開画面では川の名前だけを示します。', '精确地点需输入密码才能查看，公开页面只显示河流名称。'],
    '암호': ['Password', 'パスワード', '密码'], '보기': ['Show', '表示', '显示'], '암호가 맞지 않습니다.': ['Wrong password.', 'パスワードが違います。', '密码不正确。'],
    '이 지점에서 기록된 종': ['Species recorded here', 'この地点の記録種', '此地点记录的物种'], '1km 안': ['within 1 km', '1km以内', '1公里内'],
    '지도에서 점을 누르면 그곳의 기록이 보입니다.': ['Tap a point to see its records.', '点を押すとその場所の記録が見られます。', '点击地点查看记录。'],
    '지도에서 점을 누르면 그곳에 사는 종이 보입니다. 종을 고르면 그 종의 지점만 보입니다.': ['Tap a point to see what lives there, or choose a species to map it.', '点を押すとそこにいる種が、種を選ぶとその種の地点が見られます。', '点击地点查看那里的物种，选择物种查看其分布。'],
    '옛 이름': ['Former name', '旧名', '旧名'], '불러오는 중…': ['Loading…', '読み込み中…', '加载中…'],
    '넓은 범위 기록(정확한 지점 아님)': ['Approximate record (not an exact site)', '広い範囲の記録(正確な地点ではない)', '大致范围记录(非精确地点)'],
    '카카오맵': ['Kakao Map', 'Kakao Map', 'Kakao 地图'], '네이버 지도': ['Naver Map', 'Naver 地図', 'Naver 地图'], '구글 지도': ['Google Maps', 'Google マップ', 'Google 地图'],
    '찾는 것이 없습니다.': ['Nothing found.', '見つかりません。', '未找到。'],
    '이 하천에서 기록된 종': ['Species recorded in this stream', 'この川の記録種', '此河流记录的物种'],
    '방류 기록도 서식지로 보고 따로 표시합니다. 같은 곳·같은 해 기록은 하나로 묶었습니다.': ['Release records are shown separately. Records at the same place and year are merged.', '放流記録も生息地として別に示します。同じ場所・同じ年の記録はまとめています。', '放流记录也视为栖息地并单独标示。同地同年的记录已合并。']
  };
  var LI = { en: 0, ja: 1, zh: 2 }[LANG];
  function T(k) { return LI === undefined || !DICT[k] ? k : DICT[k][LI]; }

  // ---------- 도움 ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return Number(n || 0).toLocaleString(LANG === 'ko' ? 'ko-KR' : 'en-US'); }
  var cache = {};
  function getJSON(name) {
    if (!cache[name]) cache[name] = fetch(BASE + name).then(function (r) { if (!r.ok) throw new Error(name + ' ' + r.status); return r.json(); });
    return cache[name];
  }

  var KIND_KO = { survey: '조사', specimen: '표본', citizen: '시민 관찰', doc: '문헌', release: '방류', own: '직접 관찰' };
  var KIND_COLOR = { survey: '#997643', specimen: '#8a8a8a', citizen: '#3f7f95', doc: '#6b4f9a', release: '#c0392b', own: '#2f7d32' };
  var KIND_PRI = [4, 3, 0, 5, 1, 2]; // 점 색을 정할 때 앞선 것: 방류 > 문헌 > 조사 > 직접 > 표본 > 시민
  var D, KINDS, ui = {}, map, popup;
  var st = { g: 'fish', q: '', f: {}, sel: -1, water: -1, ymin: 0, old: false, koff: {}, unlocked: null, shown: 60, pts: null };

  function badges(s) {
    var t = ' ' + s.tag + ' ', h = '';
    if (/ E /.test(t)) h += '<span class="b e">' + T('고유종') + '</span>';
    var lv = / I /.test(t) ? 'I' : / II /.test(t) ? 'II' : '';
    if (lv) h += '<span class="b d">' + (LANG === 'ko' ? '멸종위기 ' + lv + '급' : T('멸종위기') + ' ' + lv) + '</span>';
    if (/ M /.test(t)) h += '<span class="b m">' + T('천연기념물') + '</span>';
    if (/ X /.test(t)) h += '<span class="b x">' + (LANG === 'ko' ? '생태계교란' : T('외래·교란')) + '</span>';
    else if (/ A /.test(t)) h += '<span class="b a">' + (LANG === 'ko' ? '외래' : T('외래·교란')) + '</span>';
    if (/ R /.test(t)) h += '<span class="b r">' + T('회유') + '</span>';
    if (/ B /.test(t)) h += '<span class="b r">' + T('기수역') + '</span>';
    if (s.form) h += '<span class="b k">' + esc(s.form) + '</span>';
    return h;
  }
  function spName(s) { return (s.ko || s.sci); }

  // ---------- 화면 틀 ----------
  function frame(root) {
    root.innerHTML =
      '<h1>' + T('한반도 민물 지도') + '</h1>' +
      '<p class="fw-lead">' + T('어느 하천의 어느 지점에 어떤 민물고기와 수초가 사는지, 조사 보고서·논문·관찰 기록을 모아 지점으로 보여 줍니다.') + '</p>' +
      '<div class="fw-body"><div class="fw-mapbox"><div class="fw-map"></div><div class="fw-busy">' + T('불러오는 중…') + '</div>' +
      '<div class="fw-hint"></div><button type="button" class="fw-old" aria-pressed="false">' + T('1990년 이전 기록') + '</button></div><div class="fw-side"></div></div>' +
      '<div class="fw-foot"></div>';
    ui.map = $('.fw-map', root); ui.side = $('.fw-side', root); ui.busy = $('.fw-busy', root); ui.hint = $('.fw-hint', root); ui.foot = $('.fw-foot', root);
    ui.old = $('.fw-old', root);
    ui.old.onclick = function () { st.old = !st.old; ui.old.setAttribute('aria-pressed', st.old); try { sessionStorage.setItem('fw-old', st.old ? '1' : ''); } catch (e) {}
      if (map && map.getSource('sites')) map.getSource('sites').setData(siteFeats()); if (st.pts) drawPts(); if (st.water >= 0) drawWater(st.water); if (popup) popup.remove(); };
    try { if (sessionStorage.getItem('fw-old')) { st.old = true; ui.old.setAttribute('aria-pressed', 'true'); } } catch (e) {}
  }
  // 1990년 앞 기록 (해를 모르는 기록은 늘 보임)
  function oldOk(y) { return st.old || !y || y >= (D.old || 1990); }
  function siteFeats() {
    var f = [];
    D.sites.forEach(function (s, i) { var n = st.old || s[3] == null ? s[2] : s[3]; if (n > 0) f.push({ type: 'Feature', id: i, properties: { n: n }, geometry: { type: 'Point', coordinates: [s[1] / 1000, s[0] / 1000] } }); });
    return { type: 'FeatureCollection', features: f };
  }
  function busy(on) { ui.busy.style.display = on ? 'block' : 'none'; }

  // ---------- 자료 정리 ----------
  function prepare() {
    KINDS = D.kinds;
    D.wByName = {}; D.waters.forEach(function (n, i) { D.wByName[n] = i; });
    D.oldTo = {}; // 옛 이름 → 지금 이름
    Object.keys(D.alias || {}).forEach(function (now) { (D.alias[now].old || []).forEach(function (o) { (D.oldTo[o] = D.oldTo[o] || []).push(now); }); });
    D.wSp = {}; // 물 번호 → [[종 번호, 기록 수]]
    D.species.forEach(function (s, i) { s.i = i; (s.waters || []).forEach(function (w) { (D.wSp[w[0]] = D.wSp[w[0]] || []).push([i, w[1]]); }); });
    D.byId = {}; D.species.forEach(function (s) { D.byId[s.id] = s; });
  }

  // ---------- 지도 ----------
  function initMap() {
    map = new maplibregl.Map({
      container: ui.map, style: 'https://tiles.openfreemap.org/styles/liberty',
      bounds: [[124.2, 33.0], [130.9, 43.1]], fitBoundsOptions: { padding: 10 }, attributionControl: { compact: true },
      cooperativeGestures: matchMedia('(max-width:900px)').matches
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true } }), 'top-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
    popup = new maplibregl.Popup({ className: 'fw-pop', maxWidth: '340px', focusAfterOpen: false });
    map.on('load', function () {
      // 모든 공개 지점 (종 수)
      map.addSource('sites', { type: 'geojson', data: siteFeats(), cluster: true, clusterRadius: 38, clusterMaxZoom: 10 });
      map.addLayer({ id: 'cl', type: 'circle', source: 'sites', filter: ['has', 'point_count'],
        paint: { 'circle-color': '#b39a6b', 'circle-opacity': .82, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5,
          'circle-radius': ['step', ['get', 'point_count'], 12, 30, 16, 200, 21, 1000, 27] } });
      map.addLayer({ id: 'cl-n', type: 'symbol', source: 'sites', filter: ['has', 'point_count'],
        layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 11, 'text-font': ['Noto Sans Regular'] }, paint: { 'text-color': '#fff' } });
      map.addLayer({ id: 'site', type: 'circle', source: 'sites', filter: ['!', ['has', 'point_count']],
        paint: { 'circle-color': ['interpolate', ['linear'], ['get', 'n'], 1, '#d9c7a1', 8, '#b39a6b', 20, '#7a5a1d'],
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 3.5, 13, 7], 'circle-stroke-color': '#fff', 'circle-stroke-width': 1 } });
      // 고른 하천의 지점
      map.addSource('wsites', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'wsite', type: 'circle', source: 'wsites',
        paint: { 'circle-color': '#2b6f8f', 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 3.5, 13, 7.5], 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.2 } });
      map.on('click', 'wsite', function (e) { sitePopup(e.features[0].geometry.coordinates); });
      // 고른 종
      map.addSource('pts', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'pts-vague', type: 'circle', source: 'pts', filter: ['>', ['get', 'v'], 0],
        paint: { 'circle-color': ['get', 'c'], 'circle-opacity': .08, 'circle-stroke-color': ['get', 'c'], 'circle-stroke-width': 1, 'circle-stroke-opacity': .5,
          'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 5, 4, 12, 40] } });
      map.addLayer({ id: 'pts', type: 'circle', source: 'pts', filter: ['==', ['get', 'v'], 0],
        paint: { 'circle-color': ['get', 'c'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 3.5, 10, 5.5, 14, 8],
          'circle-stroke-color': '#fff', 'circle-stroke-width': 1.3 } });
      map.on('click', 'cl', function (e) {
        var f = e.features[0];
        map.getSource('sites').getClusterExpansionZoom(f.properties.cluster_id).then(function (z) { map.easeTo({ center: f.geometry.coordinates, zoom: z + .3 }); });
      });
      map.on('click', 'site', function (e) { if (st.sel < 0) sitePopup(e.features[0].geometry.coordinates); });
      map.on('click', 'pts', function (e) { ptPopup(e.features[0]); });
      map.on('click', 'pts-vague', function (e) { if (!map.queryRenderedFeatures(e.point, { layers: ['pts'] }).length) ptPopup(e.features[0]); });
      ['cl', 'site', 'wsite', 'pts', 'pts-vague'].forEach(function (l) {
        map.on('mouseenter', l, function () { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', l, function () { map.getCanvas().style.cursor = ''; });
      });
      route();
    });
  }
  function clearW() { if (map && map.getSource('wsites')) map.getSource('wsites').setData({ type: 'FeatureCollection', features: [] }); }
  function showSites(on) { ['cl', 'cl-n', 'site'].forEach(function (l) { if (map.getLayer(l)) map.setLayoutProperty(l, 'visibility', on ? 'visible' : 'none'); }); }

  function kindOf(bits) { for (var i = 0; i < KIND_PRI.length; i++) if (bits & (1 << KIND_PRI[i])) return KINDS[KIND_PRI[i]]; return 'survey'; }
  function drawPts() {
    var s = D.species[st.sel], P = st.pts || [];
    var feats = [];
    P.forEach(function (p, i) {
      if (st.ymin && (p[4] || 0) < st.ymin) return;
      if (!oldOk(p[4])) return;
      var on = false; for (var b = 0; b < KINDS.length; b++) if ((p[6] & (1 << b)) && !st.koff[KINDS[b]]) on = true;
      if (!on) return;
      var k = kindOf(p[6]);
      feats.push({ type: 'Feature', properties: { i: i, c: KIND_COLOR[k], v: p[8] || 0 }, geometry: { type: 'Point', coordinates: [p[1] / 1000, p[0] / 1000] } });
    });
    map.getSource('pts').setData({ type: 'FeatureCollection', features: feats });
    ui.hint.textContent = s ? spName(s) + ' · ' + fmt(feats.length) + ' ' + T('지점') + (!feats.length && P.length && !st.old ? ' — ' + T('1990년 이전 기록만 있습니다. 위의 단추로 켜 보세요.') : '') : '';
    ui.hint.style.display = s ? 'block' : 'none'; ui.hint.classList.remove('intro');
    return feats;
  }
  function fitPts(feats) {
    if (!feats.length) return;
    var b = new maplibregl.LngLatBounds();
    feats.forEach(function (f) { if (!f.properties.v) b.extend(f.geometry.coordinates); });
    if (b.isEmpty()) feats.forEach(function (f) { b.extend(f.geometry.coordinates); });
    map.fitBounds(b, { padding: 40, maxZoom: 12, duration: 600 });
  }
  function fitWater(w) {
    var b = D.wbox[w]; if (!b) return;
    map.fitBounds([[b[1] / 1000, b[0] / 1000], [b[3] / 1000, b[2] / 1000]], { padding: 50, maxZoom: 13, duration: 600 });
  }

  function srcLine(si) {
    var s = D.sources[si]; if (!s) return '';
    var t = esc(s[0]);
    if (s[2]) t = '<a href="' + esc(s[2]) + '" target="_blank" rel="noopener">' + t + '</a>';
    return t + (s[1] ? ' <span class="s">(' + esc(s[1]) + ')</span>' : '');
  }
  function goLinks(lat, lon, name) {
    var n = encodeURIComponent(name || '');
    return '<div class="go"><a target="_blank" rel="noopener" href="https://map.kakao.com/link/map/' + n + ',' + lat + ',' + lon + '">' + T('카카오맵') + '</a>' +
      '<a target="_blank" rel="noopener" href="https://map.naver.com/p?c=' + lon + ',' + lat + ',15,0,0,0,dh">' + T('네이버 지도') + '</a>' +
      '<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + lat + ',' + lon + '">' + T('구글 지도') + '</a></div>';
  }
  function ptPopup(f) {
    var s = D.species[st.sel], p = st.pts[f.properties.i]; if (!p) return;
    var lat = (p[0] / 1000).toFixed(3), lon = (p[1] / 1000).toFixed(3);
    var kinds = []; for (var b = 0; b < KINDS.length; b++) if (p[6] & (1 << b)) kinds.push(T(KIND_KO[KINDS[b]]));
    var yr = p[3] && p[3] !== p[4] ? p[3] + '–' + p[4] : (p[4] || '?');
    var h = '<h4>' + esc(spName(s)) + '</h4><div class="s">' + esc(p[2] >= 0 ? D.waters[p[2]] : '') + (p[9] ? ' · ' + esc(p[9]) : '') + '</div>' +
      '<div>' + yr + ' · ' + fmt(p[5]) + ' ' + T('기록') + ' · ' + kinds.join(', ') + '</div>' +
      (p[8] ? '<div class="s">' + T('넓은 범위 기록(정확한 지점 아님)') + ' ±' + fmt(Math.round(p[8] / 1000)) + 'km</div>' : '') +
      '<div class="s" style="margin-top:6px">' + T('출처') + '</div><ul>' + p[7].map(function (si) { return '<li>' + srcLine(si) + '</li>'; }).join('') + '</ul>' +
      (p[8] ? '' : goLinks(lat, lon, (p[2] >= 0 ? D.waters[p[2]] : '') + ' ' + spName(s)));
    popup.setLngLat([p[1] / 1000, p[0] / 1000]).setHTML(h).addTo(map); popTop();
  }
  // 말풍선을 지도 안에 맞추고 맨 위부터 보이게
  function popTop() { var c = popup.getElement() && popup.getElement().querySelector('.maplibregl-popup-content'); if (!c) return; c.style.maxHeight = Math.max(160, Math.round(ui.map.clientHeight * .55)) + 'px'; c.scrollTop = 0; }
  // 지점 하나를 누르면: 1km 안 지점들의 종
  function sitePopup(c) {
    var lat = c[1], lon = c[0];
    var keys = {}; [-0.01, 0, 0.01].forEach(function (a) { [-0.012, 0, 0.012].forEach(function (o) { keys[Math.floor(lat + a) + '_' + Math.floor(lon + o)] = 1; }); });
    busy(true);
    Promise.all(Object.keys(keys).map(function (k) { return getJSON('at/' + k + '.json').catch(function () { return []; }); })).then(function (tiles) {
      busy(false);
      var here = {}, near = {}, wn = {};
      tiles.forEach(function (list) {
        list.forEach(function (s) {
          var dy = (s[0] / 1000 - lat) * 111, dx = (s[1] / 1000 - lon) * 88, d = Math.sqrt(dx * dx + dy * dy);
          if (d > 1) return;
          var exact = d < 0.06;
          if (exact && s[2] >= 0) wn[D.waters[s[2]]] = 1;
          s[3].forEach(function (x) { if (!oldOk(x[1])) return; var o = exact ? here : near; if (!o[x[0]] || o[x[0]] < x[1]) o[x[0]] = x[1]; });
        });
      });
      Object.keys(here).forEach(function (k) { delete near[k]; });
      function li(o) {
        return Object.keys(o).map(Number).sort(function (a, b) { return D.species[b].n - D.species[a].n; }).map(function (i) {
          var s = D.species[i]; return '<li><span class="sp" data-sp="' + s.id + '">' + esc(spName(s)) + '</span> <span class="s">' + (o[i] || '') + '</span></li>';
        }).join('');
      }
      function grp(o) { // 물고기와 수초를 나눔
        return ['fish', 'plants'].map(function (g) { var x = {}; Object.keys(o).forEach(function (k) { if (D.species[k].g === g) x[k] = o[k]; }); var n = Object.keys(x).length;
          return n ? '<div class="s" style="margin-top:4px"><b>' + T(g === 'fish' ? '물고기' : '수초') + '</b> ' + n + '</div><ul>' + li(x) + '</ul>' : ''; }).join(''); }
      var h = '<h4>' + esc(Object.keys(wn).join(', ') || T('이 지점에서 기록된 종')) + '</h4><div class="s">' + T('이 지점에서 기록된 종') + ' (' + Object.keys(here).length + ')</div>' + grp(here) +
        (Object.keys(near).length ? '<div class="s" style="margin-top:6px">' + T('1km 안') + ' (' + Object.keys(near).length + ')</div>' + grp(near) : '') +
        goLinks(lat.toFixed(4), lon.toFixed(4), Object.keys(wn)[0] || '');
      popup.setLngLat(c).setHTML(h).addTo(map); popTop();
      Array.prototype.forEach.call(popup.getElement().querySelectorAll('[data-sp]'), function (a) { a.onclick = function () { popup.remove(); go('sp=' + a.getAttribute('data-sp')); }; });
    });
  }

  // ---------- 목록 화면 ----------
  function match(s) {
    if (s.g !== st.g) return false;
    var t = ' ' + s.tag + ' ', f = st.f;
    if (f.e && !/ E /.test(t)) return false;
    if (f.d && !/ (I|II) /.test(t)) return false;
    if (f.m && !/ M /.test(t)) return false;
    if (f.a && !/ (A|X) /.test(t)) return false;
    if (f.kp && !s.kp) return false;
    if (f.rel && !s.rel) return false;
    if (st.q) { var q = st.q.toLowerCase(); if ((s.ko || '').indexOf(st.q) < 0 && s.sci.toLowerCase().indexOf(q) < 0) return false; }
    return true;
  }
  function findWaters(q) {
    if (!q || q.length < 2) return [];
    var res = [], seen = {};
    function add(i, via) { if (i == null || seen[i]) return; seen[i] = 1; res.push([i, via]); }
    (D.oldTo[q] || []).forEach(function (now) { add(D.wByName[now], q); });
    if (D.wByName[q] != null) add(D.wByName[q]);
    Object.keys(D.oldTo).forEach(function (o) { if (o.indexOf(q) === 0) D.oldTo[o].forEach(function (now) { add(D.wByName[now], o); }); });
    for (var i = 0; i < D.waters.length && res.length < 12; i++) if (D.waters[i].indexOf(q) === 0) add(i);
    for (i = 0; i < D.waters.length && res.length < 12; i++) if (D.waters[i].indexOf(q) > 0) add(i);
    return res.filter(function (r) { return D.wSp[r[0]]; });
  }
  function listView() {
    clearW(); st.water = -1;
    st.sel = -1; st.water = -1; st.pts = null;
    if (map && map.getSource('pts')) { map.getSource('pts').setData({ type: 'FeatureCollection', features: [] }); showSites(true); ui.hint.textContent = T('지도에서 점을 누르면 그곳에 사는 종이 보입니다. 종을 고르면 그 종의 지점만 보입니다.'); ui.hint.style.display = 'block'; ui.hint.classList.add('intro'); }
    var chips = [['e', '고유종'], ['d', '멸종위기'], ['m', '천연기념물'], ['a', '외래·교란'], ['kp', '북한 기록'], ['rel', '방류 기록']];
    ui.side.innerHTML =
      '<div class="fw-search"><input type="search" placeholder="' + esc(T('종 이름이나 하천 이름 (예: 쉬리, 내성천, 함포천)')) + '" value="' + esc(st.q) + '">' +
      '<div class="fw-seg"><button data-g="fish" aria-pressed="' + (st.g === 'fish') + '">' + T('물고기') + '</button><button data-g="plants" aria-pressed="' + (st.g === 'plants') + '">' + T('수초') + '</button></div></div>' +
      '<div class="fw-chips">' + chips.map(function (c) { return '<button class="chip" data-f="' + c[0] + '" aria-pressed="' + !!st.f[c[0]] + '">' + T(c[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="fw-wres"></div><div class="fw-head"><b></b><span></span></div><ul class="fw-list"></ul><button class="fw-more" hidden>' + T('더 보기') + '</button>';
    var inp = $('input', ui.side);
    inp.addEventListener('input', function () { st.q = inp.value.trim(); st.shown = 60; fill(); });
    Array.prototype.forEach.call(ui.side.querySelectorAll('[data-g]'), function (b) { b.onclick = function () { st.g = b.getAttribute('data-g'); st.shown = 60; listView(); }; });
    Array.prototype.forEach.call(ui.side.querySelectorAll('[data-f]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-f'); st.f[k] = !st.f[k]; b.setAttribute('aria-pressed', !!st.f[k]); st.shown = 60; fill(); }; });
    $('.fw-more', ui.side).onclick = function () { st.shown += 100; fill(); };
    fill();
  }
  function fill() {
    var W = findWaters(st.q), wr = $('.fw-wres', ui.side);
    wr.innerHTML = W.length ? '<div class="fw-head"><b>' + T('하천') + '</b><span>' + W.length + '</span></div><ul class="fw-list">' + W.map(function (r) {
      var n = D.wSp[r[0]].length;
      return '<li data-w="' + r[0] + '"><span class="nm"><b>' + esc(D.waters[r[0]]) + '</b>' + (r[1] ? '<i>' + T('옛 이름') + ' ' + esc(r[1]) + '</i>' : '') + '</span><span class="ct">' + n + ' ' + T('종') + '</span></li>';
    }).join('') + '</ul>' : '';
    Array.prototype.forEach.call(wr.querySelectorAll('[data-w]'), function (li) { li.onclick = function () { go('w=' + encodeURIComponent(D.waters[+li.getAttribute('data-w')])); }; });
    var L = D.species.filter(match).sort(function (a, b) { return b.n - a.n; });
    var heads = ui.side.querySelectorAll('.fw-head'), hd = heads[heads.length - 1];
    $('b', hd).textContent = st.g === 'fish' ? T('물고기') : T('수초'); $('span', hd).textContent = L.length + ' ' + T('종');
    var uls = ui.side.querySelectorAll('ul.fw-list'), ul = uls[uls.length - 1];
    ul.innerHTML = L.length ? L.slice(0, st.shown).map(function (s) {
      return '<li data-sp="' + s.id + '"><span class="nm"><b>' + esc(spName(s)) + '</b><i>' + esc(s.sci) + '</i><br>' + badges(s) + '</span><span class="ct">' + fmt(s.n) + ' ' + T('기록') + '<br>' + (s.years[0] ? s.years[0] + '–' + s.years[1] : '') + '</span></li>';
    }).join('') : (W.length ? '' : '<li>' + T('찾는 것이 없습니다.') + '</li>');
    Array.prototype.forEach.call(ul.querySelectorAll('[data-sp]'), function (li) { li.onclick = function () { go('sp=' + li.getAttribute('data-sp')); }; });
    $('.fw-more', ui.side).hidden = L.length <= st.shown;
  }

  // ---------- 종 화면 ----------
  function spView(s) {
    clearW(); st.water = -1;
    st.sel = s.i; st.water = -1; st.pts = null; st.koff = {}; popup && popup.remove();
    showSites(false);
    var locked = !!s.lock;
    var kinds = Object.keys(s.kinds || {}).sort(function (a, b) { return s.kinds[b] - s.kinds[a]; });
    ui.side.innerHTML =
      '<button class="fw-back">' + T('← 목록') + '</button>' +
      '<div class="fw-sp"><h2>' + esc(spName(s)) + '<i>' + esc(s.sci) + '</i></h2><div>' + badges(s) + '</div>' +
      '<div class="fw-stats"><span><b>' + fmt(s.n) + '</b>' + T('기록') + '</span><span><b>' + fmt(s.np) + '</b>' + T('지점') + '</span>' +
      (s.years[0] ? '<span><b>' + s.years[0] + '–' + s.years[1] + '</b></span>' : '') + (s.rel ? '<span><b>' + fmt(s.rel) + '</b>' + T('방류') + '</span>' : '') + '</div>' +
      (locked && !st.unlocked ? '<div class="fw-pass">' + T('정확한 지점은 암호를 넣어야 보입니다. 공개 화면에는 하천 이름만 보여 줍니다.') +
        '<label>' + T('암호') + ' <input type="password" inputmode="numeric" autocomplete="off"></label><button>' + T('보기') + '</button><span class="msg"></span></div>' : '') +
      '<div class="fw-legend">' + kinds.map(function (k) { return '<span data-k="' + k + '"><i class="dot" style="background:' + KIND_COLOR[k] + '"></i>' + T(KIND_KO[k] || k) + ' ' + fmt(s.kinds[k]) + '</span>'; }).join('') + '</div>' +
      '<div class="fw-years"><select><option value="0">' + T('전체 연도') + '</option><option value="2015">' + T('2015년 이후') + '</option><option value="2005">' + T('2005년 이후') + '</option><option value="1990">' + T('1990년 이후') + '</option></select></div>' +
      '<div class="fw-head"><b>' + T('사는 하천') + '</b><span>' + s.waters.length + '</span></div><ul class="fw-list fw-wl"></ul><button class="fw-more" hidden>' + T('더 보기') + '</button>' +
      '<div class="fw-head" style="margin-top:14px"><b>' + T('출처') + '</b><span></span></div><ul class="fw-list fw-src"></ul>' +
      '<p class="fw-note">' + T('방류 기록도 서식지로 보고 따로 표시합니다. 같은 곳·같은 해 기록은 하나로 묶었습니다.') + '</p></div>';
    $('.fw-back', ui.side).onclick = function () { go(''); };
    var wshown = 25;
    function wl() {
      var ul = $('.fw-wl', ui.side);
      ul.innerHTML = s.waters.slice(0, wshown).map(function (w) { return '<li data-w="' + w[0] + '"><span class="nm"><b>' + esc(D.waters[w[0]]) + '</b></span><span class="ct">' + fmt(w[1]) + ' ' + T('기록') + '</span></li>'; }).join('');
      Array.prototype.forEach.call(ul.querySelectorAll('[data-w]'), function (li) { li.onclick = function () { fitWater(+li.getAttribute('data-w')); }; });
      var mb = ul.nextElementSibling; mb.hidden = s.waters.length <= wshown; mb.onclick = function () { wshown += 50; wl(); };
    }
    wl();
    Array.prototype.forEach.call(ui.side.querySelectorAll('[data-k]'), function (sp) {
      sp.onclick = function () { var k = sp.getAttribute('data-k'); st.koff[k] = !st.koff[k]; sp.classList.toggle('off', !!st.koff[k]); if (st.pts) drawPts(); };
    });
    var sel = $('.fw-years select', ui.side); sel.value = String(st.ymin);
    sel.onchange = function () { st.ymin = +sel.value; if (st.pts) drawPts(); };
    if (locked && !st.unlocked) {
      var pin = $('.fw-pass input', ui.side), pb = $('.fw-pass button', ui.side);
      var tryOpen = function () { unlock(pin.value).then(function (ok) { if (ok) spView(s); else $('.fw-pass .msg', ui.side).textContent = T('암호가 맞지 않습니다.'); }); };
      pb.onclick = tryOpen; pin.onkeydown = function (e) { if (e.key === 'Enter') tryOpen(); };
      map.getSource('pts').setData({ type: 'FeatureCollection', features: [] });
      ui.hint.textContent = spName(s) + ' · ' + T('정확한 지점은 암호를 넣어야 보입니다. 공개 화면에는 하천 이름만 보여 줍니다.'); ui.hint.style.display = 'block'; ui.hint.classList.remove('intro');
      if (s.waters[0]) { var b = null; s.waters.slice(0, 40).forEach(function (w) { var x = D.wbox[w[0]]; if (!x) return; b = b ? [Math.min(b[0], x[0]), Math.min(b[1], x[1]), Math.max(b[2], x[2]), Math.max(b[3], x[3])] : x.slice(); }); if (b) map.fitBounds([[b[1] / 1000, b[0] / 1000], [b[3] / 1000, b[2] / 1000]], { padding: 50, maxZoom: 10, duration: 600 }); }
      return;
    }
    busy(true);
    (locked ? Promise.resolve(st.unlocked[s.id] || []) : getJSON('sp/' + s.id + '.json')).then(function (P) {
      busy(false); if (st.sel !== s.i) return;
      st.pts = P; fitPts(drawPts());
      var cnt = {}; P.forEach(function (p) { p[7].forEach(function (si, j) { cnt[si] = (cnt[si] || 0) + (j === 0 ? p[5] : 0) + 1; }); });
      var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
      $('.fw-src', ui.side).innerHTML = top.slice(0, 40).map(function (si) { return '<li style="cursor:default"><span class="nm">' + srcLine(+si) + '</span></li>'; }).join('');
      ui.side.querySelectorAll('.fw-head span')[1].textContent = top.length;
    }).catch(function (e) { busy(false); console.error(e); });
  }
  function unlock(pass) {
    if (!window.crypto || !crypto.subtle) return Promise.resolve(false);
    return getJSON('lock.json').then(function (L) {
      var b64 = function (s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
      return crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']).then(function (k) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(L.salt), iterations: L.iter, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      }).then(function (key) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(L.iv) }, key, b64(L.data)); })
        .then(function (buf) { st.unlocked = JSON.parse(new TextDecoder().decode(buf)); try { sessionStorage.setItem('fw-pass', pass); } catch (e) { } return true; })
        .catch(function () { return false; });
    });
  }

  // ---------- 하천 화면 ----------
  function waterView(w) {
    st.sel = -1; st.water = w; st.pts = null; popup && popup.remove();
    map.getSource('pts').setData({ type: 'FeatureCollection', features: [] }); showSites(false); clearW();
    var name = D.waters[w], al = D.alias[name];
    drawWater(w);
    var L = (D.wSp[w] || []).slice().sort(function (a, b) { return b[1] - a[1]; });
    ui.side.innerHTML = '<button class="fw-back">' + T('← 목록') + '</button><div class="fw-sp"><h2>' + esc(name) + '</h2>' +
      (al ? '<div class="fw-note">' + T('옛 이름') + ': ' + esc(al.old.join(', ')) + (al.where ? ' · ' + esc(al.where) : '') + (al.when ? ' · ' + esc(al.when) : '') + '</div>' : '') +
      ['fish', 'plants'].map(function (g) {
        var G = L.filter(function (x) { return D.species[x[0]].g === g; }); if (!G.length) return '';
        return '<div class="fw-head" style="margin-top:10px"><b>' + T(g === 'fish' ? '물고기' : '수초') + '</b><span>' + G.length + ' ' + T('종') + '</span></div><ul class="fw-list">' +
          G.map(function (x) { var s = D.species[x[0]]; return '<li data-sp="' + s.id + '"><span class="nm"><b>' + esc(spName(s)) + '</b><i>' + esc(s.sci) + '</i><br>' + badges(s) + '</span><span class="ct">' + fmt(x[1]) + ' ' + T('기록') + '</span></li>'; }).join('') + '</ul>';
      }).join('') +
      '<p class="fw-note">' + T('지도에서 점을 누르면 그곳에 사는 종이 보입니다. 종을 고르면 그 종의 지점만 보입니다.') + '</p></div>';
    $('.fw-back', ui.side).onclick = function () { go(''); };
    Array.prototype.forEach.call(ui.side.querySelectorAll('[data-sp]'), function (li) { li.onclick = function () { go('sp=' + li.getAttribute('data-sp')); }; });
    fitWater(w);
  }

  // 하천 하나의 공개 지점 (1도 칸 파일에서 물 번호로 골라냄)
  function drawWater(w) {
    var b = D.wbox[w]; if (!b) { ui.hint.style.display = 'none'; return; }
    var keys = [];
    for (var a = Math.floor(b[0] / 1000); a <= Math.floor(b[2] / 1000); a++) for (var o = Math.floor(b[1] / 1000); o <= Math.floor(b[3] / 1000); o++) keys.push(a + '_' + o);
    busy(true);
    Promise.all(keys.map(function (k) { return getJSON('at/' + k + '.json').catch(function () { return []; }); })).then(function (tiles) {
      busy(false); if (st.water !== w) return;
      var f = [];
      tiles.forEach(function (list) { list.forEach(function (s) { if (s[2] !== w) return; if (!s[3].some(function (x) { return oldOk(x[1]); })) return;
        f.push({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [s[1] / 1000, s[0] / 1000] } }); }); });
      map.getSource('wsites').setData({ type: 'FeatureCollection', features: f });
      ui.hint.textContent = D.waters[w] + ' · ' + fmt(f.length) + ' ' + T('지점') + (f.length ? '' : ' — ' + T('이 하천의 지점은 멸종위기종 기록뿐이거나 1990년 이전 기록뿐입니다.'));
      ui.hint.style.display = 'block'; ui.hint.classList.remove('intro');
    });
  }

  // ---------- 주소 (#sp=학명, #w=하천) ----------
  function go(h) { if (location.hash.slice(1) === h) route(); else location.hash = h; }
  function route() {
    var h = location.hash.slice(1), m;
    if ((m = /^sp=(.+)$/.exec(h)) && D.byId[decodeURIComponent(m[1])]) { var s = D.byId[decodeURIComponent(m[1])]; st.g = s.g; spView(s); }
    else if ((m = /^w=(.+)$/.exec(h)) && D.wByName[decodeURIComponent(m[1])] != null) waterView(D.wByName[decodeURIComponent(m[1])]);
    else listView();
    var top = ui.side.getBoundingClientRect().top; if (top < 0 && h) ui.side.scrollIntoView({ block: 'start' });
  }

  function foot() {
    ui.foot.innerHTML = (LANG === 'ko' ?
      '자료: 국립생태원 전국자연환경조사, 국립환경과학원 생물측정망, GBIF(네이처링·국립생물자원관·국립중앙과학관 등), iNaturalist, 논문·보고서, 방류 기사. 기록마다 출처와 이용 조건을 적었습니다. ' +
      '비상업 조건(CC BY-NC) 자료가 들어 있어 이 페이지는 광고 없이 운영합니다. 지도: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> 기여자, <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>. 자료 정리일 ' + esc(D.made) + '.' :
      'Data: National Institute of Ecology, NIER biological monitoring, GBIF, iNaturalist, papers and reports. Each record keeps its source and licence. Non-commercial (CC BY-NC) data is included, so this page carries no ads. Map © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>. Updated ' + esc(D.made) + '.');
  }

  function start() {
    var root = document.getElementById('fw'); if (!root) return;
    frame(root);
    busy(true);
    getJSON('index.json').then(function (d) {
      D = d; prepare(); foot(); busy(false);
      var saved = ''; try { saved = sessionStorage.getItem('fw-pass') || ''; } catch (e) { }
      (saved ? unlock(saved) : Promise.resolve()).then(function () {
        initMap();
        window.addEventListener('hashchange', route);
      });
    }).catch(function (e) { busy(false); ui.side.textContent = 'error: ' + e.message; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
