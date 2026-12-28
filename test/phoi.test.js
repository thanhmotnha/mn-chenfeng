'use strict';
// Kiểm tra Phối vách (bản 1.44.0): phép tính tấm (Node) + màn hình trong tiện ích thật trên trang giả lập Chenfeng.
//   NODE_PATH=<node_modules có playwright> PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node test/phoi.test.js
const path = require('path'), fs = require('fs'), os = require('os');
const C = require('../src/mncf-core.js'), X = require('../src/mncf-phoi.js');
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) pass++; else { fail++; console.log('  ✗', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 900)); } };
const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { co: a, can: b });
const P = X.tao(C.DEFAULT_SPEC), sp = (vung, o) => Object.assign({ ma: 'VTV1', loai: 'tivi', rong: 4000, cao: 2700, vung: vung.map(([kieu, rong]) => ({ kieu, rong })) }, o);

console.log('— Phép tính tấm');
for (const m of P.MAU) {
  const s = P.tuMau(m.ma), r = P.dung(s); eq(r.loi, [], `kiểu ${m.ma} dựng không lỗi`);
  const V = P.banVe(s, r), J = V.json.ModelSpace;
  eq(V.base, [0, 0, 0], `${m.ma}: gốc ở góc nhỏ nhất`); eq(J.length, V.parts.length, `${m.ma}: đủ tấm`);
  ok(Math.abs(Math.max(...V.parts.map(p => p.y1)) - V.sau) < 0.01, `${m.ma}: lưng vách nằm đúng mặt tường`);
  ok(J.every((b, i) => b.Pos.every((v, k) => Math.abs(v - V.parts[i][['x0', 'y0', 'z0'][k]]) < 0.01)), `${m.ma}: toạ độ nhập khớp tấm thiết kế`);
  ok(J.filter((b, i) => V.parts[i].loai === 'XUONG').every(b => b.EachEdgeDrills.every(e => e === C.KHONG_KHOAN) && !b.FrontDrill && !b.BackDrill), `${m.ma}: tấm ốp, xương không khoan`);
}
{ const r = P.dung(sp([['kinh', 1200], ['da', 0], ['ke', 600]])); eq(r.loi, [], 'tủ kính 1200 + đá + kệ'); eq(r.kinh.length, 2, 'tủ kính 1200: 2 cánh kính'); ok(r.phu_kien.some(q => /khung nhôm kính/.test(q.ten) && q.sl === 2), 'cánh kính vào bảng phụ kiện'); }
ok(P.dung(sp([['vom', 500], ['go', 0]])).loi.some(t => /tối thiểu 700/.test(t)), 'vòm hẹp quá: báo');
ok(P.dung(sp([['go', 1000], ['lam', 1000]])).loi.length === 1, 'mảng cộng lại thiếu: báo');
{ const D = C.normalize(C.DEFAULT_SPEC), Q = X.tao({ ...D, van: { ...D.van, t: 18 } }), r = Q.dung(sp([['kinh', 800], ['da', 0]])); eq(Q.T, 18, 'theo dày ván Chuẩn xưởng'); ok(!r.loi.length && r.tam.filter(t => t.p).every(t => Math.abs(t.y1 - t.y0 - 18) < 0.01), 'ván 18: tấm ốp dày 18'); }
{ const K = Object.keys(P.KIEU).filter(k => k !== 'loi'); let n = 0, xau = []; for (const a of K) for (const b of K) for (const [w, h] of [[3000, 2400], [3600, 2700], [5200, 3000]]) for (const r of [700, 1000]) { n++; const e = P.dung(sp([[a, r], [b, 0], ['lam', 400]], { rong: w, cao: h })).loi.filter(t => !/tối đa|tối thiểu|vòm rộng quá/.test(t)); if (e.length) xau.push([a, b, w, h, r, e[0]]); } eq(xau, [], `${n} cách phối: không chồng tấm, không quá khổ ván`); }

