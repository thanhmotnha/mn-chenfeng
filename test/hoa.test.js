'use strict';
// Hoa văn CNC + vách phòng thờ (bản 1.48.0).  node test/hoa.test.js
const C = require('../src/mncf-core.js'), H = require('../src/mncf-hoa.js'), X = require('../src/mncf-phoi.js');
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) pass++; else { fail++; console.log('  ✗', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 600)); } };
const P = X.tao(C.DEFAULT_SPEC), dt = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
/** Tô tấm bằng ô vuông `buoc` mm từ chính các đường xuất ra: trả số mảng gỗ rời nhau (kề cạnh; cụm tới 3 điểm tô là sai số ở đầu nét nhọn, bỏ qua) và số vùng thủng (kề cạnh hoặc góc, vì đầu múi nhọn). */
function to(w, h, lo, buoc) {
  const nx = Math.round(w / buoc), ny = Math.round(h / buoc), g = new Uint8Array(nx * ny);
  for (const q of lo) { const d = P.duong(q, 24), Y = d.map(p => p[1]);
    for (let j = Math.max(0, Math.floor(Math.min(...Y) / buoc)); j <= Math.min(ny - 1, Math.ceil(Math.max(...Y) / buoc)); j++) { const y = (j + 0.5) * buoc, x = []; d.forEach((a, i) => { const b = d[(i + 1) % d.length]; if ((a[1] > y) !== (b[1] > y)) x.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }); x.sort((a, b) => a - b);
      for (let k = 0; k + 1 < x.length; k += 2) for (let i = Math.max(0, Math.ceil(x[k] / buoc - 0.5)); i < nx && (i + 0.5) * buoc < x[k + 1]; i++) g[j * nx + i]++; } }
  const dem = v => { const t = new Uint8Array(g.length); let n = 0; for (let m = 0; m < g.length; m++) { if (t[m] || (g[m] ? 1 : 0) !== v) continue; let so = 0; const s = [m]; t[m] = 1; while (s.length) { so++; const c = s.pop(), i = c % nx; const tr = i > 0, ph = i < nx - 1; for (const e of [tr ? c - 1 : -1, ph ? c + 1 : -1, c - nx, c + nx].concat(v ? [tr ? c - nx - 1 : -1, ph ? c - nx + 1 : -1, tr ? c + nx - 1 : -1, ph ? c + nx + 1 : -1] : [])) if (e >= 0 && e < g.length && !t[e] && (g[e] ? 1 : 0) === v) { t[e] = 1; s.push(e); } }  if (v || so > 3) n++; } return n; };
  return { go: dem(0), thung: dem(1), chong: g.some(v => v > 1) };
}
const [, , phan] = process.argv, chay = n => !phan || +phan === n;   // node test/hoa.test.js [1|2]: chạy riêng một nửa
if (chay(1)) for (const ma of Object.keys(H.HOA)) {
  for (const [w, h, o] of [[700, 1400, {}], [1220, 2440, {}], [585, 2405, ma === 'vanx' ? { nan: 16, o: 32 } : { nan: 20 }], [1165, 265, { vien: 50 }], [900, 1800, { nan: 12, vien: 60, o: H.HOA[ma].vuong || ma === 'cheo' ? 110 : ma === 'vanx' ? 24 : 40 }], [800, 1600, { diem: 'vuong', ht: 'phuc' }], [700, 2400, { diem: 'tram', ht: 'tho', nan: 12 }], [900, 2100, { diem: 'tien', ht: 'loc', ht_d: 460 }], [700, 2197, { diem: 'hoi', ht: 'thot' }], [650, 2197, { vien: 60, chan: 480, chan_ht: 'sen' }], [2200, 500, { vien: 60, ht: 'plt' }], [900, 497, { vien: 40, nan: ma === 'vanx' ? 12 : 15, diem: 'chi', ...(H.HOA[ma].tranh ? { ht: 'sen' } : {}) }]]) {
    if (ma === 'sen' && h < 1300) { ok(/900/.test(H.hoa(ma, w, h, o).loi), `sen ${w}×${h}: thấp quá thì báo`); continue; }
    const tranh = H.HOA[ma].tranh, r = H.hoa(ma, w, h, o), t = `${ma} ${w}×${h}`; if (r.loi) { ok(false, t + ': có lỗi', r.loi); continue; }
    const V = Object.assign({ vien: o.diem ? 30 : 80, nan: H.HOA[ma].nan || 15 }, o), q = to(w, h, r.lo, o.ht ? 1 : 2.5);
    ok(q.go === 1, `${t}: gỗ liền một khối`, q); ok(q.thung >= r.lo.length && (o.ht || q.thung === r.lo.length) && !q.chong, `${t}: các ô thủng rời nhau`, [q, r.lo.length]);
    ok(r.lo.every(p => dt(P.duong(p)) > 0), `${t}: ngược chiều kim đồng hồ`);
    const d = r.lo.flatMap(p => P.duong(p)); ok(d.every(([x, y]) => x >= V.vien - 0.01 && x <= w - V.vien + 0.01 && y >= V.vien - 0.01 && y <= h - V.vien + 0.01), `${t}: viền đủ rộng`);
    if (!tranh && !o.chan) { const X1 = d.map(p => p[0]), Y1 = d.map(p => p[1]); ok(Math.abs(Math.min(...X1) + Math.max(...X1) - w) < 0.05 && Math.abs(Math.min(...Y1) + Math.max(...Y1) - h) < 0.05, `${t}: cân giữa tấm`); }
    if (o.chan) ok(d.some(p => p[1] < o.chan) && !d.some(p => p[1] > o.chan + 20 && p[1] < o.chan + V.vien - 0.1), `${t}: chân đặc, họa tiết nằm gọn trong chân`);
    // nan: khoảng cách nhỏ nhất giữa hai ô thủng khác nhau ≈ bề rộng nan
    const D = r.lo.map(p => { const e = P.duong(p, 16), k = []; e.forEach((a, i) => { const b = e[(i + 1) % e.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let j = 0; j < n; j++) k.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a, b]); }); return k; });
    let mn = 1e9; const o0 = new Map(); D.forEach((k, i) => k.forEach(p => { const c = Math.floor(p[0] / 40) + ',' + Math.floor(p[1] / 40); if (!o0.has(c)) o0.set(c, []); o0.get(c).push([p, i]); }));
    D.slice(0, 60).forEach((k, i) => k.forEach(p => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [q2, m] of o0.get((Math.floor(p[0] / 40) + a) + ',' + (Math.floor(p[1] / 40) + b)) || []) if (m !== i) { const [,, s, e] = q2, l = (e[0] - s[0]) ** 2 + (e[1] - s[1]) ** 2, u = l ? Math.max(0, Math.min(1, ((p[0] - s[0]) * (e[0] - s[0]) + (p[1] - s[1]) * (e[1] - s[1])) / l)) : 0; mn = Math.min(mn, Math.hypot(p[0] - s[0] - u * (e[0] - s[0]), p[1] - s[1] - u * (e[1] - s[1]))); } }));
    if (!o.ht && !o.chan && !tranh && !o.diem) ok(mn > V.nan - 0.3, `${t}: nan không chỗ nào mảnh hơn ${V.nan}`, mn); else ok(mn > 4, `${t}: không có hai ô nào sát nhau`, mn);   // gỗ giữa các nét chữ theo phông, có chỗ mảnh hơn nan
  }
}
{ // chữ vạn đúng chiều nhìn từ mặt trước: từ tâm đi lên rồi gập TRÁI, sang phải rồi gập LÊN
  const K = H.HOA.van; let n = 0; for (const [i, j] of [[0, 0], [2, 2], [4, 0], [2, -2], [-2, 6]]) { n++;
    ok(K.dung(i, j) && K.dung(i, j - 1) && K.ngang(i, j) && K.ngang(i - 1, j), `chữ vạn ${i},${j}: đủ bốn tay`);
    ok(K.ngang(i - 1, j + 1) && !K.ngang(i, j + 1), `chữ vạn ${i},${j}: tay trên gập trái`); ok(K.dung(i + 1, j) && !K.dung(i + 1, j - 1), `chữ vạn ${i},${j}: tay phải gập lên`); } }
