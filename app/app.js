/* PLĐC Ôn thi (web). Dữ liệu tĩnh, tiến độ lưu trong localStorage của trình duyệt. */
'use strict';

const APP_VERSION = '1.6.0';
const STORE_KEY = 'pldc_onthi_progress_v1';
const THEORY_CACHE = 'pldc-theory-v2';
const THEORY_REV = '2';
const PDF_URL = 'assets/PLDC_LyThuyet.pdf';
const pdfLink = (label) => `<a class="btn sm" href="${PDF_URL}" download="PLDC_LyThuyet.pdf" target="_blank" rel="noopener">${label}</a>`;
const theoryImg = (i) => `assets/theory/p${String(i).padStart(3, '0')}.jpg?v=${THEORY_REV}`;

// Chủ đề xếp theo sườn ôn tập 4 chương; cuối cùng là các phần ngoài sườn. Sao = mức trọng tâm.
const CHAPTERS = [
  ['C1', 'Chương 1. Nhà nước và Pháp luật', 3],
  ['C2', 'Chương 2. Luật Hình sự', 0],
  ['C3', 'Chương 3. Luật Dân sự', 0],
  ['C4', 'Chương 4. Luật Lao động', 0],
  ['CX', 'Ngoài sườn ôn tập', 0],
];
const TOPICS = [
  ['NN1', 'Nguồn gốc nhà nước', 'C1', 0],
  ['NN2', 'Khái niệm, bản chất, đặc trưng nhà nước', 'C1', 0],
  ['NN3', 'Bộ máy nhà nước CHXHCN Việt Nam', 'C1', 3],
  ['PL1', 'Nguồn gốc, khái niệm, bản chất pháp luật', 'C1', 0],
  ['PL2', 'Thuộc tính của pháp luật', 'C1', 0],
  ['PL3', 'Hình thức pháp luật', 'C1', 0],
  ['PL4', 'Cơ cấu quy phạm pháp luật', 'C1', 1],
  ['PL5', 'Hệ thống văn bản quy phạm pháp luật', 'C1', 0],
  ['HS1', 'Khái niệm tội phạm', 'C2', 0],
  ['HS2', 'Dấu hiệu tội phạm, đặc biệt là lỗi', 'C2', 3],
  ['HS3', 'Phân loại tội phạm', 'C2', 0],
  ['HS4', 'Các giai đoạn thực hiện tội phạm', 'C2', 0],
  ['HS5', 'Tuổi và năng lực trách nhiệm hình sự', 'C2', 1],
  ['HS6', 'Hình phạt (cá nhân, pháp nhân thương mại)', 'C2', 0],
  ['HS7', 'Tổng hợp hình phạt và án treo', 'C2', 3],
  ['HS8', 'Thời hiệu, miễn TNHS, xóa án tích', 'C2', 0],
  ['DS1', 'Đối tượng và phương pháp điều chỉnh', 'C3', 0],
  ['DS2', 'Chủ thể: cá nhân', 'C3', 3],
  ['DS3', 'Chủ thể: pháp nhân và chủ thể khác', 'C3', 0],
  ['DS4', 'Tài sản', 'C3', 1],
  ['DS5', 'Quyền đòi lại tài sản', 'C3', 1],
  ['DS6', 'Giao dịch, hợp đồng, bồi thường ngoài hợp đồng', 'C3', 0],
  ['TK1', 'Thừa kế: lý thuyết (cả tài sản vợ chồng)', 'C3', 3],
  ['TK2', 'Thừa kế: bài tập chia di sản', 'C3', 3],
  ['LD1', 'Chủ thể quan hệ lao động', 'C4', 0],
  ['LD2', 'Thử việc', 'C4', 0],
  ['LD3', 'Học nghề, tập nghề, đào tạo nghề', 'C4', 0],
  ['LD4', 'Hợp đồng lao động', 'C4', 0],
  ['LD5', 'Chấm dứt hợp đồng lao động', 'C4', 0],
  ['LD6', 'Kỷ luật lao động', 'C4', 1],
  ['LD7', 'Thời giờ làm việc, tiền lương, thỏa ước', 'C4', 0],
  ['XNN', 'Nhà nước, pháp luật: chức năng, kiểu, hình thức nhà nước, vi phạm pháp luật', 'CX', 0],
  ['XHS', 'Hình sự: giảm thời hạn chấp hành án', 'CX', 0],
  ['XTT', 'Tố tụng hình sự, dân sự, hành chính', 'CX', 0],
  ['XHN', 'Hôn nhân và gia đình', 'CX', 0],
  ['XHC', 'Pháp luật hành chính', 'CX', 0],
  ['XKD', 'Doanh nghiệp, đất đai, môi trường, quốc tế', 'CX', 0],
  ['XNM', 'Nhập môn môn học', 'CX', 0],
];
const TOPIC_NAME = Object.fromEntries(TOPICS.map(([c, nm]) => [c, nm]));
const TOPIC_CHAP = Object.fromEntries(TOPICS.map(([c, , ch]) => [c, ch]));
const CHAP_NAME = Object.fromEntries(CHAPTERS.map(([c, nm]) => [c, nm]));
const stars = (k) => (k ? `<span class="star" title="Mức trọng tâm">${'★'.repeat(k)}</span>` : '');
const TF_OPTS = [['Đ', 'Đúng'], ['S', 'Sai']];
const KIND_TXT = { mcq: 'Trắc nghiệm', tf: 'Nhận định Đúng/Sai', essay: 'Tự luận, bài tập' };

const now = () => Math.floor(Date.now() / 1000);
const clone = (o) => JSON.parse(JSON.stringify(o));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const pad2 = (n) => String(n).padStart(2, '0');
function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
}
function fmtDate(ts) {
  const d = new Date(ts * 1000);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

let toastTimer = null;
function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('hide');
  t.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.classList.add('hide'), 260); }, ms);
}

