/*!
 * mncf-phoi-ui.js — Một Nhà · màn hình Phối vách (bản 1.44.0): chọn kiểu vách, sắp mảng, đổi mảng (tủ cánh kính, kệ, lam, đá, nỉ, vòm…), xem 3D, vẽ vào Chenfeng.
 * Phép tính tấm nằm trong mncf-phoi.js; hình 3D dùng lib-3d.js (three.js, chỉ chạy khi mở màn hình này).
 */
(function (root) {
  'use strict';
  const LS = 'mncf.phoi', k = 0.001
  const CSS = `
:host{all:initial;--nen:#f4f1ec;--the:#fff;--chu:#25201b;--mo:#766d63;--vien:#ddd5ca;--nhan:#7a4a26;--nhan2:#f3e7db}
*{box-sizing:border-box}.khung{position:fixed;inset:0;z-index:2147483600;background:var(--nen);color:var(--chu);font:14px/1.45 "Be Vietnam Pro",Inter,"Segoe UI",system-ui,sans-serif;display:grid;grid-template-columns:1fr 380px;overflow:hidden}
#trai{display:grid;grid-template-rows:1fr auto;min-width:0;min-height:0}#canh{position:relative;min-height:0;overflow:hidden}#canh canvas{display:block}
#dai{padding:12px 16px 14px;background:var(--the);border-top:1px solid var(--vien)}#dai .h{display:flex;gap:4px;height:74px}
.m{border:2px solid transparent;border-radius:6px;cursor:grab;position:relative;display:flex;flex-direction:column;justify-content:flex-end;padding:6px 8px;min-width:46px;overflow:hidden;color:#fff;font:inherit;text-align:left;text-shadow:0 1px 2px #0009}.m.s{color:var(--chu);text-shadow:none}.m[aria-pressed=true]{border-color:var(--chu);box-shadow:0 0 0 2px #fff inset}.m b{font-size:12px;line-height:1.2}.m small{font-size:11.5px;font-variant-numeric:tabular-nums}.m.keo{opacity:.4}.m::before{content:'';position:absolute;inset:auto 0 0;height:46px;background:linear-gradient(#0000,#000b)}.m.s::before{background:linear-gradient(#fff0,#fffc)}.m>*{position:relative}
#them{width:44px;flex:none;border:1.5px dashed var(--vien);background:none;border-radius:6px;font-size:22px;cursor:pointer;color:var(--mo)}
aside{background:var(--the);border-left:1px solid var(--vien);overflow:auto;padding:16px;display:flex;flex-direction:column;gap:18px}h1{font-size:18px;margin:0}h2{font-size:14px;margin:0 0 8px}
button{font:inherit;color:inherit}.hai{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ba{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.nut{border:1px solid var(--vien);background:#fff;border-radius:7px;padding:8px 9px;cursor:pointer;min-height:38px;text-align:center}.nut:hover{border-color:var(--nhan)}.nut[aria-pressed=true]{background:var(--nhan2);border-color:var(--nhan);font-weight:600}.nut:disabled{opacity:.4;cursor:default}
.chinh{background:var(--nhan);border-color:var(--nhan);color:#fff;font-weight:600;padding:12px}.chinh:hover{background:#643b1d}label{display:block;color:var(--mo);font-size:13px}input[type=number]{width:100%;font:inherit;font-variant-numeric:tabular-nums;padding:8px 9px;border:1px solid var(--vien);border-radius:7px;margin-top:3px;color:var(--chu);background:#fff}
:focus-visible{outline:2px solid var(--nhan);outline-offset:2px}.bao{border-radius:7px;padding:9px 11px;background:#fbe9e6;color:#8c2415}.bao p{margin:0 0 4px}.kq{font-variant-numeric:tabular-nums;color:var(--mo)}.o{display:inline-block;width:18px;height:18px;border-radius:50%;vertical-align:-4px;margin-right:6px;border:1px solid #0002}.ngang{display:flex;gap:6px}.ngang>*{flex:1}
.cuoi{position:sticky;bottom:-16px;background:var(--the);margin:auto -16px -16px;padding:12px 16px 16px;border-top:1px solid var(--vien)}.cuoi .bao{margin-bottom:8px}@media(max-width:860px){.khung{grid-template-columns:1fr;grid-template-rows:auto auto;overflow:auto}#canh{height:58vw;min-height:260px}aside{border-left:0}#dai .h{overflow-x:auto}.m{min-width:84px}}
.khung[hidden]{display:none}.dau{display:flex;align-items:center;justify-content:space-between;gap:8px}.dong{border:1px solid var(--vien);background:#fff;border-radius:7px;min-height:38px;padding:6px 12px;cursor:pointer}#hoi{position:absolute;left:16px;top:12px;margin:0;color:var(--mo);font-size:13px}input[type=text]{width:100%;font:inherit;padding:8px 9px;border:1px solid var(--vien);border-radius:7px;margin-top:3px;color:var(--chu);background:#fff}`
  const KHUNG = `<div id="trai"><div id="canh"></div><div id="dai"><div class="h" id="h"></div></div></div><aside>
<div class="dau"><h1>Phối vách</h1><button class="dong" id="dong">Đóng</button></div><div class="hai" id="loai"></div><div><h2>Kiểu dựng sẵn</h2><div class="hai" id="mau"></div></div>
<div class="hai"><label>Rộng (mm)<input type="number" id="rong" step="10"></label><label>Cao (mm)<input type="number" id="cao" step="10"></label></div>
<label>Tên vách<input type="text" id="ma" maxlength="16"></label><div id="mang"></div><div><h2>Màu gỗ</h2><div class="ba" id="go"></div></div>
<div class="cuoi"><div id="bao"></div><p class="kq" id="kq" style="margin:0 0 8px"></p><button class="nut chinh" id="ve" style="width:100%">Vẽ vào Chenfeng</button><button class="nut" id="xuat" style="width:100%;margin-top:8px">Tải bản vẽ cho Chenfeng</button><button class="nut" id="cat" style="width:100%;margin-top:8px">Tải bảng cắt và phụ kiện</button></div></aside>
`
  /** tc = { chuan: thông số bảng (Chuẩn xưởng), ve(banVe, sp) → Promise {ok} | null khi ngoài Chenfeng, dong() }. Trả { mo, an, dangMo }. */
  root.MNCFPhoiUI = function (tc) {
    let P = root.MNCFPhoi.tao(tc.chuan()), T
    const may = document.createElement('div'); may.id = 'mncf-phoi'; const sh = may.attachShadow({ mode: 'open' }); sh.innerHTML = `<style>${CSS}</style><div class="khung" hidden role="dialog" aria-modal="true" aria-label="Phối vách">${KHUNG}</div>`
    // Chenfeng nghe phím và chuột ở window: chặn để gõ trong màn hình này không thành lệnh CAD (như #mncf-host)
    for (const ev of ['keydown', 'keyup', 'keypress', 'wheel', 'mousedown', 'mouseup', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup', 'paste', 'copy', 'cut', 'dragover', 'drop']) may.addEventListener(ev, (e) => { if (ev === 'keydown' && e.key === 'Escape') an(true); e.stopPropagation() })
    const $ = (s) => sh.querySelector(s)
    // không để lỗi nào lọt ra trang: Chenfeng nghe window.onerror rồi gửi báo cáo kèm bản sao bản vẽ về máy chủ của họ
    const chac = (f) => function (...a) { try { return f.apply(this, a) } catch (e) { try { const b = $('#bao'); b.className = 'bao'; b.textContent = 'Lỗi: ' + (e && e.message || e) } catch (e2) { /* bỏ qua */ } } }
    function luu() { try { root.localStorage.setItem(LS, JSON.stringify({ sp, kieu, go })) } catch (e) { /* không lưu được thì thôi */ } }
    function nap() { try { const j = JSON.parse(root.localStorage.getItem(LS) || 'null'), q = j && j.sp; if (!q || !/^(tivi|giuong)$/.test(q.loai) || !Array.isArray(q.vung) || !q.vung.length || q.vung.length > 8 || !q.vung.every((v) => P.KIEU[v.kieu] && isFinite(v.rong))) return
      sp = { ma: String(q.ma || ''), ten: String(q.ten || ''), loai: q.loai, rong: Number(q.rong) || 4000, cao: Number(q.cao) || 2700, vung: q.vung.map((v) => ({ kieu: v.kieu, rong: Math.max(0, Number(v.rong) || 0) })) }; kieu = String(j.kieu || ''); if (/^(oc|soi|khoi)$/.test(j.go)) go = j.go; chon = 0 } catch (e) { /* hỏng thì dùng mẫu đầu */ } }
    const tenMoi = () => { const d = sp.loai === 'tivi' ? 'VTV' : 'VDG'; return d + ((tc.dem ? tc.dem(d) : 0) + 1) }
    let sp = P.tuMau('TV-DA'), chon = 1, kieu = 'TV-DA', go = 'oc', ra; nap()
    const GO = { oc: ['Óc chó', '#6b4529', '#3f2616', '#8d6240'], soi: ['Sồi sáng', '#c4a076', '#a27c52', '#dcc09a'], khoi: ['Sồi khói', '#6f6155', '#50443a', '#8b7c6d'] }
    T = root.MNCF3D_TAO()
    // ---- vật liệu vẽ tay ----
    const ng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647
    function vai(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t }
    const anhGo = ([, a, b, d]) => vai(1024, 1024, (g, w, h) => { const r = ng(11); g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const x = r() * w, am = 2 + r() * 8, f = 300 + r() * 500, o = r() * 6; g.strokeStyle = r() > 0.45 ? b : d; g.globalAlpha = 0.05 + r() * 0.16; g.lineWidth = 0.6 + r() * r() * 7; g.beginPath(); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y / f + o) * am, y); g.stroke() } })
    const anhDa = vai(1024, 1024, (g, w, h) => { const r = ng(5); g.fillStyle = '#e9e3da'; g.fillRect(0, 0, w, h); const G0 = g, lop = (mo, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; g = c.getContext('2d'); f(); g = G0; g.filter = `blur(${mo}px)`; g.drawImage(c, 0, 0); g.filter = 'none' }   // vẽ hết nét rồi mới làm mờ một lần: làm mờ từng nét thì máy không có card đồ họa đứng hàng chục giây
      const van = (x, y, a, n, day, mo, sau) => { for (let i = 0; i < n; i++) { const X = x + Math.cos(a) * 12, Y = y + Math.sin(a) * 12; g.strokeStyle = `rgba(148,118,88,${mo * (0.5 + r() * 0.5)})`; g.lineWidth = day * (0.5 + r()); g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; a += (r() - 0.5) * 0.55; if (sau && r() < 0.045) van(x, y, a + (r() > 0.5 ? 0.8 : -0.8), n * 0.45, day * 0.55, mo * 0.7, sau - 1) } }; lop(16, () => { for (let i = 0; i < 5; i++) van(r() * w, -20, 0.9 + r() * 0.7, 120, 44, 0.09, 0) }); lop(0.7, () => { for (let i = 0; i < 6; i++) van(r() * w * 1.1 - 80, -20, 0.8 + r() * 0.8, 130, 2.6, 0.55, 2) }) })
    const L = (c, r, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o })
    const V = { go: new T.MeshStandardMaterial({ roughness: 0.5 }), nen: L('#cdbfaa', 0.85), da: new T.MeshStandardMaterial({ map: anhDa, roughness: 0.18 }), ni: L('#b7a188', 1), toi: L('#2a201a', 0.8), kinh: new T.MeshPhysicalMaterial({ color: '#cfd3cf', transparent: true, opacity: 0.16, roughness: 0.05 }), khung: L('#26211d', 0.4, { metalness: 0.6 }), den: L('#070809', 0.15), led: new T.MeshBasicMaterial({ color: '#ffdca8' }), tuong: L('#ebe5db', 1, { emissive: '#d9cdbb', emissiveIntensity: 0.16 }), tran: L('#f4f0ea', 1, { emissive: '#e9dfd0', emissiveIntensity: 0.42 }), san: new T.MeshStandardMaterial({ roughness: 0.45, color: '#d8c3a8' }), vai: L('#efe9e0', 1), chan: L('#a08b74', 1), gom: L('#40342b', 0.6), gomsang: L('#d9cebf', 0.7), tham: L('#d6ccbd', 1) }
    { const t = anhGo(GO.soi); V.san.map = t }
    function datGo() { V.go.map?.dispose(); V.go.map = anhGo(GO[go]); V.go.needsUpdate = true }
    // ---- cảnh ----
    let R = null; try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 0.98; $('#canh').append(R.domElement) } catch (e) { R = null; $('#canh').innerHTML = '<p id=hoi>Trình duyệt đang tắt đồ hoạ 3D nên không hiện hình. Vẫn phối và vẽ vào Chenfeng được.</p>' }
    const S = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, 0.1, 40), G = new T.Group(); S.add(G); S.background = new T.Color('#e4ddd2'); if (R) S.environment = new T.PMREMGenerator(R).fromScene(new T.RoomEnvironment(), 0.05).texture; S.environmentIntensity = 0.42
    const mt = new T.DirectionalLight('#fff1de', 1.25); mt.castShadow = true; mt.shadow.mapSize.set(2048, 2048); mt.shadow.bias = -0.0004; mt.shadow.normalBias = 0.01; Object.assign(mt.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); S.add(mt, mt.target)
    const quang = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,160,70,0)'); q.addColorStop(0.5, 'rgba(255,176,92,1)'); q.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = q; g.fillRect(0, 0, 4, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t })()
    const mQuang = new T.MeshBasicMaterial({ map: quang, transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false })
    function uv(g, dx) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)) > 0.7 ? p.getZ(i) : p.getX(i), b = Math.abs(n.getY(i)) > 0.7 ? p.getZ(i) : p.getY(i); u.setXY(i, a / 1.1 + dx, b / 2.6 + dx * 0.7) } return g }
    function hop(x0, x1, y0, y1, z0, z1, m, bong = true) { const g = uv(new T.BoxGeometry((x1 - x0) * k, (z1 - z0) * k, (y1 - y0) * k), m === V.go ? ((x0 * 7 + z0 * 3) % 1000) * k : (x0 + x1) / 2 * k / 1.1), e = new T.Mesh(g, m); e.position.set((x0 + x1) / 2 * k, (z0 + z1) / 2 * k, -(y0 + y1) / 2 * k); e.castShadow = bong; e.receiveShadow = true; G.add(e); return e }
    function tam(t) { const m = V[t.mau] || V.go; if (t.loai === 'ni') { const r = 26, s = new T.Shape(), a = t.x0 + 1, b = t.x1 - 1; s.moveTo((a + r) * k, (t.z0 + r) * k); s.lineTo((b - r) * k, (t.z0 + r) * k); s.lineTo((b - r) * k, (t.z1 - r) * k); s.lineTo((a + r) * k, (t.z1 - r) * k); const g = new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.024, bevelSize: 0.026, bevelSegments: 5 }), e = new T.Mesh(g, m); e.position.z = -t.y1 * k; e.castShadow = e.receiveShadow = true; G.add(e); return }
      if (!t.d) return hop(t.x0, t.x1, t.y0, t.y1, t.z0, t.z1, m)
      if (!t.p.some((q) => q[2])) return hop(t.x0, t.x1, t.y0, t.y1, t.z0, t.z1, m)
      const s = new T.Shape(t.d.map(([x, z]) => new T.Vector2(x * k, z * k))), e = new T.Mesh(uv(new T.ExtrudeGeometry(s, { depth: (t.y1 - t.y0) * k, bevelEnabled: false }), 0.3), m); e.position.z = -t.y1 * k; e.castShadow = e.receiveShadow = true; G.add(e) }
    function vet(x0, z0, x1, z1, y, rong = 300) { const l = Math.hypot(x1 - x0, z1 - z0), e = new T.Mesh(new T.PlaneGeometry(l * k, rong * k), mQuang); e.position.set((x0 + x1) / 2 * k, (z0 + z1) / 2 * k, -y * k); e.rotation.z = Math.atan2(z1 - z0, x1 - x0); G.add(e) }
    function binh(x, y, z, m, s = 1) { const p = [[0, 0], [45, 2], [75, 60], [80, 110], [55, 170], [28, 200], [32, 230]].map(([r, h]) => new T.Vector2(r * k * s, h * k * s)), e = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(p).getPoints(28), 32), m); e.material.side = T.DoubleSide; e.position.set(x * k, z * k, -y * k); e.castShadow = true; G.add(e) }
    function mem(x0, x1, y0, y1, z0, z1, r, m) { const s = new T.Shape(), w = (x1 - x0) * k / 2 - r * k, h = (y1 - y0) * k / 2 - r * k, a = r * k; s.absarc(w, h, a, 0, Math.PI / 2); s.absarc(-w, h, a, Math.PI / 2, Math.PI); s.absarc(-w, -h, a, Math.PI, 1.5 * Math.PI); s.absarc(w, -h, a, 1.5 * Math.PI, 2 * Math.PI); const b = Math.min(a, (z1 - z0) * k / 2) * 0.8, e = new T.Mesh(new T.ExtrudeGeometry(s, { depth: (z1 - z0) * k - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.5, bevelOffset: -b * 0.5, bevelSegments: 5, curveSegments: 8 }), m); e.rotation.x = -Math.PI / 2; e.position.set((x0 + x1) / 2 * k, z0 * k + b, -(y0 + y1) / 2 * k); e.castShadow = e.receiveShadow = true; G.add(e); return e }
    function ve() {
      if (!R) return
      G.traverse((o) => o.geometry?.dispose()); G.clear(); const W = sp.rong || 4000, H = sp.cao || 2700
      hop(-60, 0, -7000, 60, 0, H + 160, V.tuong, false); hop(W, W + 60, -7000, 60, 0, H + 160, V.tuong, false); hop(-60, W + 60, 2, 60, 0, H + 160, V.tuong); hop(-60, W + 60, -7000, 60, -40, 0, V.san); hop(-60, W + 60, -7000, -340, H + 20, H + 60, V.tran, false); hop(-60, W + 60, -7000, 60, H + 120, H + 160, V.tran, false)
      vet(0, H + 30, W, H + 30, -1.5 - 76, 420)
      for (const t of ra.tam) if (t.loai !== 'xuong') tam(t)
      for (const q of ra.kinh) { hop(q.x0, q.x1, q.y0 + 8, q.y0 + 12, q.z0, q.z1, V.kinh, false); for (const [a, b, c, d] of [[q.x0, q.x0 + 20, q.z0, q.z1], [q.x1 - 20, q.x1, q.z0, q.z1], [q.x0, q.x1, q.z0, q.z0 + 20], [q.x0, q.x1, q.z1 - 20, q.z1]]) hop(a, b, q.y0, q.y1, c, d, V.khung) }
      for (const d of ra.den) {
        if (d.t === 'ke') { hop(d.x0, d.x1, d.y - 5, d.y, d.z, d.z + 6, V.led, false); vet(d.x0, d.z + 60, d.x1, d.z + 60, d.y + 14, 380) }
        if (d.t === 'doc') { hop(d.x - 3, d.x + 3, d.y - 3, d.y, d.z0, d.z1, V.led, false); vet(d.x, d.z0, d.x, d.z1, -2 * P.T - 3 - 42, 260) }
        if (d.t === 'ngang') { hop(d.x0, d.x1, d.y - 4, d.y, d.z - 6, d.z + 6, V.led, false); vet(d.x0, d.z + 90, d.x1, d.z + 90, -2 * P.T - 3, 520) }
        if (d.t === 'vom') { const v = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * (1 - i / 40); v.push([d.m + d.r * Math.cos(a), d.z + d.r * Math.sin(a)]) } const l = [[d.m - d.r, 0], ...v, [d.m + d.r, 0]]; l.slice(1).forEach((q, i) => { const o = l[i], e = Math.hypot(q[0] - o[0], q[1] - o[1]), b = hop(-e / 2 - 1, e / 2 + 1, d.y - 4, d.y, -4, 4, V.led, false); b.position.x = (o[0] + q[0]) / 2 * k; b.position.y = (o[1] + q[1]) / 2 * k; b.rotation.z = Math.atan2(q[1] - o[1], q[0] - o[0]) }); const s = new T.Shape(), e0 = 170; s.moveTo((d.m - d.r - e0) * k, 0); s.lineTo((d.m - d.r - e0) * k, d.z * k); s.absarc(d.m * k, d.z * k, (d.r + e0) * k, Math.PI, 0, true); s.lineTo((d.m + d.r + e0) * k, 0)
          for (let i = 0; i < 9; i++) { const e = e0 * (1 - i / 9), h = new T.Shape(); h.moveTo((d.m - d.r - e) * k, 0); h.lineTo((d.m - d.r - e) * k, d.z * k); h.absarc(d.m * k, d.z * k, (d.r + e) * k, Math.PI, 0, true); h.lineTo((d.m + d.r + e) * k, 0); const m = new T.Mesh(new T.ShapeGeometry(h, 48), new T.MeshBasicMaterial({ color: '#ff9f45', transparent: true, opacity: 0.028, blending: T.AdditiveBlending, depthWrite: false })); m.position.z = (2 * P.T + 1 + i * 0.3) * k; G.add(m) } }
      }
      for (const v of ra.vung) if ((v.kieu === 'ke' || v.kieu === 'kinh') && !ra.loi.length) { const n = Math.max(2, Math.round((H - 700) / 400)), b = (H - 700) / n; for (let i = 0; i < n; i++) { const z = 700 + i * b + 18, x = v.x0 + (v.x1 - v.x0) * (i % 2 ? 0.68 : 0.3); if (i % 3 === 1) { let q = v.x0 + 70 + (v.x1 - v.x0) * 0.1; for (const [w, h, m] of [[34, 235, V.gomsang], [28, 215, V.gom], [40, 245, V.chan], [26, 205, V.gomsang]]) { hop(q, q + w, -230, -100, z, z + Math.min(h, b - 40), m); q += w + 2 } } else binh(x, -180, z, i % 3 ? V.gom : V.gomsang, Math.min(1, (b - 50) / 235)) } }
      for (const o of ra.xem) {
        if (o.t === 'tivi') { const h = o.w * 0.572; hop(o.x - o.w / 2, o.x + o.w / 2, o.y - 34, o.y - 4, o.z - h / 2 + 0, o.z + h / 2, V.den) }
        if (o.t === 'ke') { binh(o.x1 - 220, o.y + 180, o.z, V.gom, 1.15); binh(o.x1 - 400, o.y + 200, o.z, V.gomsang, 0.6); vet(o.x0, 240, o.x1, 240, o.y + 330, 260) }
        if (o.t === 'giuong') { const m = o.x, r = o.rong / 2, y = o.y; hop(m - r - 10, m + r + 10, y - 2060, y - 10, 70, 290, V.chan); mem(m - r, m + r, y - 2040, y - 15, 290, 520, 60, V.vai); mem(m - r - 16, m + r + 16, y - 2065, y - 780, 320, 545, 60, V.chan); mem(m - r - 20, m + r + 20, y - 960, y - 720, 330, 555, 40, V.vai); for (const s of [-1, 1]) { const a = mem(m + s * r / 2 - 340, m + s * r / 2 + 340, -210, 210, 0, 170, 90, V.vai); a.rotation.x = -0.35; a.position.set((m + s * r / 2) * k, 0.72, -(y - 150) * k); const b = mem(m + s * r / 2 - 270, m + s * r / 2 + 270, -190, 190, 0, 140, 80, V.ni); b.rotation.x = -0.45; b.position.set((m + s * r / 2) * k, 0.7, -(y - 330) * k) } hop(m - 1500, m + 1500, y - 2900, y - 1000, 0, 10, V.tham) }
      }
      if (sp.loai === 'tivi') hop(W * 0.12, W * 0.88, -3600, -1500, 0, 10, V.tham)
      mt.position.set(W * 0.18 * k, 2.5, 4.6); mt.target.position.set(W * 0.55 * k, 0.9, 0); khungNhin()
    }
    let xoay = -0.12
    function khungNhin() { const b = $('#canh'), w = b.clientWidth, h = b.clientHeight; if (!R || !w || !h) return; R.setSize(w, h); cam.aspect = w / h; const W = (sp.rong || 4000) * k, H = (sp.cao || 2700) * k, tn = Math.tan(cam.fov * Math.PI / 360), xa = Math.max((H + 0.75) / 2 / tn, (W + 0.5) / 2 / tn / cam.aspect); cam.position.set(W / 2 + Math.sin(xoay) * xa, 1.4, Math.cos(xoay) * xa); cam.lookAt(W / 2, H / 2 - 0.08, 0); cam.updateProjectionMatrix(); R.render(S, cam) }
    new ResizeObserver(chac(khungNhin)).observe($('#canh'))
    if (R) { let x = null; const c = R.domElement; c.style.cursor = 'grab'; c.style.touchAction = 'pan-y'; c.onpointerdown = (e) => { x = e.clientX; c.setPointerCapture(e.pointerId) }; c.onpointermove = (e) => { if (x === null) return; xoay = Math.max(-0.5, Math.min(0.5, xoay - (e.clientX - x) * 0.002)); x = e.clientX; khungNhin() }; c.onpointerup = c.onpointercancel = () => { x = null } }
    // ---- bảng ----
    const nen = { go: () => GO[go][1], nen: () => '#ddd3c4', da: () => 'linear-gradient(115deg,#e9e3da 40%,#c9b59d 42%,#e9e3da 45%,#e4dcd0 70%,#cdb99f 71%,#e9e3da 73%)', lam: () => `repeating-linear-gradient(90deg,${GO[go][1]} 0 5px,#2a201a 5px 9px)`, ni: () => 'repeating-linear-gradient(90deg,#b7a188 0 24px,#8f7a63 24px 26px)', vom: () => `radial-gradient(circle at 50% 95%,${GO[go][1]} 62%,#ddd3c4 63%)`, ke: () => `repeating-linear-gradient(0deg,${GO[go][2]} 0 14px,#ffcf94 14px 17px)`, kinh: () => `linear-gradient(120deg,#fff3 30%,#fff9 40%,#fff3 50%),repeating-linear-gradient(0deg,${GO[go][2]} 0 14px,#ffcf94 14px 17px)`, kin: () => GO[go][2] }
    const nut = (chu, bat, f, them = '') => { const b = document.createElement('button'); b.className = 'nut ' + them; b.innerHTML = chu; if (bat !== null) b.setAttribute('aria-pressed', !!bat); b.onclick = chac(f); return b }
    const so = (v) => Math.round(v).toLocaleString('vi-VN')
    const lamMoi = chac((bang = true) => { ra = P.dung(sp); if (bang) veBang(); ketQua(); ve(); if (tc.xem) tc.xem({ sp, ra }); luu() })
    function ketQua() { const b = $('#bao'); b.innerHTML = ''; if (ra.loi.length) { b.className = 'bao'; b.setAttribute('role', 'alert'); ra.loi.slice(0, 4).forEach((l) => { const p = document.createElement('p'); p.textContent = l; b.append(p) }) } else b.className = ''; $('#ve').disabled = $('#xuat').disabled = $('#cat').disabled = !!ra.loi.length; $('#kq').textContent = ra.loi.length ? 'Sửa chỗ báo đỏ rồi mới xuất được.' : `${ra.tam.length} tấm, ${P.m2(ra).toFixed(1).replace('.', ',')} m² ván`
      const w = P.chiaRong(sp).rong; sh.querySelectorAll('.m').forEach((e, i) => { e.style.flex = `${w ? w[i] : 1} 1 0`; e.querySelector('small').textContent = w ? so(w[i]) : 'thiếu chỗ' }) }
    function doi(i, j) { if (j < 0 || j >= sp.vung.length) return; const [v] = sp.vung.splice(i, 1); sp.vung.splice(j, 0, v); chon = j; kieu = ''; lamMoi() }
    function veBang() {
      $('#loai').replaceChildren(...[['tivi', 'Vách tivi'], ['giuong', 'Vách đầu giường']].map(([m, t]) => nut(t, sp.loai === m, () => { if (sp.loai !== m) datMau(P.MAU.find((q) => q.loai === m).ma) })))
      $('#mau').replaceChildren(...P.MAU.filter((q) => q.loai === sp.loai).map((q) => nut(q.ten, kieu === q.ma, () => datMau(q.ma))))
      $('#go').replaceChildren(...Object.entries(GO).map(([m, g]) => nut(`<span class="o" style="background:${g[1]}"></span>${g[0]}`, go === m, () => { go = m; datGo(); lamMoi() })))
      if (sh.activeElement !== $('#rong')) $('#rong').value = sp.rong; if (sh.activeElement !== $('#cao')) $('#cao').value = sp.cao
      const h = $('#h'); h.replaceChildren(...sp.vung.map((v, i) => { const b = document.createElement('button'); b.className = 'm' + (['nen', 'da', 'ni'].includes(v.kieu) ? ' s' : ''); b.style.background = nen[v.kieu](); b.setAttribute('aria-pressed', i === chon); b.innerHTML = `<b>${P.KIEU[v.kieu].ten.split(',')[0]}</b><small></small>`; b.draggable = true; b.onclick = chac(() => { chon = i; lamMoi() })
        b.ondragstart = (e) => { e.dataTransfer.setData('text/plain', i); b.classList.add('keo') }; b.ondragend = () => b.classList.remove('keo'); b.ondragover = (e) => e.preventDefault(); b.ondrop = (e) => { e.preventDefault(); doi(+e.dataTransfer.getData('text/plain'), i) }; return b }))
      const t = document.createElement('button'); t.id = 'them'; t.textContent = '+'; t.setAttribute('aria-label', 'Thêm mảng'); t.onclick = () => { if (sp.vung.length >= 8) return; sp.vung.splice(chon + 1, 0, { kieu: 'lam', rong: 500 }); chon++; kieu = ''; lamMoi() }; h.append(t)
      const v = sp.vung[chon], oM = $('#mang'); if (!v) return oM.replaceChildren(); oM.innerHTML = `<h2>Mảng ${chon + 1}</h2><div class="hai" id="k"></div><div class="hai" style="margin-top:10px;align-items:end"><label>Rộng (mm)<input type="number" id="mr" step="10" placeholder="Tự chia"></label><span id="tu"></span></div><div class="ngang" id="dc" style="margin-top:8px"></div>`
      oM.querySelector('#k').append(...Object.entries(P.KIEU).filter(([m]) => m !== 'ni' || sp.loai === 'giuong').map(([m, q]) => nut(q.ten, v.kieu === m, () => { v.kieu = m; kieu = ''; lamMoi() })))
      const mr = oM.querySelector('#mr'); mr.value = v.rong || ''; mr.oninput = () => { v.rong = Math.max(0, Math.round(+mr.value || 0)); kieu = ''; lamMoi(false) }
      oM.querySelector('#tu').replaceWith(nut('Tự chia phần còn lại', !v.rong, () => { v.rong = v.rong ? 0 : Math.round(P.chiaRong(sp).rong?.[chon] || 600); kieu = ''; lamMoi() }))
      const tr = nut('← Sang trái', null, () => doi(chon, chon - 1)), ph = nut('Sang phải →', null, () => doi(chon, chon + 1)), xo = nut('Xóa', null, () => { sp.vung.splice(chon, 1); if (!sp.vung.some((q) => !q.rong)) sp.vung[0].rong = 0; chon = Math.max(0, chon - 1); kieu = ''; lamMoi() }); tr.disabled = !chon; ph.disabled = chon === sp.vung.length - 1; xo.disabled = sp.vung.length < 2; oM.querySelector('#dc').append(tr, ph, xo)
    }
    function datMau(ma) { const { rong, cao } = sp; sp = { ...P.tuMau(ma), rong, cao, ten: sp.ten }; sp.ma = sp.ten || tenMoi(); kieu = ma; chon = sp.vung.findIndex((v) => !v.rong); lamMoi() }
    for (const n of ['rong', 'cao']) $('#' + n).oninput = (e) => { sp[n] = Math.round(+e.target.value || 0); lamMoi(false) }
    const tai = (ten, chu, kieu_) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([chu], { type: kieu_ })); a.download = ten; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
    const ten = () => `${sp.ma}_${sp.rong}x${sp.cao}`
    $('#xuat').onclick = () => tai(ten() + '.json', JSON.stringify(P.chenfeng(sp, ra)), 'application/json')
    $('#cat').onclick = () => { const q = (v) => `"${String(v).replace(/"/g, '""')}"`; tai(ten() + '_bang-cat.csv', '\ufeff' + [['Tên', 'Dài', 'Rộng', 'Dày', 'Màu', 'Ghi chú', 'Số lượng'], ...P.bangCat(ra), [], ['Phụ kiện và đồ đặt ngoài'], ...ra.phu_kien.map((e) => [e.ten, '', '', '', '', e.ghi_chu, e.sl])].map((d) => d.map(q).join(',')).join('\r\n'), 'text/csv') }
    $('#ma').oninput = (e) => { sp.ten = e.target.value.replace(/[^\wÀ-ỹ -]/g, '').trim(); sp.ma = sp.ten || tenMoi(); luu() }
    $('#dong').onclick = () => an(true)
    $('#ve').hidden = !tc.ve; $('#xuat').classList.toggle('chinh', !tc.ve)
    let dangVe = false
    $('#ve').onclick = async () => {
      if (dangVe || ra.loi.length) return
      dangVe = true; an(false)
      try { await tc.ve(P.banVe(sp, ra), sp, ra) } catch (e) { mo() } finally { dangVe = false }
    }
    function an(bao) { if ($('.khung').hidden) return; $('.khung').hidden = true; if (bao && tc.dong) tc.dong() }
    const mo = chac(() => {
      P = root.MNCFPhoi.tao(tc.chuan()); if (!may.isConnected) document.body.append(may)
      sp.ma = sp.ten || tenMoi(); $('.khung').hidden = false; $('#ma').value = sp.ten || ''; $('#ma').placeholder = sp.ma; datGo(); lamMoi(); $('#dong').focus()
    })
    return { mo, an, dangMo: () => !$('.khung').hidden, lay: () => ({ sp, ra }), P: () => P }
  }
})(typeof self !== 'undefined' ? self : this);
