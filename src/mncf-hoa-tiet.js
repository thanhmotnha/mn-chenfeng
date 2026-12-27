/*!
 * mncf-hoa-tiet.js — Một Nhà · Họa tiết vách thờ (bản 1.48.2): chữ vạn cổ, họa tiết tròn, vành và diềm hồi văn, hoa sen.
 * Tự vẽ theo hoa văn truyền thống, không chép mẫu của ai. HÀM THUẦN: trả về ô thủng (vùng gỗ bị cắt bỏ), gốc ở tâm hoặc góc trái dưới.
 * Cách làm: dựng phần GỖ rồi lấy vùng trống trừ đi gỗ. Còn mảnh gỗ rời thì tự bắc cầu, nên không bao giờ có mảnh rơi.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = (require('./lib-da-giac.js'), require('./lib-chu.js'), factory(globalThis.MNCFDaGiac, globalThis.MNCFChu));
  else root.MNCFHoaTiet = factory(root.MNCFDaGiac, root.MNCFChu);
})(typeof self !== 'undefined' ? self : this, function (DG, Chu) {
  'use strict';
  let DAO = 6;   // dao phay (mm), `datDao` đổi trước mỗi lần dựng; mọi chỗ nhớ kết quả đều ghi kèm cỡ dao
  const CAU = 10, GO_MIN = 5, PI = Math.PI;
  const r3 = (v) => Math.round(v * 1000) / 1000 + 0, dt = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2, cv = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + Math.hypot(b[0] - a[0], b[1] - a[1]) }, 0);
  const tron = (cx, cy, r, n) => { n = n || Math.max(24, Math.min(120, Math.round(r))); return Array.from({ length: n }, (_, i) => [cx + r * Math.cos((2 * PI * i) / n), cy + r * Math.sin((2 * PI * i) / n)]) };
  const hcn = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  /** Bỏ điểm thừa trên đường gần thẳng (lệch dưới e mm). */
  function gon(p, e = 0.06) {
    const n = p.length; if (n < 5) return p; let k = 0, xa = 0; p.forEach((a, i) => { const d = Math.hypot(a[0] - p[0][0], a[1] - p[0][1]); if (d > xa) { xa = d; k = i } });
    const f = (q) => { let m = 0, j = 0; const a = q[0], b = q[q.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (let i = 1; i < q.length - 1; i++) { const d = Math.abs((b[0] - a[0]) * (q[i][1] - a[1]) - (b[1] - a[1]) * (q[i][0] - a[0])) / L; if (d > m) { m = d; j = i } } return m > e ? f(q.slice(0, j + 1)).slice(0, -1).concat(f(q.slice(j))) : [a, b] };
    return f(p.slice(0, k + 1)).slice(0, -1).concat(f(p.slice(k).concat([p[0]])).slice(0, -1));
  }
  // đường ngoài của mỗi vùng còn lại; mảnh vụn dao không vào được thì bỏ (để đặc)
  const raLo = (kq) => kq.map((q) => q[0].map(([x, y]) => [r3(x), r3(y), 0])).filter((p) => p.length > 2).map((p) => (dt(p) < 0 ? p.reverse() : p)).filter((p) => dt(p) > 60 && (4 * dt(p)) / cv(p) >= DAO + 2);
  // chỗ hẹp hơn dao thì để đặc, góc trong bo theo dao: đúng hình máy cắt ra
  const theoDao = (V) => {
    const ds = raLo(DG.noi(DG.noi(V, -DAO / 2), DAO / 2)).sort((a, b) => dt(b) - dt(a)), hop = (p) => [Math.min(...p.map((a) => a[0])), Math.min(...p.map((a) => a[1])), Math.max(...p.map((a) => a[0])), Math.max(...p.map((a) => a[1]))], H = ds.map(hop), ra = [];
    // khe thắt lại đúng cỡ dao thì tách thành hai ô cách nhau một sợi gỗ: ô nhỏ nhường, giữ gỗ giữa hai ô từ GO_MIN
    ds.forEach((p, i) => { const che = ds.filter((_, j) => j < i && H[j][0] < H[i][2] + GO_MIN && H[j][2] > H[i][0] - GO_MIN && H[j][1] < H[i][3] + GO_MIN && H[j][3] > H[i][1] - GO_MIN); ra.push(...(che.length ? raLo(DG.tru([[p]], DG.noi(che.map((q) => [q]), GO_MIN))) : [p])) });
    return ra.map((p) => gon(p));
  };

  // ---- chữ vạn cổ (vạn tự cẩm): nan dài đan nhau, lặp mỗi 10 ô; có cả hai chiều chữ vạn đối xứng nhau nên nhìn mặt nào cũng như nhau ----
  // [x0, y0, x1, y1] theo ô; mỗi thanh lặp lại một lần nữa ở (+5, +5)
  const VAN = (() => { const H = [[0, 0, 1], [2, 0, 3], [4, 0, 5], [6, 0, 7], [0, 1, 2], [5, 1, 7], [9, 2, 10], [1, 2, 2], [5, 2, 6], [7, 2, 8], [5, 3, 12], [5, 4, 12]], D = [[3, 0, 7], [4, 0, 7], [1, 0, 2], [1, 5, 7], [2, 0, 1], [2, 2, 3], [2, 4, 5], [2, 6, 7], [0, 1, 2], [0, 5, 6], [0, 7, 8], [0, 9, 10]];
    const T = [...H.map(([x, y, e]) => [x, y, e, y]), ...D.map(([x, y, e]) => [x, y, x, e]), [3, 1.75, 4, 1.75], [3, 5.25, 4, 5.25], [6.75, 3, 6.75, 4], [10.25, 3, 10.25, 4]]; return T.concat(T.map(([a, b, c, d]) => [a + 5, b + 5, c + 5, d + 5])) })();
  function vanCo(iw, ih, b, o) {
    const c = Math.SQRT1_2, R = Math.hypot(iw, ih) / 2 / o + 1, n = Math.ceil(R / 10) + 1, go = [], h = b / 2, thay = new Set();
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const [x0, y0, x1, y1] of VAN) {
      const X0 = x0 - 1 + 10 * i, Y0 = y0 - 1 + 10 * j, k = [X0, Y0, x1 - x0, y1 - y0].join(); if (thay.has(k)) continue; thay.add(k);   // tâm tấm nằm đúng giữa một chữ vạn
      const q = hcn(X0 * o - h, Y0 * o - h, (X0 + x1 - x0) * o + h, (Y0 + y1 - y0) * o + h).map(([u, v]) => [iw / 2 + (u - v) * c, ih / 2 - (u + v) * c]);
      if (Math.max(...q.map((p) => p[0])) <= 0 || Math.min(...q.map((p) => p[0])) >= iw || Math.max(...q.map((p) => p[1])) <= 0 || Math.min(...q.map((p) => p[1])) >= ih) continue; go.push([q]) }
    // ô bị mép khung cắt ngang: làm theo dao để không còn mũi nhọn, sợi gỗ mảnh
    const lo = raLo(DG.tru([[hcn(0, 0, iw, ih)]], go)).map((p) => gon(p, 0.02)), mep = (p) => p.some(([x, y]) => x < 0.01 || y < 0.01 || x > iw - 0.01 || y > ih - 0.01); return lo.filter((p) => !mep(p)).concat(theoDao(lo.filter(mep).map((p) => [p])).map((p) => p.map(([x, y]) => [Math.max(0, Math.min(iw, x)), Math.max(0, Math.min(ih, y)), 0])));
  }

  // ---- hồi văn: mỗi nhịp 6 cột × 5 hàng, một cột nối suốt giữ hai mép, hai móc gài vào nhau ----
  const MOC = [[0, 0, 1, 5], [1, 3, 3, 4], [4, 1, 5, 5], [2, 1, 4, 2]];   // [cột 0, hàng 0, cột 1, hàng 1] phần gỗ
  /** Dải hồi văn dài L, rộng m, gốc góc trái dưới. */
  function daiHoi(L, m) { const c = m / 5, n = Math.max(1, Math.round((L / c - 1) / 6)), k = L / (6 * n + 1), go = []; for (let i = 0; i < n; i++) for (const [a, b, d, e] of MOC) go.push([hcn((6 * i + 1 + a) * k, b * c - (b ? 0 : 1), (6 * i + 1 + d) * k, e * c + (e === 5 ? 1 : 0))]); return { lo: raLo(DG.tru([[hcn(0, 0, L, m)]], go)), hep: Math.min(c, k) } }
  /** Vành hồi văn quanh tâm, từ bán kính r0 tới r1. */
  function vanhHoi(r0, r1) {
    const c = (r1 - r0) / 5, n = 4 * Math.max(2, Math.round((PI * (r0 + r1)) / (6 * c) / 4)), g = (2 * PI) / n / 6, lo = [];
    const cung = (a0, a1, b0, b1) => { const k = Math.max(1, Math.ceil(((a1 - a0) * g) / 0.05)), P = (a, b) => [(r0 + b * c) * Math.cos(a * g), (r0 + b * c) * Math.sin(a * g)], p = []; for (let i = 0; i <= k; i++) p.push(P(a0 + ((a1 - a0) * i) / k, b1)); for (let i = k; i >= 0; i--) p.push(P(a0 + ((a1 - a0) * i) / k, b0)); return p };
    for (let i = 0; i < n; i++) { const o = 6 * i - 0.5; lo.push(...raLo(DG.tru([[cung(o + 1, o + 6, 0, 5)]], MOC.slice(1).map(([a, b, d, e]) => [cung(o + a, o + d, b, e === 5 ? 5.2 : e)])))) }
    return lo;
  }

  // ---- ô diềm: gốc góc trái dưới, cạnh m, đã chừa nửa nan mỗi bên ----
  const O = {
    batgiac(m, b, M = m) { const q = m - b, Q = M - b, k = q * 0.31, s = Math.max(DAO + 4, q - k - b), f = (x, y) => [b / 2 + x, b / 2 + y], z = (q - s) / 2, Z = (Q - s) / 2; return [[f(0, 0), f(k, 0), f(0, k)], [f(Q, 0), f(Q, k), f(Q - k, 0)], [f(Q, q), f(Q - k, q), f(Q, q - k)], [f(0, q), f(0, q - k), f(k, q)], [f(Z, z), f(Q - Z, z), f(Q - Z, q - z), f(Z, q - z)]] },
    hoa8(m, b) { const R = (m - b) / 2, ra = []; for (let i = 0; i < 8; i++) { const a = (i * PI) / 4, L = i % 2 ? R * 1.12 : R, r = R * 0.3, w = Math.tan(PI / 8), p = [[r, -(r * w - 2.6)], [L * 0.72, -(L * 0.72 * w - 3.2)], [L, 0], [L * 0.72, L * 0.72 * w - 3.2], [r, r * w - 2.6]]; ra.push(p.map(([x, y]) => [m / 2 + x * Math.cos(a) - y * Math.sin(a), m / 2 + x * Math.sin(a) + y * Math.cos(a)])) } return ra },
  };
  /** Chỉ góc: đường chỉ mảnh chạy quanh, bốn góc thắt nút. Khung w × h gốc góc trái dưới, nét rộng c. */
  function chiGoc(w, h, c) {
    const lo = [], u = 2 * c, e = c / 2, net = (x0, y0, x1, y1) => hcn(Math.min(x0, x1) - e, Math.min(y0, y1) - e, Math.max(x0, x1) + e, Math.max(y0, y1) + e), V = [];
    for (const [X, Y, sx, sy] of [[e, e, 1, 1], [w - e, e, -1, 1], [w - e, h - e, -1, -1], [e, h - e, 1, -1]]) { const P = (a, b) => [X + sx * a * u, Y + sy * b * u], N = (a, b, d, f) => V.push([net(...P(a, b), ...P(d, f))]); N(1, 0, 1, 3); N(0, 1, 3, 1); N(3, 1, 3, 2); N(1, 3, 2, 3); N(1, 0, 4, 0); N(0, 1, 0, 4) }
    const doan = (L, f) => { const a = 4 * u + e, b = L - a, n = Math.max(1, Math.ceil((b - a) / 700)), k = (b - a + CAU) / n; if (b - a > 40) for (let i = 0; i < n; i++) f(a + i * k + (i ? 0 : CAU), a + (i + 1) * k - CAU - (i === n - 1 ? CAU : 0)) };
    doan(w, (a, b) => { V.push([hcn(a, 0, b, c)], [hcn(a, h - c, b, h)]) }); doan(h, (a, b) => { V.push([hcn(0, a, c, b)], [hcn(w - c, a, w, b)]) });
    return raLo(DG.gop(V));
  }

  // ---- họa tiết tròn ----
  /** Nối các mảnh gỗ rời vào nhau bằng cầu ngắn nhất, ưu tiên cầu thẳng đứng hoặc nằm ngang. */
  function noiMoi(W, day) {
    for (let lan = 0; lan < 60; lan++) {
      const V = DG.gop(W); if (V.length < 2) return V;
      const D = V.map((q) => { const r = []; for (const p of q) p.forEach((a, i) => { const b = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let j = 0; j < n; j++) r.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]) }); return r }), S = V.map((q) => Math.abs(dt(q[0]))), i = S.indexOf(Math.min(...S)); let tot = null;
      D.forEach((r, j) => { if (j === i) return; for (const a of D[i]) for (const b of r) { const x = Math.abs(b[0] - a[0]), y = Math.abs(b[1] - a[1]), l = Math.hypot(x, y); if (tot && l > tot[0]) continue; const g = l * (1 + (l ? (1.6 * Math.min(x, y)) / l : 0)); if (!tot || g < tot[0]) tot = [g, a, b, l] } });
      const [, a, b, l] = tot, x = l ? (b[0] - a[0]) / l : 0, y = l ? (b[1] - a[1]) / l : 1, k = day / 2, A = [a[0] - x * k, a[1] - y * k], B = [b[0] + x * k, b[1] + y * k];
      W = V.concat([[[[A[0] + y * k, A[1] - x * k], [B[0] + y * k, B[1] - x * k], [B[0] - y * k, B[1] + x * k], [A[0] - y * k, A[1] + x * k]]]]);
    }
    return null;
  }
  const thungCua = (tr, go) => { const kq = DG.tru([[tr]], go); return kq.some((q) => q.length > 1) ? null : theoDao(kq) };
  /** Chữ gỗ nổi trong lòng tròn bán kính R, tự nối vào vành. */
  function chuNoi(ma, R) {
    const k = (R * 1.74) / 950, e = Math.max(0.6, (8.5 - 0.02 * 950 * k) / 2), vanh = [tron(0, 0, R + 6, 120), tron(0, 0, R, 120).reverse()];
    let W = DG.noi(DG.gop(Chu[ma].map((q) => [q.map(([x, y]) => [x * k, y * k])])), e); W = DG.noi(DG.noi(W, DAO / 2 + 0.2), -(DAO / 2 + 0.2));   // khe hẹp hơn dao thì hai nét nhập làm một
    const V = noiMoi(W.concat([vanh]), CAU); return V && thungCua(tron(0, 0, R, 120), V);
  }
  const net = (P, w, ho) => { const V = [], h = w / 2; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = ((b[0] - a[0]) / l) * h, y = ((b[1] - a[1]) / l) * h, m = ho ? 0 : 1; V.push([[[a[0] - m * x + y, a[1] - m * y - x], [b[0] + m * x + y, b[1] + m * y - x], [b[0] + m * x - y, b[1] + m * y + x], [a[0] - m * x - y, a[1] - m * y + x]]]) } return V };
  const cungNet = (r, a, b) => { const n = Math.max(2, Math.ceil(Math.abs(b - a) / 4)); return Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * PI) / 180; return [r * Math.cos(t), r * Math.sin(t)] }) };
  /** Chữ Thọ tròn hình học: đối xứng hai chiều, nét đều. */
  function thoTron(R) {
    const w = R * 0.105, W = [], u = R / 100, them = (P) => { for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) W.push(...net(P.map(([x, y]) => [x * a, y * b]), w)) }, dv = (P) => P.map(([x, y]) => [x * u, y * u]);
    const r = 76, g = (Math.asin(26 / r) * 180) / PI; W.push([tron(0, 0, R + 6, 120), tron(0, 0, R, 120).reverse()]);
    them(dv([[0, 104], [0, 26]])); them(dv(cungNet(r, g, 78))); them(dv([cungNet(r, 78, 79)[0], [15.8, 47], [39, 47]])); them(dv([[0, 26], [r * Math.cos((g * PI) / 180) - 4.5, 26]])); them(dv(cungNet(r, 45, 46).slice(0, 1).concat([[104 * Math.SQRT1_2, 104 * Math.SQRT1_2]]))); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) W.push([tron(a * r * u * Math.cos((g * PI) / 180), b * 26 * u, w / 2, 24)]); them(dv([[0, 0], [56, 0]])); them(dv([[28, 0], [28, 26]]));
    return thungCua(tron(0, 0, R, 120), DG.gop(W));
  }
  // cánh sen: gốc g, ngọn n, bề ngang nửa cánh w
  const canh = ([gx, gy], [nx, ny], w, lech = 0) => { const dx = nx - gx, dy = ny - gy, l = Math.hypot(dx, dy), X = dx / l, Y = dy / l, P = (t, s) => [gx + X * l * t - Y * s, gy + Y * l * t + X * s], bz = (a, b, c, d) => Array.from({ length: 14 }, (_, i) => { const t = i / 14, m = 1 - t; return [0, 1].map((k) => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]) }); return [...bz(P(0, 0), P(0.12, -w * 1.15 + lech), P(0.68, -w * 1.25 + lech), P(1, 0)), ...bz(P(1, 0), P(0.68, w * 1.25 + lech), P(0.12, w * 1.15 + lech), P(0, 0))] };
  /** Xếp hình trước đè hình sau, giữa hai hình chừa gỗ `k`. ds: trước → sau, mỗi hình là một đa giác hoặc một vùng. */
  const xep = (ds, k) => { let che = [], lo = []; for (const h of ds) { const V = Array.isArray(h[0][0][0]) ? h : [[h]]; lo = lo.concat(che.length ? DG.tru(V, che) : DG.gop(V)); che = DG.gop(che.concat(DG.noi(V, k))) } return theoDao(lo) };
  const senCanh = (S, x = 0, y = 0) => { const P = (a, b) => [x + a * S, y + b * S], hai = (g, n, w, l = 0) => [canh(P(...g), P(...n), w * S, -l * S), canh(P(-g[0], g[1]), P(-n[0], n[1]), w * S, l * S)];
    return [canh(P(0, -0.5), P(0, 0.42), 0.24 * S), ...hai([0.1, -0.5], [0.52, 0.34], 0.2, 0.05), ...hai([0.18, -0.5], [0.93, 0.12], 0.17, 0.08), canh(P(0, 0), P(0, 0.78), 0.3 * S), ...hai([0.12, 0], [0.36, 0.62], 0.2), ...hai([0.12, -0.5], [1.0, -0.36], 0.12, -0.1)] };
  function hoaSen(R) { const S = R * 0.94, d = [[0, -0.6], [0.2, -0.72], [0, -0.86], [-0.2, -0.72]].map(([x, y]) => [x * S, y * S]); return xep([...senCanh(S, 0, 0.02 * S), d], Math.max(3.5, R * 0.022) * 2) }
  const HT = { thot: 'Thọ tròn', sen: 'Hoa sen', phuc: 'Phúc', loc: 'Lộc', tho: 'Thọ', tam: 'Tâm', duc: 'Đức', plt: 'Phúc Lộc Thọ', vanh: 'Vành trơn' };
  const nho = {};
  /** Một họa tiết tròn đường kính d. Vành hồi văn khi d ≥ 380, nhỏ hơn thì vành khe. */
  function tronHoa(ma, d) {
    const key = ma + d + '/' + DAO; if (nho[key] !== undefined) return nho[key];
    const R = d / 2, lo = []; let Ri;
    if (d >= 380) { const c = Math.max(DAO + 0.6, d / 60), a = R - 11; lo.push(...vanhHoi(a - 5 * c, a)); Ri = a - 5 * c - 10 }
    else { const r2 = R - 11, r1 = r2 - 11, n = 4 * Math.max(3, Math.round(d / 75)), g = (2 * PI) / n, h = CAU / r2; for (let i = 0; i < n; i++) { const p = [], m = Math.ceil(g / 0.06); for (let j = 0; j <= m; j++) { const t = i * g + h / 2 + ((g - h) * j) / m; p.push([r2 * Math.cos(t), r2 * Math.sin(t)]) } for (let j = m; j >= 0; j--) { const t = i * g + h / 2 + ((g - h) * j) / m; p.push([r1 * Math.cos(t), r1 * Math.sin(t)]) } lo.push(p.map(([x, y]) => [r3(x), r3(y), 0])) } Ri = r1 - 10 }
    let g = []; if (ma === 'thot') g = thoTron(Ri); else if (ma === 'sen') g = hoaSen(Ri); else if (ma !== 'vanh') g = chuNoi(ma, Ri);
    return (nho[key] = g && lo.concat(g));
  }

  // ---- sen đứng: tranh hoa sen cắt thủng trên tấm đặc, dựng theo khung 100 × 260 rồi phóng cho vừa ----
  function senDung(iw, ih) {
    const k = Math.min(iw / 100, ih / 260), X = iw / 2, Y = (ih - 260 * k) / 2, P = ([x, y]) => [X + x * k, Y + y * k], cong = (ds) => { const ra = []; for (let i = 0; i + 1 < ds.length; i++) { const a = ds[Math.max(0, i - 1)], b = ds[i], c = ds[i + 1], d = ds[Math.min(ds.length - 1, i + 2)]; for (let j = 0; j < 8; j++) { const t = j / 8, t2 = t * t, t3 = t2 * t; ra.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3))) } } ra.push(ds[ds.length - 1]); return ra };
    const day = Math.max(DAO + 1.5, 1.9 * k), G = Math.max(7, 1.7 * k), than = (ds) => DG.gop(net(cong(ds).map(P), day));
    const hoa = (x, y, S) => senCanh(S * k, ...P([x, y])), nu = (x, y, S, n) => { const a = P([x, y]), t = [a[0] + n * S * k, a[1] + S * 1.5 * k]; return [canh(a, t, S * 0.42 * k)] };
    // lá sen nhìn nghiêng: vành lượn, gân toả từ cuống, cắt thành từng múi
    const la = (x, y, w, h, ng) => { const n = 7, c = Math.cos(ng), s = Math.sin(ng), Q = (a, r) => { const u = w * r * Math.cos(a), v = h * r * Math.sin(a) * (Math.sin(a) < 0 ? 0.62 : 1); return P([x + u * c - v * s, y + u * s + v * c]) }, vien = (a) => 1 + 0.07 * Math.sin(5 * a + 0.6), ds = [], to = [Array.from({ length: 72 }, (_, i) => { const a = (2 * PI * i) / 72; return Q(a, vien(a)) })]; const gan = Array.from({ length: n }, (_, i) => net([Q(0, 0), Q((2 * PI * (i + 0.35)) / n, 1.2)], G)).flat(); ds.push(...DG.tru([to], gan.concat([[tron(...P([x, y]), Math.max(G, 2.4 * k), 24)]]))); return ds };
    return xep([...hoa(-6, 206, 27), ...hoa(20, 128, 20).map((q) => q), ...nu(-31, 158, 12, -0.25), ...nu(27, 226, 10, 0.3), la(-20, 92, 27, 17, 0.18), la(24, 62, 24, 14, -0.22), la(-24, 30, 21, 11, 0.12),
      than([[-6, 188], [-2, 150], [5, 100], [2, 50], [4, 2]]), than([[20, 114], [17, 86], [10, 40], [8, 2]]), than([[-31, 157], [-24, 126], [-8, 110], [-4, 60], [-3, 2]]), than([[27, 225], [24, 190], [10, 160], [6, 128]]), than([[-20, 80], [-13, 50], [-9, 2]]), than([[24, 50], [20, 30], [13, 2]])], G);
  }

  /** Ke góc hồi văn dưới hoành phi: một thanh liền uốn móc, gốc ở góc trên trái, đi sang phải và đi xuống. Trả { bao, lo } (y âm). */
  function keGoc(S, b) {
    const g = S / 10, W = [], N = (P) => { for (const f of [0, 1]) W.push(...net(P.map(([x, y]) => (f ? [y * g, -x * g] : [x * g, -y * g])), b)) }, m = b / 2 / g; N([[m, m], [10 - m, m], [10 - m, 3.4], [6.6, 3.4]]); N([[m, 3.4], [3.4, 3.4], [3.4, 6.2], [5.4, 6.2]]); N([[m, m], [m, 10 - m]]);
    const V = DG.gop(W); const d = (q) => raLo([[q]])[0]; return V.length === 1 ? { bao: d(V[0][0]), lo: V[0].slice(1).map(d) } : null;
  }
  // nhớ kết quả gần đây: vách nào cũng có mấy tấm giống hệt nhau, và bảng dựng lại sau mỗi lần sửa số
  const nhoF = (f, m = new Map()) => (...a) => { const k = [DAO, ...a].map(r3).join(); if (!m.has(k)) { if (m.size > 60) m.clear(); m.set(k, f(...a)) } return m.get(k) };
  return { datDao: (d) => { DAO = d }, vanCo: nhoF(vanCo), daiHoi, vanhHoi, O, chiGoc, theoDao, tronHoa, senDung: nhoF(senDung), keGoc, HT, raLo, gon };
});