ok(/mảnh quá/.test(H.hoa('van', 700, 1400, { nan: 8 }).loi), 'nan 8: báo'); ok(/hẹp hơn dao/.test(H.hoa('song', 700, 1400, { nan: 20, o: 24 }).loi), 'ô hẹp hơn dao: báo'); ok(!!H.hoa('van', 150, 150).loi, 'tấm nhỏ quá: báo'); ok(!!H.hoa('khong', 700, 700).loi, 'kiểu lạ: báo');

if (chay(2)) for (const m of P.MAU.filter(q => q.loai === 'tho' || /CNC/.test(q.ma))) for (const khung of m.loai === 'tho' ? [0, 1] : [0]) for (const [rong, cao] of [[4000, 2700], [3000, 2400], [5200, 3000], [2600, 2450]]) {
  const s = Object.assign(P.tuMau(m.ma, rong), { rong, cao, khung }), r = P.dung(s), t = `${m.ma} ${rong}×${cao}${khung ? ' có khung' : ''}`; if (r.loi.length) { ok(false, t, r.loi); continue; } ok(true);
  const V = P.banVe(s, r), J = V.json.ModelSpace, hv = r.tam.map((q, i) => [q, J[i]]).filter(([q]) => q.lo);
  ok(hv.length && hv.every(([q, b]) => (b.Holes || []).length === q.lo.length && b.Holes.every(o => o.Thickness === b.Thickness && o.Pos.every(v => v === 0))), `${t}: ô thủng sâu hết ván`);
  ok(J.every((b, i) => !!b.Holes === !!r.tam[i].lo || !!r.tam[i].cf), `${t}: chỉ tấm hoa văn có ô thủng`);
  if (s.loai === 'tho') { ok(Math.abs(V.sau - (khung ? 80 : P.T)) < 0.01 && !r.tam.some(q => q.loai === 'xuong') && r.tam.some(q => q.loai === 'do') === !!khung, `${t}: đứng tự do, đúng bề sâu`);
    const a = r.vung.find(v => v.kieu === 'loi'); if (a) ok(!r.tam.some(q => q.loai !== 'ke' && q.x0 < a.x1 - 2 && q.x1 > a.x0 + 2 && q.z0 < P.CUA_CAO - 0.1), `${t}: lối đi trống`);
    ok(r.tam.every(q => Math.max(q.x1 - q.x0, q.z1 - q.z0) <= 2440.01), `${t}: không thanh nào quá khổ`); } }
{ const th = (vung, o) => P.dung(Object.assign({ ma: 'VPT1', loai: 'tho', rong: 4000, cao: 2700, vung }, o));
  ok(th([{ kieu: 'go', rong: 0 }]).loi.length > 0, 'phòng thờ: không nhận tấm ốp tường'); ok(th([{ kieu: 'loi', rong: 1200 }, { kieu: 'loi', rong: 0 }]).loi.length > 0, 'phòng thờ toàn lối đi: báo'); ok(th([{ kieu: 'loi', rong: 1200, cao_loi: 1500 }, { kieu: 'cnc', rong: 0 }]).loi.some(l => /1900/.test(l)), 'lối đi thấp quá: báo');
  ok(P.dung({ ma: 'V', loai: 'tivi', rong: 4000, cao: 2700, vung: [{ kieu: 'loi', rong: 1200 }, { kieu: 'da', rong: 0 }] }).loi.length === 1, 'vách tivi không có lối đi');
  const s = P.tuMau('PT-TIEN'), r = P.dung(s), D = P.dxfHoa(s, r), n = r.tam.filter(q => q.lo); ok((D.match(/\r\nPOLYLINE\r\n/g) || []).length === n.length + n.reduce((a, q) => a + q.lo.length, 0) && !/NaN|undefined/.test(D), 'DXF: đủ đường bao và ô thủng');
  ok(P.bangCat(r).some(d => d.some(q => /cắt CNC \d+ ô thủng/.test(String(q)))), 'bảng cắt ghi rõ tấm cắt CNC'); }
