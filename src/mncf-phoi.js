/*!
 * mncf-phoi.js — Một Nhà · Phối vách (bản 1.44.0 — anh Thanh 26/12/2026: "chọn kiểu vách rồi bấm tự nhảy ra … sắp xếp kiểu tủ cánh kính").
 * HÀM THUẦN: chạy được trong Node (require) lẫn trình duyệt (MNCFPhoi). Không đụng DOM.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./mncf-core.js'), require('./mncf-hoa.js'));
  else root.MNCFPhoi = factory(root.MNCFCore, root.MNCFHoa);
})(typeof self !== 'undefined' ? self : this, function (C, Hoa) {
  'use strict';
/**
 * Phối vách: danh sách MẢNG từ trái sang phải → tấm thật (toạ độ mm, tường ở y = 0, người xem ở y âm).
 * Tủ (kệ mở, cánh kính, cánh kín, kệ tivi) dựng bằng C.build của lõi mn-chenfeng, giữ nguyên hậu / đợt / khoan của xưởng.
 * [CĐ] = số tạm đặt, chưa hỏi xưởng.
 */
const tao = (chuan) => {
  // chuan = thông số đang mở của bảng: chỉ lấy Chuẩn xưởng (dày ván, khổ ván, kiểu khoan, hậu…); khấu cột, mã, khoang của món đang mở thì bỏ
  const TU = C.MAU_TU.find((m) => m.cao_duoi).ma, NEN = C.apMau(C.apMau(chuan || C.DEFAULT_SPEC, TU), TU); NEN.khau = C.normalize(C.DEFAULT_SPEC).khau
  const S = C.apMau(NEN, 'V2800-1200'), T = S.van.t, KD = S.van.kho_dai, KR = S.van.kho_rong, XR = S.vach.xuong_rong, XC = S.vach.xuong_cach, KH = S.vach.khe
  const H1 = 2400, DEM_LUI = 40, HO_DEN = 15, SAU_TU = 350, CAO_TU_DUOI = 700, NI_CAO = 1150, MUI = 230, LAM_SAU = 40, LAM_HO = 25, KE_CAO = 260, KE_Z = 250, KE_SAU = 400, KHE_KINH = 2   // [CĐ]
  const DO_SAU = 80, CUA_CAO = 2200, KE_GOC = 300, KE_NAN = 22   // [CĐ] vách phòng thờ: đố khung sâu 80, lối đi cao 2200; ke góc 300, nan ke 22
  const KIEU = {
    go: { ten: 'Gỗ phẳng', min: 200 }, nen: { ten: 'Sơn / nền sáng', min: 200 }, da: { ten: 'Vân đá, viền đèn', min: 500 }, lam: { ten: 'Lam gỗ', min: 200 }, ni: { ten: 'Bọc nỉ', min: 400 }, vom: { ten: 'Vòm gỗ, viền đèn', min: 700, max: 2300 },
    ke: { ten: 'Kệ mở có đèn', min: 300, max: 1800, tu: 1 }, kinh: { ten: 'Tủ cánh kính', min: 300, max: 1800, tu: 1 }, kin: { ten: 'Tủ cánh kín', min: 300, max: 1800, tu: 1 },
    cnc: { ten: 'Hoa văn CNC', min: 300 }, loi: { ten: 'Lối đi', min: 600, max: 2400 } }   // (1.48.0) mncf-hoa.js; lối đi chỉ có ở vách phòng thờ
  const MAU = [   // mẫu dựng sẵn; rong 0 = tự chia phần còn lại
    { ma: 'TV-DA', loai: 'tivi', ten: 'Đá sáng, tủ kính', vung: [['lam', 850], ['da', 0], ['kinh', 800]] },
    { ma: 'TV-CAN', loai: 'tivi', ten: 'Cân hai tủ kính', vung: [['kinh', 700], ['go', 0], ['kinh', 700]] },
    { ma: 'TV-LAM', loai: 'tivi', ten: 'Lam và nền sáng', vung: [['nen', 0], ['lam', 1000], ['ke', 600]] },
    { ma: 'DG-NI', loai: 'giuong', ten: 'Nỉ múi, lam hai bên', vung: [['lam', 520], ['ni', 0], ['lam', 520]] },
    { ma: 'DG-VOM', loai: 'giuong', ten: 'Vòm gỗ viền đèn', vung: [['nen', 0], ['vom', 2200], ['nen', 0]] },
    { ma: 'DG-KINH', loai: 'giuong', ten: 'Nỉ, tủ kính một bên', vung: [['go', 500], ['ni', 0], ['kinh', 800]] },
    { ma: 'TV-CNC', loai: 'tivi', ten: 'Đá sáng, hoa văn CNC', vung: [['cnc', 700, 'dan'], ['da', 0], ['cnc', 700, 'dan']] },
    { ma: 'DG-CNC', loai: 'giuong', ten: 'Nỉ, hoa văn hai bên', vung: [['cnc', 600, 'tien'], ['ni', 0], ['cnc', 600, 'tien']] },
    // vách phòng thờ (1.48.2): bố cục học theo vách thờ thật. Hai trụ có chân đặc, hoành phi chạy ngang trên lối, ô vuông hai góc
    { ma: 'PT-CONG', loai: 'tho', ten: 'Cổng Phúc Lộc Thọ', vung: [['cnc', 0, 'vanx', { chan: 480, chan_ht: 'thot', goc: 'sen', vien: 60 }], ['loi', 2200, 'vanx', { ht: 'plt', vien: 60, ke: 'hoi' }], ['cnc', 0, 'vanx', { chan: 480, chan_ht: 'thot', goc: 'sen', vien: 60 }]] },
    { ma: 'PT-SEN', loai: 'tho', ten: 'Sen đứng, viền hồi văn', vung: [['cnc', 0, 'sen', { diem: 'hoi', goc: 'thot' }], ['loi', 2200, 'vanx', { ht: 'sen', vien: 60, ke: 'hoi' }], ['cnc', 0, 'sen', { diem: 'hoi', goc: 'thot' }]] },
    { ma: 'PT-PHUC', loai: 'tho', ten: 'Chữ Phúc, viền bát giác', vung: [['cnc', 0, 'vanx', { diem: 'vuong', ht: 'phuc' }], ['loi', 1200, 'vanx', { vien: 60 }], ['cnc', 0, 'vanx', { diem: 'vuong', ht: 'phuc' }]] },
    { ma: 'PT-THO', loai: 'tho', ten: 'Thọ tròn, viền hồi văn', vung: [['cnc', 0, 'vanx', { diem: 'hoi', ht: 'thot' }], ['loi', 1200, 'vanx', { ht: 'thot', vien: 60 }], ['cnc', 0, 'vanx', { diem: 'hoi', ht: 'thot' }]] },
    { ma: 'PT-HAU', loai: 'tho', ten: 'Vách hậu bàn thờ', vung: [['cnc', 0, 'vanx', { vien: 60 }], ['cnc', 1220, 'tron', { diem: 'chi', ht: 'phuc', ht_d: 640, vien: 60, goc: 'sen' }], ['cnc', 0, 'vanx', { vien: 60 }]] },
    { ma: 'PT-SONG', loai: 'tho', ten: 'Nan đứng hiện đại', vung: [['cnc', 0, 'song', { ht: 'sen', vien: 60 }], ['loi', 1200, 'song', { vien: 60 }], ['cnc', 0, 'song', { ht: 'sen', vien: 60 }]] },
    { ma: 'PT-HOI', loai: 'tho', ten: 'Hồi văn vuông', vung: [['cnc', 0, 'hoi', { chan: 400, vien: 60 }], ['loi', 1200, 'hoi', { vien: 60 }], ['cnc', 0, 'hoi', { chan: 400, vien: 60 }]] },
    { ma: 'PT-VAN', loai: 'tho', ten: 'Chữ vạn cổ, chân đặc', vung: [['cnc', 0, 'vanx', { chan: 400, vien: 60 }], ['loi', 1200, 'vanx', { vien: 60 }], ['cnc', 0, 'vanx', { chan: 400, vien: 60 }]] },
    { ma: 'PT-TIEN', loai: 'tho', ten: 'Đồng tiền', vung: [['cnc', 0, 'tien', { ht: 'phuc', diem: 'chi', vien: 40 }], ['loi', 1200, 'tien'], ['cnc', 0, 'tien', { ht: 'phuc', diem: 'chi', vien: 40 }]] },
    { ma: 'PT-LONG', loai: 'tho', ten: 'Ô lồng, lối một bên', vung: [['cnc', 0, 'long', { ht: 'thot' }], ['loi', 900, 'long']] },
    { ma: 'PT-KIN', loai: 'tho', ten: 'Kín cả vách', vung: [['cnc', 0, 'vanx', { diem: 'vuong' }]] }]
  const r1 = (v) => Math.round(v * 1000) / 1000
  const cn = (a, b, c, d) => [[a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0]]
  function duong(p, n = 32) { const ra = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; ra.push([a[0], a[1]]); if (!a[2]) return
    const g = 4 * Math.atan(a[2]), k = (1 - a[2] * a[2]) / (4 * a[2]), cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * k, cz = (a[1] + b[1]) / 2 + (b[0] - a[0]) * k
    for (let j = 1; j < n; j++) { const c = Math.cos((g * j) / n), s = Math.sin((g * j) / n), u = a[0] - cx, v = a[1] - cz; ra.push([cx + u * c - v * s, cz + u * s + v * c]) } }); return ra }

  /** Chia bề rộng: mảng gõ số giữ nguyên, mảng 0 chia đều phần còn lại. */
  function chiaRong(sp) {
    const co = sp.vung.reduce((t, v) => t + (v.rong || 0), 0), tu = sp.vung.filter((v) => !v.rong).length, du = sp.rong - co
    if (!tu && Math.abs(du) > 0.5) return { loi: `Các mảng cộng lại ${co}, vách rộng ${sp.rong}. Để một mảng “tự chia” hoặc sửa số.` }
    if (tu && du / tu < 100) return { loi: `Các mảng đã gõ số chiếm ${co}, không còn chỗ cho mảng tự chia.` }
    return { rong: sp.vung.map((v) => v.rong || r1(du / tu)) }
  }
  function tu(x, w, z, h, sau, canh, dot, chan, ma, ra, so) {   // tủ của lõi; trả hộp ngoài
    const t = JSON.parse(JSON.stringify(NEN)), n = so || Math.max(1, Math.ceil(w / 900))
    Object.assign(t, { rong: w, cao: h, sau_thung: sau, ma, ten: ma })
    t.phao = { ...t.phao, trai: 0, phai: 0, tren: 0 }; t.chan = { ...t.chan, cao: chan }; if (h <= KD - 40) t.than = { ...t.than, cao_duoi: 0 }
    t.khoang = Array.from({ length: n }, () => ({ rong: 'auto', canh: !canh ? 0 : w / n > 600 ? 2 : 1, ban_le: 'trai', dot, o: [] }))
    const M = C.build(C.normalize(t)), cf = C.toChenfeng(M).json.ModelSpace
    M.errors.forEach((e) => ra.loi.push(`${ma}: ${e.msg || e}`)); M.warnings.forEach((e) => ra.luu_y.push(`${ma}: ${e.msg || e}`))
    const y1 = Math.max(...M.parts.map((p) => p.y1))
    M.parts.forEach((p, i) => ra.tam.push({ ten: p.ten, loai: p.loai === 'CANH' || /cánh/i.test(p.ten) ? 'canh' : 'tu', type: p.type, x0: p.x0 + x, x1: p.x1 + x, y0: p.y0 - y1, y1: p.y1 - y1, z0: p.z0 + z, z1: p.z1 + z, mau: 'go', cf: cf[i], ma, lk: p.loai, khoan: p.khoan, phu: p.phu }))
    ;(M.phu_kien || []).forEach((q) => ra.phu_kien.push({ ten: q.ten, sl: q.sl, ghi_chu: `${ma}. ${q.ghi_chu || ''}` }))
    return { y0: Math.min(...M.parts.filter((p) => p.loai !== 'CANH').map((p) => p.y0)) - y1, y1: 0, n }
  }
  function dung(sp) {
    const ra = { tam: [], den: [], kinh: [], phu_kien: [], loi: [], luu_y: [], vung: [], xem: [] }, H = sp.cao
    if (!(sp.rong >= 1200 && sp.rong <= 8000 && H >= 2000 && H <= 3200)) { ra.loi.push('Vách rộng 1200 đến 8000, cao 2000 đến 3200.'); return ra }
    if (!sp.vung.length) { ra.loi.push('Chưa có mảng nào.'); return ra }
    const c = chiaRong(sp); if (c.loi) { ra.loi.push(c.loi); return ra }
    const loiz = sp.loai === 'tho' ? sp.vung.filter((v) => v.kieu === 'loi').map((v) => +v.cao_loi || CUA_CAO) : [], cat = loiz.length && Math.max(...loiz) === Math.min(...loiz) && H - loiz[0] >= 250 && loiz[0] <= KD ? loiz[0] : 0   // cắt tấm ngang đầu lối đi: hoành phi và ô góc thẳng một hàng
    const hang = cat ? [[0, cat - KH], [cat, H]] : H <= KD ? [[0, H]] : (() => { const a = H - KH - H1 < 200 ? H - KH - 200 : H1; return [[0, a], [a + KH, H]] })()
    const op = (ten, p, y1, mau, loai = 'op') => ra.tam.push({ ten, loai, type: 2, p, y0: y1 - T, y1, mau })
    const xuong = (ten, a, b, z0, z1, y1) => op(ten, cn(a, b, z0, z1), y1, 'xuong', 'xuong')
    const chia = (a, b) => { const n = Math.ceil((b - a + KH) / (KR + KH)), w = (b - a - (n - 1) * KH) / n; return Array.from({ length: n }, (_, i) => [a + i * (w + KH), a + i * (w + KH) + w]) }
    function khung(a, b, o) {   // xương mép nằm trọn trong mảng; dưới mỗi khe có xương; cách ≤ XC
      const m = [a + XR / 2, ...o.slice(1).map((q) => q[0] - KH / 2), b - XR / 2], cot = [m[0]]
      for (let i = 1; i < m.length; i++) { const n = Math.ceil((m[i] - m[i - 1]) / XC); for (let k = 1; k <= n; k++) cot.push(m[i - 1] + (k * (m[i] - m[i - 1])) / n) }
      hang.forEach(([z0, z1], h) => {
        const lo = h ? z0 - KH / 2 : z0, hi = hang.length > 1 && !h ? z1 + KH / 2 : z1
        cot.forEach((x) => xuong('Xương dọc', x - XR / 2, x + XR / 2, lo, hi, 0))
        for (let i = 0; i + 1 < cot.length; i++) { const u = cot[i] + XR / 2, v = cot[i + 1] - XR / 2; if (v - u < 40) continue; const n = Math.max(1, Math.ceil((hi - lo - XR) / XC)); for (let k = 0; k <= n; k++) { const z = lo + XR / 2 + (k * (hi - lo - XR)) / n; xuong('Xương ngang', u, v, z - XR / 2, z + XR / 2, 0) } }
      })
    }
    // (1.48.0) tấm cắt CNC: hoa văn cân giữa tấm; toạ độ ô thủng tính từ góc trái dưới của chính tấm đó
    const tamHoa = (v, i, a, b, z0, z1, y1) => { const w = r1(b - a), h = r1(z1 - z0), loi = v.kieu === 'loi', duoi = z0 < 100; if (h < 240) return op('Tấm trơn', cn(a, b, z0, z1), y1, 'go')   // dải thấp quá: để trơn, hoa văn bị bẹp
      const vien = v.vien || (v.diem ? 30 : 80), chung = { nan: v.nan || sp.nan || undefined, khe: sp.khe || undefined, dao: sp.dao || undefined, o: v.o || undefined }, vuong = v.goc && h >= 400 && w >= 400
      const o = loi ? { ...chung, vien, vien_d: Math.min(vien, Math.max(40, h * 0.2)), ht: h - 2 * Math.min(vien, h * 0.2) >= 324 ? v.ht : '', ht_d: v.ht_d }   // hoành phi
        : duoi ? { ...chung, vien, diem: v.diem, diem_r: v.diem_r, ht: v.ht, ht_d: v.ht_d, ht_y: v.ht_y, chan: v.chan, chan_ht: v.chan_ht }
        : vuong ? { dao: sp.dao || undefined, vien: 40, diem: 'chi', ht: v.goc } : { ...chung, vien: vien + (v.diem ? (v.diem_r || Hoa.DIEM[v.diem]?.r || 80) + Hoa.NEP : 0), vien_d: Math.min(vien, Math.max(40, h * 0.2)) }   // ô góc trên; không đặt họa tiết thì nối tiếp hoa văn, thẳng mép với tấm dưới
      const q = Hoa.hoa((loi && v.hoa === 'sen') || (!loi && !duoi && (vuong || ['sen', 'tron'].includes(v.hoa))) ? 'tron' : v.hoa || 'vanx', w, h, o)
      if (q.loi) { ra.loi.push(`Mảng ${i + 1} (tấm ${Math.round(w)} × ${Math.round(h)}): ${q.loi}`); return } op(q.lo.length ? 'Tấm hoa văn' : 'Tấm trơn', cn(a, b, z0, z1), y1, 'go'); if (!q.lo.length) return; const t = ra.tam[ra.tam.length - 1]; t.lo = v.hoa === 'sen' && duoi && (a + b) / 2 > sp.rong / 2 ? q.lo.map((p) => p.map(([x, y]) => [r1(w - x), y, 0]).reverse()) : q.lo; t.w = w; t.h = h }
    // (tranh sen bên phải vách lật gương cho đối xứng với bên trái)
    // hai ke góc hồi văn treo dưới hoành phi
    const keGoc = (a, b, z, y1) => { const S = Math.min(KE_GOC, Math.floor((b - a) / 5)), k = Hoa.keGoc(S, KE_NAN); if (!k || S < 200) return; const r = (v) => Math.round(v * 1000) / 1000
      for (const lat of [0, 1]) { const d = (p) => { const q = p.map(([x, y]) => [lat ? r(S - x) : x, r(S + y), 0]); return lat ? q.reverse() : q }, x = lat ? b - S : a, bao = d(k.bao); op('Ke góc hồi văn', bao.map(([p, q, c]) => [p + x, q + z - S, c]), y1, 'go', 'ke'); Object.assign(ra.tam[ra.tam.length - 1], { lo: k.lo.map(d), bao, w: S, h: S }) }
      ra.phu_kien.push({ ten: 'Bắt ke góc hồi văn', sl: 2, ghi_chu: `Ke ${S} × ${S}, bắt vít hoặc chốt lên hoành phi và cạnh trụ, cách bắt theo xưởng.` }) }
    // khung bao đứng tự do: hai đố ngoài suốt cao, thanh trên + dưới lọt giữa, đố giữa chia tấm; tấm nằm giữa bề sâu đố
    const khungBao = (v, i, a, b, z0, z1, ma) => { const ho = b - a - 2 * T, n = v.kieu === 'loi' && ho <= KD && z1 - z0 - 2 * T <= KR ? 1 : Math.max(1, Math.ceil((ho + T) / (KR + T))), w = (ho - (n - 1) * T) / n, th = (ten, type, x0, x1, u, z) => ra.tam.push({ ten, loai: 'do', type, x0, x1, y0: -DO_SAU, y1: 0, z0: u, z1: z, mau: 'go' })
      th('Đố đứng', 1, a, a + T, z0, z1); th('Đố đứng', 1, b - T, b, z0, z1); th('Thanh dưới', 0, a + T, b - T, z0, z0 + T); th('Thanh trên', 0, a + T, b - T, z1 - T, z1)
      for (let j = 0; j < n; j++) { const q = a + T + j * (w + T); if (j) th('Đố giữa', 1, q - T, q, z0 + T, z1 - T); tamHoa(v, i, q, q + w, z0 + T, z1 - T, -(DO_SAU - T) / 2) }
      ra.phu_kien.push({ ten: 'Khung vách CNC', sl: 1, ghi_chu: `${ma}. ${Math.round(b - a)} × ${Math.round(z1 - z0)}, đố sâu ${DO_SAU}. Bắt vít xuyên đố vào cạnh tấm; ke sàn, trần, tường theo xưởng.` }) }
    // không khung: chỉ tấm hoa văn; tấm trên lối đi nằm ngang, để liền nếu lọt khổ ván
    const tamTran = (v, i, a, b, z0, z1, ma) => { const ds = b - a <= KD && z1 - z0 <= KR ? [[a, b]] : chia(a, b); for (const [p, q] of ds) tamHoa(v, i, p, q, z0, z1, 0)
      ra.phu_kien.push({ ten: 'Ke bắt vách CNC', sl: ds.length, ghi_chu: `${ma}. ${ds.length} tấm cao ${Math.round(z1 - z0)}, không khung. Số ke và cách bắt sàn, trần, tường theo xưởng.` }) }
    if (sp.loai !== 'tho' && sp.vung.some((v) => v.kieu === 'loi')) { ra.loi.push('Lối đi chỉ có ở vách phòng thờ.'); return ra }
    if (sp.loai === 'tho' && sp.vung.some((v) => v.kieu !== 'cnc' && v.kieu !== 'loi')) { ra.loi.push('Vách phòng thờ đứng tự do: chỉ dùng mảng hoa văn CNC và lối đi.'); return ra }
    if (sp.loai === 'tho' && !sp.vung.some((v) => v.kieu === 'cnc')) { ra.loi.push('Vách phòng thờ cần ít nhất một mảng hoa văn.'); return ra }
    let x = 0; const k0 = 1.5
    sp.vung.forEach((v, i) => {
      const w = c.rong[i], K = KIEU[v.kieu], xa = x, a = x + (i ? k0 : 0), b = x + w - (i < sp.vung.length - 1 ? k0 : 0), ma = `M${i + 1}`; x = r1(x + w)
      const g = { kieu: v.kieu, x0: xa, x1: x, truoc: -2 * T }; ra.vung.push(g)
      if (w < K.min - 0.01) return ra.loi.push(`Mảng ${i + 1} (${K.ten}) rộng ${Math.round(w)}, tối thiểu ${K.min}.`)
      if (K.max && w > K.max + 0.01) return ra.loi.push(`Mảng ${i + 1} (${K.ten}) rộng ${Math.round(w)}, tối đa ${K.max}. Chia làm hai mảng.`)
      if (K.tu) {
        const tw = b - a
        if (v.kieu === 'kin') { const h = tu(a, tw, 0, H, SAU_TU - T, true, [700, 1100, 1500, 1900], 80, ma, ra); g.truoc = h.y0 - T; return }
        const d = tu(a, tw, 0, CAO_TU_DUOI, SAU_TU - T, true, [], 80, ma + 'D', ra), cao = H - CAO_TU_DUOI, n = Math.max(2, Math.round(cao / 400)), dot = Array.from({ length: n - 1 }, (_, j) => Math.round(((j + 1) * cao) / n))
        const e = tu(a, tw, CAO_TU_DUOI, cao, SAU_TU - T, false, dot, 0, ma + 'T', ra); g.truoc = Math.min(d.y0, e.y0) - T
        ;[0, ...dot].forEach((z) => ra.den.push({ t: 'ke', x0: a + 40, x1: b - 40, z: CAO_TU_DUOI + z + T + 4, y: -30 }))
        ra.phu_kien.push({ ten: 'Đèn LED thanh', sl: n, ghi_chu: `${ma}. Mỗi ngăn một thanh dài ${Math.round(tw - 80)}, sát hậu. Rãnh đèn chưa phay trên tấm.` })
        if (v.kieu === 'kinh') { const so = Math.max(1, Math.ceil(tw / 600)), kw = (tw - (so + 1) * KHE_KINH) / so, kh = cao - 2 * KHE_KINH
          for (let j = 0; j < so; j++) ra.kinh.push({ x0: a + KHE_KINH + j * (kw + KHE_KINH), x1: a + (j + 1) * (kw + KHE_KINH), z0: CAO_TU_DUOI + KHE_KINH, z1: H - KHE_KINH, y1: e.y0, y0: e.y0 - 20 })
          ra.phu_kien.push({ ten: 'Cánh khung nhôm kính (đặt ngoài)', sl: so, ghi_chu: `${ma}. ${r1(kw)} × ${r1(kh)}. Bản lề và lỗ bản lề theo nhà cung cấp, chưa khoan trên hồi.` }) }
        return
      }
      if (sp.loai === 'tho') {
        const dat = sp.khung ? khungBao : tamTran; g.truoc = sp.khung ? -DO_SAU : -T   // anh Thanh: "bỏ khung đi nhé" → mặc định chỉ có tấm hoa văn
        if (v.kieu === 'loi') { const z = +v.cao_loi || CUA_CAO; if (z < 1900 || z > H) return ra.loi.push(`Mảng ${i + 1}: lối đi cao từ 1900 đến ${H}.`)
          if (H - z >= 250) { dat(v, i, a, b, z, H, ma); if (v.ke) keGoc(a, b, z, sp.khung ? -(DO_SAU - T) / 2 : 0) } else if (H - z > 0.5) ra.luu_y.push(`Mảng ${i + 1}: trên lối đi còn hở ${Math.round(H - z)}, thấp quá nên không làm ô hoa văn.`); return }
        if (!sp.khung) { for (const [z0, z1] of hang) for (const [p, q] of chia(a, b)) dat(v, i, p, q, z0, z1, ma); return }
        const m = Math.ceil((b - a + k0 * 2) / (KR + 2 * T + k0 * 2)), w1 = (b - a - (m - 1) * 2 * k0) / m
        for (const [z0, z1] of hang) for (let j = 0; j < m; j++) khungBao(v, i, a + j * (w1 + 2 * k0), a + j * (w1 + 2 * k0) + w1, z0, z1, ma); return
      }
      const o = chia(a, b); khung(a, b, o)
      if (v.kieu === 'cnc') { for (const [z0, z1] of hang) for (const [p, q] of o) { op('Tấm nền hoa văn', cn(p, q, z0, z1), -T, 'nen'); tamHoa(v, i, p, q, z0, z1, -2 * T) } g.truoc = -3 * T }
      if (v.kieu === 'go' || v.kieu === 'nen') for (const [z0, z1] of hang) for (const [p, q] of o) op('Tấm ốp', cn(p, q, z0, z1), -T, v.kieu)
      if (v.kieu === 'lam') {
        for (const [z0, z1] of hang) for (const [p, q] of o) op('Tấm nền lam', cn(p, q, z0, z1), -T, 'toi')
        const n = Math.floor((b - a + LAM_HO) / (T + LAM_HO)), bu = (b - a - T) / (n - 1)
        for (const [z0, z1] of hang) for (let j = 0; j < n; j++) ra.tam.push({ ten: 'Lam đứng', loai: 'lam', type: 1, x0: a + j * bu, x1: a + j * bu + T, y0: -2 * T - LAM_SAU, y1: -2 * T, z0, z1, mau: 'go' })
        g.truoc -= LAM_SAU
      }
      if (v.kieu === 'da') {   // mặt đá nổi thêm một lớp đệm lùi vào giấu đèn
        const A = a + HO_DEN, B = b - HO_DEN, oo = chia(A, B), m = [A + DEM_LUI + XR / 2, ...oo.slice(1).map((q) => q[0] - KH / 2), B - DEM_LUI - XR / 2]
        for (const [z0, z1] of hang) { m.forEach((q) => xuong('Đệm', q - XR / 2, q + XR / 2, z0, z1, -T)); for (const [p, q] of oo) op('Tấm vân đá', cn(p, q, z0, z1), -2 * T, 'da') }
        g.truoc = -3 * T; ra.den.push({ t: 'doc', x: A - 4, z0: 0, z1: H, y: -T - 6 }, { t: 'doc', x: B + 4, z0: 0, z1: H, y: -T - 6 }); ra.phu_kien.push({ ten: 'Đèn LED dây', sl: 2, ghi_chu: `${ma}. Hai mép mảng đá, mỗi dây ${H}.` })
      }
      if (v.kieu === 'ni') {
        const n = Math.max(2, Math.round((b - a) / MUI)), wm = (b - a - (n - 1) * 3) / n, z = NI_CAO + 30
        for (let j = 0; j < n; j++) op('Tấm bọc nỉ', cn(a + j * (wm + 3), a + j * (wm + 3) + wm, 0, NI_CAO), -T, 'ni', 'ni')
        const tr = H - z > KD ? [[z, H1], [H1 + KH, H]] : [[z, H]]; for (const [z0, z1] of tr) for (const [p, q] of o) op('Tấm ốp trên', cn(p, q, z0, z1), -T, 'nen')
        g.truoc -= 40; ra.den.push({ t: 'ngang', x0: a + 10, x1: b - 10, z: NI_CAO + 15, y: -T - 4 }); ra.phu_kien.push({ ten: 'Đèn LED dây', sl: 1, ghi_chu: `${ma}. Khe trên mảng nỉ, dài ${Math.round(b - a)}.` }, { ten: 'Bọc mút nỉ', sl: n, ghi_chu: `${ma}. Mỗi múi ${r1(wm)} × ${NI_CAO}, đặt ngoài.` })
      }
      if (v.kieu === 'vom') {
        for (const [z0, z1] of hang) for (const [p, q] of o) op('Tấm nền', cn(p, q, z0, z1), -T, 'nen')
        const A = a + 60, B = b - 60, m = (A + B) / 2, R = (B - A) / 2, z = Math.min(H - 250, 2300) - R, y = -3 * T
        if (z < 300) return ra.loi.push(`Mảng ${i + 1}: vòm rộng quá so với chiều cao.`)
        if (B - A <= KR) op('Tấm vòm', [[A, 0, 0], [B, 0, 0], [B, z, 1], [A, z, 0]], y, 'go')
        else { const h = KH / 2, cz = Math.sqrt(R * R - h * h), bu = Math.tan((Math.PI / 2 - Math.asin(h / R)) / 4); op('Nửa vòm trái', [[A, 0, 0], [m - h, 0, 0], [m - h, z + cz, bu], [A, z, 0]], y, 'go'); op('Nửa vòm phải', [[m + h, 0, 0], [B, 0, 0], [B, z, bu], [m + h, z + cz, 0]], y, 'go') }
        const so = Math.max(2, Math.ceil((B - A - 2 * DEM_LUI - XR) / XC)); let cot = Array.from({ length: so + 1 }, (_, j) => A + DEM_LUI + XR / 2 + (j * (B - A - 2 * DEM_LUI - XR)) / so); if (B - A > KR && !cot.some((q) => Math.abs(q - m) < 1)) cot = cot.concat(m).sort((p, q) => p - q)
        cot.forEach((q) => { const e = Math.max(Math.abs(q - XR / 2 - m), Math.abs(q + XR / 2 - m)), t = Math.min(z + Math.sqrt(Math.max(0, (R - DEM_LUI) ** 2 - e * e)), DEM_LUI + KD); xuong('Đệm vòm', q - XR / 2, q + XR / 2, DEM_LUI, t, -2 * T) })
        g.truoc = -4 * T; ra.den.push({ t: 'vom', m, r: R + 3, z, y: -2 * T - 5 }); ra.phu_kien.push({ ten: 'Đèn LED dây', sl: 1, ghi_chu: `${ma}. Chạy quanh vòm, dài ${Math.round(Math.PI * R + 2 * z)}.` })
      }
    })
    // đồ đứng trước vách: tivi + kệ treo, hoặc giường (giường và tivi chỉ để xem)
    const ph = ra.vung.filter((v) => !KIEU[v.kieu].tu)
    if (ph.length && !ra.loi.length) {
      const m = ph.reduce((p, q) => (q.x1 - q.x0 > p.x1 - p.x0 ? q : p)), tam = (m.x0 + m.x1) / 2, w = m.x1 - m.x0
      if (sp.loai === 'tivi') { const tw = Math.min(1660, w - 200)
        if (tw >= 900) ra.xem.push({ t: 'tivi', x: tam, z: 1320, w: tw, y: m.truoc })
        if (sp.ke !== false && w >= 900) { const n0 = ra.tam.length, so = Math.max(2, Math.round((w - 40) / 600)); tu(m.x0 + 20, w - 40, KE_Z, KE_CAO, KE_SAU, true, [], 0, 'KE', ra, so); for (const t of ra.tam.slice(n0)) { t.y0 += m.truoc; t.y1 += m.truoc }
          ra.xem.push({ t: 'ke', x0: m.x0 + 20, x1: m.x1 - 20, y: m.truoc - KE_SAU, z: KE_Z + KE_CAO }); ra.phu_kien.push({ ten: 'Ke sắt treo kệ', sl: so + 1, ghi_chu: 'KE. Bắt xuyên vách vào tường, vị trí theo xưởng.' }) }
      } else if (sp.loai === 'giuong') ra.xem.push({ t: 'giuong', x: tam, y: m.truoc, rong: Math.min(1800, w - 100) })
    }
    kiem(sp, ra); return ra
  }
  const trong = (d, x, z) => { let k = false; for (let i = 0, j = d.length - 1; i < d.length; j = i++) if ((d[i][1] > z) !== (d[j][1] > z) && x < ((d[j][0] - d[i][0]) * (z - d[i][1])) / (d[j][1] - d[i][1]) + d[i][0]) k = !k; return k }
  function kiem(sp, ra) {
    const L = new Set()
    for (const t of ra.tam) {
      if (t.p) { const d = duong(t.p), X = d.map((q) => q[0]), Z = d.map((q) => q[1]); t.d = d; t.x0 = Math.min(...X); t.x1 = Math.max(...X); t.z0 = Math.min(...Z); t.z1 = Math.max(...Z) }
      const k = [t.x1 - t.x0, t.y1 - t.y0, t.z1 - t.z0], q = k.filter((_, i) => i !== [2, 0, 1][t.type]); 
      if (Math.min(...q) > KR + 0.01 || Math.max(...q) > KD + 0.01) L.add(`${t.ten} ${Math.round(q[0])} × ${Math.round(q[1])} quá khổ ván.`)
      if (Math.min(...q) < 15) L.add(`${t.ten} ${r1(q[0])} × ${r1(q[1])} nhỏ quá.`)
      if (t.x0 < -0.1 || t.x1 > sp.rong + 0.1 || t.z0 < -0.1 || t.z1 > sp.cao + 0.1 || t.y1 > 0.1) L.add(`${t.ten} ra ngoài vách.`)
    }
    const ts = ra.tam.slice().sort((a, b) => a.x0 - b.x0)
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length && ts[j].x0 < ts[i].x1 - 0.1; j++) { const a = ts[i], b = ts[j]
      if (a.ma && a.ma === b.ma) continue   // trong một tủ: lõi đã tự kiểm
      const g = [Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0), Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0)]
      if (g.some((v) => v < 0.1)) continue
      if (a.d || b.d) { let c = 0; for (let u = 0.5; u < 16; u++) for (let v = 0.5; v < 16; v++) { const x = Math.max(a.x0, b.x0) + (g[0] * u) / 16, z = Math.max(a.z0, b.z0) + (g[2] * v) / 16; if ((!a.d || trong(a.d, x, z)) && (!b.d || trong(b.d, x, z))) c++ } if (!c) continue }
      L.add(`${a.ten} chồng ${b.ten} ở x ${Math.round(Math.max(a.x0, b.x0))}.`) }
    ra.loi.push(...L)
  }
  const goc = C.toChenfeng(C.build(S)).json.ModelSpace[0], TENMAU = { go: 'GO', nen: 'NEN SANG', da: 'VAN DA', ni: 'BOC NI', toi: 'NEN TOI', xuong: 'LOT' }
  function chenfeng(sp, ra) {
    if (ra.loi.length) throw new Error('Còn lỗi, chưa xuất được.')
    const y = Math.min(...ra.tam.map((t) => t.y0))
    return { ModelSpace: ra.tam.map((t) => {
      const Pos = [r1(t.x0), r1(t.y0 - y), r1(t.z0)], CabinetName = `${sp.ma}-${t.ma || 'V'}`
      if (t.cf) return { ...t.cf, Pos, CabinetName, Color: t.cf.Color || TENMAU.go }
      const s = t.loai === 'xuong' ? '0' : '1', d = t.p ? t.p.map(([a, b, c]) => [a - t.x0, b - t.z0, c]) : cn(0, t.y1 - t.y0, 0, t.z1 - t.z0)
      return { ...goc, Name: t.ten, BrType: t.type, ContourCurve: d.map(([a, b, c]) => ({ pt: [r1(a), r1(b)], bul: Math.round(c * 1e6) / 1e6 })), Thickness: T, Pos, CabinetName, Color: TENMAU[t.mau], UpSealed: s, DownSealed: s, LeftSealed: s, RightSealed: s,
        // ô thủng: rãnh sâu hết ván (cùng khuôn Holes với rãnh hậu, chén bản lề của lõi). CHƯA ĐO trên Chenfeng thật
        ...(t.lo ? { Holes: t.lo.map((q) => ({ ContourCurve: q.map(([a, b, c]) => ({ pt: [a, b], bul: c })), Thickness: T, Pos: [0, 0, 0] })) } : {}) }
    }) }
  }
  /** Cho bộ điều khiển: dữ liệu nhập + tấm thiết kế (gốc = góc nhỏ nhất: trái – trước – dưới). sau = từ tường tới mặt nhô nhất. */
  function banVe(sp, ra) {
    const json = chenfeng(sp, ra), y = Math.min(...ra.tam.map((t) => t.y0))
    return { json, sau: r1(-y), rong: sp.rong, base: ['x0', 'y0', 'z0'].map((k) => r1(Math.min(...ra.tam.map((t) => t[k])) - (k === 'y0' ? y : 0))),
      parts: ra.tam.map((t, i) => ({ ten: json.ModelSpace[i].Name, tu: json.ModelSpace[i].CabinetName, loai: t.lk || 'XUONG', phu: t.phu, khoan: t.khoan || C.KHONG_KHOAN, type: t.type, x0: t.x0, x1: t.x1, y0: t.y0 - y, y1: t.y1 - y, z0: t.z0, z1: t.z1 })) }
  }
  function bangCat(ra) { const m = new Map(); for (const t of ra.tam) { const k = [t.x1 - t.x0, t.y1 - t.y0, t.z1 - t.z0], i = [2, 0, 1][t.type], q = k.filter((_, j) => j !== i).sort((a, b) => b - a).map(r1), key = [t.ten, ...q, r1(k[i]), TENMAU[t.mau], t.p && t.p.some((e) => e[2]) ? 'cắt cong' : t.bao ? 'cắt CNC theo đường bao' : t.lo ? `cắt CNC ${t.lo.length} ô thủng` : ''].join('|'); m.set(key, (m.get(key) || 0) + 1) } return [...m].map(([k, sl]) => [...k.split('|'), sl]) }
  const m2 = (ra) => ra.tam.reduce((s, t) => { const k = [t.x1 - t.x0, t.y1 - t.y0, t.z1 - t.z0], i = [2, 0, 1][t.type]; return s + k.filter((_, j) => j !== i).reduce((a, b) => a * b) }, 0) / 1e6
  const tuMau = (ma, W = 4000) => { const m = MAU.find((q) => q.ma === ma); return { ma: m.ma, loai: m.loai, rong: W, cao: 2700, vung: m.vung.map(([kieu, r, hoa, them]) => [kieu, kieu === 'loi' ? Math.min(r, Math.round(W * 0.0055) * 100) : r, hoa, them]).map(([kieu, rong, hoa, them]) => (hoa ? { kieu, rong, hoa, ...them } : { kieu, rong })) } }
  const hinhHoa = (ma) => ma === 'tron' ? [] : Hoa.hoa(ma, 300, 300, { vien: 24, nan: 12, o: ma === 'vanx' ? 25 : ma === 'hoi' ? 21 : Hoa.HOA[ma].vuong || ma === 'cheo' ? 120 : 40 }).lo.map((q) => duong(q, 6))   // hình nhỏ trên nút chọn
  /** Hình mặt đứng của một kiểu mẫu vách thờ, để làm hình nhỏ chọn kiểu: { rong, cao, d: đường SVG phần gỗ }. */
  const nhoHinh = {}, hinhMau = (ma, rong = 4000, cao = 2700) => { const key = ma + rong + 'x' + cao; if (nhoHinh[key]) return nhoHinh[key]; const ra = dung({ ...tuMau(ma, rong), cao }), n = Math.round, D = (q, x, z) => 'M' + q.map((p) => `${n(p[0] + x)} ${n(cao - p[1] - z)}`).join('L') + 'Z'
    return (nhoHinh[key] = { rong, cao, d: ra.tam.map((t) => D(t.bao || [[0, 0], [t.x1 - t.x0, 0], [t.x1 - t.x0, t.z1 - t.z0], [0, t.z1 - t.z0]], t.x0, t.z0) + (t.lo || []).map((q) => D(duong(q, 6), t.x0, t.z0)).join('')).join('') }) }
  const dxfHoa = (sp, ra) => Hoa.dxf(ra.tam.filter((t) => t.lo).map((t, i) => ({ ten: `${sp.ma}-${i + 1} ${t.w}x${t.h}`, w: t.w, h: t.h, lo: t.lo, bao: t.bao })))
  return { KIEU, MAU, S, dung, chenfeng, banVe, bangCat, m2, tuMau, chiaRong, duong, T, HOA: Hoa.HOA, DIEM: Hoa.DIEM, DAOS: Hoa.DAOS, HT: Hoa.HT, dxfHoa, hinhHoa, hinhMau, CUA_CAO }
}
  return { tao }
});
