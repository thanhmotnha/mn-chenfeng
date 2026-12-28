'use strict';
// Bản 1.47.0 — LÕI CHENFENG QUA MÔ-ĐUN CỦA TRANG: dò bộ máy lệnh / lớp tấm trong các mô-đun ES trang đã nạp (Chenfeng đóng gói kiểu Vite từ bản 20261222),
// TẠO TẤM TRỰC TIẾP (cả lô trong một lệnh, một bước hoàn tác, Chenfeng tự khoan), và Thăm dò lõi thấy lại sổ lệnh.
//   NODE_PATH=<node_modules có playwright> PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node test/loi.test.js
// Chạy tiện ích thật (dist/extension) trên trang giả lập Chenfeng; các mô-đun của "trang" do bài thử phục vụ ở /js/assets/*.js (tên xuất rút gọn như bản thật).
const path = require('path'), fs = require('fs'), os = require('os');
const { chromium } = require('playwright');
const EXT = path.join(__dirname, '..', 'dist', 'extension');
const MOCK = fs.readFileSync(path.join(__dirname, 'mock-chenfeng.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) pass++; else { fail++; console.log('  ✗', name, extra === undefined ? '' : JSON.stringify(extra)); } };
const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { co: a, can: b });
const TU = { ma: 'LOI', rong: 1000, cao: 1200, than: { cao_duoi: 0 }, ve_goc: false, module_cf: false, khoang: [{ rong: 'auto', canh: 0, dot: [] }, { rong: 'auto', canh: 0, dot: [] }] };
const DEM = 'window.__DEM_NAP__ = (window.__DEM_NAP__ || 0) + 1;';
const MO_DUN = {
  'main-a1B2c3.js': `${DEM} export {};`,
  'Board-C8IEN.js': `${DEM} const L = window.__MOCK__.loi; export const Jo = L.LoaiTam, t = L.Board, n = null, so = 5; export class La extends L.Board {}`,      // La: lớp con thừa hưởng CreateBoard — không được nhận nhầm là lớp tấm
  'switchTheme-DA7x.js': `${DEM} const L = window.__MOCK__.loi; export const jt = L.may, nua = { ExecCommand() {} };`,                                              // nua: có ExecCommand mà thiếu CommandStart / CommandEnd — không phải bộ máy lệnh
  'worker-Zz9.js': 'window.__CHAY_NHAM__ = (window.__CHAY_NHAM__ || "") + "worker ";',
};

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mncf-loi-'));
  const ctx = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, viewport: { width: 1500, height: 900 }, args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`] });
  try {
    await ctx.route('https://api.cfcad.cn/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': 'https://cfcad.cn', 'access-control-allow-credentials': 'true' }, body: JSON.stringify({ err_code: 1, err_msg: 'no' }) }));
    await require('./kho-gia.js')(ctx);      // bộ nạp của tiện ích lấy bản gộp vừa dựng trong máy
    await ctx.route('https://cfcad.cn/**', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: MOCK }));
    await ctx.route('https://cfcad.cn/js/assets/*.js', r => { const ten = new URL(r.request().url()).pathname.split('/').pop(); return MO_DUN[ten] ? r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: MO_DUN[ten] }) : r.fulfill({ status: 404, body: '' }); });
    await ctx.route('https://cfcad.cn/khac/*.js', r => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: 'window.__CHAY_NHAM__ = (window.__CHAY_NHAM__ || "") + "khac "; export {};' }));
    await ctx.addInitScript(() => { window.__MOCK_CAM__ = true; });
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(String(e)));
    await page.goto('https://cfcad.cn/');
    await page.waitForFunction(() => window.MNCF && window.MNCF.app && window.MNCFDriver, null, { timeout: 15000 });
    const dem = () => page.evaluate(() => ({ tam: window.__MOCK__.ents.filter(e => !e.IsErase && e instanceof window.__MOCK__.Board).length, lo: window.__MOCK__.ents.filter(e => !e.IsErase && e instanceof window.__MOCK__.CylinderHole).length, buoc: window.__MOCK__.history.length, vt: window.app.Database.hm.curIndex }));
    // khoang trái của tủ vừa vẽ: giữa hồi trái và vách (hai tấm đứng sâu đầu tiên theo x — bỏ nẹp phụ trợ phào)
    const khoang = () => page.evaluate(() => { const D = window.MNCFDriver, v = D.all().filter(e => D.isBoard(e) && e.BoardType === 1).map(e => D.boxOf(e)).filter(b => b[3] - b[2] > 300).sort((a, b) => a[0] - b[0]); return { x0: v[0][1], x1: v[1][0], y0: Math.max(v[0][2], v[1][2]), y1: Math.min(v[0][3], v[1][3]) }; });
    const tao = (ds, opt) => page.evaluate(async ([ds, opt]) => {
      const D = window.MNCFDriver, o = Object.assign({}, opt || {});
      if (o.mau) o.mau = D.all().find(e => D.isBoard(e) && e.Name === 'Hồi trái');
      const r = await D.taoTam(ds, o);
      return { ok: r.ok, ly_do: r.ly_do, loi: r.loi, so_lo: r.so_lo, tu_khoan: r.tu_khoan, ms: r.ms,
        tam: r.tam.map(b => ({ ten: b.Name, kieu: b.BoardType, hop: D.boxOf(b), day: b.Thickness, tu: b.BoardProcessOption.cabinetName, khoan: b.BoardProcessOption.highDrill, kieu_khoan: b.BoardProcessOption.drillType, trong_bv: D.all().includes(b) })) };
    }, [ds, opt || null]);

    console.log('— Trang chưa có mô-đun ES (bản Chenfeng cũ / trang giả lập trần): không thấy lõi, không đụng bản vẽ');
    let r = await page.evaluate(async () => { const D = window.MNCFDriver, L = await D.loiCF(); return { tep: D.tepLoi(), may: !!L.may, Board: !!L.Board }; });
    eq(r, { tep: [], may: false, Board: false }, 'không có script type=module: danh sách tệp rỗng, lõi null');
    const v0 = await page.evaluate(async s => { const k = await window.MNCF.draw(s, { at: [0, 0, 0] }); return { ok: k.ok, gd: k.giai_doan, errors: k.errors }; }, TU);
    ok(v0.ok && v0.gd === 'xong', 'vẽ tủ thử (cách nhập tấm)', v0);
    const K = await khoang(), d0 = await dem();
    const DOT = { ten: 'Đợt cố định', kieu: 0, hop: [K.x0, K.x1, K.y0, K.y1, 300, 317.5], khoan: 'Cam12' };
    r = await tao([DOT]);
    ok(!r.ok && r.ly_do === 'khong_thay_loi' && /vẽ theo cách cũ/.test(r.loi), 'chưa thấy lõi: taoTam từ chối, bảo vẽ theo cách cũ', r);
    eq(await dem(), d0, '… bản vẽ không đổi, không thêm bước hoàn tác');

    console.log('— Trang nạp mô-đun kiểu Vite: tìm lõi theo hình dạng');
    await page.evaluate(async () => {
      const them = (the, o) => new Promise(f => { const e = Object.assign(document.createElement(the), o); if (the === 'script') { e.onload = e.onerror = () => f(); } document.head.appendChild(e); if (the !== 'script') f(); });
      await them('script', { type: 'module', src: '/js/assets/main-a1B2c3.js' });
      await them('link', { rel: 'modulepreload', href: '/js/assets/Board-C8IEN.js' });
      await them('link', { rel: 'modulepreload', href: '/js/assets/switchTheme-DA7x.js' });
      await them('link', { rel: 'modulepreload', href: '/khac/La-e5.js' });              // ngoài thư mục của tệp vào: không lấy
      await them('link', { rel: 'stylesheet', href: '/js/assets/kieu.css' });
      await import('/js/assets/Board-C8IEN.js'); await import('/js/assets/switchTheme-DA7x.js');      // "trang" tự nạp mô-đun của nó
    });
    r = await page.evaluate(async () => {
      const D = window.MNCFDriver, L1 = await D.loiCF(), L2 = await D.loiCF(), L3 = await D.loiCF({ lai: true }), M = window.__MOCK__;
      return { tep: D.tepLoi().map(u => new URL(u).pathname), may: L1.may === M.loi.may, Board: L1.Board === M.Board, loai: L1.LoaiTam === M.loi.LoaiTam, nho: L1 === L2, lai: L3 !== L1 && L3.may === L1.may, so_md: L1.mo_dun.length, loi: L1.loi, dem: window.__DEM_NAP__, nham: window.__CHAY_NHAM__ || '' };
    });
    eq(r.tep, ['/js/assets/main-a1B2c3.js', '/js/assets/Board-C8IEN.js', '/js/assets/switchTheme-DA7x.js'], 'chỉ lấy tệp vào + modulepreload cùng thư mục (không lấy tệp thư mục khác, tệp không phải .js, script của worker)');
    ok(r.may && r.Board && r.loai && r.so_md === 3 && !r.loi.length, 'thấy bộ máy lệnh, lớp tấm (lớp TỰ có CreateBoard, không phải lớp con), bảng loại tấm — dù tên xuất rút gọn', r);
    ok(r.nho && r.lai, 'kết quả được nhớ; { lai: true } thì dò lại');
    ok(r.dem === 3 && r.nham === '', 'import() lại đúng địa chỉ: mỗi mô-đun chỉ chạy MỘT lần; tệp ngoài danh sách không bị chạy', [r.dem, r.nham]);

    console.log('— Tạo tấm trực tiếp: một lệnh, đúng chỗ, Chenfeng tự khoan, hoàn tác một bước');
    r = await tao([DOT], { mau: true });
    ok(r.ok && r.tam.length === 1 && r.tam[0].trong_bv, 'tạo được một đợt', r);
    eq([r.tam[0].ten, r.tam[0].kieu, r.tam[0].hop, r.tam[0].day], ['Đợt cố định', 0, DOT.hop.map(v => Math.round(v * 100) / 100), 17.5], 'đúng tên, loại, hộp bao, bề dày');
    eq([r.tam[0].tu, r.tam[0].khoan, r.tam[0].kieu_khoan], ['LOI', ['Cam12', 'Cam12', 'Cam12', 'Cam12'], 'Cam12'], 'thuộc tính gia công chép từ tấm mẫu của tủ (cùng tên tủ), kiểu khoan theo yêu cầu');
    let d1 = await dem();
    ok(r.so_lo >= 12 && r.tu_khoan && d1.lo - d0.lo === r.so_lo && d1.tam - d0.tam === 1, 'Chenfeng tự khoan khi kết lệnh: đợt tì hai tấm đứng → 2 đầu × 2 cam × 3 lỗ (+ lỗ đếm của trang giả lập)', [r.so_lo, d0, d1]);
    eq(d1.vt - d0.vt, 1, 'cả tấm lẫn lỗ nằm trong MỘT bước lịch sử');
    await page.evaluate(() => window.MNCFDriver.undo(1)); await page.waitForTimeout(300);
    eq(await dem().then(d => [d.tam, d.lo]), [d0.tam, d0.lo], 'UNDO một bước: gỡ cả tấm lẫn lỗ');

    console.log('— Một lô ba loại tấm trong một lệnh');
    const LO = [
      { ten: 'Đợt A', kieu: 0, hop: [K.x0, K.x1, K.y0, K.y1, 500, 517.5], khoan: 'Cam12' },
      { ten: 'Vách phụ', kieu: 1, hop: [K.x0 + 200, K.x0 + 217.5, K.y0, K.y1, 517.5, 900], khoan: ['Cam12', '不排', 'Cam12', '不排'] },
      { ten: 'Tấm bịt', kieu: 2, hop: [K.x0, K.x1, K.y0, K.y0 + 17.5, 900, 1000], khoan: '不排' },
    ];
    const d2 = await dem();
    r = await tao(LO, { mau: true });
    ok(r.ok && r.tam.length === 3, 'tạo cả lô', r);
    eq(r.tam.map(t => [t.ten, t.kieu, t.hop]), LO.map(t => [t.ten, t.kieu, t.hop.map(v => Math.round(v * 100) / 100)]), 'nằm / đứng / hậu: mỗi tấm đúng hộp bao của nó');
    eq(r.tam.map(t => [t.khoan, t.kieu_khoan]), [[['Cam12', 'Cam12', 'Cam12', 'Cam12'], 'Cam12'], [['Cam12', '不排', 'Cam12', '不排'], 'Cam12'], [['不排', '不排', '不排', '不排'], 'Cam12']], 'bốn cạnh khoan theo yêu cầu; tấm không khoan giữ nguyên ô kiểu khoan');
    eq((await dem()).vt - d2.vt, 1, 'ba tấm: vẫn một bước lịch sử');

    console.log('— Số liệu sai: từ chối TRƯỚC khi mở lệnh, bản vẽ không đổi');
    const d3 = await dem();
    r = await tao([DOT, Object.assign({}, DOT, { ten: 'Đợt lạ', khoan: 'Cam3Tp-cũ' })]);
    ok(!r.ok && r.ly_do === 'kieu_khoan' && /Đợt lạ/.test(r.loi) && /Cam3Tp-cũ/.test(r.loi), 'kiểu khoan không có trong cấu hình Chenfeng: nêu tên tấm và tên kiểu', r);
    r = await tao([Object.assign({}, DOT, { hop: [K.x0, K.x0, K.y0, K.y1, 300, 317.5] })]);
    ok(!r.ok && r.ly_do === 'so_lieu', 'tấm có một chiều bằng 0', r);
    r = await tao([Object.assign({}, DOT, { kieu: 3 })]);
    ok(!r.ok && r.ly_do === 'so_lieu', 'loại tấm lạ', r);
    r = await tao([]);
    ok(!r.ok && r.ly_do === 'khong_co_tam', 'lô rỗng', r);
    await page.evaluate(() => { const B = window.__MOCK__.Board; B.__cu = B.CreateBoard; B.CreateBoard = (dai, rong, day, loai) => B.__cu(rong, dai, day, loai); });      // giả định Chenfeng đổi thứ tự dài / rộng
    r = await tao([DOT]);
    ok(!r.ok && r.ly_do === 'lech_hinh' && /vẽ theo cách cũ/.test(r.loi), 'Chenfeng dựng tấm khác quy ước đã đo: nhận ra trước khi đưa vào bản vẽ', r);
    await page.evaluate(() => { const B = window.__MOCK__.Board; B.CreateBoard = B.__cu; delete B.__cu; });
    eq(await dem(), d3, 'các lần từ chối: không thêm tấm, không thêm lỗ, không thêm bước hoàn tác');

    console.log('— Chenfeng đang bận / tắt tự khoan / lỗi lúc kết lệnh');
    await page.evaluate(() => window.MNCFDriver.cmd('DRAWHOLE')); await page.waitForTimeout(250);
    r = await tao([DOT]);
    ok(!r.ok && r.ly_do === 'ban', 'đang có lệnh hỏi dở: từ chối, không tự huỷ lệnh của người dùng', r);
    ok(await page.evaluate(() => window.MNCFDriver.busy()), '… lệnh của người dùng vẫn còn đó');
    await page.evaluate(() => window.MNCFDriver.cancel()); await page.waitForTimeout(350);
    eq(await dem(), d3, '… bản vẽ không đổi');
    await page.evaluate(() => { window.userconfig.openDrillingReactor = false; });
    r = await tao([DOT]);
    ok(r.ok && r.so_lo === 0 && r.tu_khoan === false, 'cài đặt tự khoan của Chenfeng đang tắt: tấm vẫn vào, báo tu_khoan = false để nơi gọi cho khoan sau', r);
    await page.evaluate(() => { delete window.userconfig.openDrillingReactor; window.__MOCK_KET_LOI__ = true; });
    r = await tao([Object.assign({}, DOT, { ten: 'Đợt kẹt', hop: [K.x0, K.x1, K.y0, K.y1, 700, 717.5] })]);
    ok(!r.ok && r.ly_do === 'ket_lenh' && r.tam.length === 1 && /Ctrl\+Alt\+E/.test(r.loi), 'Chenfeng lỗi lúc kết lệnh: nói rõ tấm đã vào bản vẽ và cách gỡ lệnh kẹt', r);
    await page.evaluate(() => { delete window.__MOCK_KET_LOI__; });

    console.log('— Thăm dò lõi: thấy lại sổ lệnh qua mô-đun trang');
    r = await page.evaluate(async () => { const D = window.MNCFDriver, cu = D.thamDoLoi(), moi = await D.thamDoLoiMoi(); return { cu: [cu.so_lenh, cu.nguon.mo_dun], moi: [moi.so_lenh, moi.nguon.mo_dun], dong: /mô-đun trang: 3 tệp/.test(moi.noi_dung), so: /SỔ ĐĂNG KÝ LỆNH \(3\)/.test(moi.noi_dung) && /LEFTRIGHTBOARD → /.test(moi.noi_dung), lop: moi.so_lop >= cu.so_lop, tam: /==== Board ====/.test(moi.noi_dung) }; });
    eq([r.cu, r.moi], [[0, 0], [3, 3]], 'đường cũ: 0 lệnh; có mô-đun trang: thấy sổ lệnh');
    ok(r.dong && r.so && r.lop && r.tam, 'tệp chữ ghi số mô-đun, sổ đăng ký lệnh, mã lớp tấm', r);
    eq(await page.evaluate(() => [window.__DEM_NAP__, window.__CHAY_NHAM__ || '']), [3, ''], 'sau mọi việc: mô-đun của trang vẫn chỉ chạy một lần, không tệp lạ nào bị chạy');
    eq(errs, [], 'không lỗi JS trong trang');

    console.log('— Tủ gầm cầu thang (bản 1.49.0): bấm Vẽ trên trang giả lập — tấm cắt xiên, nóc dốc nằm nghiêng');
    const p2 = await ctx.newPage(), errs2 = []; p2.on('pageerror', e => errs2.push(String(e)));
    await p2.goto('https://cfcad.cn/');
    await p2.waitForFunction(() => window.MNCF && window.MNCF.app && window.MNCFDriver, null, { timeout: 15000 });
    const veGct = (ma, x) => p2.evaluate(async ([ma, x]) => {
      const C = window.MNCFCore, D = window.MNCFDriver, near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 0.25);
      const spec = C.apMau(C.DEFAULT_SPEC, ma), M = C.build(C.normalize(spec)), truoc = new Set(D.all());
      const k = await window.MNCF.draw(spec, { at: [x, 0, 0] });
      const moi = D.all().filter(e => !truoc.has(e)), tam = moi.filter(e => D.isBoard(e)), dung = new Set(), thieu = [];
      const base = [Math.min(...M.parts.map(q => q.x0)), Math.min(...M.parts.map(q => q.y0)), Math.min(...M.parts.map(q => q.z0))];
      const hb = tam.map(b => D.boxOf(b)), doi = [0, 2, 4].map((i, k) => Math.min(...hb.map(h => h[i])) - base[k]);      // tủ đặt ở đâu: lấy theo góc nhỏ nhất của các tấm vừa vẽ
      for (const q of M.parts) { const want = [q.x0 + doi[0], q.x1 + doi[0], q.y0 + doi[1], q.y1 + doi[1], q.z0 + doi[2], q.z1 + doi[2]]; const e = tam.find(b => !dung.has(b) && b.Name === q.ten && near(D.boxOf(b), want)); if (e) dung.add(e); else thieu.push(q.ten); }
      const noc = tam.filter(b => b.Name === 'Nóc dốc'), ng = noc.map(b => { const el = b.OBB.ocs.elements; return Math.round(Math.atan2(-el[6], -el[4]) * 18000 / Math.PI) / 100; });
      const loNoc = moi.filter(e => e instanceof window.__MOCK__.CylinderHole && (noc.includes(e.FId.Object) || noc.includes(e.MId.Object))).length;
      const rep = document.getElementById('mncf-host').shadowRoot.querySelector('.report'), dl = D.doLoi(tam);
      return { ok: k.ok, gd: k.giai_doan, errors: k.errors || [], warnings: (k.warnings || []).map(t => String(t).slice(0, 160)), so: [M.parts.length, tam.length, dung.size], thieu, doi: doi.map(v => Math.round(v * 100) / 100), goc: [M.info.doc.goc, ng], noc: noc.length, loNoc,
        lo: moi.filter(e => e instanceof window.__MOCK__.CylinderHole).length, dl: { ok: dl.ok, loi: dl.dem.loi, ghi: dl.ghi.filter(t => /nằm nghiêng/.test(t)).length, mucLoi: dl.muc.filter(m => m.loi && m.loi.length).map(m => m.ma + ': ' + String(m.loi[0]).slice(0, 120)) }, buoc: D.all().filter(e => D.isBoard(e)).length };
    }, [ma, x]);
    const truocGct = await p2.evaluate(() => window.MNCFDriver.all().length);
    let g = await veGct('GCT-2000-P', 30000);
    ok(g.ok && g.gd === 'xong' && g.errors.length === 0, 'tủ 2000 × 1300: vẽ xong, không lỗi', { gd: g.gd, errors: g.errors, warnings: g.warnings });
    ok(g.so[0] === g.so[1] && g.so[1] === g.so[2] && g.thieu.length === 0 && Math.abs(g.doi[0] - 30000) < 600, 'đủ tấm, mỗi tấm đúng hộp bao của thiết kế (kể cả tấm cắt xiên và nóc dốc), tủ nằm ở chỗ đã chọn', [g.so, g.thieu, g.doi]);
    ok(g.noc === 1 && Math.abs(g.goc[1][0] - Math.round(g.goc[0] * 100) / 100) < 0.02 && g.loNoc === 0, 'nóc dốc nằm nghiêng đúng góc, không lỗ nào', [g.goc, g.loNoc]);
    ok(g.lo > 0 && g.dl.loi === 0 && g.dl.ghi === 1, 'Chenfeng tự khoan phần còn lại; dò lỗi không báo sai, ghi rõ 1 tấm nằm nghiêng không kiểm được', [g.lo, g.dl]);
    let u = await p2.evaluate(async () => { const r = await window.MNCFDriver.undoLast(); return { ok: r && r.ok, con: window.MNCFDriver.all().length }; });
    ok(u.ok && u.con === truocGct, 'hoàn tác: bản vẽ sạch như trước khi vẽ', u);
    g = await veGct('GCT-3000-T', 60000);
    ok(g.ok && g.gd === 'xong' && g.errors.length === 0 && g.thieu.length === 0 && g.so[0] === g.so[2], 'mẫu 3000 × 2400 kín tới sàn, cao bên trái: vẽ xong, đủ tấm đúng chỗ', { gd: g.gd, errors: g.errors, so: g.so, thieu: g.thieu });
    ok(g.noc === 2 && g.goc[1].every(a => Math.abs(a + Math.round(g.goc[0] * 100) / 100) < 0.02) && g.loNoc === 0 && g.dl.loi === 0 && g.dl.ghi === 1, 'hai tấm nóc dốc đổ về bên phải (góc âm), không lỗ; dò lỗi không báo sai', [g.goc, g.loNoc, g.dl]);
    u = await p2.evaluate(async () => { const r = await window.MNCFDriver.undoLast(); return { ok: r && r.ok, con: window.MNCFDriver.all().length }; });
    ok(u.ok && u.con === truocGct, 'hoàn tác lần hai: sạch', u);
    // phép thử ngược: Chenfeng bỏ qua Rot (nóc dốc nằm phẳng, đâm ngang qua tủ) → bảng phải nhận ra, không báo "xong không lỗi"
    await p2.evaluate(() => { window.__MOCK_BO_ROT__ = true; });
    g = await veGct('GCT-2000-P', 90000);
    ok(g.errors.length > 0 && /Nóc dốc/.test(g.errors.join(' ')), 'Chenfeng không quay tấm nóc dốc: bảng báo lỗi, nêu tên tấm', g.errors.map(t => String(t).slice(0, 200)));
    await p2.evaluate(async () => { delete window.__MOCK_BO_ROT__; try { await window.MNCFDriver.undoLast(); } catch (e) { /* lần vẽ lỗi có thể đã tự dọn */ } });
    // vách cao hơn thiết kế 12 mm (đâm vào nóc dốc): soát bằng hình thật phải bắt được
    r = await p2.evaluate(async () => {
      const C = window.MNCFCore, D = window.MNCFDriver, spec = C.apMau(C.DEFAULT_SPEC, 'GCT-2000-P'), truoc = new Set(D.all());
      const k = await window.MNCF.draw(spec, { at: [120000, 0, 0] }), moi = D.all().filter(e => !truoc.has(e)), M = C.build(C.normalize(spec));
      const tam = moi.filter(e => D.isBoard(e)), hb = tam.map(b => D.boxOf(b)), base = [0, 1, 2].map(i => Math.min(...M.parts.map(q => [q.x0, q.y0, q.z0][i]))), doi = [0, 2, 4].map((i, j) => Math.min(...hb.map(h => h[i])) - base[j]);
      const sach = D.verify(M, moi, doi).va_cham.length, vach = tam.find(b => b.Name === 'Vách'); vach.box[5] += 12;
      const v = D.verify(M, moi, doi); await D.undoLast();
      return { ok: k.ok, sach, va: v.va_cham.map(t => String(t).slice(0, 120)) };
    });
    ok(r.ok && r.sach === 0 && r.va.length === 1 && /Vách × Nóc dốc|Nóc dốc × Vách/.test(r.va[0]) && /nằm nghiêng/.test(r.va[0]), 'vách đâm 12 mm vào nóc dốc: soát bằng hình thật bắt được đúng một chỗ', r);
    eq(errs2, [], 'tủ gầm cầu thang: không lỗi JS trong trang');
    console.log('— Tủ giày đợt nghiêng (bản 1.49.1): bấm Vẽ trên trang giả lập — đợt nằm nghiêng quanh trục x, nẹp chặn');
    const veGiay = (ma, x) => p2.evaluate(async ([ma, x]) => {
      const C = window.MNCFCore, D = window.MNCFDriver, near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 0.25);
      const spec = C.apMau(C.DEFAULT_SPEC, ma), M = C.build(C.normalize(spec)), truoc = new Set(D.all());
      const k = await window.MNCF.draw(spec, { at: [x, 0, 0] });
      const moi = D.all().filter(e => !truoc.has(e)), tam = moi.filter(e => D.isBoard(e)), dung = new Set(), thieu = [];
      const base = [Math.min(...M.parts.map(q => q.x0)), Math.min(...M.parts.map(q => q.y0)), Math.min(...M.parts.map(q => q.z0))];
      const hb = tam.map(b => D.boxOf(b)), doi = [0, 2, 4].map((i, k) => Math.min(...hb.map(h => h[i])) - base[k]);
      for (const q of M.parts) { const want = [q.x0 + doi[0], q.x1 + doi[0], q.y0 + doi[1], q.y1 + doi[1], q.z0 + doi[2], q.z1 + doi[2]]; const e = tam.find(b => !dung.has(b) && b.Name === q.ten && near(D.boxOf(b), want)); if (e) dung.add(e); else thieu.push(q.ten); }
      const ng = tam.filter(b => /Đợt nghiêng|Nẹp chặn/.test(b.Name));
      const truc = ten => { const b = tam.find(q => q.Name === ten); if (!b) return null; const el = b.OBB.ocs.elements; return [el[1], el[2], el[9], el[10]].map(v => Math.round(v * 1000) / 1000); };      // trục sâu (y, z) và pháp tuyến (y, z)
      const loNg = moi.filter(e => e instanceof window.__MOCK__.CylinderHole && (ng.includes(e.FId.Object) || ng.includes(e.MId.Object))).length, dl = D.doLoi(tam);
      return { ok: k.ok, gd: k.giai_doan, errors: k.errors || [], warnings: (k.warnings || []).map(t => String(t).slice(0, 160)), so: [M.parts.length, tam.length, dung.size], thieu, doi: doi.map(v => Math.round(v * 100) / 100), ng: ng.length, soNg: M.parts.filter(q => q.nghieng).length,
        truc: [truc('Đợt nghiêng'), truc('Nẹp chặn giày')], loNg, lo: moi.filter(e => e instanceof window.__MOCK__.CylinderHole).length, dl: { ok: dl.ok, loi: dl.dem.loi, ghi: dl.ghi.filter(t => /nằm nghiêng/.test(t)).length } };
    }, [ma, x]);
    const truocGiay = await p2.evaluate(() => window.MNCFDriver.all().length), ganB = (a, b) => !!a && a.every((v, i) => Math.abs(v - b[i]) < 0.002);
    let gy = await veGiay('TG-800', 150000);
    ok(gy.ok && gy.gd === 'xong' && gy.errors.length === 0, 'tủ giày 800 × 1200: vẽ xong, không lỗi', { gd: gy.gd, errors: gy.errors, warnings: gy.warnings });
    ok(gy.so[0] === gy.so[1] && gy.so[1] === gy.so[2] && gy.thieu.length === 0 && Math.abs(gy.doi[0] - 150000) < 600, 'đủ tấm, mỗi tấm đúng hộp bao của thiết kế (kể cả đợt nghiêng và nẹp chặn)', [gy.so, gy.thieu, gy.doi]);
    ok(gy.ng === 18 && gy.soNg === 18 && ganB(gy.truc[0], [0.966, 0.259, -0.259, 0.966]) && ganB(gy.truc[1], [-0.259, 0.966, -0.966, -0.259]) && gy.loNg === 0, '9 đợt nghiêng 15° mép trước thấp, 9 nẹp vuông góc với đợt, không lỗ nào', [gy.ng, gy.truc, gy.loNg]);
    ok(gy.lo > 0 && gy.dl.loi === 0 && gy.dl.ghi === 1, 'Chenfeng tự khoan phần còn lại; dò lỗi không báo sai, ghi rõ tấm nằm nghiêng không kiểm được', [gy.lo, gy.dl]);
    u = await p2.evaluate(async () => { const r = await window.MNCFDriver.undoLast(); return { ok: r && r.ok, con: window.MNCFDriver.all().length }; });
    ok(u.ok && u.con === truocGiay, 'hoàn tác: bản vẽ sạch như trước khi vẽ', u);
    gy = await veGiay('TG-1000-CAO', 180000);
    ok(gy.ok && gy.gd === 'xong' && gy.errors.length === 0 && gy.thieu.length === 0 && gy.so[0] === gy.so[2] && gy.ng === 32 && gy.loNg === 0 && gy.dl.loi === 0, 'mẫu 1000 × 2000: vẽ xong, đủ tấm đúng chỗ, 16 đợt và 16 nẹp', { gd: gy.gd, errors: gy.errors, so: gy.so, thieu: gy.thieu, ng: gy.ng });
    u = await p2.evaluate(async () => { const r = await window.MNCFDriver.undoLast(); return { ok: r && r.ok, con: window.MNCFDriver.all().length }; });
    ok(u.ok && u.con === truocGiay, 'hoàn tác lần hai: sạch', u);
    // phép thử ngược: Chenfeng bỏ qua Rot (đợt nằm phẳng) → bảng phải nhận ra
    await p2.evaluate(() => { window.__MOCK_BO_ROT__ = true; });
    gy = await veGiay('TG-800', 210000);
    ok(gy.errors.length > 0 && /Đợt nghiêng|Nẹp chặn/.test(gy.errors.join(' ')), 'Chenfeng không quay đợt: bảng báo lỗi, nêu tên tấm', gy.errors.map(t => String(t).slice(0, 200)));
    await p2.evaluate(async () => { delete window.__MOCK_BO_ROT__; try { await window.MNCFDriver.undoLast(); } catch (e) { /* lần vẽ lỗi có thể đã tự dọn */ } });
    // một đợt nằm cao hơn thiết kế 195 mm (đè lên đợt trên): soát bằng hình thật phải bắt được; bản vẽ đúng thì không báo gì
    r = await p2.evaluate(async () => {
      const C = window.MNCFCore, D = window.MNCFDriver, spec = C.apMau(C.DEFAULT_SPEC, 'TG-800'), truoc = new Set(D.all());
      const k = await window.MNCF.draw(spec, { at: [240000, 0, 0] }), moi = D.all().filter(e => !truoc.has(e)), M = C.build(C.normalize(spec));
      const tam = moi.filter(e => D.isBoard(e)), hb = tam.map(b => D.boxOf(b)), base = [0, 1, 2].map(i => Math.min(...M.parts.map(q => [q.x0, q.y0, q.z0][i]))), doi = [0, 2, 4].map((i, j) => Math.min(...hb.map(h => h[i])) - base[j]);
      const sach = D.verify(M, moi, doi).va_cham.length, dot = tam.filter(b => b.Name === 'Đợt nghiêng').sort((a, b) => a.box[0] - b.box[0] || a.box[4] - b.box[4])[0]; dot.box[4] += 195; dot.box[5] += 195;
      const v = D.verify(M, moi, doi); await D.undoLast();
      return { ok: k.ok, sach, va: v.va_cham.map(t => String(t).slice(0, 120)) };
    });
    ok(r.ok && r.sach === 0 && r.va.length >= 1 && r.va.every(t => /Đợt nghiêng/.test(t) && /nằm nghiêng/.test(t)), 'bản vẽ đúng: không báo đè; một đợt lệch lên 195 mm: soát bằng hình thật bắt được', r);
    eq(errs2, [], 'tủ giày: không lỗi JS trong trang');
    console.log('— Kệ bo cong đầu tủ (bản 1.49.2): bấm Vẽ trên trang giả lập — tấm bo góc, chân cong, kích thước tách đơn');
    const veBC = (ma, x, hongPhoi) => p2.evaluate(async ([ma, x, hongPhoi]) => {
      const C = window.MNCFCore, D = window.MNCFDriver, near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 0.25);
      const spec = C.apMau(C.DEFAULT_SPEC, ma);
      spec.khoang = spec.khoang.map(k2 => ({ rong: 'auto', canh: k2.canh, dot: [700, 1300] }));      // ruột chỉ có đợt: bài này soát phần kệ, không soát hộc ngăn kéo của mẫu
      const M = C.build(C.normalize(spec)), truoc = new Set(D.all());
      if (hongPhoi) window.__MOCK_KHOA_PHOI__ = true;
      const k = await window.MNCF.draw(spec, { at: [x, 0, 0] });
      delete window.__MOCK_KHOA_PHOI__;
      const moi = D.all().filter(e => !truoc.has(e)), tam = moi.filter(e => D.isBoard(e)), dung = new Set(), thieu = [];
      const base = [Math.min(...M.parts.map(q => q.x0)), Math.min(...M.parts.map(q => q.y0)), Math.min(...M.parts.map(q => q.z0))];
      const hb = tam.map(b => D.boxOf(b)), doi = [0, 2, 4].map((i, k2) => Math.min(...hb.map(h => h[i])) - base[k2]);
      for (const q of M.parts) { const want = [q.x0 + doi[0], q.x1 + doi[0], q.y0 + doi[1], q.y1 + doi[1], q.z0 + doi[2], q.z1 + doi[2]]; const e = tam.find(b => !dung.has(b) && b.Name === q.ten && near(D.boxOf(b), want)); if (e) dung.add(e); else thieu.push(q.ten); }
      const ke = tam.filter(b => /kệ bo cong/.test(b.Name)), chan = tam.find(b => b.Name === 'Chân cong'), o = chan ? chan.BoardProcessOption : {}, pc = M.parts.find(q => q.phoi);
      const loKe = moi.filter(e => e instanceof window.__MOCK__.CylinderHole && (ke.includes(e.FId.Object) || ke.includes(e.MId.Object))).length, loChan = chan ? moi.filter(e => e instanceof window.__MOCK__.CylinderHole && (e.FId.Object === chan || e.MId.Object === chan)).length : -1, dl = D.doLoi(tam);
      return { ok: k.ok, gd: k.giai_doan, errors: k.errors || [], warnings: (k.warnings || []).map(t => String(t).slice(0, 220)), so: [M.parts.length, tam.length, dung.size], thieu, ke: ke.length, loKe, loChan, phoi: k.phoi || null,
        o: [o.spliteHeight, o.spliteWidth, o.spliteThickness], muon: pc ? [String(pc.phoi.rong), String(pc.phoi.dai), String(pc.phoi.day)] : null, day: chan ? chan.Thickness : null, dl: { ok: dl.ok, loi: dl.dem.loi, dong: dl.loi ? dl.loi.slice(0, 3).map(t => String(t.loi || t).slice(0, 160)) : [] }, buoc: k.so_buoc_hoan_tac };
    }, [ma, x, !!hongPhoi]);
    const truocBC = await p2.evaluate(() => window.MNCFDriver.all().length);
    let bc = await veBC('TBC-1450-T', 300000);
    ok(bc.ok && bc.gd === 'xong' && bc.errors.length === 0, 'tủ áo 1100 + kệ bo cong trái: vẽ xong, không lỗi', { gd: bc.gd, errors: bc.errors, warnings: bc.warnings });
    ok(bc.so[0] === bc.so[1] && bc.so[1] === bc.so[2] && bc.thieu.length === 0 && bc.so[0] > 20, 'đủ tấm, mỗi tấm đúng hộp bao của thiết kế (kể cả tấm bo góc và chân cong)', [bc.so, bc.thieu]);
    ok(bc.ke >= 5 && bc.loKe > 0 && bc.loChan === 0 && bc.day === 100, 'hậu kệ và các tấm nằm bo cong được khoan cam; chân cong (dải dày 100) không lỗ nào', [bc.ke, bc.loKe, bc.loChan, bc.day]);
    ok(bc.phoi && bc.phoi.dem === 1 && bc.phoi.hong === 0 && JSON.stringify(bc.o) === JSON.stringify(bc.muon) && bc.muon[0] === '100' && bc.muon[2] === '17.5', 'bảng tự ghi kích thước tách đơn của chân cong: cao 100, rộng = dài phôi, dày 17,5', [bc.phoi, bc.o, bc.muon]);
    ok(!bc.warnings.some(t => /tách đơn/.test(t)), 'ghi được thì không nhắc điền tay', bc.warnings);
    ok(bc.dl.loi === 0, 'dò lỗi sau khi vẽ: không báo lỗi', bc.dl);
    u = await p2.evaluate(async () => { const r = await window.MNCFDriver.undoLast(); return { ok: r && r.ok, con: window.MNCFDriver.all().length }; });
    ok(u.ok && u.con === truocBC, 'hoàn tác: bản vẽ sạch như trước khi vẽ (kể cả bước ghi kích thước tách đơn)', u);
    bc = await veBC('TBC-2350-P', 330000);
    ok(bc.ok && bc.gd === 'xong' && bc.errors.length === 0 && bc.thieu.length === 0 && bc.so[0] === bc.so[2] && bc.phoi.dem === 1 && bc.dl.loi === 0, 'mẫu hai thân, kệ bên phải: vẽ xong, đủ tấm đúng chỗ, chân cong có kích thước tách đơn', { gd: bc.gd, errors: bc.errors, so: bc.so, thieu: bc.thieu, phoi: bc.phoi, dl: bc.dl });
    u = await p2.evaluate(async () => { const r = await window.MNCFDriver.undoLast(); return { ok: r && r.ok, con: window.MNCFDriver.all().length }; });
    ok(u.ok && u.con === truocBC, 'hoàn tác lần hai: sạch', u);
    // phép thử ngược: Chenfeng không nhận ba ô kích thước tách đơn → bảng phải nhắc điền tay, nêu đủ ba số
    bc = await veBC('TBC-1450-T', 360000, true);
    ok(bc.gd === 'xong' && bc.phoi.dem === 0 && bc.phoi.hong === 1 && bc.warnings.some(t => /tách đơn/.test(t) && /Chân cong/.test(t) && t.includes('cao 100') && t.includes('rộng ' + bc.muon[1]) && t.includes('dày 17,5')), 'Chenfeng không giữ ba ô: bảng nhắc điền tay, nêu đủ cao / rộng / dày', [bc.phoi, bc.warnings]);
    await p2.evaluate(async () => { try { await window.MNCFDriver.undoLast(); } catch (e) { /* bỏ qua */ } });
    eq(errs2, [], 'kệ bo cong: không lỗi JS trong trang');
    console.log('— Rãnh đèn dưới nóc và đợt (bản 1.49.3): bấm Vẽ trên trang giả lập — rãnh lên tấm, cam còn đủ');
    const veRD = (den, x, co) => p2.evaluate(async ([den, x, co]) => {
      const C = window.MNCFCore, D = window.MNCFDriver, near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 0.25);
      const spec = C.merge(C.DEFAULT_SPEC, { rong: 800, cao: 1500, phao: { trai: 0, phai: 0, tren: 0 }, khoang: [{ rong: 'auto', canh: 0, dot: [400, 750, 1100] }], den });
      const M = C.build(C.normalize(spec)), truoc = new Set(D.all());
      window.__MOCK_CAM__ = true; window.__MOCK_CAM_MEP__ = 10;      // Cam12 của xưởng, đo thật 27/12/2026: tâm chén cách đầu tấm 10
      if (co.boRanh) window.__MOCK_BO_RANH__ = true;
      if (co.sua) for (const k of Object.keys(co.sua)) spec.den[k] = co.sua[k];
      let k; try { k = await window.MNCF.draw(co.thang ? Object.assign({}, spec, { den: Object.assign({}, spec.den) }) : spec, { at: [x, 0, 0] }); } finally { delete window.__MOCK_CAM__; delete window.__MOCK_CAM_MEP__; delete window.__MOCK_BO_RANH__; }
      const moi = D.all().filter(e => !truoc.has(e)), tam = moi.filter(e => D.isBoard(e)), lo = moi.filter(e => e instanceof window.__MOCK__.CylinderHole && e._Matrix);
      const hb = tam.map(b => D.boxOf(b)), doi = [0, 2, 4].map((i, j) => Math.min(...hb.map(h => h[i])) - Math.min(...M.parts.map(q => [q.x0, q.y0, q.z0][j])));
      const ra = M.parts.filter(q => q.den).map(q => { const want = [q.x0 + doi[0], q.x1 + doi[0], q.y0 + doi[1], q.y1 + doi[1], q.z0 + doi[2], q.z1 + doi[2]], e = tam.find(b => near(D.boxOf(b), want));
        const g = e && e.grooves[0] ? e.grooves[0].box.map((v, i) => Math.round((v - doi[i >> 1]) * 100) / 100) : null, h = q.holes.find(z => z.den);
        return { ten: q.ten, z: q.z0, g, muon: [q.x1 - h.v - h.h, q.x1 - h.v, q.y0 + h.u, q.y0 + h.u + h.w, q.z0, q.z0 + h.sau], sau: e && e.grooves[0] ? e.grooves[0].Thickness : null, chen: e ? lo.filter(c => c.MId.Object === e && c.Radius === 6).length : -1, cam: q.den.cam }; });
      const dl = D.doLoi(tam);
      return { ok: k.ok, gd: k.giai_doan, errors: k.errors || [], warnings: (k.warnings || []).map(t => String(t).slice(0, 260)), ra, rd: k.ranh_den || null, den: M.info.den, dl: { loi: dl.dem.loi, dong: dl.loi ? dl.loi.slice(0, 3).map(t => String(t.loi || t).slice(0, 160)) : [] } };
    }, [den, x, co || {}]);
    const truocRD = await p2.evaluate(() => window.MNCFDriver.all().length), hoanTacRD = async (ten) => { const r = await p2.evaluate(async () => { const z = await window.MNCFDriver.undoLast(); return { ok: z && z.ok, con: window.MNCFDriver.all().length }; }); ok(r.ok && r.con === truocRD, ten, r); };
    let rd = await veRD({ bat: 1 }, 400000);
    ok(rd.ok && rd.gd === 'xong' && rd.errors.length === 0, 'tủ 800 × 1500 ba đợt, rãnh đèn mặc định: vẽ xong, không lỗi', { gd: rd.gd, errors: rd.errors, warnings: rd.warnings });
    ok(rd.ra.length === 4 && rd.ra.every(q => q.g && q.g.every((v, i) => Math.abs(v - q.muon[i]) < 0.02) && q.sau === 8), 'nóc và ba đợt đều có rãnh trên bản vẽ, đúng chỗ thiết kế (mặt dưới, cách mép trước 25, rộng 12, sâu 8, chạy suốt)', rd.ra);
    ok(rd.ra.every(q => q.cam === 4 && q.chen === 4), 'rãnh chạy suốt phía trước cam: mỗi tấm vẫn đủ 4 chén cam', rd.ra.map(q => [q.ten, q.chen, q.cam]));
    ok(rd.rd && rd.rd.tam === 4 && rd.rd.thieu_ranh === 0 && rd.rd.thieu_cam === 0 && !rd.warnings.some(t => /rãnh đèn/i.test(t)), 'bảng soát sau khi vẽ: đủ rãnh, đủ cam, không nhắc gì', [rd.rd, rd.warnings]);
    ok(rd.dl.loi === 0, 'dò lỗi sau khi vẽ: không báo lỗi', rd.dl);
    await hoanTacRD('hoàn tác: bản vẽ sạch như trước khi vẽ');
    // rãnh cách mép trước 40 trùng chỗ cam: lõi cho rãnh dừng trước đầu tấm 30 → cam vẫn đủ
    rd = await veRD({ bat: 1, cach: 40 }, 430000);
    ok(rd.gd === 'xong' && rd.den.dung.length === 4 && rd.ra.every(q => q.g && Math.abs(q.g[0] - q.muon[0]) < 0.02 && Math.abs((q.g[1] - q.g[0]) - (765 - 60)) < 0.02 && q.chen === 4) && rd.rd.thieu_cam === 0, 'rãnh cách mép 40 (trùng cam): rãnh dừng trước mỗi đầu 30, cam vẫn đủ 4', [rd.den.dung, rd.ra, rd.rd]);
    await hoanTacRD('hoàn tác lần hai: sạch');
    // phép thử ngược 1: Chenfeng không soi rãnh → bảng báo thiếu rãnh
    rd = await veRD({ bat: 1 }, 460000, { boRanh: true });
    ok(rd.gd === 'xong' && rd.rd.thieu_ranh === 4 && rd.warnings.some(t => /chưa soi rãnh đèn/.test(t) && /造型/.test(t)), 'Chenfeng không soi rãnh: bảng báo đủ bốn tấm thiếu rãnh', [rd.rd, rd.warnings]);
    await hoanTacRD('hoàn tác lần ba: sạch');
    eq(errs2, [], 'rãnh đèn: không lỗi JS trong trang');
    // phép thử ngược 2 (thẳng vào bộ soát): rãnh chạy suốt đè lên cam → trang giả lập bỏ cam như bản thật → bộ soát báo thiếu cam
    const ng = await p2.evaluate(async () => {
      const C = window.MNCFCore, D = window.MNCFDriver;
      const M = C.build(C.normalize(C.merge(C.DEFAULT_SPEC, { rong: 800, cao: 1500, phao: { trai: 0, phai: 0, tren: 0 }, khoang: [{ rong: 'auto', canh: 0, dot: [400, 750, 1100] }], den: { bat: 1 } })));
      for (const q of M.parts) for (const h of (q.holes || [])) if (h.den) h.u = 44;      // cố ý: rãnh 44…56 chạy suốt, đúng chỗ chén cam Ø12 (tâm cách mép 50)
      const truoc = new Set(D.all()), js = C.toChenfeng(M).json;
      window.__MOCK_CAM__ = true; window.__MOCK_CAM_MEP__ = 10;
      try { await D.importCF(js, [500000, 0, 0], { co_mau: false, timeout: 60000 }); await D.settle(300, 8000); } finally { delete window.__MOCK_CAM__; delete window.__MOCK_CAM_MEP__; }
      const moi = D.all().filter(e => !truoc.has(e)), tam = moi.filter(e => D.isBoard(e)), hb = tam.map(b => D.boxOf(b));
      const doi = [0, 2, 4].map((i, j) => Math.min(...hb.map(h => h[i])) - Math.min(...M.parts.map(q => [q.x0, q.y0, q.z0][j])));
      const kq = D.soatRanhDen(moi, M, doi);
      await D.undo(1); await D.settle(300, 8000);
      return { kq: { tam: kq.tam, thieu_ranh: kq.thieu_ranh, thieu_cam: kq.thieu_cam, bao: kq.bao }, con: D.all().length };
    });
    ok(ng.kq.tam === 4 && ng.kq.thieu_ranh.length === 0 && ng.kq.thieu_cam.length === 4 && /còn 2 trên 4 cam/.test(ng.kq.thieu_cam[0]) && /bỏ bớt cam/.test(ng.kq.bao), 'rãnh đè lên cam (như đo trên bản thật): bộ soát báo từng tấm còn 2 trên 4 cam', ng.kq);
    ok(ng.con === truocRD, 'phép thử ngược: hoàn tác sạch', ng.con);
  } catch (e) { fail++; console.log('  ✗ bài thử ném lỗi:', e && e.stack || e); }
  finally { await ctx.close(); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* bỏ qua */ } }
  console.log(`\n${pass} đạt, ${fail} hỏng`);
  process.exit(fail ? 1 : 0);
})();
