/* 算法步骤生成器：每个 generator yield 一帧，app.js 负责播放 */
(function () {
  "use strict";

  const ALG = {};

  function mk(a, o) {
    return Object.assign({ array: a.slice(), indices: [], type: "", line: 1, desc: "", stats: {} }, o || {});
  }
  function key(c) { return c[0] + "," + c[1]; }

  /* ==================== 排序 ==================== */
  ALG.bubble = function* (input) {
    const a = input.slice(), n = a.length;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        yield mk(a, { type: "compare", indices: [j, j + 1], line: 3, desc: `比较 a[${j}]=${a[j]} 与 a[${j + 1}]=${a[j + 1]}`, stats: { compares: 1 } });
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          yield mk(a, { type: "swap", indices: [j, j + 1], line: 4, desc: `逆序，交换位置 ${j} 与 ${j + 1}`, stats: { swaps: 1 } });
        }
      }
      yield mk(a, { type: "sorted", sorted: [n - 1 - i], line: 2, desc: `第 ${i + 1} 趟结束，位置 ${n - 1 - i} 已就位` });
    }
    const all = a.map((_, i) => i);
    yield mk(a, { type: "done", sorted: all, line: 5, desc: "排序完成" });
  };

  ALG.selection = function* (input) {
    const a = input.slice(), n = a.length;
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      yield mk(a, { type: "pivot", indices: [i], line: 2, desc: `第 ${i + 1} 趟：假设最小值在位置 ${i}` });
      for (let j = i + 1; j < n; j++) {
        yield mk(a, { type: "compare", indices: [j, min], line: 4, desc: `比较 a[${j}]=${a[j]} 与当前最小值 a[${min}]=${a[min]}`, stats: { compares: 1 } });
        if (a[j] < a[min]) {
          min = j;
          yield mk(a, { type: "pivot", indices: [min], line: 4, desc: `更新最小值位置为 ${min}` });
        }
      }
      if (min !== i) {
        [a[i], a[min]] = [a[min], a[i]];
        yield mk(a, { type: "swap", indices: [i, min], line: 5, desc: `交换位置 ${i} 与 ${min}`, stats: { swaps: 1 } });
      }
      yield mk(a, { type: "sorted", sorted: [i], line: 5, desc: `位置 ${i} 已确定` });
    }
    const all = a.map((_, i) => i);
    yield mk(a, { type: "done", sorted: all, line: 6, desc: "排序完成" });
  };

  ALG.insertion = function* (input) {
    const a = input.slice(), n = a.length;
    for (let i = 1; i < n; i++) {
      const key = a[i];
      let j = i - 1;
      yield mk(a, { type: "compare", indices: [i], line: 2, desc: `取出 key = a[${i}] = ${key}` });
      while (j >= 0 && a[j] > key) {
        yield mk(a, { type: "compare", indices: [j], line: 3, desc: `a[${j}]=${a[j]} > ${key}，需要右移`, stats: { compares: 1 } });
        a[j + 1] = a[j];
        yield mk(a, { type: "overwrite", indices: [j + 1], line: 4, desc: `把 a[${j}] 移到位置 ${j + 1}`, stats: { swaps: 1 } });
        j--;
      }
      a[j + 1] = key;
      yield mk(a, { type: "overwrite", indices: [j + 1], line: 5, desc: `把 key 插入到位置 ${j + 1}` });
      const prefix = [];
      for (let k = 0; k <= i; k++) prefix.push(k);
      yield mk(a, { type: "sorted", sorted: prefix, line: 6, desc: `前 ${i + 1} 个元素已有序` });
    }
    const all = a.map((_, i) => i);
    yield mk(a, { type: "done", sorted: all, line: 6, desc: "排序完成" });
  };

  ALG.shell = function* (input) {
    const a = input.slice(), n = a.length;
    for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
      yield mk(a, { type: "pivot", indices: [], line: 2, desc: `当前间隔 gap = ${gap}` });
      for (let i = gap; i < n; i++) {
        const tmp = a[i];
        let j = i;
        while (j >= gap && a[j - gap] > tmp) {
          yield mk(a, { type: "compare", indices: [j - gap, j], line: 5, desc: `比较间隔为 ${gap} 的两个元素`, stats: { compares: 1 } });
          a[j] = a[j - gap];
          yield mk(a, { type: "overwrite", indices: [j], line: 6, desc: `把 a[${j - gap}] 移到位置 ${j}`, stats: { swaps: 1 } });
          j -= gap;
        }
        a[j] = tmp;
        yield mk(a, { type: "overwrite", indices: [j], line: 7, desc: `把暂存值放到位置 ${j}` });
      }
    }
    const all = a.map((_, i) => i);
    yield mk(a, { type: "done", sorted: all, line: 9, desc: "排序完成" });
  };

  ALG.merge = function* (input) {
    const a = input.slice();
    function* sort(l, r) {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      yield* sort(l, m);
      yield* sort(m + 1, r);
      const left = a.slice(l, m + 1), right = a.slice(m + 1, r + 1);
      let i = 0, j = 0, k = l;
      yield mk(a, { type: "pivot", indices: [l, m, r], line: 5, desc: `归并区间 [${l}, ${r}]，中点 ${m}` });
      while (i < left.length && j < right.length) {
        yield mk(a, { type: "compare", indices: [l + i, m + 1 + j], line: 6, desc: `比较 ${left[i]} 与 ${right[j]}`, stats: { compares: 1 } });
        a[k] = left[i] <= right[j] ? left[i++] : right[j++];
        yield mk(a, { type: "overwrite", indices: [k], line: 6, desc: `写入位置 ${k} = ${a[k]}`, stats: { swaps: 1 } });
        k++;
      }
      while (i < left.length) {
        a[k] = left[i++];
        yield mk(a, { type: "overwrite", indices: [k], line: 6, desc: `写入剩余左半部分 ${a[k]}`, stats: { swaps: 1 } });
        k++;
      }
      while (j < right.length) {
        a[k] = right[j++];
        yield mk(a, { type: "overwrite", indices: [k], line: 6, desc: `写入剩余右半部分 ${a[k]}`, stats: { swaps: 1 } });
        k++;
      }
    }
    yield* sort(0, a.length - 1);
    const all = a.map((_, i) => i);
    yield mk(a, { type: "done", sorted: all, line: 6, desc: "排序完成" });
  };

  ALG.quick = function* (input) {
    const a = input.slice();
    function* partition(l, r) {
      const pivot = a[r];
      yield mk(a, { type: "pivot", indices: [r], line: 6, desc: `选择位置 ${r} 的值 ${pivot} 作为主元` });
      let i = l;
      for (let j = l; j < r; j++) {
        yield mk(a, { type: "compare", indices: [j, r], line: 6, desc: `比较 a[${j}]=${a[j]} 与主元 ${pivot}`, stats: { compares: 1 } });
        if (a[j] < pivot) {
          if (i !== j) {
            [a[i], a[j]] = [a[j], a[i]];
            yield mk(a, { type: "swap", indices: [i, j], line: 6, desc: `交换位置 ${i} 与 ${j}`, stats: { swaps: 1 } });
          }
          i++;
        }
      }
      [a[i], a[r]] = [a[r], a[i]];
      yield mk(a, { type: "swap", indices: [i, r], line: 6, desc: `主元归位到位置 ${i}`, stats: { swaps: 1 } });
      return i;
    }
    function* sort(l, r) {
      if (l >= r) {
        if (l === r) yield mk(a, { type: "sorted", sorted: [l], line: 2, desc: `位置 ${l} 已就位` });
        return;
      }
      const p = yield* partition(l, r);
      yield mk(a, { type: "sorted", sorted: [p], line: 3, desc: `主元位置 ${p} 已确定` });
      yield* sort(l, p - 1);
      yield* sort(p + 1, r);
    }
    yield* sort(0, a.length - 1);
    const all = a.map((_, i) => i);
    yield mk(a, { type: "done", sorted: all, line: 6, desc: "排序完成" });
  };

  ALG.heap = function* (input) {
    const a = input.slice(), n = a.length;
    function* heapify(size, root) {
      while (true) {
        let largest = root;
        const l = 2 * root + 1, r = 2 * root + 2;
        if (l < size) {
          yield mk(a, { type: "compare", indices: [l, largest], line: 5, desc: `比较左孩子 ${a[l]} 与父节点 ${a[largest]}`, stats: { compares: 1 } });
          if (a[l] > a[largest]) largest = l;
        }
        if (r < size) {
          yield mk(a, { type: "compare", indices: [r, largest], line: 5, desc: `比较右孩子 ${a[r]} 与较大者 ${a[largest]}`, stats: { compares: 1 } });
          if (a[r] > a[largest]) largest = r;
        }
        if (largest === root) break;
        [a[root], a[largest]] = [a[largest], a[root]];
        yield mk(a, { type: "swap", indices: [root, largest], line: 5, desc: `下沉：交换位置 ${root} 与 ${largest}`, stats: { swaps: 1 } });
        root = largest;
      }
    }
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) yield* heapify(n, i);
    yield mk(a, { type: "pivot", indices: [0], line: 1, desc: "大顶堆构建完成" });
    for (let i = n - 1; i > 0; i--) {
      [a[0], a[i]] = [a[i], a[0]];
      yield mk(a, { type: "swap", indices: [0, i], line: 3, desc: `把最大值 ${a[i]} 换到位置 ${i}`, stats: { swaps: 1 } });
      yield mk(a, { type: "sorted", sorted: [i], line: 3, desc: `位置 ${i} 已确定` });
      yield* heapify(i, 0);
    }
    const all = a.map((_, i) => i);
    yield mk(a, { type: "done", sorted: all, line: 5, desc: "排序完成" });
  };

  ALG.radix = function* (input) {
    const a = input.slice();
    const max = Math.max.apply(null, a);
    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
      yield mk(a, { type: "pivot", indices: [], line: 2, desc: `处理第 ${exp === 1 ? "个" : exp + "位"} 位，exp = ${exp}` });
      const count = new Array(10).fill(0), out = new Array(a.length);
      for (let i = 0; i < a.length; i++) {
        const d = Math.floor(a[i] / exp) % 10;
        count[d]++;
        yield mk(a, { type: "compare", indices: [i], line: 4, desc: `a[${i}]=${a[i]} 的当前位是 ${d}`, stats: { compares: 1 } });
      }
      for (let i = 1; i < 10; i++) count[i] += count[i - 1];
      for (let i = a.length - 1; i >= 0; i--) {
        const d = Math.floor(a[i] / exp) % 10;
        out[--count[d]] = a[i];
      }
      for (let i = 0; i < a.length; i++) {
        a[i] = out[i];
        yield mk(a, { type: "overwrite", indices: [i], line: 7, desc: `按位写回位置 ${i} = ${a[i]}`, stats: { swaps: 1 } });
      }
    }
    const all = a.map((_, i) => i);
    yield mk(a, { type: "done", sorted: all, line: 8, desc: "排序完成" });
  };

  /* ==================== 查找 ==================== */
  ALG.linear = function* (input, target) {
    const a = input.slice();
    for (let i = 0; i < a.length; i++) {
      yield mk(a, { type: "compare", indices: [i], line: 2, desc: `检查 a[${i}]=${a[i]} 是否等于 ${target}`, stats: { compares: 1 } });
      if (a[i] === target) {
        yield mk(a, { type: "found", indices: [i], line: 2, desc: `找到了！下标为 ${i}`, stats: {} });
        return;
      }
    }
    yield mk(a, { type: "done", indices: [], line: 3, desc: `未找到 ${target}` });
  };

  ALG.binary = function* (input, target) {
    const a = input.slice();
    let l = 0, r = a.length - 1;
    yield mk(a, { type: "compare", indices: [], line: 1, desc: `初始区间 [${l}, ${r}]` });
    while (l <= r) {
      const m = Math.floor((l + r) / 2);
      yield mk(a, { type: "pivot", indices: [m], line: 3, desc: `中点 m = ${m}，a[m] = ${a[m]}`, stats: { compares: 1 } });
      if (a[m] === target) {
        yield mk(a, { type: "found", indices: [m], line: 4, desc: `找到了！下标为 ${m}` });
        return;
      }
      if (a[m] < target) {
        l = m + 1;
        yield mk(a, { type: "compare", indices: [], line: 5, desc: `${a[m]} < ${target}，丢掉左半区间` });
      } else {
        r = m - 1;
        yield mk(a, { type: "compare", indices: [], line: 6, desc: `${a[m]} > ${target}，丢掉右半区间` });
      }
    }
    yield mk(a, { type: "done", indices: [], line: 7, desc: `未找到 ${target}` });
  };

  ALG.jump = function* (input, target) {
    const a = input.slice(), n = a.length;
    const step = Math.max(1, Math.floor(Math.sqrt(n)));
    let prev = 0;
    yield mk(a, { type: "compare", indices: [], line: 1, desc: `步长 step = ${step}` });
    while (prev + step < n && a[Math.min(prev + step, n) - 1] < target) {
      yield mk(a, { type: "compare", indices: [Math.min(prev + step, n) - 1], line: 2, desc: `跳跃检查位置 ${Math.min(prev + step, n) - 1}`, stats: { compares: 1 } });
      prev += step;
    }
    if (prev >= n) {
      yield mk(a, { type: "done", indices: [], line: 3, desc: `超出范围，未找到 ${target}` });
      return;
    }
    const end = Math.min(prev + step, n);
    for (let i = prev; i < end; i++) {
      yield mk(a, { type: "compare", indices: [i], line: 4, desc: `在区间内检查 a[${i}]=${a[i]}`, stats: { compares: 1 } });
      if (a[i] === target) {
        yield mk(a, { type: "found", indices: [i], line: 5, desc: `找到了！下标为 ${i}` });
        return;
      }
    }
    yield mk(a, { type: "done", indices: [], line: 6, desc: `未找到 ${target}` });
  };

  ALG.exponential = function* (input, target) {
    const a = input.slice(), n = a.length;
    if (a[0] === target) {
      yield mk(a, { type: "found", indices: [0], line: 1, desc: `首元素就是 ${target}` });
      return;
    }
    let i = 1;
    while (i < n && a[i] < target) {
      yield mk(a, { type: "compare", indices: [i], line: 3, desc: `a[${i}]=${a[i]} < ${target}，继续翻倍`, stats: { compares: 1 } });
      i *= 2;
    }
    const l = Math.floor(i / 2), r = Math.min(i, n - 1);
    yield mk(a, { type: "compare", indices: [l, r], line: 4, desc: `二分区间 [${l}, ${r}]` });
    for (let left = l, right = r; left <= right;) {
      const m = Math.floor((left + right) / 2);
      yield mk(a, { type: "pivot", indices: [m], line: 5, desc: `检查中点 ${m}，a[m]=${a[m]}`, stats: { compares: 1 } });
      if (a[m] === target) {
        yield mk(a, { type: "found", indices: [m], line: 6, desc: `找到了！下标为 ${m}` });
        return;
      }
      if (a[m] < target) left = m + 1; else right = m - 1;
    }
    yield mk(a, { type: "done", indices: [], line: 6, desc: `未找到 ${target}` });
  };

  /* ==================== 图搜索 ==================== */
  function neighbors(grid, c) {
    const out = [];
    const dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    for (const [dr, dc] of dirs) {
      const r = c[0] + dr, col = c[1] + dc;
      if (r >= 0 && r < grid.rows && col >= 0 && col < grid.cols && !grid.walls.has(r + "," + col)) out.push([r, col]);
    }
    return out;
  }
  function reconstruct(parent, startKey, endKey) {
    const path = [];
    let cur = endKey;
    while (cur && cur !== startKey) {
      const parts = cur.split(",").map(Number);
      path.push(parts);
      cur = parent.get(cur);
    }
    const parts = startKey.split(",").map(Number);
    path.push(parts);
    return path.reverse();
  }

  ALG.bfs = function* (grid) {
    const start = grid.start, end = grid.end;
    const startK = key(start), endK = key(end);
    const queue = [start], visited = new Set([startK]), parent = new Map();
    yield mk([], { type: "frontier", cell: start, line: 1, desc: "起点入队", stats: { visits: 1 } });
    let found = false;
    while (queue.length) {
      const cur = queue.shift(), curK = key(cur);
      yield mk([], { type: "visit", cell: cur, line: 3, desc: `出队 (${cur[0]}, ${cur[1]})`, stats: { visits: 1 } });
      if (curK === endK) { found = true; break; }
      for (const nb of neighbors(grid, cur)) {
        const nk = key(nb);
        if (!visited.has(nk)) {
          visited.add(nk);
          parent.set(nk, curK);
          queue.push(nb);
          yield mk([], { type: "frontier", cell: nb, line: 6, desc: `邻居 (${nb[0]}, ${nb[1]}) 入队`, stats: { visits: 1 } });
        }
      }
    }
    yield mk([], { type: found ? "path" : "done", path: found ? reconstruct(parent, startK, endK) : [], line: 7, desc: found ? "到达终点，回溯最短路径" : "终点不可达" });
  };

  ALG.dfs = function* (grid) {
    const start = grid.start, end = grid.end;
    const startK = key(start), endK = key(end);
    const stack = [start], visited = new Set([startK]), parent = new Map();
    yield mk([], { type: "frontier", cell: start, line: 1, desc: "起点入栈", stats: { visits: 1 } });
    let found = false;
    while (stack.length) {
      const cur = stack.pop(), curK = key(cur);
      yield mk([], { type: "visit", cell: cur, line: 3, desc: `出栈 (${cur[0]}, ${cur[1]})`, stats: { visits: 1 } });
      if (curK === endK) { found = true; break; }
      for (const nb of neighbors(grid, cur)) {
        const nk = key(nb);
        if (!visited.has(nk)) {
          visited.add(nk);
          parent.set(nk, curK);
          stack.push(nb);
          yield mk([], { type: "frontier", cell: nb, line: 6, desc: `邻居 (${nb[0]}, ${nb[1]}) 入栈`, stats: { visits: 1 } });
        }
      }
    }
    yield mk([], { type: found ? "path" : "done", path: found ? reconstruct(parent, startK, endK) : [], line: 7, desc: found ? "到达终点，回溯路径（不保证最短）" : "终点不可达" });
  };

  function* weightedSearch(grid, useHeuristic) {
    const start = grid.start, end = grid.end;
    const startK = key(start), endK = key(end);
    const dist = new Map([[startK, 0]]), parent = new Map();
    const pq = [[0, start]], visited = new Set();
    const h = c => Math.abs(c[0] - end[0]) + Math.abs(c[1] - end[1]);
    yield mk([], { type: "frontier", cell: start, line: 1, desc: useHeuristic ? "起点加入 open 表，f = g + h" : "起点加入优先队列，dist = 0", stats: { visits: 1 } });
    let found = false;
    while (pq.length) {
      pq.sort((a, b) => a[0] - b[0]);
      const [d, cur] = pq.shift(), curK = key(cur);
      if (visited.has(curK)) continue;
      visited.add(curK);
      yield mk([], { type: "visit", cell: cur, line: 3, desc: `取出 (${cur[0]}, ${cur[1]})，累计代价 ${d}`, stats: { visits: 1 } });
      if (curK === endK) { found = true; break; }
      for (const nb of neighbors(grid, cur)) {
        const nk = key(nb), nd = d + 1;
        if (nd < (dist.get(nk) === undefined ? Infinity : dist.get(nk))) {
          dist.set(nk, nd);
          parent.set(nk, curK);
          const priority = useHeuristic ? nd + h(nb) : nd;
          pq.push([priority, nb]);
          yield mk([], { type: "frontier", cell: nb, line: 6, desc: `松弛邻居 (${nb[0]}, ${nb[1]})，代价 ${nd}`, stats: { visits: 1 } });
        }
      }
    }
    yield mk([], { type: found ? "path" : "done", path: found ? reconstruct(parent, startK, endK) : [], line: 7, desc: found ? "到达终点，回溯最短路径" : "终点不可达" });
  }
  ALG.dijkstra = function* (grid) { yield* weightedSearch(grid, false); };
  ALG.astar = function* (grid) { yield* weightedSearch(grid, true); };

  window.ALGORITHMS = { get: id => ALG[id] };
})();