/* ------------------------------------------------------------------ dữ liệu */
const Bank = {
  items: [], byN: {}, objective: [],
  load(data) {
    this.items = data;
    this.byN = {};
    for (const q of data) this.byN[q.n] = q;
    this.objective = data.filter((q) => q.kind !== 'essay').map((q) => q.n);
    this.review = data.filter((q) => q.ask || (q.diff && q.diff.length)).map((q) => q.n);
  },
  get(n) { return this.byN[n]; },
  // topic: 'all', mã chủ đề (NN3...) hoặc 'ch:C1' cho cả chương
  topicNs(topic) {
    const ch = topic.startsWith('ch:') ? topic.slice(3) : null;
    return this.items.filter((q) => topic === 'all' || (ch ? TOPIC_CHAP[q.topic] === ch : q.topic === topic)).map((q) => q.n);
  },
};
const correctSet = (q) => [...(q.ans || [])].sort();
function reviewWhy(q) {
  const r = [];
  if (q.askWhy) r.push(q.askWhy);
  if (q.diff && q.diff.length) r.push(q.diff.map(([a, b]) => `${a} chọn “${b}”`).join('; ') + `, khác đáp án ${ansLabel(q, correctSet(q))} đang dùng.`);
  const t = r.join(' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const isCorrect = (q, chosen) => JSON.stringify([...(chosen || [])].sort()) === JSON.stringify(correctSet(q));
const optsOf = (q) => (q.kind === 'tf' ? TF_OPTS : q.opts);
function ansLabel(q, keys) {
  if (q.kind === 'tf') return keys.map((k) => (k === 'Đ' ? 'Đúng' : 'Sai')).join(', ');
  return keys.map((k) => (k === 'X' ? 'Không phương án nào đúng' : k)).join(', ');
}

/* ------------------------------------------------------------------ tiến độ (cùng cấu trúc với progress.json của app desktop) */
const DEFAULT = {
  version: 1,
  settings: { mode: 'instant', scale: 1.0, theoryPage: 1, theoryZoom: 1.0, theme: 'jarvis' },
  attempts: {}, bookmarks: {}, wrong: {}, sessions: {}, history: [],
};
const Store = {
  data: clone(DEFAULT),
  load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) this.adopt(JSON.parse(raw));
    } catch (e) { console.warn('progress load', e); }
  },
  adopt(loaded) {
    const d = clone(DEFAULT);
    for (const k of Object.keys(loaded || {})) d[k] = loaded[k];
    d.settings = Object.assign({}, DEFAULT.settings, (loaded && loaded.settings) || {});
    for (const k of ['attempts', 'bookmarks', 'wrong', 'sessions']) if (!d[k] || typeof d[k] !== 'object') d[k] = {};
    if (!Array.isArray(d.history)) d.history = [];
    this.data = d;
  },
  save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(this.data)); }
    catch (e) { toast('Không lưu được tiến độ. Safari đang ở chế độ riêng tư hoặc bộ nhớ đầy.', 4000); }
    updateCounts();
  },
  get settings() { return this.data.settings; },
  isBookmarked(n) { return String(n) in this.data.bookmarks; },
  setBookmark(n, on, reason = 'tay') {
    const b = this.data.bookmarks;
    if (on) { if (!b[String(n)]) b[String(n)] = { ts: now(), reason }; }
    else delete b[String(n)];
  },
  bookmarks() { return Object.entries(this.data.bookmarks).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0)).map(([k]) => +k).filter((n) => Bank.get(n)); },
  wrongList() { return Object.entries(this.data.wrong).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0)).map(([k]) => +k).filter((n) => Bank.get(n)); },
  removeWrong(n) { delete this.data.wrong[String(n)]; },
  record(n, ok) {
    const k = String(n);
    const a = this.data.attempts[k] || (this.data.attempts[k] = { seen: 0, correct: 0, wrong: 0, last: null });
    a.seen += 1; a[ok ? 'correct' : 'wrong'] += 1; a.last = !!ok; a.ts = now();
    if (!ok) {
      const w = this.data.wrong[k] || (this.data.wrong[k] = { count: 0 });
      w.count = (w.count || 0) + 1; w.ts = now(); w.fixed = false;
      this.setBookmark(n, true, 'sai');
    } else if (this.data.wrong[k]) this.data.wrong[k].fixed = true;
  },
  session(key) { return this.data.sessions[key]; },
  newSession(key, title, kind, qids, mode) {
    const s = { key, title, kind, qids: [...qids], answers: {}, revealed: [], idx: 0, mode, submitted: false, started: now(), elapsed: 0 };
    this.data.sessions[key] = s;
    return s;
  },
  resetAll() {
    const keep = Object.assign({}, this.data.settings);
    this.data = clone(DEFAULT);
    Object.assign(this.data.settings, keep);
    delete this.data.settings.lastSession;
    this.save();
  },
};

function makeExam(total = 40) {
  const pools = {};
  for (const n of Bank.objective) (pools[TOPIC_CHAP[Bank.get(n).topic]] ||= []).push(n);
  const size = Object.values(pools).reduce((a, v) => a + v.length, 0);
  const quota = {}, take = {};
  for (const [t, v] of Object.entries(pools)) { quota[t] = (total * v.length) / size; take[t] = Math.floor(quota[t]); }
  let rest = total - Object.values(take).reduce((a, b) => a + b, 0);
  Object.keys(quota).sort((a, b) => (quota[b] - take[b]) - (quota[a] - take[a])).slice(0, rest).forEach((t) => take[t]++);
  const picked = [];
  for (const [t] of CHAPTERS) {
    if (!pools[t] || !take[t]) continue;
    const arr = [...pools[t]];
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    picked.push(...arr.slice(0, take[t]).sort((a, b) => a - b));
  }
  return picked;
}

/* ------------------------------------------------------------------ điều hướng */
const App = { route: 'home', session: null, theory: null, cheat: '', theoryLoaded: false };

function go(route) {
  if (location.hash !== '#' + route) location.hash = route;
  else render();
}
window.addEventListener('hashchange', () => render());

function updateCounts() {
  const bm = $('#cnt-bm'), wr = $('#cnt-wr');
  if (bm) bm.textContent = Store.bookmarks().length || '';
  if (wr) wr.textContent = Store.wrongList().length || '';
  const rv = $('#cnt-rv'); if (rv) rv.textContent = Bank.review.length || '';
}