ok(/300/.test(H.hoa('van', 700, 1400, { ht: 'phuc', ht_d: 200 }).loi), 'họa tiết nhỏ quá: báo'); ok(/rộng hơn/.test(H.hoa('van', 700, 1400, { ht: 'phuc', ht_d: 600 }).loi), 'họa tiết rộng hơn hoa văn: báo'); ok(/ra ngoài/.test(H.hoa('van', 700, 1400, { ht: 'phuc', ht_y: 100 }).loi), 'họa tiết lấn mép: báo');
if (chay(2)) for (const ht of Object.keys(H.HT).filter(q => q !== 'plt')) for (const d of [300, 400, 520]) { const r = H.hoa('dan', 900, 1600, { ht, ht_d: d }); ok(!r.loi && to(900, 1600, r.lo, 1).go === 1, `họa tiết ${ht} ${d}: lõi chữ không rơi`, r.loi); }
// (1.48.3) chỉnh nan, khe, cỡ dao cho cả vách
if (chay(2)) { const hep = (ma, o) => H.hoa(ma, 700, 1400, o).hep;
  for (const n of [10, 12, 18, 25]) ok(Math.abs(hep('vanx', { nan: n }) - 12) < 0.01, `chữ vạn cổ nan ${n}: khe giữ 12`, hep('vanx', { nan: n }));
  for (const ma of ['vanx', 'van', 'hoi', 'long', 'dan', 'gach', 'song']) for (const khe of [8, 14]) { const r = H.hoa(ma, 700, 1400, { nan: 12, khe }); ok(!r.loi && r.hep >= khe - 0.01, `${ma} khe ${khe}: không hẹp hơn số gõ`, [r.hep, r.loi]); }
  ok(/hẹp hơn dao/.test(H.hoa('vanx', 700, 1400, { khe: 5 }).loi) && !H.hoa('vanx', 700, 1400, { khe: 5, dao: 4 }).loi, 'khe 5: dao Ø6 báo, dao Ø4 được'); ok(/Dao phải/.test(H.hoa('van', 700, 1400, { dao: 5 }).loi), 'dao lạ: báo'); ok(!H.hoa('van', 700, 1400).loi, 'lần sau về lại dao Ø6');
  for (const dao of H.DAOS) for (const ht of Object.keys(H.HT).filter(q => q !== 'plt')) for (const d of [300, 420]) { const r = H.hoa('tron', 700, 700, { ht, ht_d: d, dao }), q = r.loi ? 0 : to(700, 700, r.lo, 1); ok(q && q.go === 1 && !q.chong && r.lo.length > 8, `dao Ø${dao} ${ht} ${d}: gỗ liền khối`, r.loi || q); }
  for (const dao of H.DAOS) for (const m of P.MAU.filter(q => q.loai === 'tho')) { const r = P.dung({ ...P.tuMau(m.ma), dao, nan: 16 }); ok(!r.loi.length, `${m.ma} nan 16 dao Ø${dao}`, r.loi); } }
