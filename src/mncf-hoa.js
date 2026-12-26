/*!
 * mncf-hoa.js — Một Nhà · Hoa văn cắt CNC thủng (bản 1.48.0 — anh Thanh 26/12/2026: "chức năng vẽ vách CNC hoặc phòng thờ").
 * HÀM THUẦN: cỡ tấm → danh sách ô thủng, mỗi ô là đường kín [[x, y, bulge]…] ngược chiều kim đồng hồ, gốc ở góc trái dưới của tấm.
 * Phần gỗ còn lại (viền + nan) luôn liền một khối: không ô nào chứa mảnh rời bên trong. [CĐ] = số tạm đặt, chưa hỏi xưởng.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = (require('./lib-da-giac.js'), require('./lib-chu.js'), factory(globalThis.MNCFDaGiac, globalThis.MNCFChu));
  else root.MNCFHoa = factory(root.MNCFDaGiac, root.MNCFChu);
})(typeof self !== 'undefined' ? self : this, function (DG, Chu) {
  'use strict';
  const DAO = 6, NAN_MIN = 10, CAU = 10, NEP = 20;   // [CĐ] dao phay Ø6; nan mảnh nhất 10; cầu giữ lõi chữ 10; nẹp đặc giữa diềm và nền 20
  const r3 = (v) => Math.round(v * 1000) / 1000 + 0, mod = (a, b) => ((a % b) + b) % b;
  // Kiểu trên lưới vuông: ngang(i, j) = có nan từ nút (i, j) sang (i + 1, j) không; dung(i, j) = từ (i, j) lên (i, j + 1). boi = số ô phải là bội của
  const HOA = {
    van: { ten: 'Chữ vạn', o: 50, boi: [2, 2],
      // chiều 卍 khi nhìn mặt trước (tay trên gập trái, tay phải gập lên)
      ngang: (i, j) => { i = -i - 1; const J = Math.floor(j / 2), P = Math.floor(i / 2); return mod(j, 2) ? mod(P + J, 2) === 0 : mod((mod(i, 2) ? P + 1 : P) + J, 2) === 0 },
      dung: (i, j) => { i = -i; const P = Math.floor(i / 2), J = Math.floor(j / 2); return mod(i, 2) ? mod(P + J + 1, 2) === 0 : mod(P + (mod(j, 2) ? J + 1 : J), 2) === 0 } },
    vanx: { ten: 'Chữ vạn chéo', o: 42, goc: 'van' },
    long: { ten: 'Ô lồng', o: 50, boi: [4, 4], ngang: (i, j) => { const a = mod(i, 4), b = mod(j, 4); return !b || (b === 2 ? a === 0 || a === 3 : a === 1 || a === 2) }, dung: (i, j) => HOA.long.ngang(j, i) },
    dan: { ten: 'Nan đan', o: 60, boi: [2, 2], ngang: (i, j) => !mod(j, 2) || !mod(Math.floor(i / 2) + Math.floor(j / 2), 2), dung: (i, j) => !mod(i, 2) || !!mod(Math.floor(i / 2) + Math.floor(j / 2), 2) },
    gach: { ten: 'Ô so le', o: 60, boi: [4, 1], ngang: () => true, dung: (i, j) => mod(i, 4) === (mod(j, 2) ? 2 : 0) },
    song: { ten: 'Song đứng', o: 45, boi: [1, 6], ngang: (i, j) => !mod(j, 6), dung: () => true },
    tien: { ten: 'Đồng tiền', o: 140, vuong: 1 },
    cheo: { ten: 'Mắt cáo', o: 130 },
  };
  const CONG = Object.assign({}, HOA);   // các kiểu cho chọn làm nền; o1 (ô trơn) chỉ dùng cho diềm
  HOA.o1 = { ten: 'Ô vuông', o: 80, boi: [1, 1], ngang: () => true, dung: () => true };
  const DIEM = { vuong: { ten: 'Ô vuông', o: 'o1', goc: 'cheo' }, tram: { ten: 'Quả trám', o: 'cheo', goc: 'tien' }, tien: { ten: 'Đồng tiền', o: 'tien', goc: 'cheo' } };
  const HT = { phuc: 'Phúc', loc: 'Lộc', tho: 'Thọ', tam: 'Tâm', duc: 'Đức', vanh: 'Vành trơn' };
  /** Rải một hoa văn kín vùng iw × ih, gốc (0, 0). ra = { lo, hep, o: [rộng, cao ô], du: phần thừa trên dưới, loi } */
  function rai(ma, iw, ih, b, o) {
    const K = HOA[ma], ra = { lo: [], loi: '', hep: 0, du: 0 }, [bx, by] = K.boi || [1, 1];
    if (iw < bx * (b + DAO) || ih < by * (b + DAO)) return Object.assign(ra, { loi: 'Tấm nhỏ quá so với viền, không còn chỗ cho hoa văn.' });
    if (K.goc) return raiCheo(K, iw, ih, b, o);
    let nx = bx * Math.max(1, Math.round(iw / (bx * o)));
    if (K.vuong) { const du = (n) => { const u = iw / n; return u > ih + 1e-6 ? 1e9 : ih - Math.floor(ih / u + 1e-6) * u + Math.abs(u - o) * 0.6 }; for (const n of [nx - 1, nx + 1, nx + 2]) if (n > 0 && du(n) < du(nx) - 1e-6) nx = n }   // ô phải vuông: chọn số ô ít thừa mép trên dưới nhất
    const u = iw / nx, ny = by * Math.max(1, K.vuong ? Math.floor(ih / u + 1e-6) : Math.round(ih / (by * u))), v = K.vuong ? u : ih / ny;
    if (K.vuong && u > ih + 1e-6) return Object.assign(ra, { loi: 'Ô hoa văn lớn hơn tấm, giảm cỡ ô.' });
    const Y0 = ra.du = (ih - ny * v) / 2, V = (x, y, c = 0) => [r3(x), r3(Y0 + y), Math.round(c * 1e6) / 1e6];
    ra.o = [r3(u), r3(v)];
    if (ma === 'tien') {   // vòng tròn tâm ở nút lưới, 4 vòng gặp nhau giữa ô: múi cánh hoa + ô bốn cạnh lõm
      const s = u, R = s / Math.SQRT2, r = R - b / 2, k = R + b / 2; ra.hep = Math.min(2 * r - s, 2 * (s - k));
      if (ra.hep >= DAO) {
        const t2 = (g) => Math.tan(g / 4), c = Math.sqrt(r * r - s * s / 4), bm = t2(2 * Math.asin(c / r)), W = nx * s, H = ny * s;
        // múi giữa hai tâm kề nhau; ở mép thì tâm nằm trên mép nên múi chỉ còn nửa
        const mui = (cx, cy, dx, dy, nua) => { const P = (a, d) => [cx + a * dx - d * dy, cy + a * dy + d * dx]; if (!nua) ra.lo.push([V(...P(0, -c), bm), V(...P(0, c), bm)]);
          else { const e = r - s / 2, g = Math.asin(c / r); ra.lo.push([V(...P(0, 0), 0), V(...P(e, 0), t2(g)), V(...P(0, c), t2(g)), V(...P(-e, 0), 0)]) } };
        for (let i = 0; i < nx; i++) for (let j = 0; j <= ny; j++) mui((i + 0.5) * s, j ? j * s : 0, j === ny ? -1 : 1, 0, !j || j === ny);
        for (let j = 0; j < ny; j++) for (let i = 0; i <= nx; i++) mui(i * s, (j + 0.5) * s, 0, i ? 1 : -1, !i || i === nx);
        // ô bốn cạnh lõm quanh mỗi tâm; nằm ở mép / góc thì còn nửa / một phần tư
        const t = (s - Math.sqrt(2 * k * k - s * s)) / 2, d = s - k, gv = Math.atan2(t, s - t), bv = -t2(gv);
        for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
          const cx = i * s, cy = j * s, goc = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, e]) => cx + a * t > -1e-6 && cx + a * t < W + 1e-6 && cy + e * t > -1e-6 && cy + e * t < H + 1e-6);
          const M = [[d, 0], [0, d], [-d, 0], [0, -d]], G = [[t, t], [-t, t], [-t, -t], [t, -t]], p = [], co = goc.filter(Boolean).length;
          let q0 = co === 4 ? 0 : goc.findIndex((g, e) => g && !goc[(e + 3) % 4]);
          for (let e = 0; e < co; e++) { const f = (q0 + e) % 4; p.push(V(cx + M[f][0], cy + M[f][1], bv), V(cx + G[f][0], cy + G[f][1], bv)); }
          if (co < 4) { const f = (q0 + co) % 4; p.push(V(cx + M[f][0], cy + M[f][1])); if (co === 1) p.push(V(cx, cy)); }
          ra.lo.push(p);
        }
      }
    } else if (ma === 'cheo') {   // nan chéo hai chiều qua góc và giữa mỗi ô
      const L = Math.hypot(u, v), a = u / 2 - (b * L) / (2 * v), e = v / 2 - (b * L) / (2 * u); ra.hep = Math.min((2 * a * e) / Math.hypot(a, e), a, e);
      if (ra.hep >= DAO) {
        for (let i = 0; i < nx; i++) for (let j = 0; j <= ny; j++) { const x = (i + 0.5) * u, y = j * v; ra.lo.push([V(x + a, y), j < ny && V(x, y + e), V(x - a, y), j > 0 && V(x, y - e)].filter(Boolean)) }
        for (let j = 0; j < ny; j++) for (let i = 0; i <= nx; i++) { const x = i * u, y = (j + 0.5) * v; ra.lo.push([i < nx && V(x + a, y), V(x, y + e), i > 0 && V(x - a, y), V(x, y - e)].filter(Boolean)) }
      }
    } else {   // lưới vuông: tô bản đồ gỗ / thủng rồi đi quanh từng ô thủng
      ra.hep = Math.min(u, v) - b;
      if (ra.hep >= DAO) {
        const nX = 2 * nx + 1, nY = 2 * ny + 1, go = (i, j) => { if (i < 0 || j < 0 || i >= nX || j >= nY) return true; const I = i >> 1, J = j >> 1;
          const ng = (a, c) => c === 0 || c === ny ? a >= 0 && a < nx : a >= 0 && a < nx && !!K.ngang(a, c), du = (a, c) => a === 0 || a === nx ? c >= 0 && c < ny : c >= 0 && c < ny && !!K.dung(a, c);
          if (i % 2 && j % 2) return false; if (i % 2) return ng(I, J); if (j % 2) return du(I, J); return ng(I, J) || ng(I - 1, J) || du(I, J) || du(I, J - 1) };
        const G = Array.from({ length: nX * nY }, (_, m) => go(m % nX, Math.floor(m / nX))), S = (i, j) => i < 0 || j < 0 || i >= nX || j >= nY || G[j * nX + i];
        const cx = (i) => (i >> 1) * u + (i % 2 ? b / 2 : -b / 2), cy = (j) => (j >> 1) * v + (j % 2 ? b / 2 : -b / 2), xem = new Uint8Array(nX * nY);
        // nan mép ngoài nằm trong viền: nửa nan ở mép thuộc viền, nên ô sát mép vẫn cách mép vùng nửa nan
        for (let m = 0; m < G.length; m++) { if (G[m] || xem[m]) continue; const st = [m], ke = new Map(); xem[m] = 1;
          while (st.length) { const c = st.pop(), i = c % nX, j = (c - i) / nX;
            for (const [di, dj, a, d] of [[0, -1, [i, j], [i + 1, j]], [1, 0, [i + 1, j], [i + 1, j + 1]], [0, 1, [i + 1, j + 1], [i, j + 1]], [-1, 0, [i, j + 1], [i, j]]]) { const e = i + di, f = j + dj; if (S(e, f)) ke.set(a.join(), d); else if (!xem[f * nX + e]) { xem[f * nX + e] = 1; st.push(f * nX + e) } } }
          const dau = ke.keys().next().value, p = []; let c = dau; const tong = ke.size; let dem = 0; do { p.push(c.split(',').map(Number)); c = ke.get(c).join(); dem++ } while (c !== dau && dem <= tong);
          if (dem !== tong) { ra.loi = 'Hoa văn có mảnh rời.'; ra.lo = []; return ra }
          ra.lo.push(p.filter((g, i) => { const t = p[(i + p.length - 1) % p.length], s = p[(i + 1) % p.length]; return (g[0] - t[0]) * (s[1] - g[1]) !== (g[1] - t[1]) * (s[0] - g[0]) }).map(([i, j]) => V(cx(i), cy(j)))) }
      }
    }
    if (!ra.loi && !(ra.hep >= DAO)) { ra.lo = []; ra.loi = `Ô thủng hẹp hơn dao Ø${DAO}: tăng cỡ ô hoặc giảm nan.` }
    ra.hep = r3(ra.hep); return ra;
  }
  // ---- cắt / gộp đa giác (cạnh cong được chia nhỏ) ----
  const thang = (p) => { const ra = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], c = a[2] || 0; ra.push([a[0], a[1]]); if (!c) return; const g = 4 * Math.atan(c), k = (1 - c * c) / (4 * c), X = (a[0] + b[0]) / 2 - (b[1] - a[1]) * k, Y = (a[1] + b[1]) / 2 + (b[0] - a[0]) * k, n = Math.max(2, Math.ceil(Math.abs(g) / 0.12)), u = a[0] - X, v = a[1] - Y;
    for (let j = 1; j < n; j++) { const s = Math.sin((g * j) / n), e = Math.cos((g * j) / n); ra.push([X + u * e - v * s, Y + u * s + v * e]) } }); return ra };
  const dt = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2, cv = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + Math.hypot(b[0] - a[0], b[1] - a[1]) }, 0);
  const tronDa = (cx, cy, r, n = 96) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((2 * Math.PI * i) / n), cy + r * Math.sin((2 * Math.PI * i) / n)]);
  // đường ngoài của mỗi vùng còn lại; mảnh vụn dao không vào được thì bỏ (để đặc)
  const raLo = (kq) => kq.map((q) => q[0].map(([x, y]) => [r3(x), r3(y), 0])).filter((p) => p.length > 2).map((p) => (dt(p) < 0 ? p.reverse() : p)).filter((p) => dt(p) > 60 && (4 * dt(p)) / cv(p) >= DAO + 2);
  /** Rải nghiêng 45°: dựng tấm lớn hơn, xoay quanh tâm rồi cắt theo khung. */
  function raiCheo(K, iw, ih, b, o) {
    const nua = 4 * Math.ceil((Math.hypot(iw, ih) / 2 + 2 * o) / (4 * o)), L = 2 * nua * o, g = rai(K.goc, L, L, b, o); if (g.loi) return g;
    const c = Math.SQRT1_2, khung = [[[0, 0], [iw, 0], [iw, ih], [0, ih]]], lo = []; let co = 0;
    for (const p of g.lo) { const q = p.map(([x, y]) => { const u = x - L / 2, v = y - L / 2; return [(u - v) * c + iw / 2, (u + v) * c + ih / 2] }), X = q.map((e) => e[0]), Y = q.map((e) => e[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
      if (x1 <= 0 || y1 <= 0 || x0 >= iw || y0 >= ih) continue; if (x0 >= 0 && y0 >= 0 && x1 <= iw && y1 <= ih) { lo.push(q.map(([x, y]) => [r3(x), r3(y), 0])); co++; } else lo.push(...raLo(DG.giao([[q]], [khung]))) }
    return { lo, loi: '', hep: g.hep, o: [r3(o), r3(o)], du: 0 };
  }
  /** Chữ cắt thủng: thêm cầu gỗ để lõi trong chữ (ô vuông của chữ Phúc…) không rơi. co = chiều cao chữ (mm). */
  const nhoChu = {};
  function chuThung(ma, co) {
    const key = ma + co; if (nhoChu[key]) return nhoChu[key];
    const k = co / 950, e = Math.max(0, Math.min(2.4, (DAO + 1.6 - 0.02 * co) / 2));   // nét ngang của phông mảnh nhất ≈ 2% cỡ chữ: chữ nhỏ thì đắp dày thêm e mỗi phía để dao chui lọt
    // phông để từng nét rời, chồng lên nhau: gộp lại mới ra lõi. Lõi bé hơn 40 mm² bỏ luôn; lõi chỉ dính qua chỗ mảnh dưới 2 × MONG cũng coi là rời (thử bằng cách nới nét)
    const sach = (V) => V.map((q) => [q[0], ...q.slice(1).filter((l) => Math.abs(dt(l)) > 40)]), MONG = 1.8; let roi = true;
    let M = DG.gop(Chu[ma].map((q) => [q.map(([x, y]) => [x * k, y * k])])); if (e) M = DG.noi(M, e); M = sach(M);
    for (let lan = 0; lan < 40; lan++) { const N = sach(DG.noi(M, MONG)), i = N.findIndex((q) => q.length > 1); if (i < 0) { roi = false; break }
      // điểm chắc chắn nằm trong lõi: giữa đoạn ngang dài nhất của lõi
      const L = N[i][1], Y = L.map((q) => q[1]), y0 = Math.min(...Y), y1 = Math.max(...Y); let cx = 0, cy = 0, dai = -1;
      for (let m = 1; m < 12; m++) { const y = y0 + ((y1 - y0) * m) / 12 + 1e-4, x = []; L.forEach((a, e) => { const b = L[(e + 1) % L.length]; if ((a[1] > y) !== (b[1] > y)) x.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])) }); x.sort((a, b) => a - b); for (let e = 0; e + 1 < x.length; e += 2) if (x[e + 1] - x[e] > dai) { dai = x[e + 1] - x[e]; cx = (x[e] + x[e + 1]) / 2; cy = y } }
      // từ tâm lõi đi bốn hướng: chọn hướng xuyên nét ngắn nhất
      const canh = N[i].flatMap((r, m) => r.map((a, e) => [a, r[(e + 1) % r.length], m])); let tot = null;
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const H = []; for (const [a, b] of canh) { const p = dx ? a[1] - cy : a[0] - cx, q = dx ? b[1] - cy : b[0] - cx; if ((p > 0) === (q > 0)) continue; const t = p / (p - q), s = dx ? (a[0] + t * (b[0] - a[0]) - cx) * dx : (a[1] + t * (b[1] - a[1]) - cy) * dy; if (s > 0) H.push(s) } H.sort((a, b) => a - b); if (H.length > 1 && (!tot || H[1] - H[0] < tot[2])) tot = [dx, dy, H[1] - H[0], H[0], H[1]] }
      if (!tot) break; const [dx, dy, , s0, s1] = tot, w = CAU / 2, A = Math.max(0, s0 - w), B = s1 + w, h = dx ? [[cx + dx * A, cy - w], [cx + dx * B, cy - w], [cx + dx * B, cy + w], [cx + dx * A, cy + w]] : [[cx - w, cy + dy * A], [cx + w, cy + dy * A], [cx + w, cy + dy * B], [cx - w, cy + dy * B]];
      M = sach(DG.tru(M, [[h]])) }
    // gỗ mỏng dưới 2 × MONG (giữa hai nét sát nhau, hay dăm sót trong nét) giữ cũng gãy: nới rồi co lại cho hai nét nhập làm một, dăm thì cắt bỏ
    return (nhoChu[key] = roi ? null : raLo(DG.noi(DG.noi(M, MONG).map((q) => [q[0]]), -MONG).map((q) => [q[0]])));
  }
  /** Họa tiết tròn: đĩa gỗ đặc, vành khe quanh mép, chữ cắt thủng ở giữa. Gốc ở tâm. */
  function hoaTiet(ma, d) {
    const R = d / 2, lo = [], n = 4 * Math.max(4, Math.round((Math.PI * d) / 4 / 62)), r1 = R - 26, r2 = R - 14, g = (2 * Math.PI) / n, h = CAU / r2, bu = Math.tan((g - h) / 4);
    for (let i = 0; i < n; i++) { const a = i * g + h / 2, b = (i + 1) * g - h / 2, P = (r, t, c) => [r3(r * Math.cos(t)), r3(r * Math.sin(t)), Math.round(c * 1e6) / 1e6]; lo.push([P(r2, a, bu), P(r2, b, 0), P(r1, b, -bu), P(r1, a, 0)]) }
    if (ma !== 'vanh') { const c = chuThung(ma, Math.round((r1 - 14) * 1.38)); if (!c) return null; lo.push(...c) } return lo;
  }
  /**
   * opt = { nan, vien: gỗ đặc ở mép (trái phải), vien_d (trên dưới, mặc định = vien), o: cỡ ô,
   *         diem: kiểu diềm chạy quanh ('' = không), diem_r: bề rộng dải diềm, ht: họa tiết giữa ('' | 'phuc' | …), ht_d: đường kính, ht_y: tâm cách mép trên (mm) }.
   * Ba bước như thợ vẫn làm: nền → họa tiết gộp vào nền → diềm quanh, bốn góc mẫu riêng. @returns {{ lo, nan, o, hep, vien: [ngang, dọc] tới hoa văn nền, loi }}
   */
  function hoa(ma, w, h, opt) {
    opt = opt || {}; const K = HOA[ma], b = +opt.nan || 15, vien = +opt.vien || (opt.diem ? 30 : 80), vd = +opt.vien_d || vien, ra = { lo: [], loi: '', nan: b, hep: 0 }, loi = (t) => Object.assign(ra, { lo: [], loi: t });
    if (!K) return loi('Không có kiểu hoa văn này.');
    if (!(b >= NAN_MIN)) return loi(`Nan ${b} mảnh quá, tối thiểu ${NAN_MIN}.`);
    if (!(vien >= 20 && vd >= 20)) return loi('Viền tối thiểu 20.');
    const D = opt.diem ? DIEM[opt.diem] : null, m = D ? +opt.diem_r || 80 : 0, X0 = vien + (D ? m + NEP : 0), Y0 = vd + (D ? m + NEP : 0);
    if (opt.diem && !D) return loi('Không có kiểu diềm này.');
    const q = rai(ma, w - 2 * X0, h - 2 * Y0, b, +opt.o || K.o); if (q.loi) return loi(q.loi);
    const doi = (p, x, y) => p.map(([a, c, e]) => [r3(a + x), r3(c + y), e]);
    ra.o = q.o; ra.hep = q.hep; ra.vien = [r3(X0), r3(Y0 + q.du)]; ra.lo = q.lo.map((p) => doi(p, X0, Y0));
    if (opt.ht) {
      if (opt.ht !== 'vanh' && !Chu[opt.ht]) return loi('Không có họa tiết này.');
      const iw = w - 2 * X0, d = +opt.ht_d || Math.min(400, Math.floor((iw - 20) / 10) * 10), cx = w / 2, cy = h - (+opt.ht_y || Math.max(Y0 + d / 2 + 60, h * 0.28));
      if (d < 300) return loi('Họa tiết nhỏ hơn 300 thì nét chữ hẹp hơn dao. Tăng đường kính hoặc tấm rộng hơn.');
      if (d > iw + 0.01) return loi(`Họa tiết ${d} rộng hơn phần hoa văn ${Math.round(iw)}.`);
      if (cy - d / 2 < Y0 || cy + d / 2 > h - Y0) return loi('Họa tiết chạm ra ngoài phần hoa văn, chỉnh lại vị trí.');
      const T = hoaTiet(opt.ht, d); if (!T) return loi('Không nối được lõi chữ, chọn họa tiết khác.');
      const dia = tronDa(cx, cy, d / 2), lo = [];
      for (const p of ra.lo) { const e = thang(p), X = e.map((a) => a[0]), Y = e.map((a) => a[1]); if (Math.min(...X) > cx + d / 2 || Math.max(...X) < cx - d / 2 || Math.min(...Y) > cy + d / 2 || Math.max(...Y) < cy - d / 2) { lo.push(p); continue }
        const kq = DG.tru([[e]], [[dia]]); if (kq.length === 1 && kq[0].length === 1 && Math.abs(Math.abs(dt(kq[0][0])) - dt(e)) < 1) lo.push(p); else lo.push(...raLo(kq)) }
      ra.lo = lo.concat(T.map((p) => doi(p, cx, cy)));
    }
    if (D) {
      if (m < 50) return loi('Dải diềm tối thiểu 50.');
      // mỗi cạnh một dải nằm ngang, cạnh đứng thì lật qua đường chéo; hai đầu dải và quanh ô góc luôn chừa đủ một nan
      const lat = (p) => p.map((_, e) => { const n = p.length, a = p[n - 1 - e], t = p[(2 * n - 2 - e) % n]; return [a[1], a[0], t[2]] }), nho = (k) => (HOA[k].boi ? 0 : b / 2);
      const them = (e, x, y, dung) => { if (e.loi) { ra.loi = 'Diềm: ' + e.loi; return } ra.hep = Math.min(ra.hep, e.hep); ra.lo.push(...e.lo.map((p) => doi(dung ? lat(p) : p, x, y))) };
      const dai = (L) => { const e = nho(D.o), l = L - 2 * e, n = Math.max(1, HOA[D.o].vuong ? Math.ceil(l / m - 1e-6) : Math.round(l / m)), q = rai(D.o, l, m, b, l / n); return Object.assign(q, { lo: q.lo.map((p) => doi(p, e, 0)) }) };
      const c = nho(D.goc), G = rai(D.goc, m - 2 * c, m - 2 * c, b, m - 2 * c), W = dai(w - 2 * vien - 2 * m), H = dai(h - 2 * vd - 2 * m);
      for (const y of [vd, h - vd - m]) { them(W, vien + m, y); for (const x of [vien, w - vien - m]) them(G, x + c, y + c) }
      for (const x of [vien, w - vien - m]) them(H, x, vd + m, 1);
      if (ra.loi) return loi(ra.loi);
    }
    return ra;
  }
  /** DXF R12: mỗi tấm một đường bao (lớp BAO) + các ô thủng (lớp THUNG), xếp cạnh nhau. ds = [{ ten, w, h, lo }] */
  function dxf(ds) {
    const L = ['0', 'SECTION', '2', 'ENTITIES'], ve = (lop, p, dx) => { L.push('0', 'POLYLINE', '8', lop, '66', '1', '70', '1', '10', '0', '20', '0', '30', '0'); for (const [x, y, c] of p) L.push('0', 'VERTEX', '8', lop, '10', String(r3(x + dx)), '20', String(y), '30', '0', '42', String(c || 0)); L.push('0', 'SEQEND', '8', lop) };
    let x = 0; for (const t of ds) { ve('BAO', [[0, 0], [t.w, 0], [t.w, t.h], [0, t.h]], x); for (const p of t.lo) ve('THUNG', p, x); L.push('0', 'TEXT', '8', 'TEN', '10', String(r3(x)), '20', '-60', '30', '0', '40', '30', '1', t.ten.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')); x += t.w + 100 }
    return L.concat('0', 'ENDSEC', '0', 'EOF', '').join('\r\n');
  }
  return { HOA: CONG, hoa, DIEM, HT, NEP, dxf, DAO, NAN_MIN };
});
