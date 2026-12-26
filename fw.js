/* 민물고기 수초 분포 지도 (slowi.com). 자료: site/data (src/build-data.mjs 가 만듦)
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
    '민물고기 수초 분포 지도': ['Freshwater Fish and Water Plant Map of Korea', '朝鮮半島 淡水魚・水草分布マップ', '朝鲜半岛淡水鱼与水草分布地图'],
    '어느 하천의 어느 지점에 어떤 민물고기와 수초가 사는지, 조사 보고서·논문·관찰 기록을 모아 지점으로 보여 줍니다.': ['Where each freshwater fish and aquatic plant has been recorded in Korea, point by point, from surveys, papers and observations.', '調査報告・論文・観察記録から、どの川のどの地点にどの淡水魚と水草がいるかを地点で示します。', '汇集调查报告、论文和观察记录，按地点显示各河流中的淡水鱼和水草。'],
    '물고기': ['Fish', '魚', '鱼'], '수초': ['Plants', '水草', '水草'],
    '종 이름이나 하천 이름 (예: 쉬리, 내성천, 함포천)': ['Species or stream name', '種名または川の名前', '物种或河流名称'],
    '고유종': ['Endemic', '固有種', '特有种'], '멸종위기': ['Endangered', '絶滅危惧', '濒危'], '천연기념물': ['Natural monument', '天然記念物', '天然纪念物'],
    '외래·교란': ['Introduced', '外来', '外来'], '회유': ['Migratory', '回遊', '洄游'], '기수역': ['Brackish', '汽水域', '咸淡水'],
    '점 색깔은 그 지점을 마지막으로 조사한 때(몇 차 조사)입니다.': ['Dot colour shows the most recent survey round at each site.', '点の色は、その地点を最後に調査した回(何次調査)を示します。', '圆点颜色表示该地点最近一次调查的轮次。'],
    '종류': ['Show', '表示', '显示'], '물고기와 수초': ['Fish and plants', '魚と水草', '鱼和水草'], '물고기만': ['Fish only', '魚だけ', '只看鱼'], '수초만': ['Plants only', '水草だけ', '只看水草'],
    '멸종위기종 지점': ['Endangered-species sites', '絶滅危惧種の地点', '濒危物种地点'], '멸종위기종 지점 (암호)': ['Endangered-species sites (password)', '絶滅危惧種の地点(パスワード)', '濒危物种地点(需密码)'], '북한': ['North Korea', '北朝鮮', '朝鲜'], '비공개 자료': ['Private data', '非公開資料', '非公开资料'],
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
    '공개 기록': ['public records', '公開記録', '公开记录'], '암호로 연 비공개 자료': ['private, opened with the password', 'パスワードで開いた非公開資料', '用密码打开的不公开资料'],
    '강 이름까지만 알려진 기록': ['Known only to the river', '川の名前までしか分からない記録', '仅知河流名称的记录'], '전체': ['whole course', '全体', '全程'], '상류': ['upper course', '上流', '上游'], '중류': ['middle course', '中流', '中游'], '하류': ['lower course', '下流', '下游'],
    '넓은 범위 기록(정확한 지점 아님)': ['Approximate record (not an exact site)', '広い範囲の記録(正確な地点ではない)', '大致范围记录(非精确地点)'],
    '카카오맵': ['Kakao Map', 'Kakao Map', 'Kakao 地图'], '네이버 지도': ['Naver Map', 'Naver 地図', 'Naver 地图'], '구글 지도': ['Google Maps', 'Google マップ', 'Google 地图'],
    '찾는 것이 없습니다.': ['Nothing found.', '見つかりません。', '未找到。'],
    '이 하천에서 기록된 종': ['Species recorded in this stream', 'この川の記録種', '此河流记录的物种'],
    '방류 기록도 서식지로 보고 따로 표시합니다. 같은 곳·같은 해 기록은 하나로 묶었습니다.': ['Release records are shown separately. Records at the same place and year are merged.', '放流記録も生息地として別に示します。同じ場所・同じ年の記録はまとめています。', '放流记录也视为栖息地并单独标示。同地同年的记录已合并。'],
    '지도': ['map', '地図', '地图'],
    '전국자연환경조사 공개 자료에 이 종의 기록이 없습니다. 공개 자료에는 멸종위기종이 대부분 빠져 있습니다.': ['The public national-survey data has no record of this species; most endangered species are left out of it.', '全国自然環境調査の公開資料にこの種の記録はありません。公開資料では絶滅危惧種がほぼ除かれています。', '全国自然环境调查公开数据中没有此物种记录，公开数据基本不含濒危物种。'],
    '접기': ['Hide', 'たたむ', '收起'], '펼치기': ['Show options', '開く', '展开'],
    '시기': ['Period', '時期', '时期'], '2000년 이후': ['Since 2000', '2000年以降', '2000年以后'], '전체 시기': ['All periods', '全期間', '全部时期'], '해 정하기…': ['Choose years…', '年を指定…', '指定年份…'], '년부터': ['from', '年から', '年起'], '년까지': ['to', '年まで', '年止'], '보기': ['Show', '表示', '显示'], '해 모름': ['Year unknown', '年不明', '年份不详'],
    '1945년 이전': ['Before 1945', '1945年以前', '1945年以前'], '1945~1959': ['1945–1959', '1945~1959', '1945~1959'], '1960년대': ['1960s', '1960年代', '1960年代'], '1970년대': ['1970s', '1970年代', '1970年代'], '1980년대': ['1980s', '1980年代', '1980年代'],
    '1990년대': ['1990s', '1990年代', '1990年代'], '2000년대': ['2000s', '2000年代', '2000年代'], '2010년대': ['2010s', '2010年代', '2010年代'], '2020년대': ['2020s', '2020年代', '2020年代'], '시기별 지점': ['Sites by period', '時期別の地点', '各时期地点'],
    '이 시기에는 기록이 없습니다. 지도 왼쪽 위에서 시기를 바꿔 보세요.': ['No records in this period. Change the period at the top left of the map.', 'この時期の記録はありません。地図左上で時期を変えてください。', '此时期没有记录。请在地图左上角更改时期。'],
    '이 하천의 지점은 멸종위기종 기록뿐이거나 고른 시기에 기록이 없습니다.': ['Sites on this stream have only endangered-species records, or none in the chosen period.', 'この川の地点は絶滅危惧種の記録だけか、選んだ時期の記録がありません。', '这条河的地点只有濒危物种记录，或所选时期没有记录。'],
    '전국자연환경조사': ['National survey', '全国自然環境調査', '全国自然环境调查'],
    '하천·지명·종 이름 (예: 내성천, 영주, 쉬리)': ['Stream, place or species', '川・地名・種名', '河流、地名或物种'],
    '6차 조사(2024~2028)는 2024·2025년 어류 유역 보고서 132건의 표를 지점마다 옮겼습니다. 위치는 보고서의 조사지점 지도에서 읽은 자리(오차 약 300m, 일부 1km)이고, 마릿수는 한 해 두 번 조사한 수를 더한 것입니다.': ['Round 6 (2024–2028): site tables from 132 catchment fish reports of 2024 and 2025. Positions are read from the survey-site maps in the reports (error about 300 m, up to 1 km for some). Counts add up two visits in the year.', '第6次調査(2024~2028)は2024・2025年の流域別魚類報告書132件の表を地点ごとに移しました。位置は報告書の調査地点地図から読み取ったもので、誤差は約300m(一部1km)です。個体数は年2回の調査の合計です。', '第6次调查(2024~2028)录入了2024、2025年132份流域鱼类报告的各地点表格。位置读自报告中的调查地点图，误差约300米(部分1公里)。数量为当年两次调查之和。'],
    '위치는 보고서 지도에서 읽음': ['position read from the report map', '位置は報告書の地図から読み取り', '位置读自报告地图'], '오차': ['error', '誤差', '误差'], '두 번 조사한 수를 더함': ['two visits added up', '2回の調査の合計', '两次调查合计'], '유역 보고서 보기': ['Catchment report', '流域報告書', '流域报告'], '유역': ['catchment', '流域', '流域'], '6차는 유역 보고서': ['Round 6: catchment reports', '第6次は流域報告書', '第6次为流域报告'],
    '6차 조사 결과 (보고서)': ['Round 6 results (reports)', '第6次調査の結果(報告書)', '第6次调查结果(报告)'],
    '조사한 유역': ['catchments surveyed', '調査した流域', '调查流域'],
    '유역마다 평균': ['Average per catchment', '流域ごとの平均', '每个流域平均'],
    '종이 많은 유역': ['Most species', '種が多い流域', '物种最多的流域'],
    '멸종위기종이 확인된 유역은 암호를 넣어야 보입니다.': ['Catchments with endangered species need the password.', '絶滅危惧種が確認された流域はパスワードが必要です。', '确认有濒危物种的流域需输入密码。'],
    '멸종위기종이 확인된 유역': ['Catchments with endangered species', '絶滅危惧種が確認された流域', '确认有濒危物种的流域'],
    '국립생태원 전국자연환경조사 담수어류 2~5차(1997~2023) 원자료를 그대로 보여 줍니다. 조사 지점마다 몇 년에 조사했고 그때 어떤 물고기가 몇 마리 잡혔는지 볼 수 있습니다.': ['Raw data of the National Institute of Ecology national freshwater fish survey, rounds 2–5 (1997–2023): when each site was surveyed and which fish were caught.', '国立生態院 全国自然環境調査 淡水魚類 第2~5次(1997~2023)の原資料です。地点ごとに調査年と採集された魚を示します。', '国立生态院全国自然环境调查淡水鱼类第2~5次(1997~2023)原始数据：各地点的调查年份和采集到的鱼类。'],
    '조사 지점': ['Survey sites', '調査地点', '调查地点'], '번': ['', '回', '次'],
    '어류 없음': ['No fish', '魚なし', '无鱼'], '어류가 잡히지 않았습니다.': ['No fish were caught.', '魚は採集されませんでした。', '未采集到鱼类。'],
    'CSV 받기': ['Download CSV', 'CSV ダウンロード', '下载 CSV'], '마리': ['', '匹', '尾'],
    '← 전국자연환경조사': ['← National survey', '← 全国自然環境調査', '← 全国自然环境调查'],
    '조사한 해': ['Years surveyed', '調査年', '调查年份'], '잡힌 해': ['Years caught', '採集年', '采集年份'],
    '전국자연환경조사에서 보기': ['See in national survey', '全国自然環境調査で見る', '在全国自然环境调查中查看'],
    '에 대하여': ['About', 'について', '介绍'],
    '이 종의 지도': ['Map of this species', 'この種の地図', '此物种地图'],
    '멸종위기종 지점은 암호를 넣어야 보입니다.': ['Enter the password to see endangered-species sites.', '絶滅危惧種の地点はパスワードで表示されます。', '濒危物种地点需输入密码。'],
    '종 이름이 db 목록에 없는 것(바닷물고기 등)도 원문대로 둡니다. 2차 조사는 조사 기간만 있어 날짜 대신 해를 적습니다.': ['Names outside the species list (marine fish etc.) are kept as written. Round 2 has only the survey season, so the year is shown.', '種リストにない名前(海水魚など)も原文のまま示します。第2次は調査期間のみのため年を示します。', '物种列表以外的名称(海鱼等)保留原文。第2次只有调查期间，故显示年份。']
  };
  var LI = { en: 0, ja: 1, zh: 2 }[LANG];
  function T(k) { return LI === undefined || !DICT[k] ? k : DICT[k][LI]; }

  // ---------- 도움 ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return Number(n || 0).toLocaleString(LANG === 'ko' ? 'ko-KR' : 'en-US'); }
  var cache = {};
  function stale() {
    if (!D || !D.dir || stale.on) return; stale.on = true;
    fetch(BASE + 'index.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (n) { if (n.dir && n.dir !== D.dir) location.reload(); else stale.on = false; }).catch(function () { stale.on = false; });
  }
  function getJSON(name) {
    // 지점 파일은 종·출처·하천을 index.json 의 순번으로 적으므로 반드시 같은 묶음끼리 읽어야 함. 묶음마다 폴더(D.dir)가 다르고,
    // 열어 둔 화면이 옛 묶음을 찾으면(404) 새 목록이 나왔는지 보고 화면을 다시 읽음 (2026-12-25: 옛 목록과 새 지점 파일이 섞여 이름이 밀렸음)
    var top = name === 'index.json' || name === 'posts.json';
    if (!cache[name]) cache[name] = fetch(BASE + (!top && D && D.dir ? D.dir + '/' : '') + name, top ? { cache: 'no-cache' } : {}).then(function (r) { if (!r.ok) { if (r.status === 404 && !top) stale(); throw new Error(name + ' ' + r.status); } return r.json(); });
    return cache[name];
  }

  var KIND_KO = { survey: '조사', specimen: '표본', citizen: '시민 관찰', doc: '문헌', release: '방류', own: '직접 관찰' };
  var KIND_COLOR = { survey: '#997643', specimen: '#8a8a8a', citizen: '#3f7f95', doc: '#6b4f9a', release: '#c0392b', own: '#2f7d32' };
  var KIND_PRI = [4, 3, 0, 5, 1, 2]; // 점 색을 정할 때 앞선 것: 방류 > 문헌 > 조사 > 직접 > 표본 > 시민
  var D, KINDS, ui = {}, map, popup;
  var st = { g: 'fish', kind: '', q: '', f: {}, sel: -1, water: -1, ymin: 0, old: false, koff: {}, unlocked: null, shown: 60, pts: null,
    nq: '', nr: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 }, ny: 0, nshown: 80, nsite: -1, pass: '' };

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

  // 종 소개 글(data/posts.json). 글이 이 블로그에 올라간 종만 링크를 보입니다. on: new(시험 블로그), slowi(www.slowi.com)
  var POSTS = {};
  function aboutLink(id, name) {
    var isNew = /\.blogspot\.com$/.test(location.hostname), p = POSTS[id];
    if (!p || p.on.indexOf(isNew ? 'new' : 'slowi') < 0) return '';
    var text = LANG === 'ko' ? name + '에 대하여' : LANG === 'en' ? T('에 대하여') + ' ' + name : LANG === 'ja' ? name + T('에 대하여') : T('에 대하여') + ' ' + name;
    return '<a class="fw-note fw-about" href="' + esc((isNew ? '' : 'https://www.slowi.com') + p.path) + '">' + esc(text) + ' →</a>';
  }

  // ---------- 화면 틀 ----------
  function frame(root) {
    root.innerHTML =
      '<h1>' + T('민물고기 수초 분포 지도') + '</h1>' +
      '<p class="fw-lead">' + T('어느 하천의 어느 지점에 어떤 민물고기와 수초가 사는지, 조사 보고서·논문·관찰 기록을 모아 지점으로 보여 줍니다.') + '</p>' +
      '<div class="fw-body"><div class="fw-mapbox"><div class="fw-map"></div><div class="fw-busy">' + T('불러오는 중…') + '</div>' +
      '<div class="fw-top"><div class="fw-old"><span class="fw-sel"><label><span>' + T('시기') + '</span> <select></select></label>' +
      '<span class="fw-rng" hidden><input type="number" inputmode="numeric" min="1800" step="1" class="y0"> ' + T('년부터') + ' <input type="number" inputmode="numeric" min="1800" step="1" class="y1"> ' + T('년까지') + ' <button type="button" class="chip">' + T('보기') + '</button></span><label class="fw-kind"><span>' + T('종류') + '</span> <select><option value="">' + T('물고기와 수초') + '</option><option value="fish">' + T('물고기만') + '</option><option value="plants">' + T('수초만') + '</option></select></label></span><button type="button" class="fw-fold"><span></span><i></i></button></div><div class="fw-hint"></div></div></div><div class="fw-side"></div></div>' +
      '<div class="fw-foot"></div>';
    ui.map = $('.fw-map', root); ui.side = $('.fw-side', root); ui.busy = $('.fw-busy', root); ui.hint = $('.fw-hint', root); ui.foot = $('.fw-foot', root);
    ui.old = $('.fw-old', root); ui.box = $('.fw-mapbox', root);
    // 블로그 쪽 제목과 같은 제목이 두 번 나오지 않게(다른 언어에서는 블로그 제목 안에 숨은 한국어가 앞에 붙어 있음)
    var h1 = $('h1', root); Array.prototype.forEach.call(document.querySelectorAll('h1'), function (h) { var t = h.textContent.trim(); if (h !== h1 && (t === h1.textContent.trim() || t.indexOf('민물고기 수초 분포 지도') === 0)) h1.hidden = true; });
    $('.fw-kind select', root).onchange = function () { setKind(this.value); };
    // 고르기 칸 접고 펴기 (2026-12-26 mia). 처음에는 펼쳐 있고, 접으면 고른 값만 작게 보임. 같은 창에서는 접은 상태를 기억
    try { st.fold = sessionStorage.getItem('fw-fold') === '1'; } catch (e) {}
    $('.fw-fold', root).onclick = function () { st.fold = !st.fold; try { sessionStorage.setItem('fw-fold', st.fold ? '1' : ''); } catch (e) {} foldView(); };
    try { st.era = sessionStorage.getItem('fw-era') || 'new'; } catch (e) { st.era = 'new'; }
  }
  // 시기 고르기: 'new'(2000년 이후, 기본), 'all'(전체), 또는 D.eras 번호(연대). 해를 모르는 기록은 '전체 시기'와 '해 모름'에서만 보임
  function eraMenu() {
    var sel = $('select', ui.old);
    sel.innerHTML = '<option value="new">' + T('2000년 이후') + '</option><option value="all">' + T('전체 시기') + '</option><option value="range">' + T('해 정하기…') + '</option>' +
      D.eras.slice(1).map(function (e, i) { return '<option value="' + (i + 1) + '">' + T(e[2]) + '</option>'; }).reverse().join('') + '<option value="0">' + T('해 모름') + '</option>';
    var box = $('.fw-rng', ui.old), i0 = $('.y0', box), i1 = $('.y1', box), NOW = new Date().getFullYear();
    i0.max = i1.max = NOW;
    function showRange(on) { box.hidden = !on; var r = rng() || [2005, Math.min(2014, NOW)]; i0.value = r[0]; i1.value = r[1]; }
    function apply() { var a = Math.round(+i0.value), b = Math.round(+i1.value); if (!a || !b) return; if (a > b) { var t = a; a = b; b = t; } setEra('r' + a + '-' + b); }
    $('button', box).onclick = apply;
    i0.onkeydown = i1.onkeydown = function (e) { if (e.key === 'Enter') apply(); };
    sel.value = rng() ? 'range' : st.era; showRange(!!rng()); foldView();
    sel.onchange = function () { if (sel.value === 'range') { showRange(true); i0.focus(); return; } showRange(false); setEra(sel.value); };
  }
  function foldView() {
    var b = $('.fw-fold', ui.old), sel = $('select', ui.old), k = $('.fw-kind', ui.old), ks = $('select', k), r = rng(), o = sel.options[sel.selectedIndex];
    ui.box.classList.toggle('folded', !!st.fold);
    var now = (r ? r[0] + '–' + r[1] : o ? o.textContent : '') + (!k.hidden && ks.value ? ' · ' + ks.options[ks.selectedIndex].textContent : '');
    $('span', b).textContent = st.fold ? now : T('접기');
    b.setAttribute('aria-expanded', String(!st.fold)); b.setAttribute('aria-label', st.fold ? now + ' · ' + T('펼치기') : T('접기')); b.title = st.fold ? T('펼치기') : T('접기');
  }
  function setEra(v) {
    st.era = v; $('select', ui.old).value = rng() ? 'range' : v; try { sessionStorage.setItem('fw-era', v); } catch (e) {} foldView();
    drawSites(); if (st.pts) drawPts(); if (st.water >= 0) drawWater(st.water); if (popup) popup.remove();
    if (st.sel >= 0) eraChips();
  }
  function eraOf(y) { if (!y) return 0; for (var i = 1; i < D.eras.length; i++) if (y <= D.eras[i][1]) return i; return D.eras.length - 1; }
  // 'r2005-2014' 처럼 해를 직접 정한 시기 (2026-12-23)
  function rng() { var m = /^r(\d{3,4})-(\d{3,4})$/.exec(st.era || ''); return m ? [+m[1], +m[2]] : null; }
  // y1: 마지막 해, y0: 처음 해, ys: 기록이 있는 해들(있으면). 해를 모르는 기록은 '전체 시기'와 '해 모름'에서만 보임
  function eraOk(y1, y0, ys) {
    if (st.era === 'all') return true; if (!y1) return st.era === '0'; // 해를 모르는 기록은 '전체 시기'와 '해 모름'에서만 (2026-12-26 mia)
    if (st.era === 'new') return y1 >= (D.old || 2000); // 남북 똑같이 (2026-12-26 mia)
    var r = rng(); if (r) { ys = ys || [y0 || y1, y1]; for (var i = 0; i < ys.length; i++) if (ys[i] >= r[0] && ys[i] <= r[1]) return true; return false; }
    return eraOf(y1) === +st.era;
  }
  function ptOk(p) { return eraOk(p[4], p[3], p[10]); }
  function eraLabel() { var r = rng(); return r ? r[0] + '–' + r[1] : st.era === 'new' ? T('2000년 이후') : st.era === 'all' ? T('전체 시기') : T(D.eras[+st.era][2]); }
  // 강 이름까지만 아는 기록은 강(구간) 가운데 연한 동그라미 하나로 보임. 선으로 그리던 것은 뺌 (2026-12-26 mia)
  var SEG_KO = { all: '전체', up: '상류', mid: '중류', low: '하류' };
  function reachName(i) { var r = D.reaches[i]; return r[0] + ' ' + T(SEG_KO[r[1]]); }
  function siteFeats() {
    var f = [], flt = filterOn();
    D.sites.forEach(function (s, i) {
      if (flt) { var c = siteCount(i); if (c) push(s, i, c); return; }
      var r = rng();
      var n = st.era === 'all' ? s[2] : st.era === 'new' ? s[3] : r ? (D.ysets[D.sy[i]].some(function (y) { return y && y >= r[0] && y <= r[1]; }) ? s[2] : 0) : (s[4] & (1 << +st.era) ? s[2] : 0);
      if (n > 0) push(s, i, n);
    });
    function push(s, i, n) { f.push({ type: 'Feature', id: i, properties: { n: n, v: s[5] ? 1 : 0, la: s[0], lo: s[1] }, geometry: { type: 'Point', coordinates: [s[1] / 1000, s[0] / 1000] } }); }
    return { type: 'FeatureCollection', features: f };
  }
  // 지도 거르기: st.kind(물고기만·수초만)와 목록 위 단추(고유종·멸종위기·외래·북한·방류)를 지도의 점에도 적용 (2026-12-26 mia)
  function filterOn() { if (st.kind) return true; for (var k in st.f) if (st.f[k]) return true; return false; }
  function tagOk(s) { // 종에 붙은 갈래
    var t = ' ' + s.tag + ' ', f = st.f;
    return !((f.e && !/ E /.test(t)) || (f.d && !/ (I|II) /.test(t)) || (f.m && !/ M /.test(t)) || (f.a && !/ (A|X) /.test(t)));
  }
  function siteCount(i, one) { // 지점 i 에서 고른 조건에 맞는 종 수. 북한·방류는 기록마다 봄. one: 그 종 번호들을 돌려줌
    var a = D.ssp && D.ssp[i], seen = {}, n = 0; if (!a) return 0;
    for (var j = 0; j < a.length; j += 3) { var s = D.species[a[j]], ys = D.ysets[a[j + 1]], fl = a[j + 2];
      if (seen[a[j]] || (st.kind && s.g !== st.kind) || (st.f.kp && !(fl & 1)) || (st.f.rel && !(fl & 2)) || !tagOk(s) || !eraOk(ys[ys.length - 1], ys[0], ys)) continue;
      seen[a[j]] = 1; n++; }
    return one ? seen : n;
  }
  function needSsp() { return !filterOn() || D.ssp ? Promise.resolve() : (busy(true), getJSON('sitesp.json').then(function (x) { D.ssp = x; busy(false); })); }
  function drawSites(fit) {
    if (!map || !map.getSource('sites')) return Promise.resolve();
    return needSsp().then(function () {
      var F = siteFeats(); map.getSource('sites').setData(F); natDraw(); if (st.sel < 0 && st.water < 0) siteHint(F.features);
      if (fit && F.features.length && F.features.length < 3000) { var b = new maplibregl.LngLatBounds(); F.features.forEach(function (x) { b.extend(x.geometry.coordinates); }); map.fitBounds(b, { padding: 50, maxZoom: 9, duration: 600 }); }
    }).catch(function (e) { busy(false); console.error(e); });
  }
  // 거르기를 켰을 때 무엇을 보고 있는지와 몇 곳인지 알려 줌
  function siteHint(feats) {
    if (!filterOn()) { ui.hint.classList.toggle('need', false); ui.hint.textContent = T('지도에서 점을 누르면 그곳에 사는 종이 보입니다. 종을 고르면 그 종의 지점만 보입니다.'); ui.hint.style.display = 'block'; ui.hint.classList.add('intro'); return; }
    var names = CHIPS.filter(function (c) { return st.f[c[0]]; }).map(function (c) { return T(c[1]); }); if (st.kind) names.unshift(T(st.kind === 'fish' ? '물고기만' : '수초만'));
    var extra = st.f.d || st.f.rel ? (st.unlocked ? '' : T('멸종위기종 지점은 암호를 넣어야 보입니다.')) : '';
    if (!extra && st.era !== 'all') { var e = st.era; st.era = 'all'; var all = siteFeats().features.length; st.era = e; if (all > feats.length) extra = T('전체 시기') + ' ' + fmt(all); }
    var cntN = feats.length; if (st.f.d && st.natAll) { cntN = natFeats().features.length; extra = ''; } // 멸종위기종은 암호로 연 지점을 셈
    ui.hint.classList.toggle('need', !cntN);
    ui.hint.textContent = names.join(' · ') + ' — ' + eraLabel() + ' ' + fmt(cntN) + ' ' + T('지점') + (extra ? ' (' + extra + ')' : '');
    ui.hint.style.display = 'block'; ui.hint.classList.remove('intro');
  }
  function setKind(g) {
    st.kind = g; $('.fw-kind select', ui.old).value = g; foldView(); if (popup) popup.remove();
    if (g && st.g !== g && st.sel < 0 && st.water < 0) { st.g = g; st.shown = 60; listView(); return; }
    drawSites(); if (st.water >= 0) waterView(st.water);
  }
  var CHIPS = [['e', '고유종'], ['d', '멸종위기'], ['m', '천연기념물'], ['a', '외래·교란'], ['kp', '북한 기록'], ['rel', '방류 기록']];
  // 암호를 연 뒤에만: 멸종위기종 지점과 비공개 자료('private:')를 한꺼번에 지도와 말풍선에 보임 (2026-12-26 mia)
  // st.natAll: [위도, 경도, 종 번호, 점], st.nv: 고른 보기 {on: 잠긴 지점, pub: 공개 기록}
  function natInit() {
    var o = st.unlocked; if (!o || st.natAll) return;
    var A = [];
    Object.keys(o._nat || {}).forEach(function (id) { var s = D.byId[id]; if (s) o._nat[id].forEach(function (p) { A.push([p[0], p[1], s.i, p]); }); });
    D.species.forEach(function (s) { if (s.lock) (o[s.id] || []).forEach(function (p) { if (!p[8] || p[11]) A.push([p[0], p[1], s.i, p]); }); });
    st.natAll = A; st.nv = { on: true, pub: true };
  }
  function natOn(a) { var s = D.species[a[2]]; return st.nv.on && (!st.kind || s.g === st.kind) && tagOk(s) && (!st.f.kp || a[3][11] === 2) && (!st.f.rel || (a[3][6] & (1 << KINDS.indexOf('release')))) && ptOk(a[3]); }
  function natFeats() {
    var m = {}, f = [];
    if (st.natAll) st.natAll.forEach(function (a) { if (!natOn(a)) return; var k = a[0] + ',' + a[1], c = m[k] || (m[k] = { la: a[0], lo: a[1], sp: {}, p: 1 }); c.sp[a[2]] = 1; if (D.species[a[2]].g === 'fish') c.p = 0; });
    Object.keys(m).forEach(function (k) { var c = m[k]; f.push({ type: 'Feature', properties: { n: Object.keys(c.sp).length, p: c.p, la: c.la, lo: c.lo }, geometry: { type: 'Point', coordinates: [c.lo / 1000, c.la / 1000] } }); });
    return { type: 'FeatureCollection', features: f };
  }
  function natDraw() { natInit(); if (map && map.getSource('nat')) map.getSource('nat').setData(natFeats()); }
  function natBox() {
    var box = $('.fw-natall', ui.side); if (!box) return;
    if (!st.unlocked) { box.innerHTML = '<details class="fw-nat"><summary>' + T('멸종위기종 지점 (암호)') + '</summary>' + passBox('멸종위기종 지점은 암호를 넣어야 보입니다.') + '</details>'; wirePass(function () { natBox(); drawSites(); }); return; }
    natDraw(); if (!st.natAll) return;
    box.innerHTML = '<p class="fw-note" style="margin:14px 0 6px"><b>' + T('멸종위기종 지점') + '</b> · ' + T('암호로 연 비공개 자료') + '</p><div class="fw-chips">' +
      [['on', T('멸종위기종 지점') + ' ' + fmt(st.natAll.length)], ['pub', T('공개 기록')]].map(function (c) { return '<button class="chip" data-nv="' + c[0] + '" aria-pressed="' + st.nv[c[0]] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    Array.prototype.forEach.call(box.querySelectorAll('[data-nv]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-nv'); st.nv[k] = !st.nv[k]; b.setAttribute('aria-pressed', st.nv[k]); if (popup) popup.remove(); if (st.sel < 0 && st.water < 0) showSites(true); natDraw(); }; });
    if (st.sel < 0 && st.water < 0) showSites(true);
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
      bounds: [[124.0, 33.0], [131.0, 43.6]], fitBoundsOptions: { padding: 10 }, attributionControl: { compact: true }
      // 휴대폰에서도 한 손가락으로 지도를 움직임 (두 손가락 요구는 불편하다는 의견, 2026-12-23). 쪽 스크롤은 지도 밖 여백과 목록에서
    });
    map.addControl(new maplibregl.FullscreenControl({ container: ui.box }), 'top-right');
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
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, ['case', ['==', ['get', 'v'], 1], 7, 3.5], 13, ['case', ['==', ['get', 'v'], 1], 16, 7]],
          'circle-opacity': ['case', ['==', ['get', 'v'], 1], .35, 1], 'circle-stroke-color': ['case', ['==', ['get', 'v'], 1], '#7a5a1d', '#fff'], 'circle-stroke-width': 1 } });
      // 잠긴 지점(멸종위기종): 암호를 넣기 전에는 빈 자료
      map.addSource('nat', { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, cluster: true, clusterRadius: 34, clusterMaxZoom: 10 });
      map.addLayer({ id: 'nat-cl', type: 'circle', source: 'nat', filter: ['has', 'point_count'],
        paint: { 'circle-color': '#3f7f95', 'circle-opacity': .85, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5, 'circle-radius': ['step', ['get', 'point_count'], 10, 30, 14, 200, 18, 1000, 23] } });
      map.addLayer({ id: 'nat-cl-n', type: 'symbol', source: 'nat', filter: ['has', 'point_count'],
        layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 11, 'text-font': ['Noto Sans Regular'] }, paint: { 'text-color': '#fff' } });
      map.addLayer({ id: 'nat-pt', type: 'circle', source: 'nat', filter: ['!', ['has', 'point_count']],
        paint: { 'circle-color': ['case', ['==', ['get', 'p'], 1], '#2f7d32', '#3f7f95'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 3.5, 13, 7], 'circle-stroke-color': '#fff', 'circle-stroke-width': 1 } });
      // 고른 하천의 지점
      map.addSource('wsites', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'wsite', type: 'circle', source: 'wsites',
        paint: { 'circle-color': '#2b6f8f', 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 3.5, 13, 7.5], 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.2 } });
      // 고른 종
      map.addSource('pts', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'pts-vague', type: 'circle', source: 'pts', filter: ['>', ['get', 'v'], 0],
        paint: { 'circle-color': ['get', 'c'], 'circle-opacity': .2, 'circle-stroke-color': ['get', 'c'], 'circle-stroke-width': 1.2, 'circle-stroke-opacity': .85,
          'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 5, 7, 12, 40] } });
      map.addLayer({ id: 'pts', type: 'circle', source: 'pts', filter: ['==', ['get', 'v'], 0],
        paint: { 'circle-color': ['get', 'c'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 3.5, 10, 5.5, 14, 8],
          'circle-stroke-color': '#fff', 'circle-stroke-width': 1.3 } });
      // 말풍선이 가리키는 점
      map.addSource('pick', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'pick', type: 'circle', source: 'pick', paint: { 'circle-color': 'rgba(0,0,0,0)', 'circle-radius': 12, 'circle-stroke-color': '#a4472f', 'circle-stroke-width': 3 } });
      popup.on('close', function () { pick(null); });
      // 전국자연환경조사 지점 (그 칸에 들어갈 때만 보임)
      map.addSource('nes', { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, cluster: true, clusterRadius: 34, clusterMaxZoom: 9 });
      map.addLayer({ id: 'nes-cl', type: 'circle', source: 'nes', filter: ['has', 'point_count'], layout: { visibility: 'none' },
        paint: { 'circle-color': '#4f6b2f', 'circle-opacity': .8, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5,
          'circle-radius': ['step', ['get', 'point_count'], 12, 30, 16, 200, 21, 1000, 27] } });
      map.addLayer({ id: 'nes-cl-n', type: 'symbol', source: 'nes', filter: ['has', 'point_count'],
        layout: { visibility: 'none', 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 11, 'text-font': ['Noto Sans Regular'] }, paint: { 'text-color': '#fff' } });
      map.addLayer({ id: 'nes-pt', type: 'circle', source: 'nes', filter: ['!', ['has', 'point_count']], layout: { visibility: 'none' },
        paint: { 'circle-color': ['match', ['get', 'r'], 2, '#c8b083', 3, '#a07c3f', 4, '#6f8f4a', 6, '#a4503c', '#2f6f6a'],
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 3.5, 13, 7.5], 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.2 } });
      map.addSource('nes-sel', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'nes-sel', type: 'circle', source: 'nes-sel', layout: { visibility: 'none' },
        paint: { 'circle-color': 'rgba(0,0,0,0)', 'circle-radius': 13, 'circle-stroke-color': '#a4472f', 'circle-stroke-width': 3 } });
      ['nes-cl', 'nes-pt'].forEach(function (l) {
        map.on('mouseenter', l, function () { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', l, function () { map.getCanvas().style.cursor = ''; });
      });
      // 누르기: 바로 밑에 점이 없으면 손가락 너비 안에서 가장 가까운 점을 엽니다
      map.on('click', function (e) {
        var L = ['nes-pt', 'nes-cl', 'pts', 'wsite', 'nat-pt', 'site', 'nat-cl', 'cl'], p = e.point, f = map.queryRenderedFeatures(p, { layers: L })[0];
        if (!f) {
          var r = window.matchMedia && matchMedia('(pointer:coarse)').matches ? 16 : 3, best = r * r * 2;
          map.queryRenderedFeatures([[p.x - r, p.y - r], [p.x + r, p.y + r]], { layers: L }).forEach(function (x) { var q = map.project(x.geometry.coordinates), dd = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (dd < best) { best = dd; f = x; } });
        }
        if (!f) f = map.queryRenderedFeatures(p, { layers: ['pts-vague'] })[0];
        if (f) setTimeout(function () { openFeat(f); }, 0); // 먼저 열린 말풍선이 닫힌 뒤에
      });
      ['cl', 'site', 'nat-cl', 'nat-pt', 'wsite', 'pts', 'pts-vague'].forEach(function (l) {
        map.on('mouseenter', l, function () { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', l, function () { map.getCanvas().style.cursor = ''; });
      });
      // 휴대폰에서 지도 출처 띠가 아래를 가리지 않게 6초 뒤 접음 (i 단추로 다시 폄)
      if (narrow()) setTimeout(function () { var a = $('.maplibregl-ctrl-attrib', ui.map); if (a) { a.classList.remove('maplibregl-compact-show'); a.removeAttribute('open'); } }, 6000);
      busy(false); route();
    });
  }
  function openFeat(f) {
    var l = f.layer.id, c = f.geometry.coordinates;
    if (l === 'cl' || l === 'nes-cl' || l === 'nat-cl') map.getSource({ cl: 'sites', 'nes-cl': 'nes', 'nat-cl': 'nat' }[l]).getClusterExpansionZoom(f.properties.cluster_id).then(function (z) { map.easeTo({ center: c, zoom: z + .3 }); });
    else if (l === 'nes-pt') go('nes-site=' + f.properties.i);
    else if (l === 'pts' || l === 'pts-vague') ptPopup(f);
    else if (l === 'wsite' || st.sel < 0) sitePopup(f.properties.la ? [f.properties.lo / 1000, f.properties.la / 1000] : c); // 멀리서는 점 좌표가 뭉개지므로 원래 값으로
  }
  function pick(c) { if (map && map.getSource('pick')) map.getSource('pick').setData({ type: 'FeatureCollection', features: c ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c } }] : [] }); }
  function narrow() { return window.innerWidth <= 900; }
  // 좁은 화면에서는 목록에서 고른 것이 보이도록 지도까지 올라감
  function showMap() { if (narrow() && ui.box.getBoundingClientRect().top < -40) ui.box.scrollIntoView({ block: 'start' }); }
  // 전체 화면이면 끔 (자세한 내용은 지도 밖에 나오므로)
  function exitFull() { var b = $('.maplibregl-ctrl-shrink', ui.box); if (b) b.click(); return !!b; }
  function clearW() { if (map && map.getSource('wsites')) map.getSource('wsites').setData({ type: 'FeatureCollection', features: [] }); }
  function showSites(on) { ['cl', 'cl-n', 'site', 'nat-cl', 'nat-cl-n', 'nat-pt'].forEach(function (l) { if (map.getLayer(l)) map.setLayoutProperty(l, 'visibility', on && (/^nat/.test(l) || !st.nv || st.nv.pub) ? 'visible' : 'none'); }); }

  function kindOf(bits) { for (var i = 0; i < KIND_PRI.length; i++) if (bits & (1 << KIND_PRI[i])) return KINDS[KIND_PRI[i]]; return 'survey'; }
  function drawPts() {
    var s = D.species[st.sel], P = st.pts || [];
    var feats = [];
    P.forEach(function (p, i) {
      if (!ptOk(p)) return;
      var on = false; for (var b = 0; b < KINDS.length; b++) if ((p[6] & (1 << b)) && !st.koff[KINDS[b]]) on = true;
      if (!on) return;
      var k = kindOf(p[6]);
      feats.push({ type: 'Feature', properties: { i: i, c: KIND_COLOR[k], v: p[8] || 0 }, geometry: { type: 'Point', coordinates: [p[1] / 1000, p[0] / 1000] } });
    });
    map.getSource('pts').setData({ type: 'FeatureCollection', features: feats });
    ui.hint.classList.toggle('need', !!s && !feats.length);
    ui.hint.textContent = s ? spName(s) + ' · ' + fmt(feats.length) + ' ' + T('지점') + (!feats.length && P.length && st.era !== 'all' ? ' — ' + T('이 시기에는 기록이 없습니다. 지도 왼쪽 위에서 시기를 바꿔 보세요.') : '') : '';
    ui.hint.style.display = s ? 'block' : 'none'; ui.hint.classList.remove('intro');
    return feats;
  }
  function fitPts(feats) {
    if (!feats.length) return;
    var b = new maplibregl.LngLatBounds();
    var ex = feats.filter(function (f) { return !f.properties.v; }).length; // 정확한 지점이 절반이 안 되면(북한 종) 넓은 범위 기록까지 넣어 맞춤
    var ext = function (f) { b.extend(f.geometry.coordinates); };
    feats.forEach(function (f) { if (!f.properties.v || ex * 2 < feats.length) ext(f); });
    if (b.isEmpty()) feats.forEach(ext);
    map.fitBounds(b, { padding: 40, maxZoom: 12, duration: 600 });
  }
  function fitWater(w) {
    var b = D.wbox[w]; if (!b) return;
    map.fitBounds([[b[1] / 1000, b[0] / 1000], [b[3] / 1000, b[2] / 1000]], { padding: 50, maxZoom: 13, duration: 600 });
  }

  function srcLine(si) {
    var pl = ''; if (Array.isArray(si)) { pl = si[1]; si = si[0]; }
    var s = D.sources[si]; if (!s) return '';
    var t = esc(s[0]);
    if (s[2]) t = '<a href="' + esc(s[2]) + '" target="_blank" rel="noopener">' + t + '</a>';
    return t + (s[1] ? ' <span class="s">(' + esc(s[1]) + ')</span>' : '') + (pl ? '<div class="s">— ' + esc(pl) + '</div>' : '');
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
    var yr = p[3] && p[3] !== p[4] ? p[3] + '–' + p[4] : (p[4] || T('해 모름'));
    var h = '<h4>' + esc(spName(s)) + '</h4><div class="s">' + [p[2] >= 0 ? D.waters[p[2]] : '', p[9] || ''].filter(Boolean).map(esc).join(' · ') + '</div>' +
      '<div>' + yr + ' · ' + fmt(p[5]) + ' ' + T('기록') + ' · ' + kinds.join(', ') + '</div>' +
      (p[12] >= 0 ? '<div class="s">' + T('강 이름까지만 알려진 기록') + ' — ' + esc(reachName(p[12])) + '</div>' : p[8] ? '<div class="s">' + T('넓은 범위 기록(정확한 지점 아님)') + ' ±' + fmt(Math.round(p[8] / 1000)) + 'km</div>' : '') +
      '<div class="s" style="margin-top:6px">' + T('출처') + '</div><ul>' + p[7].map(function (si) { return '<li>' + srcLine(si) + '</li>'; }).join('') + '</ul>' +
      (p[8] ? '' : goLinks(lat, lon, (p[2] >= 0 ? D.waters[p[2]] : '') + ' ' + spName(s)));
    popup.setLngLat([p[1] / 1000, p[0] / 1000]).setHTML(h).addTo(map); popTop();
  }
  // 말풍선을 지도 안에 맞추고 맨 위부터 보이게
  function popTop() {
    var c = popup.getElement() && popup.getElement().querySelector('.maplibregl-popup-content'); if (!c) return;
    var H = ui.map.clientHeight, at = popup.getLngLat(); c.style.maxHeight = Math.max(160, Math.round(H * (narrow() ? .5 : .55))) + 'px'; c.scrollTop = 0; pick([at.lng, at.lat]);
    // 좁은 화면: 말풍선은 지도 아래쪽에 붙고(fw.css), 누른 점이 그 밑에 가리면 지도를 올림
    if (narrow()) { var y = map.project(at).y, free = H - c.offsetHeight - 30; if (y > free) map.panBy([0, y - Math.max(60, free / 2)], { duration: 300 }); }
  }
  // 지점 하나를 누르면: 1km 안 지점들의 종
  function sitePopup(c) {
    var lat = c[1], lon = c[0];
    var keys = {}; [-0.01, 0, 0.01].forEach(function (a) { [-0.012, 0, 0.012].forEach(function (o) { keys[Math.floor(lat + a) + '_' + Math.floor(lon + o)] = 1; }); });
    busy(true);
    Promise.all(Object.keys(keys).map(function (k) { return getJSON('at/' + k + '.json').catch(function () { return []; }); })).then(function (tiles) {
      busy(false);
      var here = {}, near = {}, wn = {}, wide = 0, srcs = {}, river = {};
      tiles.forEach(function (list) {
        list.forEach(function (s) {
          var dy = (s[0] / 1000 - lat) * 111, dx = (s[1] / 1000 - lon) * 88, d = Math.sqrt(dx * dx + dy * dy);
          if (d > 1) return;
          var exact = d < 0.06;
          if (s[4] && !exact) return; if (exact && s[4]) { if (s[5] >= 0) river[reachName(s[5])] = 1; else wide = Math.max(wide, s[4]); }
          if (exact && s[2] >= 0) wn[D.waters[s[2]]] = 1;
          s[3].forEach(function (x) { if (!eraOk(x[1], x[4], x[5]) || (st.kind && D.species[x[0]].g !== st.kind)) return; var o = exact ? here : near;
            if (exact) (x[7] || []).forEach(function (n) { (srcs[x[0]] = srcs[x[0]] || {})[n] = 1; }); if (!o[x[0]] || o[x[0]] < x[1]) o[x[0]] = x[1]; });
        });
      });
      Object.keys(here).forEach(function (k) { delete near[k]; });
      // 암호로 연 지점(멸종위기종): 같은 자리와 1km 안
      var nh = {}, nn = {}, np = {};
      if (st.natAll) st.natAll.forEach(function (a) { var dy = (a[0] / 1000 - lat) * 111, dx = (a[1] / 1000 - lon) * 88, d = Math.sqrt(dx * dx + dy * dy), p = a[3]; if (d > 1 || !natOn(a)) return; var o = d < .06 ? nh : nn;
        if (d < .06) { if (p[2] >= 0) wn[D.waters[p[2]]] = 1; if (p[9]) np[p[9]] = 1; } if (o[a[2]] == null || o[a[2]] < p[4]) o[a[2]] = p[4]; });
      Object.keys(nh).forEach(function (k) { delete nn[k]; });
      // 출처: 종 이름 뒤에 번호를 달고 아래에 한 번씩 적음 (2026-12-26 mia)
      var no = {}, cites = [];
      function refs(i, o) { if (o !== here) return ''; return Object.keys(srcs[i] || {}).map(function (n) { if (!no[n]) no[n] = cites.push(+n); return no[n]; }).sort(function (a, b) { return a - b; }).map(function (k) { return '[' + k + ']'; }).join(''); }
      function li(o, all) {
        return Object.keys(o).map(Number).sort(function (a, b) { return D.species[b].n - D.species[a].n; }).map(function (i) {
          var s = D.species[i]; return '<li><span class="sp" data-sp="' + s.id + '">' + esc(spName(s)) + '</span> <span class="s">' + (o[i] || '') + ' ' + refs(i, all) + '</span></li>';
        }).join('');
      }
      function grp(o) { // 물고기와 수초를 나눔
        return ['fish', 'plants'].map(function (g) { var x = {}; Object.keys(o).forEach(function (k) { if (D.species[k].g === g) x[k] = o[k]; }); var n = Object.keys(x).length;
          return n ? '<div class="s" style="margin-top:4px"><b>' + T(g === 'fish' ? '물고기' : '수초') + '</b> ' + n + '</div><ul>' + li(x, o) + '</ul>' : ''; }).join(''); }
      var rn = Object.keys(river).join(' · '), line = !!rn;
      var h = '<h4>' + esc(line ? rn : Object.keys(wn).join(', ') || T('이 지점에서 기록된 종')) + '</h4><div class="s">' + T('이 지점에서 기록된 종') + ' (' + Object.keys(Object.assign({}, here, nh)).length + ')</div>' + (line ? '<div class="s">' + T('강 이름까지만 알려진 기록') + '</div>' : '') + (wide ? '<div class="s">' + T('넓은 범위 기록(정확한 지점 아님)') + ' ±' + fmt(Math.round(wide / 1000)) + 'km</div>' : '') + grp(here) +
        (cites.length ? '<div class="s" style="margin-top:6px">' + T('출처') + '</div><ol style="margin:2px 0 0;padding-left:1.6em">' + cites.map(function (n) { return '<li>' + srcLine(n) + '</li>'; }).join('') + '</ol>' : '') +
        (Object.keys(near).length ? '<div class="s" style="margin-top:6px">' + T('1km 안') + ' (' + Object.keys(near).length + ')</div>' + grp(near) : '') +
        (Object.keys(nh).length || Object.keys(nn).length ? '<div class="s" style="margin-top:8px;padding-top:6px;border-top:1px solid #ccc"><b>' + T('멸종위기종 지점') + '</b>' + (Object.keys(np).length ? '<br>' + Object.keys(np).slice(0, 3).map(esc).join('<br>') : '') + '</div>' + grp(nh) + (Object.keys(nn).length ? '<div class="s" style="margin-top:4px">' + T('1km 안') + ' (' + Object.keys(nn).length + ')</div>' + grp(nn) : '') : '') +
        (wide || line ? '' : goLinks(lat.toFixed(4), lon.toFixed(4), Object.keys(wn)[0] || ''));
      popup.setLngLat(c).setHTML(h).addTo(map); popTop();
      Array.prototype.forEach.call(popup.getElement().querySelectorAll('[data-sp]'), function (a) { a.onclick = function () { popup.remove(); go('sp=' + a.getAttribute('data-sp')); }; });
    });
  }

  // ---------- 목록 화면 ----------
  function match(s) {
    if (s.g !== st.g) return false;
    var f = st.f; if (!tagOk(s)) return false;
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
    if (map && map.getSource('pts')) { map.getSource('pts').setData({ type: 'FeatureCollection', features: [] }); showSites(true); ui.old.querySelector('.fw-kind').hidden = false; foldView(); drawSites(); }
    var chips = CHIPS;
    ui.side.innerHTML =
      '<div class="fw-search"><input type="search" placeholder="' + esc(T('종 이름이나 하천 이름 (예: 쉬리, 내성천, 함포천)')) + '" value="' + esc(st.q) + '">' +
      '<div class="fw-seg"><button data-g="fish" aria-pressed="' + (st.g === 'fish') + '">' + T('물고기') + '</button><button data-g="plants" aria-pressed="' + (st.g === 'plants') + '">' + T('수초') + '</button><button data-g="nes" aria-pressed="false">' + T('전국자연환경조사') + '</button></div></div>' +
      '<div class="fw-chips">' + chips.map(function (c) { return '<button class="chip" data-f="' + c[0] + '" aria-pressed="' + !!st.f[c[0]] + '">' + T(c[1]) + '</button>'; }).join('') + '</div><div class="fw-natall"></div>' +
      '<div class="fw-wres"></div><div class="fw-head"><b></b><span></span></div><ul class="fw-list"></ul><button class="fw-more" hidden>' + T('더 보기') + '</button>';
    natBox();
    var inp = $('input', ui.side);
    inp.addEventListener('input', function () { st.q = inp.value.trim(); st.shown = 60; fill(); });
    Array.prototype.forEach.call(ui.side.querySelectorAll('[data-g]'), function (b) { b.onclick = function () {
      if (b.getAttribute('data-g') === 'nes') { go('nes' + (st.nq ? '=' + encodeURIComponent(st.nq) : '')); return; }
      st.g = b.getAttribute('data-g'); st.shown = 60; if (st.kind) { st.kind = st.g; $('.fw-kind select', ui.old).value = st.g; foldView(); if (popup) popup.remove(); } listView(); }; });
    Array.prototype.forEach.call(ui.side.querySelectorAll('[data-f]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-f'); st.f[k] = !st.f[k]; b.setAttribute('aria-pressed', !!st.f[k]); st.shown = 60; if (popup) popup.remove(); fill(); drawSites(st.f[k] && (k === 'kp' || k === 'rel')); }; });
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
    // 북한·방류를 고르면 그 기록 수로 세고 많은 것부터
    var cn = st.f.rel ? function (s) { return s.rel; } : st.f.kp ? function (s) { return s.kp; } : function (s) { return s.n; }, cl = st.f.rel ? T('방류') + ' ' : st.f.kp ? T('북한') + ' ' : '';
    var L = D.species.filter(match).sort(function (a, b) { return cn(b) - cn(a); });
    var heads = ui.side.querySelectorAll('.fw-head'), hd = heads[heads.length - 1];
    $('b', hd).textContent = st.g === 'fish' ? T('물고기') : T('수초'); $('span', hd).textContent = L.length + ' ' + T('종');
    var uls = ui.side.querySelectorAll('ul.fw-list'), ul = uls[uls.length - 1];
    ul.innerHTML = L.length ? L.slice(0, st.shown).map(function (s) {
      return '<li data-sp="' + s.id + '"><span class="nm"><b>' + esc(spName(s)) + '</b><i>' + esc(s.sci) + '</i><br>' + badges(s) + '</span><span class="ct">' + cl + fmt(cn(s)) + ' ' + T('기록') + '<br>' + (s.years[0] ? s.years[0] + '–' + s.years[1] : '') + '</span></li>';
    }).join('') : (W.length ? '' : '<li>' + T('찾는 것이 없습니다.') + '</li>');
    Array.prototype.forEach.call(ul.querySelectorAll('[data-sp]'), function (li) { li.onclick = function () { go('sp=' + li.getAttribute('data-sp')); }; });
    $('.fw-more', ui.side).hidden = L.length <= st.shown;
  }

  // ---------- 종 화면 ----------
  function spView(s) {
    clearW(); st.water = -1;
    st.sel = s.i; st.water = -1; st.pts = null; st.koff = {}; popup && popup.remove();
    showSites(false); ui.old.querySelector('.fw-kind').hidden = true; foldView();
    var locked = !!s.lock;
    // 비공개 자료(출처 'private:', 암호를 넣으면 보임)
    var NATA = { Pontederia_vaginalis: 'Pontederia_plantaginea' }, natU = s.nat && st.unlocked && st.unlocked._nat, natP = natU ? (natU[s.id] || []).concat(natU[NATA[s.id]] || []) : [], natN = natP.reduce(function (a, p) { return a + p[5]; }, 0);
    var sk = {}; Object.keys(s.kinds || {}).forEach(function (k) { sk[k] = s.kinds[k]; }); if (natN) sk.citizen = (sk.citizen || 0) + natN;
    var kinds = Object.keys(sk).sort(function (a, b) { return sk[b] - sk[a]; });
    ui.side.innerHTML =
      '<button class="fw-back">' + T('← 목록') + '</button>' +
      '<div class="fw-sp"><h2>' + esc(spName(s)) + '<i>' + esc(s.sci) + '</i></h2><div>' + badges(s) + ' ' + aboutLink(s.id, spName(s)) + '</div>' +
      '<div class="fw-stats"><span><b>' + fmt(s.n) + '</b>' + T('기록') + '</span><span><b>' + fmt(s.np) + '</b>' + T('지점') + '</span>' +
      (s.years[0] ? '<span><b>' + s.years[0] + '–' + s.years[1] + '</b></span>' : '') + (s.rel ? '<span><b>' + fmt(s.rel) + '</b>' + T('방류') + '</span>' : '') + '</div>' +
      (s.g === 'fish' ? '<p class="fw-note"><a href="#nes=' + encodeURIComponent(s.ko || s.sci) + '">' + T('전국자연환경조사에서 보기') + ' →</a></p>' : '') +
      (locked && !st.unlocked ? '<div class="fw-pass">' + T('정확한 지점은 암호를 넣어야 보입니다. 공개 화면에는 하천 이름만 보여 줍니다.') +
        '<label>' + T('암호') + ' <input type="password" autocapitalize="none" spellcheck="false" autocomplete="off"></label><button>' + T('보기') + '</button><span class="msg"></span></div>' : '') +
      (natN ? '<p class="fw-note">' + T('비공개 자료') + ' ' + fmt(natN) + ' ' + T('기록') + ' · ' + fmt(natP.length) + ' ' + T('지점') + ' (' + T('암호로 연 비공개 자료') + ')</p>' : '') +
      '<div class="fw-legend">' + kinds.map(function (k) { return '<span data-k="' + k + '"><i class="dot" style="background:' + KIND_COLOR[k] + '"></i>' + T(KIND_KO[k] || k) + ' ' + fmt(sk[k]) + '</span>'; }).join('') + '</div>' +
      '<div class="fw-eras"></div>' +
      '<div class="fw-head"><b>' + T('사는 하천') + '</b><span class="nw">' + s.waters.length + '</span></div><ul class="fw-list fw-wl"></ul><button class="fw-more" hidden>' + T('더 보기') + '</button>' +
      '<div class="fw-head" style="margin-top:14px"><b>' + T('출처') + '</b><span class="ns"></span></div><ul class="fw-list fw-src"></ul>' +
      '<p class="fw-note">' + T('방류 기록도 서식지로 보고 따로 표시합니다. 같은 곳·같은 해 기록은 하나로 묶었습니다.') + '</p></div>';
    $('.fw-back', ui.side).onclick = function () { go(''); };
    var wshown = 25;
    function wl() {
      var ul = $('.fw-wl', ui.side);
      ul.innerHTML = s.waters.slice(0, wshown).map(function (w) { return '<li data-w="' + w[0] + '"><span class="nm"><b>' + esc(D.waters[w[0]]) + '</b></span><span class="ct">' + fmt(w[1]) + ' ' + T('기록') + '</span></li>'; }).join('');
      Array.prototype.forEach.call(ul.querySelectorAll('[data-w]'), function (li) { li.onclick = function () { fitWater(+li.getAttribute('data-w')); showMap(); }; });
      var mb = ul.nextElementSibling; mb.hidden = s.waters.length <= wshown; mb.onclick = function () { wshown += 50; wl(); };
    }
    wl();
    Array.prototype.forEach.call(ui.side.querySelectorAll('[data-k]'), function (sp) {
      sp.onclick = function () { var k = sp.getAttribute('data-k'); st.koff[k] = !st.koff[k]; sp.classList.toggle('off', !!st.koff[k]); if (st.pts) drawPts(); };
    });
    if (locked && !st.unlocked) {
      var pin = $('.fw-pass input', ui.side), pb = $('.fw-pass button', ui.side);
      var tryOpen = function () { unlock(pin.value).then(function (ok) { if (ok) spView(s); else $('.fw-pass .msg', ui.side).textContent = T('암호가 맞지 않습니다.'); }); };
      pb.onclick = tryOpen; pin.onkeydown = function (e) { if (e.key === 'Enter') tryOpen(); };
      map.getSource('pts').setData({ type: 'FeatureCollection', features: [] });
      ui.hint.classList.toggle('need', true);
      ui.hint.textContent = spName(s) + ' · ' + T('정확한 지점은 암호를 넣어야 보입니다. 공개 화면에는 하천 이름만 보여 줍니다.'); ui.hint.style.display = 'block'; ui.hint.classList.remove('intro');
      if (s.waters[0]) { var b = null; s.waters.slice(0, 40).forEach(function (w) { var x = D.wbox[w[0]]; if (!x) return; b = b ? [Math.min(b[0], x[0]), Math.min(b[1], x[1]), Math.max(b[2], x[2]), Math.max(b[3], x[3])] : x.slice(); }); if (b) map.fitBounds([[b[1] / 1000, b[0] / 1000], [b[3] / 1000, b[2] / 1000]], { padding: 50, maxZoom: 10, duration: 600 }); }
      return;
    }
    busy(true);
    (locked ? Promise.resolve(st.unlocked[s.id] || []) : getJSON('sp/' + s.id + '.json').then(function (P) { return natP.length ? P.concat(natP) : P; })).then(function (P) {
      busy(false); if (st.sel !== s.i) return;
      st.pts = P; fitPts(drawPts()); eraChips();
      var cnt = {}; P.forEach(function (p) { p[7].forEach(function (si, j) { cnt[si] = (cnt[si] || 0) + (j === 0 ? p[5] : 0) + 1; }); });
      var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
      $('.fw-src', ui.side).innerHTML = top.slice(0, 40).map(function (si) { return '<li style="cursor:default"><span class="nm">' + srcLine(+si) + '</span></li>'; }).join('');
      $('.fw-head .ns', ui.side).textContent = top.length;
    }).catch(function (e) { busy(false); console.error(e); });
  }
  // 잠근 파일 하나 풀기 (틀리면 null)
  function decryptFile(name, pass) {
    if (!window.crypto || !crypto.subtle) return Promise.resolve(null);
    return getJSON(name).then(function (L) {
      var b64 = function (s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
      return crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']).then(function (k) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(L.salt), iterations: L.iter, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      }).then(function (key) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(L.iv) }, key, b64(L.data)); })
        .then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
    }).catch(function () { return null; });
  }
  function eraChips() {
    var box = $('.fw-eras', ui.side); if (!box || !st.pts) return;
    var c = {}; st.pts.forEach(function (p) { var e = eraOf(p[4]); c[e] = (c[e] || 0) + 1; });
    var nNew = st.pts.filter(function (p) { return p[4] >= (D.old || 2000); }).length;
    var r = rng(), items = (r ? [[st.era, eraLabel(), st.pts.filter(ptOk).length]] : []).concat([['new', T('2000년 이후'), nNew], ['all', T('전체 시기'), st.pts.length]]).concat(D.eras.map(function (e, i) { return [String(i), T(e[2]), c[i] || 0]; }).reverse().filter(function (x) { return x[2]; }));
    box.innerHTML = '<div class="fw-head" style="margin-top:6px"><b>' + T('시기별 지점') + '</b><span>' + '' + '</span></div><div class="fw-chips" style="margin-top:8px">' +
      items.map(function (x) { return '<button class="chip" data-era="' + x[0] + '" aria-pressed="' + (st.era === x[0]) + '">' + esc(x[1]) + ' ' + fmt(x[2]) + '</button>'; }).join('') + '</div>';
    Array.prototype.forEach.call(box.querySelectorAll('[data-era]'), function (b) { b.onclick = function () { setEra(b.getAttribute('data-era')); }; });
  }
  function unlock(pass) {
    return decryptFile('lock.json', pass).then(function (o) {
      if (!o) return false;
      st.unlocked = o; st.pass = pass; try { sessionStorage.setItem('fw-pass', pass); } catch (e) { }
      return openNesLock(pass).then(function () { return true; });
    });
  }
  // 암호 칸 (맞으면 then 을 부름)
  function passBox(msgKey) {
    return '<div class="fw-pass">' + T(msgKey) + '<label>' + T('암호') + ' <input type="password" autocapitalize="none" spellcheck="false" autocomplete="off"></label><button>' + T('보기') + '</button><span class="msg"></span></div>';
  }
  function wirePass(then) {
    var box = $('.fw-pass', ui.side); if (!box) return;
    var pin = $('input', box), pb = $('button', box);
    var tryOpen = function () { unlock(pin.value).then(function (ok) { if (ok) then(); else $('.msg', box).textContent = T('암호가 맞지 않습니다.'); }); };
    pb.onclick = tryOpen; pin.onkeydown = function (e) { if (e.key === 'Enter') tryOpen(); };
  }

  // ---------- 전국자연환경조사 (국립생태원 담수어류 2~5차 원자료, data/nes.json) ----------
  // 지점: [위도*1e5, 경도*1e5, [하천 번호], 주소, 도엽명, 조사지 코드, [조사]]  조사: [해, 날짜 YYYYMMDD 또는 '', 차수, [[종 번호, 개체수]], 어류 없음 1]
  var NES = null;
  function loadNes() {
    if (NES) return Promise.resolve(NES);
    busy(true);
    return getJSON('nes.json').then(function (n) {
      busy(false); NES = n;
      NES.locked = {}; NES.sp.forEach(function (s, i) { if (/(^|\s)(I|II)(\s|$)/.test(s[3])) NES.locked[i] = 1; });
      return (st.pass ? openNesLock(st.pass) : Promise.resolve()).then(function () { return NES; });
    });
  }
  function openNesLock(pass) {
    if (!NES || NES.unlocked) return Promise.resolve();
    return decryptFile('nes-lock.json', pass).then(function (L) {
      if (!L) return;
      NES.lock6 = L._r6 || []; delete L._r6;
      Object.keys(L).forEach(function (si) { var s = NES.sites[si]; L[si].forEach(function (x) { var v = s[6][x[0]]; v[3] = v[3].concat(x[1]).sort(function (a, b) { return b[1] - a[1]; }); }); });
      NES.unlocked = true;
    });
  }
  function nesLayers(on) {
    ['nes-cl', 'nes-cl-n', 'nes-pt', 'nes-sel'].forEach(function (l) { if (map && map.getLayer(l)) map.setLayoutProperty(l, 'visibility', on ? 'visible' : 'none'); });
    ui.old.style.display = on ? 'none' : '';
  }
  function nesRiv(s) { var n = s[2].map(function (r) { return NES.rivers[r]; }); if (s[7] && n.length > 1) { var m = n.pop(); return n.join(', ') + ' (' + T('지도') + ': ' + m + ')'; } return n.join(', '); }
  function nesDate(v) { return v[1] ? v[1].slice(0, 4) + '-' + v[1].slice(4, 6) + '-' + v[1].slice(6, 8) : String(v[0]); }
  function nesSpName(p) { return p[0] || p[1] || '?'; }
  // 찾는 말: 낱말마다 종 이름과 같으면 종으로, 하천 이름에 들면 하천으로, 아니면 종 이름 앞부분, 그것도 없으면 주소·도엽명으로 봅니다. 낱말끼리는 '그리고'
  function nesTerms(q) {
    return q.split(/\s+/).filter(Boolean).map(function (t) {
      var tl = t.toLowerCase(), sp = {}, n = 0, riv = {}, nr = 0;
      NES.sp.forEach(function (s, i) { if (s[0] === t || (s[1] && s[1].toLowerCase() === tl)) { sp[i] = 1; n++; } });
      if (n) return { t: t, sp: sp };
      var names = [t].concat((D.oldTo && D.oldTo[t]) || []);
      NES.rivers.forEach(function (r, i) { names.forEach(function (x) { if (r.indexOf(x) >= 0) { riv[i] = 1; nr++; } }); });
      if (!nr) NES.sp.forEach(function (s, i) { if ((s[0] && t.length >= 2 && s[0].indexOf(t) === 0) || (s[1] && tl.length >= 4 && s[1].toLowerCase().indexOf(tl) >= 0)) { sp[i] = 1; n++; } });
      if (!n && !nr) { var dbs = (D.species || []).filter(function (s) { return s.g === 'fish' && s.ko === t; })[0]; if (dbs) return { t: t, sp: {}, none: dbs }; }
      return n ? { t: t, sp: sp } : { t: t, riv: riv, via: (D.oldTo && D.oldTo[t]) || null };
    });
  }
  function nesFilter() {
    var terms = nesTerms(st.nq), spT = terms.filter(function (x) { return x.sp; }), plT = terms.filter(function (x) { return !x.sp; });
    var res = [], nsv = 0;
    NES.sites.forEach(function (s, i) {
      for (var k = 0; k < plT.length; k++) {
        var t = plT[k];
        if (!s[2].some(function (r) { return t.riv[r]; }) && (s[3] + ' ' + s[4] + ' ' + s[5]).indexOf(t.t) < 0) return;
      }
      var svs = [];
      s[6].forEach(function (v, j) {
        if (!st.nr[v[2]] || (st.ny && v[0] !== st.ny)) return;
        if (spT.length && !spT.every(function (t) { return v[3].some(function (x) { return t.sp[x[0]]; }); })) return;
        svs.push(j);
      });
      if (svs.length) { res.push([i, svs]); nsv += svs.length; }
    });
    return { terms: terms, spT: spT, plT: plT, res: res, nsv: nsv };
  }
  function nesView() {
    clearW(); st.sel = -1; st.water = -1; st.pts = null; popup && popup.remove();
    if (map.getSource('pts')) map.getSource('pts').setData({ type: 'FeatureCollection', features: [] });
    showSites(false); nesLayers(true);
    map.getSource('nes-sel').setData({ type: 'FeatureCollection', features: [] });
    var years = []; for (var y = 2025; y >= 1997; y--) years.push(y);
    var RC = { 2: '#c8b083', 3: '#a07c3f', 4: '#6f8f4a', 5: '#2f6f6a', 6: '#a4503c' };
    ui.side.innerHTML =
      '<div class="fw-search"><input type="search" placeholder="' + esc(T('하천·지명·종 이름 (예: 내성천, 영주, 쉬리)')) + '" value="' + esc(st.nq) + '">' +
      '<div class="fw-seg"><button data-g="fish" aria-pressed="false">' + T('물고기') + '</button><button data-g="plants" aria-pressed="false">' + T('수초') + '</button><button aria-pressed="true">' + T('전국자연환경조사') + '</button></div></div>' +
      '<p class="fw-note" style="margin-top:0">' + T('국립생태원 전국자연환경조사 담수어류 2~5차(1997~2023) 원자료를 그대로 보여 줍니다. 조사 지점마다 몇 년에 조사했고 그때 어떤 물고기가 몇 마리 잡혔는지 볼 수 있습니다.') + ' ' + T('6차 조사(2024~2028)는 2024·2025년 어류 유역 보고서 132건의 표를 지점마다 옮겼습니다. 위치는 보고서의 조사지점 지도에서 읽은 자리(오차 약 300m, 일부 1km)이고, 마릿수는 한 해 두 번 조사한 수를 더한 것입니다.') + '</p>' +
      '<p class="fw-note" style="margin:0 0 6px">' + T('점 색깔은 그 지점을 마지막으로 조사한 때(몇 차 조사)입니다.') + '</p>' +
      '<div class="fw-chips">' + NES.rounds.map(function (r) { return '<button class="chip" data-r="' + r[0] + '" aria-pressed="' + !!st.nr[r[0]] + '"><i class="dot" style="background:' + RC[r[0]] + ';width:9px;height:9px;margin-right:4px;vertical-align:0"></i>' + (LANG === 'ko' ? r[0] + '차 ' : 'R' + r[0] + ' ') + r[1] + '–' + r[2] + '</button>'; }).join('') + '</div>' +
      '<div class="fw-years"><select><option value="0">' + T('전체 연도') + '</option>' + years.map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join('') + '</select>' +
      '<button class="chip fw-csv" hidden>' + T('CSV 받기') + '</button></div>' +
      '<div class="fw-nsum"></div><div class="fw-head"><b>' + T('조사 지점') + '</b><span></span></div><ul class="fw-list fw-nl"></ul><button class="fw-more" hidden>' + T('더 보기') + '</button>' +
      '<p class="fw-note">' + T('종 이름이 db 목록에 없는 것(바닷물고기 등)도 원문대로 둡니다. 2차 조사는 조사 기간만 있어 날짜 대신 해를 적습니다.') + ' ' +
      (LANG === 'ko' ? '원자료 ' + fmt(NES.rows) + '줄, 이용허락범위 제한 없음. ' : fmt(NES.rows) + ' rows. ') + '<a href="' + esc(NES.url) + '" target="_blank" rel="noopener">' + esc(NES.cite) + '</a></p>';
    var inp = $('input', ui.side), timer;
    inp.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { st.nq = inp.value.trim(); st.nshown = 80; try { history.replaceState(null, '', '#nes' + (st.nq ? '=' + encodeURIComponent(st.nq) : '')); } catch (e) { } nesFill(true); }, 250); });
    Array.prototype.forEach.call(ui.side.querySelectorAll('[data-g]'), function (b) { b.onclick = function () { st.g = b.getAttribute('data-g'); go(''); }; });
    Array.prototype.forEach.call(ui.side.querySelectorAll('[data-r]'), function (b) { b.onclick = function () { var r = b.getAttribute('data-r'); st.nr[r] = st.nr[r] ? 0 : 1; b.setAttribute('aria-pressed', !!st.nr[r]); st.nshown = 80; nesFill(true); }; });
    var sel = $('.fw-years select', ui.side); sel.value = String(st.ny);
    sel.onchange = function () { st.ny = +sel.value; st.nshown = 80; nesFill(true); };
    $('.fw-more', ui.side).onclick = function () { st.nshown += 150; nesFill(false); };
    $('.fw-csv', ui.side).onclick = function () { if (NES.unlocked) nesCsv(nesFilter()); };
    nesFill(true);
  }
  // 6차 연차 보고서의 요약(지점 자료는 build-nes.mjs 가 유역 보고서에서 넣음) (db/fish/nes6.json). 멸종위기종 유역은 nes-lock.json 의 _r6
  function nes6Card(hidden) {
    if (!st.nr[6] || !NES.r6 || hidden || st.nq) return '';
    var rows = NES.r6.filter(function (y) { return !st.ny || st.ny === y.year; }); if (!rows.length) return '';
    return '<div class="fw-r6"><h3>' + T('6차 조사 결과 (보고서)') + '</h3>' + rows.map(function (y) {
      return '<p><b>' + y.year + '</b> · ' + y.sp + ' ' + T('종') + ' · ' + T('조사한 유역') + ' ' + y.units + '/' + y.all + '<br>' + T('유역마다 평균') + ' ' + y.avg + ' ' + T('종') + '<br>' +
        T('종이 많은 유역') + ': ' + y.top.map(function (t) { return esc(t[0]) + ' ' + t[1]; }).join(', ') + '<br><a href="' + esc(y.url) + '" target="_blank" rel="noopener">' + esc(y.cite) + '</a></p>';
    }).join('') + (NES.unlocked ? '<p><b>' + T('멸종위기종이 확인된 유역') + '</b></p><ul>' + (NES.lock6 || []).filter(function (x) { return !st.ny || st.ny === x[0]; }).map(function (x) { return '<li>' + x[0] + ' ' + esc(x[1]) + ': ' + esc(x[2]) + '</li>'; }).join('') + '</ul>'
      : passBox('멸종위기종이 확인된 유역은 암호를 넣어야 보입니다.')) + '</div>';
  }
  function nesFill(fit) {
    var F = nesFilter(), sum = $('.fw-nsum', ui.side);
    // 종을 찾았으면: 잡힌 조사 수, 지점 수, 잡힌 해
    $('.fw-csv', ui.side).hidden = !NES.unlocked; // 받기는 암호를 넣은 뒤에만 (2026-12-26 mia)
    var hidden = F.spT.some(function (t) { return Object.keys(t.sp).some(function (i) { return NES.locked[i]; }); }) && !NES.unlocked;
    sum.innerHTML = F.spT.map(function (t) {
      if (t.none) return '<div class="fw-pass" style="background:var(--soft);border-color:var(--line2)">' + esc(t.t) + ': ' + T('전국자연환경조사 공개 자료에 이 종의 기록이 없습니다. 공개 자료에는 멸종위기종이 대부분 빠져 있습니다.') + ' <a href="#sp=' + esc(t.none.id) + '">' + T('이 종의 지도') + ' →</a> ' + aboutLink(t.none.id, spName(t.none)) + '</div>';
      var ids = Object.keys(t.sp).map(Number), yrs = {}, nsv = 0, ns = 0;
      F.res.forEach(function (r) { var s = NES.sites[r[0]], hit = 0; r[1].forEach(function (j) { var v = s[6][j]; if (v[3].some(function (x) { return t.sp[x[0]]; })) { yrs[v[0]] = (yrs[v[0]] || 0) + 1; nsv++; hit = 1; } }); ns += hit; });
      var p = NES.sp[ids[0]], db = p && p[2] && D.byId[p[2]];
      return '<div class="fw-sp" style="margin:4px 0 10px"><h2 style="font-size:22px">' + esc(ids.length === 1 ? nesSpName(p) : t.t + '…') + (ids.length === 1 && p[1] ? '<i>' + esc(p[1]) + '</i>' : '') + '</h2>' +
        (db ? '<div>' + badges(db) + ' <a class="fw-note" href="#sp=' + esc(db.id) + '">' + T('이 종의 지도') + ' →</a> ' + aboutLink(db.id, spName(db)) + '</div>' : '') +
        (ids.length > 1 ? '<div class="fw-note">' + ids.map(function (i) { return esc(nesSpName(NES.sp[i])); }).join(', ') + '</div>' : '') +
        '<div class="fw-stats"><span><b>' + fmt(ns) + '</b>' + T('지점') + '</span><span><b>' + fmt(nsv) + '</b>' + T('조사') + (LANG === 'ko' ? '' : '') + '</span></div>' +
        '<div class="fw-note" style="margin:0">' + T('잡힌 해') + ': ' + (Object.keys(yrs).sort().map(function (y) { return y + '<span class="s">(' + yrs[y] + ')</span>'; }).join(' · ') || '—') + '</div></div>';
    }).join('') + (hidden ? passBox('멸종위기종 지점은 암호를 넣어야 보입니다.') : '') +
      F.plT.filter(function (t) { return t.via; }).map(function (t) { return '<div class="fw-note">' + T('옛 이름') + ' ' + esc(t.t) + ' → ' + esc(t.via.join(', ')) + '</div>'; }).join('');
    var r6 = nes6Card(hidden); if (r6) sum.insertAdjacentHTML('beforeend', r6);
    if (hidden || (r6 && !NES.unlocked)) wirePass(function () { nesFill(hidden); });
    // 목록: 하천 이름 순, 같은 하천은 최근 조사 순
    F.res.sort(function (a, b) {
      var A = NES.sites[a[0]], B = NES.sites[b[0]], ra = A[2].length ? NES.rivers[A[2][0]] : '\uffff', rb = B[2].length ? NES.rivers[B[2][0]] : '\uffff';
      return ra < rb ? -1 : ra > rb ? 1 : A[6][a[1][a[1].length - 1]][0] < B[6][b[1][b[1].length - 1]][0] ? 1 : -1;
    });
    $('.fw-head span', ui.side).textContent = fmt(F.res.length) + ' ' + T('지점') + ' · ' + fmt(F.nsv) + ' ' + T('조사');
    var ul = $('.fw-nl', ui.side);
    ul.innerHTML = F.res.length ? F.res.slice(0, st.nshown).map(function (r) {
      var s = NES.sites[r[0]], last = s[6][r[1][r[1].length - 1]];
      var yrs = r[1].map(function (j) { var v = s[6][j]; return v[0] + (LANG === 'ko' ? '(' + v[2] + '차)' : ''); }).join(' · ');
      return '<li data-ns="' + r[0] + '"><span class="nm"><b>' + esc(nesRiv(s) || '—') + '</b><i>' + esc(s[3] || s[4] || '') + '</i><br><span class="s" style="font-size:12.5px;color:var(--ink2)">' + yrs + '</span></span>' +
        '<span class="ct">' + (last[4] ? T('어류 없음') : last[3].length + ' ' + T('종')) + '<br>' + last[0] + '</span></li>';
    }).join('') : '<li>' + T('찾는 것이 없습니다.') + '</li>';
    Array.prototype.forEach.call(ul.querySelectorAll('[data-ns]'), function (li) { li.onclick = function () { go('nes-site=' + li.getAttribute('data-ns')); }; });
    $('.fw-more', ui.side).hidden = F.res.length <= st.nshown;
    // 지도: 점 색은 맞는 조사 중 마지막 차수
    var feats = F.res.map(function (r) { var s = NES.sites[r[0]]; return { type: 'Feature', properties: { i: r[0], r: s[6][r[1][r[1].length - 1]][2] }, geometry: { type: 'Point', coordinates: [s[1] / 1e5, s[0] / 1e5] } }; });
    map.getSource('nes').setData({ type: 'FeatureCollection', features: feats }); st.nesMap = true;
    ui.hint.classList.toggle('need', false);
    ui.hint.textContent = T('전국자연환경조사') + ' · ' + fmt(feats.length) + ' ' + T('지점'); ui.hint.style.display = 'block'; ui.hint.classList.remove('intro');
    if (fit && feats.length && st.nq) {
      var b = new maplibregl.LngLatBounds(); feats.forEach(function (f) { b.extend(f.geometry.coordinates); });
      map.fitBounds(b, { padding: 40, maxZoom: 12, duration: 600 });
    } else if (fit && !st.nq) map.fitBounds([[124.2, 33.0], [130.9, 38.9]], { padding: 10, duration: 600 });
  }
  // 6차 지점: 보고서의 주소·유역·조사한 날, 위치를 읽은 방법과 오차, 보고서 링크
  function nes6Note(x) {
    if (!x) return '';
    var d = x[3].split(' ').map(function (a) { return a.slice(0, 4) + '-' + a.slice(4, 6) + '-' + a.slice(6); }).join(', ');
    return '<div class="fw-note" style="margin:2px 0 6px">' + esc(x[0]) + '<br>' + esc(x[1]) + ' ' + T('유역') + ' · ' + T('지점') + ' ' + x[2] + '<br>' + d + ' (' + T('두 번 조사한 수를 더함') + ')<br>' + T('위치는 보고서 지도에서 읽음') + ' (' + T('오차') + ' ~' + (x[4] < 1000 ? x[4] + 'm' : x[4] / 1000 + 'km') + ') · <a href="https://library.mcee.go.kr/#/search/detail/' + x[5] + '" target="_blank" rel="noopener">' + T('유역 보고서 보기') + '</a></div>';
  }
  function nesSiteView(i) {
    var s = NES.sites[i]; if (!s) { go('nes'); return; }
    clearW(); st.sel = -1; st.water = -1; st.pts = null; popup && popup.remove(); showSites(false); nesLayers(true);
    if (map.getSource('pts')) map.getSource('pts').setData({ type: 'FeatureCollection', features: [] });
    if (!st.nesMap) nesFillMapOnly();
    var lat = s[0] / 1e5, lon = s[1] / 1e5;
    map.getSource('nes-sel').setData({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [lon, lat] } }] });
    map.easeTo({ center: [lon, lat], zoom: Math.max(map.getZoom(), 12), duration: 600 });
    var sv = s[6].slice().reverse();
    ui.side.innerHTML = '<button class="fw-back">' + T('← 전국자연환경조사') + '</button><div class="fw-sp"><h2>' + esc(nesRiv(s) || T('조사 지점')) + '</h2>' +
      '<div class="fw-note" style="margin:4px 0">' + [s[3], s[4] && (LANG === 'ko' ? '도엽 ' : '') + s[4], s[5]].filter(Boolean).map(esc).join(' · ') + '<br>' + lat.toFixed(5) + ', ' + lon.toFixed(5) + '</div>' +
      '<div class="fw-stats"><span><b>' + s[6].length + '</b>' + T('조사') + '</span><span>' + T('조사한 해') + ': ' + s[6].map(function (v) { return v[0]; }).filter(function (y, k, a) { return a.indexOf(y) === k; }).join(' · ') + '</span></div>' +
      '<div class="fw-go">' + goLinks(lat.toFixed(5), lon.toFixed(5), nesRiv(s)) + '</div>' +
      (!NES.unlocked ? passBox('멸종위기종 지점은 암호를 넣어야 보입니다.') : '') +
      sv.map(function (v) {
        return '<div class="fw-head" style="margin-top:14px"><b>' + nesDate(v) + '</b><span>' + (LANG === 'ko' ? v[2] + '차 조사 · ' : 'Round ' + v[2] + ' · ') + (v[4] && !v[3].length ? T('어류 없음') : v[3].length + ' ' + T('종')) + '</span></div>' + nes6Note(v[5]) + '<ul class="fw-list">' +
          (v[3].length ? v[3].map(function (x) {
            var p = NES.sp[x[0]], db = p[2] && D.byId[p[2]];
            return '<li' + (db ? ' data-sp="' + esc(db.id) + '"' : ' style="cursor:default"') + '><span class="nm"><b>' + esc(nesSpName(p)) + '</b>' + (p[1] ? '<i>' + esc(p[1]) + '</i>' : '') + (db ? '<br>' + badges(db) : '') + '</span><span class="ct">' + (x[1] ? fmt(x[1]) + (LANG === 'ko' ? '마리' : ' ' + T('마리')) : '') + '</span></li>';
          }).join('') : '<li style="cursor:default">' + T('어류가 잡히지 않았습니다.') + '</li>') + '</ul>';
      }).join('') +
      '<p class="fw-note"><a href="' + esc(NES.url) + '" target="_blank" rel="noopener">' + esc(NES.cite) + '</a> (' + esc(NES.license) + ')' + (s[6].some(function (v) { return v[5]; }) ? '. ' + T('6차는 유역 보고서') : '') + '</p></div>';
    $('.fw-back', ui.side).onclick = function () { go('nes' + (st.nq ? '=' + encodeURIComponent(st.nq) : '')); };
    Array.prototype.forEach.call(ui.side.querySelectorAll('[data-sp]'), function (li) { li.onclick = function () { go('sp=' + li.getAttribute('data-sp')); }; });
    if (!NES.unlocked) wirePass(function () { nesSiteView(i); });
    ui.hint.classList.toggle('need', false);
    ui.hint.textContent = (nesRiv(s) || T('조사 지점')) + ' · ' + s[6].length + ' ' + T('조사'); ui.hint.style.display = 'block'; ui.hint.classList.remove('intro');
  }
  // 지점 화면으로 바로 들어왔을 때 지도에 지점들을 그림
  function nesFillMapOnly() {
    var F = nesFilter(); st.nesMap = true;
    map.getSource('nes').setData({ type: 'FeatureCollection', features: F.res.map(function (r) { var s = NES.sites[r[0]]; return { type: 'Feature', properties: { i: r[0], r: s[6][r[1][r[1].length - 1]][2] }, geometry: { type: 'Point', coordinates: [s[1] / 1e5, s[0] / 1e5] } }; }) });
  }
  function nesCsv(F) {
    var q = function (x) { x = String(x == null ? '' : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    var L = ['위도,경도,하천,주소,도엽명,조사지코드,조사연도,조사일,차수,국명,학명,개체수,위치오차_m,보고서'];
    F.res.forEach(function (r) {
      var s = NES.sites[r[0]];
      r[1].forEach(function (j) {
        var v = s[6][j], base = [(s[0] / 1e5).toFixed(5), (s[1] / 1e5).toFixed(5), nesRiv(s), s[3], s[4], s[5], v[0], v[1] ? nesDate(v) : v[5] ? v[5][3] : '', v[2] + '차'], x6 = v[5] ? [v[5][4], v[5][1] + ' ' + v[5][2] + ' https://library.mcee.go.kr/#/search/detail/' + v[5][5]] : ['', ''];
        if (v[5]) base[3] = v[5][0];
        if (!v[3].length) L.push(base.concat([v[4] ? '어류 없음' : '', '', ''], x6).map(q).join(','));
        v[3].forEach(function (x) { var p = NES.sp[x[0]]; L.push(base.concat([p[0], p[1], x[1] || ''], x6).map(q).join(',')); });
      });
    });
    var a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + L.join('\r\n')], { type: 'text/csv;charset=utf-8' })), download: '전국자연환경조사_담수어류' + (st.nq ? '_' + st.nq.replace(/\s+/g, '_') : '') + (st.ny ? '_' + st.ny : '') + '.csv' });
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // ---------- 하천 화면 ----------
  function waterView(w) {
    st.sel = -1; st.water = w; st.pts = null; popup && popup.remove(); ui.old.querySelector('.fw-kind').hidden = false; foldView();
    map.getSource('pts').setData({ type: 'FeatureCollection', features: [] }); showSites(false); clearW();
    var name = D.waters[w], al = D.alias[name];
    drawWater(w);
    var L = (D.wSp[w] || []).slice().sort(function (a, b) { return b[1] - a[1]; });
    ui.side.innerHTML = '<button class="fw-back">' + T('← 목록') + '</button><div class="fw-sp"><h2>' + esc(name) + '</h2>' +
      (al ? '<div class="fw-note">' + T('옛 이름') + ': ' + esc(al.old.join(', ')) + (al.where ? ' · ' + esc(al.where) : '') + (al.when ? ' · ' + esc(al.when) : '') + '</div>' : '') +
      '<p class="fw-note"><a href="#nes=' + encodeURIComponent(name) + '">' + T('전국자연환경조사에서 보기') + ' →</a></p>' +
      ['fish', 'plants'].filter(function (g) { return !st.kind || g === st.kind; }).map(function (g) {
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
      tiles.forEach(function (list) { list.forEach(function (s) { if (s[2] !== w) return; if (!s[3].some(function (x) { return eraOk(x[1], x[4], x[5]) && (!st.kind || D.species[x[0]].g === st.kind); })) return;
        f.push({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [s[1] / 1000, s[0] / 1000] } }); }); });
      map.getSource('wsites').setData({ type: 'FeatureCollection', features: f });
      ui.hint.classList.toggle('need', !f.length);
      ui.hint.textContent = D.waters[w] + ' · ' + fmt(f.length) + ' ' + T('지점') + (f.length ? '' : ' — ' + T('이 하천의 지점은 멸종위기종 기록뿐이거나 고른 시기에 기록이 없습니다.'));
      ui.hint.style.display = 'block'; ui.hint.classList.remove('intro');
    });
  }

  // ---------- 주소 (#sp=학명, #w=하천) ----------
  var isList = function (h) { return !/^(sp|w|nes-site)=/.test(h); }, pos = {}, last = null; // pos: 목록마다 보던 높이
  function go(h) {
    var cur = location.hash.slice(1); if (isList(cur) && !isList(h)) pos[cur] = window.pageYOffset;
    var f = function () { if (location.hash.slice(1) === h) route(); else location.hash = h; };
    if (exitFull()) setTimeout(f, 350); else f();
  }
  // 화면을 바꾼 뒤 보일 자리: 목록으로 돌아오면 보던 높이로, 좁은 화면에서 종·하천·지점을 열면 지도로
  function settle(h) {
    var back = last !== null && !isList(last) && isList(h); last = h;
    if (back && pos[h] != null) { window.scrollTo(0, pos[h]); return; }
    if (narrow() && !isList(h)) { showMap(); return; }
    if (h && ui.side.getBoundingClientRect().top < 0) ui.side.scrollIntoView({ block: 'start' });
  }
  function route() {
    // 지도가 다 뜨기 전에 종·하천을 누르면 기다렸다가(지도 load 때 다시 부름) 엽니다
    if (!map || !map.getSource('nes-sel')) { busy(true); return; }
    var h = location.hash.slice(1), m;
    var isNes = /^nes(-site)?(=|$)/.test(h);
    nesLayers(isNes);
    if (isNes) {
      loadNes().then(function () {
        if ((m = /^nes-site=(\d+)$/.exec(h))) nesSiteView(+m[1]);
        else { var q = h.slice(4); try { q = decodeURIComponent(q); } catch (e) { } if (q !== st.nq) { st.nq = q; st.nshown = 80; } nesView(); }
        settle(h);
      }).catch(function (e) { busy(false); ui.side.textContent = 'error: ' + e.message; });
      return;
    }
    if ((m = /^sp=(.+)$/.exec(h)) && D.byId[decodeURIComponent(m[1])]) { var s = D.byId[decodeURIComponent(m[1])]; st.g = s.g; spView(s); }
    else if ((m = /^w=(.+)$/.exec(h)) && D.wByName[decodeURIComponent(m[1])] != null) waterView(D.wByName[decodeURIComponent(m[1])]);
    else listView();
    settle(h);
  }

  function foot() {
    ui.foot.innerHTML = (LANG === 'ko' ?
      '자료: 국립생태원 전국자연환경조사, 국립환경과학원 생물측정망, GBIF(네이처링·국립생물자원관·국립중앙과학관 등), iNaturalist, 논문·보고서, 방류 기사. 기록마다 출처와 이용 조건을 적었습니다. ' +
      '비상업 조건(CC BY-NC) 자료가 들어 있어 이 페이지는 광고 없이 운영합니다. 지도: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> 기여자, <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>. <a href="https://mylalaland.github.io/freshwater-map/posts/credits.html" target="_blank" rel="noopener">자연 글의 사진을 찍은 분들</a>. 자료 정리일 ' + esc(D.made) + '.' :
      'Data: National Institute of Ecology, NIER biological monitoring, GBIF, iNaturalist, papers and reports. Each record keeps its source and licence. Non-commercial (CC BY-NC) data is included, so this page carries no ads. Map © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>. <a href="https://mylalaland.github.io/freshwater-map/posts/credits.html" target="_blank" rel="noopener">Photo credits</a>. Updated ' + esc(D.made) + '.');
  }

  function start() {
    var root = document.getElementById('fw'); if (!root) return;
    frame(root);
    busy(true);
    getJSON('index.json').then(function (d) { D = d; return Promise.all([d, getJSON('posts.json').catch(function () { return {}; })]); }).then(function (r) {
      var d = r[0]; POSTS = r[1];
      D = d; if (!D.eras) D.eras = [[0, 0, '해 모름']]; prepare(); foot(); eraMenu(); busy(false);
      var saved = ''; try { saved = sessionStorage.getItem('fw-pass') || ''; } catch (e) { }
      (saved ? unlock(saved) : Promise.resolve()).then(function () {
        initMap();
        window.addEventListener('hashchange', route);
      });
    }).catch(function (e) { busy(false); ui.side.textContent = 'error: ' + e.message; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
