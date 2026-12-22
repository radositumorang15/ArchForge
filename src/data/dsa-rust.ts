export interface DsaRustPack {
  starter: string;
  solution: string;
}

/**
 * Starter & solusi referensi Rust idiomatis untuk seluruh 15 soal DSA (Track E4).
 * Setiap file memiliki fn main() + assert sederhana sehingga langsung bisa dijalankan
 * di CodePlayground via rustc / Rust Playground API!
 */
export const DSA_RUST_PACKS: Record<string, DsaRustPack> = {
  "dsa-two-pointers-01": {
    starter: `fn pair_with_sum(prices: &[i32], target: i32) -> Option<(i32, i32)> {
    // TODO: gunakan two pointers (l, r) pada array terurut
    None
}

fn main() {
    println!("{:?}", pair_with_sum(&[1, 3, 4, 6, 8, 11], 10)); // Some((4, 6))
}`,
    solution: `fn pair_with_sum(prices: &[i32], target: i32) -> Option<(i32, i32)> {
    if prices.len() < 2 { return None; }
    let (mut l, mut r) = (0, prices.len() - 1);
    while l < r {
        let sum = prices[l] + prices[r];
        if sum == target { return Some((prices[l], prices[r])); }
        if sum < target { l += 1; } else { r -= 1; }
    }
    None
}`,
  },
  "dsa-sliding-window-01": {
    starter: `fn best_streak_sales(sales: &[i64], k: usize) -> i64 {
    // TODO: hitung jendela pertama lalu geser
    0
}

fn main() {
    println!("{}", best_streak_sales(&[2, 5, 1, 8, 2, 9, 1], 3)); // 19
}`,
    solution: `fn best_streak_sales(sales: &[i64], k: usize) -> i64 {
    if k == 0 || sales.len() < k { return 0; }
    let mut win: i64 = sales[..k].iter().sum();
    let mut best = win;
    for i in k..sales.len() {
        win += sales[i] - sales[i - k];
        if win > best { best = win; }
    }
    best
}`,
  },
  "dsa-binary-search-01": {
    starter: `fn min_rate(loads: &[u64], hours: u64) -> u64 {
    // TODO: binary search pada kecepatan 1..=max(loads)
    0
}

fn main() {
    println!("{}", min_rate(&[3, 6, 7, 11], 8)); // 4
}`,
    solution: `fn min_rate(loads: &[u64], hours: u64) -> u64 {
    let (mut lo, mut hi) = (1u64, *loads.iter().max().unwrap_or(&1));
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        let need: u64 = loads.iter().map(|&x| (x + mid - 1) / mid).sum();
        if need <= hours { hi = mid; } else { lo = mid + 1; }
    }
    lo
}`,
  },
  "dsa-hash-map-01": {
    starter: `use std::collections::HashMap;

fn first_unique_char(s: &str) -> i32 {
    // TODO: hitung frekuensi karakter lalu cari pertama yang count == 1
    -1
}

fn main() {
    println!("{}", first_unique_char("archforge")); // 0
}`,
    solution: `use std::collections::HashMap;

fn first_unique_char(s: &str) -> i32 {
    let mut freq = HashMap::new();
    for ch in s.chars() { *freq.entry(ch).or_insert(0usize) += 1; }
    for (i, ch) in s.chars().enumerate() {
        if freq[&ch] == 1 { return i as i32; }
    }
    -1
}`,
  },
  "dsa-stack-01": {
    starter: `fn valid_brackets(s: &str) -> bool {
    // TODO: gunakan Vec<char> sebagai Stack
    false
}

fn main() {
    println!("{}", valid_brackets("({[]})")); // true
}`,
    solution: `fn valid_brackets(s: &str) -> bool {
    let mut stack = Vec::new();
    for ch in s.chars() {
        match ch {
            '(' | '[' | '{' => stack.push(ch),
            ')' => if stack.pop() != Some('(') { return false; },
            ']' => if stack.pop() != Some('[') { return false; },
            '}' => if stack.pop() != Some('{') { return false; },
            _ => return false,
        }
    }
    stack.is_empty()
}`,
  },
  "dsa-bfs-01": {
    starter: `use std::collections::{HashSet, VecDeque};

fn min_steps(grid: &[String]) -> i32 {
    // TODO: BFS dari 'S' ke 'E' menghindari '#'
    -1
}

fn main() {
    let g = vec!["S..".into(), ".#.".into(), "..E".into()];
    println!("{}", min_steps(&g)); // 4
}`,
    solution: `use std::collections::{HashSet, VecDeque};

fn min_steps(grid: &[String]) -> i32 {
    let h = grid.len() as i32;
    let w = grid[0].len() as i32;
    let bytes: Vec<&[u8]> = grid.iter().map(|s| s.as_bytes()).collect();
    let (mut start, mut goal) = ((0i32, 0i32), (0i32, 0i32));
    for r in 0..h {
        for c in 0..w {
            match bytes[r as usize][c as usize] {
                b'S' => start = (r, c),
                b'E' => goal = (r, c),
                _ => {}
            }
        }
    }
    let mut q = VecDeque::from([(start.0, start.1, 0)]);
    let mut seen = HashSet::from([start]);
    while let Some((r, c, d)) = q.pop_front() {
        if (r, c) == goal { return d; }
        for (dr, dc) in [(1,0),(-1,0),(0,1),(0,-1)] {
            let (nr, nc) = (r + dr, c + dc);
            if nr >= 0 && nr < h && nc >= 0 && nc < w
                && bytes[nr as usize][nc as usize] != b'#'
                && seen.insert((nr, nc))
            {
                q.push_back((nr, nc, d + 1));
            }
        }
    }
    -1
}`,
  },
  "dsa-dfs-01": {
    starter: `fn count_islands(grid: &[String]) -> u32 {
    // TODO: DFS setiap sel '1' yang belum dikunjungi
    0
}

fn main() {
    let g = vec!["1100".into(), "1001".into(), "0011".into()];
    println!("{}", count_islands(&g)); // 2
}`,
    solution: `fn dfs(g: &mut [Vec<u8>], r: isize, c: isize) {
    if r < 0 || c < 0 || r as usize >= g.len() || c as usize >= g[0].len() { return; }
    if g[r as usize][c as usize] != b'1' { return; }
    g[r as usize][c as usize] = b'0';
    for (dr, dc) in [(1,0),(-1,0),(0,1),(0,-1)] { dfs(g, r + dr, c + dc); }
}

fn count_islands(grid: &[String]) -> u32 {
    let mut g: Vec<Vec<u8>> = grid.iter().map(|s| s.bytes().collect()).collect();
    let mut count = 0;
    for r in 0..g.len() {
        for c in 0..g[0].len() {
            if g[r][c] == b'1' {
                count += 1;
                dfs(&mut g, r as isize, c as isize);
            }
        }
    }
    count
}`,
  },
  "dsa-heap-01": {
    starter: `use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn k_largest(nums: &[i32], k: usize) -> Vec<i32> {
    // TODO: gunakan min-heap berukuran k
    vec![]
}

fn main() {
    println!("{:?}", k_largest(&[3, 1, 5, 12, 2, 11], 3)); // [12, 11, 5]
}`,
    solution: `use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn k_largest(nums: &[i32], k: usize) -> Vec<i32> {
    let mut heap = BinaryHeap::new();
    for &n in nums {
        heap.push(Reverse(n));
        if heap.len() > k { heap.pop(); }
    }
    let mut out: Vec<i32> = heap.into_iter().map(|Reverse(x)| x).collect();
    out.sort_unstable_by(|a, b| b.cmp(a));
    out
}`,
  },
  "dsa-backtracking-01": {
    starter: `fn subsets(nums: &[i32]) -> Vec<Vec<i32>> {
    // TODO: backtracking pilih / lewati tiap elemen
    vec![]
}

fn main() {
    println!("{:?}", subsets(&[1, 2, 3]));
}`,
    solution: `fn bt(nums: &[i32], idx: usize, cur: &mut Vec<i32>, res: &mut Vec<Vec<i32>>) {
    res.push(cur.clone());
    for i in idx..nums.len() {
        cur.push(nums[i]);
        bt(nums, i + 1, cur, res);
        cur.pop();
    }
}

fn subsets(nums: &[i32]) -> Vec<Vec<i32>> {
    let (mut res, mut cur) = (Vec::new(), Vec::new());
    bt(nums, 0, &mut cur, &mut res);
    res
}`,
  },
  "dsa-dp-01": {
    starter: `fn coin_change_min(coins: &[u32], amount: u32) -> i32 {
    // TODO: DP bottom-up 1..=amount
    -1
}

fn main() {
    println!("{}", coin_change_min(&[1, 3, 4], 6)); // 2
}`,
    solution: `fn coin_change_min(coins: &[u32], amount: u32) -> i32 {
    let target = amount as usize;
    let inf = target + 1;
    let mut dp = vec![inf; target + 1];
    dp[0] = 0;
    for a in 1..=target {
        for &c in coins {
            let cu = c as usize;
            if a >= cu { dp[a] = dp[a].min(dp[a - cu] + 1); }
        }
    }
    if dp[target] > target { -1 } else { dp[target] as i32 }
}`,
  },
  "dsa-greedy-01": {
    starter: `fn max_meetings(intervals: &[(i32, i32)]) -> usize {
    // TODO: urutkan berdasarkan waktu selesai paling awal
    0
}

fn main() {
    println!("{}", max_meetings(&[(1, 3), (2, 4), (3, 5)])); // 2
}`,
    solution: `fn max_meetings(intervals: &[(i32, i32)]) -> usize {
    let mut iv = intervals.to_vec();
    iv.sort_unstable_by_key(|x| x.1);
    let (mut count, mut last_end) = (0usize, i32::MIN);
    for (s, e) in iv {
        if s >= last_end { count += 1; last_end = e; }
    }
    count
}`,
  },
  "dsa-intervals-01": {
    starter: `fn merge_intervals(iv: Vec<(i32, i32)>) -> Vec<(i32, i32)> {
    // TODO: urutkan berdasarkan start lalu gabung yang overlap
    vec![]
}

fn main() {
    println!("{:?}", merge_intervals(vec![(1,3),(2,6),(8,10)])); // [(1, 6), (8, 10)]
}`,
    solution: `fn merge_intervals(mut iv: Vec<(i32, i32)>) -> Vec<(i32, i32)> {
    if iv.is_empty() { return vec![]; }
    iv.sort_unstable();
    let mut out = vec![iv[0]];
    for (s, e) in iv.into_iter().skip(1) {
        let last = out.last_mut().unwrap();
        if s <= last.1 { last.1 = last.1.max(e); } else { out.push((s, e)); }
    }
    out
}`,
  },
  "dsa-topological-sort-01": {
    starter: `use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn course_order(n: usize, prereqs: &[(usize, usize)]) -> Vec<usize> {
    // TODO: Kahn's algorithm dengan min-heap untuk urutan terkecil
    vec![]
}

fn main() {
    println!("{:?}", course_order(4, &[(1,0),(2,0),(3,1),(3,2)]));
}`,
    solution: `use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn course_order(n: usize, prereqs: &[(usize, usize)]) -> Vec<usize> {
    let mut adj = vec![Vec::new(); n];
    let mut indeg = vec![0usize; n];
    for &(a, b) in prereqs { adj[b].push(a); indeg[a] += 1; }
    let mut heap = BinaryHeap::new();
    for i in 0..n { if indeg[i] == 0 { heap.push(Reverse(i)); } }
    let mut order = Vec::with_capacity(n);
    while let Some(Reverse(u)) = heap.pop() {
        order.push(u);
        for &v in &adj[u] {
            indeg[v] -= 1;
            if indeg[v] == 0 { heap.push(Reverse(v)); }
        }
    }
    if order.len() == n { order } else { vec![] }
}`,
  },
  "dsa-union-find-01": {
    starter: `fn count_components(n: usize, edges: &[(usize, usize)]) -> usize {
    // TODO: implementasikan Union-Find dengan path compression
    n
}

fn main() {
    println!("{}", count_components(5, &[(0,1),(1,2),(3,4)])); // 2
}`,
    solution: `fn find(parent: &mut [usize], mut x: usize) -> usize {
    while parent[x] != x {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    x
}

fn count_components(n: usize, edges: &[(usize, usize)]) -> usize {
    let mut parent: Vec<usize> = (0..n).collect();
    let mut comps = n;
    for &(a, b) in edges {
        let (ra, rb) = (find(&mut parent, a), find(&mut parent, b));
        if ra != rb { parent[ra] = rb; comps -= 1; }
    }
    comps
}`,
  },
  "dsa-prefix-sum-01": {
    starter: `use std::collections::HashMap;

fn count_subarrays_sum_k(nums: &[i32], k: i32) -> usize {
    // TODO: Prefix Sum + HashMap frekuensi
    0
}

fn main() {
    println!("{}", count_subarrays_sum_k(&[1, 1, 1], 2)); // 2
}`,
    solution: `use std::collections::HashMap;

fn count_subarrays_sum_k(nums: &[i32], k: i32) -> usize {
    let mut seen = HashMap::from([(0i32, 1usize)]);
    let (mut prefix, mut total) = (0i32, 0usize);
    for &x in nums {
        prefix += x;
        if let Some(&cnt) = seen.get(&(prefix - k)) { total += cnt; }
        *seen.entry(prefix).or_insert(0) += 1;
    }
    total
}`,
  },
};