const DIST = path.join(__dirname, '..', 'dist'), EXT = path.join(DIST, 'extension'), MOCK = fs.readFileSync(path.join(__dirname, 'mock-chenfeng.html'), 'utf8');
async function chay() {
  const { chromium } = require('playwright'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mncf-phoi-'));
  const ctx = await chromium.launchPersistentContext(dir, { channel: 'chromium', headless: true, viewport: { width: 1360, height: 820 }, args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    await require('./kho-gia.js')(ctx);
    await ctx.route('https://api.cfcad.cn/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': 'https://cfcad.cn', 'access-control-allow-credentials': 'true' }, body: '{"err_code":1,"err_msg":"no"}' }));
    await ctx.route('https://cfcad.cn/**', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: MOCK }));
    const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(String(e)));
    await page.goto('https://cfcad.cn/'); await page.waitForFunction(() => window.MNCF && window.MNCF.app, null, { timeout: 15000 });
    const H = page.locator('#mncf-host'), U = page.locator('#mncf-phoi'), nut = t => U.getByRole('button', { name: t, exact: true });
    const tam = () => page.evaluate(() => { const M = window.__MOCK__, a = M.ents.filter(e => !e.IsErase), b = a.filter(e => e instanceof M.Board); return { n: b.length, lo: a.filter(e => e instanceof M.CylinderHole).length, hop: b.length ? [0, 2, 4].flatMap(i => [Math.min(...b.map(q => q.box[i])), Math.max(...b.map(q => q.box[i + 1]))]).map(v => Math.round(v * 10) / 10) : null, ten: [...new Set(b.map(q => q.BoardProcessOption.cabinetName.split('-')[0]))] }; });
    const hoi = n => page.waitForFunction(k => (window.__MOCK_HOI__ || []).length >= k, n, { timeout: 8000 }), diem = async t => { await page.waitForTimeout(150); await page.evaluate(x => window.app.Editor.InputEvent(x), t); };
    ok(!(await page.evaluate(() => !!document.querySelector('#mncf-phoi'))), 'chưa bấm thì chưa dựng gì');
    if (await H.locator('.launch').isVisible()) await H.locator('.launch').click();
    // (1.46.2) bấm Phối vách không được khoá trang: trước đó vân đá làm mờ TỪNG nét (gần hai nghìn lần lọc), trình duyệt vẽ bằng phần mềm (bộ kiểm này: swiftshader)
    // đứng 18 giây tới 4 phút — anh Thanh gặp Chrome treo 28/12/2026. Đo thời gian đồng bộ của chính cú bấm.
    const moMs = await page.evaluate(() => { const a = performance.now(); document.querySelector('#mncf-host').shadowRoot.querySelector('[data-act="phoi"]').click(); return Math.round(performance.now() - a); });
    ok(moMs < 8000, 'bấm Phối vách: trang không đứng (dưới 8 giây kể cả khi vẽ bằng phần mềm)', moMs);
    ok(await U.locator('.khung').isVisible(), 'bấm Phối vách: mở màn hình'); ok(await U.locator('canvas').count() === 1, 'có hình 3D');
    if (process.env.CHUP) await page.screenshot({ path: process.env.CHUP + '-mo.png' });
    await U.locator('.m').nth(0).click(); await nut('Tủ cánh kính').click();
    ok(/Tủ cánh kính/.test(await U.locator('.m').nth(0).innerText()), 'đổi mảng lam thành tủ cánh kính');
    await U.locator('#rong').fill('1500'); ok(await U.locator('#ve').isDisabled() && await U.locator('.bao').isVisible(), 'vách hẹp quá: báo, khoá nút Vẽ'); await U.locator('#rong').fill('4000');
    // Esc ở lời hỏi điểm: không vẽ, mở lại màn hình phối
    await U.locator('#ve').click(); await hoi(1); await page.waitForTimeout(150); await page.evaluate(() => window.app.Editor.Cancel());
    await U.locator('.khung').waitFor({ state: 'visible', timeout: 5000 }); eq((await tam()).n, 0, 'Esc: chưa vẽ gì, về lại màn hình phối');
    // tường trên: trái → phải theo +x, lưng vách ở y = 5000
    await U.locator('#ve').click(); await hoi(2); ok(!(await U.locator('.khung').isVisible()), 'lúc bấm điểm: màn hình phối tránh ra');
    await diem('1000,5000,0'); await hoi(3); await diem('5000,5000,0');
    await H.locator('.report .msg').first().waitFor({ timeout: 60000 });
    const bao = await H.locator('.report').innerText(); ok(/Đã vẽ vách VTV1/.test(bao), 'báo đã vẽ', bao); ok(/khung nhôm kính/.test(bao), 'phiếu có cánh kính đặt ngoài');
    let t = await tam(); eq([t.hop[0], t.hop[1], t.hop[3], t.hop[4], t.hop[5]], [1000, 5000, 5000, 0, 2700], 'vách nằm đúng trên tường'); eq(t.ten, ['VTV1'], 'tên vách'); ok(t.lo > 0, 'tủ có lỗ khoan');
    if (process.env.CHUP) await page.screenshot({ path: process.env.CHUP + '-xong.png' });
    await H.locator('[data-act="undo"]').first().click(); await page.waitForFunction(() => !window.__MOCK__.ents.some(e => !e.IsErase && e instanceof window.__MOCK__.Board), null, { timeout: 15000 }).catch(() => 0); eq((await tam()).n, 0, 'Hoàn tác: sạch bản vẽ');
    // ba hướng tường còn lại: lưng vách luôn nằm trên mép tường vừa bấm
    const mo = async () => { await H.locator('[data-act="phoi"]').click(); };
    for (const [ten, a, b, can] of [['tường phải', '9000,8000,0', '9000,4000,0', h => h[1] === 9000 && h[2] === 4000 && h[3] === 8000], ['tường dưới', '9000,0,0', '5000,0,0', h => h[2] === 0 && h[0] === 5000 && h[1] === 9000], ['tường trái', '0,1000,0', '0,5000,0', h => h[0] === 0 && h[2] === 1000 && h[3] === 5000]]) {
      const n = await page.evaluate(() => window.__MOCK_HOI__.length); await mo(); await U.locator('#ve').click(); await hoi(n + 1); await diem(a); await hoi(n + 2); await diem(b);
      await page.waitForFunction(() => !window.__MOCK_XONG__ && /Đã vẽ vách|có chỗ/.test(document.querySelector('#mncf-host').shadowRoot.querySelector('.status').textContent), null, { timeout: 60000 });
      const q = await tam(); ok(q.hop && can(q.hop), `${ten}: lưng vách trên mép tường`, q.hop); ok(/^Đã vẽ vách VTV1\./.test((await H.locator('.status').innerText()).trim()), `${ten}: không có lỗi`, await H.locator('.report').innerText());
      await H.locator('[data-act="undo"]').first().click(); await page.waitForFunction(() => !window.__MOCK__.ents.some(e => !e.IsErase && e instanceof window.__MOCK__.Board), null, { timeout: 15000 }); await page.waitForTimeout(300);
    }
    // vách đầu giường + vòm (cạnh cong), hai điểm ngắn hơn vách, đánh số vách kế tiếp
    await mo(); await nut('Vách đầu giường').click(); await nut('Vòm gỗ viền đèn').click();
    { const n = await page.evaluate(() => window.__MOCK_HOI__.length); await U.locator('#ve').click(); await hoi(n + 1); await diem('0,0,0'); await hoi(n + 2); await diem('3000,0,0'); await page.waitForFunction(() => /Đã vẽ vách VDG1/.test(document.querySelector('#mncf-host').shadowRoot.querySelector('.status').textContent), null, { timeout: 60000 }).catch(() => 0);
      const r = await H.locator('.report').innerText(); ok(/Đã vẽ vách VDG1/.test(r), 'vẽ vách vòm', r); ok(/chỉ cách nhau 3000/.test(r), 'tường ngắn hơn vách: nhắc', r); }
    // (1.48.0) vách phòng thờ: tấm hoa văn không khung, lối đi, nút khung đố, đổi hoa văn, DXF, vẽ
    await mo(); await nut('Vách phòng thờ').click(); ok(await U.locator('.m').count() === 3 && await U.locator('#ve').isEnabled(), 'vách phòng thờ: dựng sẵn ba mảng'); ok(!/Lỗi/.test(await U.locator('#bao').innerText()), 'hình 3D tấm hoa văn dựng được', await U.locator('#bao').innerText());
    if (process.env.CHUP) { await page.waitForTimeout(400); await page.screenshot({ path: process.env.CHUP + '-tho.png' }); }
    await page.waitForFunction(() => [...document.querySelector('#mncf-phoi').shadowRoot.querySelectorAll('#mau svg path')].filter(p => (p.getAttribute('d') || '').length > 1000).length === 11, null, { timeout: 20000 }).then(() => ok(true), () => ok(false, 'hình nhỏ của đủ 11 kiểu vách thờ'));
    if (process.env.CHUP) await page.screenshot({ path: process.env.CHUP + '-cong.png' });
    { await U.locator('.m').nth(1).click(); ok(await U.locator('#n_ke [aria-pressed=true]').innerText() === 'Ke hồi văn' && /Phúc Lộc Thọ/.test(await U.locator('#n_ht [aria-pressed=true]').innerText()), 'hoành phi: Phúc Lộc Thọ, ke góc bật sẵn'); await U.locator('.m').nth(0).click(); await U.locator('#n_chan_ht').getByRole('button', { name: 'Hoa sen', exact: true }).click(); ok(await U.locator('#h_chan').inputValue() === '480' && await U.locator('#ve').isEnabled(), 'đổi họa tiết ở chân'); await nut('Cổng Phúc Lộc Thọ').click(); }
    ok(await nut('Không khung').getAttribute('aria-pressed') === 'true', 'mặc định không khung'); { const so = async () => parseInt(await U.locator('#kq').innerText(), 10), a = await so(); await nut('Có khung đố').click(); ok(await so() > a, 'bật khung đố: thêm tấm', [a, await so()]); await nut('Không khung').click(); ok(await so() === a, 'tắt khung đố: như cũ'); }
    await U.locator('.m').nth(0).click(); await U.locator('#hoa button').filter({ hasText: 'Đồng tiền' }).click(); eq(await U.locator('#hoa [aria-pressed=true]').innerText().then(t => t.trim()), 'Đồng tiền', 'đổi hoa văn');
    await U.locator('#c_nan').fill('20'); ok(await U.locator('#ve').isEnabled(), 'nan chung 20: vẽ được'); await U.locator('#c_khe').fill('4'); ok(await U.locator('#ve').isDisabled() && /hẹp hơn dao Ø6/.test(await U.locator('#bao').innerText()), 'khe 4 dao Ø6: báo'); await nut('Ø3').click(); ok(await U.locator('#ve').isEnabled() && await nut('Ø3').getAttribute('aria-pressed') === 'true' && await U.locator('#c_nan').inputValue() === '20', 'đổi dao Ø3: vẽ được, giữ nan 20'); await nut('Ø6').click(); await U.locator('#c_khe').fill(''); await U.locator('#c_nan').fill('');
    await U.locator('#h_nan').fill('5'); ok(await U.locator('#ve').isDisabled() && /mảnh quá/.test(await U.locator('#bao').innerText()), 'nan mảnh: báo, khoá nút Vẽ'); await U.locator('#h_nan').fill('18'); ok(await U.locator('#ve').isEnabled(), 'nan 18: vẽ được');
    if (process.env.CHUP) { await page.waitForTimeout(400); await page.screenshot({ path: process.env.CHUP + '-tho2.png' }); }
    // (1.48.1) mẫu chữ Phúc viền diềm; đổi họa tiết, đường kính sai thì khoá Vẽ; tải lại vẫn nhớ
    await nut('Chữ Phúc, viền bát giác').click(); await U.locator('.m').nth(0).click(); eq([await U.locator('#n_ht [aria-pressed=true]').innerText().then(t => t.trim()), await U.locator('#n_diem [aria-pressed=true]').innerText().then(t => t.trim()), await U.locator('#ve').isEnabled()], ['Phúc', 'Ô bát giác', true], 'mẫu chữ Phúc viền diềm: bật sẵn cả hai, vẽ được'); ok(!/Lỗi/.test(await U.locator('#bao').innerText()), 'mẫu chữ Phúc: hình 3D dựng được', await U.locator('#bao').innerText());
    if (process.env.CHUP) { await page.waitForTimeout(400); await page.screenshot({ path: process.env.CHUP + '-phuc.png' }); }
    await U.locator('#h_ht_d').fill('200'); ok(await U.locator('#ve').isDisabled() && /300/.test(await U.locator('#bao').innerText()), 'họa tiết 200: báo nhỏ quá, khoá Vẽ'); await U.locator('#h_ht_d').fill('320'); ok(await U.locator('#ve').isEnabled(), 'họa tiết 320: vẽ được');
    await U.locator('#n_ht').getByRole('button', { name: 'Thọ', exact: true }).click(); await U.locator('#n_diem button').filter({ hasText: 'Không' }).click(); ok(await U.locator('#h_diem_r').count() === 0 && await U.locator('#ve').isEnabled(), 'đổi chữ Thọ, bỏ diềm');
    { const [tep] = await Promise.all([page.waitForEvent('download'), U.locator('#dxf').click()]), D = fs.readFileSync(await tep.path(), 'utf8'); ok(/_hoa-van\.dxf$/.test(tep.suggestedFilename()) && /THUNG/.test(D) && /EOF\s*$/.test(D), 'tải DXF'); }
    { const n = await page.evaluate(() => window.__MOCK_HOI__.length); await U.locator('#ve').click(); await hoi(n + 1); await diem('0,9000,0'); await hoi(n + 2); await diem('4000,9000,0'); await page.waitForFunction(() => /vách VPT1/.test(document.querySelector('#mncf-host').shadowRoot.querySelector('.status').textContent), null, { timeout: 60000 }).catch(() => 0);
      const r = await H.locator('.report').innerText(); ok(/Đã vẽ vách VPT1/.test(r) && !/chưa đúng/.test(r), 'vẽ vách phòng thờ', r); }
    await mo(); await nut('Vách đầu giường').click(); await nut('Vòm gỗ viền đèn').click(); await page.keyboard.press('Escape'); await U.locator('#dong').click({ timeout: 2000 }).catch(() => 0); await mo();
    eq(await U.locator('#ma').getAttribute('placeholder'), 'VDG2', 'vách kế tiếp tự đánh số'); await page.keyboard.press('Escape'); ok(!(await U.locator('.khung').isVisible()), 'Esc đóng màn hình');
    await page.reload(); await page.waitForFunction(() => window.MNCF && window.MNCF.app); if (await H.locator('.launch').isVisible()) await H.locator('.launch').click(); await mo(); ok(/Vòm/.test(await U.locator('.m').nth(1).innerText()), 'tải lại trang: nhớ vách đang phối');
    eq(errs, [], 'không lỗi nào lọt ra trang');
  } finally { await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); }
}
chay().catch(e => { fail++; console.log('  ✗ ném lỗi:', String(e && e.stack || e).slice(0, 1500)); }).then(() => { console.log(`\n${pass} đạt, ${fail} hỏng`); process.exit(fail ? 1 : 0); });
