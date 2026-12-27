/*!
 * mncf-hoa.js — Một Nhà · Hoa văn cắt CNC thủng (bản 1.48.0, sửa lớn 1.48.2 — anh Thanh 26/12/2026: "chức năng vẽ vách CNC hoặc phòng thờ").
 * HÀM THUẦN: cỡ tấm → danh sách ô thủng, mỗi ô là đường kín [[x, y, bulge]…] ngược chiều kim đồng hồ, gốc ở góc trái dưới của tấm.
 * Phần gỗ còn lại (viền + nan) luôn liền một khối: không ô nào chứa mảnh rời bên trong. [CĐ] = số tạm đặt, chưa hỏi xưởng.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = (require('./lib-da-giac.js'), factory(globalThis.MNCFDaGiac, require('./mncf-hoa-tiet.js')));
  else root.MNCFHoa = factory(root.MNCFDaGiac, root.MNCFHoaTiet);
})(typeof self !== 'undefined' ? self : this, function (DG, HTi) {
  'use strict';
  let DAO = 6;   // [CĐ] dao phay Ø6 nếu không chọn; đặt lại ở đầu mỗi lần gọi `hoa`
  const DAOS = [3, 4, 6, 8], NAN_MIN = 10, NEP = 20;   // [CĐ] nan mảnh nhất 10; nẹp đặc giữa diềm và nền 20
  const r3 = (v) => Math.round(v * 1000) / 1000 + 0, mod = (a, b) => ((a % b) + b) % b;
  // ô xoắn hồi văn 6 × 6: bốn cạnh ô kín, một nan từ cạnh trái uốn vào giữa. d = 0 nan ngang, 1 nan đứng; hàng ô lẻ lật ngược cho so le
  const xoan = (i, j, d, hang) => { const lat = mod(hang, 2); if (!d) { if (!j) return true; if (lat) j = 6 - j; return (j === 1 && i < 5) || (j === 5 && i >= 1 && i < 5) || (j === 3 && i >= 1 && i < 3) } if (!i) return true; if (lat) j = 5 - j; return (i === 5 && j >= 1 && j < 5) || (i === 1 && j >= 3 && j < 5) };
  // Kiểu trên lưới vuông: ngang(i, j) = có nan từ nút (i, j) sang (i + 1, j) không; dung(i, j) = từ (i, j) lên (i, j + 1). boi = số ô phải là bội của
  const HOA = {
    vanx: { ten: 'Chữ vạn cổ', o: 24, nan: 12 },   // vạn tự cẩm nghiêng 45°, nan dày gần bằng khe: kiểu gặp nhiều nhất ở vách thờ
    van: { ten: 'Chữ vạn đơn', o: 50, boi: [2, 2],
      // chiều 卍 khi nhìn mặt trước (tay trên gập trái, tay phải gập lên)
      ngang: (i, j) => { i = -i - 1; const J = Math.floor(j / 2), P = Math.floor(i / 2); return mod(j, 2) ? mod(P + J, 2) === 0 : mod((mod(i, 2) ? P + 1 : P) + J, 2) === 0 },
      dung: (i, j) => { i = -i; const P = Math.floor(i / 2), J = Math.floor(j / 2); return mod(i, 2) ? mod(P + J + 1, 2) === 0 : mod(P + (mod(j, 2) ? J + 1 : J), 2) === 0 } },
    hoi: { ten: 'Hồi văn vuông', o: 30, boi: [6, 6], ngang: (i, j) => (mod(Math.floor(i / 6), 2) ? xoan(5 - mod(i, 6), mod(j, 6), 0, Math.floor(j / 6)) : xoan(mod(i, 6), mod(j, 6), 0, Math.floor(j / 6))), dung: (i, j) => (mod(Math.floor(i / 6), 2) ? xoan(mod(-i, 6), mod(j, 6), 1, Math.floor(j / 6)) : xoan(mod(i, 6), mod(j, 6), 1, Math.floor(j / 6))) },
    long: { ten: 'Ô lồng', o: 50, boi: [4, 4], ngang: (i, j) => { const a = mod(i, 4), b = mod(j, 4); return !b || (b === 2 ? a === 0 || a === 3 : a === 1 || a === 2) }, dung: (i, j) => HOA.long.ngang(j, i) },
    dan: { ten: 'Nan đan', o: 60, boi: [2, 2], ngang: (i, j) => !mod(j, 2) || !mod(Math.floor(i / 2) + Math.floor(j / 2), 2), dung: (i, j) => !mod(i, 2) || !!mod(Math.floor(i / 2) + Math.floor(j / 2), 2) },
    gach: { ten: 'Ô so le', o: 60, boi: [4, 1], ngang: () => true, dung: (i, j) => mod(i, 4) === (mod(j, 2) ? 2 : 0) },
    song: { ten: 'Song đứng', o: 45, boi: [1, 6], ngang: (i, j) => !mod(j, 6), dung: () => true },
    tien: { ten: 'Đồng tiền', o: 140, vuong: 1 },
    cheo: { ten: 'Mắt cáo', o: 130 },
    sen: { ten: 'Tranh sen đứng', o: 100, tranh: 1 }, tron: { ten: 'Để trơn', o: 100, tranh: 1 },
  };
  const DIEM = { vuong: { ten: 'Ô bát giác' }, hoi: { ten: 'Hồi văn', r: 60 }, chi: { ten: 'Chỉ góc', r: 10 }, tram: { ten: 'Quả trám', o: 'cheo', goc: 'tien' }, tien: { ten: 'Đồng tiền', o: 'tien', goc: 'cheo' } }, HT = HTi.HT;
  /** Rải một hoa văn kín vùng iw × ih, gốc (0, 0). ra = { lo, hep, o: [rộng, cao ô], du: phần thừa trên dưới, loi } */
  function rai(ma, iw, ih, b, o, giuKhe) {
    const K = HOA[ma], ra = { lo: [], loi: '', hep: 0, du: 0 }; if (ma === 'sen' && (ih < 900 || iw < 240)) return Object.assign(ra, { loi: 'Tranh sen đứng cần phần hoa văn rộng từ 240, cao từ 900.' }); if (K.tranh) return Object.assign(ra, { hep: 99, lo: ma === 'sen' ? HTi.senDung(iw, ih) : [] }); const [bx, by] = K.boi || [1, 1];
    if (iw < bx * (b + DAO) || ih < by * (b + DAO)) return Object.assign(ra, { loi: 'Tấm nhỏ quá so với viền, không còn chỗ cho hoa văn.' });
    if (ma === 'vanx') { ra.hep = r3(o - b); if (ra.hep < DAO) return Object.assign(ra, { loi: `Ô thủng hẹp hơn dao Ø${DAO}: tăng cỡ ô hoặc giảm nan.` }); return Object.assign(ra, { lo: HTi.vanCo(iw, ih, b, o), o: [o, o] }) }
    let nx = bx * Math.max(1, (giuKhe ? Math.floor : Math.round)(iw / (bx * o)));
    if (K.vuong) { const du = (n) => { const u = iw / n; return u > ih + 1e-6 ? 1e9 : ih - Math.floor(ih / u + 1e-6) * u + Math.abs(u - o) * 0.6 }; for (const n of [nx - 1, nx + 1, nx + 2]) if (n > 0 && du(n) < du(nx) - 1e-6) nx = n }   // ô phải vuông: chọn số ô ít thừa mép trên dưới nhất
    const u = iw / nx, ny = by * Math.max(1, K.vuong ? Math.floor(ih / u + 1e-6) : (giuKhe ? Math.floor : Math.round)(ih / (by * (giuKhe ? o : u)))), v = K.vuong ? u : ih / ny;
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
  /**
   * opt = { nan, khe: khe giữa hai nan (bỏ trống thì theo kiểu), dao: 3 | 4 | 6 | 8, vien: gỗ đặc ở mép (trái phải), vien_d (trên dưới, mặc định = vien), o: cỡ ô,
   *         diem: kiểu diềm chạy quanh ('' = không), diem_r: bề rộng dải diềm, ht: họa tiết giữa ('' | 'phuc' | …), ht_d: đường kính, ht_y: tâm cách mép trên (mm),
   *         chan: chiều cao mảng đặc dưới chân, chan_ht: họa tiết tròn trên mảng đó }.
   * Ba bước như thợ vẫn làm: nền → họa tiết gộp vào nền → diềm quanh, bốn góc mẫu riêng. @returns {{ lo, nan, o, hep, vien: [ngang, dọc] tới hoa văn nền, loi }}
   */
  function hoa(ma, w, h, opt) {
    opt = opt || {}; DAO = +opt.dao || 6; HTi.datDao(DAO); if (!DAOS.includes(DAO)) { DAO = 6; HTi.datDao(6); return { lo: [], loi: `Dao phải là một trong Ø${DAOS.join(', Ø')}.`, nan: 0, hep: 0 } } const chan = +opt.chan || 0; if (chan) return coChan(ma, w, h, opt, chan);
    const K = HOA[ma], b = +opt.nan || (K && K.nan) || 15, khe = +opt.khe || 0, vien = +opt.vien || (opt.diem ? 30 : 80), vd = +opt.vien_d || vien, ra = { lo: [], loi: '', nan: b, hep: 0 }, loi = (t) => Object.assign(ra, { lo: [], loi: t });
    if (!K) return loi('Không có kiểu hoa văn này.');
    if (!(b >= NAN_MIN)) return loi(`Nan ${b} mảnh quá, tối thiểu ${NAN_MIN}.`);
    if (khe && khe < DAO) return loi(`Khe ${khe} hẹp hơn dao Ø${DAO}.`);
    if (!(vien >= 20 && vd >= 20)) return loi('Viền tối thiểu 20.');
    const D = opt.diem ? DIEM[opt.diem] : null, m = D ? +opt.diem_r || D.r || 80 : 0, nep = !D ? 0 : opt.diem === 'chi' && ma !== 'tron' ? 7 * m + 12 : m + NEP, X0 = vien + nep, Y0 = vd + nep;   // chỉ góc: chừa đủ chỗ cho nút thắt ở góc
    if (opt.diem && !D) return loi('Không có kiểu diềm này.');
    const q = rai(ma, w - 2 * X0, h - 2 * Y0, b, +opt.o || (khe && (K.boi || ma === 'vanx') ? b + khe : K.o + b - (K.nan || 15)), khe && !+opt.o); if (q.loi) return loi(q.loi);   // tăng nan thì ô nới theo, khe giữ nguyên
    const doi = (p, x, y) => p.map(([a, c, e]) => [r3(a + x), r3(c + y), e]);
    ra.o = q.o; ra.hep = q.hep; ra.vien = [r3(X0), r3(Y0 + q.du)]; ra.lo = q.lo.map((p) => doi(p, X0, Y0));
    if (opt.ht) {
      if (!HT[opt.ht]) return loi('Không có họa tiết này.');
      const ba = opt.ht === 'plt' ? ['phuc', 'loc', 'tho'] : [opt.ht], n = ba.length, iw = w - 2 * X0, ih = h - 2 * Y0, d = +opt.ht_d || Math.min(ma === 'tron' ? 640 : 460, Math.floor(Math.min(iw - 20, (iw - 40 * (n + 1)) / n, ih - 24) / 10) * 10);
      const cy = h - (+opt.ht_y || (ih < d * 1.9 || ma === 'tron' ? h / 2 : Math.max(Y0 + d / 2 + 60, h * 0.3)));
      if (d < 300) return loi(opt.ht_d ? 'Họa tiết nhỏ hơn 300 thì nét hẹp hơn dao. Tăng đường kính.' : 'Tấm hẹp quá, không đủ chỗ cho họa tiết từ 300 trở lên.');
      if (d * n > iw + 0.01) return loi(`Họa tiết ${d} rộng hơn phần hoa văn ${Math.round(iw)}.`);
      if (cy - d / 2 < Y0 - 0.01 || cy + d / 2 > h - Y0 + 0.01) return loi('Họa tiết chạm ra ngoài phần hoa văn, chỉnh lại vị trí.');
      for (let k = 0; k < n; k++) { const T = HTi.tronHoa(ba[k], d), cx = w / 2 + (k - (n - 1) / 2) * Math.min(iw / n, d * 1.45); if (!T) return loi('Không dựng được họa tiết này, chọn cái khác.'); ra.lo = khoet(ra.lo, cx, cy, d / 2).concat(T.map((p) => doi(p, cx, cy))) }
    }
    if (D) {
      if (opt.diem === 'chi') { ra.lo.push(...HTi.chiGoc(w - 2 * vien, h - 2 * vd, m).map((p) => doi(p, vien, vd))); ra.hep = Math.min(ra.hep, m); return m < DAO + 2 ? loi(`Đường chỉ tối thiểu ${DAO + 2}.`) : ra }
      if (m < 50) return loi('Dải diềm tối thiểu 50.');
      // mỗi cạnh một dải nằm ngang, cạnh đứng thì lật qua đường chéo; hai đầu dải và quanh ô góc luôn chừa đủ một nan
      const lat = (p) => p.map((_, e) => { const n = p.length, a = p[n - 1 - e], t = p[(2 * n - 2 - e) % n]; return [a[1], a[0], t[2]] }), nho = (k) => (k ? b / 2 : 0);
      const them = (e, x, y, dung) => { if (e.loi) { ra.loi = 'Diềm: ' + e.loi; return } ra.hep = Math.min(ra.hep, e.hep); ra.lo.push(...e.lo.map((p) => doi(dung ? lat(p) : p, x, y))) };
      const dai = (L) => { if (opt.diem === 'hoi') { const q = HTi.daiHoi(L - 16, m); return { lo: q.lo.map((p) => doi(p, 8, 0)), loi: '', hep: q.hep } } if (opt.diem === 'vuong') { const n = Math.max(1, Math.round(L / m)), k = L / n, lo = []; for (let i = 0; i < n; i++) lo.push(...HTi.O.batgiac(m, b, k).map((p) => doi(p, i * k, 0))); return { lo, loi: '', hep: DAO + 4 } } const e = nho(D.o), l = L - 2 * e, n = Math.max(1, HOA[D.o].vuong ? Math.ceil(l / m - 1e-6) : Math.round(l / m)), q = rai(D.o, l, m, b, l / n); return Object.assign(q, { lo: q.lo.map((p) => doi(p, e, 0)) }) };
      const c = nho(D.goc), G = D.goc ? rai(D.goc, m - 2 * c, m - 2 * c, b, m - 2 * c) : { lo: HTi.O.hoa8(m, b).map((p) => doi(p, 0, 0)), loi: '', hep: DAO }, W = dai(w - 2 * vien - 2 * m), H = dai(h - 2 * vd - 2 * m);
      for (const y of [vd, h - vd - m]) { them(W, vien + m, y); for (const x of [vien, w - vien - m]) them(G, x + c, y + c) }
      for (const x of [vien, w - vien - m]) them(H, x, vd + m, 1);
      if (ra.loi) return loi(ra.loi);
    }
    return ra;
  }
  /** Khoét chỗ cho họa tiết tròn: bỏ phần ô thủng nằm trong đĩa. */
  function khoet(ds, cx, cy, R) {
    const dia = tronDa(cx, cy, R), lo = [], cat = [];
    for (const p of ds) { const e = thang(p), X = e.map((a) => a[0]), Y = e.map((a) => a[1]); if (Math.min(...X) > cx + R || Math.max(...X) < cx - R || Math.min(...Y) > cy + R || Math.max(...Y) < cy - R) { lo.push(p); continue }
      const kq = DG.tru([[e]], [[dia]]); if (kq.length === 1 && kq[0].length === 1 && Math.abs(Math.abs(dt(kq[0][0])) - dt(e)) < 1) lo.push(p); else cat.push(...kq) }
    return lo.concat(HTi.theoDao(cat));   // ô bị cắt dở: làm theo dao, giữ gỗ giữa hai ô
  }
  /** Tấm có chân đặc: phần trên là hoa văn, dưới là mảng gỗ đặc cao `chan`, có thể gắn một họa tiết tròn (chan_ht). */
  function coChan(ma, w, h, opt, chan) {
    const vien = +opt.vien || (opt.diem ? 30 : 80), L = (t) => ({ lo: [], loi: t, nan: 0, hep: 0 }); if (chan < 100 || chan > h * 0.6) return L(`Chân đặc cao từ 100 đến ${Math.floor(h * 0.6)}.`);
    const q = hoa(ma, w, h - chan, Object.assign({}, opt, { chan: 0, chan_ht: '' })); if (q.loi) return q; q.lo = q.lo.map((p) => p.map(([x, y, c]) => [x, r3(y + chan), c]));
    if (opt.chan_ht) { if (!HT[opt.chan_ht] || opt.chan_ht === 'plt') return L('Không có họa tiết chân này.'); const cao = chan + vien, d = Math.floor(Math.min(460, w - 100, cao - 100) / 10) * 10; if (d < 300) return L(`Họa tiết ở chân cần chân đặc cao từ ${400 - vien} và tấm rộng từ 400.`); const T = HTi.tronHoa(opt.chan_ht, d); if (!T) return L('Không dựng được họa tiết ở chân.'); q.lo.push(...T.map((p) => p.map(([x, y, c]) => [r3(x + w / 2), r3(y + cao / 2), c]))) }
    return q;
  }
  /** DXF R12: mỗi tấm một đường bao (lớp BAO) + các ô thủng (lớp THUNG), xếp cạnh nhau. ds = [{ ten, w, h, lo }] */
  function dxf(ds) {
    const L = ['0', 'SECTION', '2', 'ENTITIES'], ve = (lop, p, dx) => { L.push('0', 'POLYLINE', '8', lop, '66', '1', '70', '1', '10', '0', '20', '0', '30', '0'); for (const [x, y, c] of p) L.push('0', 'VERTEX', '8', lop, '10', String(r3(x + dx)), '20', String(y), '30', '0', '42', String(c || 0)); L.push('0', 'SEQEND', '8', lop) };
    let x = 0; for (const t of ds) { ve('BAO', t.bao || [[0, 0], [t.w, 0], [t.w, t.h], [0, t.h]], x); for (const p of t.lo) ve('THUNG', p, x); L.push('0', 'TEXT', '8', 'TEN', '10', String(r3(x)), '20', '-60', '30', '0', '40', '30', '1', t.ten.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')); x += t.w + 100 }
    return L.concat('0', 'ENDSEC', '0', 'EOF', '').join('\r\n');
  }
  return { HOA, hoa, keGoc: HTi.keGoc, DIEM, HT, NEP, dxf, DAO: 6, DAOS, NAN_MIN };
});