function render() {
  const r = (location.hash || '#home').slice(1) || 'home';
  App.route = ['home', 'quiz', 'bookmark', 'wrong', 'review', 'theory', 'cheat'].includes(r) ? r : 'home';
  $$('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.r === App.route));
  closeOverlay();
  const main = $('#main');
  main.classList.toggle('quizmode', App.route === 'quiz' && !!App.session);
  if (App.route !== 'theory' && thObserver) { thObserver.disconnect(); thObserver = null; }
  ({ home: renderHome, quiz: renderQuiz, bookmark: () => renderList('bookmark'), wrong: () => renderList('wrong'), review: renderReview, theory: renderTheory, cheat: renderCheat })[App.route]();
  updateCounts();
}

/* ------------------------------------------------------------------ bảng điều khiển */
function ringSvg(v) {
  const r = 70, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 170 170"><circle cx="85" cy="85" r="${r}" fill="none" style="stroke:var(--ring-track)" stroke-width="10"/>
    <circle cx="85" cy="85" r="${r}" fill="none" style="stroke:var(--accent);filter:drop-shadow(0 0 6px rgba(var(--glow-rgb),var(--glow-k)))" stroke-width="10" stroke-linecap="round"
      stroke-dasharray="${c * v} ${c}"/>
    <circle cx="85" cy="85" r="54" fill="none" style="stroke:var(--line)" stroke-width="1" stroke-dasharray="3 5"/></svg>`;
}

function renderHome() {
  const st = Store, att = st.data.attempts, N = Bank.items.length;
  const done = Object.keys(att).filter((k) => Bank.get(+k)).length;
  const rightNow = Object.entries(att).filter(([k, a]) => Bank.get(+k) && a.last).length;
  let totC = 0, totA = 0;
  for (const a of Object.values(att)) { totC += a.correct || 0; totA += a.seen || 0; }
  const hist = st.data.history;
  const avg = hist.length ? (hist.reduce((s, x) => s + (10 * x.ok) / x.total, 0) / hist.length).toFixed(1) : '–';
  const rv = st.session('review:all');
  const ex = st.session('exam');
  const exOpen = ex && !ex.submitted;
  const mode = st.settings.mode;

  const topicRow = (code, name, k, cls = '') => {
    const ns = Bank.topicNs(code);
    const dn = ns.filter((n) => att[String(n)]).length;
    const okn = ns.filter((n) => att[String(n)] && att[String(n)].last).length;
    const s = st.session('review:' + code);
    return `<div class="trow${cls}"><div class="nm">${esc(name)}${stars(k)}</div>
      <div class="bar"><i style="width:${ns.length ? (100 * dn) / ns.length : 0}%"></i></div>
      <div class="muted small">${dn}/${ns.length} · nắm ${okn}</div>
      <button class="btn sm ghost" data-topic="${code}">${s ? 'Tiếp tục' : 'Ôn'} ›</button></div>`;
  };
  let topicRows = '';
  for (const [ch, chName, chK] of CHAPTERS) {
    const rows = TOPICS.filter(([c, , tch]) => tch === ch && Bank.topicNs(c).length).map(([c, nm, , k]) => topicRow(c, nm, k)).join('');
    if (!rows) continue;
    topicRows += `<div class="chap">${topicRow('ch:' + ch, chName, chK, ' chead')}<div class="card topics">${rows}</div></div>`;
  }

  $('#main').innerHTML = `
  <h1 class="t">Bảng điều khiển</h1>
  <div class="muted">Pháp luật Việt Nam đại cương (SP1007) · ${N} câu · luật cập nhật đến 12/2026</div>
  <div class="dash-top">
    <div class="ringbox">${ringSvg(N ? rightNow / N : 0)}<div class="lbl"><b>${N ? Math.round((100 * rightNow) / N) : 0}%</b><span>ĐÃ NẮM CHẮC</span></div></div>
    <div class="tiles">
      <div class="tile"><b>${done}/${N}</b><span>Câu đã làm</span></div>
      <div class="tile"><b>${totA ? Math.round((100 * totC) / totA) + '%' : '–'}</b><span>Tỉ lệ đúng</span></div>
      <div class="tile"><b>${st.bookmarks().length}</b><span>Câu đánh dấu</span></div>
      <div class="tile"><b>${st.wrongList().length}</b><span>Câu sai</span></div>
      <div class="tile"><b>${hist.length}</b><span>Đề đã thi</span></div>
      <div class="tile"><b>${avg}</b><span>Điểm TB thi thử</span></div>
    </div>
  </div>

  <h2 class="t">Chế độ xem đáp án</h2>
  <div class="row">
    <div class="seg" id="modeSeg">
      <button data-m="instant" class="${mode === 'instant' ? 'on' : ''}">Hiện đáp án ngay khi chọn</button>
      <button data-m="end" class="${mode === 'end' ? 'on' : ''}">Làm xong mới xem</button>
    </div>
  </div>

  <div class="acts">
    <button class="act primary" id="aReview"><b>${rv ? 'Tiếp tục ôn tổng hợp' : 'Ôn tổng hợp'}</b>
      <span>${rv ? `đang ở câu ${rv.idx + 1}/${rv.qids.length} · đã làm ${Object.keys(rv.answers).length}` : `làm lần lượt cả ${N} câu, tự lưu chỗ dừng`}</span></button>
    <button class="act primary" id="aExam"><b>${exOpen ? 'Tiếp tục đề đang làm' : 'Tạo đề thi thử'}</b>
      <span>${exOpen ? `đã làm ${Object.keys(ex.answers).length}/${ex.qids.length} câu · ${fmtTime(ex.elapsed)}` : '40 câu ngẫu nhiên theo tỉ lệ các chương, 50 phút'}</span></button>
    <button class="act" id="aBm"><b>Ôn câu đánh dấu</b><span>${st.bookmarks().length} câu</span></button>
    <button class="act" id="aWr"><b>Ôn câu làm sai</b><span>${st.wrongList().length} câu</span></button>
  </div>
  ${exOpen ? '<div class="row" style="margin-top:8px"><button class="btn sm ghost" id="aNewExam">Bỏ đề đang làm, tạo đề mới 40 câu</button></div>' : ''}

  <h2 class="t">Ôn theo chủ đề</h2>
  ${topicRows}

  ${hist.length ? `<h2 class="t">Lịch sử thi thử</h2><div class="hist">${hist.slice(-10).reverse().map((x) =>
    `<span>${fmtDate(x.ts)} · <b>${x.ok}/${x.total}</b> · ${(10 * x.ok / x.total).toFixed(1)} điểm · ${fmtTime(x.elapsed)}</span>`).join('')}</div>` : ''}

  <h2 class="t">Cài đặt và dữ liệu</h2>
  <div class="card">
    <div class="set-row"><span class="nm">Giao diện</span>
      <div class="seg" id="themeSeg">${THEMES.map(([k, nm]) => `<button data-t="${k}" class="${(st.settings.theme || 'jarvis') === k ? 'on' : ''}">${nm}</button>`).join('')}</div></div>
    <div class="set-row"><span class="nm">Cỡ chữ</span>
      <button class="btn sm" id="fsDown">A−</button><button class="btn sm" id="fsUp">A+</button>
      <span class="muted">${Math.round(st.settings.scale * 100)}%</span></div>
    <div class="set-row"><span class="nm">Sao lưu tiến độ</span>
      <button class="btn sm" id="exportBtn">Xuất file tiến độ</button>
      <label class="btn sm">Nhập file tiến độ<input type="file" id="importInp" accept=".json,application/json" class="hide"></label>
      <span class="muted small">Dùng chung được với file progress.json của app trên máy tính.</span></div>
    <div class="set-row"><span class="nm">Dùng không cần mạng</span>
      <button class="btn sm" id="offlineBtn">Tải lý thuyết về máy</button>
      <span class="muted small" id="offlineInfo">Câu hỏi và tóm tắt tự lưu sẵn. Bấm để lưu thêm 82 trang lý thuyết (khoảng 11 MB).</span></div>
    <div class="set-row"><span class="nm">File PDF lý thuyết</span>
      ${pdfLink('⬇ Tải PDF')}
      <span class="muted small">Bản PDF 82 trang (khoảng 1,4 MB). Trên iPad, nếu file mở ra thì bấm Chia sẻ › Lưu vào Tệp.</span></div>
    <div class="set-row"><span class="nm">Làm lại từ đầu</span>
      <button class="btn sm danger" id="resetBtn">Xóa toàn bộ tiến độ</button></div>
  </div>
  <p class="muted small" style="margin-top:14px">Tiến độ tự lưu sau mỗi câu trong trình duyệt của thiết bị này. Trên iPad, nên bấm Chia sẻ › Thêm vào MH chính rồi mở app từ biểu tượng đó, và thỉnh thoảng xuất file tiến độ để sao lưu. Phím tắt khi có bàn phím: A–E hoặc 1–5 chọn đáp án, ← → chuyển câu, B đánh dấu. Vuốt ngang để chuyển câu. · v${APP_VERSION}</p>`;

  $$('#modeSeg button').forEach((b) => b.onclick = () => { st.settings.mode = b.dataset.m; st.save(); renderHome(); });
  $('#aReview').onclick = () => startReview('all');
  $('#aExam').onclick = () => startExam(false);
  $('#aBm').onclick = () => startList('bookmark');
  $('#aWr').onclick = () => startList('wrong');
  if ($('#aNewExam')) $('#aNewExam').onclick = () => startExam(true);
  $$('[data-topic]').forEach((b) => b.onclick = () => startReview(b.dataset.topic));
  $$('#themeSeg button').forEach((b) => b.onclick = () => { st.settings.theme = b.dataset.t; st.save(); applyTheme(); renderHome(); });
  $('#fsDown').onclick = () => changeScale(-0.1);
  $('#fsUp').onclick = () => changeScale(0.1);
  $('#exportBtn').onclick = exportProgress;
  $('#importInp').onchange = importProgress;
  $('#offlineBtn').onclick = cacheTheory;
  $('#resetBtn').onclick = () => {
    if (!confirm('Xóa toàn bộ tiến độ, câu đánh dấu, câu sai và lịch sử thi?\nKhông hoàn tác được.')) return;
    Store.resetAll(); App.session = null; renderHome(); toast('Đã xóa toàn bộ tiến độ.');
  };
  checkTheoryCached();
}

const THEMES = [['jarvis', 'JARVIS xanh'], ['light', 'Nền sáng'], ['dim', 'Tối dịu']];
const THEME_BG = { jarvis: '#070c12', light: '#f3f6f9', dim: '#16191d' };
function applyTheme() {
  let t = Store.settings.theme;
  if (!THEME_BG[t]) t = 'jarvis';
  document.documentElement.setAttribute('data-theme', t);
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', THEME_BG[t]);
}
function applyScale() { document.documentElement.style.setProperty('--fs', `${16 * (Store.settings.scale || 1)}px`); }
function changeScale(d) {
  Store.settings.scale = Math.min(1.6, Math.max(0.8, Math.round(((Store.settings.scale || 1) + d) * 10) / 10));
  Store.save(); applyScale(); renderHome();
}

function exportProgress() {
  const blob = new Blob([JSON.stringify(Store.data)], { type: 'application/json' });
  const d = new Date();
  const name = `pldc_tien_do_${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}.json`;
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) {
    navigator.share({ files: [file], title: name }).catch(() => {});
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function importProgress(e) {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      if (!d || typeof d !== 'object' || !('attempts' in d || 'bookmarks' in d || 'sessions' in d)) throw new Error('bad');
      if (!confirm('Thay tiến độ hiện tại bằng tiến độ trong file này?')) return;
      Store.adopt(d); Store.save(); App.session = null; applyTheme(); applyScale(); renderHome();
      toast('Đã nhập tiến độ.');
    } catch (err) { toast('File không đúng định dạng tiến độ.'); }
  };
  rd.readAsText(f);
}
const theoryUrls = () => Array.from({ length: (App.theory && App.theory.pages) || 82 }, (_, i) => theoryImg(i + 1));
async function checkTheoryCached() {
  if (!('caches' in window)) return;
  try {
    const c = await caches.open(THEORY_CACHE);
    const keys = await c.keys();
    const total = theoryUrls().length;
    const info = $('#offlineInfo');
    if (info && keys.length >= total) info.textContent = `Đã lưu đủ ${total} trang lý thuyết trên máy, dùng được khi không có mạng.`;
  } catch (e) { /* bỏ qua */ }
}
async function cacheTheory() {
  if (!('caches' in window)) { toast('Trình duyệt này không hỗ trợ lưu ngoại tuyến.'); return; }
  const btn = $('#offlineBtn'), info = $('#offlineInfo');
  btn.disabled = true;
  try {
    const c = await caches.open(THEORY_CACHE);
    const urls = theoryUrls();
    let k = 0, fail = 0;
    for (const u of urls) {
      if (!(await c.match(u))) { try { await c.add(u); } catch (e) { fail++; } }
      k++;
      if (info) info.textContent = `Đang lưu ${k}/${urls.length} trang…`;
    }
    if (info) info.textContent = fail ? `Lưu được ${urls.length - fail}/${urls.length} trang. Kiểm tra mạng rồi bấm lại.` : `Đã lưu đủ ${urls.length} trang lý thuyết trên máy.`;
  } catch (e) { toast('Không lưu được: ' + e.message); }
  btn.disabled = false;
}

/* ------------------------------------------------------------------ mở lượt làm bài */
function openSession(s) {
  App.session = s;
  Store.settings.lastSession = s.key;
  Store.save();
  go('quiz');
}
function startReview(topic) {
  const key = 'review:' + topic;
  let s = Store.session(key);
  if (!s) s = Store.newSession(key, topic === 'all' ? 'Ôn tổng hợp' : 'Ôn: ' + (TOPIC_NAME[topic] || CHAP_NAME[topic.slice(3)]), 'review', Bank.topicNs(topic), Store.settings.mode);
  else {
    s.mode = Store.settings.mode;
    const extra = Bank.topicNs(topic).filter((n) => !s.qids.includes(n));
    if (extra.length) s.qids.push(...extra); // câu mới thêm vào bộ đề nằm cuối lượt đang ôn
  }
  openSession(s);
}
function startExam(forceNew) {
  const s = Store.session('exam');
  if (s && !s.submitted && !forceNew) return openSession(s);
  if (s && !s.submitted && forceNew && Object.keys(s.answers).length && !confirm('Bỏ đề đang làm dở và tạo đề mới?')) return;
  const d = new Date();
  const ns = Store.newSession('exam', `Đề thi thử ${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`, 'exam', makeExam(40), Store.settings.mode);
  openSession(ns);
}
function startList(kind) {
  const ns = kind === 'bookmark' ? Store.bookmarks() : Store.wrongList();
  if (!ns.length) { toast('Danh sách đang trống.'); return; }
  let s = Store.session(kind);
  if (!(s && JSON.stringify(s.qids) === JSON.stringify(ns))) s = Store.newSession(kind, kind === 'bookmark' ? 'Ôn câu đánh dấu' : 'Ôn câu làm sai', 'list', ns, Store.settings.mode);
  else s.mode = Store.settings.mode;
  openSession(s);
}
function startCustom(ns, title) { openSession(Store.newSession('custom', title, 'list', ns, Store.settings.mode)); }

/* ------------------------------------------------------------------ làm bài */
const curQ = () => Bank.get(App.session.qids[App.session.idx]);
const isRevealed = (n) => (App.session.revealed || []).includes(n);
let multiSel = [];

function renderQuiz() {
  if (!App.session) {
    const last = Store.settings.lastSession && Store.session(Store.settings.lastSession);
    if (last) { App.session = last; }
    else {
      $('#main').classList.remove('quizmode');
      $('#main').innerHTML = `<h1 class="t">Làm bài</h1><p class="muted">Chưa có lượt nào đang làm. Chọn một kiểu ôn để bắt đầu.</p>
        <div class="acts"><button class="act primary" id="qa1"><b>Ôn tổng hợp</b><span>${Bank.items.length} câu</span></button>
        <button class="act primary" id="qa2"><b>Tạo đề thi thử</b><span>40 câu ngẫu nhiên</span></button></div>`;
      $('#qa1').onclick = () => startReview('all');
      $('#qa2').onclick = () => startExam(false);
      return;
    }
  }
  $('#main').classList.add('quizmode');
  const s = App.session;
  if (s.idx >= s.qids.length) s.idx = 0;
  const q = curQ(), n = q.n;
  const chosen = s.answers[String(n)] || [];
  multiSel = [...chosen];
  const rev = isRevealed(n);
  const answered = Object.keys(s.answers).length;

  let badges = `<span class="chip info">${KIND_TXT[q.kind]}</span>`;
  if (correctSet(q).length > 1) badges += '<span class="chip warn">Nhiều đáp án đúng</span>';
  if (q.cert) badges += `<span class="chip ok" title="Khớp với: ${esc((q.certSrc || []).join(', '))}">✓ Chắc chắn đáp án</span>`;
  if (q.ask || (q.diff && q.diff.length)) badges += '<span class="chip warn">⚑ Cần hỏi lại</span>';
  const bm = Store.isBookmarked(n);

  const isExam = s.kind === 'exam';
  let timer = `⏱ <span id="tmr">${fmtTime(s.elapsed)}</span>${isExam ? ' / 50:00' : ''}`;

  let submitBtn = '';
  if (s.mode === 'end' || isExam) {
    if (s.submitted) submitBtn = `<button class="btn" disabled>Đã nộp: ${s.score || 0}/${s.qids.length}</button>`;
    else submitBtn = `<button class="btn primary" id="submitBtn">${isExam ? 'Nộp bài' : 'Chấm câu đã làm'}</button>`;
  }

  $('#main').innerHTML = `
  <div class="qhead">
    <span class="ttl">${esc(s.title)}</span>
    <span class="chip">${s.mode === 'instant' ? 'Hiện đáp án ngay' : 'Làm xong mới xem'}</span>
    <span class="chip">${timer}</span>
    <span class="chip">Câu ${s.idx + 1}/${s.qids.length} · đã làm ${answered}</span>
  </div>
  <div class="qprog"><i style="width:${(100 * answered) / s.qids.length}%"></i></div>
  <div class="qcard" id="qcard">
    <div class="qmeta"><span class="no">Câu ${n} · ${esc(TOPIC_NAME[q.topic] || q.section)}</span>${badges}
      <span class="grow"></span><button class="btn sm star ${bm ? 'on' : ''}" id="starBtn">${bm ? '★ Đã đánh dấu' : '☆ Đánh dấu'}</button></div>
    ${q.ctx ? `<div class="ctx">${esc(q.ctx)}</div>` : ''}
    <div class="stem">${esc(q.stem)}</div>
    <div id="qbody"></div>
  </div>
  <div class="qnav">
    <button class="btn" id="prevBtn" ${s.idx === 0 ? 'disabled' : ''}>‹ <span class="lbl">Trước</span></button>
    <div class="mid">
      <button class="btn" id="gridBtn">☰ <span class="lbl">Danh sách câu</span></button>
      <button class="btn" id="nextUn">» <span class="lbl">Câu chưa làm</span></button>
      ${submitBtn}
    </div>
    <button class="btn primary" id="nextBtn" ${s.idx >= s.qids.length - 1 ? 'disabled' : ''}><span class="lbl">Sau</span> ›</button>
  </div>`;

  const body = $('#qbody');
  if (q.kind === 'essay') renderEssay(q, rev, body); else renderOptions(q, chosen, rev, body);

  $('#starBtn').onclick = toggleStar;
  $('#prevBtn').onclick = () => goIdx(s.idx - 1);
  $('#nextBtn').onclick = () => goIdx(s.idx + 1);
  $('#gridBtn').onclick = showGrid;
  $('#nextUn').onclick = nextUnanswered;
  if ($('#submitBtn')) $('#submitBtn').onclick = submit;
  attachSwipe($('#qcard'));
  window.scrollTo(0, 0);
}

function renderOptions(q, chosen, rev, body) {
  const expl = q.expl || {};
  const right = correctSet(q);
  const multi = right.length > 1;
  let html = '<div class="opts">';
  optsOf(q).forEach(([k, t], i) => {
    const shown = q.kind === 'mcq' ? (k === 'X' ? '∅' : k) : (k === 'Đ' ? 'Đ' : 'S');
    let cls = '', why = '', you = '';
    if (rev) {
      cls = right.includes(k) ? 'ok' : chosen.includes(k) ? 'bad' : 'dim';
      if (chosen.includes(k)) you = `<span class="you ${right.includes(k) ? 'lab-g' : 'lab-r'}">◀ bạn chọn</span>`;
      const w = q.kind === 'mcq' ? (expl.opts || {})[k] : null;
      if (w) why = `<div class="why">${right.includes(k) ? '<span class="lab-g">✓ Đúng.</span> ' : '<span class="lab-r">✗ Sai.</span> '}${esc(w)}</div>`;
    } else if (chosen.includes(k)) cls = 'sel';
    html += `<button class="opt ${cls}" data-k="${esc(k)}" ${rev ? 'disabled' : ''}><span class="k">${esc(shown)}</span><span class="tx">${esc(t)}${you}</span>${why}</button>`;
  });
  html += '</div>';
  if (multi && !rev) {
    html += `<div class="row hint"><span class="muted grow">Câu này có ${right.length} phương án đúng: chọn đủ rồi bấm Xác nhận.</span>
      ${App.session.mode === 'instant' ? '<button class="btn primary" id="confirmBtn">Xác nhận</button>' : ''}</div>`;
  }
  if (rev) html += explainPanel(q, chosen);
  body.innerHTML = html;
  $$('.opt', body).forEach((b) => b.onclick = () => pick(b.dataset.k));
  if ($('#confirmBtn')) $('#confirmBtn').onclick = confirmMulti;
}

function renderEssay(q, rev, body) {
  const n = q.n;
  if (!rev) {
    body.innerHTML = `<div class="row"><button class="btn primary" id="revBtn">Xem lời giải</button>
      <span class="muted">Tự làm ra giấy hoặc trong đầu trước, rồi mở lời giải để so.</span></div>`;
    $('#revBtn').onclick = () => { (App.session.revealed ||= []).push(n); Store.save(); renderQuiz(); };
    return;
  }
  const done = App.session.answers[String(n)];
  body.innerHTML = explainPanel(q, null) + `<div class="row selfgrade"><span class="muted">Bạn tự đánh giá:</span>
    <button class="btn ${done && done[0] === 'ok' ? 'primary' : ''}" id="sgOk" ${done ? 'disabled' : ''}>✓ Làm đúng, đã nắm</button>
    <button class="btn ${done && done[0] === 'no' ? 'primary' : ''}" id="sgNo" ${done ? 'disabled' : ''}>✗ Chưa nắm, ôn lại sau</button></div>`;
  $('#sgOk').onclick = () => selfGrade(n, true);
  $('#sgNo').onclick = () => selfGrade(n, false);
}

function explainPanel(q, chosen) {
  const expl = q.expl || {};
  const right = correctSet(q);
  let hd = `<span class="t">${q.kind === 'essay' ? 'LỜI GIẢI' : 'PHÂN TÍCH'}</span>`;
  if (q.kind !== 'essay') {
    hd += `<span class="lab-g">Đáp án: ${esc(ansLabel(q, right))}</span>`;
    if (chosen && chosen.length) {
      const ok = isCorrect(q, chosen);
      hd += `<span class="${ok ? 'lab-g' : 'lab-r'}">· Bạn chọn ${esc(ansLabel(q, chosen))} → ${ok ? 'làm ĐÚNG' : 'làm SAI'}</span>`;
    } else if (App.session && App.session.submitted) hd += '<span class="lab-w">· Bạn chưa trả lời</span>';
  }
  const p = [];
  if (expl.core) p.push(`<p>${esc(expl.core)}</p>`);
  if (q.kind === 'tf') {
    if (expl.why) p.push(`<p><span class="lab-a">Vì sao nhận định ${right[0] === 'Đ' ? 'ĐÚNG' : 'SAI'}:</span> ${esc(expl.why)}</p>`);
    if (expl.trap) p.push(`<p><span class="lab-w">Vì sao dễ chọn nhầm:</span> ${esc(expl.trap)}</p>`);
  }
  if (q.kind === 'essay') {
    const ans = (q.answerText && q.answerText.length ? q.answerText : q.notes) || [];
    if (ans.length) p.push(`<p class="lab-g">Đáp án trong tài liệu:</p>` + ans.map((x) => `<p style="margin-left:10px;white-space:pre-wrap">${esc(x)}</p>`).join(''));
    if (expl.steps && expl.steps.length) p.push(`<p class="lab-a">Cách làm từng bước:</p><ol>${expl.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`);
  }
  if (expl.tip) p.push(`<p><span class="lab-w">Mẹo nhớ:</span> ${esc(expl.tip)}</p>`);
  if (q.kind !== 'essay' && q.notes && q.notes.length) p.push(`<p class="muted"><b>Ghi chú trong tài liệu:</b> ${q.notes.map(esc).join(' ')}</p>`);
  if (q.askWhy) p.push(`<p><span class="lab-w">⚑ Cần hỏi lại:</span> ${esc(q.askWhy)}</p>`);
  if (q.diff && q.diff.length) p.push(`<p class="muted"><b>Tài liệu khác chọn khác:</b> ${esc(q.diff.map(([a, b]) => `${a} chọn “${b}”`).join('; '))}. File giữ đáp án trên theo giải thích.</p>`);
  if (q.cert) p.push(`<p class="lab-g" style="font-weight:400">✓ Chắc chắn đáp án: khớp với ${esc((q.certSrc || []).join(', '))}.</p>`);
  if (q.src) p.push(`<p class="muted small">Nguồn: ${esc(q.src)}</p>`);
  return `<div class="explain"><div class="hd">${hd}</div>${p.join('') || '<p>(Chưa có giải thích thêm.)</p>'}</div>`;
}

function pick(k) {
  const s = App.session, q = curQ(), n = q.n;
  if (isRevealed(n)) return;
  if (correctSet(q).length > 1) {
    multiSel = multiSel.includes(k) ? multiSel.filter((x) => x !== k) : [...multiSel, k];
    if (multiSel.length) s.answers[String(n)] = [...multiSel].sort(); else delete s.answers[String(n)];
    $$('.opt').forEach((b) => b.classList.toggle('sel', multiSel.includes(b.dataset.k)));
    Store.save();
    return;
  }
  s.answers[String(n)] = [k];
  if (s.mode === 'instant') {
    Store.record(n, isCorrect(q, [k]));
    (s.revealed ||= []).push(n);
    Store.save();
    renderQuiz();
    const ex = $('.explain');
    if (ex) setTimeout(() => ex.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
  } else {
    $$('.opt').forEach((b) => b.classList.toggle('sel', b.dataset.k === k));
    Store.save();
    renderQuizHeadCount();
  }
}
function renderQuizHeadCount() {
  const s = App.session, answered = Object.keys(s.answers).length;
  const chips = $$('.qhead .chip');
  if (chips[2]) chips[2].textContent = `Câu ${s.idx + 1}/${s.qids.length} · đã làm ${answered}`;
  const bar = $('.qprog i'); if (bar) bar.style.width = `${(100 * answered) / s.qids.length}%`;
}
function confirmMulti() {
  const q = curQ();
  if (!multiSel.length) return;
  Store.record(q.n, isCorrect(q, multiSel));
  (App.session.revealed ||= []).push(q.n);
  Store.save(); renderQuiz();
}
function selfGrade(n, ok) {
  App.session.answers[String(n)] = [ok ? 'ok' : 'no'];
  Store.record(n, ok); Store.save(); renderQuiz();
}
function goIdx(i) {
  const s = App.session;
  i = Math.max(0, Math.min(i, s.qids.length - 1));
  if (i === s.idx) return;
  s.idx = i; Store.save(); renderQuiz();
}
function nextUnanswered() {
  const s = App.session, L = s.qids.length;
  for (let k = 1; k <= L; k++) {
    const i = (s.idx + k) % L;
    if (!(String(s.qids[i]) in s.answers)) return goIdx(i);
  }
  toast('Bạn đã làm hết các câu trong lượt này.');
}
function toggleStar() {
  const n = curQ().n, on = !Store.isBookmarked(n);
  Store.setBookmark(n, on); Store.save();
  const b = $('#starBtn');
  b.classList.toggle('on', on); b.textContent = on ? '★ Đã đánh dấu' : '☆ Đánh dấu';
  toast(on ? 'Đã đánh dấu câu ' + n : 'Đã bỏ đánh dấu câu ' + n, 1400);
}

function submit() {
  const s = App.session;
  if (!s || (s.mode !== 'end' && s.kind !== 'exam')) return;
  if (s.kind === 'exam') {
    const miss = s.qids.filter((n) => !(String(n) in s.answers)).length;
    if (!confirm('Nộp bài và xem kết quả?' + (miss ? `\nCòn ${miss} câu chưa làm (tính là sai).` : ''))) return;
    gradeExam(s);
    return;
  }
  const pending = s.qids.filter((n) => String(n) in s.answers && !isRevealed(n) && Bank.get(n).kind !== 'essay');
  if (!pending.length) { toast('Chưa có câu nào mới làm để chấm.'); return; }
  let ok = 0;
  for (const n of pending) {
    const q = Bank.get(n), good = isCorrect(q, s.answers[String(n)]);
    Store.record(n, good); ok += good;
    (s.revealed ||= []).push(n);
  }
  Store.save(); renderQuiz();
  showModal(`<h3>Đã chấm ${pending.length} câu</h3><p>Đúng <b class="lab-g">${ok}</b>, sai <b class="lab-r">${pending.length - ok}</b>.</p>
    <p class="muted">Đáp án và giải thích đã hiện ở từng câu. Câu sai đã vào mục Câu sai và Đánh dấu.</p>
    <div class="row" style="justify-content:flex-end"><button class="btn primary" data-close>Đóng</button></div>`);
}
function gradeExam(s) {
  let ok = 0; const by = {};
  for (const n of s.qids) {
    const q = Bank.get(n), ch = s.answers[String(n)];
    const good = !!(ch && ch.length) && isCorrect(q, ch);
    if (ch && ch.length && !isRevealed(n)) Store.record(n, good);
    ok += good;
    const chp = TOPIC_CHAP[q.topic]; const a = by[chp] || [0, 0]; by[chp] = [a[0] + good, a[1] + 1];
  }
  s.submitted = true; s.score = ok;
  s.revealed = [...s.qids];
  Store.data.history.push({ ts: s.started, ok, total: s.qids.length, elapsed: s.elapsed || 0 });
  Store.save(); renderQuiz();
  showResult(s, ok, by);
}
function showResult(s, ok, by) {
  const total = s.qids.length;
  const rows = CHAPTERS.filter(([c]) => by[c]).map(([c, nm]) => `<tr><td>${esc(nm)}</td><td>${by[c][0]}/${by[c][1]}</td></tr>`).join('');
  const sc = (10 * ok) / total;
  const msg = sc >= 8 ? 'Rất tốt, giữ phong độ.' : sc >= 5 ? 'Đạt, xem lại các câu sai để chắc hơn.' : 'Chưa đạt, ôn lại câu sai và phần tóm tắt nhé.';
  showModal(`<h3>${esc(s.title)}</h3>
    <div class="row" style="align-items:flex-end;gap:16px"><div class="score">${sc.toFixed(1)}</div>
      <div class="muted">${ok}/${total} câu đúng · ${fmtTime(s.elapsed)}<br>${msg}</div></div>
    <table class="mini"><tr><th>Chương</th><th>Đúng</th></tr>${rows}</table>
    <div class="row" style="justify-content:flex-end">
      <button class="btn" id="rHome">Về tổng quan</button>
      <button class="btn" id="rNew">Đề mới</button>
      <button class="btn primary" id="rReview">Xem lại bài</button></div>`, true);
  $('#rHome').onclick = () => { closeOverlay(); go('home'); };
  $('#rNew').onclick = () => { closeOverlay(); startExam(true); };
  $('#rReview').onclick = () => { closeOverlay(); App.session.idx = 0; Store.save(); renderQuiz(); };
}

function showGrid() {
  const s = App.session;
  let cells = '';
  s.qids.forEach((n, i) => {
    const q = Bank.get(n), ch = s.answers[String(n)];
    let cls = '';
    if (ch) {
      if (isRevealed(n)) cls = q.kind === 'essay' ? (ch[0] === 'ok' ? 'ok' : 'bad') : (isCorrect(q, ch) ? 'ok' : 'bad');
      else cls = 'ans';
    }
    if (i === s.idx) cls += ' cur';
    if (Store.isBookmarked(n)) cls += ' mk';
    cells += `<button class="cell ${cls}" data-i="${i}">${s.kind === 'exam' ? i + 1 : n}</button>`;
  });
  showSheet(`<div class="hd"><b class="grow">${esc(s.title)}</b>
      <div class="legend"><span><i style="background:var(--ok-bg);border:1px solid var(--ok-line)"></i>Đúng</span><span><i style="background:var(--bad-bg);border:1px solid var(--bad-line)"></i>Sai</span>
      <span><i style="border:1px solid var(--accent-dim)"></i>Đã chọn</span><span style="color:var(--amber)">★ Đánh dấu</span></div>
      <button class="btn sm" data-close>Đóng</button></div>
    <div class="muted small" style="margin-bottom:8px">${s.kind === 'exam' ? 'Số thứ tự trong đề.' : 'Số câu theo file tổng hợp.'} Chạm để chuyển tới câu đó.</div>
    <div class="body"><div class="grid">${cells}</div></div>`);
  $$('.cell').forEach((c) => c.onclick = () => { closeOverlay(); goIdx(+c.dataset.i); });
  const cur = $('.cell.cur'); if (cur) cur.scrollIntoView({ block: 'center' });
}

/* vuốt ngang để chuyển câu */
function attachSwipe(el) {
  let x0 = 0, y0 = 0, t0 = 0, on = false;
  el.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) { on = false; return; } on = true; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (!on) return; on = false;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Date.now() - t0 > 700 || Math.abs(dx) < 80 || Math.abs(dy) > 60) return;
    const sel = window.getSelection && String(window.getSelection()); if (sel) return;
    goIdx(App.session.idx + (dx < 0 ? 1 : -1));
  }, { passive: true });
}

/* bàn phím (iPad có Magic Keyboard, máy tính) */
document.addEventListener('keydown', (e) => {
  if (App.route !== 'quiz' || !App.session || $('.overlay')) { if (e.key === 'Escape') closeOverlay(); return; }
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const q = curQ();
  const key = e.key.toUpperCase();
  if (e.key === 'ArrowRight') { goIdx(App.session.idx + 1); e.preventDefault(); return; }
  if (e.key === 'ArrowLeft') { goIdx(App.session.idx - 1); e.preventDefault(); return; }
  if (key === 'B') { toggleStar(); return; }
  if (q.kind === 'essay') return;
  const keys = optsOf(q).map(([k]) => k);
  if (/^[1-9]$/.test(e.key)) { const i = +e.key - 1; if (i < keys.length) pick(keys[i]); return; }
  if (q.kind === 'mcq' && keys.includes(key)) pick(key);
  if (e.key === 'Enter' && $('#confirmBtn')) confirmMulti();
});

/* đồng hồ */
setInterval(() => {
  const s = App.session;
  if (App.route !== 'quiz' || !s || document.hidden || (s.kind === 'exam' && s.submitted)) return;
  s.elapsed = (s.elapsed || 0) + 1;
  const t = $('#tmr');
  if (t) { t.textContent = fmtTime(s.elapsed); if (s.kind === 'exam' && s.elapsed >= 3000) t.parentElement.classList.add('warn'); }
  if (s.elapsed % 10 === 0) Store.save();
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden) Store.save(); });
window.addEventListener('pagehide', () => Store.save());

/* ------------------------------------------------------------------ lớp phủ */
function showSheet(html) {
  closeOverlay();
  const o = document.createElement('div');
  o.className = 'overlay';
  o.innerHTML = `<div class="sheet">${html}</div>`;
  o.addEventListener('click', (e) => { if (e.target === o || e.target.hasAttribute('data-close')) closeOverlay(); });
  document.body.appendChild(o);
}
function showModal(html, sticky = false) {
  closeOverlay();
  const o = document.createElement('div');
  o.className = 'overlay center';
  o.innerHTML = `<div class="modal">${html}</div>`;
  o.addEventListener('click', (e) => { if ((!sticky && e.target === o) || e.target.hasAttribute('data-close')) closeOverlay(); });
  document.body.appendChild(o);
}
function closeOverlay() { $$('.overlay').forEach((o) => o.remove()); }

/* ------------------------------------------------------------------ danh sách đánh dấu / câu sai */
const listSel = { bookmark: new Set(), wrong: new Set() };
function renderList(kind) {
  const ns = kind === 'bookmark' ? Store.bookmarks() : Store.wrongList();
  const sel = listSel[kind];
  for (const n of [...sel]) if (!ns.includes(n)) sel.delete(n);
  $('#main').innerHTML = `
    <h1 class="t">${kind === 'bookmark' ? 'Câu đánh dấu' : 'Câu làm sai'}</h1>
    <p class="muted">${ns.length} câu. ${kind === 'bookmark'
      ? 'Câu làm sai tự vào đây. Tích chọn rồi bấm Bỏ khi không cần ôn nữa. Chạm vào nội dung câu để làm lại câu đó.'
      : 'Mới sai gần đây ở trên. Câu đã làm đúng lại vẫn giữ đến khi bạn bỏ. Chạm vào nội dung câu để làm lại.'}</p>
    <input class="search" id="flt" placeholder="Lọc theo số câu hoặc từ khóa…" autocomplete="off">
    <div class="list" id="lst"></div>
    <div class="listbar row">
      <button class="btn primary" id="lAll" ${ns.length ? '' : 'disabled'}>Ôn tất cả</button>
      <button class="btn" id="lSel">Ôn câu đã chọn <span id="selCnt"></span></button>
      <button class="btn sm ghost" id="lPick">Chọn tất cả</button>
      <span class="grow"></span>
      <button class="btn" id="lRm">Bỏ câu đã chọn</button>
      ${kind === 'wrong' ? '<button class="btn" id="lFixed">Bỏ câu đã làm đúng lại</button>' : ''}
      <button class="btn danger" id="lClear" ${ns.length ? '' : 'disabled'}>Xóa hết</button>
    </div>`;
  const draw = () => {
    const f = fold($('#flt').value.trim());
    let html = '';
    const shown = [];
    for (const n of ns) {
      const q = Bank.get(n);
      let extra = '';
      if (kind === 'wrong') { const w = Store.data.wrong[String(n)] || {}; extra = ` · sai ${w.count || 1} lần${w.fixed ? ' · đã làm đúng lại' : ''}`; }
      else { const b = Store.data.bookmarks[String(n)] || {}; extra = b.reason === 'sai' ? ' · tự động (làm sai)' : ''; }
      const meta = `Câu ${n} · ${TOPIC_NAME[q.topic] || ''}${extra}`;
      if (f && String(n) !== f && !fold(meta + ' ' + q.stem).includes(f)) continue;
      shown.push(n);
      html += `<div class="li ${sel.has(n) ? 'chk' : ''}" data-n="${n}"><button class="cb" aria-label="Chọn"><i></i></button>
        <div class="info" data-open="${n}"><div class="m">${esc(meta)}</div><div class="s">${esc(q.stem)}</div></div><span class="muted">›</span></div>`;
    }
    $('#lst').innerHTML = html || '<p class="muted">Không có câu nào.</p>';
    $$('#lst .li').forEach((li) => {
      const n = +li.dataset.n;
      $('.cb', li).onclick = () => { sel.has(n) ? sel.delete(n) : sel.add(n); li.classList.toggle('chk', sel.has(n)); upd(); };
      $('.info', li).onclick = () => startCustom([n], `Câu ${n}`);
    });
    $('#lPick').onclick = () => { const all = shown.every((n) => sel.has(n)); shown.forEach((n) => (all ? sel.delete(n) : sel.add(n))); draw(); };
    upd();
  };
  const upd = () => { $('#selCnt').textContent = sel.size ? `(${sel.size})` : ''; };
  $('#flt').oninput = draw;
  $('#lAll').onclick = () => startList(kind);
  $('#lSel').onclick = () => { if (!sel.size) return toast('Chưa chọn câu nào.'); startCustom(ns.filter((n) => sel.has(n)), `Ôn ${sel.size} câu đã chọn`); };
  $('#lRm').onclick = () => {
    if (!sel.size) return toast('Chưa chọn câu nào.');
    for (const n of sel) kind === 'bookmark' ? Store.setBookmark(n, false) : Store.removeWrong(n);
    const c = sel.size; sel.clear(); Store.save(); renderList(kind); toast(`Đã bỏ ${c} câu.`);
  };
  if ($('#lFixed')) $('#lFixed').onclick = () => {
    let c = 0;
    for (const n of Store.wrongList()) if (Store.data.wrong[String(n)].fixed) { Store.removeWrong(n); c++; }
    Store.save(); renderList(kind); toast(c ? `Đã bỏ ${c} câu đã làm đúng lại.` : 'Chưa có câu nào làm đúng lại.');
  };
  $('#lClear').onclick = () => {
    if (!confirm('Xóa toàn bộ danh sách này?')) return;
    if (kind === 'bookmark') Store.data.bookmarks = {}; else Store.data.wrong = {};
    sel.clear(); Store.save(); renderList(kind);
  };
  draw();
}

/* ------------------------------------------------------------------ câu cần hỏi lại */
function renderReview() {
  const ns = Bank.review;
  $('#main').innerHTML = `
    <h1 class="t">Cần hỏi lại</h1>
    <p class="muted">${ns.length} câu chưa chắc chắn đáp án: câu còn tranh cãi, hoặc tài liệu khác chọn đáp án khác. Mỗi câu có lý do ngắn. Chạm vào câu để làm lại câu đó.</p>
    <input class="search" id="flt" placeholder="Lọc theo số câu hoặc từ khóa…" autocomplete="off">
    <div class="list" id="lst"></div>
    <div class="listbar row"><button class="btn primary" id="rvAll" ${ns.length ? '' : 'disabled'}>Ôn tất cả</button><span class="grow"></span><span class="muted small" id="rvCnt"></span></div>`;
  const draw = () => {
    const f = fold($('#flt').value.trim());
    let html = '', k = 0;
    for (const n of ns) {
      const q = Bank.get(n), why = reviewWhy(q);
      const meta = `Câu ${n} · ${TOPIC_NAME[q.topic] || ''}`;
      if (f && String(n) !== f && !fold(meta + ' ' + q.stem + ' ' + why).includes(f)) continue;
      k++;
      html += `<div class="li rv" data-n="${n}"><span class="flag">⚑</span>
        <div class="info"><div class="m">${esc(meta)}</div><div class="s">${esc(q.stem)}</div><div class="why-rv">${esc(why)}</div></div><span class="muted">›</span></div>`;
    }
    $('#lst').innerHTML = html || '<p class="muted">Không có câu nào.</p>';
    $('#rvCnt').textContent = f ? `${k}/${ns.length} câu` : `${ns.length} câu`;
    $$('#lst .li').forEach((li) => { li.onclick = () => startCustom([+li.dataset.n], `Câu ${li.dataset.n}`); });
  };
  $('#flt').oninput = draw;
  $('#rvAll').onclick = () => {
    let s = Store.session('reviewask');
    if (!(s && JSON.stringify(s.qids) === JSON.stringify(ns))) s = Store.newSession('reviewask', 'Ôn câu cần hỏi lại', 'list', ns, Store.settings.mode);
    else s.mode = Store.settings.mode;
    openSession(s);
  };
  draw();
}

/* ------------------------------------------------------------------ lý thuyết */
let thObserver = null;
async function loadTheory() {
  if (App.theory) return App.theory;
  const r = await fetch('data/theory.json');
  App.theory = await r.json();
  return App.theory;
}
async function renderTheory() {
  $('#main').innerHTML = '<div class="loading"><div class="ring"></div><div>ĐANG MỞ LÝ THUYẾT…</div></div>';
  let t;
  try { t = await loadTheory(); } catch (e) { $('#main').innerHTML = '<p class="muted">Không mở được dữ liệu lý thuyết. Kiểm tra mạng rồi thử lại.</p>'; return; }
  if (App.route !== 'theory') return;
  const zoom = Store.settings.theoryZoom || 1;
  const toc = t.toc.map((x, i) => `<button class="l${x.level}" data-p="${x.page}" data-i="${i}">${esc(x.title)}<span class="pg">${x.page}</span></button>`).join('');
  let pages = '';
  for (let i = 1; i <= t.pages; i++) pages += `<div class="page" id="tp${i}" data-p="${i}"><img loading="lazy" decoding="async" width="1075" height="1521" alt="Trang ${i}" src="${theoryImg(i)}"><span class="pn">${i}</span><button class="pg-err hide" type="button">Không tải được trang ${i}. Chạm để thử lại</button></div>`;
  $('#main').innerHTML = `
    <div class="th-wrap">
      <div class="th-side collapsed" id="thSide">
        <div class="row"><h1 class="t grow" style="margin:0">Lý thuyết</h1><span class="muted small" id="thCur"></span></div>
        <input class="search" id="thQ" placeholder="Tìm trong lý thuyết… (Enter)" autocomplete="off" enterkeyhint="search">
        <div class="results hide" id="thRes"></div>
        <div class="row th-mobile-bar"><button class="btn sm" id="thTocBtn">☰ Mục lục</button></div>
        <div class="row">${pdfLink('⬇ Tải PDF lý thuyết')}</div>
        <div class="row"><button class="btn sm" id="zOut">−</button><button class="btn sm" id="zIn">+</button><span class="muted small">Cỡ trang ${Math.round(zoom * 100)}%</span></div>
        <div class="toc" id="thToc">${toc}</div>
      </div>
      <div class="pages" id="thPages" style="--tz:${zoom}">${pages}</div>
    </div>
    <button class="fab" id="thTop" aria-label="Lên mục lục">▲</button>`;
  const side = $('#thSide');
  if (window.innerWidth > 1000) side.classList.remove('collapsed');
  $('#thTocBtn').onclick = () => side.classList.toggle('collapsed');
  $$('#thToc button').forEach((b) => b.onclick = () => { gotoPage(+b.dataset.p); if (window.innerWidth <= 1000) side.classList.add('collapsed'); });
  $('#thTop').onclick = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); side.classList.remove('collapsed'); };
  const setZoom = (z) => { Store.settings.theoryZoom = Math.min(1.8, Math.max(0.6, Math.round(z * 10) / 10)); Store.save(); const cur = Store.settings.theoryPage; renderTheory().then(() => gotoPage(cur, false)); };
  $('#zIn').onclick = () => setZoom(zoom + 0.1);
  $('#zOut').onclick = () => setZoom(zoom - 0.1);
  $('#thQ').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); theorySearch($('#thQ').value); $('#thQ').blur(); } });
  $('#thQ').addEventListener('search', () => theorySearch($('#thQ').value));

  thObserver = new IntersectionObserver((ents) => {
    for (const en of ents) if (en.isIntersecting) {
      const p = +en.target.dataset.p;
      Store.settings.theoryPage = p;
      const c = $('#thCur'); if (c) c.textContent = `Trang ${p}/${t.pages}`;
      $$('#thToc button').forEach((b) => b.classList.remove('on'));
      let best = null; for (const b of $$('#thToc button')) if (+b.dataset.p <= p) best = b;
      if (best) best.classList.add('on');
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('.page').forEach((p) => thObserver.observe(p));
  // ảnh trang lỗi thì hiện nút thử lại thay vì để trống
  $$('.page img').forEach((img) => {
    const btn = img.parentElement.querySelector('.pg-err');
    img.addEventListener('error', () => btn.classList.remove('hide'));
    img.addEventListener('load', () => btn.classList.add('hide'));
    btn.onclick = () => { btn.classList.add('hide'); img.src = theoryImg(+img.parentElement.dataset.p) + '&r=' + Date.now(); };
  });
  const start = Store.settings.theoryPage || 1;
  if (start > 1) setTimeout(() => gotoPage(start, false), 50);
}
function gotoPage(p, smooth = true) {
  const el = $('#tp' + p);
  if (!el) return;
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  Store.settings.theoryPage = p; Store.save();
}
function theorySearch(qs) {
  const box = $('#thRes');
  const q = fold(qs.trim());
  if (!q) { box.classList.add('hide'); return; }
  const t = App.theory, out = [];
  t.text.forEach((raw, i) => {
    const txt = raw.normalize('NFC');
    let f = '';
    const map = [];
    for (let j = 0; j < txt.length; j++) { const c = fold(txt[j]); for (const ch of c) { f += ch; map.push(j); } }
    map.push(txt.length);
    let from = 0, cnt = 0, idx;
    while ((idx = f.indexOf(q, from)) >= 0 && cnt < 3) {
      const s0 = map[idx], s1 = map[idx + q.length - 1] + 1;
      const a = Math.max(0, s0 - 50), b = Math.min(txt.length, s1 + 70);
      out.push({ p: i + 1, snip: esc(txt.slice(a, s0)) + '<mark>' + esc(txt.slice(s0, s1)) + '</mark>' + esc(txt.slice(s1, b)) });
      from = idx + q.length; cnt++;
    }
  });
  box.classList.remove('hide');
  $('#thSide').classList.remove('collapsed');
  box.innerHTML = out.length ? `<div class="muted small" style="padding:4px 10px">${out.length} kết quả</div>` + out.slice(0, 80).map((r) => `<button data-p="${r.p}"><b>Tr. ${r.p}</b> · …${r.snip}…</button>`).join('')
    : '<div class="muted small" style="padding:8px 10px">Không tìm thấy.</div>';
  $$('#thRes button').forEach((b) => b.onclick = () => { gotoPage(+b.dataset.p); if (window.innerWidth <= 1000) $('#thSide').classList.add('collapsed'); });
}

/* ------------------------------------------------------------------ tóm tắt nhanh */
async function renderCheat() {
  if (!App.cheat) {
    $('#main').innerHTML = '<div class="loading"><div class="ring"></div><div>ĐANG MỞ…</div></div>';
    try { App.cheat = await (await fetch('data/cheatsheet.html')).text(); }
    catch (e) { $('#main').innerHTML = '<p class="muted">Không mở được phần tóm tắt. Kiểm tra mạng rồi thử lại.</p>'; return; }
    if (App.route !== 'cheat') return;
  }
  const doc = new DOMParser().parseFromString(App.cheat, 'text/html');
  doc.querySelectorAll('script, iframe, object, embed, link, meta, style').forEach((x) => x.remove());
  doc.querySelectorAll('*').forEach((el) => { for (const a of [...el.attributes]) if (/^on/i.test(a.name) || (a.name === 'href' && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name); });
  const heads = [...doc.querySelectorAll('h2')];
  heads.forEach((h, i) => { if (!h.id) h.id = 'cs' + i; });
  const toc = heads.map((h) => `<button data-id="${esc(h.id)}">${esc(h.textContent)}</button>`).join('');
  $('#main').innerHTML = `<div class="cheat-wrap"><div><h1 class="t" style="margin-bottom:10px">Tóm tắt nhanh</h1><div class="toc" id="csToc">${toc}</div></div>
    <article class="cheat" id="csBody">${doc.body.innerHTML}</article></div>
    <button class="fab" id="csTop" aria-label="Lên đầu">▲</button>`;
  $$('#csToc button').forEach((b) => b.onclick = () => { const el = document.getElementById(b.dataset.id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('#csTop').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ------------------------------------------------------------------ khởi động */
async function boot() {
  Store.load();
  applyTheme();
  applyScale();
  $$('#nav button').forEach((b) => b.onclick = () => {
    if (b.dataset.r === 'quiz' && App.route === 'quiz') return;
    go(b.dataset.r);
  });
  try {
    const r = await fetch('data/questions.json');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    Bank.load(await r.json());
  } catch (e) {
    $('#main').innerHTML = `<h1 class="t">Không tải được dữ liệu</h1><p class="muted">Lỗi: ${esc(e.message)}. Kiểm tra mạng rồi mở lại trang. Nếu đang mở file trực tiếp trên máy tính, hãy chạy qua một máy chủ web (xem README).</p>`;
    return;
  }
  const last = Store.settings.lastSession && Store.session(Store.settings.lastSession);
  if (last) App.session = last;
  render();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('sw', e));
  }
}
boot();
