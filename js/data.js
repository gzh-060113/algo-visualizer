/* 算法元数据：名称、说明、复杂度、伪代码、稳定性、适用场景 */
window.ALGO_DATA = {
  sorting: [
    {
      id: "bubble", name: "冒泡排序", en: "Bubble Sort",
      desc: "反复交换相邻的逆序元素，每一趟都会把当前最大的元素“浮”到末尾。实现最简单，但交换次数多。",
      stable: "稳定", use: "教学演示、近乎有序的小数组",
      complexity: { best: "O(n)", avg: "O(n²)", worst: "O(n²)", space: "O(1)" },
      pseudo: ["for i = 0 to n-2:", "  for j = 0 to n-i-2:", "    if a[j] > a[j+1]:", "      swap(a[j], a[j+1])", "return a"]
    },
    {
      id: "selection", name: "选择排序", en: "Selection Sort",
      desc: "每趟在未排序区间里找最小值，和区间第一个元素交换。比较次数固定，但交换次数很少。",
      stable: "不稳定", use: "交换成本高的场景（如大结构体）",
      complexity: { best: "O(n²)", avg: "O(n²)", worst: "O(n²)", space: "O(1)" },
      pseudo: ["for i = 0 to n-2:", "  min = i", "  for j = i+1 to n-1:", "    if a[j] < a[min]: min = j", "  swap(a[i], a[min])", "return a"]
    },
    {
      id: "insertion", name: "插入排序", en: "Insertion Sort",
      desc: "像整理扑克牌一样，把当前元素插入到前面已排好序的区间里。数据越接近有序，效率越高。",
      stable: "稳定", use: "小规模或近乎有序的数据",
      complexity: { best: "O(n)", avg: "O(n²)", worst: "O(n²)", space: "O(1)" },
      pseudo: ["for i = 1 to n-1:", "  key = a[i]; j = i-1", "  while j >= 0 and a[j] > key:", "    a[j+1] = a[j]; j--", "  a[j+1] = key", "return a"]
    },
    {
      id: "shell", name: "希尔排序", en: "Shell Sort",
      desc: "插入排序的改进版：先按较大间隔分组排序，逐步缩小间隔到 1。减少了元素移动距离，性能介于 O(n log n) 与 O(n²) 之间。",
      stable: "不稳定", use: "中等规模数据，插入排序的实用升级",
      complexity: { best: "O(n log n)", avg: "O(n^1.3)", worst: "O(n²)", space: "O(1)" },
      pseudo: ["gap = n/2", "while gap > 0:", "  for i = gap to n-1:", "    tmp = a[i]; j = i", "    while j >= gap and a[j-gap] > tmp:", "      a[j] = a[j-gap]; j -= gap", "    a[j] = tmp", "  gap /= 2", "return a"]
    },
    {
      id: "merge", name: "归并排序", en: "Merge Sort",
      desc: "分治思想的代表：把数组对半拆到只有一个元素，再两两归并成有序数组。稳定，且最坏情况也是 O(n log n)。",
      stable: "稳定", use: "需要稳定排序、链表排序",
      complexity: { best: "O(n log n)", avg: "O(n log n)", worst: "O(n log n)", space: "O(n)" },
      pseudo: ["mergeSort(a, l, r):", "  if l >= r: return", "  m = (l + r) / 2", "  mergeSort(a,l,m); mergeSort(a,m+1,r)", "  merge(a,l,m,r)", "merge: 按序合并两个子数组"]
    },
    {
      id: "quick", name: "快速排序", en: "Quick Sort",
      desc: "选一个主元，把小的放左边、大的放右边，再递归处理两侧。平均性能最好，但最坏情况下会退化到 O(n²)。",
      stable: "不稳定", use: "通用排序首选，工程中最常用",
      complexity: { best: "O(n log n)", avg: "O(n log n)", worst: "O(n²)", space: "O(log n)" },
      pseudo: ["quickSort(a, l, r):", "  if l >= r: return", "  p = partition(a, l, r)", "  quickSort(a, l, p-1)", "  quickSort(a, p+1, r)", "partition: 选主元，小的放左，大的放右"]
    },
    {
      id: "heap", name: "堆排序", en: "Heap Sort",
      desc: "先建成大顶堆，再不断把堆顶最大值换到末尾并下沉调整。原地排序，最坏情况依然是 O(n log n)。",
      stable: "不稳定", use: "内存受限、需要最坏情况保证",
      complexity: { best: "O(n log n)", avg: "O(n log n)", worst: "O(n log n)", space: "O(1)" },
      pseudo: ["buildMaxHeap(a)", "for i = n-1 down to 1:", "  swap(a[0], a[i])", "  heapify(a, 0, i)", "heapify: 下沉调整维护大顶堆"]
    },
    {
      id: "radix", name: "基数排序", en: "Radix Sort",
      desc: "不比较元素大小，而是按位（个位、十位……）依次用计数排序分桶。适合位数固定的整数。",
      stable: "稳定", use: "整数、定长字符串、大批量数据",
      complexity: { best: "O(d(n+k))", avg: "O(d(n+k))", worst: "O(d(n+k))", space: "O(n+k)" },
      pseudo: ["max = max(a); exp = 1", "while max / exp > 0:", "  count = [0]*10; out = []", "  for x in a: count[(x/exp)%10]++", "  for i = 1..9: count[i] += count[i-1]", "  for x in reversed(a): out[--count[digit]] = x", "  a = out; exp *= 10", "return a"]
    }
  ],

  searching: [
    {
      id: "linear", name: "线性查找", en: "Linear Search",
      desc: "从头到尾逐个比较，找到目标就返回下标。不要求数组有序，但最坏要检查每一个元素。",
      stable: "—", use: "无序小数组、链表",
      complexity: { best: "O(1)", avg: "O(n)", worst: "O(n)", space: "O(1)" },
      pseudo: ["for i = 0 to n-1:", "  if a[i] == target: return i", "return -1"]
    },
    {
      id: "binary", name: "二分查找", en: "Binary Search",
      desc: "每次取中间元素比较，根据大小丢掉一半区间。要求数组有序，效率远高于线性查找。",
      stable: "—", use: "有序静态数组",
      complexity: { best: "O(1)", avg: "O(log n)", worst: "O(log n)", space: "O(1)" },
      pseudo: ["l = 0; r = n-1", "while l <= r:", "  m = (l + r) / 2", "  if a[m] == target: return m", "  if a[m] < target: l = m+1", "  else: r = m-1", "return -1"]
    },
    {
      id: "jump", name: "跳跃查找", en: "Jump Search",
      desc: "先以固定步长 √n 向前跳，找到目标所在区间后再线性查找。在二分查找代价较高时有优势。",
      stable: "—", use: "有序数组、顺序读取较快的存储",
      complexity: { best: "O(1)", avg: "O(√n)", worst: "O(√n)", space: "O(1)" },
      pseudo: ["step = sqrt(n); prev = 0", "while a[min(prev+step,n)-1] < target:", "  prev += step; if prev >= n: return -1", "for i = prev to min(prev+step,n)-1:", "  if a[i] == target: return i", "return -1"]
    },
    {
      id: "exponential", name: "指数查找", en: "Exponential Search",
      desc: "先用 1,2,4,8… 的指数间隔快速定位上界，再在区间内二分。适合目标靠近数组开头或长度未知的有序序列。",
      stable: "—", use: "无界有序序列、目标靠前",
      complexity: { best: "O(1)", avg: "O(log n)", worst: "O(log n)", space: "O(1)" },
      pseudo: ["if a[0] == target: return 0", "i = 1", "while i < n and a[i] < target: i *= 2", "l = i/2; r = min(i, n-1)", "binary search in a[l..r]", "return index or -1"]
    }
  ],

  pathfinding: [
    {
      id: "bfs", name: "广度优先搜索", en: "BFS",
      desc: "用队列一层一层向外扩展，第一次到达终点时走的步数一定最少。适合无权图的最短路径。",
      stable: "—", use: "无权图最短路、层数遍历",
      complexity: { best: "O(V+E)", avg: "O(V+E)", worst: "O(V+E)", space: "O(V)" },
      pseudo: ["queue = [start]; visited = {start}", "while queue not empty:", "  cur = queue.pop()", "  for nb in neighbors(cur):", "    if nb not visited:", "      visited.add(nb); queue.push(nb)", "return path"]
    },
    {
      id: "dfs", name: "深度优先搜索", en: "DFS",
      desc: "用栈一路走到底，走不通再回退。能找到一条路径，但不保证最短。",
      stable: "—", use: "连通性检测、拓扑排序",
      complexity: { best: "O(V+E)", avg: "O(V+E)", worst: "O(V+E)", space: "O(V)" },
      pseudo: ["stack = [start]; visited = {start}", "while stack not empty:", "  cur = stack.pop()", "  for nb in neighbors(cur):", "    if nb not visited:", "      visited.add(nb); stack.push(nb)", "return path"]
    },
    {
      id: "dijkstra", name: "Dijkstra 算法", en: "Dijkstra",
      desc: "每次从优先队列取出当前距离起点最近的节点并松弛邻居。网格中每步代价相同，因此结果也是最短路径。",
      stable: "—", use: "带权图最短路",
      complexity: { best: "O(E log V)", avg: "O(E log V)", worst: "O(E log V)", space: "O(V)" },
      pseudo: ["dist[start] = 0; pq = [(0,start)]", "while pq not empty:", "  d,cur = pq.pop_min()", "  for nb in neighbors(cur):", "    if d + w < dist[nb]:", "      dist[nb] = d + w; pq.push(nb)", "return path"]
    },
    {
      id: "astar", name: "A* 搜索", en: "A* Search",
      desc: "在 Dijkstra 的基础上加入曼哈顿距离启发函数，优先探索更靠近终点的节点，通常比 BFS 扩展更少格子。",
      stable: "—", use: "游戏寻路、地图导航",
      complexity: { best: "O(E)", avg: "O(E log V)", worst: "O(V²)", space: "O(V)" },
      pseudo: ["open = [start]; g[start] = 0", "while open not empty:", "  cur = node with min f = g + h", "  for nb in neighbors(cur):", "    if new_g < g[nb]:", "      g[nb] = new_g; open.push(nb)", "return path"]
    }
  ]
};
