/*!
 * mncf-hoa.js — Một Nhà · Hoa văn cắt CNC thủng (bản 1.48.0 — anh Thanh 26/12/2026: "chức năng vẽ vách CNC hoặc phòng thờ").
 * HÀM THUẦN: cỡ tấm → danh sách ô thủng, mỗi ô là đường kín [[x, y, bulge]…] ngược chiều kim đồng hồ, gốc ở góc trái dưới của tấm.
 * Phần gỗ còn lại (viền + nan) luôn liền một khối: không ô nào chứa mảnh rời bên trong. [CĐ] = số tạm đặt, chưa hỏi xưởng.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MNCFHoa = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DAO = 6, NAN_MIN = 10;   // [CĐ] dao phay Ø6; nan mảnh nhất 10
  const r3 = (v) => Math.round(v * 1000) / 1000 + 0, mod = (a, b) => ((a % b) + b) % b;
  // Kiểu trên lưới vuông: ngang(i, j) = có nan từ nút (i, j) sang (i + 1, j) không; dung(i, j) = từ (i, j) lên (i, j + 1). boi = số ô phải là bội của
  const HOA = {
    van: { ten: 'Chữ vạn', o: 50, boi: [2, 2],
      // chiều 卍 khi nhìn mặt trước (tay trên gập trái, tay phải gập lên)
      ngang: (i, j) => { i = -i - 1; const J = Math.floor(j / 2), P = Math.floor(i / 2); return mod(j, 2) ? mod(P + J, 2) === 0 : mod((mod(i, 2) ? P + 1 : P) + J, 2) === 0 },
      dung: (i, j) => { i = -i; const P = Math.floor(i / 2), J = Math.floor(j / 2); return mod(i, 2) ? mod(P + J + 1, 2) === 0 : mod(P + (mod(j, 2) ? J + 1 : J), 2) === 0 } },
    long: { ten: 'Ô lồng', o: 50, boi: [4, 4], ngang: (i, j) => { const a = mod(i, 4), b = mod(j, 4); return !b || (b === 2 ? a === 0 || a === 3 : a === 1 || a === 2) }, dung: (i, j) => HOA.long.ngang(j, i) },
    dan: { ten: 'Nan đan', o: 60, boi: [2, 2], ngang: (i, j) => !mod(j, 2) || !mod(Math.floor(i / 2) + Math.floor(j / 2), 2), dung: (i, j) => !mod(i, 2) || !!mod(Math.floor(i / 2) + Math.floor(j / 2), 2) },
    gach: { ten: 'Ô so le', o: 60, boi: [4, 1], ngang: () => true, dung: (i, j) => mod(i, 4) === (mod(j, 2) ? 2 : 0) },
    song: { ten: 'Song đứng', o: 45, boi: [1, 6], ngang: (i, j) => !mod(j, 6), dung: () => true },
    tien: { ten: 'Đồng tiền', o: 140, vuong: 1 },
    cheo: { ten: 'Mắt cáo', o: 130 },
  };
  /** opt = { nan, vien (trái phải), vien_d (trên dưới, mặc định = vien), o: cỡ ô }. @returns {{ lo, nan, o: [rộng ô, cao ô], hep: bề hẹp nhất của ô thủng, vien: [ngang, dọc], loi }} */
  function hoa(ma, w, h, opt) {
    const K = HOA[ma], q = { vien: +(opt && opt.vien) || 80, nan: +(opt && opt.nan) || 15, o: +(opt && opt.o) || 0 }, vd = +(opt && opt.vien_d) || q.vien, b = q.nan, o = +q.o || (K && K.o), ra = { lo: [], loi: '', nan: b, hep: 0 };
    if (!K) return Object.assign(ra, { loi: 'Không có kiểu hoa văn này.' });
    if (!(b >= NAN_MIN)) return Object.assign(ra, { loi: `Nan ${b} mảnh quá, tối thiểu ${NAN_MIN}.` });
    if (!(q.vien >= 30)) return Object.assign(ra, { loi: 'Viền tối thiểu 30.' });
    const iw = w - 2 * q.vien, ih = h - 2 * vd, [bx, by] = K.boi || [1, 1];
    if (iw < bx * (b + DAO) || ih < by * (b + DAO)) return Object.assign(ra, { loi: 'Tấm nhỏ quá so với viền, không còn chỗ cho hoa văn.' });
    const nx = bx * Math.max(1, Math.round(iw / (bx * o))), u = iw / nx, ny = by * Math.max(1, K.vuong ? Math.floor(ih / u + 1e-6) : Math.round(ih / (by * u))), v = K.vuong ? u : ih / ny;
    if (K.vuong && u > ih) return Object.assign(ra, { loi: 'Ô hoa văn lớn hơn tấm, giảm cỡ ô.' });
    const X0 = q.vien, Y0 = (h - ny * v) / 2, V = (x, y, c = 0) => [r3(X0 + x), r3(Y0 + y), Math.round(c * 1e6) / 1e6];
    ra.o = [r3(u), r3(v)]; ra.vien = [r3(X0), r3(Y0)];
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
    if (!(ra.hep >= DAO)) { ra.lo = []; ra.loi = `Ô thủng hẹp hơn dao Ø${DAO}: tăng cỡ ô hoặc giảm nan.` }
    ra.hep = r3(ra.hep); return ra;
  }
  /** DXF R12: mỗi tấm một đường bao (lớp BAO) + các ô thủng (lớp THUNG), xếp cạnh nhau. ds = [{ ten, w, h, lo }] */
  function dxf(ds) {
    const L = ['0', 'SECTION', '2', 'ENTITIES'], ve = (lop, p, dx) => { L.push('0', 'POLYLINE', '8', lop, '66', '1', '70', '1', '10', '0', '20', '0', '30', '0'); for (const [x, y, c] of p) L.push('0', 'VERTEX', '8', lop, '10', String(r3(x + dx)), '20', String(y), '30', '0', '42', String(c || 0)); L.push('0', 'SEQEND', '8', lop) };
    let x = 0; for (const t of ds) { ve('BAO', [[0, 0], [t.w, 0], [t.w, t.h], [0, t.h]], x); for (const p of t.lo) ve('THUNG', p, x); L.push('0', 'TEXT', '8', 'TEN', '10', String(r3(x)), '20', '-60', '30', '0', '40', '30', '1', t.ten.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')); x += t.w + 100 }
    return L.concat('0', 'ENDSEC', '0', 'EOF', '').join('\r\n');
  }
  return { HOA, hoa, dxf, DAO, NAN_MIN };
});
