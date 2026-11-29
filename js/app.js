(function () {
  "use strict";

  const DATA = window.ALGO_DATA || {};
  const ALG = window.ALGORITHMS || { get: () => null };
  const $ = id => document.getElementById(id);

  const state = {
    mode: "sorting",
    algoId: "bubble",
    steps: [],
    idx: 0,
    playing: false,
    timer: null,
    array: [],
    target: 50,
    grid: null,
    custom: false,
    wallDensity: 25,
    speed: 3,
    drawing: false
  };

  const SPEED_MS = { 1: 620, 2: 340, 3: 180, 4: 90, 5: 35 };
  const COLS = 20, ROWS = 12;

  /* ---------- 工具 ---------- */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function randArray(n) { return Array.from({ length: n }, () => Math.floor(Math.random() * 95) + 5); }
  function keyOf(c) { return c[0] + "," + c[1]; }

  /* ---------- 数据生成 ---------- */
  function currentAlgoList() { return DATA[state.mode] || []; }
  function currentAlgo() { return currentAlgoList().find(a => a.id === state.algoId) || currentAlgoList()[0]; }

  function generateArray() {
    const size = Number($("sizeRange").value);
    let arr;
    if (state.custom) {
      const parsed = $("customInput").value.split(/[,，\s]+/).map(s => Number(s.trim())).filter(n => Number.isFinite(n));
      arr = parsed.length >= 3 ? parsed.slice(0, 80) : randArray(size);
    } else {
      arr = randArray(size);
    }
    if (state.mode === "searching") {
      arr = arr.slice().sort((a, b) => a - b);
      state.target = arr[Math.floor(Math.random() * arr.length)];
      $("targetInput").value = state.target;
    }
    state.array = arr;
  }

  function generateGrid() {
    const walls = new Set();
    const start = [0, 0], end = [ROWS - 1, COLS - 1];
    const p = state.wallDensity / 100;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const k = r + "," + c;
        if (k === keyOf(start) || k === keyOf(end)) continue;
        if (Math.random() < p) walls.add(k);
      }
    }
    state.grid = { cols: COLS, rows: ROWS, walls, start, end };
    ensurePath(state.grid);
  }

  function ensurePath(grid) {
    const s = keyOf(grid.start), e = keyOf(grid.end);
    const q = [grid.start], seen = new Set([s]);
    while (q.length) {
      const cur = q.shift();
      if (keyOf(cur) === e) return;
      for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
        const r = cur[0] + dr, c = cur[1] + dc, k = r + "," + c;
        if (r < 0 || r >= grid.rows || c < 0 || c >= grid.cols || seen.has(k)) continue;
        seen.add(k);
        if (!grid.walls.has(k)) q.push([r, c]);
      }
    }
    // 不可达时清出一条 L 形通道
    for (let r = 0; r < grid.rows; r++) grid.walls.delete(r + ",0");
    for (let c = 0; c < grid.cols; c++) grid.walls.delete((grid.rows - 1) + "," + c);
  }

  /* ---------- 步骤构建 ---------- */
  function buildSteps() {
    const fn = ALG.get(state.algoId);
    const input = state.mode === "pathfinding" ? state.grid : state.array.slice();
    const gen = state.mode === "searching" ? fn(input, state.target) : fn(input);
    state.steps = Array.from(gen || []);
    prepareSteps();
    state.idx = 0;
  }

  function prepareSteps() {
    const sorted = new Set(), visited = new Set(), frontier = new Set();
    let compares = 0, swaps = 0, visits = 0, path = [];
    state.steps.forEach(s => {
      (s.sorted || []).forEach(i => sorted.add(i));
      const st = s.stats || {};
      compares += st.compares || 0;
      swaps += st.swaps || 0;
      visits += st.visits || 0;
      if (s.cell) {
        const k = keyOf(s.cell);
        if (s.type === "visit") { visited.add(k); frontier.delete(k); }
        if (s.type === "frontier") frontier.add(k);
      }
      if (s.path) path = s.path;
      s.cumSorted = Array.from(sorted).sort((a, b) => a - b);
      s.cumVisited = Array.from(visited);
      s.cumFrontier = Array.from(frontier);
      s.cumPath = path;
      s.cumStats = { compares, swaps, visits };
    });
  }

  function regenerate() {
    pause();
    if (state.mode === "pathfinding") generateGrid(); else generateArray();
    buildSteps();
    renderAll();
  }

  /* ---------- 渲染 ---------- */
  function renderMeta() {
    const algo = currentAlgo();
    $("vizTitle").textContent = algo.name;
    $("algoName").textContent = algo.name + " · " + algo.en;
    $("algoDesc").textContent = algo.desc;
    $("complexity").innerHTML = [
      ["最好", algo.complexity.best], ["平均", algo.complexity.avg],
      ["最坏", algo.complexity.worst], ["空间", algo.complexity.space]
    ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("");
    $("pseudo").innerHTML = algo.pseudo.map(line => `<li>${escapeHtml(line)}</li>`).join("");
    const legendMap = {
      sorting: [["default", "未处理"], ["compare", "比较中"], ["swap", "交换中"], ["sorted", "已完成"]],
      searching: [["default", "未检查"], ["pivot", "当前位置"], ["found", "已找到"], ["sorted", "已排除"]],
      pathfinding: [["default", "空地"], ["compare", "边界"], ["swap", "障碍墙"], ["sorted", "最短路径"]]
    };
    $("legend").innerHTML = (legendMap[state.mode] || []).map(([c, t]) => `<span><i class="sw sw--${c}"></i>${t}</span>`).join("");
    $("sizeField").hidden = state.mode === "pathfinding";
    $("targetField").hidden = state.mode !== "searching";
    $("wallField").hidden = state.mode !== "pathfinding";
    $("customToggle").hidden = state.mode === "pathfinding";
    $("customField").hidden = !(state.custom && state.mode !== "pathfinding");
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function renderBars(step) {
    const barsBox = $("bars");
    const arr = step.array && step.array.length ? step.array : state.array;
    if (barsBox.children.length !== arr.length) {
      barsBox.innerHTML = "";
      const max = Math.max.apply(null, arr);
      arr.forEach(v => {
        const bar = document.createElement("div");
        bar.className = "bar";
        bar.style.setProperty("--h", Math.max(6, Math.round(v / max * 100)) + "%");
        barsBox.appendChild(bar);
      });
    }
    const max = Math.max.apply(null, arr);
    const sorted = new Set(step.cumSorted || []);
    Array.from(barsBox.children).forEach((bar, i) => {
      bar.style.setProperty("--h", Math.max(6, Math.round(arr[i] / max * 100)) + "%");
      let cls = "bar";
      if (sorted.has(i)) cls += " is-sorted";
      const pos = (step.indices || []).indexOf(i);
      if (pos !== -1) cls += " is-" + (step.type || "compare");
      bar.className = cls;
    });
  }

  function renderGrid(step) {
    const gridBox = $("grid");
    if (state.grid && gridBox.children.length !== COLS * ROWS) {
      gridBox.innerHTML = "";
      gridBox.style.setProperty("--cols", COLS);
      for (let i = 0; i < COLS * ROWS; i++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.r = Math.floor(i / COLS);
        cell.dataset.c = i % COLS;
        gridBox.appendChild(cell);
      }
    }
    const visited = new Set(step.cumVisited || []);
    const frontier = new Set(step.cumFrontier || []);
    const path = new Set((step.cumPath || []).map(keyOf));
    const walls = state.grid.walls;
    const startK = keyOf(state.grid.start), endK = keyOf(state.grid.end);
    Array.from(gridBox.children).forEach(cell => {
      const r = Number(cell.dataset.r), c = Number(cell.dataset.c), k = r + "," + c;
      let cls = "cell";
      if (walls.has(k)) cls += " is-wall";
      if (frontier.has(k)) cls += " is-frontier";
      if (visited.has(k)) cls += " is-visited";
      if (path.has(k)) cls += " is-path";
      if (k === startK) cls += " is-start";
      if (k === endK) cls += " is-end";
      cell.className = cls;
    });
  }

  function renderStep() {
    const total = state.steps.length;
    const step = total ? state.steps[state.idx] : null;
    $("progressLabel").textContent = state.idx + " / " + total;
    $("progressRange").max = String(Math.max(0, total - 1));
    $("progressRange").value = String(state.idx);

    if (state.mode === "pathfinding") {
      $("bars").hidden = true;
      $("grid").hidden = false;
      if (state.grid) renderGrid(step || { cumVisited: [], cumFrontier: [], cumPath: [] });
    } else {
      $("bars").hidden = false;
      $("grid").hidden = true;
      renderBars(step || { array: state.array, indices: [], cumSorted: [] });
    }

    const lines = $("pseudo").children;
    Array.from(lines).forEach((li, i) => li.classList.toggle("is-active", !!step && i + 1 === step.line));

    const stats = step ? step.cumStats : { compares: 0, swaps: 0, visits: 0 };
    const statName = state.mode === "pathfinding" ? "访问格子" : "移动次数";
    $("stats").innerHTML = `<div><b>${stats.compares || 0}</b><span>比较次数</span></div><div><b>${stats.swaps || 0}</b><span>${statName}</span></div><div><b>${state.idx}</b><span>当前步数</span></div>`;
    $("stepDesc").textContent = step ? step.desc : "点击「播放」开始演示。";
    $("stepBadge").textContent = !total ? "准备就绪" : (step.type === "done" || step.type === "path" ? "演示结束" : (state.playing ? "播放中" : "已暂停"));
    $("playBtn").textContent = state.playing ? "❚❚ 暂停" : "▶ 播放";

    const log = [];
    for (let i = Math.max(0, state.idx - 6); i <= state.idx; i++) {
      const s = state.steps[i];
      if (s) log.push(`<li><b>${i + 1}</b><span>${escapeHtml(s.desc)}</span></li>`);
    }
    $("stepLog").innerHTML = log.length ? log.join("") : "<li>等待开始…</li>";
  }
  function renderAll() { renderMeta(); renderStep(); }

  /* ---------- 播放控制 ---------- */
  function tick() {
    if (state.idx >= state.steps.length - 1) { pause(); return; }
    state.idx++;
    renderStep();
    if (state.idx >= state.steps.length - 1) pause();
  }
  function play() {
    if (!state.steps.length) return;
    if (state.idx >= state.steps.length - 1) state.idx = 0;
    state.playing = true;
    clearInterval(state.timer);
    state.timer = setInterval(tick, SPEED_MS[state.speed] || 180);
    renderStep();
  }
  function pause() {
    state.playing = false;
    clearInterval(state.timer);
    state.timer = null;
    const badge = $("stepBadge");
    if (badge && state.steps.length) badge.textContent = state.idx >= state.steps.length - 1 ? "演示结束" : "已暂停";
    const btn = $("playBtn");
    if (btn) btn.textContent = "▶ 播放";
  }
  function stepBy(delta) {
    pause();
    state.idx = Math.max(0, Math.min(state.steps.length - 1, state.idx + delta));
    renderStep();
  }

  /* ---------- 主题 ---------- */
  function initTheme() {
    const saved = localStorage.getItem("algoviz-theme");
    document.documentElement.dataset.theme = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    $("themeToggle").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("algoviz-theme", next);
    });
  }

  /* ---------- 模式与选项 ---------- */
  function setMode(mode) {
    pause();
    state.mode = mode;
    state.algoId = currentAlgoList()[0].id;
    if (mode === "pathfinding") {
      state.speed = 5;
      $("speedRange").value = "5";
      $("speedValue").textContent = "极快";
    }
    document.querySelectorAll(".tab").forEach(tab => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    populateSelect();
    regenerate();
  }
  function populateSelect() {
    $("algoSelect").innerHTML = currentAlgoList().map(a => `<option value="${a.id}">${a.name} (${a.en})</option>`).join("");
    $("algoSelect").value = state.algoId;
  }

  /* ---------- 性能对比 ---------- */
  function runBenchmark() {
    const n = Number($("benchSize").value);
    const arr = randArray(n);
    const results = DATA.sorting.map(a => {
      const gen = ALG.get(a.id)(arr.slice());
      let compares = 0, swaps = 0, steps = 0;
      for (const s of gen) {
        steps++;
        if (s.stats) { compares += s.stats.compares || 0; swaps += s.stats.swaps || 0; }
      }
      return { name: a.name, cost: compares + swaps, compares, swaps, steps };
    }).sort((a, b) => a.cost - b.cost);

    const max = Math.max.apply(null, results.map(r => r.cost)) || 1;
    $("benchChart").innerHTML = results.map(r => `
      <div class="bench-row">
        <span>${r.name}</span>
        <div class="bench-track"><div class="bench-bar" style="width:0" data-target="${Math.max(2, r.cost / max * 100)}%"></div></div>
        <b>${r.cost.toLocaleString()}</b>
      </div>`).join("");
    requestAnimationFrame(() => {
      document.querySelectorAll(".bench-bar").forEach(bar => { bar.style.width = bar.dataset.target; });
    });
    const best = results[0], worst = results[results.length - 1];
    $("benchNote").textContent = `同一组 ${n} 个随机数：${best.name} 操作次数最少（${best.cost.toLocaleString()}），${worst.name} 最多（${worst.cost.toLocaleString()}），相差约 ${(worst.cost / Math.max(1, best.cost)).toFixed(1)} 倍。数值 = 比较次数 + 移动次数。`;
  }

  /* ---------- 事件绑定 ---------- */
  function bindEvents() {
    document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

    $("algoSelect").addEventListener("change", e => { pause(); state.algoId = e.target.value; buildSteps(); renderAll(); });
    $("sizeRange").addEventListener("input", e => {
      $("sizeValue").textContent = e.target.value;
      if (state.custom) return;
      regenerate();
    });
    $("speedRange").addEventListener("input", e => {
      state.speed = Number(e.target.value);
      $("speedValue").textContent = { 1: "很慢", 2: "慢", 3: "中", 4: "快", 5: "极快" }[state.speed];
      if (state.playing) play();
    });
    $("targetInput").addEventListener("change", e => { state.target = Number(e.target.value) || 0; regenerate(); });
    $("wallRange").addEventListener("input", e => {
      state.wallDensity = Number(e.target.value);
      $("wallValue").textContent = state.wallDensity + "%";
      regenerate();
    });
    $("customToggle").addEventListener("click", () => {
      state.custom = !state.custom;
      $("customField").hidden = !state.custom;
      $("customToggle").textContent = state.custom ? "随机数组" : "自定义数组";
      regenerate();
    });
    $("customInput").addEventListener("input", () => { if (state.custom) regenerate(); });
    $("shuffleBtn").addEventListener("click", regenerate);
    $("playBtn").addEventListener("click", () => state.playing ? pause() : play());
    $("prevBtn").addEventListener("click", () => stepBy(-1));
    $("nextBtn").addEventListener("click", () => stepBy(1));
    $("resetBtn").addEventListener("click", () => { pause(); state.idx = 0; renderStep(); });
    $("progressRange").addEventListener("input", e => { pause(); state.idx = Number(e.target.value); renderStep(); });
    $("benchBtn").addEventListener("click", runBenchmark);

    // 网格手绘障碍
    const gridBox = $("grid");
    gridBox.addEventListener("mousedown", e => {
      if (!e.target.classList.contains("cell")) return;
      state.drawing = true;
      toggleWall(e.target);
    });
    gridBox.addEventListener("mouseover", e => {
      if (!state.drawing || !e.target.classList.contains("cell")) return;
      toggleWall(e.target);
    });
    window.addEventListener("mouseup", () => { state.drawing = false; });

    // 快捷键
    document.addEventListener("keydown", e => {
      if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
      if (e.code === "Space") { e.preventDefault(); state.playing ? pause() : play(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); stepBy(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); stepBy(1); }
      else if (e.key.toLowerCase() === "r") { pause(); state.idx = 0; renderStep(); }
    });
  }

  function toggleWall(cell) {
    const r = Number(cell.dataset.r), c = Number(cell.dataset.c), k = r + "," + c;
    if (k === keyOf(state.grid.start) || k === keyOf(state.grid.end)) return;
    if (state.grid.walls.has(k)) state.grid.walls.delete(k); else state.grid.walls.add(k);
    ensurePath(state.grid);
    buildSteps();
    renderStep();
  }

  /* ---------- 启动 ---------- */
  initTheme();
  populateSelect();
  bindEvents();
  setMode("sorting");
})();