// (1.48.2) bố cục vách thờ thật
{ const s = P.tuMau('PT-CONG'), r = P.dung(s), lo = r.vung.find(v => v.kieu === 'loi'), ke = r.tam.filter(q => q.loai === 'ke'), tr = r.tam.filter(q => q.z0 > 2000 && q.loai !== 'ke');
  ok(ke.length === 2 && ke.every(q => Math.abs(q.z1 - P.CUA_CAO) < 0.1 && q.x0 >= lo.x0 && q.x1 <= lo.x1 && q.z0 > 1850), 'cổng: hai ke góc treo sát dưới hoành phi', ke.map(q => [q.x0, q.x1, q.z0, q.z1]));
  ok(Math.abs(ke[0].x0 - lo.x0 - (lo.x1 - ke[1].x1)) < 0.1, 'hai ke đối xứng'); ok(ke.every(q => to(q.w, q.h, [], 1).go === 1 && dt(q.bao) > 0 && q.lo.every(e => dt(e) > 0)), 'ke: đường bao và ô thủng ngược chiều kim đồng hồ');
  ok(tr.length === 3 && new Set(tr.map(q => q.z0)).size === 1, 'hoành phi và hai ô góc thẳng một hàng', tr.map(q => [q.ten, q.z0]));
  const J = P.chenfeng(s, r).ModelSpace.filter(b => /Ke góc/.test(b.Name)); ok(J.length === 2 && J.every(b => b.ContourCurve.length > 8 && b.Holes.length === ke[0].lo.length), 'ke sang Chenfeng: đúng đường bao, có ô thủng'); ok(P.bangCat(r).some(d => d.includes('cắt CNC theo đường bao')), 'bảng cắt ghi ke cắt theo đường bao');
  ok(/\r\nBAO\r\n/.test(P.dxfHoa(s, r)), 'DXF có ke góc');
  const q = P.tuMau('PT-SEN'), t = P.dung(q).tam.filter(e => e.lo && e.z0 === 0), A = t[0], B = t[t.length - 1], k = e => e.lo.flat().reduce((a, p) => a + p[0], 0) / e.lo.flat().length; ok(Math.abs(k(A) + k(B) - A.w) < 0.5 && Math.abs(k(A) - A.w / 2) > 0.5 && B.lo.every(p => dt(p) > 0), 'tranh sen hai bên lật gương', [k(A), k(B), A.w]);
  for (const m of P.MAU.filter(e => e.loai === 'tho')) { const h = P.hinhMau(m.ma); ok(h.d.length > 1000 && !/NaN|undefined/.test(h.d), `hình nhỏ ${m.ma}`); } }
console.log(`\n${pass} đạt, ${fail} hỏng`); process.exit(fail ? 1 : 0);
