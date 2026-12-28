/*!
 * mncf-ui.js — bảng "Một Nhà · Vẽ tủ vào Chenfeng".
 * Chạy 2 chế độ: (1) bảng nổi trong trang Chenfeng (có nút "Vẽ vào Chenfeng"); (2) trang độc lập (chỉ xuất file JSON / bảng kê).
 */
(function (root) {
  'use strict';
  const Core = root.MNCFCore, Drv = root.MNCFDriver, Ph = root.MNCFPhong;
  if (!Core || typeof document === 'undefined') return;
  const LS_KEY = 'mncf.spec.v2', LS_KEY_CU = 'mncf.spec.v1', LS_WIDE = 'mncf.ui.wide', LS_CHU = 'mncf.ui.chu', LS_BAN = 'mncf.spec.ban', LS_PHONG = 'mncf.phong.v1', LS_MAU = 'mncf.mau.v1', LS_BEP = 'mncf.bep.v1';      // v1 = thông số lưu từ bản 1.0–1.2
  const BUOC_KEO = 5;      // kéo đợt bắt bước 5 mm; gõ số hoặc phím mũi tên thì chính xác tới 1 mm
  const TEN_KIEU = { nk_am: 'ngăn kéo âm', nk_trum: 'ngăn kéo trùm ngoài', suot: 'suốt treo', keo_pk: 'mặt kéo rổ' };
  /* ---- hình của từng loại ngăn kéo (bản 1.13): mặt cắt nhìn từ trước — 2 hồi tủ, hộp ngăn kéo, đáy, ray. Vẽ bằng SVG nên chạy cả ở trang độc lập / artifact (không tải ảnh ngoài).
   * Nhận dạng theo mã loại, tên mẫu Chenfeng hoặc tên loại: ray bi (ray kẹp hai bên hông) / ray âm (ray nằm dưới đáy) · đáy mỏng (lọt rãnh) / đáy dày · hông soi rãnh · chia ô · khung treo quần · Blum (thành kim loại) · khay bàn phím. */
  const dacDiemNK = x => { const t = `${x.ma || ''} ${x.ten_mau || ''} ${x.ten || ''}`; return {
    blum: /blum|百隆|骑马/i.test(t), am: /(^|[\s_])am_|托底|ray âm/i.test(t), day: /_day|厚底|đáy dày/i.test(t), ranh: /_ranh|侧开槽|soi rãnh/i.test(t),
    chia: /chia_o|格抽|chia ô/i.test(t), quan: /ke_quan|裤抽|quần/i.test(t), phim: /ban_phim|键盘|bàn phím/i.test(t), so: (/(16|18)\s*MM/i.exec(t) || /thành\s*(16|18)/i.exec(t) || /blum(16|18)/i.exec(t) || [])[1] || '' }; };
  function anhNganKeo(x) {
    const d = dacDiemNK(x || {}), S = 'stroke="currentColor" stroke-width="1.1"', G = 'fill="currentColor" fill-opacity=".13"', D = 'fill="currentColor" fill-opacity=".72"';
    let o = '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true" focusable="false">';
    o += `<rect x="3" y="3" width="5" height="54" ${G} ${S}/><rect x="88" y="3" width="5" height="54" ${G} ${S}/>`;      // 2 hồi / vách của khoang
    const rayBi = y => `<rect x="8.6" y="${y}" width="6" height="7" ${D}/><rect x="81.4" y="${y}" width="6" height="7" ${D}/>`;
    if (d.quan) {      // khung treo quần: khung + các thanh treo
      o += `<rect x="15" y="20" width="66" height="22" fill="none" ${S}/>`;
      for (let i = 0; i < 6; i++) o += `<line x1="${22 + i * 10.4}" y1="20" x2="${22 + i * 10.4}" y2="42" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`;
      o += rayBi(27.5);
    } else if (d.blum) {      // hộp ray Blum: thành kim loại mảnh, ray liền dưới thành
      const w = d.so === '18' ? 4.2 : 3.2;
      o += `<rect x="16" y="14" width="${w}" height="33" ${D}/><rect x="${80 - w}" y="14" width="${w}" height="33" ${D}/>`;
      o += `<rect x="${16 + w}" y="40" width="${64 - 2 * w}" height="5.5" ${G} ${S}/>`;
      o += `<rect x="9" y="47" width="13" height="4.5" ${D}/><rect x="74" y="47" width="13" height="4.5" ${D}/>`;
      if (d.so) o += `<text x="48" y="33" font-size="13" font-weight="700" text-anchor="middle" fill="currentColor">${d.so}</text>`;
    } else {
      const y0 = d.phim ? 35 : 13, yb = d.day ? 43 : 48;
      o += `<rect x="15" y="${y0}" width="5" height="${yb - y0}" ${G} ${S}/><rect x="76" y="${y0}" width="5" height="${yb - y0}" ${G} ${S}/>`;      // 2 hông hộp
      if (d.day) o += `<rect x="15" y="43" width="66" height="5.5" ${G} ${S}/>`;                                                                      // đáy dày: hông đứng trên đáy
      else o += `<rect x="18" y="43.2" width="60" height="2" ${D}/>`;                                                                                // đáy mỏng lọt rãnh
      if (d.ranh) o += `<path d="M15 ${yb - 6} h2.2 v3 h-2.2 M81 ${yb - 6} h-2.2 v3 h2.2" fill="none" stroke="currentColor" stroke-width="1.6"/>`; // rãnh ở hông cho ray âm
      if (d.chia) o += `<line x1="37" y1="${y0 + 5}" x2="37" y2="43" ${S}/><line x1="59" y1="${y0 + 5}" x2="59" y2="43" ${S}/><line x1="20" y1="${y0 + 5}" x2="76" y2="${y0 + 5}" ${S} stroke-dasharray="2.5 2"/>`;
      if (d.phim) o += `<rect x="28" y="36.5" width="40" height="5" rx="1" fill="none" ${S}/><path d="M32 39h32" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2.2 1.6"/>`;
      if (d.am) { const yr = d.day ? 49.6 : yb + 1.2; o += `<rect x="20.5" y="${yr}" width="12" height="4.2" ${D}/><rect x="63.5" y="${yr}" width="12" height="4.2" ${D}/>`; }  // ray âm: nằm dưới đáy
      else o += rayBi(d.phim ? 36.5 : 26);                                                                                                           // ray bi: kẹp hai bên hông
    }
    return o + '</svg>';
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const clone = o => JSON.parse(JSON.stringify(o));
  const esc = v => String(v === undefined || v === null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* Nút biểu tượng của chân bảng (bản 1.25 — anh Thanh 05/10/2026: "rối rắm quá khó sử dụng, các nút thành icon cho nó nhanh đi"):
   * hình + chú thích ngắn dưới hình; tên đầy đủ ở aria-label (trình đọc màn hình + dòng gợi ý khi rê chuột), lời giải thích dài ở title. */
  const HINH_NUT = {
    hoantac: '<path d="M9 7H5V3"/><path d="M5 7a8 8 0 1 1-1.5 7"/>',
    doloi: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5M8 10.5l2 2 3.5-4"/>',
    vuaman: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    cf3d: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    xuatvan: '<path d="M4 14v6h16v-6"/><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/>',
    tuong: '<path d="M3 4h18v16H3z"/><path d="M8 20V10h8v10M12 10v10"/>',
    chuot: '<path d="M6 3.5l11.5 8.6-5 1 2.9 5.9-2.2 1.1-2.9-5.9-4.3 3z"/>',
    hinh: '<rect x="5" y="7" width="14" height="10" stroke-dasharray="3 2.2"/><path d="M3.5 5.5h3v3h-3zM17.5 5.5h3v3h-3zM3.5 15.5h3v3h-3zM17.5 15.5h3v3h-3z"/>',
    capnhat: '<path d="M20 11a8 8 0 0 0-14.3-4.3L4 8.5M4 4v4.5h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.3L20 15.5M20 20v-4.5h-4.5"/>',
    them: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    sua: '<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z"/><path d="M14 6.5l3.5 3.5"/>',
    chuanhoa: '<path d="M4 20L15 9"/><path d="M14.5 3.5v3M13 5h3M19.5 9v3M18 10.5h3M19 3.5v2M18 4.5h2"/>',
    json: '<path d="M9 4c-2 0-3 1-3 3v2c0 1.5-1 2.5-2.5 3 1.5.5 2.5 1.5 2.5 3v2c0 2 1 3 3 3"/><path d="M15 4c2 0 3 1 3 3v2c0 1.5 1 2.5 2.5 3-1.5.5-2.5 1.5-2.5 3v2c0 2-1 3-3 3"/>',
    csv: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M3.5 10h17M3.5 14.5h17M9.5 5v14M15 5v14"/>',
    luu: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
    // (1.34) bộ bếp: chỗ đặt dãy (góc thước), vẽ tiếp
    cho: '<path d="M4 20V4M4 20h16"/><path d="M8 16h3M8 12h3M8 8h3"/><circle cx="4" cy="20" r="1.6"/>',
    tiep: '<path d="M5 5l7 7-7 7M12 5l7 7-7 7"/>',
    // (1.42.0) nạp bản vẽ CAD: khung tờ + đường kích thước
    cad: '<rect x="5" y="3.5" width="14" height="12" rx="1"/><path d="M9 3.5v12M5 9h4M3.5 19.5h17M3.5 17.5v4M20.5 17.5v4"/>',
    mo: '<path d="M3.5 7.5V18A1.5 1.5 0 0 0 5 19.5h14a1.5 1.5 0 0 0 1.5-1.5V9.5A1.5 1.5 0 0 0 19 8h-7l-2-2.5H5A1.5 1.5 0 0 0 3.5 7z"/>',
    // (1.36) vẽ cả nhà: hai phòng chung một tường
    nha: '<path d="M3 5h18v14H3z"/><path d="M12 5v6M12 15v4"/>',
  };
  const nutIC = (act, hinh, chu, ten, tip, them) => `<button class="ic" data-act="${act}" aria-label="${esc(ten)}" title="${esc(tip || ten)}"${them || ''}><svg viewBox="0 0 24 24" aria-hidden="true">${HINH_NUT[hinh] || ''}</svg><span class="nh">${esc(chu)}</span></button>`;
  const fmt = v => (typeof v === 'number' ? String(Math.round(v * 100) / 100) : (v === undefined || v === null ? '' : String(v)));
  const hien = v => fmt(v).replace('.', ',');      // số để ĐỌC (dấu phẩy thập phân); số trong ô nhập vẫn dùng fmt (dấu chấm) vì dấu phẩy ở đó là dấu ngăn cách
  const getP = (o, path) => path.split('.').reduce((a, k) => (a === undefined || a === null ? a : a[k]), o);
  const setP = (o, path, v) => { const ks = path.split('.'); let a = o; for (let i = 0; i < ks.length - 1; i++) { if (typeof a[ks[i]] !== 'object' || a[ks[i]] === null) a[ks[i]] = {}; a = a[ks[i]]; } a[ks[ks.length - 1]] = v; };

  const store = {
    // → { spec, doi }: doi = những chỗ đã đổi khi nâng thông số lưu từ bản cũ lên chuẩn xưởng hiện tại (để báo cho người dùng)
    load() {
      try {
        const t = root.localStorage.getItem(LS_KEY); if (t) return Core.nangCap(JSON.parse(t), root.localStorage.getItem(LS_BAN) || '1.5.0');   // chưa có dấu phiên bản = lưu từ bản 1.3–1.5.0
        const cu = root.localStorage.getItem(LS_KEY_CU); if (cu) return Core.nangCap(JSON.parse(cu), '1.2.0');
      } catch (e) { /* không đọc được thì dùng tủ mẫu */ }
      return { spec: null, doi: [] };
    },
    save(s) { try { root.localStorage.setItem(LS_KEY, JSON.stringify(s)); root.localStorage.setItem(LS_BAN, Core.VERSION); } catch (e) { /* không lưu được thì thôi */ } },
  };

  // Thông số của từng tủ ĐÃ VẼ (bản 1.6): khoá = mã ghi trên các tấm của tủ đó. Lưu trong trình duyệt của máy này; giữ 300 tủ gần nhất.
  const LS_TU = 'mncf.tu.';
  const khoTu = {
    get(id) { try { const t = root.localStorage.getItem(LS_TU + id); return t ? JSON.parse(t) : null; } catch (e) { return null; } },
    save(id, spec) {
      try {
        root.localStorage.setItem(LS_TU + id, JSON.stringify({ spec, ban: Core.VERSION, luc: Date.now() }));
        const ks = []; for (let i = 0; i < root.localStorage.length; i++) { const k = root.localStorage.key(i); if (k && k.indexOf(LS_TU) === 0) ks.push(k); }
        if (ks.length > 300) {
          const co = ks.map(k => { let luc = 0; try { luc = JSON.parse(root.localStorage.getItem(k)).luc || 0; } catch (e) { /* bỏ qua */ } return { k, luc }; }).sort((x, y) => x.luc - y.luc);
          for (const x of co.slice(0, ks.length - 300)) root.localStorage.removeItem(x.k);
        }
      } catch (e) { /* không lưu được thì thôi */ }
    },
  };
  // (vòng soát 1.40.2) thông số LÚC VẼ của tủ đã lưu (null = máy này không có): specDaVe theo bản đã vẽ — dò / gỡ tủ cũ phải dựng đúng hình lúc vẽ
  const specTuDaVe = id => { const l = khoTu.get(id); if (!l || !l.spec) return null; try { return Core.normalize(Core.specDaVe(l.spec, l.ban)); } catch (e) { return l.spec; } };
  // (1.33) đổ màu cần biết tấm thuộc tủ chậu nào (giữ ván chống ẩm của thùng) — kể cả tủ vẽ từ phiên trước: đọc thông số đã lưu của tủ theo mã trên tấm
  if (Drv) { try { Drv.specTuLuu = specTuDaVe; } catch (e) { /* bỏ qua */ } }

  // Màu và chữ: mỗi biến lấy giá trị của trang (--mn-*, do bản trang độc lập / artifact khai báo theo giao diện sáng–tối) nếu có,
  // còn không (bảng nổi trong Chenfeng) thì dùng giá trị sáng mặc định ghi ngay đây.
  const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.mn{--bg:var(--mn-bg,#f4f6f2);--card:var(--mn-card,#ffffff);--ink:var(--mn-ink,#1b2420);--muted:var(--mn-muted,#5d6861);--line:var(--mn-line,#cdd4ca);
  --accent:var(--mn-accent,#1c5fb8);--accent-ink:var(--mn-accent-ink,#ffffff);--head:var(--mn-head,#1c2530);--head-ink:var(--mn-head-ink,#e8edf2);--head-dim:var(--mn-head-dim,#a5b4c3);
  --field:var(--mn-field,#ffffff);--foot:var(--mn-foot,#e6eae3);--hover:var(--mn-hover,#e3ebf6);--sheet:var(--mn-sheet,#fbfbf8);--ph:var(--mn-ph,#9aa39c);
  --ok:var(--mn-ok,#17603f);--ok-bg:var(--mn-ok-bg,#dff2e6);--ok-line:var(--mn-ok-line,#2f9e6e);
  --err:var(--mn-err,#8d1f14);--err-bg:var(--mn-err-bg,#fde7e4);--err-line:var(--mn-err-line,#d9402b);
  --warn:var(--mn-warn,#6e4b00);--warn-bg:var(--mn-warn-bg,#fff2cf);--warn-line:var(--mn-warn-line,#e0a100);
  --note:var(--mn-note,#1d4f66);--note-bg:var(--mn-note-bg,#e2eef4);--note-line:var(--mn-note-line,#3b86a8);
  --font:var(--mn-font,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif);--font-data:var(--mn-font-data,var(--font));
  font:13px/1.45 var(--font);color:var(--ink)}
.panel{position:fixed;top:10px;right:10px;bottom:10px;width:560px;max-width:calc(100vw - 20px);display:flex;flex-direction:column;background:var(--bg);border-radius:12px;box-shadow:0 18px 50px rgba(0,0,0,.5);border:1px solid rgba(0,0,0,.25);overflow:hidden;z-index:2147483000}
.panel[hidden],.launch[hidden],.chip[hidden]{display:none}
.chipthoi{flex:0 0 auto;border:1px solid rgba(255,255,255,.5);background:transparent;color:inherit;border-radius:999px;padding:3px 12px;font:600 12.5px var(--font);cursor:pointer}.chipthoi:hover{background:rgba(255,255,255,.15)}.chipthoi[hidden]{display:none}
.manche{position:fixed;inset:0;background:rgba(12,18,15,.52);z-index:2147482999}
.manche[hidden]{display:none}
/* nút riêng của hộp: ẩn khi không mở hộp. Phải viết NẶNG hơn luật .frow (display:flex) ở dưới — hàng nút mang cả hai lớp; bản 1.23 chỉ viết .dlgnut nên bị đè, nút của hộp nằm lẫn dưới chân bảng */
.dlgtieu,footer>.dlgnut{display:none}
header{background:var(--head);color:var(--head-ink);padding:9px 10px 0 12px}
.hrow{display:flex;align-items:center;gap:8px}
.brand{font-weight:700;font-size:14px;letter-spacing:.01em;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.brand span{font-weight:400;color:var(--head-dim)}
.ibtn{background:transparent;border:0;color:inherit;font:inherit;cursor:pointer;padding:4px 8px;border-radius:7px;opacity:.85}
.ibtn:hover{background:rgba(255,255,255,.12);opacity:1}
.tabs{display:flex;gap:1px;margin-top:7px;flex-wrap:wrap}
.tab{background:transparent;border:0;color:var(--head-dim);font:inherit;padding:7px 4px;border-radius:8px 8px 0 0;cursor:pointer;white-space:nowrap;flex:1 1 auto;text-align:center}
.panel.wide .tab,.mn.page .tab{padding:7px 12px;flex:0 0 auto}
.tab:hover{color:var(--head-ink)}
.tab.on{background:var(--bg);color:var(--ink);font-weight:650}
/* (bản 1.27) thẻ ít dùng nằm ở hàng thẻ phụ, mở bằng nút ⚙ */
.tab.them{flex:0 0 auto;padding:6px 11px;font-size:15px;line-height:1.1}
.tabs2{margin-top:2px;padding-top:2px;border-top:1px solid rgba(255,255,255,.16)}
.tabs2[hidden]{display:none}
.tab.viec{flex:0 0 auto;text-decoration:underline dotted;text-underline-offset:3px}
.ibtn.chu{font-weight:700;min-width:26px;margin-left:auto}
.ibtn.chu[aria-pressed="true"]{background:rgba(255,255,255,.2);opacity:1}
/* (bản 1.27) ÍT CHỮ — mặc định: ẩn chữ hướng dẫn (.hint trừ dòng trạng thái .hint.tt; mảnh chữ .hdc), chú giải màu, dòng mô tả tủ (thẻ Hướng dẫn viết bằng .sum nên vẫn hiện đủ); dòng báo dài (không chứa nút) thu còn 2 dòng, bấm vào thì xổ hết */
.panel.itchu .hint:not(.tt),.panel.itchu .hdc,.panel.itchu .legend,.panel.itchu [data-pane="tu"] .sum{display:none}
.panel.itchu .edbar:not(:has(> :not(.hint))){display:none}
.panel.itchu .msg:not(.mo):not(:has(button)){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;cursor:pointer;padding-bottom:0;border-bottom:7px solid transparent}      /* đệm dưới làm bằng viền trong suốt: dòng thứ ba không ló ra trong phần đệm */
.panel.itchu .msg.err:not(.mo):not(:has(button)){-webkit-line-clamp:3}
.panel.itchu .msg.mo{cursor:pointer}
.body{flex:1;overflow:auto;padding:12px;overscroll-behavior:contain}
.pane[hidden]{display:none}
fieldset{border:0;padding:0;margin:0 0 12px;min-width:0}
legend{padding:0;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);margin-bottom:6px}
.g{display:grid;gap:8px;align-items:end}
.g2{grid-template-columns:repeat(2,minmax(0,1fr))}.g3{grid-template-columns:repeat(3,minmax(0,1fr))}.g4{grid-template-columns:repeat(4,minmax(0,1fr))}.g5{grid-template-columns:repeat(5,minmax(0,1fr))}
label{display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--muted);min-width:0}
label.row{flex-direction:row;align-items:center;gap:7px;font-size:12.5px;color:var(--ink)}
input,select{font:13px var(--font-data);padding:5px 7px;border:1px solid var(--line);border-radius:7px;background:var(--field);color:var(--ink);min-width:0;width:100%;height:30px}
select,input[data-text]{font-family:var(--font)}
input[type=checkbox]{width:16px;height:16px;padding:0;accent-color:var(--accent)}
input:focus-visible,select:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
input::placeholder{color:var(--ph)}
.bay{border:1px solid var(--line);border-radius:10px;padding:9px 9px 10px;margin-bottom:8px;background:var(--card)}
.bayh{display:flex;align-items:center;gap:8px;margin-bottom:7px}
.bayh b{font-size:13px}.bayh .w{color:var(--muted);font-size:12px;flex:1;font-variant-numeric:tabular-nums}
.x{border:0;background:transparent;color:var(--muted);cursor:pointer;font-size:14px;padding:2px 6px;border-radius:6px}
.x:hover{background:var(--err-bg);color:var(--err)}
.bay .g{margin-bottom:7px}.bay .g:last-child{margin-bottom:0}
.blhang{display:flex;align-items:center;gap:5px;margin:-2px 0 7px;font-size:12px;color:var(--muted)}.blhang[hidden]{display:none}.blhang b{min-width:2.2em;text-align:center;color:var(--ink);font-variant-numeric:tabular-nums}.blhang .sec{padding:2px 9px;min-width:28px}
.sec{background:var(--field);border:1px solid var(--line);border-radius:8px;padding:6px 10px;cursor:pointer;color:var(--ink);font:inherit}
.sec:hover{border-color:var(--accent);background:var(--hover)}
.view{background:var(--sheet);border:1px solid var(--line);border-radius:10px;padding:6px;margin-bottom:8px;text-align:center;outline:none;user-select:none;-webkit-user-select:none}
.view:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.view svg{display:block;margin:0 auto;max-width:100%;height:auto}
.view [data-dot]:hover{fill-opacity:.3}
.view [data-o]:hover{fill-opacity:.08}
.view.keo{cursor:ns-resize}
.view.keov{cursor:ew-resize}
.view.themvach [data-o],.view.themvach svg{cursor:col-resize !important}
.sec.mini.on{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:650}
.edbar,.edprobe{border:1px solid var(--line);border-radius:10px;background:var(--card);padding:8px 10px;margin-bottom:10px;display:flex;flex-direction:column;gap:7px}
.edbar .hint{margin:0}
.edprobe{position:absolute;left:0;right:0;top:0;visibility:hidden;pointer-events:none;margin:0}
.edh{font-size:12.5px;color:var(--ink);font-variant-numeric:tabular-nums}
.seg{display:grid;grid-template-columns:1fr 1fr;gap:4px}
.seg.seg4{grid-template-columns:repeat(4,1fr)}.seg4 .segb{padding:6px 4px;overflow:hidden;text-overflow:ellipsis}
.segb{background:var(--field);border:1px solid var(--line);border-radius:7px;padding:6px 9px;font:inherit;color:var(--ink);cursor:pointer;white-space:nowrap}
.segb:hover{border-color:var(--accent);background:var(--hover)}
.segb.on{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:650}
.edrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.edrow label{flex-direction:row;align-items:center;gap:6px;font-size:12.5px;color:var(--ink)}
.edrow input{width:84px}
.edrow select{width:auto;min-width:150px;max-width:100%}
.lkr{border:1px solid var(--line);border-radius:8px;background:var(--card);padding:7px 8px;margin-bottom:6px;display:grid;grid-template-columns:minmax(0,1fr) 104px 28px;grid-template-areas:"ten ten x" "ts id id" "md md md";gap:6px 8px;align-items:end}
.lkr .lkt{grid-area:ten}.lkr .lkp{grid-area:ts}.lkr .lki{grid-area:id}.lkr .x{grid-area:x;align-self:center;justify-self:end}
.lkr .lkm{grid-area:md;font-size:11.5px;color:var(--muted);display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.lkr .lkm label{flex-direction:row;align-items:center;gap:5px;font-size:12px;color:var(--ink);white-space:nowrap}
.noi{white-space:pre-line}
.edbar{position:relative}
.lanh{padding:1px 5px;line-height:0;display:inline-flex;align-items:center;gap:5px}
.lanh svg{width:54px;height:34px}
.lanh span{font-size:11.5px;line-height:1.2}
.lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px;margin-bottom:8px}
.ltile{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 4px;border:1px solid var(--line);border-radius:8px;background:var(--field);color:var(--ink);font:inherit;font-size:11.5px;line-height:1.25;text-align:center;cursor:pointer}
.ltile:hover{border-color:var(--accent);background:var(--hover)}
.ltile.on{outline:2px solid var(--accent);outline-offset:-2px;background:var(--hover);font-weight:650}
.ltile svg{width:84px;height:52px;flex:none}
.lpop{position:absolute;left:0;right:0;bottom:calc(100% + 6px);z-index:6;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 8px 0;box-shadow:0 6px 24px rgba(0,0,0,.28);max-height:56vh;overflow:auto}
.lpop .edh{margin-bottom:6px}
.lkr .lka{color:var(--ink);line-height:0}.lkr .lka svg{width:60px;height:38px}
.cnt{display:inline-flex;align-items:center;gap:6px;font-size:12.5px}
.cnt .sec{min-width:32px;padding:4px 0;text-align:center;font-weight:700}
.cnt output{min-width:22px;text-align:center;font:700 14px var(--font-data)}
.noi{font-size:12px;color:var(--muted);margin-top:6px}
.vtools{display:flex;gap:12px;align-items:center;margin:0 2px 6px;flex-wrap:wrap}
.sec.mini{padding:2px 9px;font-size:12px}
.sec:disabled{opacity:.45;cursor:default;border-color:var(--line);background:var(--field)}
.legend{display:flex;gap:10px;flex-wrap:wrap;font-size:11.5px;color:var(--muted);margin:-4px 2px 10px}
.legend i{display:inline-block;width:11px;height:11px;border-radius:2px;margin-right:4px;vertical-align:-1px;border:1px solid rgba(0,0,0,.35)}
.msg{border-radius:8px;padding:7px 9px;margin-bottom:6px;font-size:12.5px;border-left:3px solid}
.msg.err{background:var(--err-bg);color:var(--err);border-color:var(--err-line)}
.msg.warn{background:var(--warn-bg);color:var(--warn);border-color:var(--warn-line)}
.msg.note{background:var(--note-bg);color:var(--note);border-color:var(--note-line)}
.msg.xam{background:var(--card);color:var(--muted);border-color:var(--line)}
/* (1.42.0) nạp bản vẽ CAD: danh sách mặt đứng + chi tiết mục đang nạp, trong dòng chảy dưới Thư viện */
.cad{margin:8px 0 0;border:1px solid var(--line);border-radius:8px;background:var(--card);padding:6px 8px;min-width:0}.cad[hidden]{display:none}
.cadh{display:flex;gap:8px;align-items:center;min-width:0;margin-bottom:4px}.cadh b{flex:0 0 auto;font-size:13px}.cadf{flex:1;min-width:0;font-size:12px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cadh .ibtn{flex:0 0 auto}
.cadds{display:flex;flex-direction:column;gap:3px;max-height:220px;overflow-y:auto;margin:0 0 4px}
.cadmuc{display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;min-width:0;width:100%;padding:4px 8px;border:1px solid var(--line);border-radius:6px;background:var(--field);color:var(--ink);font:inherit;font-size:12.5px;cursor:pointer}.cadmuc:hover{border-color:var(--accent);background:var(--hover)}.cadmuc[aria-pressed="true"]{outline:2px solid var(--accent);outline-offset:-2px;font-weight:650}.cadmuc.chi{color:var(--muted)}
.cadmuc .t{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cadmuc .s{font-size:11.5px;color:var(--muted);font-weight:400}.cadmuc i{font-style:normal}.cadmuc i.e{color:var(--err)}.cadmuc i.w{color:var(--warn)}
.cadct{border-top:1px solid var(--line);padding-top:6px;margin-top:4px;min-width:0}.cadnhom{margin:4px 0}.cadnhom>.hint{margin:0 0 3px}
.cadhinh{display:flex;flex-direction:column;align-items:center;gap:2px;margin:0 0 6px}.cadsvg{display:block;width:100%;max-width:340px;max-height:220px;background:var(--field);border:1px solid var(--line);border-radius:6px}
.cadsvg rect{fill:none;stroke:var(--muted);stroke-width:1;vector-effect:non-scaling-stroke}.cadsvg rect.t{fill:#d9c39a;fill-opacity:.55;stroke:#8a6a35}.cadsvg text{fill:var(--ink);opacity:.75}.cadsvg circle{fill:none;stroke-width:2;vector-effect:non-scaling-stroke}.cadsvg circle.e{stroke:var(--err)}.cadsvg circle.w{stroke:var(--warn)}
.cadxam{font-size:12px;margin:4px 0 0}.cadxam summary{cursor:pointer;color:var(--muted);padding:3px 0;min-height:26px}
.msg.ok{background:var(--ok-bg);color:var(--ok);border-color:var(--ok-line);font-weight:600}
/* phiếu kiểm (bản 1.20): mục nào bảng đã tự kiểm, kết quả từng mục */
.phieu{font-size:12.5px;margin:0 0 8px;border:1px solid var(--line);border-radius:8px;background:var(--card)}
.phieu:empty{display:none}.phieu[hidden]{display:none}
.tk{color:#2e7d43}.tk.xau{color:#b4630a;border-color:#e1b46a}
.phieu summary{cursor:pointer;padding:6px 9px;min-height:30px;color:var(--ink)}
.phieu ul{list-style:none;margin:0;padding:0 9px 8px}
.solieu{font-size:12.5px;margin:0 0 8px}.solieu>summary{cursor:pointer;color:var(--muted);padding:4px 0}
.phieu details.muc{display:inline-block;width:100%}.phieu details.muc summary,.phieu .gomdat>summary{cursor:pointer;min-height:0;padding:0}
.phieu .tin p{margin:2px 0 2px 2px;font-size:12px;color:var(--muted)}.phieu .gomdat{padding:0 9px 6px}.phieu .gomdat>summary{color:#2e7d43}
.phieu li{display:flex;gap:6px;align-items:baseline;padding:1px 0;color:var(--ink)}
.phieu .ky{flex:none;width:14px;text-align:center;font-weight:700}
.phieu li.dat .ky{color:var(--ok)}.phieu li.luu_y .ky{color:var(--warn)}.phieu li.loi .ky{color:var(--err)}.phieu li.chua,.phieu .so{color:var(--muted)}
.phieu li.loi{color:var(--err)}
.phieu h4{margin:6px 9px 2px;font-size:11.5px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
.phieu .gc{margin:0;padding:0 9px 6px;color:var(--muted);font-size:12px}
.dlsx{margin-top:14px;padding-top:10px;border-top:1px solid var(--line)}
.dlsx .frow{align-items:center;margin-bottom:8px}
.dlsx .hint{margin:0;flex:1 1 180px}
.xvan{margin-top:14px;padding-top:10px;border-top:1px solid var(--line)}
.xvan .frow{align-items:center;margin-bottom:8px}
.xvan .hint{margin:0;flex:1 1 180px}
.xvan:empty,.dlsx:empty{display:none}
.sum{margin:0 0 10px;padding:0 0 0 16px;color:var(--ink);font-size:12.5px}
.sum li{margin-bottom:2px}
.hint{color:var(--muted);font-size:12px;margin:0 0 8px}
code{font-family:var(--font-data);font-size:.95em;background:var(--foot);padding:0 4px;border-radius:4px}
footer{border-top:1px solid var(--line);padding:10px 12px;background:var(--foot);display:flex;flex-direction:column;gap:8px;position:relative}
.pri{background:var(--accent);color:var(--accent-ink);font:700 14px var(--font);padding:10px 14px;border:0;border-radius:9px;cursor:pointer}
.pri:hover{filter:brightness(1.1)}.pri:disabled{opacity:.45;cursor:not-allowed;filter:none}
.frow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.frow .sec{flex:1 1 auto;text-align:center}
.at{display:flex;flex-direction:row;align-items:center;gap:6px;font-size:12px;color:var(--ink);white-space:nowrap}
.at input[type=text]{width:64px;height:26px}
.status{font-size:12.5px;color:var(--note);min-height:18px}
.tunoi{font-size:12.5px;color:var(--ok);background:var(--ok-bg);border:1px solid var(--ok-line);border-radius:8px;padding:6px 9px;display:flex;gap:8px;align-items:center;justify-content:space-between}
.tunoi[hidden]{display:none}
.hinhcho{font-size:12.5px;color:var(--ink,inherit);background:var(--warn-bg,#fff7e6);border:1px solid var(--warn-line,#e6c98a);border-radius:8px;padding:6px 9px;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.hinhcho[hidden]{display:none}
/* chân bảng gọn (bản 1.25): một nút chữ lớn + các nút biểu tượng có chú thích ngắn; rê chuột / đưa con trỏ vào nút thì dòng .goiy nói nút đó làm gì */
.ic{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;flex:0 0 auto;min-width:46px;height:44px;padding:3px 6px;background:var(--field);border:1px solid var(--line);border-radius:9px;color:var(--ink);cursor:pointer;font:inherit}
.ic svg{width:20px;height:20px;display:block;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.ic .nh{font-size:10px;line-height:1.15;color:var(--muted);white-space:nowrap;pointer-events:none}
.ic:hover:not(:disabled){background:var(--hover);border-color:var(--accent)}
.ic:hover:not(:disabled) .nh{color:var(--ink)}
.ic:disabled{opacity:.42;cursor:not-allowed}
.ic[hidden],.themnut[hidden]{display:none}
.themnut{display:flex;flex-direction:column;gap:6px}
.ic:focus-visible,.pri:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.vehang{flex-wrap:nowrap;gap:6px}
.vehang .pri{flex:1 1 auto;min-width:0;height:44px;padding:0 14px}
/* (bản 1.28) đang nối với tủ đã vẽ: "Cập nhật tủ X" thành nút chính, nút vẽ thu nhỏ thành "Tủ mới" */
.vehang.noi [data-act="redraw"]{order:-2;flex:1 1 auto;flex-direction:row;gap:8px;background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
.vehang.noi [data-act="redraw"] .nh{font:700 14px var(--font);color:var(--accent-ink)}
.vehang.noi [data-act="redraw"]:hover:not(:disabled) .nh{color:var(--accent-ink)}
.vehang.noi .thoi{order:-1;flex:0 0 auto;height:44px;padding:0 9px;font-size:12px}
.vehang.noi .pri[data-act="draw"]{flex:0 0 auto;font-size:11.5px;padding:0 9px;background:var(--field);color:var(--ink);border:1px solid var(--line)}
.thoi[hidden]{display:none}
.tb{gap:6px}
.tb .ngan{flex:1 1 6px;min-width:0}
.goiy{position:absolute;left:12px;right:12px;top:10px;min-height:18px;font-size:11.5px;line-height:18px;color:var(--muted);background:var(--foot);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
.goiy:empty{display:none}      /* (bản 1.28) gợi ý hiện đè tạm lên dòng trạng thái khi rê chuột — không giữ một hàng trống riêng */
.datrow{align-items:center;gap:10px}
.datrow .chk{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;white-space:nowrap;cursor:pointer}
.hinhcho button{font:inherit;font-size:12px;background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:2px 4px;min-height:28px}
.tunoi button{font:inherit;font-size:12px;background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:2px 4px;min-height:28px}
.launch{position:fixed;right:16px;bottom:92px;height:44px;padding:0 16px;border-radius:22px;background:var(--accent);color:var(--accent-ink);font:700 13px var(--font);border:0;box-shadow:0 8px 22px rgba(0,0,0,.45);cursor:pointer;z-index:2147483000}
.chip{position:fixed;top:132px;display:flex;align-items:center;gap:12px;left:50%;transform:translateX(-50%);background:var(--head);color:var(--head-ink);padding:9px 16px;border-radius:999px;box-shadow:0 8px 22px rgba(0,0,0,.45);z-index:2147483001;font-size:13px;max-width:80vw}
table{border-collapse:collapse;width:100%;font-size:12px}
td,th{padding:3px 6px;border-bottom:1px solid var(--line);text-align:left}
td.n,th.n{text-align:right;font-variant-numeric:tabular-nums;font-family:var(--font-data)}
/* thẻ Phòng */
.prow{display:grid;gap:6px;align-items:end;margin-bottom:6px;grid-template-columns:52px minmax(0,1fr) minmax(0,1.25fr) 28px}
.panel[data-tabon="phong"] footer>:not(.status):not(.phonghang):not(.goiy){display:none}
footer>.phonghang{display:none}.panel[data-tabon="phong"] footer>.phonghang{display:flex}      /* (bản 1.28) nút Vẽ phòng luôn thấy ở chân bảng */
.pkq:empty{display:none}
/* thẻ Kho mẫu + khung đặt mẫu kho + chia ô trên mặt đứng (bản 1.19) */
.panel[data-tabon="kho"] footer>:not(.status){display:none}
/* (bản 1.28) thẻ Kết quả: chân bảng là hàng việc làm tiếp (Hoàn tác · Dò lại · Vừa màn · Chenfeng 3D · Xuất ván) thay cho hàng vẽ tủ */
footer>.kqhang{display:none}
.panel[data-tabon="kq"] footer>:not(.status):not(.kqhang):not(.goiy){display:none}
.panel[data-tabon="kq"] footer>.kqhang{display:flex;flex-wrap:nowrap;gap:6px}.kqhang .ic{flex:1 1 0}
.knhom,.kcon{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
.knhom:empty,.kcon:empty{display:none}
.kcon{margin-top:8px;margin-bottom:0}
.knut{padding:3px 10px;border:1px solid var(--line);border-radius:999px;background:var(--field);color:var(--ink);font:inherit;font-size:12px;cursor:pointer;min-height:28px}
.knut:hover{border-color:var(--accent);background:var(--hover)}
.knut.on{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:650}
.kluoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin:8px 0;min-height:48px}
.kluoi .hint{grid-column:1/-1;margin:6px 0}
.kmc{display:flex;flex-direction:column;gap:3px;padding:5px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink);font:inherit;font-size:11.5px;line-height:1.25;text-align:center;cursor:pointer;min-width:0}
.kmc:hover{border-color:var(--accent);background:var(--hover)}
.kmc.on{outline:2px solid var(--accent);outline-offset:-2px;background:var(--hover)}
.kmc img{width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff;border-radius:6px;display:block}
.kmc b{font-weight:600;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.kmc small{color:var(--muted);font-variant-numeric:tabular-nums}
.ktrang{justify-content:center;font-size:12.5px;gap:10px}
.ktrang:empty{display:none}
.knhom .knut[data-so]::after{content:attr(data-so);margin-left:5px;opacity:.65;font-size:11px;font-weight:400}
.kxep{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin:8px 0}
.kxep[hidden]{display:none}
.kxep label{flex:1 1 150px}
.kxep .sec{flex:1 1 180px}
.ktrang .sec{flex:0 0 auto;min-width:44px}
.kmau{display:flex;gap:10px;align-items:center;margin-bottom:8px;font-size:12.5px;min-width:0}
.kmau img{width:84px;height:84px;object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:8px;flex:none}
.kmau div{min-width:0;overflow-wrap:anywhere}
.khochon{font-size:12.5px;background:var(--note-bg);color:var(--note);border:1px solid var(--note-line);border-radius:8px;padding:6px 9px;margin-bottom:8px;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.khochon[hidden]{display:none}
.khochon button{font:inherit;font-size:12px;background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:2px 4px;min-height:28px}
.kopt{display:flex;flex-direction:row;align-items:center;gap:6px;font-size:12.5px;color:var(--ink);margin-top:6px;cursor:pointer}
.pcard .kkho{display:flex;gap:8px;align-items:center;margin:0 0 7px;font-size:12.5px;min-width:0}
.pcard .kkho img{width:54px;height:54px;object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:6px;flex:none}
.pcard .kkho div{min-width:0;overflow-wrap:anywhere}
.pcard .kchia{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px;font-size:12px;color:var(--muted)}
.pcard .kchia select{width:auto;min-width:54px;height:28px}
.pcard .kchia .sec{flex:0 0 auto}
.pmdnut{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 8px;font-size:12px;color:var(--muted)}
.pmdnut .sec{flex:0 0 auto}
.pmdnut .sec[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.pmd.ve svg{cursor:crosshair;touch-action:none}
.pmd.ve [data-khung],.pmd.ve [data-sua]{pointer-events:none}
.pmd:focus{outline:none}
.kpop{position:relative;scroll-margin:10px;border:1px solid var(--accent);border-radius:10px;background:var(--card);padding:9px 10px 10px;margin:0 0 9px;box-shadow:0 4px 14px rgba(0,0,0,.13)}
.kpop:focus{outline:none}
.kpop::before{content:"";position:absolute;top:-7px;left:var(--mui,28px);width:12px;height:12px;margin-left:-6px;background:var(--card);border-left:1px solid var(--accent);border-top:1px solid var(--accent);transform:rotate(45deg)}
.kpop .kph,.pghep .kph{display:flex;align-items:baseline;gap:8px;margin-bottom:7px}
.kpop .kph b,.pghep .kph b{font-size:13.5px}.pghep .kph b{flex:1}
.kpop .kph span{flex:1;min-width:0;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
.kpop .seg{margin-bottom:8px}
.kpop label{display:block;margin-bottom:8px}
.kpop .frow .pri{flex:2 1 auto}
.kpop .kkho{display:flex;gap:8px;align-items:center;margin:0 0 8px;font-size:12.5px;min-width:0}
.kpop .kkho img{width:54px;height:54px;object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:6px;flex:none}
.kpop .kkho div{min-width:0;overflow-wrap:anywhere}
.pmd svg{user-select:none;-webkit-user-select:none}
.pmd [data-khung]{touch-action:none}
.pmd.kc-move svg [data-khung]{cursor:grab!important}
.pmd.kc-ew svg,.pmd.kc-ew svg *{cursor:ew-resize!important}
.pmd.kc-ns svg,.pmd.kc-ns svg *{cursor:ns-resize!important}
.pmd.kc-nwse svg,.pmd.kc-nwse svg *{cursor:nwse-resize!important}
.pmd.kc-nesw svg,.pmd.kc-nesw svg *{cursor:nesw-resize!important}
.pmd.keo.kc-move svg,.pmd.keo.kc-move svg *{cursor:grabbing!important}
.prow~.prow label{font-size:0;gap:0}
.drow{display:grid;gap:6px;align-items:end;margin-bottom:6px;grid-template-columns:minmax(0,1.3fr) 54px minmax(0,1fr) minmax(0,1fr) 28px}
.drow~.drow>label{font-size:0;gap:0}
.pcrow{display:grid;gap:6px;align-items:end;margin-bottom:8px;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) minmax(0,.9fr) minmax(0,.9fr) 28px}
.pcrow>.pcmo{grid-column:1/5;grid-row:2}.pcrow>.x{grid-column:5;grid-row:1}
.drow .dkhac{grid-column:1/-1;display:grid;gap:6px;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr)}
.dnhom{margin-bottom:4px}.dnhom:empty{display:none}
.pcard{border:1px solid var(--line);border-radius:10px;padding:8px 9px;margin-bottom:8px;background:var(--card)}
.pcard.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.pcard .g{margin-bottom:6px}
.pcard .ph{display:flex;align-items:center;gap:8px;margin-bottom:6px}.pcard .ph b{flex:1;font-size:13px}
.pcard .kinfo{font-size:12px;color:var(--muted);margin:2px 0 7px;font-variant-numeric:tabular-nums}
.nhahang{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 8px}.nhahang select{flex:0 1 190px;min-width:0}
.pchip{font:inherit;font-size:12.5px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:4px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:5px}
.pchip.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent);font-weight:700}.pchip .ve,.pchip .lech{width:7px;height:7px;border-radius:50%;background:#2e8b57;display:inline-block}.pchip .lech{background:#d9822b}
.nhathem,.pghep{border:1px solid var(--line);border-radius:10px;padding:8px 9px;margin:0 0 10px;background:var(--card)}.nhathem[hidden],.pghep[hidden]{display:none}
.nhathem .frow,.pghep .frow{margin-top:6px}.pghep .g{margin-bottom:6px}
.pnha{margin-bottom:6px}.pnha:empty{display:none}.pnha [data-phong]:hover polygon{stroke-opacity:.7}
.pfile[hidden]{display:none}.panh{margin-bottom:8px}.panh .drop{display:inline-block;width:auto;padding:6px 12px;border-style:dashed}
.pdo{border:1px solid var(--line);border-radius:8px;background:var(--card);margin:0 0 10px;padding:0 9px}.pdo>summary{cursor:pointer;padding:7px 0;font-weight:700;font-size:12px;color:var(--muted)}.pdo[open]>summary{padding-bottom:4px}
.drop{border:1.5px dashed var(--line);border-radius:10px;padding:10px;text-align:center;color:var(--muted);font:inherit;font-size:12.5px;background:var(--card);cursor:pointer;width:100%;display:block}
.drop:hover,.drop.keo{border-color:var(--accent);background:var(--hover);color:var(--ink)}
.thumbs{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.thumbs:empty{display:none}
.pdo-than{clear:both}
.pdo-noi{display:flex;gap:8px;margin-bottom:6px}
.pdo-noi input{flex:1;min-width:0}
.pdo-noi input.che{-webkit-text-security:disc}
.pdo-noi .sec{flex:none}
.pdo-bao:empty{display:none}
.pdo-tt{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12.5px;margin-bottom:6px}
.pdo-tt span{flex:1 1 170px;min-width:0;overflow-wrap:anywhere}
.pdo-tt .sec{flex:none}
.pdo-r{display:flex;gap:8px;align-items:flex-start;border-top:1px solid var(--line);padding:7px 0}
.pdo-r .t{flex:1;min-width:0;overflow-wrap:anywhere;font-size:12.5px}
.pdo-r .t b{font-size:13px}
.pdo-r .t small{display:block;color:var(--muted);font-size:12px;margin-top:1px}
.pdo-r .t small.canh{color:var(--warn)}
.pdo-r .moi,.pdo-r .dang{display:inline-block;border-radius:9px;padding:0 7px;font-size:11px;font-weight:650;vertical-align:1px}
.pdo-r .moi{background:var(--accent);color:var(--accent-ink)}
.pdo-r .dang{background:var(--warn-bg);color:var(--warn)}
.pdo-r .n{display:flex;flex-direction:column;gap:5px;flex:none}
.pdo-r .n .sec{white-space:nowrap}
.thumb{position:relative;width:72px;height:72px;border-radius:8px;overflow:hidden;border:1px solid var(--line);background:var(--card)}
.thumb.on{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}
.thumb button.im{display:block;width:100%;height:100%;padding:0;border:0;background:none;cursor:zoom-in}
.thumb img{width:100%;height:100%;object-fit:cover;display:block}
.thumb .x{position:absolute;top:2px;right:2px;background:rgba(0,0,0,.6);color:#fff;border-radius:50%;width:22px;height:22px;padding:0;font-size:11px;line-height:22px}
.pmb,.pmd{background:var(--sheet);border:1px solid var(--line);border-radius:10px;padding:6px;margin-bottom:8px;text-align:center}
.pmb svg,.pmd svg{display:block;margin:0 auto;max-width:100%;height:auto}
.pmd:empty{display:none}
.pdim{position:absolute;z-index:5;box-sizing:border-box;height:30px;padding:2px 6px;font:inherit;font-size:14px;text-align:center;border:2px solid var(--accent);border-radius:6px;background:var(--card);color:var(--ink);box-shadow:0 2px 8px rgba(0,0,0,.25)}
.pma{width:100%;min-height:92px;font:12px var(--font-data);padding:6px 8px;border:1px solid var(--line);border-radius:7px;background:var(--field);color:var(--ink);resize:vertical}
.xem{position:fixed;top:10px;bottom:10px;left:10px;right:468px;background:rgba(18,22,26,.95);border-radius:12px;z-index:2147482999;display:flex;flex-direction:column;overflow:hidden;color:#e8edf2;font:13px/1.45 var(--font)}
.xem[hidden]{display:none}
.xem.rong{right:1060px}
.xemh{display:flex;gap:6px;align-items:center;padding:6px 8px 6px 12px}
.xemh span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.xemb{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;min-height:0}
.xemb img{max-width:100%;max-height:100%;object-fit:contain;cursor:zoom-in;display:block}
.xemb.to{display:block}.xemb.to img{max-width:none;max-height:none;cursor:zoom-out}
@media (max-width:900px){.xem,.xem.rong{right:10px}}
.mn.page .xem{right:10px}
.panel.wide .psplit{display:grid;grid-template-columns:minmax(0,400px) minmax(0,1fr);column-gap:14px;align-items:start}
.panel.wide .psplit .pview{order:2;position:sticky;top:0}
@media (min-width:900px){.mn.page .psplit{display:grid;grid-template-columns:minmax(0,430px) minmax(0,1fr);column-gap:16px;align-items:start}.mn.page .psplit .pview{order:2;position:sticky;top:12px}}
/* thẻ Màu (bản 1.21): 3 ô màu (thùng / cánh + phào / hậu), danh sách màu của kho vật liệu, màu đang dùng trên bản vẽ */
.panel[data-tabon="mausac"] footer>:not(.status){display:none}
.vlos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:8px}
.vlo{position:relative;display:flex;min-width:0;border:1px solid var(--line);border-radius:9px;background:var(--card)}
.vlo.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent);background:var(--hover)}
.vlob{flex:1;min-width:0;display:flex;gap:7px;align-items:center;padding:6px 7px;border:0;border-radius:9px;background:none;color:var(--ink);font:inherit;font-size:12px;line-height:1.25;text-align:left;cursor:pointer}
.vlob img,.vlob i{width:30px;height:30px;flex:none;border-radius:6px;border:1px solid var(--line);object-fit:cover;display:block}
.vlob i,.vlg i,.vld i{background:repeating-linear-gradient(45deg,var(--field),var(--field) 4px,var(--foot) 4px,var(--foot) 8px)}
.vlob span{min-width:0;display:flex;flex-direction:column}
.vlob small{color:var(--muted);font-size:11px;white-space:nowrap}
.vlob b{font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vlob b.tr{font-weight:400;color:var(--muted)}
.vlo .x{position:absolute;top:0;right:0;padding:1px 5px;font-size:11px}
.vlds{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:6px;max-height:268px;overflow:auto;padding:2px;margin:8px 0 6px;overscroll-behavior:contain}
.vlds:empty{display:none}
.vlds .hint{grid-column:1/-1;margin:6px 0}
.vlc{display:flex;flex-direction:column;gap:2px;padding:3px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);font:inherit;font-size:10.5px;line-height:1.2;text-align:center;cursor:pointer;min-width:0}
.vlc:hover{border-color:var(--accent);background:var(--hover)}
.vlc.on{outline:2px solid var(--accent);outline-offset:-2px;background:var(--hover)}
.vlc img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:5px;display:block;background:var(--field)}
.vlc b{font-weight:600;overflow-wrap:anywhere}
.vlgan,.vldung{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}
.vlgan:empty,.vldung:empty{display:none}
.vlgan>span{font-size:11.5px;color:var(--muted)}
.vldung .hint{margin:0}
.vlg,.vld{display:inline-flex;align-items:center;gap:5px;padding:2px 9px 2px 3px;border:1px solid var(--line);border-radius:999px;background:var(--field);color:var(--ink);font:inherit;font-size:12px;cursor:pointer;min-height:28px}
.vlg:hover,.vld:hover{border-color:var(--accent);background:var(--hover)}
.vlg img,.vlg i,.vld img,.vld i{width:20px;height:20px;flex:none;border-radius:50%;border:1px solid var(--line);object-fit:cover;display:block}
.vld.on{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:650}
.vlchan{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-size:12px;color:var(--muted)}
.vlchan .frow{gap:6px;margin-left:auto}
.vlthay{font-size:12.5px;margin:8px 0}
.vlthay b{font-family:var(--font-data)}
[data-ui="vl-kq"]{margin-top:8px}
[data-ui="vl-kq"]:empty{display:none}
/* trang độc lập */
.mn.page{display:block}
.mn.page .panel{position:static;width:auto;max-width:1180px;margin:0 auto;box-shadow:0 2px 14px rgba(0,0,0,.14)}
.mn.page .body{overflow:visible}
.panel[data-loai="giuong"] .chi-tu,.panel[data-loai="vach"] .chi-tu,.panel[data-loai="giuong"] .vehang [data-act="dat-tuong"],.panel[data-loai="vach"] .vehang [data-act="dat-tuong"],.panel[data-loai="giuong"] .vehang [data-act="hinh"],.panel[data-loai="vach"] .vehang [data-act="hinh"],.panel[data-loai="bep-duoi"] .chi-tu,.panel[data-loai="bep"] .khung-tu,.panel[data-loai^="bep"] .vehang [data-act="dat-tuong"],.panel[data-loai^="bep"] .vehang [data-act="hinh"]{display:none!important}.sp[hidden]{display:none}.tapkieu{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:6px}.tapthe{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 3px 5px;min-width:0;border:1px solid var(--line);border-radius:8px;background:var(--field);color:var(--ink);font:inherit;font-size:11px;line-height:1.2;text-align:center;cursor:pointer}.tapthe:hover{border-color:var(--accent);background:var(--hover)}.tapthe[aria-pressed="true"]{outline:2px solid var(--accent);outline-offset:-2px;background:var(--hover);font-weight:650}.tapthe .h{display:block;width:100%;max-width:72px;pointer-events:none}.tapthe svg{display:block;width:100%;height:auto;cursor:inherit}.tvnhom{margin:0}.tvnhom .segb.dang:not(.on){border-color:var(--accent);font-weight:650}.tvluoi{margin:6px 0 0}.tvluoi[hidden]{display:none}.tvthe .t{overflow-wrap:anywhere}.tvthe .h svg{max-height:60px}.dims{grid-area:dims}.tcs{grid-area:tv}.colv{grid-area:view;min-width:0;position:relative}.colf{grid-area:rest;min-width:0}
/* (bản 1.34) BỘ BẾP chữ I / L: khối Bộ bếp thay mọi phần của tủ lẻ; hình mặt bằng + mặt đứng của dãy */
.bo[hidden],.bov[hidden],.bothem[hidden],.bokpop[hidden]{display:none}
.panel[data-loai="bo-bep"] .chi-tu,.panel[data-loai="bo-bep"] .dims,.panel[data-loai="bo-bep"] .view,.panel[data-loai="bo-bep"] .edbar,.panel[data-loai="bo-bep"] .colv>.msgs,.panel[data-loai="bo-bep"] .phieu,.panel[data-loai="bo-bep"] .colv>.sum,.panel[data-loai="bo-bep"] .sp,.panel[data-loai="bo-bep"] .vtools>:not([data-act="lui"]),.panel[data-loai="bo-bep"] footer>.vehang:not(.phonghang):not(.bohang),.panel[data-loai="bo-bep"] footer>.themnut{display:none!important}
footer>.bohang{display:none}.panel[data-loai="bo-bep"]:not([data-tabon]) footer>.bohang,.panel[data-loai="bo-bep"][data-tabon="tu"] footer>.bohang{display:flex}.bohang [hidden]{display:none!important}
.bochip{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:8px 0 0;min-width:0}.bochip .segb{padding:5px 9px}.bonhan{font-size:12px;color:var(--muted);margin-right:2px}
.bo .g{margin-top:8px}.bothem{margin-top:4px}
.bonav{flex-wrap:nowrap;margin:0 0 6px}.bonav .sec{flex:0 0 auto;min-width:40px}.panel[data-loai="bo-bep"] .colf{order:-1}.mn:not(.page) .panel:not(.wide)[data-loai="bo-bep"] .split{display:flex;flex-direction:column}@media (max-width:899px){.mn.page .panel[data-loai="bo-bep"] .split{display:flex;flex-direction:column}}.bonav [data-ui="bo-tt"]{flex:1;min-width:0;margin:0;text-align:center}
.bov svg{display:block;width:100%;height:auto;max-height:460px;touch-action:none;user-select:none;-webkit-user-select:none}
.bov svg[data-bo="md"]{margin-top:4px}
.bov .bo-tuong{stroke:var(--ink);stroke-width:5;vector-effect:non-scaling-stroke}
.bov .bo-san{stroke:var(--muted);stroke-width:1.5;vector-effect:non-scaling-stroke}
.bov .bo-k{cursor:pointer}.bov [data-bo-keo]{cursor:grab}
.bov svg[data-bo] .bo-k[data-bo-vt]{cursor:grab}.bov svg.keo-dang,.bov svg.keo-dang .bo-k{cursor:grabbing}.bov svg.keo-khong,.bov svg.keo-khong .bo-k{cursor:not-allowed}.bov .bo-k.keo{opacity:.55;pointer-events:none}.bov .bo-tha{stroke:var(--accent);stroke-width:4;stroke-dasharray:10 6;vector-effect:non-scaling-stroke;pointer-events:none}
.bov .bo-r{fill:var(--field);stroke:var(--ink);stroke-width:1;vector-effect:non-scaling-stroke}
.bov .bo-k text,.bov .bo-dau text{fill:var(--ink);text-anchor:middle;pointer-events:none;font-family:var(--font)}
.bov .k-chau .bo-r{fill:rgba(40,120,220,.22)}.bov .k-mrb .bo-r{fill:rgba(40,160,170,.22)}.bov .k-bep .bo-r{fill:rgba(220,80,40,.22)}.bov .k-hm .bo-r{fill:rgba(220,80,40,.12)}
.bov .k-tl .bo-r,.bov .k-lo .bo-r,.bov .k-kho .bo-r{fill:rgba(120,130,145,.28)}.bov .k-nk .bo-r,.bov .k-gv .bo-r,.bov .k-xn .bo-r,.bov .k-rac .bo-r,.bov .k-gao .bo-r{fill:rgba(210,160,40,.20)}
.bov .k-goc .bo-r{fill:rgba(140,90,200,.20)}.bov .k-ke .bo-r{fill:transparent;stroke-dasharray:6 4}.bov .k-bat .bo-r{fill:rgba(40,120,220,.10)}
.bov .bo-k.on .bo-r{stroke:var(--accent);stroke-width:3}.bov .bo-k.ghim .bo-r{stroke-width:2.2}
.bov .bo-ic{fill:none;stroke:var(--ink);stroke-width:1;vector-effect:non-scaling-stroke;pointer-events:none}
.bov .bo-nep{fill:rgba(0,0,0,.18);pointer-events:none}.bov .bo-doan{fill:none;stroke:var(--accent);stroke-width:2;stroke-dasharray:7 4;vector-effect:non-scaling-stroke;pointer-events:none}.bov .bo-vach{stroke:var(--accent);stroke-width:3;vector-effect:non-scaling-stroke;pointer-events:none}.bov .bo-hoc{fill:rgba(0,0,0,.28);stroke:var(--ink);stroke-width:.8;vector-effect:non-scaling-stroke;pointer-events:none}.bov .bo-may{fill:none;stroke:var(--muted);stroke-dasharray:5 4;stroke-width:1;vector-effect:non-scaling-stroke;pointer-events:none}
.bov .bo-tren{fill:none;stroke:var(--muted);stroke-dasharray:4 4;stroke-width:1;vector-effect:non-scaling-stroke;pointer-events:none}
.bov .bo-da{fill:rgba(120,120,120,.16);stroke:none;pointer-events:none}
.bov .bo-lat{fill:none;stroke:var(--ink);stroke-width:1;stroke-dasharray:6 4;vector-effect:non-scaling-stroke;pointer-events:none}.bov .bo-kinh{fill:rgba(120,190,215,.35);stroke:var(--ink);stroke-width:.8;vector-effect:non-scaling-stroke;pointer-events:none}.bov .bo-led{stroke:#f2b705;stroke-width:3;vector-effect:non-scaling-stroke;pointer-events:none}
.bov .bo-tlb{cursor:pointer}.bov .bo-tlb .bo-dr{fill:transparent;stroke:var(--accent);stroke-dasharray:6 4}.bov .bo-tlb.co .bo-dr{fill:rgba(120,130,145,.12);stroke-dasharray:none}.bov .bo-tlb text{fill:var(--accent);text-anchor:middle;pointer-events:none;font-family:var(--font)}.bov .bo-tlb:focus{outline:none}.bov .bo-tlb:focus .bo-dr{stroke-width:2.5}
.bov .bo-dau{cursor:pointer}.bov .bo-dr{fill:var(--field);stroke:var(--ink);stroke-width:1;vector-effect:non-scaling-stroke}.bov .bo-dau.ho .bo-dr{stroke-dasharray:5 4;fill:transparent}.bov .bo-dau:focus{outline:none}.bov .bo-dau:focus .bo-dr{stroke:var(--accent);stroke-width:2.5}
.bokpop{border:1px solid var(--accent);border-radius:10px;background:var(--card);padding:9px 10px 10px;margin:6px 0 9px}.bokpop:focus{outline:none}
.bokpop .kph{display:flex;align-items:baseline;gap:8px;margin-bottom:4px}.bokpop .kph b{font-size:13.5px}.bokpop .kph span{flex:1;min-width:0;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}.bokpop .frow{margin-top:8px}
/* (bản 1.37.0) dãy bếp TỪNG KHOANG: danh sách thẻ khoang theo trục tủ, trong dòng chảy ngay dưới hình (không hộp nổi); chip chức năng chỉ ở thẻ đang chọn */
.botay[hidden]{display:none}.botay{margin:4px 0 6px;min-width:0}.botay .botong{margin:8px 0 4px}.botay .botong.err{color:var(--err)}
.bobay{border:1px solid var(--line);border-radius:8px;padding:4px 6px;margin:4px 0;background:var(--card);min-width:0}.bobay.on{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}.bobay.err{border-color:var(--err-line);background:var(--err-bg)}.bobay.warn{border-color:var(--warn-line);background:var(--warn-bg)}
.bbh{display:flex;align-items:center;gap:4px;min-width:0}.bbh .bbt{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:none;border:0;padding:3px 2px;font:inherit;font-size:12.5px;color:inherit;text-align:left;cursor:pointer}.bbh .bbt .w{margin:0 0 0 4px;font-variant-numeric:tabular-nums}
.bbh input,.bbh select{flex:0 0 auto;width:7ch;min-width:0;padding:3px 4px}.bbh select{width:auto;max-width:11ch}.bbh .sec.mini{flex:0 0 auto;min-width:26px;padding:3px 5px}.bbh [hidden]{display:none}
.bobay .bochip{margin-top:4px}.bobay .bochip .segb{padding:3px 7px;font-size:12px}.botay .bokhoa{border-style:dashed;margin:4px 4px 0 0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.botay .bokhoa.on{border-color:var(--accent);border-style:solid}
.botayhang{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin-top:6px}.botayhang .bochip{margin:0}
.bomsgs{margin-top:6px}.boluuy{font-size:12.5px;margin:4px 0}.bods{margin:4px 0 0;padding-left:18px}
@media (min-width:900px){.mn.page .lkr{grid-template-columns:minmax(0,1.1fr) minmax(0,1.3fr) 104px 28px;grid-template-areas:"ten ts id x" "md md md md"}.mn.page .split{display:grid;grid-template-columns:minmax(0,430px) minmax(0,1fr);grid-template-areas:"tv view" "dims view" "rest view";grid-template-rows:auto auto 1fr;column-gap:16px;align-items:start}.mn.page .colv{position:sticky;top:12px}.mn.page .seg{grid-template-columns:repeat(4,auto)}}
/* bảng nổi trong Chenfeng, chế độ rộng: hình đứng to để kéo đợt cho dễ */
.panel.wide{width:1040px}
.panel.dlg{left:50%;right:auto;top:14px;bottom:14px;transform:translateX(-50%);width:min(1180px,calc(100vw - 28px));max-width:none}
.panel.dlg .hrow,.panel.dlg .tabs{display:none}
.panel.dlg .dlgtieu{display:block;padding:7px 0 10px;font-size:13px;line-height:1.5}
.panel.dlg .dlgtieu b{font-size:15px}
.panel.dlg .dlgtieu span{opacity:.82}
.panel.dlg footer>:not(.status){display:none}
.panel.dlg[data-dlg="tu"] footer>.dlgnut[data-dlg="tu"],.panel.dlg[data-dlg="chon"] footer>.dlgnut[data-dlg="chon"]{display:flex;gap:8px;flex-wrap:wrap}
.dlgnut .pri{flex:1 1 260px}
.chontuong{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
.chontuong button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 13px var(--font);cursor:pointer}
.chontuong button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.chonsplit{display:grid;grid-template-columns:minmax(0,250px) minmax(0,1fr);gap:12px;align-items:start}
.chonmb,.chonmd{background:#fbfaf7;border:1px solid var(--line);border-radius:8px;padding:4px;overflow:hidden}
.chonmb svg,.chonmd svg{display:block;margin:0 auto}
.chonmd{cursor:crosshair;touch-action:none;user-select:none}
.chonso{margin-top:10px}
.chonmsg{margin-top:8px}
@media (max-width:760px){.chonsplit{grid-template-columns:1fr}}
.panel.wide .split{display:grid;grid-template-columns:minmax(0,380px) minmax(0,1fr);grid-template-areas:"tv view" "dims view" "rest view";grid-template-rows:auto auto 1fr;column-gap:14px;align-items:start}
.panel.wide .colv{position:sticky;top:0}
.panel.wide .seg{grid-template-columns:repeat(4,auto)}
.panel.wide .lkr{grid-template-columns:minmax(0,1.1fr) minmax(0,1.3fr) 104px 28px;grid-template-areas:"ten ts id x" "md md md md"}
@media (max-width:520px){.g5{grid-template-columns:repeat(2,minmax(0,1fr))}.g4{grid-template-columns:repeat(2,minmax(0,1fr))}.g3{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (prefers-reduced-motion:no-preference){.sec,.pri,.tab,.segb{transition:background-color .12s,border-color .12s,filter .12s}}
`;

  const F = (path, label, opt) => Object.assign({ path, label }, opt || {});
  const kieuHau = s => { try { return Core.hauCua ? Core.hauCua(s).kieu : s.hau.kieu; } catch (e) { return s.hau.kieu; } };
  const SETTINGS = [
    ['Tên gọi', [F('ten', 'Tên tủ', { text: 1, span: 2 }), F('ma', 'Mã tủ (tên tủ trong Chenfeng)', { text: 1 }), F('phong', 'Tên phòng', { text: 1 })]],
    ['Ván', [F('van.t', 'Dày ván thùng'), F('van.t_canh', 'Dày cánh / phào mặt'), F('van.kho_dai', 'Khổ ván dài'), F('van.kho_rong', 'Khổ ván rộng'), F('van.dan_canh', 'Dán cạnh (mm)', { text: 1 }), F('van.ten_van', 'Tên ván', { text: 1 }), F('van.vat_lieu', 'Vật liệu', { text: 1 }), F('van.mau', 'Màu', { text: 1 })]],
    ['Hậu', [F('hau.kieu', 'Kiểu hậu', { select: [['phu', 'Mỏng, phủ sau lưng thùng, bắn đinh (chuẩn xưởng)'], ['day', 'Dày, lọt lòng từng khoang (khoan cam)'], ['mong', 'Mỏng, soi rãnh']], span: 2 }),
      F('hau.t', 'Dày hậu'),
      // (soát 1.36.2) ô nào hiện theo hậu THẬT của món đang mở (Core.hauCua): táp luôn soi rãnh lọt lòng (trừ khi có khấu cột) — ô mép / chia của hậu phủ không tác dụng,
      // còn ô rãnh (lùi / ăn rãnh / rãnh rộng hơn) là số táp đang dùng
      F('hau.mep', 'Mép hậu lùi vào so với mép ngoài thùng', { khi: s => kieuHau(s) === 'phu' }),
      F('hau.chia', 'Chia tấm hậu (mối nối nằm trên vách)', { select: [['khoang', 'Mỗi khoang 1 tấm'], ['kho_van', 'Gộp khoang cho vừa khổ ván (ít tấm nhất)']], span: 2, khi: s => kieuHau(s) === 'phu' }),
      F('hau.lui', 'Hậu cách mép sau thùng', { khi: s => kieuHau(s) === 'mong' }), F('hau.ranh_sau', 'Hậu ăn vào rãnh', { khi: s => kieuHau(s) === 'mong' }), F('hau.ranh_ho', 'Rãnh rộng hơn hậu', { khi: s => kieuHau(s) === 'mong' }),
      F('hau.ten_van', 'Tên ván hậu (trống = như ván thùng)', { text: 1 }), F('hau.vat_lieu', 'Vật liệu hậu', { text: 1 }), F('hau.mau', 'Màu hậu', { text: 1 })],
      s => (Core.hauCua && Core.hauCua(s).tap ? `Táp: hậu luôn mỏng soi rãnh lọt lòng (dày ${hien(Core.hauCua(s).t)}, nằm gọn trong rãnh hồi / nóc / đáy) — "Kiểu hậu" ở đây chỉ áp cho tủ áo; các số rãnh dưới đây táp dùng.`
        : s.hau.kieu === 'phu' ? `Hậu ốp lên mép sau của hồi, vách, đáy, nóc rồi bắn đinh từ đằng sau; Chenfeng không khoan cam cho hậu. Thùng lùi lại đúng bằng dày hậu, nên sâu thùng ${hien(s.sau_thung)} = hồi sâu ${hien(s.sau_thung - s.hau.t)} + hậu ${hien(s.hau.t)}.`
        : s.hau.kieu === 'day' ? 'Hậu cùng độ dày ván thùng, lọt lòng từng khoang, bắt cam vào hồi / vách / đáy / nóc.' : 'Hậu mỏng lồng vào rãnh soi trên hồi, vách, đáy, nóc.')],
    ['Phào', [F('phao.phu_tro', 'Rộng thanh phụ trợ (0 = không)'), F('phao.noi', 'Nối thanh ngang dài', { select: [['moi_vach', 'Tại mọi vách (đối xứng)'], ['it_nhat', 'Ít mối nối nhất']], span: 2 })]],
    ['Chân', [F('chan.kieu', 'Kiểu chân trước', { select: [['lot', 'Lọt giữa hai hồi (chuẩn xưởng)'], ['phu', 'Một tấm phủ mặt trước, ngang mặt cánh (cách cũ)']], span: 2 }),
      F('chan.lui', 'Lùi thêm vào trong (0 = ngang mép hồi, lùi 1 thân ván so với mặt cánh)', { khi: s => !s.chan || s.chan.kieu !== 'phu' })],
      s => (s.thung.noc_day === 'phu_hoi' ? 'Kết cấu nóc, đáy phủ hồi: chân trước vẫn là tấm áp vào khung đế, kiểu chân ở đây không áp dụng.' : s.chan.kieu === 'phu' ? 'Chân là một tấm chạy hết bề ngang, che chân hồi, ngang mặt cánh.' : `Mỗi khoang một tấm chân nằm giữa hai hồi, mặt trước lùi ${hien(s.chan.lui + s.van.t_canh)} so với mặt cánh${s.chan.lui > 0 ? `, ${hien(s.chan.lui)} so với mép hồi` : ' (ngang mép hồi)'}.`)],
    // (bản 1.31) kết cấu nóc / đáy: phủ hồi là chuẩn xưởng mới; cách cũ để vẽ được bằng lệnh gốc của Chenfeng
    ['Thùng', [F('thung.noc_day', 'Kết cấu nóc, đáy', { select: [['lot', 'Hồi phủ nóc, đáy — hồi chạy xuống sàn, nóc / đáy lọt từng khoang (vẽ bằng lệnh gốc)'], ['phu_hoi', 'Nóc, đáy phủ hồi — liền cả thùng, hồi + vách kẹp giữa (tạm vẽ bằng nhập tấm)']], span: 2 }),
      F('thung.rong_max', 'Rộng tối đa một thùng (0 = không tách, thùng liền)', { span: 2 })],
      s => `${s.thung.noc_day === 'phu_hoi' ? 'Nóc và đáy liền cả thùng, phủ lên đầu hồi; hồi và vách kẹp giữa. Thân có chân thì đáy nằm trên khung đế (đế trước, đế sau, 2 đế hông). Bảng chưa vẽ được kiểu này bằng lệnh của Chenfeng nên tạm vẽ bằng cách nhập tấm — Hướng dẫn → Đo bọc hồi, gửi tệp cho Claude để làm bằng lệnh gốc. ' : 'Hồi và vách cao suốt thân, hồi thân dưới chạy xuống sàn; nóc, đáy cắt tại từng vách. Vẽ được bằng lệnh gốc của Chenfeng. '}Tủ rộng hơn số tối đa được tách thành các thùng rời: mỗi thùng có 2 hồi của nó, chỗ tách là 2 hồi áp lưng; các khoang nhỏ còn nằm trong số này thì chung một thùng (vách chung). Phào và chân trước vẫn là khung chung cho cả dãy.`],
    ['Dò lỗi sản xuất — ngưỡng cảnh báo (0 = không kiểm mục đó)', [F('kiem.dot_max', 'Khoang lọt lòng tối đa (nhịp đợt)'), F('kiem.canh_cao_max', 'Cánh cao tối đa'), F('kiem.nk_rong_max', 'Hộp ngăn kéo rộng tối đa'), F('kiem.suot_sau_min', 'Khoang treo: sâu lọt lòng tối thiểu'), F('kiem.tran', 'Cao trần chỗ đặt tủ (0 = không biết; thẻ Phòng tự điền khi mở khung thành tủ)', { span: 2 })],
      s => `Vượt ngưỡng thì bảng CẢNH BÁO (dòng vàng), tủ vẫn vẽ được: khoang rộng hơn ${hien(s.kiem.dot_max)} thì đợt, đáy, nóc dễ võng; cánh cao hơn ${hien(s.kiem.canh_cao_max)} dễ cong; hộp ngăn kéo rộng hơn ${hien(s.kiem.nk_rong_max)} thì ray và đáy dễ võng; khoang treo nông hơn ${hien(s.kiem.suot_sau_min)} thì móc áo chạm cánh. Biết trần thì bảng kiểm thêm thân tủ ráp nằm rồi lật đứng có lọt trần không. Lỗi thật (tấm vượt khổ ván, tấm đè nhau, tấm lơ lửng…) luôn khoá nút Vẽ, không phụ thuộc các số này.`],
    ['Cách vẽ vào Chenfeng', [F('ve_goc', 'Vẽ bằng LỆNH GỐC của Chenfeng (hồi, vách, nóc đáy, hậu, đợt, cánh là tấm tự động — bấm vào tấm nào sửa được tấm đó như tủ vẽ tay). Bỏ chọn = cách cũ: nhập tấm rồi gom thành module.', { check: 1, span: 2 }), F('module_cf', 'Vẽ xong gom CẢ TỦ thành một module tham số (đổi Rộng / Sâu / Cao ở ô Thông số bên phải của Chenfeng là cả tủ chạy theo) — dùng cho cả hai cách vẽ', { check: 1, span: 2 })]],
    // (bản 1.30) loại bản lề: chọn loại thì Ø / sâu chén / tâm chén theo loại (ô số ẩn, số nằm ở dòng giải thích); "Tự gõ số" mới hiện ô
    ['Cánh', [F('canh.khe', 'Khe cánh–cánh, cánh–phào'), F('canh.khe_bien', 'Khe mép ngoài (khi không phào)'),
      F('canh.loai_ban_le', 'Loại bản lề', { select: Core.LOAI_BAN_LE.map(l => [l.ma, l.ten]), span: 2 }),
      F('canh.chen.cach_dau', 'Bản lề trên / dưới: tâm cách đầu cánh'),
      F('canh.chen.tam_mep', 'Chén: tâm cách mép cánh', { khi: s => s.canh.loai_ban_le === 'tu_chon' }), F('canh.chen.sau', 'Chén: sâu', { khi: s => s.canh.loai_ban_le === 'tu_chon' }), F('canh.chen.d', 'Chén: đường kính', { khi: s => s.canh.loai_ban_le === 'tu_chon' }),
      F('canh.chen_ban_le', 'Khoét chén bản lề vào cánh khi vẽ (thử nghiệm)', { check: 1, span: 2 })],
      s => { const lb = Core.LOAI_BAN_LE.find(l => l.ma === s.canh.loai_ban_le) || {}, c = s.canh.chen;
        return `${lb.ma === 'tu_chon' ? 'Bản lề tự gõ số' : lb.ten}: chén Ø${hien(c.d)} sâu ${hien(c.sau)}, tâm chén cách mép cánh ${hien(c.tam_mep)}${lb.ma !== 'tu_chon' && lb.day ? `, cánh dày ${hien(lb.day[0])}–${hien(lb.day[1])}` : ''}. Số bản lề mỗi cánh theo chiều cao cánh: đến 900 là 2, đến 1600 là 3, đến 2000 là 4, cao hơn là 5; cánh rộng hơn 600 thêm 1. Bản lề trên / dưới cách đầu cánh ${hien(c.cach_dau)}, các bản lề giữa chia đều, tránh đợt cố định. Vị trí bản lề hiện trên hình (vòng tròn trên cánh) và số bản lề nằm trong bảng kê.`; }],
    ['@loai'],      // bảng "Các loại ngăn kéo" — vẽ riêng (renderLoai)
    ['Ngăn kéo — số chung', [F('ngan_keo.buoc_sau', 'Sâu hộp làm tròn theo bước (dài ray)'), F('ngan_keo.ho_sau', 'Hộp cách hậu ít nhất')]],
    // (bản 1.31) khung mặt: thanh ngang phẳng mặt ngăn kéo — có khung thì khe trên / khe giữa / xà ẩn không dùng (ẩn ô)
    ['Ngăn kéo âm (nằm sau cánh)', [F('ngan_keo.lui', 'Lưng mặt NK cách mặt trước thùng'), F('ngan_keo.khe_ben', 'Khe quanh mặt NK (2 bên, và với thanh ngang)', { span: 2 }), F('ngan_keo.dem', 'Vách đệm tránh bản lề: mặt trong cách hồi/vách (0 = không đệm)', { span: 2 }),
      F('ngan_keo.khung_mat', 'Khung mặt hộc kéo', { select: [[1, 'Có — thanh ngang phẳng mặt ngăn kéo, mặt lọt trong ô'], [0, 'Không — khe + xà ẩn sau khe (kiểu trước 1.31)']], span: 2 }), F('ngan_keo.ray', 'Thanh ngang khung mặt: cao (0 = không thanh)', { khi: s => !!s.ngan_keo.khung_mat }),
      F('ngan_keo.khe_tren', 'Khe trên', { khi: s => !(s.ngan_keo.khung_mat && s.ngan_keo.ray > 0) }), F('ngan_keo.khe_giua', 'Khe giữa 2 mặt', { khi: s => !(s.ngan_keo.khung_mat && s.ngan_keo.ray > 0) }), F('ngan_keo.khe_duoi', 'Khe dưới'),
      F('ngan_keo.xa_cao', 'Xà sau khe mặt NK: cao (0 = không làm xà)', { span: 2, khi: s => !(s.ngan_keo.khung_mat && s.ngan_keo.ray > 0) }), F('ngan_keo.xa_ho', 'Xà cách lưng mặt NK', { khi: s => !(s.ngan_keo.khung_mat && s.ngan_keo.ray > 0) }), F('ngan_keo.nep_khe', 'Nẹp che khe 2 bên hộc kéo (1 = có, 0 = để hở)', { span: 2 })]],
    ['Suốt treo (mẫu Chenfeng)', [F('suot.mau_id', 'Mã mẫu suốt treo'), F('suot.cach_dot', 'Bas cách đợt trên')]],
    ['Kiểu khoan (tên trong "Khoan hàng lỗ" của Chenfeng)', [F('khoan.thung', 'Thùng, chân (và hậu dày)', { text: 1, list: 'drill' }), F('khoan.phao', 'Phào + thanh phụ trợ', { text: 1, list: 'drill' })]],
    ['Tên tấm', ['hoi_trai', 'hoi_phai', 'vach', 'day', 'noc', 'dot', 'hau', 'chan', 'de', 'phao_trai', 'phao_phai', 'phao_tren', 'phu_tro', 'canh_trai', 'canh_phai', 'dem', 'xa', 'nep'].map(k => F('ten_tam.' + k, k.replace(/_/g, ' '), { text: 1 }))],
  ];

  /* ---- đổ màu (bản 1.21): ba nhóm tấm của một tủ + dòng "thùng 21 tấm → 103T · cánh + phào 5 tấm → …" dùng chung cho thẻ Màu và thẻ Kết quả ---- */
  const NHOM_MAU = [['thung', 'Thùng'], ['mat', 'Cánh + phào'], ['hau', 'Hậu']];
  const dongMau = r => NHOM_MAU.filter(([k]) => r.mau && r.mau[k] && r.so && r.so[k] > 0).map(([k, t]) => `${t.toLowerCase()} ${r.so[k]} tấm → ${r.mau[k]}`).join(' · ');
  const khoaMau = r => (r && r.khoa ? ` ${r.khoa} tấm đang khoá vật liệu trong Chenfeng nên giữ màu cũ.` : '');
  // hai dòng của thẻ Kết quả: màu của tủ cũ được giữ khi "Cập nhật tủ này" (rep.giu_mau), và tủ / mẫu kho vẽ mới tự đổ màu theo các ô của thẻ Màu (rep.do_mau)
  function mauVeHTML(rep) {
    const h = [], g = rep.giu_mau, d = rep.do_mau;
    if (g && g.ok) h.push(`<div class="msg note">Đã giữ màu của tủ cũ: ${esc(dongMau(g))}.${esc(khoaMau(g))}${(g.lan || []).map(k => ` ${esc((NHOM_MAU.find(N => N[0] === k) || [0, k])[1])} của tủ cũ có nhiều màu — tủ mới lấy màu nhiều tấm nhất; tấm nào đổ màu riêng thì đổ lại ở thẻ Màu.`).join('')}</div>`);
    else if (g) h.push(`<div class="msg warn">Tủ cũ đã đổ màu (${esc(NHOM_MAU.filter(N => g.mau && g.mau[N[0]]).map(N => `${N[1].toLowerCase()} ${g.mau[N[0]]}`).join(', '))}) nhưng tủ vẽ lại chưa đổ lại được: ${esc(g.reason || '')} Vào thẻ Màu → chọn 1 tấm của tủ → Đổ màu tủ đang chọn.</div>`);
    if (d && d.ok) h.push(`<div class="msg note">Đã tự đổ màu: ${esc(dongMau(d) || 'không có tấm nào thuộc nhóm đã chọn màu')}.${esc(khoaMau(d))} Đổi màu hoặc tắt tự đổ ở thẻ <b>Màu</b>.</div>`);
    else if (d) h.push(`<div class="msg warn">Chưa tự đổ màu được: ${esc(d.reason || '')}</div>`);
    return h.join('');
  }

  // tên phụ kiện Chenfeng (chữ Trung) → tiếng Việt cho thẻ Kết quả (bản 1.28); tên lạ: thử bộ dịch ghi chú, không được thì giữ nguyên
  const PHU_KIEN_VN = { '衣杆': 'thanh suốt', '衣托': 'bát đỡ suốt', '三节轨': 'ray bi 3 tầng', '托底轨': 'ray âm đỡ đáy', '铰链': 'bản lề', '拉手': 'tay nắm' };
  const tenPhuKien = n => { if (PHU_KIEN_VN[n]) return PHU_KIEN_VN[n]; try { const d = root.MNCFDich && root.MNCFDich.dich(n); if (d && !/[\u3400-\u9fff]/.test(d)) return d.replace(/^~/, '').toLowerCase(); } catch (e) { /* bỏ qua */ } return n; };
  /* ---- phiếu kiểm (bản 1.20) ---- */
  const KY_KIEM = { dat: '✓', luu_y: '!', loi: '✗', chua: '…' };
  const phieuTom = d => [d.dat ? `${d.dat} mục đạt` : '', d.luu_y ? `${d.luu_y} mục cần xem` : '', d.loi ? `${d.loi} mục lỗi` : '', d.chua ? `${d.chua} mục chưa kiểm` : ''].filter(Boolean).join(' · ');
  const phieuMuc = ds => ds.filter(m => m.ket !== 'khong').map(m => `<li class="${m.ket}"><span class="ky">${KY_KIEM[m.ket] || ''}</span><span>${esc(m.ten)}${m.tin && m.tin.length ? ` <span class="so">(${m.tin.length} dòng báo)</span>` : m.ket === 'chua' ? ' <span class="so">(chưa kiểm — sửa lỗi trước)</span>' : ''}</span></li>`).join('');
  function phieuHTML(ph, tieuDe) { return `<summary>${esc(tieuDe)}: <b>${esc(phieuTom(ph.dem) || 'chưa kiểm được')}</b></summary><ul>${phieuMuc(ph.muc)}</ul>`; }
  // Phiếu dò lỗi trên TẤM THẬT (bản 1.20 — Core.doLoiThat): phiếu + ghi chú nằm trong <details>; các dòng báo của mục lỗi / lưu ý hiện ngay bên dưới để khỏi phải mở phiếu mới thấy.
  // boDau = bỏ dòng đầu của mỗi mục lỗi (lần vẽ đã nêu dòng đó ở danh sách lỗi).
  // (bản 1.28) mỗi mục lỗi / cần xem là một dòng bấm-mới-xổ "— N chỗ" (mục lỗi mở sẵn); các mục đạt gom thành một dòng "✓ N mục đạt" — thay cho chục ô vàng rời bên dưới phiếu
  function phieuVeHTML(p, tieuDe, ui, mo) {
    const ds = p.muc.filter(m => m.ket !== 'khong'), dat = ds.filter(m => m.ket === 'dat');
    const li = ds.filter(m => m.ket !== 'dat').map(m => `<li class="${m.ket}"><span class="ky">${KY_KIEM[m.ket] || ''}</span>${m.tin && m.tin.length
      ? `<details class="muc"${m.ket === 'loi' ? ' open' : ''}><summary>${esc(m.ten)} <span class="so">— ${m.tin.length} chỗ</span></summary><div class="tin">${m.tin.map(t => `<p>${esc(t)}</p>`).join('')}</div></details>`
      : `<span>${esc(m.ten)}${m.ket === 'chua' ? ' <span class="so">(chưa kiểm — sửa lỗi trước)</span>' : ''}</span>`}</li>`).join('');
    return `<details class="phieu" data-ui="${ui}"${mo ? ' open' : ''}><summary>${esc(tieuDe)}: <b>${esc(phieuTom(p.dem) || 'chưa kiểm được')}</b></summary>${li ? `<ul>${li}</ul>` : ''}${dat.length ? `<details class="gomdat"><summary>✓ ${dat.length} mục đạt</summary><ul>${phieuMuc(dat)}</ul></details>` : ''}${(p.ghi || []).map(t => `<p class="gc">${esc(t)}</p>`).join('')}</details>`;
  }
  // boMuc = các mục mà lần vẽ đã có dòng cảnh báo riêng (vd "tấm chưa có lỗ khoan") — khỏi nêu hai lần.
  // (bản 1.28) chỉ mục LỖI còn dòng đỏ riêng (tối đa 5 dòng mỗi mục, đủ cả ở trong phiếu); mục cần xem chỉ nằm trong phiếu
  function dongDoLoi(p, boDau, boMuc) { const h = []; for (const m of p.muc) { if (m.ket !== 'loi' || (boMuc && boMuc.indexOf(m.ma) >= 0)) continue; const ds = m.tin.slice(boDau ? 1 : 0); ds.slice(0, 5).forEach(t => h.push(`<div class="msg err">${esc(t)}</div>`)); if (ds.length > 5) h.push(`<div class="msg err">… còn ${ds.length - 5} chỗ — xem trong phiếu.</div>`); } return h.join(''); }

  function App(mode) {
    const inCF = mode === 'panel';
    const coKho = inCF && !!Drv && typeof Drv.veKho === 'function' && typeof Drv.khoMau === 'function';      // thẻ Kho mẫu: chỉ trong Chenfeng (đọc kho bằng phiên đăng nhập của trang)
    const coDoMang = inCF && !!Drv && typeof Drv.doMang === 'function';
    const coNhin = inCF && !!Drv && typeof Drv.xem3D === 'function' && typeof Drv.nhinTren === 'function';      // nút Xem 3D / Nhìn từ trên (bản 1.27)
    const coPhoi = !!(root.MNCFPhoi && root.MNCFPhoiUI && root.MNCF3D_TAO) && (!inCF || (!!Drv && typeof Drv.veVach === 'function'));      // (bản 1.44.0) màn hình Phối vách
    const coMau = inCF && !!Drv && typeof Drv.khoVatLieu === 'function' && typeof Drv.doMauTu === 'function';      // thẻ Màu: chỉ trong Chenfeng (đọc kho vật liệu bằng phiên đăng nhập của trang)
    // Thẻ Màu nhớ trong máy: màu của 3 ô, ô đang bật, các màu vừa dùng, có tự đổ màu cho tủ vẽ mới không. Mỗi màu = { id (mã vật liệu trong kho), ten (mã màu), nhom, hinh }.
    const mauS = { o: { thung: null, mat: null, hau: null }, bat: 'thung', gan: [], tu_dong: false };
    if (coMau) {
      try {
        const j = JSON.parse(root.localStorage.getItem(LS_MAU) || 'null'), mk = m => (m && m.ten ? { id: String(m.id || ''), ten: String(m.ten), nhom: String(m.nhom || ''), hinh: /^https:\/\//.test(m.hinh || '') ? String(m.hinh) : '' } : null);
        if (j && typeof j === 'object') { for (const [k] of NHOM_MAU) mauS.o[k] = mk(j.o && j.o[k]); if (NHOM_MAU.some(N => N[0] === j.bat)) mauS.bat = j.bat; mauS.gan = (Array.isArray(j.gan) ? j.gan : []).map(mk).filter(Boolean).slice(0, 8); mauS.tu_dong = !!j.tu_dong; }
      } catch (e) { /* không đọc được thì bắt đầu trống */ }
    }
    const luuMau = () => { try { root.localStorage.setItem(LS_MAU, JSON.stringify(mauS)); } catch (e) { /* không lưu được thì thôi */ } };
    const daLuu = store.load();
    let spec = Core.normalize(daLuu.spec || undefined);
    let model = null, showDoors = true, busy = false, lastRep = null;
    // (bản 1.34) bộ bếp chữ I / L đang làm (null = đang làm một món lẻ), phương án đang xem, tủ đang chọn, cạnh đang xem mặt đứng… — xem khối BỘ BẾP
    let boReNho = '', boTranNho = 0, boBep = null, boPa = 0, boChon = null, boCanh = 0, boThem = false, boNho = null, boGo = null, boTmr = 0, boKeo = null, boKeoXong = 0;
    let boMrbSua = 0;      // (bản 1.40.2) lời báo "máy rửa bát 45 không còn" của lần mở bộ vừa rồi (gonBo ghi, bước sửa bộ kế tiếp / ↶ Lùi xoá)
    let boTayId = null, boTayTren = false, boTayBao = null, boNhan = false, boHoan = null;      // boNhan: đang giữ chuột trong bảng; boHoan: lần vẽ lại hoãn tới khi nhả chuột (vòng soát 1.37.0)      // (bản 1.37.0) Từng khoang: thẻ đang chọn (id khoang; boTayTren = đang chọn tủ trên theo mối nối của khoang đó), lời báo của lần chuẩn hoá vừa rồi
    let boPaTim = false, boLechNho = null;      // (vòng soát 2 — 1.34) chia lại xong thì chọn phương án gần bộ ĐÃ VẼ nhất (không về phương án 1 — Cập nhật sẽ xếp lại cả dãy)
    let boCho = null, boVe = null;      // (1.34 bước 4) chỗ đặt dãy đang giữ { goc, xoay }; bản ghi bộ đã vẽ { ma, cho, da_ve: [{ vt, id, sig, at, xoay, tang }], tong, dung }
    // (soát 1.36.2) Sửa một táp vẽ trước 1.36.2: specDaVe (hoặc thông số thử của đường 'bang') ghi các khoá này = 0 để dựng lại ĐÚNG như lúc vẽ (hậu theo Chuẩn
    // xưởng, thanh khe phẳng). Bảng chỉ có MỘT thông số → không trả lại thì táp vẽ MỚI sau đó vẫn hậu phủ lòi cạnh. Thôi nối (Thôi sửa, hoàn tác) → về chuẩn mới.
    let tapCu = null;
    // (vòng soát 1.37.3) cũng vậy với tủ trên vẽ trước 1.37.3 (thanh treo + vít nở): Sửa giữ 'thanh' để Cập nhật đúng tủ; Thôi sửa / vẽ MỚI → treo theo chuẩn bếp
    let treoCuNho = false;
    // (bản 1.39.0) cũng vậy với tủ dưới vẽ trước 1.39.0 (hồi xuống sàn): Sửa giữ 'hoi_san'; Thôi sửa / vẽ MỚI → kết cấu theo chuẩn bếp (mặc định khung đế ván)
    let dvCuNho = false;
    let noi = null;            // tủ trên bản vẽ mà bảng đang nối tới: { id, spec (thông số LÚC VẼ), ten } — nút "Cập nhật tủ này" sửa đúng tủ đó
    let sel = null;            // đang chọn: null | {loai:'o', khoang, tu} | {loai:'dot', khoang, idx}
    let drag = null, dragEnd = 0, dotSnap = null, barHTML = null;
    let wide = false; if (inCF) { try { wide = root.localStorage.getItem(LS_WIDE) === '1'; } catch (e) { /* bỏ qua */ } }
    // (bản 1.27) bảng mặc định ÍT CHỮ: chữ hướng dẫn, chú giải màu, dòng mô tả tủ ẩn bớt, dòng báo dài thu còn 2 dòng (anh Thanh 05/10/2026: "nhiều chữ quá a đọc k quen"); nút "?" bật lại, máy nhớ
    let chuDay = false; try { chuDay = root.localStorage.getItem(LS_CHU) === '1'; } catch (e) { /* bỏ qua */ }
    const host = document.createElement('div');
    host.id = 'mncf-host';
    const sh = host.attachShadow({ mode: 'open' });
    const rootEl = document.createElement('div');
    rootEl.className = 'mn' + (inCF ? '' : ' page');
    const style = document.createElement('style'); style.textContent = CSS;
    sh.append(style, rootEl);
    // Chenfeng nghe phím và chuột ở window/document: chặn để gõ trong bảng không thành lệnh CAD
    for (const ev of ['keydown', 'keyup', 'keypress', 'wheel', 'mousedown', 'dblclick', 'contextmenu', 'pointerdown', 'paste', 'copy', 'cut'])
      host.addEventListener(ev, e => e.stopPropagation());
    // Nhả chuột: chỉ chặn khi lần bấm bắt đầu trong bảng. Người dùng đang kéo dở trong Chenfeng (xoay hình, quét chọn…) rồi nhả chuột trên bảng thì Chenfeng phải nhận được, không thì lệnh kéo bị kẹt.
    let bamTrongBang = false;
    const ghiNoiBam = e => { try { bamTrongBang = e.composedPath().indexOf(host) >= 0; } catch (err) { bamTrongBang = false; } };
    root.addEventListener('pointerdown', ghiNoiBam, true); root.addEventListener('mousedown', ghiNoiBam, true);
    for (const ev of ['mouseup', 'pointerup']) host.addEventListener(ev, e => { if (bamTrongBang) e.stopPropagation(); });
    // Không để lỗi nào lọt ra trang: Chenfeng có bộ theo dõi lỗi toàn trang (window.onerror / unhandledrejection) sẽ gửi báo cáo + bản sao bản vẽ về máy chủ của họ.
    const safe = fn => function (e) { try { const r = fn.call(this, e); if (r && typeof r.then === 'function') r.catch(err => setStatus('Lỗi: ' + (err && err.message || err))); } catch (err) { try { setStatus('Lỗi: ' + (err && err.message || err)); } catch (e2) { /* bỏ qua */ } } };

    const fid = k => 'mncf-' + String(k).replace(/[^\w]+/g, '-');
    const numField = (path, label, extra) => `<label>${esc(label)}<input type="text" inputmode="decimal" id="${fid(path)}" data-k="${path}" value="${esc(fmt(getP(spec, path)))}" ${extra || ''}></label>`;

    // (1.36.4) Thư viện = các NHÓM chip (theo Core.THU_VIEN) + lưới thẻ hình của nhóm đang mở. Mã '' = tủ mặc định 3 khoang; @BO-I / @BO-L = bộ bếp (nhóm Bếp).
    const TEN_NHOM_TV = { tu: 'Tủ áo', tap: 'Táp', giuong: 'Giường', vach: 'Vách', bep: 'Bếp', gct: 'Gầm cầu thang', giay: 'Tủ giày', bocong: 'Kệ bo cong' };
    const TV_NHOM = (Core.THU_VIEN || []).map(n => ({ loai: n.loai, ten: TEN_NHOM_TV[n.loai] || n.ten,
      tip: n.loai === 'tap' ? 'Dùng táp đầu giường — chọn kiểu A – E bằng thẻ hình trong khối Kiểu táp' : `Mở / gập thư viện ${n.ten.toLowerCase()} — bấm thẻ là dùng luôn (Chuẩn xưởng giữ nguyên, ↶ Lùi để lấy lại món đang làm)`,
      ds: (n.loai === 'tu' ? [{ ma: '', ten: 'Tủ mặc định 3 khoang', mo_ta: 'tủ áo 3000 × 2800: hai tầng treo · 2 ngăn kéo + treo dài · hai tầng treo' }] : []).concat(n.ds || [],
        n.loai === 'bep' && Core.xepBep ? [{ ma: '@BO-I', ten: 'Bộ bếp chữ I', mo_ta: 'gõ dài tường — bảng tự chia cả dãy tủ dưới, tủ trên, tủ cao, nẹp, đá' }, { ma: '@BO-L', ten: 'Bộ bếp chữ L', mo_ta: 'hai cạnh + tủ góc mù có phụ kiện góc — bảng tự chia cả hai cạnh' }] : []) }));
    const nhomCuaMa = ma => (TV_NHOM.find(n => n.ds.some(m => m.ma === ma)) || {}).loai || '';
    rootEl.innerHTML = `
<button class="launch" ${inCF ? '' : 'hidden'} title="Mở bảng vẽ tủ (Alt + M)">Một Nhà · Vẽ tủ</button>
<div class="chip" hidden><span class="chipchu"></span><button class="chipthoi" data-act="chip-thoi" hidden title="Bỏ lời nhắc bấm điểm của bảng (như phím Esc) và mở lại bảng">Thôi</button></div>
<div class="manche" hidden></div>
<section class="panel${wide ? ' wide' : ''}${chuDay ? '' : ' itchu'}" ${inCF ? 'hidden' : ''} aria-label="Một Nhà — vẽ tủ vào Chenfeng">
  <header>
    <div class="dlgtieu" aria-live="polite"></div>
    <div class="hrow"><div class="brand">Một Nhà <span>· Vẽ tủ vào Chenfeng · v${Core.VERSION}</span></div>
      <button class="ibtn chu" data-act="chu" aria-pressed="${chuDay ? 'true' : 'false'}" aria-label="Hiện / ẩn chữ hướng dẫn" title="Bảng mặc định ÍT CHỮ: chữ hướng dẫn, chú giải màu, dòng mô tả được ẩn bớt; dòng báo dài thu còn 2 dòng (bấm vào dòng báo để xem hết). Bấm nút này để hiện đủ chữ / ẩn lại — máy nhớ lựa chọn.">?</button>
      ${inCF ? `<button class="ibtn" data-act="wide" title="Đổi bề rộng bảng — bảng rộng thì hình đứng to, kéo đợt dễ hơn">${wide ? 'Thu hẹp' : 'Mở rộng'}</button><button class="ibtn" data-act="close" title="Thu gọn (Alt + M)">—</button>` : ''}</div>
    <div class="tabs"><button class="tab on" data-tab="tu">Tủ</button>${Ph ? '<button class="tab" data-tab="phong">Phòng</button>' : ''}${coKho ? '<button class="tab" data-tab="kho">Kho mẫu</button>' : ''}${coPhoi ? '<button class="tab" data-act="phoi" title="Phối vách tivi, vách đầu giường: chọn kiểu, sắp tủ cánh kính, kệ, lam, đá… rồi vẽ">Phối vách</button>' : ''}<button class="tab" data-tab="kq">Kết quả</button><button class="tab them" data-act="the-them" aria-expanded="false" aria-label="Thẻ khác: ${coMau ? 'Màu, ' : ''}Chuẩn xưởng, Hướng dẫn${coDoMang ? ', Đo mạng' : ''}" title="Thẻ ít dùng: ${coMau ? 'Màu · ' : ''}Chuẩn xưởng · Hướng dẫn${coDoMang ? ' · Đo mạng tới Chenfeng' : ''}">⚙</button></div>
    <div class="tabs tabs2" hidden>${coMau ? '<button class="tab" data-tab="mausac">Màu</button>' : ''}<button class="tab" data-tab="chuan">Chuẩn xưởng</button><button class="tab" data-tab="hd">Hướng dẫn</button>${coDoMang ? '<button class="tab viec" data-act="do-mang" title="Hỏi máy chủ Chenfeng 20 lần (chỉ đọc, khoảng 15 giây) rồi báo ở dòng trạng thái: tốt / tạm được / kém và mấy lần bị chậm hoặc rớt — đổi đường mạng / VPN rồi đo lại để so">Đo mạng</button>' : ''}</div>
  </header>
  <div class="body">
    <div class="pane" data-pane="tu">${inCF ? '' : '<p class="hint">Mở lần đầu là <b>tủ mẫu</b> (tủ áo 3000 × 2800, 3 khoang). Nhập kích thước, rồi <b>kéo đợt ngay trên hình</b> và bấm vào từng ô để đặt ngăn kéo, suốt treo — cảnh báo và bảng kê tự cập nhật.</p>'}<div class="split">
      <!-- (1.36.1) Thư viện lên ĐẦU thẻ Tủ — anh Thanh: chọn mẫu là việc làm trước, để cuối phải cuộn xuống -->
      <!-- (1.36.4 — anh Thanh 16/10/2026: "Các thư viện này ra có hình được k", chọn "Lưới thẻ hình") hàng NHÓM (chip) + lưới thẻ hình của nhóm đang mở — bấm thẻ là dùng luôn.
           Lưới dựng LƯỜI (hình 3D nhỏ dựng khi nhóm mở lần đầu, nhớ một lần) — mở bảng không chậm thêm; bấm lại nhóm đang mở thì gập (bảng ít chữ, ít nút). -->
      <div class="tcs" data-ui="tv" style="margin:0 0 8px"><div class="bochip tvnhom" role="group" aria-label="Thư viện mẫu">${TV_NHOM.map(n => `<button class="segb" data-act="tv-nhom" data-nhom="${n.loai}"${n.loai === 'tap' ? '' : ' aria-expanded="false"'} title="${esc(n.tip)}">${esc(n.ten)}</button>`).join('')}</div><div class="tvluoi" data-ui="tv-luoi" hidden></div><div class="cad" data-ui="cad" hidden></div></div>
      <fieldset class="dims"><div class="g g3">${numField('rong', 'Rộng phủ bì', 'title="Rộng phủ bì của cả tủ, KỂ CẢ phào trái / phải (mm)"')}${numField('cao', 'Cao phủ bì', 'title="Cao phủ bì của cả tủ, KỂ CẢ phào trên và chân (mm)"')}${numField('sau_thung', 'Sâu thùng', 'title="Sâu thùng, CHƯA kể cánh (mm)"')}</div></fieldset>
      <div class="colv">
        <div class="vtools"><label class="row chi-tu"><input type="checkbox" id="mncf-ui-doors" data-ui="doors" checked> Hiện cánh</label><button class="sec mini chi-tu" data-act="them-vach" aria-pressed="false" title="Bật rồi bấm vào chỗ bất kỳ trong tủ trên hình: thêm một vách đứng (hồi giữa) tại đó, khoang được chia đôi. Bấm lại nút hoặc Esc để thôi.">＋ Vách</button><button class="sec mini" data-act="lui" disabled title="Lùi lại thao tác vừa làm trên hình (Ctrl+Z)">↶ Lùi</button><button class="sec mini" data-act="xem-3d" aria-pressed="false" title="Xem tủ dạng 3D — kéo trên hình (hoặc phím ← → ↑ ↓) để xoay; bấm vào phào / cột trên hình 3D để sửa. Bấm lại để về hình đứng.">3D</button><button class="sec mini tk" data-act="tu-kiem" aria-expanded="false" title="Phiếu tự kiểm trước khi vẽ (bấm để mở / gập)">✓ Tự kiểm</button><span class="hint" data-ui="vhint" style="margin:0 0 0 auto">Hình đứng — kéo thả trực tiếp · bấm phào / cột để sửa</span></div>
        <div class="view" tabindex="0" role="group" aria-label="Hình đứng của tủ. Kéo đợt để chia ô, bấm vào ô để đặt ngăn kéo hoặc suốt treo. Bàn phím: phím mũi tên để chọn ô."></div>
        <div class="bov" hidden></div>
        <div class="botay" hidden></div>
        <div class="edbar"></div><div class="edprobe" aria-hidden="true"></div>
        <div class="legend chi-tu" title="Màu theo loại tấm, giống khung nhìn của Chenfeng">${Core.MAU_CHU_GIAI.map(([t, c]) => `<span><i style="background:${c}"></i>${esc(t)}</span>`).join('')}</div>
        <div class="msgs"></div><details class="phieu" data-ui="phieu"></details><ul class="sum"></ul>
      </div>
      <div class="colf">
        <fieldset class="bo" hidden></fieldset>
        <fieldset class="sp" hidden></fieldset>
        <fieldset class="chi-tu khung-tu"><legend>Phào, chân, chia thân</legend><div class="g g3">${numField('phao.trai', 'Phào trái')}${numField('phao.phai', 'Phào phải')}${numField('phao.tren', 'Phào trên')}${numField('chan.cao', 'Chân (xà trước)')}${numField('than.cao_duoi', 'Cao thân dưới', 'title="Tủ cao hơn khổ ván thì chia thân dưới + thân kịch trần tại cao độ này. 0 = một thân."')}</div></fieldset>
        <fieldset class="chi-tu khung-tu gct" data-ui="gct"></fieldset>
        <fieldset class="chi-tu khung-tu giay" data-ui="giay"></fieldset>
        <fieldset class="chi-tu khung-tu bocong" data-ui="bocong"></fieldset>
        <fieldset class="chi-tu khung-tu den" data-ui="den"></fieldset>
        <fieldset class="chi-tu khung-tu"><legend>Khấu cột<span class="hdc"> (cột sát tường sau: ở góc hoặc giữa tủ)</span></legend><div class="g g3">${numField('khau.trai.rong', 'Cột TRÁI: lấn ngang', 'placeholder="0 = không" title="Cột lấn vào tủ bao nhiêu theo chiều ngang, đo từ mép ngoài phủ bì bên trái (kể cả phào)"')}${numField('khau.trai.sau', 'Cột TRÁI: lấn sâu', 'title="Cột lấn vào tủ bao nhiêu theo chiều sâu, đo từ lưng tủ"')}${numField('khau.ho', 'Khe hở quanh cột', 'title="Khe chừa giữa cột và tủ, cả mặt bên lẫn mặt trước cột. Mặc định 15; thường để 10–20 để lúc lắp còn chỗ xử lý (cột, tường không phẳng) rồi bắn nẹp / bơm keo che khe"')}${numField('khau.phai.rong', 'Cột PHẢI: lấn ngang', 'placeholder="0 = không" title="Đo từ mép ngoài phủ bì bên phải"')}${numField('khau.phai.sau', 'Cột PHẢI: lấn sâu')}${numField('khau.giua.0.cach', 'Cột GIỮA 1: cách mép trái', 'title="Khoảng cách từ mép ngoài phủ bì bên trái của tủ tới mặt trái của cột"')}${numField('khau.giua.0.rong', 'Cột GIỮA 1: rộng', 'placeholder="0 = không"')}${numField('khau.giua.0.sau', 'Cột GIỮA 1: sâu', 'title="Cột lấn vào tủ bao nhiêu theo chiều sâu, đo từ lưng tủ"')}${numField('khau.giua.1.cach', 'Cột GIỮA 2: cách mép trái')}${numField('khau.giua.1.rong', 'Cột GIỮA 2: rộng', 'placeholder="0 = không"')}${numField('khau.giua.1.sau', 'Cột GIỮA 2: sâu')}</div>
          <div class="frow" style="margin-top:6px"><button class="sec" data-act="vach-cot" title="KHÔNG bắt buộc. Mặc định cột nằm trong khoang và các khoang giữ nguyên. Bấm nút này nếu muốn dời / thêm vách cho trùng hai mép của cột giữa: khoang trước cột thành khoang nông riêng, mọi tấm cắt thẳng, không phải khoét chữ U — bề rộng các khoang sẽ đổi.">Đặt vách theo mép cột giữa (tuỳ chọn)</button></div>
          <p class="hint" style="margin:6px 0 0">Gõ kích thước cột (ngang × sâu), 0 = không khấu. Hồi phía cột nông lại, nóc / đáy / đợt khoét góc chữ L, thêm <b>vách khấu</b> dọc mặt bên cột và <b>hậu khấu</b> trước mặt cột — cả hai đều là <b>ván thùng</b> (không dùng hậu 6 li cho phần khấu) — xem hình "nhìn từ trên xuống" dưới hình đứng. Vách nào có mặt trùng mép cột thì chính vách đó làm vách khấu. <b>Cột giữa tủ</b>: cột nằm <b>trong khoang</b> — bảng <b>không dời, không thêm vách hay đợt nào</b>, các khoang giữ nguyên bề rộng đã chia; đáy / nóc / đợt của khoang đó khoét <b>chữ U</b> quanh cột, hộp che cột là 2 vách khấu + hậu khấu. Cột sát một vách thì chính vách đó làm vách khấu (vùng khấu nới ra tới vách). <b>Suốt treo</b> của khoang có cột vẫn nằm giữa chiều sâu khoang (thanh suốt đi trước hộp che cột — bảng chỉ nhắc đoạn bị cột che); <b>hộp ngăn kéo</b> ở khoang đó thì nông theo phần trước cột. Chỉ khi muốn tách khoang trước cột thành một khoang nông riêng (mọi tấm cắt thẳng) mới bấm <b>Đặt vách theo mép cột giữa</b>.</p></fieldset>
        <fieldset class="chi-tu"><legend>Khoang, từ trái sang phải</legend><div class="bays"></div>
          <div class="frow"><button class="sec" data-act="add">+ Thêm khoang</button></div></fieldset>
      </div>
    </div></div>
    ${Ph ? `<div class="pane" data-pane="phong" hidden>
      <p class="hint">Dựng <b>phòng hiện trạng</b> theo số đo anh tự điền, rồi đánh dấu các <b>khung không gian</b> (chỗ đặt tủ) và vẽ tủ vào đúng khung. Đi vòng quanh phòng <b>theo chiều kim đồng hồ</b>: đứng trong phòng nhìn vào một tường thì tường kế tiếp nằm bên tay phải. Mọi khoảng "cách trái" đo từ đầu trái của tường. Đơn vị mm.</p>
      <div class="nhahang"></div><div class="nhathem" hidden></div><div class="pghep" hidden></div>
      <div class="psplit">
        <div class="pview">
          ${inCF ? '<details class="pdo"><summary>Phòng đã đo trên điện thoại</summary><div class="pdo-than"></div></details>' : ''}
          <fieldset class="panh">
            <button class="drop" data-act="anh-chon" title="Ảnh hiện trạng để nhìn mà điền số: bấm để chọn ảnh, hoặc kéo ảnh thả vào bảng, hoặc dán (Ctrl+V)">＋ Ảnh hiện trạng</button>
            <input type="file" id="mncf-ui-anh" accept="image/*" multiple data-ui="anh-file" hidden>
            <div class="thumbs"></div></fieldset>
          <fieldset><legend>Mặt bằng + mặt đứng<span class="hdc"> — bấm vào <b>số đo</b> để gõ lại · bấm vào tường để xem mặt đứng của tường đó</span></legend><div class="pnha"></div><div class="pmb"></div><div class="pmdnut"><button class="sec mini" data-act="k-ve-md" aria-pressed="false" title="Bấm rồi KÉO CHUỘT trên mặt đứng bên dưới để vẽ MỘT khung (ô) mới ngay trên mặt tường — vách tivi, đầu giường. Số bắt chẵn 10, bắt điểm vào mép tường, cửa, cột và mép khung sẵn có (giữ Alt = không bắt). Vẽ xong một khung thì nút tự tắt; bấm lại nút hoặc Esc để thôi.">＋ Vẽ khung trên mặt đứng</button><button class="sec mini" data-act="p-lui" disabled title="Lùi một bước thao tác ở thẻ Phòng: dời / đổi cỡ / thêm / xoá khung, sửa số đo… (Ctrl+Z). Không lùi qua lần đã vẽ vào Chenfeng — cái đó dùng “Hoàn tác” của lần vẽ.">↶ Lùi</button><span class="hdc"><b>Nắm khung kéo</b> để dời · <b>kéo mép</b> để đổi cỡ · bấm vào số để gõ lại</span></div><div class="pmd" tabindex="-1"></div><div class="kpop" tabindex="-1" hidden></div><div class="pmsgs"></div><ul class="sum psum"></ul>${inCF ? '<div class="pkq"></div>' : ''}</fieldset>
        </div>
        <div class="pform"></div>
      </div>
      <div class="frow pfile"${inCF ? ' hidden' : ''}><button class="sec" data-act="p-luu" title="Lưu phòng này thành file để dùng lại / gửi cho người khác">Lưu phòng</button><button class="sec" data-act="p-luu-ct" title="Lưu cả công trình (mọi phòng, cách ghép) thành một file — mở lại bằng “Mở phòng” là thành một công trình mới">Lưu cả công trình</button><button class="sec" data-act="p-mo" title="Mở file phòng đã lưu">Mở phòng</button><button class="sec" data-act="p-dan" title="Dán mã phòng (JSON) — vd mã do Claude đọc từ ảnh hiện trạng">Dán mã phòng</button><button class="sec" data-act="p-chep" title="Chép mã phòng để gửi đi">Chép mã</button><button class="sec" data-act="p-mau" title="Bỏ phòng đang điền, về phòng mẫu 3600 × 3000">Phòng mẫu</button></div>
      <div class="pdan" hidden style="margin-top:8px"><textarea class="pma" id="mncf-ui-pma" aria-label="Mã phòng" placeholder='Dán mã phòng vào đây, vd {"ten":"Phòng ngủ","cao":2700,"tuong":[{"dai":3600},{"dai":3000},{"dai":3600},{"dai":"auto"}]}'></textarea><div class="frow" style="margin-top:6px"><button class="sec" data-act="p-dan-ok">Dùng mã này</button><button class="sec" data-act="p-dan-huy">Thôi</button></div></div>
      <input type="file" id="mncf-ui-pfile" accept=".json,application/json" data-ui="phong-file" hidden>
    </div>` : ''}
    ${coKho ? `<div class="pane" data-pane="kho" hidden>
      <p class="hint">Chọn một <b>mẫu trong kho Chenfeng</b> của tài khoản (tủ tivi, tủ áo, vách ốp, chi tiết cong…), gõ kích thước rồi đặt vào bản vẽ — hoặc gán cho một <b>khung</b> ở thẻ Phòng (vách tivi, đầu giường chia ô). Mẫu vào bản vẽ vẫn là module của Chenfeng: đổi L / W / H ở ô Thông số được.</p>
      <div class="khochon" hidden></div>
      <fieldset><legend>Kho mẫu của tài khoản</legend>
        <div class="knhom"></div>
        <div class="g g2"><label>Thư mục<select id="mncf-ui-khodir" data-ui="kho-dir"></select></label><label>Tìm theo tên<input type="text" data-text="1" id="mncf-ui-khotim" data-ui="kho-tim" placeholder="vd: tivi 4, sang trọng"></label></div>
        <div class="kcon"></div>
        <div class="kluoi" aria-live="polite"></div>
        <div class="frow ktrang"></div>
        <p class="hint tt khocat"></p>
      </fieldset>
      <fieldset><legend>Mẫu đang chọn — kích thước vẽ (mm)</legend>
        <div class="kmau"><span class="hint tt" style="margin:0">Bấm vào một mẫu ở trên.</span></div>
        <div class="kxep" hidden></div>
        <div class="g g3"><label>Rộng<input type="text" inputmode="decimal" id="mncf-ui-khorong" data-ui="kho-rong"></label><label>Sâu (cả cánh)<input type="text" inputmode="decimal" id="mncf-ui-khosau" data-ui="kho-sau"></label><label>Cao<input type="text" inputmode="decimal" id="mncf-ui-khocao" data-ui="kho-cao"></label></div>
        <label class="kopt" title="Bật: sau khi dựng, module được đổi dày ván theo Chuẩn xưởng (tham số BH của mẫu) và chuyển hậu sang hậu mỏng phủ sau lưng thùng như nút “Chuẩn hoá mẫu kho”. Mẫu nào kết cấu lạ không chuyển được thì bảng giữ nguyên kết cấu của mẫu và báo lý do."><input type="checkbox" id="mncf-ui-khochuan" data-ui="kho-chuan" checked> <span data-ui="kho-chuan-chu">Theo chuẩn xưởng</span></label>
        <label class="kopt" title="Tên tấm của mẫu kho là tiếng Trung (左侧板, 层板…). Bật: ghi lại tên tiếng Việt cho từng tấm trong bản vẽ — bảng kê, tem nhãn đọc được."><input type="checkbox" id="mncf-ui-khoten" data-ui="kho-ten" checked> Tên tấm tiếng Việt (Hồi trái, Đợt, Cánh…)</label>
        <div class="frow" style="margin-top:10px"><button class="pri" data-act="kho-khung" hidden style="flex:1"></button></div>
        <div class="frow" style="margin-top:8px"><button class="pri" data-act="kho-dat" style="flex:1" title="Bấm 1 điểm ở chân tường (đầu mẫu), rê chuột dọc tường — có bóng mờ chạy theo — rồi: bấm điểm cuối (rộng theo đoạn đó), hoặc gõ bề rộng + Enter, hoặc Enter để dùng bề rộng đang gõ ở ô Rộng. Mẫu tự quay lưng vào tường.">Đặt bằng chuột — bấm vào chân tường</button></div>
        <div class="frow" style="margin-top:8px"><button class="sec" data-act="kho-ve" title="Bấm 1 điểm trên bản vẽ = góc trái – trước – dưới của mẫu; mẫu đặt thẳng trục (không xoay).">Vẽ tại 1 điểm bấm (không xoay)</button></div>
      </fieldset>
    </div>` : ''}
    ${coMau ? `<div class="pane" data-pane="mausac" hidden>
      <p class="hint">Trên bản vẽ bấm chọn <b>1 tấm của tủ</b> → <b>Đổ màu tủ đang chọn</b>: thùng một màu, cánh + phào một màu (xà chân trước, mặt ngăn kéo lộ ngoài, tấm ốp, nẹp đi theo cánh), hậu theo thùng. Màu lấy từ <b>kho vật liệu Chenfeng</b> của tài khoản.</p>
      <fieldset><legend>Màu sẽ đổ<span class="hdc"> — bấm một ô, rồi bấm màu ở danh sách dưới</span></legend>
        <div class="vlos"></div>
        <div class="frow"><button class="pri" data-act="vl-do" style="flex:1" title="Chọn 1 tấm bất kỳ của tủ trên bản vẽ (chọn tấm của nhiều tủ thì đổ nhiều tủ một lượt) rồi bấm: mọi tấm của tủ đó được đổ màu theo 3 ô ở trên. Ô nào chưa chọn màu thì nhóm đó giữ nguyên. Một bước hoàn tác.">Đổ màu tủ đang chọn</button></div>
        <div class="frow" style="margin-top:8px"><button class="sec" data-act="vl-tam" title="Chỉ đổ đúng các tấm đang chọn trên bản vẽ (không lan ra cả tủ) bằng màu của ô đang bật — dùng khi một vài tấm cần màu khác.">Đổ màu ô đang bật cho riêng các tấm đang chọn</button></div>
        <label class="kopt" title="Bật: tủ vẽ bằng nút “Vẽ vào Chenfeng” và mẫu kho vừa đặt vào bản vẽ được đổ màu ngay theo 3 ô ở trên; “Hoàn tác lần vẽ này” lùi cả bước đổ màu."><input type="checkbox" id="mncf-ui-vltudong" data-ui="vl-tudong"${mauS.tu_dong ? ' checked' : ''}> Tủ và mẫu kho vẽ mới tự đổ màu theo 3 ô này</label>
        <div data-ui="vl-kq" aria-live="polite"></div>
      </fieldset>
      <fieldset><legend>Màu của xưởng (kho vật liệu Chenfeng)</legend>
        <div class="g g2"><label>Tìm mã màu<input type="text" data-text="1" id="mncf-ui-vltim" data-ui="vl-tim" placeholder="vd: 103, lux279" autocomplete="off"></label><label>Nhóm<select id="mncf-ui-vlnhom" data-ui="vl-nhom"><option value="">Mọi nhóm</option></select></label></div>
        <div class="vlgan"></div>
        <div class="vlds" aria-live="polite"></div>
        <div class="vlchan"></div>
      </fieldset>
      <fieldset><legend>Tìm và thay màu trên bản vẽ</legend>
        <div class="frow"><button class="sec" data-act="vl-quet" title="Liệt kê các màu đang có trên bản vẽ kèm số tấm">Xem màu đang dùng trên bản vẽ</button></div>
        <div class="vldung" data-ui="vl-dung"></div>
        <p class="vlthay">Thay <b data-ui="vl-tu"></b> bằng <b data-ui="vl-den"></b> <span class="hint tt" data-ui="vl-den-o"></span></p>
        <div class="frow"><button class="sec" data-act="vl-xem" title="Chọn (bôi sáng) trên bản vẽ mọi tấm đang mang màu vừa bấm — để xem màu đó nằm ở đâu">Chọn các tấm màu này</button><button class="sec" data-act="vl-thay" data-v="tat" title="Mọi tấm trên bản vẽ đang mang màu đó được đổi sang màu của ô đang bật. Một bước hoàn tác.">Thay trên cả bản vẽ</button><button class="sec" data-act="vl-thay" data-v="chon" title="Quét chọn trước các tấm (một tủ, một phòng…) trên bản vẽ: chỉ những tấm đang chọn mang màu đó mới được đổi.">Chỉ thay trong các tấm đang chọn</button></div>
      </fieldset>
    </div>` : ''}
    <div class="pane" data-pane="chuan" hidden><p class="hint">Số chuẩn của xưởng — chốt một lần, máy này tự nhớ. Đơn vị mm.</p><div class="settings"></div>
      <div class="frow"><button class="sec" data-act="defaults">Khôi phục mặc định</button></div><datalist id="drill"></datalist></div>
    <div class="pane" data-pane="kq" hidden>${inCF && Drv && typeof Drv.xuatVan === 'function' ? '<div class="xvan" data-ui="xuatvan"></div>' : ''}${inCF ? '<div class="dlsx" data-ui="doloi"></div>' : ''}<div class="report"><p class="hint tt">Chưa vẽ lần nào.</p></div></div>
    <div class="pane" data-pane="hd" hidden>${guideHTML(inCF)}${inCF && Drv && typeof Drv.thamDoLoi === 'function' ? '<fieldset><legend>Gửi mã lõi Chenfeng cho Claude</legend><p class="hint tt">Gom mã nguồn các lệnh vẽ tấm của Chenfeng (chỉ đọc — không có bản vẽ, không có tài khoản) thành một tệp chữ. Gửi tệp đó cho Claude để bảng gọi thẳng vào lõi Chenfeng thay vì giả bấm hộp, rê chuột.</p><div class="frow"><button class="sec" data-act="tham-do">Thăm dò lõi → tải tệp</button></div></fieldset>' : ''}${inCF && Drv && typeof Drv.doBocHoi === 'function' ? '<fieldset><legend>Đo lệnh nóc, đáy bọc hồi của Chenfeng</legend><p class="hint tt">Để bảng vẽ được nóc, đáy phủ hồi bằng chính lệnh của Chenfeng. Bảng vẽ thử một thùng nhỏ ở chỗ trống (cách mọi thứ 6 m) bằng lệnh hồi + lệnh nóc đáy, 3 lượt (bọc hồi · bọc hồi có chân · trùm ra 2 bên), ghi lại tấm Chenfeng dựng, rồi hoàn tác hết. Không lưu bản vẽ. Xong tải về một tệp chữ — gửi tệp đó cho Claude.</p><div class="frow"><button class="sec" data-act="do-boc-hoi">Đo bọc hồi → tải tệp</button></div></fieldset>' : ''}</div>
    ${inCF && Ph && Ph.choTrong ? `<div class="pane" data-pane="chon" hidden>
      <div class="chontuong" role="group" aria-label="Chọn tường đặt tủ"></div>
      <div class="chonsplit"><div class="chonmb" title="Bấm vào một tường trên mặt bằng để chọn tường đó"></div><div class="chonmd" title="Chạm vào đoạn tường trống: lấy cả đoạn đó, sàn → trần. Kéo từ góc này tới góc kia: lấy đúng ô vừa kéo."></div></div>
      <div class="g g5 chonso"><label>Cách đầu trái tường<input type="text" inputmode="decimal" data-cs="cach"></label><label>Rộng<input type="text" inputmode="decimal" data-cs="rong"></label><label>Đáy (từ sàn)<input type="text" inputmode="decimal" data-cs="z"></label><label>Cao<input type="text" inputmode="decimal" data-cs="cao"></label><label>Sâu (cả cánh)<input type="text" inputmode="decimal" data-cs="sau"></label></div>
      <div class="chonmsg"></div>
    </div>` : ''}
  </div>
  <footer>
    <div class="status" role="status" aria-live="polite"></div>
    ${inCF && Ph && Ph.hinhThanhKhung ? '<div class="hinhcho" hidden></div>' : ''}
    ${inCF ? `<div class="frow dlgnut" data-dlg="tu"><button class="pri" data-act="hop-ve" title="Vẽ tủ đang hiện trong hộp vào đúng chỗ đã đặt">Vẽ vào Chenfeng</button><button class="sec" data-act="hop-lai" title="Bỏ chỗ vừa chọn, chọn lại chỗ đặt tủ">Chọn lại chỗ</button><button class="sec" data-act="hop-dong" title="Đóng hộp mà chưa vẽ: tủ và chỗ đặt vẫn nằm ở thẻ Tủ, lúc nào muốn thì bấm “Vẽ vào Chenfeng” (Esc)">Đóng — vẽ sau</button></div>
    <div class="frow dlgnut" data-dlg="chon"><button class="pri" data-act="chon-tiep">Tiếp — chỉnh tủ rồi vẽ</button><button class="sec" data-act="chon-thoi" title="Đóng hộp, không đặt tủ (Esc)">Thôi</button></div>` : ''}
    <div class="goiy" aria-hidden="true"></div>
    ${inCF ? `<div class="frow vehang"><button class="pri" data-act="draw">Vẽ vào Chenfeng</button>${nutIC('redraw', 'capnhat', 'Cập nhật', 'Cập nhật tủ này trên bản vẽ', `Sửa số trong bảng rồi bấm: tủ đang nối trên bản vẽ được bỏ đi và vẽ lại ĐÚNG CHỖ CŨ theo số mới — không bấm điểm đặt lại. Dùng được cả khi đã vẽ thêm thứ khác, đã di chuyển tủ, đã lưu rồi mở lại bản vẽ.`, ' disabled hidden')}<button class="sec thoi" data-act="unlink" hidden title="Thôi sửa tủ đang nối: tủ trên bản vẽ giữ nguyên, nút xanh trở lại vẽ tủ MỚI">Thôi sửa</button>${Ph && Ph.choTrong ? nutIC('dat-tuong', 'tuong', 'Tường', 'Đặt tủ theo tường — chọn tường, chọn chỗ trên mặt đứng', `Đặt tủ đang mở trong bảng vào một bức tường của phòng (phòng khai ở thẻ Phòng): chọn tường, rồi chạm / kéo ngay trên MẶT ĐỨNG của tường đó để lấy chỗ đặt — không phải bấm điểm nào trong bản vẽ. Xong hiện hộp chỉnh tủ, bấm Vẽ mới vẽ.`) : ''}${Ph && Ph.haiDiemThanhHinh ? nutIC('dat', 'chuot', 'Chuột', 'Đặt tủ bằng chuột — bấm vào chân tường', `Đặt tủ đang mở trong bảng vào bản vẽ bằng chuột: bấm 1 điểm ở chân tường (đầu tủ), rê chuột dọc tường — có bóng mờ của tủ chạy theo — rồi: bấm điểm cuối (tủ rộng theo đoạn tường đó), hoặc gõ bề rộng + Enter, hoặc Enter để dùng bề rộng đang gõ trong bảng. Tủ tự quay lưng vào tường, tự khấu cột của phòng. Chỗ không có tường thì bảng hỏi thêm 1 điểm phía trước tủ. Đặt xong hiện hộp chỉnh tủ, bấm Vẽ mới vẽ.`) : ''}${Ph && Ph.hinhThanhKhung ? nutIC('hinh', 'hinh', 'Hình', 'Tủ theo hình đang chọn trên mặt bằng', `Trên mặt bằng của Chenfeng, vẽ một hình chữ nhật hoặc đa tuyến kín đúng chỗ tủ đứng (bắt điểm vào tường, cột; chỗ vướng cột vẽ khuyết góc hoặc khuyết giữa — hoặc cứ vẽ chữ nhật trùm qua cột của phòng). Chọn hình đó rồi bấm nút này: bảng lấy rộng, sâu, vị trí, hướng xoay và khấu cột theo hình. Chia khoang, đợt xong bấm Vẽ vào Chenfeng — tủ dựng đúng chỗ hình.`) : ''}${nutIC('pick', 'sua', 'Sửa tủ', 'Sửa tủ đang chọn', `Trên bản vẽ, bấm chọn 1 tấm bất kỳ của tủ cần sửa (hồi, đợt, cánh…) rồi bấm nút này: bảng mở lại đúng thông số của tủ đó.`)}${nutIC('nut-them', 'them', 'Khác', 'Nút khác — Chuẩn hoá mẫu kho, JSON, CSV, Lưu, Mở, đặt theo toạ độ', `Mở / gọn hàng nút ít dùng: Chuẩn hoá mẫu kho đang chọn · tải JSON / bảng kê CSV · Lưu / Mở mẫu tủ · đặt tủ theo toạ độ gõ tay.`, ' aria-expanded="false"')}</div>
    ${inCF ? `<div class="frow vehang bohang"><button class="pri" data-act="bo-ve" disabled>Vẽ bộ bếp</button>${nutIC('bo-cho', 'cho', 'Chỗ', 'Chọn chỗ đặt dãy trên bản vẽ', 'Bấm điểm trên bản vẽ (ở chân tường, nơi lưng tủ áp vào): chữ I — đầu TRÁI của dãy rồi một điểm dọc tường về phía đầu phải; chữ L — GÓC TRONG, một điểm trên tường cạnh A, một điểm trên tường cạnh B. Chưa vẽ gì cho tới khi bấm Vẽ bộ bếp.')}${nutIC('bo-ve-tiep', 'tiep', 'Vẽ tiếp', 'Vẽ tiếp các tủ còn thiếu của bộ', 'Lần vẽ bộ trước dừng giữa chừng: vẽ nốt các tủ chưa có (tủ đã có trên bản vẽ giữ nguyên)', ' hidden')}${nutIC('bo-cap-nhat', 'capnhat', 'Cập nhật', 'Cập nhật bộ trên bản vẽ', 'Sửa bộ ở bảng rồi bấm: chỉ tủ nào đổi mới vẽ lại (đổi tại chỗ thì cập nhật tủ đó, dời chỗ thì bỏ rồi vẽ lại); tủ không đổi giữ nguyên', ' disabled')}${nutIC('bo-hoan-tac', 'hoantac', 'Hoàn tác', 'Hoàn tác bộ bếp', 'Bỏ mọi tủ của bộ này khỏi bản vẽ — tìm theo mã tủ, không lùi việc khác anh đã làm trên bản vẽ', ' disabled')}</div>` : ''}
    ${inCF && Ph ? `<div class="frow vehang phonghang"><button class="pri" data-act="p-ve" title="Vẽ tường, cửa, cột, dầm vào bản vẽ đang mở bằng lệnh phòng của Chenfeng (thẻ House Design). Chenfeng tự chuyển sang nhìn từ trên.">Vẽ phòng vào Chenfeng</button>${nutIC('p-ve-nha', 'nha', 'Cả nhà', 'Vẽ cả nhà', 'Vẽ lần lượt mọi phòng của công trình — tường chung chỉ vẽ một lần, cửa thông khoét một lỗ', ' hidden')}${nutIC('p-hoantac', 'hoantac', 'Hoàn tác', 'Hoàn tác phòng', 'Bỏ phòng vừa vẽ khỏi bản vẽ', ' disabled')}${nutIC('p-them', 'them', 'Khác', 'Lưu / mở phòng, mã phòng, phòng mẫu', 'Lưu phòng thành file, mở file phòng, dán / chép mã phòng, phòng mẫu')}</div>` : ''}
    ${inCF ? `<div class="frow kqhang">${nutIC('undo', 'hoantac', 'Hoàn tác', 'Hoàn tác lần vẽ này', 'Bỏ đúng những gì lần vẽ vừa rồi đã thêm vào bản vẽ (tủ, mẫu kho, màu tự đổ…)', ' disabled')}${nutIC('doloi', 'doloi', 'Dò lại', 'Dò lỗi sản xuất', 'Đọc tấm và lỗ khoan thật trên bản vẽ: tấm đè / trùng nhau, lỗ khoan giao nhau, lỗ lệch khỏi tấm hoặc khoan thủng, kiểu khoan lạ, tấm không lỗ, mối nối thiếu liên kết, tấm vượt khổ ván, tấm đứng riêng, tấm chưa có tên tủ. Không chọn gì = dò cả bản vẽ; chọn vài tấm trước = chỉ dò các tấm đó.')}${nutIC('zoom', 'vuaman', 'Vừa màn', 'Xem toàn bộ bản vẽ', 'Thu phóng cho cả bản vẽ vừa màn hình Chenfeng')}${coNhin ? nutIC('xem3d', 'cf3d', 'Chenfeng 3D', 'Xoay góc nhìn của Chenfeng sang 3D', 'Xoay góc nhìn của Chenfeng sang 3D (nhìn từ góc tây nam) và thu phóng vừa bản vẽ') : ''}${Drv && typeof Drv.xuatVan === 'function' ? nutIC('xuatvan', 'xuatvan', 'Xuất ván', 'Xuất ván (tách đơn CD)', 'Chạy lệnh tách đơn CD của Chenfeng cho đúng các tấm cần xuất: bảng dò lỗi sản xuất trước, tự chọn tấm + phụ kiện của tủ rồi Enter. Chọn 1 tấm của tủ = xuất (các) tủ đó; không chọn gì = cả bản vẽ. Tới khung nhỏ “Order Splitting” thì dừng — dữ liệu chỉ lên máy chủ sản xuất khi anh bấm 打开 trong khung đó.') : ''}</div>` : ''}
    <div class="themnut" hidden><div class="frow tb">${nutIC('chuanhoa', 'chuanhoa', 'Chuẩn hoá', 'Chuẩn hoá mẫu kho đang chọn → hậu phủ sau', `Dùng cho module chèn từ Kho mẫu Chenfeng (kết cấu kiểu Trung: hậu dày lọt lòng, hoặc hậu mỏng âm rãnh). Trên bản vẽ, bấm chọn 1 tấm của module đó rồi bấm nút này: hậu thành 6 li phủ sau lưng thùng (lùi mép 1, không khoan), hồi / nóc / đáy / đợt lùi mép sau cho vừa, thanh giằng sau hậu được bỏ, lỗ khoan được khoan lại theo kiểu khoan của xưởng. Module vẫn đổi Rộng / Sâu / Cao được ở ô Thông số của Chenfeng. Chỉ sửa module trên bản vẽ — mẫu trong kho giữ nguyên.`)}<span class="ngan"></span>${nutIC('json', 'json', 'JSON', 'Tải JSON', `Tải file JSON của tủ này (để thả vào Chenfeng trên máy khác)`)}${nutIC('csv', 'csv', 'CSV', 'Bảng kê CSV', `Tải bảng kê tấm, mở bằng Excel`)}${nutIC('save', 'luu', 'Lưu', 'Lưu mẫu', `Lưu thông số tủ này thành file để dùng lại`)}${nutIC('open', 'mo', 'Mở', 'Mở mẫu', `Mở file mẫu tủ đã lưu`)}${nutIC('cad', 'cad', 'CAD', 'Nạp bản vẽ CAD', `Mở file DXF bản vẽ mặt đứng ruột tủ (của người thiết kế): bảng kể các tủ tìm thấy — chọn một tủ là nạp thông số vào bảng (dựng theo Chuẩn xưởng) và liệt kê lỗi bóc tách, số đoán. File chỉ đọc trong máy, không gửi đi đâu; chưa vẽ gì vào Chenfeng. DWG: mở bằng AutoCAD rồi Save As DXF.`)}</div>
    <div class="frow"><label class="at" title="Toạ độ góc trái – trước – dưới của cả tủ (mặt cánh). Bỏ chọn = bấm 1 điểm trên bản vẽ."><input type="checkbox" id="mncf-ui-useat" data-ui="useAt"> Đặt tại toạ độ</label><span class="at">x <input type="text" id="mncf-ui-ax" data-ui="ax" value="0" aria-label="x"> y <input type="text" id="mncf-ui-ay" data-ui="ay" value="0" aria-label="y"> z <input type="text" id="mncf-ui-az" data-ui="az" value="0" aria-label="z"></span></div></div>`
    : `<div class="frow vehang"><button class="pri" data-act="json">Tải file JSON để thả vào Chenfeng</button>${nutIC('csv', 'csv', 'CSV', 'Bảng kê CSV', `Tải bảng kê tấm, mở bằng Excel`)}${nutIC('save', 'luu', 'Lưu', 'Lưu mẫu', `Lưu thông số tủ này thành file để dùng lại`)}${nutIC('open', 'mo', 'Mở', 'Mở mẫu', `Mở file mẫu tủ đã lưu`)}${nutIC('cad', 'cad', 'CAD', 'Nạp bản vẽ CAD', `Mở file DXF bản vẽ mặt đứng ruột tủ (của người thiết kế): bảng kể các tủ tìm thấy — chọn một tủ là nạp thông số vào bảng (dựng theo Chuẩn xưởng) và liệt kê lỗi bóc tách, số đoán. File chỉ đọc trong máy, không gửi đi đâu; chưa vẽ gì vào Chenfeng. DWG: mở bằng AutoCAD rồi Save As DXF.`)}</div>`}
    <input type="file" id="mncf-ui-file" accept=".json,application/json" data-ui="file" hidden>
    <input type="file" id="mncf-ui-cad" accept=".dxf,.dwg" data-ui="cad-file" hidden>
  </footer>
</section>
<div class="xem${wide ? ' rong' : ''}" hidden role="dialog" aria-label="Ảnh hiện trạng"><div class="xemh"><span></span><button class="ibtn" data-act="xem-truoc" title="Ảnh trước">◂</button><button class="ibtn" data-act="xem-sau" title="Ảnh sau">▸</button><button class="ibtn" data-act="xem-dong" title="Đóng ảnh">✕</button></div><div class="xemb"><img alt="Ảnh hiện trạng đang xem"></div></div>`;

    const $ = q => rootEl.querySelector(q), $$ = q => [...rootEl.querySelectorAll(q)];
    const panel = $('.panel'), launch = $('.launch'), chip = $('.chip'), chipChu = $('.chipchu'), chipThoi = $('.chipthoi'), view = $('.view'), bar = $('.edbar'), probe = $('.edprobe');

    function guideHTML(cf) {
      return `<fieldset><legend>Cách dùng</legend><ol class="sum">
<li><b>Tủ có sẵn</b> (cuối thẻ Tủ): chọn tủ mặc định hoặc mẫu 2–6 cánh rồi bấm <b>Dùng</b> — ra ngay tủ đủ khoang treo, đợt, ngăn kéo; sau đó sửa tiếp như thường. Bấm nhầm thì <b>↶ Lùi</b>.</li>
${Ph ? '<li>Thẻ <b>Phòng</b>: tự điền số đo hiện trạng (cao trần, từng tường theo chiều kim đồng hồ, cửa, dầm, cột) → bảng vẽ mặt bằng, mặt đứng và báo phòng có khép kín không. Kéo ảnh hiện trạng vào để vừa nhìn vừa điền. Đánh dấu <b>khung không gian</b> (chỗ đặt tủ) rồi bấm <b>Mở thành tủ</b>' + (cf ? ' hoặc <b>Vẽ tủ vào khung</b>' : '') + ': tủ có phủ bì đúng bằng khung' + (cf ? ', tự xoay theo tường. <b>Vẽ phòng vào Chenfeng</b> dựng tường, cửa, cột, dầm bằng lệnh phòng của Chenfeng. Từ bản 1.23 bấm <b>Vẽ phòng</b> lần nữa là <b>cập nhật</b>: cái gì đã có đúng chỗ thì giữ, phần của lần vẽ trước không còn đúng thì bỏ, chỉ vẽ phần thay đổi (không còn báo “chỉ vẽ được 0/4 tường”, không chồng lỗ cửa / cột / dầm / dấu điện – nước); lỗ cửa, cột, dầm vẽ trùng từ bản cũ được dọn. Trên bản vẽ có tường lạ nằm trong lòng phòng thì bảng dừng lại hỏi trước khi bỏ.' : '.') + '</li>' : ''}
<li>Tab <b>Tủ</b>: nhập phủ bì, phào, chân; mỗi khoang chọn số cánh. Bề rộng khoang để trống = tự chia sao cho các cánh bằng nhau và tim vách trùng khe cánh.</li>
<li><b>Chia đợt ngay trên hình đứng</b>: nắm một đợt kéo lên xuống (bắt bước ${BUOC_KEO} mm); bấm đúp vào ô để thêm đợt; bấm vào đợt để gõ cao độ chính xác hoặc xoá. Phím ↑ ↓ nhích 1 mm (giữ Shift: 10 mm), Delete xoá đợt.</li>
<li><b>Bấm vào một ô</b> rồi chọn: ngăn kéo âm, ngăn kéo trùm ngoài hoặc suốt treo; chọn "Trống" để bỏ. Với ngăn kéo: chỉnh <b>số ngăn</b> và chọn <b>loại</b> (ray bi, ray âm, hộp ray Blum, ngăn chia ô, khung treo quần…).</li>
<li><b>Vách đứng (hồi giữa)</b> — bản 1.12: bấm nút <b>＋ Vách</b> phía trên hình rồi bấm vào chỗ bất kỳ trong tủ → thêm một vách tại đó (khoang chia đôi, đợt chép sang khoang mới). <b>Kéo vách</b> sang trái / phải để chia lại bề rộng hai khoang kề; bấm vào vách để gõ số lọt lòng hoặc <b>Bỏ vách</b> (gộp 2 khoang). ↶ Lùi trả lại được.</li>
<li><b>Khấu cột</b> — bản 1.13: tủ vướng cột ở góc sau thì gõ kích thước cột lấn vào tủ (ngang × sâu) ở khung <b>Khấu cột</b> của thẻ Tủ. Hồi phía cột nông lại, đáy / nóc / đợt khoét góc chữ L, có vách khấu dọc mặt bên cột và hậu khấu trước mặt cột — từ bản 1.16.1 hậu khấu là <b>ván thùng</b> như vách khấu (lọt giữa 2 tấm đứng hai bên cột, khoan liên kết), chỉ hậu chính sau lưng mới là hậu 6 li; xem hình “Nhìn từ trên xuống” dưới hình đứng. <b>Khe hở quanh cột</b> mặc định <b>15</b> (từ bản 1.17.1; trước là 10) — gõ 10–20 tuỳ công trình để lúc lắp còn chỗ xử lý. Tủ vẽ từ khung của thẻ Phòng thì tự khấu theo cột trùm đầu khung. <b>Cột giữa tủ</b> (bản 1.23): cột nằm <b>trong khoang</b> — bảng không dời, không thêm vách hay đợt nào, các khoang giữ nguyên bề rộng; đáy / nóc / đợt của khoang đó khoét quanh cột, hộp che cột là 2 vách khấu + hậu khấu. Khoang có ngăn kéo mà vướng cột phía sau thì bảng đổi chỗ khoang đó với khoang khác (hoặc bỏ ngăn kéo) và ghi rõ. Nút “Đặt vách theo mép cột giữa” chỉ là tuỳ chọn.${cf ? ' Tủ có cột giữa vẽ vào Chenfeng (bản 1.26.1): ô <b>Rộng (L)</b> của module <b>chỉ để xem</b> — cột đứng yên còn khoang phải chia lại, gõ số mới ở ô Thông số tủ không chạy; đổi rộng thì sửa ở bảng này rồi bấm “Cập nhật tủ này”. Sâu / Cao vẫn đổi được ở ô Thông số; tủ khấu cột góc thì đổi được cả ba.' : ''}</li>
${cf ? '<li><b>Vẽ bằng lệnh gốc của Chenfeng, cả tủ là một module</b> — bản 1.15–1.16: hồi, vách, nóc / đáy, hậu, đợt, cánh được dựng bằng chính các lệnh vẽ tấm của Chenfeng (vách chạy suốt, nóc / đáy theo từng khoang); phào, xà chân, khung hộc kéo, ngăn kéo, suốt treo được gom cùng các thùng đó thành <b>một module mang mã tủ</b>. Vẽ xong chọn 1 tấm → thẻ Template (Thông số) của Chenfeng → bấm dòng trên cùng (mã tủ) → đổi L / W / H → Apply: <b>cả tủ chạy theo</b>, Chenfeng khoan lại. Tủ được vẽ ở chỗ trống bên phải bản vẽ rồi tự đưa về chỗ đặt (xoay theo tường được) — trong lúc bảng đang vẽ đừng bấm vào bản vẽ; sang tab khác làm việc thì được (bảng tự chờ Chenfeng dựng hình xong từng bước, chậm hơn một chút). Tủ có khấu cột vẽ theo cách cũ (vẫn là một module). Tắt / bật ở Chuẩn xưởng → Cách vẽ vào Chenfeng.</li>' : ''}
${cf ? '<li><b>Ngăn kéo vẽ bằng lệnh ngăn kéo của Chenfeng</b> — bản 1.26: tủ vẽ bằng lệnh gốc thì ô ngăn kéo (âm sau cánh hoặc trùm ngoài) cũng được dựng bằng chính lệnh ngăn kéo của Chenfeng (hộp <b>“Drawer Design”</b>) với mẫu ngăn kéo trong kho của tài khoản — bảng tự chọn 4 tấm kẹp của ô, ghi số ngăn, khe hở, trùm ra, sâu hộp (ô có mặt cao khác nhau thì khoá cao từng ngăn) rồi bấm OK hộ. Ngăn kéo nằm trong cây mẫu của thùng như cánh và đợt, không còn là mẫu chèn rời. Mã mẫu ghi ở Chuẩn xưởng không có trong kho tài khoản thì bảng lấy mẫu <b>cùng tên</b> của tài khoản. Ô nào chưa vẽ được bằng lệnh đó (ngăn kéo chia ô, “hở sau” khác 5 hoặc “bước sâu” khác 50, kho không có mẫu, Chenfeng dựng khác thiết kế…) thì bảng <b>chèn mẫu như trước</b> và ghi rõ ô nào, vì sao ở thẻ Kết quả. Suốt treo vẫn chèn mẫu.</li>' : ''}
${Ph && Ph.chuanNha ? '<li><b>Nhà nhiều phòng</b> — bản 1.36: đầu thẻ Phòng chọn <b>công trình</b> (mỗi khách / địa chỉ một danh sách phòng), bấm chip để chuyển phòng, <b>+</b> thêm phòng. ⋯ → <b>Ghép vào…</b>: chọn phòng đích + tường của nó (hoặc bấm tường trên mặt bằng cả nhà) + tường của phòng này → bảng tự đặt phòng sát mặt ngoài tường đó; sửa phòng đích thì phòng ghép dời theo. Tường chung chỉ vẽ <b>một lần</b> (dày theo phòng vẽ trước), cửa thông nhập ở một bên là đủ — chỉ khoét một lỗ. <b>Cả nhà</b> (chân bảng) vẽ lần lượt mọi phòng, một lần Hoàn tác bỏ cả lượt. Phòng của bản cũ tự thành phòng 1 của “Công trình mặc định”.</li>' : ''}
${cf && Ph && Ph.phongDaDo ? '<li><b>Phòng đã đo trên điện thoại</b> — bản 1.24: xưởng có trang <b>Đo hiện trạng</b> trên máy chủ riêng thì nối bảng với trang đó một lần — thẻ <b>Phòng</b> → khối <b>Phòng đã đo trên điện thoại</b> → dán <b>chuỗi kết nối</b> (trong trang đo: đăng nhập → <b>Mã kết nối máy vẽ</b> → <b>Cấp mã</b> → <b>Chép mã</b>) → <b>Nối máy chủ</b>. Từ đó phòng đo xong <b>tự hiện</b> ở khối này, không ai phải gửi file (bảng tự hỏi lại mỗi phút khi thẻ Phòng đang mở). <b>Lấy phòng</b> = đưa số đo + ảnh đã kẻ sẵn kích thước vào thẻ Phòng để soát lại; <b>Lấy &amp; vẽ</b> = lấy rồi vẽ luôn phòng vào bản vẽ. Phòng chưa đủ số thì bảng nêu thiếu gì và khoá nút vẽ; lấy lại cùng phòng (máy đo sửa tiếp) thì khung tủ đã đánh dấu vẫn giữ. Bảng <b>chỉ đọc</b> danh sách phòng + ảnh, không gửi gì lên máy chủ đó; bấm <b>Ngắt</b> là xoá chuỗi kết nối khỏi máy này.</li>' : ''}
${cf && Ph && Ph.choTrong ? '<li><b>Đặt tủ theo tường</b> — bản 1.23, cách chắc tay nhất khi phòng đã khai ở thẻ Phòng: bấm <b>Đặt tủ theo tường</b> (cuối bảng) → chọn <b>tường</b> (dãy nút A · B · C… hoặc bấm vào tường trên mặt bằng nhỏ) → ngay trên <b>mặt đứng</b> của tường đó: <b>chạm</b> vào đoạn tường trống = lấy cả đoạn đó từ sàn tới trần (tới đáy dầm nếu có dầm; cột không chắn — tủ phủ qua và khấu cột), hoặc <b>kéo</b> từ góc này tới góc kia = lấy đúng ô vừa kéo (bám mép tường, cửa, cột, tủ đã có); năm số bên dưới gõ lại được cho chính xác → <b>Tiếp</b>: hiện hộp chỉnh tủ với tủ vừa đúng chỗ đó → <b>Vẽ vào Chenfeng</b>. Không phải bấm điểm nào trong bản vẽ nên không lo bắt điểm lệch; tủ tự quay lưng vào tường. Chỗ đã chọn được ghi thành một khung của phòng (mặt đứng ở thẻ Phòng thấy chỗ đó đã có tủ).</li>' : ''}
${cf && Ph && Ph.haiDiemThanhHinh ? '<li><b>Đặt tủ bằng chuột</b> — bản 1.17, đặt tủ ở chỗ chưa khai phòng trong bảng (tường vẽ tay trong Chenfeng): chọn mẫu, gõ rộng × cao × sâu ở thẻ Tủ → bấm <b>Đặt tủ bằng chuột</b> → bấm <b>1 điểm ở chân tường</b> (đầu tủ) → rê chuột dọc tường, bóng mờ của tủ chạy theo (cạnh màu cam là mặt cánh) → chọn một trong ba: <b>Enter</b> = dùng bề rộng đang gõ trong bảng; <b>gõ số + Enter</b> (vd 2400) = tủ rộng đúng số đó; <b>bấm điểm cuối</b> = tủ rộng theo đúng đoạn tường (bấm vào góc tường, mép cột đều được). Tủ tự quay lưng vào tường, tự khấu cột của phòng nằm trong đoạn đó; tủ cao hơn trần thì hạ theo trần. Chỗ không có tường, bảng hỏi thêm 1 điểm phía trước tủ. Từ bản 1.23 đặt xong <b>không vẽ ngay</b>: hiện <b>hộp chỉnh tủ</b> giữa màn hình (hình đứng + các số của tủ) — chỉnh khoang, đợt, ngăn kéo rồi bấm <b>Vẽ vào Chenfeng</b> mới vẽ; <b>Chọn lại chỗ</b> để đặt lại; <b>Đóng — vẽ sau</b> (Esc) thì tủ và chỗ đặt vẫn nằm ở thẻ Tủ.</li>' : ''}
${cf && Ph && Ph.hinhThanhKhung ? '<li><b>Tủ theo hình vẽ trên mặt bằng</b> — bản 1.16: trên mặt bằng của Chenfeng (nhìn từ trên xuống) vẽ một <b>hình chữ nhật hoặc đa tuyến kín</b> đúng chỗ tủ đứng — bắt điểm vào tường, cột; hình là phủ bì của tủ (rộng × sâu, kể cả cánh). Chỗ vướng cột: vẽ khuyết góc / khuyết giữa ở mép sau, hoặc cứ vẽ chữ nhật trùm qua cột của phòng (bảng tự khấu theo cột). Chọn hình → bấm <b>Tủ theo hình đang chọn trên mặt bằng</b>: bảng lấy rộng, sâu, vị trí, hướng xoay, khấu cột; cao lấy theo trần của phòng (sửa được ở ô Cao). Mặt trước tự nhận theo tường / chỗ khuyết, không nhận được thì bảng hỏi bấm 1 điểm phía trước tủ; nhận sai thì bấm “Chọn lại mặt trước”. Chia khoang, đợt xong bấm <b>Vẽ vào Chenfeng</b> — tủ dựng đúng chỗ hình, đúng hướng.</li>' : ''}
${Ph && Ph.chiaKhung ? `<li><b>Vách tivi, đầu giường: chia ô trên mặt đứng + mẫu kho Chenfeng</b> — bản 1.19: ở thẻ <b>Phòng</b>, mỗi <b>khung</b> là một ô trên mặt tường. Tạo ô bằng <b>+ Thêm khung</b>, hoặc bật <b>＋ Vẽ khung trên mặt đứng</b> rồi kéo chuột ngay trên mặt đứng; ở thẻ của khung bấm <b>Chia khung thành N ô</b> (cạnh nhau / chồng lên nhau). <b>Bấm vào số của ô trên mặt đứng</b> (rộng, cao, sâu, cách trái, đáy) để gõ lại — sửa rộng / cao thì ô kề tự nhận phần bù, không hở không chồng. Mỗi ô chọn <b>Đặt gì vào khung</b>: <b>Tủ tự chia khoang</b> (mở ở thẻ Tủ như trước; ô treo thì tủ không chân) hoặc <b>Mẫu kho Chenfeng</b>.${cf ? ' Với mẫu kho: bấm <b>Chọn mẫu kho…</b> → thẻ <b>Kho mẫu</b> hiện mẫu của tài khoản kèm hình (nhóm nhanh Tủ tivi, Tủ áo, Tủ giày…; chọn thư mục; tìm theo tên) → bấm mẫu → <b>Dùng mẫu này cho khung</b> → về thẻ Phòng bấm <b>Vẽ mẫu vào khung</b>: mẫu được dựng đúng rộng × sâu × cao của ô, quay lưng vào tường, đúng cao độ đáy. Không cần khung cũng được: ở thẻ <b>Kho mẫu</b> chọn mẫu, gõ kích thước rồi bấm <b>Đặt bằng chuột</b> (bấm chân tường → rê → bấm điểm cuối / gõ rộng / Enter) hoặc <b>Vẽ tại 1 điểm bấm</b>. Bảng tự làm thêm: đổi kiểu khoan của cửa hàng (三合一…) sang kiểu khoan của xưởng rồi khoan lại; ô <b>Theo chuẩn xưởng</b> (ván 17,5 + hậu mỏng phủ sau — mẫu nào kết cấu lạ thì giữ nguyên và báo); ô <b>Tên tấm tiếng Việt</b>; mẫu có cánh phủ ngoài thùng thì chỉnh W để cả cánh nằm gọn trong chiều sâu ô. Mẫu vào bản vẽ vẫn là <b>module của Chenfeng</b> — đổi L / W / H và các tham số riêng ở ô Thông số. Mẫu nào không co giãn theo kích thước thì bảng báo rõ cần / thực tế. Thẻ Kết quả có nút <b>Hoàn tác lần vẽ này</b>.' : ' Chọn mẫu trong kho và vẽ vào khung làm trong Chenfeng (bảng tiện ích); ở trang này anh chia ô, đặt kích thước trước rồi “Lưu phòng” / “Chép mã” mang sang.'}</li>` : ''}
${Ph && Ph.keoKhung ? '<li><b>Dời, đổi cỡ khung ngay trên mặt đứng</b> — bản 1.25: ở thẻ <b>Phòng</b>, <b>nắm khung kéo</b> là dời, <b>nắm mép / góc kéo</b> là đổi cỡ (con trỏ đổi hình báo trước sẽ làm gì). Mép khung tới gần mép tường, sàn, trần, mép cửa, cột, dầm hay mép khung khác thì <b>tự bám</b> vào đó — có vạch hồng báo chỗ bám; không gần gì thì số bắt chẵn 10; giữ <b>Alt</b> = kéo tự do. Kéo mép chung của hai ô đã chia thì ô kề co giãn theo, không hở không chồng. Esc lúc đang kéo = thôi. Nút <b>↶ Lùi</b> (Ctrl + Z) trả lại từng bước sửa ở thẻ Phòng — dời, đổi cỡ, thêm, xoá khung, sửa số đo — nhưng không lùi qua lần đã vẽ vào Chenfeng (cái đó dùng nút Hoàn tác của lần vẽ). <b>＋ Vẽ khung trên mặt đứng</b> vẽ xong một khung là tự tắt, kéo tiếp trên hình là dời khung.</li>' : ''}
${Ph && Ph.keoKhung ? `<li><b>Ô chọn của khung</b> — bản 1.25.1: vẽ xong một khung (hoặc bấm vào một khung trên mặt bằng / mặt đứng) thì <b>ngay dưới mặt đứng</b> hiện ô chọn của khung đó: chọn <b>Tủ tự chia khoang</b> (kèm ruột tủ) hoặc <b>Mẫu kho Chenfeng</b>${cf ? ' (bấm <b>Chọn mẫu kho…</b>) rồi bấm <b>Vẽ vào Chenfeng</b> — không phải cuộn xuống tìm thẻ của khung' : ''}. Có luôn <b>Mở thành tủ</b>, <b>Xoá khung</b>; ✕ hoặc Esc để đóng. Thẻ đầy đủ của từng khung (tên, số đo, chia ô) vẫn ở cuối thẻ Phòng.</li>` : ''}
<li><b>Sửa ngay trên hình, hình 3D</b> — bản 1.28: <b>bấm phào</b> trên hình để sửa bề rộng / bỏ phào (mép chưa có phào có dải <b>+ phào</b> để thêm); <b>bấm cột</b> ở hình nhìn từ trên xuống → <b>Bỏ cột này</b>. Nút <b>3D</b> trên hình: kéo để xoay. Phím Delete bỏ phào / cột đang chọn, <b>↶ Lùi</b> lấy lại. Đặt tủ ở chỗ không có cột, <b>Về tủ mẫu</b>, <b>Dùng mẫu</b> → tủ không mang khấu cột của chỗ cũ.</li>
<li><b>Bảng ít chữ, ít nút</b> — bản 1.27: chữ hướng dẫn, chú giải màu, dòng mô tả tủ <b>ẩn sẵn</b>; dòng báo dài thu còn 2 dòng — <b>bấm vào dòng báo</b> để xem hết. Nút <b>?</b> ở góc trên hiện lại đủ chữ (máy nhớ). Thẻ ít dùng (${cf ? 'Màu, ' : ''}Chuẩn xưởng, Hướng dẫn${cf ? ', Đo mạng' : ''}) nằm sau nút <b>⚙</b>.${cf ? ' <b>Đo mạng</b>: hỏi máy chủ Chenfeng 20 lần (khoảng 15 giây) rồi báo <b>tốt / tạm được / kém</b> và mấy lần bị chậm hoặc rớt; đổi đường mạng / VPN rồi đo lại — dòng báo ghi luôn kết quả lần trước để so.' : ''}</li>
${cf ? '<li><b>Hàng nút cuối thẻ Tủ</b> — bản 1.27: cạnh nút <b>Vẽ vào Chenfeng</b> chỉ còn <b>Tường</b> = đặt tủ theo tường · <b>Chuột</b> = đặt tủ bằng chuột · <b>Hình</b> = tủ theo hình đang chọn trên mặt bằng · <b>Sửa tủ</b> = sửa tủ đang chọn · <b>⋯ Khác</b> = mở hàng nút ít dùng (<b>Chuẩn hoá</b> mẫu kho đang chọn, JSON, CSV, Lưu, Mở, đặt theo toạ độ). Nút <b>Cập nhật</b> (cập nhật tủ này trên bản vẽ) tự hiện cạnh nút Vẽ khi bảng đang nối với một tủ. Rê chuột vào nút nào thì dòng ngay trên hàng nút ghi tên đầy đủ và cách dùng.</li>' : ''}
${Ph && Ph.LOAI_DN ? `<li><b>Điện – nước hiện trạng</b> — bản 1.18: thẻ <b>Phòng</b> → khung <b>Điện – nước</b>: bấm <b>+ Ổ điện / + Công tắc / + Cấp nước / + Thoát nước / + Thoát sàn / + Ống chờ sàn / + Điểm khác</b> (điểm nằm trên tường đang chọn) rồi gõ <b>cách trái</b> (từ đầu trái tường tới tâm điểm) và <b>cao tâm</b> (từ sàn); điểm dưới sàn thì gõ <b>cách tường</b>. Điểm hiện ngay trên mặt bằng và mặt đứng — bấm vào số trên mặt đứng để sửa, bấm vào dấu trên mặt bằng để tới dòng của nó. Khung đặt tủ che điểm nào thì bảng báo dưới mặt bằng. Mở khung thành tủ${cf ? ' (hoặc đặt tủ bằng chuột / theo hình ngay trong phòng đó)' : ''}: hình đứng của tủ có dấu từng điểm — <b>ô nét đứt</b> = chỗ phải khoét hậu, <b>màu đỏ</b> = trúng vách / đợt / hồi (kéo vách, đợt tránh ra là hết đỏ) — kèm dòng ghi khoét tấm nào, tâm cách mép tấm bao nhiêu; công tắc và thoát sàn bị tủ che thì báo riêng.${cf ? ' Bấm <b>Vẽ phòng vào Chenfeng</b> thì các điểm được đánh dấu luôn trên mặt tường / mặt sàn của bản vẽ (nét màu + nhãn như “O1 +300”), nhìn từ trên xuống cũng thấy; thẻ Kết quả của tủ vừa vẽ ghi lại các điểm sau tủ.' : ''}</li>` : ''}
<li><b>Dò lỗi sản xuất</b> — bản 1.20: thẻ Tủ có phiếu <b>Tự kiểm trước khi vẽ</b> ngay dưới các dòng cảnh báo (bấm để mở): kích thước, thân, khổ ván, va chạm, tấm lơ lửng, nhịp đợt, cánh, ngăn kéo, khoang treo, hậu, phào – chân, khấu cột — mỗi mục một dòng ✓ / ! / ✗. Ngưỡng cảnh báo (nhịp đợt 1000, cánh cao 2300, ngăn kéo rộng 1000, khoang treo sâu 480, cao trần) đổi ở <b>Chuẩn xưởng → Dò lỗi sản xuất</b>; để 0 là không kiểm mục đó.${cf ? ' Vẽ xong, bảng <b>tự đọc lại tấm và lỗ khoan thật</b> trên bản vẽ và ghi phiếu ở thẻ Kết quả: tấm đè / trùng nhau, lỗ khoan giao nhau, lỗ lệch khỏi tấm hoặc khoan thủng tấm, kiểu khoan lạ, tấm vượt khổ ván (đỏ — phải sửa trước khi xuất file cắt); tấm không lỗ, mối nối dài không có liên kết, tấm đứng riêng, tấm chưa có tên tủ (vàng — xưởng xem lại). Sau khi anh tự vẽ thêm, sửa tay hay chèn mẫu kho: thẻ <b>Kết quả → Dò lỗi sản xuất</b> — không chọn gì là dò cả bản vẽ, chọn vài tấm trước thì chỉ dò các tấm đó. Phép dò chỉ đọc bản vẽ, không sửa gì.' : ''}</li>
<li><b>Chọn loại ngăn kéo bằng hình</b> — bản 1.13: bấm ô ngăn kéo → bấm nút hình cạnh ô Loại → bấm hình loại cần dùng.</li>
${cf ? '<li><b>Đổ màu</b> — bản 1.21, thẻ <b>Màu</b>: ba ô <b>Thùng</b> / <b>Cánh + phào</b> / <b>Hậu</b> — bấm một ô rồi bấm một màu trong danh sách (màu là vật liệu trong kho vật liệu của tài khoản Chenfeng; gõ mã để tìm, vd <code>103</code>, <code>lux279</code>; chọn nhóm MDF / Acrylic). Trên bản vẽ bấm chọn 1 tấm của tủ → <b>Đổ màu tủ đang chọn</b>: thùng một màu; cánh, phào, xà chân trước, mặt ngăn kéo lộ ngoài, tấm ốp, nẹp một màu; hậu theo thùng (hoặc màu riêng). Mặt ngăn kéo nằm sau cánh và cả hộp ngăn kéo theo màu thùng. Tấm nhận vật liệu hiển thị + tên ván / vật liệu / màu, nên bảng cắt gom đúng loại ván. <b>Đổ màu ô đang bật cho riêng các tấm đang chọn</b> để sửa vài tấm lẻ. Bật <b>Tủ và mẫu kho vẽ mới tự đổ màu</b> thì tủ vẽ ra đã có màu. <b>Tìm và thay</b>: <b>Xem màu đang dùng trên bản vẽ</b> → bấm một màu → <b>Chọn các tấm màu này</b> (bôi sáng trên bản vẽ) hoặc <b>Thay trên cả bản vẽ</b> / <b>Chỉ thay trong các tấm đang chọn</b> bằng màu của ô đang bật. Mỗi lần đổ / thay là một bước, có nút <b>Hoàn tác</b>. “Cập nhật tủ này trên bản vẽ” giữ lại màu của tủ cũ; đổi L / W / H của module trong Chenfeng màu vẫn giữ.</li>' : ''}
${cf ? '<li><b>Xuất ván</b> — bản 1.22, thẻ <b>Kết quả → Xuất ván (tách đơn CD)</b>: chọn 1 tấm của tủ trên bản vẽ = xuất (các) tủ đó, không chọn gì = cả bản vẽ. Bảng <b>dò lỗi sản xuất</b> trên đúng các tấm sắp xuất (còn lỗi thì dừng, có nút “Vẫn xuất”), tự chọn tấm + phụ kiện của tủ rồi chạy lệnh <code>CD</code> của Chenfeng; anh chỉ còn bấm <b>打开</b> trong khung nhỏ “Order Splitting”. Chưa bấm 打开 thì chưa có gì gửi đi. Khung nhỏ tải lâu / không tải được: bảng báo và có nút <b>Thử lại</b>. Bấm 打开 xong, trang sản xuất mở ở tab mới: máy chủ Chenfeng tính khoảng 4 giây + 0,05 giây mỗi tấm (có lúc lâu gấp 2–3), rồi hộp 优化进度 hiện — <b>trợ lý Một Nhà</b> ở góc dưới bên phải trang đó tự bấm 开始优化, tự dừng khi số tờ ván đứng yên (thanh tiến độ của Chenfeng không bao giờ tự dừng) rồi mở sơ đồ cắt; nó cũng tự cứu trang khi trang đứng trắng. Trợ lý <b>không lưu, không xuất NC, không in tem</b> — các nút đó anh tự bấm. Muốn tự tay tối ưu: bỏ chọn “Tự tối ưu khi mở trang” ở bảng báo của trợ lý, hoặc bấm “Để tôi tự làm”. <b>Đừng F5 tab trang sản xuất</b> (tải lại là mất dữ liệu tấm — đóng tab rồi bấm Xuất ván lại). Đổ màu trước khi xuất để trang sản xuất tách đúng loại ván.</li>' : ''}
${cf ? '<li><b>Phím tắt Alt + M</b>: ẩn / hiện bảng này (khi ẩn còn lại nút “Một Nhà · Vẽ tủ” ở góc dưới bên phải).</li>' : ''}
<li>Vẫn gõ được cao độ các đợt trong thẻ khoang: <code>400, 750, 1800</code> (mặt dưới, tính từ sàn) hoặc <code>deu:4</code> để chia đều 4 đợt.</li>
${cf ? '<li>Bấm <b>Vẽ vào Chenfeng</b> rồi bấm 1 điểm trên bản vẽ để đặt tủ (điểm đó là góc trái – trước – dưới). Chenfeng tự khoan lỗ. Tab <b>Kết quả</b> báo số tấm, số lỗ, chỗ cần xem lại.</li><li>Vẽ nhầm: tab Kết quả → <b>Hoàn tác lần vẽ này</b> (hoặc Ctrl+Z).</li><li><b>Sửa ngay trong Chenfeng</b>: tủ vẽ xong là một <b>module tham số của Chenfeng</b>. Chọn 1 tấm của tủ → thẻ <b>Template</b> (Thông số) ở bảng bên phải của Chenfeng hiện Rộng (L) / Sâu (W) / Cao (H) → gõ số mới vào <b>cột cuối “Expression”</b> của dòng đó (cột “Parameter Value” chỉ để xem, không gõ được) → <b>Apply data modifications</b>: tủ co giãn đúng kết cấu (cánh, vách, đợt, hộp ngăn kéo chạy theo), Chenfeng tự khoan lại. Tắt ở Chuẩn xưởng → Module Chenfeng.</li><li><b>Sửa tủ đã vẽ</b>: vẽ xong, bảng tự nối với tủ đó — sửa số rồi bấm <b>Cập nhật tủ này trên bản vẽ</b>: tủ cũ được bỏ, tủ mới nằm đúng chỗ cũ, không bấm điểm lại. Tủ vẽ từ trước: trên bản vẽ bấm chọn 1 tấm của tủ → bấm <b>Sửa tủ đang chọn</b> → bảng mở lại đúng thông số của tủ đó. Dùng được cả khi đã vẽ thêm thứ khác, đã di chuyển tủ, đã lưu rồi mở lại bản vẽ (tủ bị xoay thì không). Thông số từng tủ lưu trong trình duyệt của máy này; mỗi tấm mang một ghi chú ngắn “MNCF: mã tủ” để tìm lại. Bản lề, tay nắm anh tự gắn thêm không bị xoá. (Tấm do bảng này vẽ là tấm rời nên bảng Thông số bên phải của Chenfeng không có tham số — sửa tủ thì sửa ở bảng này.)</li><li>Nút <b>Mở rộng</b> ở góc trên làm bảng rộng ra, hình đứng to hơn để kéo đợt cho dễ.</li>'
    : '<li>Bấm <b>Tải file JSON</b>, mở bản vẽ Chenfeng, kéo file thả vào cửa sổ Chenfeng (hoặc gõ lệnh <code>CF</code> rồi chọn file), bấm 1 điểm để đặt tủ. Chenfeng tự khoan lỗ.</li>'}
</ol></fieldset>
<fieldset><legend>Tủ được dựng thế nào</legend><ul class="sum">
<li>Thùng: tủ rộng tự <b>tách thành các thùng rời</b>, mỗi thùng không quá 2000 (đổi ở Chuẩn xưởng → Thùng) — chỗ tách là 2 hồi áp lưng, phào và chân trước là khung chung. Trong một thùng: hồi chạy suốt, vách dùng chung giữa 2 khoang; đáy, nóc lọt lòng từng khoang.</li>
<li><b>Hậu 6,5 li phủ sau lưng thùng</b>: hậu ốp lên mép sau của hồi, vách, đáy, nóc; chia thành nhiều tấm, mối nối nằm trên vách; bắn đinh từ đằng sau nên Chenfeng không khoan cam cho hậu. Thùng lùi lại 6 mm, sâu thùng vẫn là sâu phủ bì. Đổi kiểu hậu, độ dày, cách chia tấm ở tab Chuẩn xưởng → Hậu.</li>
<li>Tủ cao hơn khổ ván: chia thân dưới + thân kịch trần tại "cao thân dưới".</li>
<li>Xà chân trước nằm ở mặt phẳng cánh, che hết chân hồi và chân vách. Phào 2 bên + trên có thanh phụ trợ phía sau.</li>
<li><b>Ngăn kéo âm</b> nằm sau cánh mở: mỗi bên có bản lề có một vách đệm cách hồi/vách 50 (khe còn lại là chỗ cho bản lề), ngăn kéo nằm giữa hai vách đệm nên kéo ra không vướng bản lề.</li>
<li><b>Ngăn kéo trùm ngoài</b>: mặt ngăn kéo nằm ở mặt phẳng cánh, phủ lên mép đợt như cánh; cánh của khoang tự cắt ngắn, chừa đúng vùng mặt ngăn kéo; hộp chạy hết lọt lòng khoang nên không cần vách đệm.</li>
<li><b>Tấm trước, ngăn kéo / suốt treo sau</b> (bản 1.23): phần tấm của tủ không cần máy chủ nên lúc nào cũng vẽ được; hộp ngăn kéo và suốt treo là mẫu trong kho — Chenfeng phải tải <b>từng mẫu</b> từ máy chủ — nên được thêm sau bằng lệnh riêng. Mạng tới máy chủ Chenfeng chậm / rớt thì bảng thử lại từng mẫu; vẫn không được thì tủ chỉ thiếu đúng mẫu đó, thẻ Kết quả ghi rõ thiếu gì, vì sao, kèm nút <b>Vẽ lại tủ này kèm ngăn kéo / suốt treo</b>. Mã mẫu không thuộc tài khoản Chenfeng đang đăng nhập thì bảng tự tìm mẫu cùng tên trong kho của tài khoản đó.</li>
<li>Ngăn kéo và suốt treo dùng mẫu có sẵn trong kho mẫu Chenfeng của xưởng. Mỗi <b>loại ngăn kéo</b> là một mẫu trong thư mục 抽屉 của kho mẫu; danh sách loại, mã mẫu và tham số riêng nằm ở tab Chuẩn xưởng${cf ? ' (có nút dò lại mã mẫu từ kho Chenfeng)' : ''}.</li>
<li><b>Hộc ngăn kéo âm có khung mặt</b> (bản 1.31): khe giữa hồi và vách đệm có <b>nẹp</b> đứng phẳng mặt ngăn kéo (bắn đinh); <b>thanh ngang</b> cao 50 cũng phẳng mặt — thanh trên sát dưới đợt chạy suốt bề ngang khoang, thanh giữa nằm giữa các mặt; mặt ngăn kéo lọt trong ô, khe 2 quanh mặt. Bản lề cánh đặt như khoang thường (vùng hộc thụt sau vách đệm không cấn bản lề). Muốn khe + xà ẩn sau khe như trước: Chuẩn xưởng → Ngăn kéo âm → Khung mặt = Không.</li>
<li>Đợt nằm ngay trên vách đệm ngăn kéo được đưa cam lên mặt trên (mặt dưới bị đầu vách đệm che, không vặn được).</li>
<li>Tấm nào dài hơn khổ ván, hai tấm đè nhau, đợt nằm ngoài lọt lòng, ô quá thấp cho số ngăn kéo… đều bị chặn trước khi vẽ.</li>
</ul></fieldset>
${cf ? `<fieldset><legend>Module lấy từ Kho mẫu Chenfeng (bản 1.11–1.12)</legend><ul class="sum">
<li><b>Dày ván</b> (bản 1.12): mẫu của Chenfeng vẽ với ván 18. Nút chuẩn hoá đổi luôn tham số dày ván (BH) của module sang ván của xưởng (Chuẩn xưởng → Ván) trước khi chuyển hậu; tấm nào mẫu không nối với BH (thường là cánh) thì thẻ Kết quả nêu tên để đổi tay. Các mẫu một thùng trong kho đã được đặt sẵn BH = 17,5 nên chèn ra là ván 17,5.</li>
<li>Thùng tủ trong kho của Chenfeng làm theo kiểu Trung: <b>hậu dày 18 lọt lòng</b>, hoặc <b>hậu mỏng âm rãnh</b> lùi 17–20 li có thanh giằng. Chèn module vào bản vẽ như thường, bấm chọn 1 tấm của nó rồi bấm <b>Chuẩn hoá mẫu kho đang chọn</b> (dưới nút "Sửa tủ đang chọn").</li>
<li>Bảng đổi module đó sang chuẩn xưởng: <b>hậu 6,5 li phủ sau lưng thùng</b> (lùi mép 1, không khoan), hồi / nóc / đáy / đợt lùi mép sau cho vừa, bỏ thanh giằng, đổi kiểu khoan sang kiểu của xưởng rồi cho Chenfeng khoan lại. Bề dày hậu và mép lùi lấy ở Chuẩn xưởng → Hậu.</li>
<li>Module vẫn là module tham số của Chenfeng: đổi Rộng / Sâu / Cao, chân, dày ván ở ô <b>Thông số</b> thì hậu vẫn phủ kín. Tổng rộng / sâu / cao của thùng không đổi.</li>
<li>Chỉ sửa module <b>trên bản vẽ</b> — mẫu trong kho giữ nguyên. Làm nhầm: thẻ Kết quả → <b>Hoàn tác lần chuẩn hoá này</b>.</li>
<li>Chưa làm được (bảng báo lý do, không sửa gì): module đang xoay, tủ góc, tủ né dầm / cột có hậu khuyết hoặc hậu nằm sâu, bộ ghép nhiều thùng (tủ sách, tủ sảnh, tatami… — hồi và vách là tấm tự động của Chenfeng).</li>
</ul></fieldset>` : ''}
${cf && root.__MNCF_NAP__ ? `<fieldset><legend>Cập nhật tự động</legend><ul class="sum"><li>Tiện ích trên máy này là <b>bộ nạp</b>: mỗi lần mở / tải lại trang Chenfeng, nó tự lấy bản mới nhất của bảng Một Nhà từ kho GitHub (đối chiếu mã kiểm rồi mới chạy). Không vào được kho thì chạy bản đã cất trong máy. Không phải cài lại khi có bản mới — chỉ cần <b>F5</b>.</li><li>Đang chạy: <b>v${Core.VERSION}</b> — <span class="nap-nguon">${esc(root.__MNCF_NAP__.nguon || 'đang nạp')}</span>.</li>${root.__MNCF_NAP__.ban_nap >= 2 ? '<li>Tiện ích này có kèm <b>trợ lý trang sản xuất</b> (tab mở ra khi bấm 打开 lúc xuất ván): báo trạng thái, tự tối ưu, tự dừng, cứu trang trắng — cũng tự cập nhật từ kho.</li>' : '<li><b>Tiện ích trên máy này là bản cũ, chưa có trợ lý trang sản xuất</b> (tự tối ưu + cứu trang trắng khi xuất ván). Muốn có: tải zip mới ở kho <code>github.com/thanhmotnha/mn-chenfeng</code> (thư mục tai-ve), giải nén đè lên thư mục tiện ích cũ, vào <code>chrome://extensions</code> bấm nút tải lại trên thẻ “Một Nhà · Vẽ tủ vào Chenfeng” — cài lại một lần là xong.</li>'}</ul><div class="frow"><button class="sec" data-act="nap-kt">Kiểm tra bản mới</button></div></fieldset>` : ''}
${cf && root.MNCFDich ? `<fieldset><legend>Ghi chú tham số bằng tiếng Việt</legend><ul class="sum"><li>Cột <b>Ghi chú</b> (Remarks / 备注) của bảng tham số mẫu — bảng bên phải và bảng trong Kho mẫu — được hiện bằng tiếng Việt: 板厚 → Dày ván, 左前缩 → Hồi trái lùi trước… Rê chuột vào ô để xem chữ gốc.</li><li>Chỉ đổi chữ hiển thị trên máy này; mẫu, bản vẽ và tài khoản Chenfeng không bị sửa. Ghi chú lạ chưa có trong bảng dịch thì được ghép từ, có dấu <b>~</b> đứng trước.</li></ul><div class="frow"><button class="sec" data-act="dich">${root.MNCFDich.dangBat ? 'Tắt dịch ghi chú' : 'Bật dịch ghi chú'}</button></div></fieldset>` : ''}
<fieldset><legend>Chưa làm</legend><ul class="sum"><li>Bản lề, tay nắm: bảng này chưa tự gắn — gắn bằng lệnh bản lề / tay nắm của Chenfeng sau khi vẽ. Có tuỳ chọn khoét chén Ø35 ở tab Chuẩn xưởng, mặc định tắt.</li><li>Các ngăn kéo trong một ô cao bằng nhau (muốn cao khác nhau thì chia ô bằng đợt).</li><li>Đợt di động, tủ góc, cánh lùa.</li><li>Thẻ Phòng: nhãn tên phòng trong Chenfeng ghi không dấu (phông nhãn của Chenfeng thiếu chữ có dấu); cột / hộp kỹ thuật vẽ ra luôn cao hết tường; cột trên tường xiên không tự xoay theo tường; tủ đã xoay theo tường thì không dùng được nút “Cập nhật tủ này”.</li></ul></fieldset>`;
    }

    /* ---- khoang ---- */
    function renderBays() {
      const lat = !!(spec.bep && spec.bep.lat);      // (vòng soát 1.36.5) cánh lật: số cánh ép 1 (normBep) — khoá ô, không để ô hiện 2 mà tủ 1 cánh
      $('.bays').innerHTML = spec.khoang.map((k, i) => `
<div class="bay" data-i="${i}">
  <div class="bayh"><b>Khoang ${i + 1}</b><span class="w"></span>${spec.khoang.length > 1 ? '<button class="x" data-act="del" title="Bỏ khoang này">✕</button>' : ''}</div>
  <div class="g g3">
    <label>Rộng lọt lòng<input type="text" inputmode="decimal" id="${fid('b' + i + '-rong')}" data-b="rong" placeholder="tự chia" value="${k.rong === 'auto' ? '' : esc(fmt(k.rong))}"></label>
    <label>Số cánh<select id="${fid('b' + i + '-canh')}" data-b="canh"${lat ? ' disabled title="Cánh lật: mỗi khoang một cánh (Mở cánh → Mở ngang để chia 2 cánh)"' : ''}>${[0, 1, 2].map(v => `<option value="${v}"${k.canh === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
    <label>Bản lề<select id="${fid('b' + i + '-banle')}" data-b="ban_le"${k.canh === 1 && !lat ? '' : ' disabled'}><option value="trai"${k.ban_le === 'trai' ? ' selected' : ''}>trái</option><option value="phai"${k.ban_le === 'phai' ? ' selected' : ''}>phải</option></select></label>
  </div>
  <div class="blhang" data-ui="bl-hang"${k.canh > 0 ? '' : ' hidden'} title="Số bản lề mỗi cánh — mặc định tự tính theo chiều cao cánh; + / − để thêm bớt, vị trí tự chia đều lại và vẫn tránh đợt"><span>Bản lề / cánh</span><button class="sec mini" data-act="bl-bot" aria-label="Bớt một bản lề mỗi cánh của khoang ${i + 1}">−</button><b data-ui="bl-n"></b><button class="sec mini" data-act="bl-them" aria-label="Thêm một bản lề mỗi cánh của khoang ${i + 1}">+</button><button class="sec mini" data-act="bl-tu" hidden title="Về số bản lề tự tính">tự</button></div>
  <div class="g"><label>Đợt — cao độ mặt dưới, tính từ sàn (hoặc kéo trên hình)<input type="text" id="${fid('b' + i + '-dot')}" data-b="dot" placeholder="vd 400, 750, 1800 hoặc deu:4" value="${esc((Array.isArray(k.dot) ? k.dot : []).map(fmt).join(', '))}"></label></div>
  <div class="noi"></div>
</div>`).join('');
    }
    function readBay(card) {
      const i = +card.dataset.i, v = n => card.querySelector(`[data-b="${n}"]`).value.trim(), cu = spec.khoang[i] || {};
      const k = { rong: v('rong') || 'auto', canh: +v('canh'), ban_le: v('ban_le'), dot: v('dot'), o: cu.o || [] };
      if (cu.so_ban_le) k.so_ban_le = cu.so_ban_le;      // (bản 1.36.5) số bản lề đã chỉnh bằng + / − không nằm trong ô gõ nào — giữ
      spec.khoang[i] = k;
      const moi = Core.normalize(spec).khoang[i].dot;      // đợt luôn giữ ở dạng mảng số, kể cả khi ô nhập đang gõ dở
      if (dotSnap && dotSnap.i === i) {
        // đang gõ ô "Đợt": ngăn kéo / suốt treo đi theo đợt cùng thứ tự khi số đợt không đổi (so với lúc bắt đầu gõ)
        k.o = dotSnap.o.map(c => { const j = moi.length === dotSnap.dot.length ? dotSnap.dot.findIndex(z => Math.abs(z - c.tu) < 0.6) : -1; return j >= 0 ? Object.assign({}, c, { tu: moi[j] }) : Object.assign({}, c); });
      }
      k.dot = moi;
      card.querySelector('[data-b="ban_le"]').disabled = k.canh !== 1 || !!(spec.bep && spec.bep.lat);
      const bh = card.querySelector('[data-ui="bl-hang"]'); if (bh) bh.hidden = !(k.canh > 0);
    }

    /* ---- chuẩn xưởng ---- */
    // bảng "Các loại ngăn kéo": mỗi loại = một mẫu trong thư mục 抽屉 của kho mẫu Chenfeng
    function loaiHTML() {
      const nk = spec.ngan_keo;
      return `<fieldset class="lk"><legend>Các loại ngăn kéo (mẫu trong kho Chenfeng)</legend>
<p class="hint">Mỗi loại là một mẫu trong thư mục <b>抽屉</b> của kho mẫu Chenfeng. Chọn loại cho từng ô ở tab Tủ; ô chưa chọn thì dùng loại <b>mặc định</b>. Tham số riêng viết dạng <code>GD=13; SLK=30</code> — bỏ trống thì mẫu dùng số của nó; <code>mat</code> = chiều cao mặt ngăn kéo.</p>
<p class="hint tt" style="margin:0 0 4px"><b>Loại mặc định</b> — bấm vào hình để chọn:</p>
<div class="lgrid" role="group" aria-label="Loại ngăn kéo mặc định">${nk.loai.map(x => `<button class="ltile${x.ma === nk.mac_dinh ? ' on' : ''}" data-act="lk-md" data-v="${esc(x.ma)}" aria-pressed="${x.ma === nk.mac_dinh}">${anhNganKeo(x)}<span>${esc(x.ten)}</span></button>`).join('')}</div>
${nk.loai.map((x, i) => `<div class="lkr" data-li="${i}">
  <label class="lkt">Tên loại<input type="text" data-text="1" id="${fid('lk' + i + '-ten')}" data-lk="ten" value="${esc(x.ten)}"></label>
  <button class="x" data-act="lk-del" title="Bỏ loại này" aria-label="Bỏ loại ${esc(x.ten)}">✕</button>
  <label class="lkp">Tham số riêng<input type="text" data-text="1" id="${fid('lk' + i + '-ts')}" data-lk="ts" value="${esc(Core.tsText(x.ts))}"></label>
  <label class="lki">Mã mẫu<input type="text" inputmode="numeric" id="${fid('lk' + i + '-id')}" data-lk="mau_id" value="${x.mau_id ? x.mau_id : ''}" placeholder="chưa có"></label>
  <div class="lkm"><span class="lka">${anhNganKeo(x)}</span><label><input type="radio" name="mncf-lk-md" id="${fid('lk' + i + '-md')}" data-lk="md"${x.ma === nk.mac_dinh ? ' checked' : ''}> mặc định</label><span>mẫu Chenfeng: ${x.ten_mau ? esc(x.ten_mau) : '—'}</span></div>
</div>`).join('')}
<div class="frow"><button class="sec" data-act="lk-add">+ Thêm loại</button>${inCF ? '<button class="sec" data-act="lk-do" title="Đọc thư mục 抽屉 trong kho mẫu của tài khoản Chenfeng đang đăng nhập, cập nhật mã mẫu và thêm mẫu mới">Dò mã mẫu từ kho Chenfeng</button>' : ''}</div></fieldset>`;
    }
    // gộp kết quả dò kho mẫu vào danh sách loại: trùng tên mẫu (hoặc mã) thì cập nhật mã; mẫu lạ thì thêm loại mới
    function mergeLoai(found) {
      const L = spec.ngan_keo.loai, D0 = Core.DEFAULT_SPEC.ngan_keo.loai, BO = ['L', 'W', 'H', 'PX', 'PY', 'PZ', 'RX', 'RY', 'RZ', 'BH', 'SYS', 'XYS', 'ZYS', 'YYS'];
      let capNhat = 0, them = 0;
      for (const m of found) {
        if (!m || !m.id || !m.ten) continue;
        const x = L.find(q => q.ten_mau === m.ten) || L.find(q => q.mau_id === m.id);
        if (x) { if (x.mau_id !== m.id || x.ten_mau !== m.ten) capNhat++; x.mau_id = m.id; x.ten_mau = m.ten; continue; }
        const d = D0.find(q => q.ten_mau === m.ten), ts = {};
        for (const k of Object.keys(m.ts || {})) if (BO.indexOf(k) < 0) ts[k] = k === 'CMG' ? 'mat' : m.ts[k];
        L.push({ ma: d && !L.some(q => q.ma === d.ma) ? d.ma : 'm' + m.id, ten: d ? d.ten : m.ten, mau_id: m.id, ten_mau: m.ten, ts: d ? clone(d.ts) : ts }); them++;
      }
      return { capNhat, them };
    }
    function renderSettings() {
      $('.settings').innerHTML = SETTINGS.map(([title, fields, giai], si) => title === '@loai' ? loaiHTML() : `<fieldset><legend>${esc(title)}</legend>${giai ? `<p class="hint" data-giai="${si}">${esc(giai(spec))}</p>` : ''}<div class="g g2">${fields.filter(f => !f.khi || f.khi(spec)).map(f => {
        const v = getP(spec, f.path), sp = f.span ? ` style="grid-column:span ${f.span}"` : '';
        if (f.select) return `<label${sp}>${esc(f.label)}<select id="${fid(f.path)}" data-k="${f.path}">${f.select.map(([a, b]) => `<option value="${a}"${v === a ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`;
        if (f.check) return `<label class="row"${sp}><input type="checkbox" id="${fid(f.path)}" data-k="${f.path}"${v ? ' checked' : ''}> ${esc(f.label)}</label>`;
        return `<label${sp}>${esc(f.label)}<input type="text" ${f.text ? '' : 'inputmode="decimal"'} id="${fid(f.path)}" data-k="${f.path}" ${f.text ? 'data-text="1"' : ''} ${f.list ? `list="${f.list}"` : ''} value="${esc(fmt(v))}"></label>`;
      }).join('')}</div></fieldset>`).join('');
      const dl = $('#drill'); if (dl && Drv && Drv.available()) dl.innerHTML = Drv.drillTypes().map(n => `<option value="${esc(n)}">`).join('');
    }

    /* ---- ↶ Lùi: nhớ CẢ thông số tủ trước mỗi thao tác (trên hình, gõ ô, chọn tủ có sẵn) ----
     * (bản 1.28) trước đây chỉ nhớ đợt + nội dung ô; giờ phào, khấu cột, "Tủ có sẵn" cũng lùi được → nhớ trọn spec. Mọi ô gõ của thẻ Tủ là một bước riêng
     * (lần gõ đầu nhớ trạng thái trước khi gõ — goPK), nên lùi không bao giờ xoá ngầm số vừa gõ. */
    let hist = [], nhich = null, goPK = null;
    // (bản 1.34) đang làm bộ bếp: gói cả bộ (bộ, phương án, cạnh đang xem) — lùi qua lần vào / rời bộ bếp cũng đúng
    // (vòng soát 1.37.1) kèm chỗ đặt (boCho): lùi qua lần đổi góc / kiểu (chỗ đặt bị bỏ) thì chỗ đặt của lúc đó trở lại — xem lui()
    const chup = () => (boBep ? JSON.stringify({ __bo: { bo: boBep, pa: boPa, canh: boCanh, cho: boCho }, spec }) : JSON.stringify(spec));
    // ô số của thẻ Tủ (ngoài Chuẩn xưởng) theo thông số hiện tại — sau khi sửa trên hình / lùi
    const napO = () => $$('[data-k]').forEach(i => { if (i.closest('.settings')) return; i.value = fmt(getP(spec, i.dataset.k)); });
    const capNut = () => { const b = $('[data-act="lui"]'); if (b) b.disabled = !hist.length; };
    // (vòng soát 4 — 1.34) lần vẽ bộ đổi mã bộ (mã cũ là bộ của bản vẽ khác): các bước ↶ Lùi đang mang mã cũ đổi theo — lùi về đó vẫn nhận bộ vừa vẽ (không mời vẽ chồng lần nữa)
    function doiMaLui(cu, moi) {
      hist = hist.map(h => { if (h.indexOf('"__bo"') < 0) return h; try { const o = JSON.parse(h); if (o.__bo && o.__bo.bo && o.__bo.bo.ma === cu) { o.__bo.bo.ma = moi; return JSON.stringify(o); } } catch (e) { /* giữ nguyên */ } return h; });
    }
    // (vòng soát 2 — 1.39.0) khoá chuẩn bếp KẾT CẤU (ô Thân tủ / Treo tủ): chọn ô là ghi chuẩn của máy; ↶ Lùi bước đó phải trả cả chuẩn (không thì tủ / bộ vẽ sau
    // ra kết cấu khác cái đang thấy, lặng lẽ). luiCb = [{ h (bước ↶ Lùi đã chụp trước lần chọn), k, cu, moi }]
    const LUI_CB = ['ket_cau_chan', 'treo'];
    let luiCb = [];
    function nho(s) { s = s || chup(); if (hist[hist.length - 1] !== s) hist.push(s); if (hist.length > 80) hist.shift(); nhich = null; capNut(); }
    function lui() {
      const nay = chup(); let s = null;
      while (hist.length && (s = hist.pop()) === nay) s = null;
      capNut(); if (!s) return;
      const o = JSON.parse(s);
      // trả chuẩn kết cấu mà các lần chọn của bước này đã ghi (chỉ khi chuẩn vẫn là giá trị lần chọn đó ghi — nút "Giữ…" ghi sau thì thôi)
      { let tra = null; while (luiCb.length && luiCb[luiCb.length - 1].h === s) tra = luiCb.pop();
        luiCb = luiCb.filter(x => hist.indexOf(x.h) >= 0);
        if (tra) { const c = Object.assign({}, docChuanBep()); if (c[tra.k] === tra.moi) { if (tra.cu === null) delete c[tra.k]; else c[tra.k] = tra.cu; c.ban = Core.VERSION; ghiChuanBep(c); } } }
      if (o && o.__bo) {
        // chỗ đặt chỉ trả lại khi bước lùi đổi góc chữ L / kiểu dãy (chỗ đặt gắn với góc trong / đầu trái); bước khác giữ chỗ đang có
        const gocKhac = (x, y) => !x || !y || x.kieu !== y.kieu || (x.kieu === 'L' && Core.chuanBo(x).canh[1].re !== Core.chuanBo(y).canh[1].re);
        if ('cho' in o.__bo && gocKhac(boBep, o.__bo.bo)) boCho = o.__bo.cho ? clone(o.__bo.cho) : null;
        boBep = o.__bo.bo; boPa = o.__bo.pa || 0; boCanh = o.__bo.canh || 0; spec = Core.normalize(o.spec); luuBo(); napBoVe();
      } else { boBep = null; spec = Core.normalize(o); }
      boChon = null; boGo = null; boTayBao = null; boMrbSua = 0;      // (vòng soát 1.37.0) lời báo "Rộng đã gõ … → …" là của lần sửa vừa lùi bỏ
      sel = null; nhich = null; goPK = null; capLoai(); napO(); renderBays(); renderSettings(); rebuild(); if (cad) { cad.roi = cad.sig !== chup(); veCad(); } setStatus('Đã lùi 1 bước.');      // lùi qua lần đổi giường ↔ tủ: ô thông số + hình theo loại
    }

    /* ---- ô và đợt (dùng cho hình đứng tương tác) ---- */
    const cellsOf = i => ((model && model.info.o) || []).filter(c => c.khoang === i).sort((a, b) => a.tu - b.tu);
    // ô mà một nội dung {tu} rơi vào — cùng quy tắc với lõi: ô có `tu` lớn nhất mà ≤ tu, không có thì ô thấp nhất
    const cellFor = (i, tu) => { const cs = cellsOf(i); let r = null; for (const c of cs) if (c.tu <= tu + 0.6) r = c; return r || cs[0] || null; };
    const loaiCua = c => { const L = spec.ngan_keo.loai; return L.find(x => x.ma === c.loai) || L.find(x => x.ma === spec.ngan_keo.mac_dinh) || L[0] || null; };
    const tenO = c => { if (c.kieu === 'suot') return TEN_KIEU.suot; if (!c.kieu) return '';
      if (c.kieu === 'keo_pk') { const ds = [].concat(c.pk || []).map(m => (Core.LOAI_PK_BEP || []).find(q => q.ma === m)).filter(Boolean), ten = ds.map(q => q.ten);
        // (1.33 vòng soát 2) rổ đồ khô cánh mở: khung rổ bắt hồi, ô có CÁNH bản lề — không phải mặt kéo
        const canh = ds.length && ds.every(q => q.lap === 'canh');
        return `${c.so} ${canh ? 'rổ cánh mở' : TEN_KIEU.keo_pk}${ten.length ? ' · ' + ten.join(', ') : ''}`; }      // (1.33) mặt kéo bắt vào rổ: không có loại ray ngăn kéo
      const lo = loaiCua(c); return `${c.so} ${TEN_KIEU[c.kieu]}${lo ? ' · ' + lo.ten : ''}`; };
    // khoảng cao độ một đợt được phép nằm: trong lọt lòng thân của nó, cách đợt kề ít nhất 20
    function limits(i, j) {
      const d = spec.khoang[i].dot, t = spec.van.t, z = d[j];
      const b = ((model && model.info.than) || []).find(x => z >= x.zb + 30 - 0.01 && z + t <= x.zt - 30 + 0.01);
      if (!b) return [z, z];
      let lo = b.zb + 30, hi = b.zt - 30 - t;
      if (j > 0) lo = Math.max(lo, d[j - 1] + t + 20);
      if (j < d.length - 1) hi = Math.min(hi, d[j + 1] - t - 20);
      return lo <= hi ? [lo, hi] : [z, z];
    }
    // dời đợt: nội dung của ô nằm ngay trên đợt (tu = cao độ đợt) đi theo
    function moveDot(i, j, z) {
      const k = spec.khoang[i], cu = k.dot[j];
      if (cu === undefined || !isFinite(z) || Math.abs(z - cu) < 0.05) return false;
      k.dot[j] = z;
      for (const c of k.o) if (Math.abs(c.tu - cu) < 0.6) c.tu = z;
      return true;
    }
    // thêm đợt vào ô c tại cao độ (mặt dưới) zMuon; suốt treo bám theo tấm phía trên nó nên sang ô trên, ngăn kéo ở lại ô dưới
    function addDot(c, zMuon) {
      const k = spec.khoang[c.khoang], t = spec.van.t, lo = c.z0 + 30, hi = c.z1 - t - 30;
      if (hi < lo) { setStatus(`Ô này chỉ cao ${hien(c.z1 - c.z0)} — không đủ chỗ thêm đợt.`); return false; }
      const z = Math.round(clamp(Math.round(zMuon / BUOC_KEO) * BUOC_KEO, lo, hi) * 10) / 10;
      nho();
      for (const x of k.o) if (x.kieu === 'suot' && cellFor(c.khoang, x.tu) === c) x.tu = z;
      k.dot = k.dot.concat([z]).sort((a, b) => a - b);
      sel = { loai: 'dot', khoang: c.khoang, idx: k.dot.indexOf(z) };
      return true;
    }
    // xoá đợt: 2 ô nhập làm một; nội dung ô trên xuống ô dưới nếu ô dưới còn trống, không thì bỏ
    function delDot(i, j) {
      const k = spec.khoang[i], z = k.dot[j]; if (z === undefined) return;
      const cs = cellsOf(i), duoi = cs.find(c => Math.abs(c.z1 - z) < 0.6), tren = cs.find(c => Math.abs(c.tu - z) < 0.6);
      let bo = '';
      nho();
      if (tren && tren.kieu) {
        if (duoi && !duoi.kieu) { for (const x of k.o) if (cellFor(i, x.tu) === tren) x.tu = duoi.tu; }
        else { k.o = k.o.filter(x => cellFor(i, x.tu) !== tren); bo = tenO(tren); }
      }
      k.dot.splice(j, 1);
      sel = duoi ? { loai: 'o', khoang: i, tu: duoi.tu } : null;
      rebuild();
      setStatus(bo ? `Đã xoá đợt +${hien(z)}; bỏ luôn ${bo} của ô phía trên vì hai ô nhập làm một.` : `Đã xoá đợt +${hien(z)}.`);
    }
    // loai: mã loại ngăn kéo người dùng vừa chọn; bỏ trống = giữ loại ô đang có (ô chưa từng chọn thì theo loại mặc định)
    function setCell(c, kieu, so, loai) {
      const k = spec.khoang[c.khoang];
      nho();
      const cu = k.o.find(x => cellFor(c.khoang, x.tu) === c);
      k.o = k.o.filter(x => cellFor(c.khoang, x.tu) !== c);
      if (kieu) {
        const e = { tu: c.tu, kieu };
        if (kieu !== 'suot') { e.so = clamp(so > 0 ? so : Math.round((c.z1 - c.z0) / 220), 1, 12); const lm = loai || (cu && cu.loai); if (lm) e.loai = lm; }
        k.o.push(e);
      }
      sel = { loai: 'o', khoang: c.khoang, tu: c.tu };
      rebuild();
    }
    function selCell(c) { sel = { loai: 'o', khoang: c.khoang, tu: c.tu }; paintView(); renderBar(); }
    /* ---- vách đứng (bản 1.12): thêm bằng cách bấm vào hình, kéo ngang để chia lại, xoá để gộp 2 khoang ---- */
    const RONG_MIN = 150;      // lọt lòng khoang nhỏ nhất khi chia bằng tay trên hình
    let cheDoVach = false;
    const datCheDoVach = on => { cheDoVach = !!on; const b = $('[data-act="them-vach"]'); if (b) { b.setAttribute('aria-pressed', String(cheDoVach)); b.classList.toggle('on', cheDoVach); } view.classList.toggle('themvach', cheDoVach); if (cheDoVach) setStatus('Bấm vào chỗ muốn đặt vách trong tủ trên hình. Esc hoặc bấm lại nút “＋ Vách” để thôi.'); };
    // ghim bề rộng mọi khoang theo số đang hiển thị (để các vách khác đứng yên), rồi cho đúng một khoang "tự chia" hứng phần lệch
    const ghimRong = () => { const w = (model && model.info.khoang) || []; spec.khoang.forEach((k, i) => { if (w[i] > 0) k.rong = w[i]; }); };
    function themVach(i, x) {
      const k = spec.khoang[i], w = model && model.info.khoang && model.info.khoang[i], x0 = model && model.info.x_khoang && model.info.x_khoang[i], t = spec.van.t;
      if (!k || !(w > 0) || x0 === undefined) return false;
      if (w < 2 * RONG_MIN + t) { setStatus(`Khoang ${i + 1} chỉ rộng ${hien(w)} — không đủ chỗ thêm vách (mỗi bên ít nhất ${RONG_MIN}).`); return false; }
      const wL = clamp(Math.round((x - t / 2 - x0) / BUOC_KEO) * BUOC_KEO, RONG_MIN, Math.floor((w - t - RONG_MIN) / BUOC_KEO) * BUOC_KEO);
      nho(); ghimRong();
      const trai = clone(spec.khoang[i]), canh = k.canh === 2 ? 1 : k.canh;
      trai.rong = wL; trai.canh = canh; if (k.canh === 2) trai.ban_le = 'trai';
      const phai = { rong: 'auto', canh, ban_le: k.canh === 2 ? 'phai' : k.ban_le, dot: (k.dot || []).slice(), o: [] };      // đợt chép sang; ngăn kéo / suốt treo ở lại khoang trái
      spec.khoang.splice(i, 1, trai, phai);
      sel = { loai: 'vach', idx: i + 1 };
      renderBays(); rebuild();
      if (!model.errors.length) setStatus(`Đã thêm vách: khoang ${i + 1} lọt lòng ${hien(model.info.khoang[i])}, khoang ${i + 2} lọt lòng ${hien(model.info.khoang[i + 1])}. Kéo vách sang trái / phải để chỉnh.`);
      return true;
    }
    // dời vách idx (giữa khoang idx−1 và idx) một đoạn d: tổng 2 khoang không đổi
    function doiVach(idx, wL) {
      const w = (model && model.info.khoang) || [], tong = w[idx - 1] + w[idx];
      if (!(tong > 0)) return false;
      wL = clamp(wL, RONG_MIN, tong - RONG_MIN);
      if (Math.abs(wL - w[idx - 1]) < 0.05) return false;
      ghimRong(); spec.khoang[idx - 1].rong = Math.round(wL * 10) / 10; spec.khoang[idx].rong = 'auto';
      return true;
    }
    function xoaVach(idx) {
      const a = spec.khoang[idx - 1], b = spec.khoang[idx]; if (!a || !b) return;
      nho(); ghimRong();
      const bo = (b.o || []).length;
      a.rong = 'auto'; a.canh = Math.min(2, (a.canh || 0) + (b.canh || 0));
      spec.khoang.splice(idx, 1);
      sel = null; renderBays(); rebuild();
      setStatus(`Đã bỏ vách: khoang ${idx} và ${idx + 1} gộp làm một (giữ đợt của khoang trái${bo ? `, bỏ ${bo} ngăn kéo / suốt treo của khoang phải` : ''}).`);
    }
    function fixSel() {
      if (!sel) return;
      if (sel.loai === 'phao') return;
      if (sel.loai === 'cot') { if (!cotCua(sel.x0, sel.x1).length) sel = null; return; }
      const k = spec.khoang[sel.khoang];
      if (sel.loai === 'vach') { if (!(sel.idx >= 1 && sel.idx < spec.khoang.length)) sel = null; return; }
      if (!k) { sel = null; return; }
      if (sel.loai === 'dot') { if (!(sel.idx >= 0 && sel.idx < k.dot.length)) sel = null; return; }
      const c = cellFor(sel.khoang, sel.tu); if (!c) sel = null; else sel.tu = c.tu;
    }

    /* ---- dựng lại + hình ---- */
    // Cỡ hình đứng: rộng hết khung; cao sao cho hình + thanh sửa bên dưới cùng nằm trong phần đang thấy (khỏi phải cuộn mới bấm được "ngăn kéo / suốt treo")
    function viewSize() {
      const w = view.clientWidth - 12, ih = root.innerHeight || 800, pr = probe.offsetHeight;      // khung đang ẩn (clientWidth = 0, pr = 0) thì dùng cỡ mặc định
      let cao = Math.round(ih * (inCF ? 0.42 : 0.74));
      if (pr > 0) {
        const le = 14 + 8 + 10;      // viền + đệm của khung hình, khoảng cách tới thanh sửa, chừa đáy
        if (inCF) { const b = $('.body'); cao = b.clientHeight - (view.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop) - pr - le; }
        else if (getComputedStyle($('.colv')).position === 'sticky') cao = ih - ($('.split').getBoundingClientRect().top + (root.scrollY || 0)) - $('.vtools').offsetHeight - 6 - pr - le;
      }
      return { rong_px: w > 120 ? w : (inCF ? 410 : 680), cao_px: Math.max(240, cao) };
    }
    /* ---- ĐIỆN – NƯỚC của phòng so với tủ đang mở (bản 1.18) ---- */
    // Chỗ đặt tủ đang biết: khung / hình / điểm bấm đang chờ vẽ (khungCho) → tủ vừa vẽ (noi.dat) → khung của thẻ Phòng đã vẽ đúng tủ đang nối → toạ độ gõ ở "Đặt tại toạ độ".
    // (1.33 vòng soát) chỗ đặt lấy ở SÀN (khung chờ vẽ, khung của phòng): tủ bếp trên còn được nâng lên cao độ treo lúc vẽ → soi điện – nước ở đúng cao độ đó.
    // noi.dat (góc đã vẽ) và toạ độ gõ là z thật — không cộng.
    const zTreo = () => (loaiDangLam() === 'bep' && model && model.info && model.info.bep ? Number(model.info.bep.z_dat) || 0 : 0);      // cao độ đáy tủ bếp trên (0: tủ dưới / tủ cao / không phải tủ bếp)
    // (soát 1.34.1) táp CHÂN GỖ rời: chân không phải tấm (không vào lệnh nhập) nên tấm thấp nhất là đáy ở cao chân. Góc đặt của táp (ô toạ độ, điểm bấm, chỗ đặt) là ở SÀN dưới chân
    // → lúc vẽ bảng cộng cao chân vào z (driver neo góc vào tấm thấp nhất). Khác tủ bếp trên: ô z của táp vẫn là sàn.
    const zChanGo = () => (loaiDangLam() === 'tap' && model && model.info && model.info.tap ? Number(model.info.tap.chan_go) || 0 : 0);
    const nangTreo = g => { const z = zTreo(); return z ? [g[0], g[1], Math.round((g[2] + z) * 100) / 100] : g; };
    // (1.33 vòng soát 2) ô toạ độ luôn mang z THẬT: chỗ đặt (khung, chuột, hình) ghi góc ở sàn → bảng điền ô z = cao độ treo của tủ bếp trên.
    // Sửa x / y sau đó thì tủ vẫn treo đúng (vẽ theo số gõ, z đã là cao độ đáy tủ). kc.zO = z đã điền — cao độ treo đổi thì ô z đi theo (capTreoO).
    const docO = () => ['ax', 'ay', 'az'].map(n => { const e = $(`[data-ui="${n}"]`); return parseFloat(String(e ? e.value : '').replace(',', '.')); });
    /** Toạ độ c có đúng là chỗ đặt kc không: x, y trùng; z = góc ở sàn (lời gọi bằng mã) hoặc z bảng đã điền / cao độ treo hiện tại. */
    const khopCho = (c, kc) => !!(kc && kc.d && Array.isArray(kc.d.goc) && c && Math.abs(c[0] - kc.d.goc[0]) < 0.01 && Math.abs(c[1] - kc.d.goc[1]) < 0.01
      && [kc.d.goc[2], nangTreo(kc.d.goc)[2], kc.zO].some(z => isFinite(z) && z !== null && Math.abs((c[2] || 0) - z) < 0.01));
    function dienO(d) {      // bật "Đặt tại toạ độ" và điền góc của chỗ đặt (z đã nâng lên cao độ treo)
      const ua = $('[data-ui="useAt"]'); if (!ua || !d) return;
      const g = nangTreo(d.goc); ua.checked = true; ['ax', 'ay', 'az'].forEach((n, i) => { $(`[data-ui="${n}"]`).value = fmt(g[i]); });
      if (khungCho && khungCho.d === d) khungCho.zO = g[2];
      capNoi();
    }
    function capTreoO() {      // cao độ treo đổi (mặt đá, cách mặt đá) sau lúc đặt: ô z đang mang z bảng đã điền thì đi theo
      const kc = khungCho, ua = $('[data-ui="useAt"]'), az = $('[data-ui="az"]');
      if (!kc || !kc.d || !Array.isArray(kc.d.goc) || !ua || !ua.checked || !az || !isFinite(kc.zO)) return;
      const c = docO(), z = nangTreo(kc.d.goc)[2];
      if (Math.abs(c[0] - kc.d.goc[0]) < 0.01 && Math.abs(c[1] - kc.d.goc[1]) < 0.01 && Math.abs(c[2] - kc.zO) < 0.01 && Math.abs(z - kc.zO) >= 0.01 && sh.activeElement !== az) { az.value = fmt(z); kc.zO = z; capNoi(); }
    }
    function choDatTu() {
      if (khungCho && khungCho.d && Array.isArray(khungCho.d.goc)) return { goc: nangTreo(khungCho.d.goc), xoay: khungCho.d.xoay || 0 };
      if (noi && noi.dat) return noi.dat;
      if (noi && noi.id) { const q = phongCuaTu(noi.id); if (q) { const j = q.khung.findIndex(k => k.tu_id === noi.id), d = Ph.datKhung(hinhP(q), j); if (d) return { goc: nangTreo(d.goc), xoay: d.xoay || 0 }; } }      // (1.36) khung của tủ có thể ở phòng khác phòng đang chọn
      const ua = $('[data-ui="useAt"]');
      if (ua && ua.checked) { const c = ['ax', 'ay', 'az'].map(n => parseFloat(String($(`[data-ui="${n}"]`).value).replace(',', '.'))); if (c.every(v => isFinite(v))) return { goc: c, xoay: 0 }; }
      return null;
    }
    // → { diem, luu_y, ghi_chu } của MNCFPhong.dienNuocChoTu, hoặc null (phòng chưa khai điểm nào / chưa biết tủ đặt ở đâu / không điểm nào bị tủ che)
    let dnTuHT = null;
    // (bản 1.28 — anh Thanh 06/10/2026: "hình minh họa có 3d") hình 3D thay hình đứng: kéo để xoay (az: vòng quanh tủ, el: nhìn từ trên xuống)
    let xem3d = false, xoay = null, boClickXoay = false, cho3d = 0;      // boClickXoay: bỏ đúng cú "click" trình duyệt sinh ra khi nhả chuột sau lần kéo xoay
    const goc3d = { az: 30, el: 22 };
    const veLai3d = () => { if (cho3d) return; const f = () => { cho3d = 0; paintView(); }; cho3d = root.requestAnimationFrame ? root.requestAnimationFrame(f) : setTimeout(f, 16); };
    function datXem3d(on) {
      xem3d = !!on || khongTu(); xoay = null; boClickXoay = false;
      const b = $('[data-act="xem-3d"]'); if (b) { b.setAttribute('aria-pressed', String(xem3d)); b.classList.toggle('on', xem3d); }
      if (xem3d && cheDoVach) datCheDoVach(false);
      const tv = $('[data-act="them-vach"]'); if (tv) tv.disabled = xem3d;
      const hv = $('[data-ui="vhint"]'); if (hv) hv.textContent = xem3d ? 'Hình 3D — kéo để xoay · bấm phào / cột để sửa' : 'Hình đứng — kéo thả trực tiếp · bấm phào / cột để sửa';
      if (xem3d && sel && sel.loai !== 'phao' && sel.loai !== 'cot') sel = null;
      paintView(); renderBar();
    }
    // (1.36) phòng có khung mang mã tủ `id` trong công trình đang mở
    const phongCuaTu = id => (id && nha ? nha.phong.find(q => Array.isArray(q.khung) && q.khung.some(k => k.tu_id === id)) || null : null);
    /** (1.36 vòng soát) PHÒNG của chỗ đặt tủ đang dùng (choDatTu): khung vừa mở thành tủ mang mã phòng riêng, tủ đang nối nằm trong khung của phòng nào đó —
     *  không phải lúc nào cũng là phòng đang chọn ở thẻ Phòng. → { p, H } hoặc null. */
    function phongCho() {
      try {
        if (khungCho && khungCho.d && khungCho.phong) {
          if (!khungCho.ct || khungCho.ct === nha.id) { const q = nha.phong.find(x => x.id === khungCho.phong); return q ? { p: q, H: hinhP(q) } : null; }
          const c = khoNha.doc(khungCho.ct), q = c && c.phong.find(x => x.id === khungCho.phong); return q ? { p: q, H: Ph.hinhNha(c, q.id) } : null;
        }
        if (!(khungCho && khungCho.d) && !(noi && noi.dat) && noi && noi.id) { const q = phongCuaTu(noi.id); if (q) return { p: q, H: hinhP(q) }; }
      } catch (e) { return null; }
      return phong ? { p: phong, H: hinhP(phong) } : null;
    }
    function dnTu() {
      try {
        if (!Ph || !Ph.dienNuocChoTu || !model || !model.info || !model.info.hop) return null;
        const pc = phongCho(); if (!pc || !Array.isArray(pc.p.dn) || !pc.p.dn.length) return null;
        const k = choDatTu(); if (!k) return null;
        const r = Ph.dienNuocChoTu(model, pc.H, k);
        return r.diem.length ? r : null;
      } catch (e) { return null; }      // (phòng chưa nạp xong lúc bảng mới mở)
    }
    function paintView() {
      fixSel();
      dnTuHT = dnTu();
      if (khongTu() && model && model.info.hop && Core.hinh3D) { view.innerHTML = Core.hinh3D(model, Object.assign({ az: goc3d.az, el: goc3d.el, canh: true, tuong_tac: false }, viewSize())); return; }      // (bản 1.32) giường / vách: không có hình đứng sửa được
      if (xem3d && model && model.info.khoang && Core.hinh3D) { view.innerHTML = Core.hinh3D(model, Object.assign({ az: goc3d.az, el: goc3d.el, canh: showDoors, tuong_tac: true }, viewSize())); return; }
      view.innerHTML = model && model.info.khoang ? Core.elevationSVG(model, Object.assign({ canh: showDoors, tuong_tac: true, chon: sel, dien_nuoc: dnTuHT ? dnTuHT.diem : null }, viewSize())) : '';
    }
    // ô chọn loại ngăn kéo (mẫu Chenfeng) cho ô đang chọn; từ bản 1.13 có thêm nút mở bảng CHỌN BẰNG HÌNH
    let moLoai = false;
    const loaiSel = (c, attr) => {
      const L = spec.ngan_keo.loai; if (!L.length) return '';
      const cur = (loaiCua(c) || {}).ma;
      return `<label>Loại <select ${attr}="loai"${attr === 'data-ed' ? ' id="mncf-ed-loai"' : ''}>${L.map(x => `<option value="${esc(x.ma)}"${x.ma === cur ? ' selected' : ''}>${esc(x.ten)}${x.mau_id ? '' : ' (chưa có mã mẫu)'}</option>`).join('')}</select></label>` + `<button class="sec lanh" ${attr}="loai-hinh" aria-expanded="${moLoai}" title="Chọn loại ngăn kéo bằng hình">${anhNganKeo(loaiCua(c))}<span>Chọn<br>bằng hình</span></button>` + (moLoai && attr === 'data-ed' ? `<div class="lpop"><div class="edh"><b>Loại ngăn kéo</b> — bấm vào hình để chọn</div><div class="lgrid" role="group" aria-label="Loại ngăn kéo">${L.map(x => `<button class="ltile${x.ma === cur ? ' on' : ''}" data-ed="loai-chon" data-v="${esc(x.ma)}" aria-pressed="${x.ma === cur}">${anhNganKeo(x)}<span>${esc(x.ten)}${x.mau_id ? '' : ' (chưa có mã mẫu)'}</span></button>`).join('')}</div></div>` : '');
    };
    // thanh sửa dưới hình: nội dung của ô đang chọn / cao độ của đợt đang chọn
    // (bản 1.28) thanh sửa ô một hàng, chữ ngắn — tên đủ ở title; hình được thêm chỗ
    const cellBarHTML = (c, attr) => `<div class="edh"><b>Khoang ${c.khoang + 1}</b> · từ ${hien(c.z0)} đến ${hien(c.z1)} (cao ${hien(c.z1 - c.z0)})</div>
<div class="seg seg4" role="group" aria-label="Nội dung ô">${[['', 'Trống', 'Ô trống'], ['nk_am', 'NK âm', 'Ngăn kéo âm (lọt lòng, sau cánh)'], ['nk_trum', 'NK trùm', 'Ngăn kéo trùm ngoài (mặt ngăn kéo thay cánh)'], ['suot', 'Suốt', 'Suốt treo quần áo']].map(([v, t, ten]) => `<button class="segb${(c.kieu || '') === v ? ' on' : ''}" ${attr}="kieu" data-v="${v}" aria-pressed="${(c.kieu || '') === v}" title="${ten}" aria-label="${ten}">${t}</button>`).join('')}</div>
<div class="edrow">${c.kieu === 'nk_am' || c.kieu === 'nk_trum' ? `<span class="cnt">Số ngăn <button class="sec" ${attr}="so-" aria-label="Bớt 1 ngăn kéo">−</button><output>${c.so}</output><button class="sec" ${attr}="so+" aria-label="Thêm 1 ngăn kéo">+</button></span>${loaiSel(c, attr)}` : ''}<button class="sec" ${attr}="split">+ Thêm đợt giữa ô</button></div>`;
    // bản sao ẩn của thanh sửa ở trạng thái cao nhất: đo chiều cao thật (tuỳ phông chữ, bề rộng bảng) để chừa chỗ, hình không nhảy cỡ khi chọn ô
    probe.innerHTML = cellBarHTML({ khoang: 8, z0: 1888.5, z1: 2788.5, kieu: 'nk_trum', so: 12 }, 'data-x');
    function renderBar() {
      let h = '<p class="hint" title="Kéo đợt lên xuống để chia ô. Bấm đúp vào ô để thêm đợt. Bấm vào ô để đặt ngăn kéo hoặc suốt treo. ＋ Vách: bấm nút rồi bấm vào hình để thêm vách đứng; kéo vách sang trái / phải để chia lại khoang."><b>Bấm vào ô</b> để đặt ngăn kéo / suốt treo · <b>kéo</b> đợt, vách để chia lại · <b>bấm đúp</b> để thêm đợt</p>';
      if (sel && sel.loai === 'phao') {
        const ben = sel.ben, v = spec.phao[ben], ten = TEN_PHAO[ben], doc = ben === 'tren';
        h = `<div class="edh"><b>Phào ${ten}</b> · ${v > 0 ? `rộng ${hien(v)}` : 'chưa có'} · ${doc ? 'cao' : 'rộng'} phủ bì giữ ${hien(doc ? spec.cao : spec.rong)} — thùng ${doc ? 'thấp' : 'hẹp'} lại / ${doc ? 'cao' : 'rộng'} ra theo phào</div>
<div class="edrow"><label>Rộng phào ${ten}<input type="text" inputmode="decimal" id="mncf-ed-phao" data-ed="phao" value="${esc(fmt(v))}"></label>${v > 0 ? '<button class="sec" data-ed="phao-bo">Bỏ phào</button>' : `<button class="sec" data-ed="phao-them">Thêm phào ${hien(PHAO_MD)}</button>`}<button class="sec" data-ed="phao-ca3" title="Phào trái, phải, trên cùng một bề rộng">Cả 3 phào = ${hien(v > 0 ? v : PHAO_MD)}</button></div>`;
      } else if (sel && sel.loai === 'cot') {
        const ds = cotCua(sel.x0, sel.x1), kh = ((model && model.info.khau) || []).find(k => k.cot && Math.abs(k.cot.x0 - sel.x0) < 0.6 && Math.abs(k.cot.x1 - sel.x1) < 0.6), soCot = cotCua(-Infinity, Infinity).length;
        h = `<div class="edh"><b>Cột ${hien(sel.x1 - sel.x0)}${kh ? ` × ${hien(kh.cot.sau)}` : ''}</b> · tủ đang khấu (khoét) quanh cột này${ds.length > 1 ? ` (${ds.length} cột gộp chung một chỗ khấu)` : ''}</div>
<div class="edrow"><button class="sec" data-ed="cot-bo">Bỏ cột này — tủ không khấu</button>${soCot > ds.length ? `<button class="sec" data-ed="cot-bo-het">Bỏ hết ${soCot} cột</button>` : ''}</div>`;
      } else
      if (sel && sel.loai === 'vach') {
        const w = (model && model.info.khoang) || [], i = sel.idx;
        h = `<div class="edh"><b>Vách giữa khoang ${i} và ${i + 1}</b> · lọt lòng trái ${hien(w[i - 1])} · phải ${hien(w[i])}</div>
<div class="edrow"><label>Lọt lòng khoang ${i} (bên trái vách)<input type="text" inputmode="decimal" id="mncf-ed-wl" data-ed="wl" value="${esc(fmt(w[i - 1]))}"></label><button class="sec" data-ed="del-vach">Bỏ vách (gộp 2 khoang)</button></div>
<p class="hint">Kéo vách trên hình (bước ${BUOC_KEO} mm), hoặc phím ← → nhích 1 mm (giữ Shift: 10 mm), Delete = bỏ vách.</p>`;
      } else
      if (sel && sel.loai === 'o') {
        const c = cellFor(sel.khoang, sel.tu);
        if (c) h = cellBarHTML(c, 'data-ed');
      } else if (sel && sel.loai === 'dot') {
        const k = spec.khoang[sel.khoang], z = k.dot[sel.idx], cs = cellsOf(sel.khoang);
        const duoi = cs.find(c => Math.abs(c.z1 - z) < 0.6), tren = cs.find(c => Math.abs(c.tu - z) < 0.6);
        h = `<div class="edh"><b>Khoang ${sel.khoang + 1}</b> · đợt ${sel.idx + 1}/${k.dot.length}${duoi ? ` · ô dưới cao ${hien(duoi.z1 - duoi.z0)}` : ''}${tren ? ` · ô trên cao ${hien(tren.z1 - tren.z0)}` : ''}</div>
<div class="edrow"><label>Cao độ mặt dưới (từ sàn)<input type="text" inputmode="decimal" id="mncf-ed-z" data-ed="z" value="${esc(fmt(z))}"></label><button class="sec" data-ed="del">Xoá đợt</button></div>
<p class="hint">Kéo trên hình (bước ${BUOC_KEO} mm), hoặc phím ↑ ↓ nhích 1 mm (giữ Shift: 10 mm), Delete = xoá.</p>`;
      }
      if (h === barHTML) return;
      // giữ tiêu điểm bàn phím qua lần vẽ lại (nút vừa bấm / ô cao độ vừa gõ)
      const a = sh.activeElement, giu = a && bar.contains(a) && a.dataset.ed ? `[data-ed="${a.dataset.ed}"]` + (a.dataset.v !== undefined ? `[data-v="${a.dataset.v}"]` : '') : '';
      bar.innerHTML = barHTML = h;
      if (giu) { const n = bar.querySelector(giu); if (n) { n.focus(); if (n.dataset.ed === 'z') n.select(); } else view.focus({ preventScroll: true }); }
    }
    let moTK = false;      // người dùng bấm "✓ Tự kiểm" để xem phiếu dù mọi mục đạt
    let vkNho = null;      // kết quả Core.vuaKhoVan cho thông số đang có (tính lại khi thông số đổi — mỗi lần là vài lần dựng tủ)
    const vuaKho = () => { const k = chup(); if (!vkNho || vkNho.k !== k) { let r = null; try { r = Core.vuaKhoVan(spec); } catch (e) { r = null; } vkNho = { k, r }; } return vkNho.r; };
    function paint() {
      paintView();
      const m = [];
      model.errors.forEach(t => m.push(`<div class="msg err">${esc(t)}</div>`));
      // (bản 1.30.1 — anh Thanh: "rất hay báo lỗi bị vượt khổ ván rất mệt") khoang quá rộng so với khổ ván → một nút tự thêm vách (Core.vuaKhoVan), chỉ hiện khi cách đó gỡ được lỗi
      { const vk = model.errors.some(t => /khổ ván/.test(t)) ? vuaKho() : null; if (vk && vk.goi_y) m.push(`<div class="msg warn">${esc(vk.goi_y)}</div>`); if (vk && vk.doi.length && vk.con < vk.truoc) m.push(`<div class="msg err"><button class="sec" data-act="vua-kho">Thêm vách cho vừa khổ ván</button> <span class="hint tt">${vk.con ? 'gỡ bớt' : 'gỡ hết'} lỗi khổ ván ở trên: ${esc(String(vk.spec.khoang.length))} khoang thay cho ${esc(String(spec.khoang.length))}</span></div>`); }
      { const n = bepCo(); if (n) m.push(`<div class="msg err"><button class="sec" data-act="bep-co" data-v="${n}">Chuyển tủ ${esc(String(n))}</button> <span class="hint tt">rổ / thiết bị không vừa tủ ${esc(hien(spec.rong))} — tủ ${esc(String(n))} vừa</span></div>`); }      // (bản 1.33) "căn chuẩn" theo thiết bị
      if (baoChuanBep && loaiDangLam() === 'bep') m.push(`<div class="msg warn" data-ui="bao-chuan-bep">${esc(baoChuanBep)}</div>`);      // (bản vá 1.33.1) lần đầu nâng chuẩn bếp 850 → 860
      model.warnings.forEach(t => m.push(`<div class="msg warn">${esc(t)}</div>`));
      napBep();
      { const bp = $('[data-ui="bep-pk"]'); if (bp) { const ds = (model.phu_kien || []).filter(q => q.bep); bp.textContent = ds.length ? `Phụ kiện: ${ds.map(q => `${q.ten}${q.sl > 1 ? ' × ' + q.sl : ''}`).join(' · ')}` : ''; } }
      // (bản 1.28) ghi chú CHỈ ĐỂ BIẾT (tách thùng, kích thước khấu cột — hình đã vẽ đủ) vào phiếu tự kiểm; ghi chú PHẢI LÀM (bản lề, xà…) vẫn hiện dưới hình
      const deBiet = t => /^Tủ tách \d+ thùng|^Khấu cột:/.test(t), gcPhieu = model.notes.filter(deBiet);
      model.notes.filter(t => !deBiet(t)).forEach(t => m.push(`<div class="msg note">${esc(t)}</div>`));
      if (dnTuHT && !model.errors.length) { dnTuHT.luu_y.forEach(t => m.push(`<div class="msg warn dn">${esc(t)}</div>`)); dnTuHT.ghi_chu.forEach(t => m.push(`<div class="msg note dn">${esc(t)}</div>`)); }      // điện – nước sau tủ (bản 1.18)
      if (inCF && Drv && Drv.available() && !model.errors.length) {
        const have = Drv.drillTypes();
        if (have.length) for (const [k, label] of [['thung', 'thùng, chân'], ['phao', 'phào + thanh phụ trợ']])
          if (have.indexOf(spec.khoan[k]) < 0) m.push(`<div class="msg warn">Kiểu khoan "${esc(spec.khoan[k])}" (${label}) không có trong cấu hình khoan của tài khoản Chenfeng này (đang có: ${esc(have.join(', '))}). Sửa ở tab Chuẩn xưởng, nếu không các tấm đó sẽ không được khoan.</div>`);
      }
      $('.msgs').innerHTML = m.join('');
      { const pe = $('[data-ui="phieu"]'), ph = Core.phieu(model);
        if (pe) { const h = phieuHTML(ph, 'Tự kiểm trước khi vẽ') + gcPhieu.map(t => `<p class="gc">${esc(t)}</p>`).join(''); if (pe._h !== h) { pe.innerHTML = pe._h = h; } }      // chỉ thay ruột: người dùng đang mở phiếu thì vẫn mở
        // (bản 1.28) mọi mục đạt: phiếu thu thành nút "✓ Tự kiểm" trên thanh công cụ của hình (bấm mới hiện); có mục lỗi / cần xem thì phiếu hiện như cũ
        const tot = !ph.dem.loi && !ph.dem.luu_y, nt = $('[data-act="tu-kiem"]');
        if (pe) pe.hidden = tot && !moTK;
        if (nt) { nt.textContent = tot ? '✓ Tự kiểm' : `! Tự kiểm: ${ph.dem.loi ? ph.dem.loi + ' lỗi' : ph.dem.luu_y + ' cần xem'}`; nt.classList.toggle('xau', !tot); nt.setAttribute('aria-expanded', String(!!(pe && !pe.hidden && pe.open))); } }
      $$('[data-giai]').forEach(p => { const giai = (SETTINGS[+p.dataset.giai] || [])[2]; if (giai) p.textContent = giai(spec); });      // dòng giải thích ở Chuẩn xưởng đi theo số đang gõ
      $('.sum').innerHTML = model.errors.length ? '' : Core.summary(model).map(t => `<li>${esc(t)}</li>`).join('');
      if (loaiDangLam() === 'giuong') { const n = nemCua(spec); $$('[data-nem]').forEach(i => { if (sh.activeElement !== i) i.value = fmt(n[i.dataset.nem === 'r' ? 0 : 1]); }); }
      $$('.bay').forEach((c, i) => {
        const k = spec.khoang[i]; if (!k) return;
        const w = model.info.khoang && model.info.khoang[i]; c.querySelector('.w').textContent = w ? `lọt lòng ${hien(w)}` : '';
        const d = c.querySelector('[data-b="dot"]'); if (d && sh.activeElement !== d) d.value = k.dot.map(fmt).join(', ');      // ô đang gõ thì không ghi đè
        const co = cellsOf(i).filter(x => x.kieu).map(x => `ô +${hien(x.z0)} → +${hien(x.z1)}: ${tenO(x)}`);
        c.querySelector('.noi').textContent = co.length ? co.join('\n') : 'Chưa có ngăn kéo, suốt treo — bấm vào ô trên hình để thêm.';
        // (bản 1.36.5) số bản lề mỗi cánh của khoang (theo hình vừa dựng: cánh cao / thấp khác số thì hiện cả hai); đã chỉnh tay thì có nút "tự"
        const bh = c.querySelector('[data-ui="bl-hang"]');
        if (bh) { const ds = [...new Set(model.parts.filter(p => p.loai === 'CANH' && p.khoang === i && p.ban_le).map(p => p.ban_le.so))].sort((a, b) => b - a);
          bh.hidden = !(k.canh > 0) || !ds.length; bh.querySelector('[data-ui="bl-n"]').textContent = ds.join(' / ') + (k.so_ban_le ? '' : ' tự');
          bh.querySelector('[data-act="bl-tu"]').hidden = !k.so_ban_le; bh.querySelector('[data-act="bl-bot"]').disabled = busy || (ds.length > 0 && Math.max(...ds) <= 2);
          bh.querySelector('[data-act="bl-them"]').disabled = busy; }
      });
      const d = $('[data-act="draw"]'); if (d) d.disabled = busy || model.errors.length > 0;
      const rd = $('footer [data-act="redraw"]'); if (rd) { rd.disabled = busy || model.errors.length > 0 || !noi; rd.hidden = !noi; }      // (bản 1.27) nút Cập nhật ở chân bảng chỉ hiện khi bảng đang nối với một tủ trên bản vẽ
      const pk = $('[data-act="pick"]'); if (pk) pk.disabled = busy;
      capKQ();
      const bh = $('[data-act="hinh"]'); if (bh) bh.disabled = busy;
      const bd = $('[data-act="dat"]'); if (bd) bd.disabled = busy;
      const bdt = $('[data-act="dat-tuong"]'); if (bdt) bdt.disabled = busy;
      capDlg();
      const chb = $('[data-act="chuanhoa"]'); if (chb) { chb.disabled = busy; chb.setAttribute('aria-label', `Chuẩn hoá mẫu kho đang chọn → ván ${hien(spec.van.t)} · hậu ${hien(spec.hau.t || Core.DEFAULT_SPEC.hau.t)} phủ sau`); }
      capNoi(); capHinh();
      const j = $('.pri[data-act="json"]'); if (j) j.disabled = model.errors.length > 0;
      renderBar();
    }
    // tên tủ bếp mang cỡ ở cuối ("Tủ gia vị, dao thớt 600"): gõ Rộng thì cỡ trong tên theo rộng mới (tên đi vào nhãn tủ trên Chenfeng / bảng kê)
    let tenRongCu = null;
    const tenTheoRong = cu => { if (cu != null) { tenRongCu = cu; return; } if (tenRongCu == null) return; const w = Math.round(spec.rong * 10) / 10, re = new RegExp(`(\\D)${String(tenRongCu).replace('.', '\\.')}$`); if (spec.ten && w !== tenRongCu && re.test(spec.ten)) spec.ten = spec.ten.replace(re, `$1${w}`); tenRongCu = null; };
    let rongBepCu = null;      // (soát 1.34.1) rộng tủ bếp lúc bắt đầu gõ ô Rộng — rebuild tính lại số cánh rồi bỏ
    function rebuild(khongLuu) {
      if (!busy) setStatus('');      // thông báo của thao tác trước không còn đúng nữa (đang vẽ thì giữ lời nhắc của Chenfeng)
      spec = Core.normalize(spec);
      // (1.34.1) táp theo kiểu: gõ cao / rộng / sâu mà ruột vẫn là ruột tự chia → chia lại theo cỡ mới (người dùng đã sửa đợt / ô thì giữ)
      let ruotMoi = false;
      if (loaiDangLam() === 'tap' && Core.tapTuDong) { const r = Core.tapTuDong(spec); if (r.doi) { spec = r.spec; ruotMoi = true; } }
      // (soát 1.34.1 — thư viện bếp gọn) tủ bếp gõ Rộng: số cánh theo luật của chức năng (như chip) khi số cánh vẫn là số tự chia ở rộng lúc bắt đầu gõ
      let canhBep = null;
      if (rongBepCu != null) {
        if (loaiDangLam() !== 'bep') rongBepCu = null;
        else if (Core.canhBepTheoRong && spec.rong >= 100) { const r = Core.canhBepTheoRong(spec, rongBepCu); tenTheoRong(rongBepCu); rongBepCu = null; if (r.doi) { spec = r.spec; canhBep = r.so; } tenTheoRong(null); }
      }
      if (loaiDangLam() === 'vach' && Core.vachTuDong) Object.assign(spec.vach, Core.vachTuDong(spec));      // (1.32) vách: số hàng / tầng xương chia theo cỡ đang có, ghi sẵn cho module
      model = Core.build(spec);
      if (tvMo) capTV();      // (1.36.4) lưới Thư viện đang mở: thẻ sáng theo món (sửa đợt / cỡ là thôi khớp mẫu)
      // đưa mốc của nội dung ô về đúng mốc của ô chứa nó (mẫu tủ viết tay có thể ghi mốc lệch) — để khi kéo đợt, nội dung đi theo đúng ô
      spec.khoang.forEach((k, i) => { for (const c of k.o) { const o = cellFor(i, c.tu); if (o) c.tu = o.tu; } });
      if (ruotMoi || canhBep !== null) renderBays();
      if (canhBep !== null && !busy) setStatus(`Tủ rộng ${hien(spec.rong)}: ${canhBep ? `${canhBep} cánh` : 'không cánh'} (như chip chức năng). ↶ Lùi để lấy lại.`);
      if (khongLuu !== true) store.save(spec);
      neoLung(); capTreoO();
      paint();
    }
    /** (bản 1.32) Giường / vách đặt bằng chuột: lưng sát tường, đầu ở điểm bấm đầu — sâu / rộng đổi sau lúc đặt thì dời góc trái – trước theo,
     *  ô toạ độ + nút "Vẽ tại …" + dòng đầu hộp chỉnh đi theo ngay (không đợi lúc bấm Vẽ). */
    function neoLung() {
      const kc = khungCho; if (!kc || !kc.lung || !kc.d || !datRieng() || !model || !model.parts.length || model.errors.length) return;
      const b = Core.bbox(model.parts), L = kc.lung, dl = b ? (b.y1 - b.y0) - L.sau : 0, dw = b && L.phai ? (b.x1 - b.x0) - L.rong : 0;
      if (!(Math.abs(dl) > 0.05 || Math.abs(dw) > 0.05)) return;
      const g0 = kc.d.goc, ua = $('[data-ui="useAt"]'), theo = ua && ua.checked && khopCho(docO(), kc);
      kc.d.goc = [Math.round((g0[0] + L.n[0] * dl + L.u[0] * dw) * 100) / 100, Math.round((g0[1] + L.n[1] * dl + L.u[1] * dw) * 100) / 100, g0[2]];
      L.sau += dl; if (L.phai) L.rong += dw;
      if (theo) dienO(kc.d);
    }
    let tmr = 0; const later = () => { clearTimeout(tmr); tmr = setTimeout(safe(() => rebuild()), 160); };

    /* ---- xuất file ---- */
    // Trả về 'saved' | 'declined' | 'failed'. Trang chạy trong khung xem artifact của Claude không tự tải file được → dùng năng lực "downloads" (người xem xác nhận).
    async function download(name, text, mime) {
      try {
        const cl = root.claude;
        if (!inCF && cl && typeof cl.use === 'function') {
          const dl = await cl.use('downloads');
          if (dl && typeof dl.save === 'function') {
            try { await dl.save({ filename: name, data: text }); return 'saved'; }
            catch (e) { return e && e.code === 'declined' ? 'declined' : 'failed'; }
          }
        }
      } catch (e) { /* không có năng lực → tải kiểu thường */ }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; a.style.display = 'none';
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      return 'saved';
    }
    const saveFile = (name, text, mime, okMsg) => download(name, text, mime).then(r => setStatus(r === 'saved' ? okMsg : r === 'declined' ? 'Đã huỷ lưu file.' : 'Không lưu được file ở đây — mở trang này trong Claude (đã đăng nhập) hoặc dùng file mn-chenfeng.html.'));
    const fileBase = () => (spec.ma || 'tu').replace(/[^\w\-]+/g, '_') + '_' + Math.round(spec.rong) + 'x' + Math.round(spec.cao);
    // nút Thôi chỉ hiện khi Chenfeng đang chờ bấm điểm cho bảng — lúc lệnh đang dựng tấm thì Esc làm tủ dở dang
    setInterval(() => { try { if (chip.hidden) { if (!chipThoi.hidden) chipThoi.hidden = true; return; } const h = !!(Drv && typeof Drv.dangHoiDiem === 'function' && Drv.dangHoiDiem()); if (chipThoi.hidden === h) chipThoi.hidden = !h; } catch (e) { /* bỏ qua */ } }, 300);
    const setStatus = t => { $('.status').textContent = t || ''; if (!chip.hidden) chipChu.textContent = t || ''; };
    // (bản 1.27) Đo mạng tới Chenfeng — anh Thanh 05/10/2026 20:14: "làm sao hết lag nhỉ"; 21:56: "làm sao để máy chủ ổn định được". Bảng không làm mạng nhanh lên được; nút này để anh tự so
    // các đường mạng / VPN: 20 lượt hỏi máy chủ Chenfeng (chỉ ĐỌC), xếp loại bằng hàm thuần Core.danhGiaMang — con số để so là SỐ LẦN chậm hoặc rớt; kèm kết quả lần đo trước.
    let dangDoMang = false, doTruoc = '';
    const giayVN = ms => (Math.max(0.1, Math.round(ms / 100) / 10)).toFixed(1).replace('.', ',');
    const TEN_MANG = { tot: 'tốt', tam: 'tạm được', kem: 'kém' };
    // (bản 1.29) các lần CHÍNH Chenfeng gọi máy chủ từ lúc mở trang: gọi bằng gì, giao thức, mẫu tải lâu bao nhiêu — anh chụp dòng này gửi lại là đủ số đo để làm "tự gửi lại khi rớt gói"
    function goiCuaCF() {
      if (typeof Drv.goiCF !== 'function' || typeof Core.tomTatGoi !== 'function') return '';
      const t = Core.tomTatGoi(Drv.goiCF()); if (!t.n) return '';
      return ` Chenfeng đã gọi máy chủ ${t.n} lần (${t.kieu.map(x => x[0] + ' ' + x[1]).join(', ')} · ${t.gt.map(x => x[0] + ' ' + x[1]).join(', ')})${t.mau.n ? ` — tải mẫu ${t.mau.n} lần: thường ${giayVN(t.mau.giua)} s, lâu nhất ${giayVN(t.mau.cham)} s` : ''}.`;
    }
    function doMang() {
      if (dangDoMang || !Drv || typeof Drv.doMang !== 'function') return;
      dangDoMang = true; setStatus('Đang đo mạng tới Chenfeng… 0/20');
      Drv.doMang(20, 8000, (i, n) => setStatus(`Đang đo mạng tới Chenfeng… ${i}/${n}`)).then(r => {
        const g = Core.danhGiaMang(r), truoc = doTruoc ? ` Lần trước: ${doTruoc}.` : '';
        if (g.muc === 'dut') { doTruoc = 'đứt'; return setStatus(`Mạng tới Chenfeng: đứt — ${r.dut ? 3 : g.n} lần liền không trả lời. Kiểm tra mạng / VPN.${truoc}`); }
        doTruoc = `${g.x}/${g.n}`;
        setStatus(`Mạng tới Chenfeng: ${TEN_MANG[g.muc]} — ${g.x}/${g.n} lần chậm hoặc rớt · bình thường ${giayVN(g.nhanh)} s · lâu nhất ${giayVN(g.cham)} s.${truoc}${goiCuaCF()}`);
      }).catch(() => setStatus('Chưa đo được mạng tới Chenfeng.')).then(() => { dangDoMang = false; });
    }

    /* ---- báo cáo sau khi vẽ ---- */
    function showReport(rep) {
      lastRep = rep; const k = rep.kiem_tra, h = [];
      // bản 1.23: ngăn kéo / suốt treo (mẫu Chenfeng tải từ máy chủ) thêm SAU phần tấm — máy chủ không trả mẫu thì tủ vẫn đủ tấm, dòng đầu nói rõ còn thiếu gì
      const thieu = rep.giai_doan === 'xong' && Array.isArray(rep.mau_thieu) ? rep.mau_thieu : [];
      const keThieu = [['NGAN_KEO', 'hộp ngăn kéo'], ['SUOT', 'suốt treo']].map(([l, t]) => { const n = thieu.filter(x => x.loai === l).length; return n ? `${n} ${t}` : ''; }).filter(Boolean).join(', ');
      if (rep.ok) h.push(`<div class="msg ok">${rep.cap_nhat ? 'Đã cập nhật tủ tại chỗ' : 'Đã vẽ xong'}${thieu.length ? ' phần tấm' : ''} — ${k.so_tam_khop}/${k.so_tam_thiet_ke} tấm đúng vị trí, ${k.so_lo} lỗ khoan${thieu.length ? `; còn thiếu ${keThieu}` : ''}.</div>`);
      else h.push(`<div class="msg err">${rep.giai_doan === 'thiet_ke' ? 'Thiết kế còn lỗi, chưa vẽ.' : rep.giai_doan === 'nhap' ? 'Chưa vẽ được.' : rep.giai_doan === 'tim' ? 'Không tìm lại được tủ trên bản vẽ.' : rep.giai_doan === 'xoa' ? 'Chưa cập nhật được.' : 'Vẽ xong nhưng còn lỗi phải sửa trước khi sản xuất — xem các dòng đỏ.'}</div>`);
      (rep.errors || []).forEach(t => h.push(`<div class="msg err">${esc(t)}</div>`));
      (rep.warnings || []).forEach(t => h.push(`<div class="msg warn">${esc(t)}</div>`));
      if (thieu.length) h.push(`<div class="frow" style="margin:0 0 8px"><button class="sec" data-act="redraw" title="Bỏ tủ vừa vẽ rồi vẽ lại đúng chỗ đó, kèm ngăn kéo / suốt treo (Chenfeng tải lại mẫu từ máy chủ). Dùng khi mạng tới máy chủ Chenfeng đã ổn, hoặc sau khi sửa mã mẫu ở thẻ Chuẩn xưởng.">Vẽ lại tủ này kèm ngăn kéo / suốt treo</button></div>`);
      if (rep.sua_khoan && rep.sua_khoan.fixed) h.push(`<div class="msg note" title="Mẫu ngăn kéo còn mang kiểu khoan cũ (${esc((rep.sua_khoan.old || []).join(', '))}) — đã đổi sang ${esc(rep.sua_khoan.to)} rồi cho Chenfeng khoan lại">Đã sửa kiểu khoan cho ${rep.sua_khoan.fixed} tấm ngăn kéo — nên sửa luôn trong mẫu.</div>`);
      // bản 1.26.1 — kích thước nào của module đổi được ở ô Thông số thì nêu đúng kích thước đó; tham số bị khoá (tủ có cột giữa: Rộng — cột đứng yên còn khoang chia lại,
      // module chỉ co giãn đều nên vách khấu chạy sai; đã đo trên Chenfeng thật 05/10/2026) thì nói rõ là chỉ để xem và phải sửa ở đâu
      // (bản 1.32) giường: W = dài, H = cao đầu giường; vách đầu giường: W = dày
      const lspRep = (Drv && Drv.last && Drv.last.M && Core.loaiSP) ? Core.loaiSP(Drv.last.M.spec) : 'tu', tenMon = lspRep === 'giuong' ? 'Giường' : lspRep === 'vach' ? 'Vách đầu giường' : 'Tủ';
      const TEN_KT = { L: ['L (rộng)', 'Rộng (L)'], W: lspRep === 'giuong' ? ['W (dài)', 'Dài (W)'] : lspRep === 'vach' ? ['W (dày)', 'Dày (W)'] : ['W (sâu)', 'Sâu (W)'], H: ['H (cao)', 'Cao (H)'] }, khoaMod = (rep.module && rep.module.khoa) || [];
      const ktCon = ['L', 'W', 'H'].filter(k => !khoaMod.some(x => x.ten === k)), ktDuoc = ktCon.map(k => TEN_KT[k][0]).join(' / ');
      const cauKhoa = khoaMod.length ? ` <b>Riêng ${khoaMod.map(x => TEN_KT[x.ten][1]).join(', ')} chỉ để xem</b> — ${khoaMod.some(x => x.ly_do === 'cot_giua') ? 'tủ có cột giữa: cột đứng yên còn khoang phải chia lại, module của Chenfeng không tự co giãn đúng được' : 'đổi kích thước này thì kết cấu tủ phải đổi theo'}; gõ số mới ở đó tủ không chạy. Muốn đổi thì sửa ở bảng này rồi bấm “Cập nhật tủ này”.` : '';
      if (rep.goc_cf && rep.giai_doan === 'xong' && rep.module && rep.module.ok) h.push(`<div class="msg note mod">Tủ là <b>module “${esc(rep.module.ten)}”</b> (lệnh gốc của Chenfeng, ${rep.buoc}/${rep.tong_buoc} lệnh): đổi ${ktDuoc} ngay ở thẻ <b>Template</b> của Chenfeng.<span class="hdc"> Cách làm: chọn 1 tấm của tủ → thẻ <b>Template</b> (Thông số) ở bảng phải của Chenfeng → trong cây mẫu <b>bấm vào dòng trên cùng “${esc(rep.module.ten)}”</b> (module của cả tủ; các dòng “左右侧板模板” bên dưới là từng thùng, kích thước của chúng tự tính theo module mẹ — đừng gõ đè) → gõ ${ktDuoc} mới vào <b>cột cuối “Expression”</b> → <b>Apply data modifications</b>. Thùng, vách, đợt, hậu, cánh (tấm tự động của Chenfeng) cùng phào, chân, khung hộc kéo${rep.module.mau_con ? `, ${rep.module.mau_con} hộp ngăn kéo / suốt treo` : ''} đều chạy theo, Chenfeng khoan lại. Bấm đúp vào đợt / vách / cánh để mở lại hộp thoại gốc của tấm đó. Đổi số đợt, số ngăn kéo, kiểu ruột thì sửa ở bảng này rồi bấm “Cập nhật tủ”.</span>${cauKhoa}</div>`);
      else if (rep.goc_cf && rep.giai_doan === 'xong') h.push(`<div class="msg note mod">Tủ vẽ bằng <b>lệnh gốc của Chenfeng</b> (${rep.buoc}/${rep.tong_buoc} lệnh): hồi, vách, nóc đáy, hậu, đợt, cánh là tấm tự động trong cây mẫu gốc. Sửa như tủ vẽ tay: chọn 1 tấm → thẻ <b>Template</b> ở bảng phải → đổi L / W / H của “左右侧板模板” (cả thùng chạy theo), hoặc bấm đúp vào đợt / vách / cánh để mở lại hộp thoại của tấm đó.${rep.tam_roi ? ` ${rep.tam_roi} tấm còn lại (phào, chân, khung hộc kéo…) và ngăn kéo / suốt treo là tấm rời — đổi kích thước tủ xong phải kéo lại bằng tay, hoặc sửa số ở bảng này rồi bấm “Cập nhật tủ này”.` : ''}</div>`);
      // bản 1.26: ô ngăn kéo vẽ bằng lệnh DRAWER gốc của Chenfeng (anh Jason 05/10/2026: "phần ngăn kéo vẽ bằng công cụ của chenfeng như vẽ thùng hậu, cánh")
      if (rep.goc_cf && rep.giai_doan === 'xong' && rep.nk_goc && rep.nk_goc.so) { const lui = rep.nk_goc.tong - rep.nk_goc.so; h.push(`<div class="msg note nkg"><b>${rep.nk_goc.so} ô ngăn kéo</b> vẽ bằng <b>lệnh ngăn kéo của Chenfeng</b> (hộp “Drawer Design”, mẫu ngăn kéo trong kho của tài khoản): ngăn kéo nằm trong cây mẫu của thùng như cánh và đợt, sửa được như ngăn kéo vẽ tay.${lui > 0 ? ` ${lui} ô còn lại chèn bằng mẫu — xem dòng lưu ý phía trên.` : ''}</div>`); }
      if (rep.module && rep.module.ok && !rep.goc_cf) h.push(`<div class="msg note mod">${tenMon} đã là module tham số của Chenfeng “${esc(rep.module.ten)}”: đổi ${ktDuoc} ngay ở thẻ <b>Template</b> của Chenfeng.<span class="hdc"> Cách làm: chọn 1 tấm của tủ → thẻ Template (Thông số) ở bảng bên phải → gõ số mới vào <b>cột cuối “Expression”</b> của dòng đó (cột “Parameter Value” chỉ để xem) → bấm <b>Apply data modifications</b>, tủ co giãn đúng kết cấu và Chenfeng khoan lại.${rep.module.mau_con ? ` ${rep.module.mau_con} hộp ngăn kéo / suốt treo bám theo tủ.` : ''} Đổi số đợt, số ngăn kéo, kiểu ruột thì sửa ở bảng này rồi bấm “Cập nhật tủ”.</span>${cauKhoa}</div>`);
      if (rep.xoay) h.push(rep.xoay.ok ? `<div class="msg note">Đã đặt tủ theo ${rep.xoay.hinh === 'diem' ? 'điểm bấm trên mặt bằng' : rep.xoay.hinh ? 'hình trên mặt bằng' : 'tường ' + esc(rep.xoay.tuong)}, xoay ${hien(rep.xoay.do)}° — tủ nằm đúng ${rep.xoay.hinh === 'diem' ? 'chỗ đã bấm' : rep.xoay.hinh ? 'chỗ hình' : 'khung'}.${rep.module && rep.module.ok ? ` Tủ là module nên vẫn sửa được: ${ktCon.length ? `đổi ${ktCon.join(' / ')} ở ô Thông số của Chenfeng, hoặc ` : ''}sửa ở bảng này rồi bấm “Cập nhật tủ này”.` : ' Tủ đã xoay mà không phải module: sửa thì xoá tủ rồi vẽ lại.'}</div>`
        : `<div class="msg warn">Chưa xoay được tủ theo ${rep.xoay.hinh ? 'hình' : 'tường ' + esc(rep.xoay.tuong)} (${esc(rep.xoay.reason || '')}). Dùng lệnh xoay của Chenfeng: xoay ${hien(rep.xoay.do)}° quanh điểm ${hien(rep.xoay.goc[0])}; ${hien(rep.xoay.goc[1])} (góc trái–trước của tủ).</div>`);
      if (rep.dien_nuoc && rep.giai_doan === 'xong') { rep.dien_nuoc.luu_y.forEach(t => h.push(`<div class="msg warn dn">Điện – nước: ${esc(t)}</div>`)); rep.dien_nuoc.ghi_chu.forEach(t => h.push(`<div class="msg note dn">Điện – nước: ${esc(t)}</div>`)); }
      if (rep.giai_doan === 'xong') {      // hai phiếu của lần vẽ: thiết kế (trước khi vẽ) và tấm + lỗ khoan thật (sau khi vẽ)
        if (model) { const pk = Core.phieu(model); if (pk.dem.loi || pk.dem.luu_y) h.push(`<details class="phieu" data-ui="phieu-tk">${phieuHTML(pk, 'Tự kiểm trước khi vẽ')}</details>`); }      // (bản 1.28) đạt hết thì thẻ Tủ đã nói, khỏi nhắc lại
        if (rep.do_loi) h.push(phieuVeHTML(rep.do_loi, 'Dò lỗi sản xuất trên tấm thật', 'phieu-ve', rep.do_loi.dem.loi + rep.do_loi.dem.luu_y > 0) + dongDoLoi(rep.do_loi, true, (rep.warnings || []).some(t => /chưa có lỗ khoan|không có lỗ cam/.test(t)) ? ['khong_lo'] : null));
      }
      h.push(mauVeHTML(rep));
      if (rep.cap_nhat) h.push(`<div class="msg note">Đã bỏ ${rep.cap_nhat.bo} đối tượng của tủ cũ (tấm, hộp ngăn kéo, suốt treo, lỗ khoan) rồi vẽ lại đúng chỗ cũ.${rep.cap_nhat.thieu ? ` Tủ cũ thiếu ${rep.cap_nhat.thieu} tấm so với lúc vẽ (đã bị xoá / sửa tay).` : ''} Bản lề, tay nắm anh tự gắn thêm được giữ nguyên — kiểm tra lại vị trí của chúng.</div>`);
      if (k) {
        const rows = [['Tấm theo thiết kế', `${k.so_tam_khop} / ${k.so_tam_thiet_ke}`], ['Tấm hộp ngăn kéo, suốt', k.so_tam_mau], ['Lỗ khoan', k.so_lo],
          ['Phụ kiện', Object.keys(k.phu_kien).map(n => `${tenPhuKien(n)} ×${k.phu_kien[n]}`).join(', ') || '—'],
          ['Toạ độ đặt tủ', rep.goc ? rep.goc.map(hien).join('; ') : '—'],
          ['Kích thước thật (R × S × C)', k.hop ? `${hien(k.hop[1] - k.hop[0])} × ${hien(k.hop[3] - k.hop[2])} × ${hien(k.hop[5] - k.hop[4])}` : '—']];
        // (bản 1.28) số liệu gập sẵn (số tấm, số lỗ đã ở dòng xanh trên cùng); Hoàn tác / Xem toàn bộ / 3D nằm ở chân bảng của thẻ Kết quả
        h.push(`<details class="solieu"><summary>Số liệu</summary><table>${rows.map(r => `<tr><td>${esc(r[0])}</td><td class="n">${esc(r[1])}</td></tr>`).join('')}</table></details>`);
      }
      $('.report').innerHTML = h.join('');
      switchTab('kq');
    }

    /* ---- nút "Dò lỗi sản xuất" (bản 1.20): đọc tấm + lỗ khoan thật — không chọn gì = cả bản vẽ, có chọn = các tấm đang chọn ---- */
    function doLoi() {
      const el = $('[data-ui="doloi"]');
      if (!el || !Drv || busy || typeof Drv.doLoi !== 'function') return;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return; }
      let p;
      try { p = Drv.doLoi(null, { kho: { dai: spec.van.kho_dai, rong: spec.van.kho_rong } }); }
      catch (e) { el.innerHTML = `<div class="msg err">Chưa dò được: ${esc(String(e && e.message || e))}</div>`; setStatus('Chưa dò được lỗi sản xuất.'); return; }
      if (!p.so_tam) { el.innerHTML = '<div class="msg note">Bản vẽ chưa có tấm ván nào để dò.</div>'; setStatus('Bản vẽ chưa có tấm ván nào.'); return; }
      const pv = p.pham_vi === 'chon' ? `${p.so_tam} tấm đang chọn` : `${p.so_tam} tấm — cả bản vẽ`;
      const kq = p.dem.loi ? `có ${p.dem.loi} mục LỖI phải sửa trước khi sản xuất${p.dem.luu_y ? `, ${p.dem.luu_y} mục cần xưởng xem lại` : ''}` : p.dem.luu_y ? `không thấy lỗi, có ${p.dem.luu_y} mục cần xưởng xem lại` : 'không thấy lỗi sản xuất nào';
      el.innerHTML = `<div class="msg ${p.dem.loi ? 'err' : p.dem.luu_y ? 'warn' : 'ok'}">Đã dò ${pv}, ${p.so_lo} lỗ khoan: ${kq}.${p.dem.chua ? ' Có mục chưa kiểm được (không đọc được cấu hình khoan của Chenfeng).' : ''}</div>` + phieuVeHTML(p, 'Phiếu dò lỗi sản xuất', 'phieu-do', true) + dongDoLoi(p, false);
      setStatus(p.dem.loi ? `Dò lỗi sản xuất: có ${p.dem.loi} mục lỗi — xem thẻ Kết quả.` : p.dem.luu_y ? `Dò lỗi sản xuất: không lỗi, ${p.dem.luu_y} mục cần xem lại.` : 'Dò lỗi sản xuất: không thấy lỗi.');
    }

    /* ---- nút "Xuất ván" (bản 1.22 — anh Jason 04/10/2026): dò lỗi → tự chọn tấm của tủ đang chọn / cả bản vẽ → lệnh CD → chờ khung "Order Splitting" ---- */
    const xv = { ban: false, pv: null, luot: 0 };      // pv = phạm vi của lần bấm gần nhất: "Vẫn xuất" / "Thử lại" dùng lại đúng tập đó (tập chọn trên bản vẽ đã mất sau lần chạy trước)
    const coTroLy = () => { try { return !!(root.__MNCF_NAP__ && root.__MNCF_NAP__.ban_nap >= 2); } catch (e) { return false; } };      // bộ nạp bản 2 trở lên có kèm trợ lý ở trang sản xuất
    const xvPham = pv => pv.pham_vi === 'chon' ? `${pv.tam.length} tấm của ${pv.tu.length > 1 ? `${pv.tu.length} tủ đang chọn (${pv.tu.join(', ')})` : `tủ ${pv.tu[0] || 'đang chọn'}`}` : `${pv.tam.length} tấm — cả bản vẽ${pv.tu.length ? ` (${pv.tu.length} tủ)` : ''}`;
    const XV_DUNG_F5 = 'Đừng F5 tab trang sản xuất: tải lại là mất dữ liệu tấm, phải bấm Xuất ván lại.';
    const xvNutLai = '<div class="frow"><button class="sec" data-act="xuatvan-lai" title="Đóng khung đang mở rồi chạy lại lệnh CD cho đúng các tấm của lần vừa rồi">Thử lại</button></div>';
    async function xuatVan(che) {      // che: '' = nút chính; 'van' = "Vẫn xuất" (bỏ qua lỗi sản xuất); 'lai' = "Thử lại"
      const el = $('[data-ui="xuatvan"]');
      if (!el || !Drv || typeof Drv.xuatVan !== 'function' || xv.ban) return;
      if (busy) { setStatus('Bảng đang vẽ — chờ vẽ xong rồi xuất ván.'); return; }
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return; }
      const luot = ++xv.luot; xv.ban = true;
      try {
        const pv = che && xv.pv ? xv.pv : Drv.phamViXuat();
        xv.pv = pv;
        if (!pv.tam.length) { el.innerHTML = '<div class="msg note">Bản vẽ chưa có tấm ván nào để xuất.</div>'; setStatus('Bản vẽ chưa có tấm ván nào.'); return; }
        const pham = xvPham(pv);
        if (!che && typeof Drv.doLoi === 'function') {      // dò lỗi sản xuất trên đúng các tấm sắp xuất: có LỖI thì dừng, hỏi lại
          let p = null; try { p = Drv.doLoi(pv.tam, { kho: { dai: spec.van.kho_dai, rong: spec.van.kho_rong } }); } catch (e) { p = null; }
          if (p && p.dem.loi) {
            const muc = p.muc.filter(m => m.ket === 'loi').map(m => m.ten).join('; ');
            el.innerHTML = `<div class="msg err">Chưa xuất: ${esc(pham)} còn ${p.dem.loi} mục LỖI sản xuất (${esc(muc)}) — sửa xong hãy xuất, kẻo cắt ra tấm hỏng.</div>${dongDoLoi(p, false)}<div class="frow"><button class="sec" data-act="xuatvan-van" title="Bỏ qua các lỗi vừa nêu và chạy lệnh CD">Vẫn xuất (bỏ qua lỗi)</button></div>`;
            setStatus(`Chưa xuất ván: còn ${p.dem.loi} mục lỗi sản xuất — xem thẻ Kết quả.`);
            return;
          }
        }
        el.innerHTML = `<div class="msg note">Đang chạy lệnh tách đơn CD cho ${esc(pham)}…</div>`;
        const r = await Drv.xuatVan({ pham_vi_san: pv, onStatus: setStatus });
        if (luot !== xv.luot) return;
        if (!r.ok) { el.innerHTML = `<div class="msg err">Chưa xuất được: ${esc(r.reason || '')}</div>${r.giai_doan === 'chon' ? '' : xvNutLai}`; setStatus('Chưa xuất được ván — xem thẻ Kết quả.'); return; }
        const dem = `${pham}${r.so_pk ? `, ${r.so_pk} phụ kiện` : ''}`;
        el.innerHTML = `<div class="msg note">Đã chạy CD cho ${esc(dem)}. Đang chờ khung “Order Splitting” của Chenfeng (thường 2–4 giây)…</div>`;
        setStatus('Đang chờ khung xuất ván của Chenfeng…');
        xv.ban = false;                                   // khung đã mở: cho bấm "Thử lại" trong lúc chờ
        const cham = setTimeout(safe(() => { if (luot === xv.luot && /Đang chờ khung/.test(el.textContent)) el.innerHTML = `<div class="msg warn">Khung “Order Splitting” tải lâu bất thường (bình thường 2–4 giây) — đường truyền tới máy chủ sản xuất của Chenfeng đang chậm. Chờ thêm, hoặc bấm Thử lại.</div>${xvNutLai}`; }), 9000);
        const sn = await r.san_sang;
        clearTimeout(cham);
        if (luot !== xv.luot) return;
        if (sn.ok) {
          const giay = Math.max(5, Math.round((4 + 0.05 * r.so_tam) / 5) * 5);
          const sau = coTroLy()
            ? `Trang sản xuất mở ở tab mới; <b>trợ lý Một Nhà</b> ở đó tự chạy tối ưu, tự dừng khi số tờ ván đứng yên rồi mở sơ đồ cắt (máy chủ Chenfeng tính khoảng ${giay} giây cho ${r.so_tam} tấm).`
            : `Trang sản xuất mở ở tab mới (máy chủ Chenfeng tính khoảng ${giay} giây cho ${r.so_tam} tấm). Ở đó: bảng 优化进度 hiện → <b>开始优化</b> → đếm 3–5 giây → <b>停止优化</b> → <b>确认新优化</b> (thanh tiến độ không bao giờ tự dừng). Tiện ích trên máy này là bản cũ: tải zip mới ở kho và cài lại để có trợ lý tự làm các bước đó.`;
          el.innerHTML = `<div class="msg ok">Khung xuất ván đã mở — ${esc(dem)}. Bấm 打开 trong khung nhỏ “Order Splitting”.</div><div class="msg note">${sau} ${XV_DUNG_F5}</div>`;
          setStatus('Khung xuất ván đã mở — bấm 打开 trong khung nhỏ.');
          // bảng đang che khung nhỏ (cửa sổ hẹp, hoặc bảng đang "Mở rộng") → thu bảng lại cho thấy nút 打开, hiện lời nhắc nổi; khung đóng thì mở bảng lại
          let daThu = false;
          try {
            const h = typeof Drv.hopXuat === 'function' ? Drv.hopXuat() : null, a = h && h.getBoundingClientRect(), b = panel.getBoundingClientRect();
            if (a && !panel.hidden && a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom) { daThu = true; panel.hidden = true; chipChu.textContent = 'Xuất ván: bấm 打开 trong khung nhỏ “Order Splitting”'; chip.hidden = false; }
          } catch (e) { /* không đo được thì để nguyên bảng */ }
          r.da_mo.then(safe(kq => {
            if (daThu) { chip.hidden = true; if (panel.hidden && launch.hidden) panel.hidden = false; }
            if (luot !== xv.luot) return;
            if (kq === 'mo') { el.innerHTML = `<div class="msg ok">Đã bấm 打开 — trang sản xuất đang mở ở tab mới (${esc(dem)}).</div><div class="msg note">${XV_DUNG_F5} Trang trắng quá 1 phút mà trợ lý không báo gì: đóng tab đó rồi bấm Xuất ván lại.</div>`; setStatus('Trang sản xuất đang mở ở tab mới.'); }
            else if (kq === 'dong') { el.innerHTML = '<div class="msg note">Khung xuất ván đã đóng mà chưa bấm 打开 — chưa có gì được gửi đi. Bấm Xuất ván để chạy lại.</div>'; setStatus('Khung xuất ván đã đóng, chưa gửi gì.'); }
          }));
        } else if (sn.ly_do === 'dong') { el.innerHTML = '<div class="msg note">Khung xuất ván đã bị đóng trước khi sẵn sàng — chưa có gì được gửi đi. Bấm Xuất ván để chạy lại.</div>'; setStatus('Khung xuất ván đã đóng.'); }
        else {
          el.innerHTML = `<div class="msg err">${sn.ly_do === 'loi' ? 'Khung xuất ván không tải được — máy không nối được tới máy chủ sản xuất của Chenfeng (sc.leye.site) lúc này.' : 'Khung xuất ván tải quá lâu mà chưa xong — máy chủ sản xuất của Chenfeng đang chậm.'} Chưa có gì được gửi đi. Bấm Thử lại (bảng tự đóng khung hỏng rồi chạy lại lệnh CD).</div>${xvNutLai}`;
          setStatus('Khung xuất ván không tải được — bấm Thử lại ở thẻ Kết quả.');
        }
      } catch (e) { el.innerHTML = `<div class="msg err">Chưa xuất được: ${esc(String(e && e.message || e))}</div>`; setStatus('Chưa xuất được ván.'); }
      finally { if (luot === xv.luot) xv.ban = false; }
    }

    // nút Hoàn tác ở chân bảng thẻ Kết quả: bật khi lần vẽ gần nhất còn lùi được
    function capKQ() { const ut = $('footer [data-act="undo"]'); if (ut) ut.disabled = busy || !lastRep || !(lastRep.so_buoc_hoan_tac > 0 || lastRep.giai_doan === 'xong'); }
    const THE_PHU = ['mausac', 'chuan', 'hd'];      // (bản 1.27) thẻ ít dùng: nằm ở hàng thẻ phụ, mở bằng nút ⚙
    function hangThePhu(mo) { const h = $('.tabs2'), n = $('[data-act="the-them"]'); if (h) h.hidden = !mo; if (n) n.setAttribute('aria-expanded', mo ? 'true' : 'false'); }
    function switchTab(name) { panel.dataset.tabon = name; if (name === 'kq') capKQ(); $$('.tab').forEach(t => t.classList.toggle('on', !!t.dataset.tab && t.dataset.tab === name)); const phu = THE_PHU.indexOf(name) >= 0, nt = $('[data-act="the-them"]'); if (nt) nt.classList.toggle('on', phu); hangThePhu(phu); $$('.pane').forEach(p => { p.hidden = p.dataset.pane !== name; }); if (name === 'tu' && model) { if (dnTuHT || dnTu()) paint(); else paintView(); } if (name === 'tu' && boBep) veBoView();      /* (1.34) Chuẩn xưởng / chuẩn bếp có thể vừa đổi ở thẻ khác */ if (name === 'phong') paintPhong(); if (name === 'kho') { veChon(); khoNap(); } if (name === 'mausac') { veO(); veGan(); veDung(); vlNap(); } if (name !== 'phong' && veMD) datVeMD(false); doVao(); }      // có điện – nước sau tủ: vẽ lại cả dòng báo (phòng có thể vừa sửa ở thẻ Phòng)
    function open() { panel.hidden = false; launch.hidden = true; if (model) paintView(); doVao(); }
    function close() { panel.hidden = true; launch.hidden = !inCF; if (xem) dongXem(); doVao(); }
    // PHÍM TẮT ẩn / hiện bảng: Alt + M (bản 1.20.1 — anh Jason 04/10/2026 09:10). Bắt ở pha "capture" của cửa sổ nên tới trước dòng lệnh của Chenfeng và phím không lọt xuống trang.
    // Chenfeng đang dùng Alt + 1…9, Alt + D / S / F / Q / W / E / R, Alt + ` (đã dò trong mã Chenfeng 04/10/2026) — Alt + M còn trống; Chrome trên Windows cũng không dùng.
    if (inCF) root.addEventListener('keydown', safe(e => {
      // hộp chỉnh tủ / hộp chọn chỗ đang mở: Esc = đóng hộp (kể cả khi con trỏ đang ở ngoài bảng) và không lọt xuống Chenfeng
      if (dlg && e.key === 'Escape' && !e.altKey && !e.ctrlKey && !e.metaKey) {
        let trong = false; try { trong = e.composedPath().indexOf(host) >= 0; } catch (er) { trong = false; }
        if (!trong) { e.preventDefault(); e.stopPropagation(); escDlg(); }
        return;
      }
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.code !== 'KeyM' || e.repeat) return;
      e.preventDefault(); e.stopPropagation();
      if (dlg) return;      // đang mở hộp: phải chọn Vẽ / Đóng trước
      if (panel.hidden) open(); else close();
    }), true);

    /* ---- bản 1.23: HỘP — bảng chuyển thành hộp thoại giữa màn hình (có màn che), chỉ hiện đúng một việc ----
     * 'tu'   = hộp CHỈNH TỦ sau khi đặt (anh Jason 04/10/2026 23:02: "vẽ bằng chuột thì hiện lên popup để chỉnh sửa tủ rồi bấm vẽ mới vẽ"): cả thẻ Tủ nằm trong hộp, ba nút Vẽ / Chọn lại chỗ / Đóng.
     * 'chon' = hộp CHỌN CHỖ theo tường (23:08: "chọn tường rồi chọn không gian tủ thì hợp lý hơn làm chuột hay bị chệch", "chọn mặt cắt đứng rồi chọn luôn trên đó"). */
    let dlg = null;      // null | { kieu: 'tu' | 'chon', nguon: 'chuot' | 'tuong', j: khung vừa tạo (nguồn 'tuong') }
    const manche = $('.manche');
    function moDlg(kieu, o) {
      dlg = Object.assign({ kieu }, o || {});
      panel.hidden = false; launch.hidden = true; chip.hidden = true;
      panel.classList.add('dlg', 'wide'); panel.dataset.dlg = kieu; if (manche) manche.hidden = false;
      switchTab(kieu === 'tu' ? 'tu' : 'chon');
      capDlg();
    }
    function dongDlg() {
      if (!dlg) return;
      dlg = null; panel.classList.remove('dlg'); panel.classList.toggle('wide', wide); delete panel.dataset.dlg; if (manche) manche.hidden = true;
      $('.dlgtieu').innerHTML = '';
      if (panel.dataset.tabon === 'chon') switchTab('tu'); else if (model) paintView();
    }
    function capDlg() {
      const el = $('.dlgtieu'); if (!el || !dlg) return;
      if (dlg.kieu === 'tu') {
        const bb = model && model.parts.length ? Core.bbox(model.parts) : null, sau = bb ? Math.round((bb.y1 - bb.y0) * 10) / 10 : (Number(spec.sau_thung) || 0);
        const d = khungCho && khungCho.d, q = dlg.nguon === 'tuong' && phong && phong.khung[dlg.j];
        const cho = q && hinh && tuongMa(q.tuong) ? `Tường ${esc(tuongMa(q.tuong).ten)} · cách đầu trái tường ${hien(q.cach)}${q.z > 0.5 ? ` · đáy +${hien(q.z)}` : ''}${d && d.xoay ? ` · xoay ${hien(d.xoay)}°` : ''}`
          : d ? `Đặt theo điểm bấm trên mặt bằng · góc trái – trước tại ${hien(d.goc[0])}; ${hien(d.goc[1])}${d.xoay ? ` · xoay ${hien(d.xoay)}°` : ''}` : '';
        el.innerHTML = `<b>Tủ ${esc(spec.ma || spec.ten || '')}</b> · rộng ${hien(spec.rong)} × cao ${hien(spec.cao)} × sâu ${hien(sau)}${cho ? ` — <span>${cho}</span>` : ''}<br><span>Chỉnh khoang, đợt, ngăn kéo ngay trên hình bên dưới. Bấm <b style="font-size:inherit">Vẽ vào Chenfeng</b> thì tủ mới được vẽ.</span>`;
        const ve = $('[data-act="hop-ve"]'); if (ve) ve.disabled = busy || !model || model.errors.length > 0;
      } else {
        el.innerHTML = '<b>Chọn tường, rồi chọn chỗ đặt tủ ngay trên mặt đứng</b><br><span>Chạm vào đoạn tường trống = lấy cả đoạn đó (sàn → trần). Kéo từ góc này tới góc kia = lấy đúng ô vừa kéo. Số bên dưới gõ lại được.</span>';
      }
    }
    function escDlg() { if (!dlg) return; if (dlg.kieu === 'chon') { dongDlg(); setStatus('Đã thôi — chưa đặt tủ.'); } else dongHop(); }
    function dongHop() {
      if (!dlg) return;
      dongDlg();
      setStatus(model && model.errors.length ? 'Đã đóng hộp — tủ còn lỗi (ô đỏ), sửa rồi bấm “Vẽ vào Chenfeng”.' : 'Đã đóng hộp, chưa vẽ. Tủ và chỗ đặt vẫn ở thẻ Tủ — bấm “Vẽ vào Chenfeng” khi muốn vẽ.');
    }
    async function hopVe() {
      if (!dlg || busy) return null;
      if (!model || model.errors.length) { setStatus('Tủ còn lỗi (ô đỏ) — sửa rồi mới vẽ được.'); return null; }
      dongDlg();
      return draw();
    }
    function hopLai() {
      if (!dlg || busy) return;
      const d = dlg;
      if (d.nguon === 'tuong') {
        // bỏ khung tạm vừa tạo (chưa vẽ) rồi mở lại hộp chọn chỗ với đúng tường + số vừa chọn
        const tt = tamTuong; tamTuong = null;
        suaPhong(tt ? tt : { phong: phong && phong.id }, p => { if (!(p.khung[d.j] && !p.khung[d.j].tu_id)) return false; p.khung.splice(d.j, 1); if (p === phong) selKhung = -1; });
        renderPhong(); boChoDat(); dongDlg(); moChonCho(true);
        return;
      }
      boChoDat(); dongDlg();
      return datBangChuot();
    }

    /* ---- bản 1.23: ĐẶT TỦ THEO TƯỜNG — chọn tường, chọn chỗ ngay trên mặt đứng của tường đó. Chỗ đặt tính từ phòng khai ở thẻ Phòng: không bấm điểm nào trong bản vẽ. ---- */
    const cc = { tuong: 0, co: false, cach: 0, rong: 0, z: 0, cao: 0, sau: 600, bao: '', loi: false, keo: null };
    const cmd = $('.chonmd');
    // Khung do "Đặt tủ theo tường" tự tạo cho lần đặt đang dở (chưa vẽ). Chọn lại chỗ / bấm đặt lần nữa thì khung tạm đó được bỏ — không để nó chắn chính bức tường đang chọn;
    // tủ vẽ xong rồi "Hoàn tác lần vẽ này" thì khung của lần đặt đó cũng đi theo (thử trên Chenfeng thật 05/10/2026: khung "đã vẽ" còn sót lại sau hoàn tác chiếm luôn cả tường).
    let tamTuong = null;      // null | { ten, ct, phong } — (1.36) nhớ cả công trình + phòng của khung tạm: người dùng đổi phòng giữa chừng vẫn bỏ đúng khung
    function boKhungTam() {
      const t = tamTuong; tamTuong = null;
      if (!t || !phong) return;
      let j = -1;
      suaPhong(t, p => { j = p.khung.findIndex(k => k.ten === t.ten && !k.tu_id); if (j < 0) return false; p.khung.splice(j, 1); if (p === phong) selKhung = -1; });
      if (j < 0) return;
      if (khungCho && khungCho.j === j && khungCho.phong === t.phong) boChoDat();
      renderPhong();
    }
    // giường / vách: chỗ đặt theo tường / theo hình là khung của TỦ (sâu ≤ 1200, cao theo trần, tự chọn ruột) — chưa làm cho giường / vách
    const chiTuDat = () => { if (!datRieng()) return false; setStatus(`${Core.TEN_SP[loaiDangLam()]}: đặt bằng nút Chuột (bấm 2 điểm dọc chân tường rồi 1 điểm phía trước) hoặc gõ toạ độ ở hàng nút ⋯.`); return true; };
    function moChonCho(giu) {
      if (!Ph || !Ph.choTrong || busy) return;
      if (chiTuDat()) return;
      if (!giu) boKhungTam();
      phong = Ph.chuanHoa(phong); hinh = hinhP(phong);
      if (hinh.loi.length) { switchTab('phong'); return setStatus('Phòng còn lỗi (ô đỏ dưới mặt bằng) — sửa ở thẻ Phòng rồi mới đặt tủ theo tường được.'); }
      if (!giu) { cc.co = false; cc.bao = ''; cc.loi = false; }
      if (typeof cc.tuong === 'string') { if (!Ph.tuongTheoMa(hinh, cc.tuong)) cc.tuong = 0; } else cc.tuong = clamp(cc.tuong, 0, Math.max(0, hinh.tuong.length - 1));
      moDlg('chon', { nguon: 'tuong' });
      veChonCho();
      setStatus('');
    }
    const tuongCC = () => (hinh ? Ph.tuongTheoMa(hinh, cc.tuong) : null);      // (1.41.0) cc.tuong = số tường hoặc mã mặt vách phòng con
    // cột / hộp kỹ thuật của tường nằm trong chỗ đang chọn (tủ phủ qua và được khấu cột)
    const cotTrongCho = () => (hinh.can || []).filter(c => c.tuong === cc.tuong && c.loai !== 'dam' && c.cach < cc.cach + cc.rong - 1 && c.cach + c.rong > cc.cach + 1 && c.z0 < cc.z + cc.cao - 1 && c.z1 > cc.z + 1);
    function baoChonCho(dau) {
      const w = tuongCC(); if (!w || !cc.co) return;
      const cot = cotTrongCho();
      cc.loi = false;
      cc.bao = `Tường ${w.ten}: ${dau || `${hien(cc.cach)} → ${hien(cc.cach + cc.rong)} (rộng ${hien(cc.rong)}), ${cc.z > 0.5 ? `đáy +${hien(cc.z)}` : 'từ sàn'}, cao ${hien(cc.cao)}`} · sâu ${hien(cc.sau)}.`
        + (cot.length ? ` Trong chỗ này có ${cot.map(c => `${c.ten.toLowerCase()} (${hien(c.cach)} → ${hien(c.cach + c.rong)}, nhô ${hien(c.nho)})`).join(', ')} — tủ sẽ được khấu cột.` : '');
    }
    function veChonCho() {
      if (!dlg || dlg.kieu !== 'chon' || !hinh) return;
      const W = hinh.tuong, w = tuongCC();
      $('.chontuong').innerHTML = W.map((t, i) => `<button type="button" data-ct="${i}" aria-pressed="${i === cc.tuong ? 'true' : 'false'}">${esc(t.ten)} · ${hien(t.dai)}</button>`).join('')
        + (hinh.vach || []).map(f => `<button type="button" data-ct="${esc(f.i)}" aria-pressed="${f.i === cc.tuong ? 'true' : 'false'}" title="Mặt ngoài vách phòng con (phía phòng chính) — đặt tủ được như tường">${esc(f.ten)} · ${hien(f.dai)}</button>`).join('');      // (1.41.0) mặt ngoài vách phòng con
      $('.chonmb').innerHTML = Ph.matBangSVG(hinh, { rong_px: 240, cao_px: 260, chon_tuong: cc.tuong });
      const rongMD = Math.max(320, (cmd.clientWidth || 700) - 10), caoMD = Math.max(260, (root.innerHeight || 800) - 430);
      cmd.innerHTML = Ph.matDungSVG(hinh, cc.tuong, { rong_px: rongMD, cao_px: caoMD });
      veVungCC();
      for (const k of ['cach', 'rong', 'z', 'cao', 'sau']) { const inp = $(`[data-cs="${k}"]`); if (inp && sh.activeElement !== inp) inp.value = cc.co || k === 'sau' ? fmt(cc[k]) : ''; }
      $('.chonmsg').innerHTML = cc.bao ? `<div class="msg ${cc.loi ? 'warn' : 'note'}">${esc(cc.bao)}</div>` : `<p class="hint tt" style="margin:0">Tường ${esc(w ? w.ten : '')} dài ${hien(w ? w.dai : 0)}, cao ${hien(w ? (w.cao || hinh.p.cao) : 0)}. Chạm vào đoạn tường trống hoặc kéo một ô trên hình.</p>`;
      const tiep = $('[data-act="chon-tiep"]'); if (tiep) tiep.disabled = busy || !cc.co || !(cc.rong >= 100 && cc.cao >= 100 && cc.sau >= 100);
    }
    function veVungCC(tam) {
      const sv = cmd && cmd.querySelector('svg'), w = tuongCC(); if (!sv || !w) return;
      sv.querySelectorAll('.chonvung').forEach(e => e.remove());
      const v = tam || (cc.co ? cc : null); if (!v) return;
      const C = w.cao || hinh.p.cao, lon = Math.max(w.dai, C);
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('class', 'chonvung'); r.setAttribute('x', String(v.cach)); r.setAttribute('y', String(C - v.z - v.cao)); r.setAttribute('width', String(v.rong)); r.setAttribute('height', String(v.cao));
      r.setAttribute('fill', '#0b7a5e'); r.setAttribute('fill-opacity', tam ? '.14' : '.24'); r.setAttribute('stroke', '#0b7a5e'); r.setAttribute('stroke-width', String(lon / 220)); if (tam) r.setAttribute('stroke-dasharray', `${lon / 60} ${lon / 110}`); r.setAttribute('pointer-events', 'none');
      sv.appendChild(r);
    }
    const diemCC = e => {
      const sv = cmd && cmd.querySelector('svg'), w = tuongCC(); if (!sv || !w || !(w.dai > 0)) return null;
      let m = null; try { m = sv.getScreenCTM(); } catch (er) { m = null; } if (!m) return null;
      const p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(m.inverse()), C = w.cao || hinh.p.cao || 2700;
      return { s: q.x, z: C - q.y, L: w.dai, C };
    };
    const mocCC = () => {
      const s = [0], z = [0], w = tuongCC(); s.push(w.dai); z.push(w.cao || hinh.p.cao);
      for (const k of hinh.khung || []) if (k.tuong === cc.tuong) { s.push(k.cach, k.cach + k.rong); z.push(k.z, k.z + k.cao); }
      for (const m of hinh.mo || []) if (m.tuong === cc.tuong) { s.push(m.cach, m.cach + m.rong); z.push(m.be, m.be + m.cao); }
      for (const c of hinh.can || []) if (c.tuong === cc.tuong) { s.push(c.cach, c.cach + c.rong); z.push(c.z0, c.z1); }
      return { s, z };
    };
    const batCC = (v, moc, max) => { v = clamp(v, 0, max); let gan = null; for (const m of moc) if (Math.abs(v - m) <= 30 && (gan === null || Math.abs(v - m) < Math.abs(v - gan))) gan = m; return gan === null ? Math.round(v / 10) * 10 : gan; };
    if (cmd) {
      cmd.addEventListener('pointerdown', safe(e => {
        if (!dlg || dlg.kieu !== 'chon' || e.button > 0) return;
        const d = diemCC(e); if (!d || d.s < -150 || d.s > d.L + 150 || d.z < -150 || d.z > d.C + 150) return;
        e.preventDefault();
        cc.keo = { id: e.pointerId, x: e.clientX, y: e.clientY, d0: d, moc: mocCC(), keo: false, v: null };
        try { cmd.setPointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ }
      }));
      cmd.addEventListener('pointermove', safe(e => {
        const k = cc.keo; if (!k || e.pointerId !== k.id) return;
        if (!k.keo && Math.hypot(e.clientX - k.x, e.clientY - k.y) < 5) return;
        k.keo = true;
        const d = diemCC(e); if (!d) return;
        const s0 = batCC(k.d0.s, k.moc.s, d.L), z0 = batCC(k.d0.z, k.moc.z, d.C), s1 = batCC(d.s, k.moc.s, d.L), z1 = batCC(d.z, k.moc.z, d.C);
        k.v = { cach: Math.min(s0, s1), rong: Math.abs(s1 - s0), z: Math.min(z0, z1), cao: Math.abs(z1 - z0) };
        veVungCC(k.v);
        setStatus(`Đang kéo: rộng ${hien(k.v.rong)} × cao ${hien(k.v.cao)} · cách đầu trái tường ${hien(k.v.cach)} · đáy +${hien(k.v.z)} — nhả chuột để lấy.`);
      }));
      const nhaCC = safe(e => {
        const k = cc.keo; if (!k || e.pointerId !== k.id) return;
        cc.keo = null; try { cmd.releasePointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ }
        setStatus('');
        if (e.type !== 'pointerup') return veChonCho();
        const w = tuongCC();
        if (!k.keo) {
          // CHẠM: cả đoạn tường trống quanh điểm chạm, sàn → trần (tới đáy dầm nếu có dầm)
          const s = clamp(k.d0.s, 0, w.dai), t = Ph.choTrong(hinh, cc.tuong, s, { sau: cc.sau });
          if (!t.ok) { cc.co = false; cc.loi = true; cc.bao = t.chan ? `Chỗ đó đã có ${t.chan} — chạm vào đoạn tường còn trống, hoặc kéo một ô phía trên / phía dưới nó.` : 'Chỗ đó không còn trống.'; return veChonCho(); }
          Object.assign(cc, { co: true, cach: t.cach, rong: t.rong, z: t.z, cao: t.cao });
          baoChonCho(`cả đoạn trống ${hien(t.cach)} → ${hien(t.cach + t.rong)}, ${t.dam ? `sàn → đáy ${t.dam.toLowerCase()} (+${hien(t.cao)})` : 'sàn → trần'}`);
          return veChonCho();
        }
        const v = k.v;
        if (!v || v.rong < 100 || v.cao < 100) { cc.loi = true; cc.bao = 'Ô kéo quá nhỏ (dưới 100) — kéo lại từ góc này tới góc đối diện của chỗ đặt tủ.'; return veChonCho(); }
        Object.assign(cc, { co: true }, v); baoChonCho(); veChonCho();
      });
      cmd.addEventListener('pointerup', nhaCC); cmd.addEventListener('pointercancel', nhaCC);
    }
    function suaSoCC(inp) {
      const k = inp.dataset.cs, w = tuongCC(); if (!w) return;
      const v = parseFloat(String(inp.value).replace(',', '.'));
      if (!isFinite(v)) return veChonCho();
      const C = w.cao || hinh.p.cao;
      if (k === 'sau') cc.sau = clamp(v, 100, 1200);
      else {
        if (!cc.co) Object.assign(cc, { co: true, cach: 0, rong: w.dai, z: 0, cao: C });
        cc[k] = Math.max(0, v);
        cc.cach = clamp(cc.cach, 0, Math.max(0, w.dai - 100)); cc.rong = clamp(cc.rong, 0, w.dai - cc.cach);
        cc.z = clamp(cc.z, 0, Math.max(0, C - 100)); cc.cao = clamp(cc.cao, 0, C - cc.z);
      }
      if (cc.co) baoChonCho();
      veChonCho();
    }
    function chonTiep() {
      if (!dlg || dlg.kieu !== 'chon' || busy || !cc.co) return;
      phong = Ph.chuanHoa(phong);
      // tên khung = mã tủ đang mở trong bảng (không trùng khung khác): đặt chính tủ đó vào chỗ vừa chọn
      const goc = String(spec.ma || spec.ten || '').trim() || 'K' + (phong.khung.length + 1);
      let ten = goc, n = 2; while (phong.khung.some(x => x.ten === ten)) ten = `${goc}-${n++}`;
      const moi = { ten, tuong: cc.tuong, cach: cc.cach, z: cc.z, rong: cc.rong, cao: cc.cao, sau: cc.sau, mau: '' };
      const p2 = Ph.chuanHoa(Object.assign({}, phong, { khung: phong.khung.concat([moi]) })), H2 = hinhP(p2);
      if (H2.loi.length) { cc.loi = true; cc.bao = H2.loi[0]; return veChonCho(); }
      // giữ cách chia khoang đang mở nếu còn hợp bề rộng mới (mỗi cánh 330–620), như lúc đặt bằng chuột
      const soCanh = spec.khoang.reduce((a, kk) => a + (kk.canh || 0), 0), rongCanh = soCanh ? cc.rong / soCanh : 0;
      const giu = soCanh > 0 && rongCanh >= 330 && rongCanh <= 620 && spec.khoang.every(kk => kk.rong === 'auto' || kk.rong === '' || kk.rong === undefined || kk.rong === null);
      phong = p2; const j = phong.khung.length - 1; phongStore.save(); renderPhong();
      dongDlg();
      const m = moKhung(j, { giu_ruot: giu });
      if (!m) { phong.khung.splice(j, 1); phongStore.save(); renderPhong(); return; }
      tamTuong = { ten, ct: nha.id, phong: phong.id };
      moDlg('tu', { nguon: 'tuong', j });
      rebuild();
      const w = tuongMa(moi.tuong);
      setStatus(`Đã chọn chỗ ở tường ${w ? w.ten : ''}: rộng ${hien(moi.rong)} × cao ${hien(moi.cao)} × sâu ${hien(moi.sau)}. ${(m.ghi || []).join(' ')}${model && model.errors.length ? ' Tủ còn lỗi (ô đỏ) — sửa rồi bấm Vẽ.' : ' Chỉnh khoang / đợt rồi bấm “Vẽ vào Chenfeng”.'}`);
    }

    async function draw(opt) {
      if (!Drv || !Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return null; }
      if (busy) return null;
      // (soát 1.36.2) vẽ MỚI (cả nút "Tủ mới" khi đang nối một táp vẽ kiểu cũ): tủ mới theo chuẩn mới — số 0 của specDaVe chỉ để Cập nhật đúng tủ cũ
      const vcTap = veChuanTap();
      busy = true; rebuild();
      // toạ độ gõ trong bảng = góc trái – trước – dưới của cả tủ (giống điểm bấm tay); opt.at / opt.corner dành cho lời gọi bằng mã
      const o = { onStatus: setStatus };
      if (opt && opt.at) o.at = opt.at;
      else if (opt && opt.corner) o.corner = opt.corner;
      else if ($('[data-ui="useAt"]') && $('[data-ui="useAt"]').checked) o.corner = ['ax', 'ay', 'az'].map(n => parseFloat(String($(`[data-ui="${n}"]`).value).replace(',', '.')) || 0);
      if (!o.at && !o.corner) { panel.hidden = true; chipChu.textContent = 'Đang chuẩn bị…'; chip.hidden = false; }
      // vẽ đúng vị trí của khung đang mở (thẻ Phòng) hoặc của hình vừa lấy trên mặt bằng → tủ quay theo tường / theo hình (bản 1.16: driver tự đặt + xoay, cả tủ lệnh gốc)
      let kc = o.corner && khopCho(o.corner, khungCho) ? khungCho : null;
      if (kc && kc.lung) { neoLung(); o.corner = kc.d.goc.slice(); }      // (1.32) lưới đỡ: góc đã theo sâu / rộng hiện tại (neoLung chạy mỗi lần dựng lại)
      // (bản 1.33) tủ bếp trên: điểm bấm / chỗ đặt bằng chuột là ở SÀN — bảng cộng cao độ treo (mặt đá + cách mặt đá) vào z. KHÔNG ghi cao độ treo vào hình học của tủ
      // (module đổi Cao thì đáy phải đứng yên). Cập nhật: driver dời z theo phần cao độ treo đổi.
      // (1.33 vòng soát) toạ độ GÕ ở "Đặt tại toạ độ" (và opt.corner của lời gọi bằng mã) là z THẬT của đáy tủ — không cộng (gõ 1550 mà vẽ ở 3100)
      const zBep = zTreo();
      if (zBep && !o.at && !o.corner) {
        chipChu.textContent = 'Bấm góc trái – trước của tủ trên ở SÀN (bảng tự nâng lên cao độ treo)… Esc = thôi';
        let p = null; try { p = await Drv.hoiDiem('Một Nhà: bấm góc trái - trước của tủ trên (ở sàn):'); } catch (e) { p = null; }
        if (!p) { chip.hidden = true; panel.hidden = false; busy = false; rebuild(); setStatus('Đã huỷ — chưa vẽ gì.'); return null; }
        o.corner = nangTreo(p);
      }
      else if (zBep && kc) o.corner = nangTreo(kc.d.goc.slice());      // chỗ đặt bằng chuột / khung: góc ở sàn → cao độ treo HIỆN TẠI (ô z đã điền đúng số này)
      const zChan = zChanGo(); let gocSan = null;
      if (zChan && !o.at) {      // táp chân gỗ: góc ở sàn → nâng lên cao chân (opt.at = gốc thiết kế ở sàn — driver đã cộng hộp bao)
        if (!o.corner) {
          chipChu.textContent = 'Bấm góc trái – trước của táp ở SÀN (bảng tự nâng lên cao chân gỗ)… Esc = thôi';
          let p = null; try { p = await Drv.hoiDiem('Một Nhà: bấm góc trái - trước của táp (ở sàn):'); } catch (e) { p = null; }
          if (!p) { chip.hidden = true; panel.hidden = false; busy = false; rebuild(); setStatus('Đã huỷ — chưa vẽ gì.'); return null; }
          o.corner = p;
        }
        gocSan = o.corner.slice(); o.corner = [o.corner[0], o.corner[1], Math.round((o.corner[2] + zChan) * 100) / 100];
      }
      const neoPhai = !!(kc && kc.lung && kc.lung.phai);
      if (kc && kc.d.xoay) o.xoay = kc.d.xoay;
      // (bản 1.28) tủ này không đứng vào chỗ đặt đang giữ (bấm điểm / gõ toạ độ khác): khấu cột tự sinh theo cột của chỗ cũ không còn đúng → bỏ
      let boKhau = false;
      if (!kc && khauCuaChoCu()) { spec.khau = khongKhau(spec.khau.ho); khauCho = null; boKhau = true; rebuild(); }
      // (vòng soát 3 — 1.34) vẽ MỚI = tủ đứng riêng (Thôi sửa một tủ của dãy, Mở mẫu…): không còn thuộc dãy nào — bỏ bep.day để bảng kê in lại dòng Mặt đá
      // (vòng soát 4) bỏ trên BẢN SAO; chỉ bỏ khỏi thông số của bảng khi lần vẽ xong — vẽ hỏng / Esc mà đang nối một tủ của dãy thì Cập nhật tủ đó vẫn giữ bep.day
      const roi = !!(spec.bep && spec.bep.day);
      let rep;
      try { rep = await Drv.draw(roi ? Core.roiDay(clone(spec)) : spec, o); }
      catch (e) { rep = { ok: false, giai_doan: 'nhap', errors: [String(e && e.message || e)], warnings: [] }; }
      if (roi && rep.giai_doan === 'xong') Core.roiDay(spec);
      if (rep.giai_doan === 'xong') rep.do_mau = await tuDoMau();      // trước lệnh "xem toàn bộ": bước đổ màu phải nối liền lần vẽ thì "Hoàn tác lần vẽ này" mới lùi được cả hai
      if (vcTap) (rep.warnings = rep.warnings || []).unshift(vcTap.trim());
      if (boKhau) (rep.warnings = rep.warnings || []).unshift('Đã bỏ khấu cột của chỗ đặt trước — tủ này vẽ ở chỗ khác. Chỗ này có cột thì đặt tủ bằng Tường / Chuột / Hình để bảng tự khấu.');
      // (bản 1.28) vẽ xong đúng chỗ đặt: bỏ chỗ đặt đó (lần Vẽ sau không dựng chồng lên); vẽ hỏng thì GIỮ chỗ đặt — bấm Vẽ lại vẫn đúng chỗ, đúng góc xoay
      if (rep.giai_doan === 'xong') { if (kc) boChoDat(); else { khungCho = null; capHinh(); } }
      if (kc && rep.giai_doan === 'xong') { try { ghiKhung(rep, kc); } catch (e) { /* báo ở kết quả */ } }
      // khung mà lần vẽ này đứng vào (để "Hoàn tác lần vẽ này" trả khung về "chưa vẽ"; khung do "Đặt tủ theo tường" tự tạo thì bỏ hẳn)
      if (kc && rep.giai_doan === 'xong' && kc.j >= 0) { const q = phongTheo(kc), K = q && q.khung[kc.j]; if (K && K.tu_id === rep.id) { const tk = K.ten; rep.khung_tu = { j: kc.j, ten: tk, ct: kc.ct, phong: kc.phong, tam: !!(tamTuong && tamTuong.ten === tk && tamTuong.phong === kc.phong) }; if (rep.khung_tu.tam) tamTuong = null; } }
      chip.hidden = true; panel.hidden = false; launch.hidden = true; busy = false;
      try {
        lastRep = rep;
        if (Ph) paintPhong();      // mở lại các nút của thẻ Phòng (bị khoá trong lúc vẽ), cập nhật "đã vẽ" của khung
        if (rep.giai_doan === 'xong' && rep.id) {
          noi = { id: rep.id, spec: clone(spec), ten: spec.ma || spec.ten || '' }; khoTu.save(rep.id, noi.spec);
          if (neoPhai) noi.neo_phai = true;      // (1.32) Cập nhật giường / vách đặt từ đầu phải: giữ đầu phải
          const g0 = gocSan || o.corner || rep.goc;      // chỗ tủ vừa đặt (góc trái – trước – dưới + góc xoay): để soi điện – nước của phòng lên tủ khi sửa tiếp
          if (Array.isArray(g0) && g0.length === 3 && g0.every(v => isFinite(v))) noi.dat = { goc: g0.slice(), xoay: o.xoay || 0 };
        }
        if (rep.xoay && rep.xoay.ok && !(rep.module && rep.module.ok)) noi = null;      // tủ đã xoay mà không phải module: bảng không dò lại được vị trí → sửa kích thước ở ô Thông số của Chenfeng
        rebuild(); rep.dien_nuoc = dnTuHT; showReport(rep); setStatus(rep.ok ? 'Đã vẽ xong.' : 'Có lỗi — xem tab Kết quả.');   // lastRep trước rebuild: nút "Cập nhật tủ vừa vẽ" bật theo lần vẽ này
        if (rep.giai_doan === 'xong') Drv.zoom();
      } catch (e) { setStatus('Lỗi khi hiện kết quả: ' + (e && e.message || e)); }
      return rep;
    }

    // Sửa số xong vẽ lại đúng chỗ cũ: bỏ lần vẽ trước (nếu còn trên bản vẽ) rồi vẽ tại chính góc cũ
    /* ---- sửa tủ đã vẽ ---- */
    // (bản 1.28) đang nối với một tủ trên bản vẽ: nút xanh to là "Cập nhật tủ X" (sửa tủ đó tại chỗ), nút vẽ thu thành ô "Tủ mới", có nút "Thôi sửa".
    // Không nối mà ô "Đặt tại toạ độ" đang tích: nút xanh ghi rõ "Vẽ tại x, y, z" (ô đó nằm sau ⋯, dễ quên là đang tích).
    function capNoi() {
      const vh = $('.vehang:not(.phonghang)'); if (!vh) return;
      vh.classList.toggle('noi', !!noi);
      const rd = $('footer [data-act="redraw"]'), nh = rd && rd.querySelector('.nh'), th = $('footer [data-act="unlink"]'), dv = $('footer [data-act="draw"]');
      if (nh) nh.textContent = noi ? `Cập nhật tủ ${noi.ten || ''}`.trim() : 'Cập nhật';
      if (rd) rd.setAttribute('aria-label', noi ? `Cập nhật tủ ${noi.ten || ''} trên bản vẽ (mã ${noi.id})` : 'Cập nhật tủ này trên bản vẽ');
      if (th) th.hidden = !noi;
      // (1.33 vòng soát) tủ bếp trên: ô z = cao độ ĐÁY tủ (z thật); chỗ đặt bằng chuột (ô toạ độ mang góc ở sàn) thì nút ghi z đã nâng lên cao độ treo — đúng chỗ sẽ vẽ
      const az = $('[data-ui="az"]'), zt = zTreo();
      const zc = zChanGo();
      if (az) az.title = zt ? `Tủ bếp trên: z = cao độ đáy tủ tính từ sàn (mặt đá + cách mặt đá = ${hien(zt)}). Bảng không cộng thêm gì vào số gõ.` : zc ? `Táp chân gỗ: z = sàn dưới chân; bảng nâng thân lên cao chân ${hien(zc)}.` : 'z của góc trái – trước – dưới của cả tủ';
      if (dv) { const ua = $('[data-ui="useAt"]'), c = ['ax', 'ay', 'az'].map(n => { const e = $(`[data-ui="${n}"]`); return e ? String(e.value).trim() : ''; });
        if (zt && c.every(Boolean) && khopCho(c.map(x => parseFloat(x.replace(',', '.'))), khungCho)) c[2] = fmt(nangTreo(khungCho.d.goc)[2]);
        dv.textContent = noi ? 'Tủ mới' : ua && ua.checked && c.every(Boolean) ? `Vẽ tại ${c.join(', ')}` : 'Vẽ vào Chenfeng';
        dv.title = noi ? 'Vẽ một tủ MỚI theo số trong bảng (tủ đang nối trên bản vẽ giữ nguyên)' : ''; }
    }
    async function redraw() {
      if (!Drv || busy || !noi) return null;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return null; }
      try {      // tủ đang nối đã bị đổi kích thước ngay trong Chenfeng → số nào người dùng chưa sửa ở bảng thì lấy theo Chenfeng
        const moc = noi.pick && !noi.pick.IsErase ? noi.pick : Drv.all().find(e => Drv.isBoard(e) && Drv.tagOf(e) === noi.id);
        const adj = moc && Drv.specTheoModule && Drv.specTheoModule(noi.spec, moc);
        if (adj) { for (const k of ['rong', 'cao', 'sau_thung']) if (spec[k] === noi.spec[k]) spec[k] = adj[k]; noi.spec = adj; spec = Core.normalize(spec); }
      } catch (e) { /* bỏ qua */ }
      busy = true; rebuild();
      let rep;
      const neoPhai = !!noi.neo_phai;
      const specCu = noi.spec ? clone(noi.spec) : null;      // (vòng soát 4) hoàn tác lần Cập nhật này → trả thông số đã lưu của tủ về tủ cũ (đổ màu đọc nó)
      try { rep = await Drv.update(spec, { id: noi.id, specCu: noi.spec, pick: noi.pick, neo_phai: neoPhai }, { onStatus: setStatus }); }
      catch (e) { rep = { ok: false, giai_doan: 'nhap', errors: [String(e && e.message || e)], warnings: [] }; }
      if (rep.giai_doan === 'xong' && !rep.giu_mau) rep.do_mau = await tuDoMau();      // tủ cũ đã có màu thì bộ điều khiển giữ màu đó (rep.giu_mau); chưa có thì theo ô "tự đổ màu"
      busy = false;
      try {
        lastRep = rep; if (rep.giai_doan === 'xong' && specCu) rep.spec_cu = specCu;
        if (rep.giai_doan === 'xong') { noi = Object.assign({ id: rep.id || noi.id, spec: clone(spec), ten: spec.ma || spec.ten || '' }, neoPhai ? { neo_phai: true } : {}); khoTu.save(noi.id, noi.spec); }
        rebuild(); showReport(rep); setStatus(rep.ok ? 'Đã cập nhật tủ tại chỗ.' : rep.giai_doan === 'xong' ? 'Đã cập nhật nhưng có chỗ cần xem — tab Kết quả.' : 'Chưa cập nhật được — xem tab Kết quả.');
      } catch (e) { setStatus('Lỗi khi hiện kết quả: ' + (e && e.message || e)); }
      return rep;
    }
    /* ---- bản 1.16: TỦ THEO HÌNH VẼ TRÊN MẶT BẰNG ----
     * Người dùng vẽ hình chữ nhật / đa tuyến kín lên mặt bằng trong Chenfeng (đúng chỗ tủ đứng), chọn hình rồi bấm nút: bảng đọc rộng, sâu, vị trí, hướng xoay, khấu cột.
     * Mặt trước: tự nhận theo tường / chỗ khuyết; không nhận được thì hỏi bấm 1 điểm phía trước tủ. Vị trí đặt giữ ở `khungCho` — bấm "Vẽ vào Chenfeng" là dựng đúng chỗ. */
    function capHinh() {
      const el = $('.hinhcho'); if (!el) return;
      const k = khungCho && khungCho.hinh;
      if (!k) { el.hidden = true; el.textContent = ''; return; }
      const q = k.k, kh = [];
      if (q.khau.trai.rong > 0) kh.push(`trái ${hien(q.khau.trai.rong)} × ${hien(q.khau.trai.sau)}`);
      if (q.khau.phai.rong > 0) kh.push(`phải ${hien(q.khau.phai.rong)} × ${hien(q.khau.phai.sau)}`);
      q.khau.giua_cot.forEach(c => kh.push(`giữa (cách trái ${hien(c.cach)}) ${hien(c.rong)} × ${hien(c.sau)}`));
      el.hidden = false;
      // (bản 1.32) giường / vách: không dựng theo hình (chỉ lấy chỗ + hướng) → không có nút "Chọn lại mặt trước"; muốn đổi thì bấm Chuột đặt lại
      if (datRieng()) { el.innerHTML = `<span>Đang đặt ${esc(Core.TEN_SP[loaiDangLam()].toLowerCase())} theo <b>điểm bấm trên mặt bằng</b>: xoay ${hien(q.xoay)}°, mặt trước nhận theo ${esc(q.mat_truoc || '')}. Sai phía thì bấm Chuột đặt lại.</span><button data-act="hinh-bo" title="Thôi đặt theo điểm bấm">Bỏ chỗ đặt</button>`; return; }
      el.innerHTML = `<span>Đang đặt theo <b>${k.nguon === 'diem' ? 'điểm bấm trên mặt bằng' : 'hình trên mặt bằng'}</b>: ${hien(q.rong)} × ${hien(q.sau)}, xoay ${hien(q.xoay)}°${kh.length ? ', khấu cột ' + esc(kh.join('; ')) : ''}. Mặt trước nhận theo ${esc(q.mat_truoc || '')}. Bấm “Vẽ vào Chenfeng” để dựng tủ đúng chỗ đó.</span><button data-act="hinh-truoc" title="Mặt trước tủ bị nhận sai phía: bấm nút này rồi bấm 1 điểm ở phía TRƯỚC tủ trên bản vẽ">Chọn lại mặt trước</button><button data-act="hinh-bo" title="Thôi đặt theo hình">Bỏ hình</button>`;
    }
    async function theoHinh(hoiTruoc) {
      if (!Drv || busy || !Ph || !Ph.hinhThanhKhung) return;
      if (chiTuDat()) return;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return; }
      let h = null;
      if (hoiTruoc && khungCho && khungCho.hinh) h = khungCho.hinh.h;      // chọn lại mặt trước của hình đang giữ
      else {
        const r = Drv.docHinh(), bang = r.hinh.filter(x => x.phang === 'bang');
        if (!r.hinh.length) { setStatus('Trên mặt bằng của Chenfeng, vẽ một hình chữ nhật (RECTANG) hoặc đa tuyến kín đúng chỗ tủ đứng, bấm chọn hình đó rồi bấm lại nút này.'); return; }
        if (!bang.length) { setStatus(r.hinh.some(x => x.phang === 'dung') ? 'Hình đang chọn nằm trên MẶT ĐỨNG (mặt tường). Nút này nhận hình vẽ trên MẶT BẰNG (nhìn từ trên xuống) — chia ô trên mặt đứng sẽ có ở bản sau.' : 'Hình đang chọn nằm nghiêng — vẽ hình ở hướng nhìn từ trên xuống.'); return; }
        h = bang[0];
        if (!h.kin) { setStatus('Hình đang chọn chưa khép kín — vẽ hình chữ nhật hoặc đa tuyến KÍN (đỉnh cuối trùng đỉnh đầu).'); return; }
        if (h.cong) { setStatus('Hình có đoạn cong — bảng chỉ nhận hình gồm các cạnh thẳng vuông góc nhau.'); return; }
        if (bang.length > 1) setStatus(`Đang chọn ${bang.length} hình — bảng lấy hình đầu tiên; các hình còn lại làm lần lượt sau.`);
      }
      const dinh = h.dinh3.map(q => [q[0], q[1]]), z = h.dinh3[0][2] || 0;
      let ph = { tuong: [], cot: [] };
      try { ph = Drv.tuongPhong(); } catch (e) { ph = { tuong: [], cot: [] }; }
      const tuong = ph.tuong.filter(w => Math.abs((w.z || 0) - z) < 1 || !w.z), cot = ph.cot.filter(c => c.z1 > z + 1);
      let k = hoiTruoc ? null : Ph.hinhThanhKhung(dinh, { tuong, cot });
      if (hoiTruoc || (!k.ok && k.can_diem)) {
        const an = !panel.hidden; panel.hidden = true; chipChu.textContent = 'Bấm 1 điểm ở phía TRƯỚC tủ (phía đứng mở cánh)…'; chip.hidden = false;
        let p = null; try { p = await Drv.hoiDiem('Một Nhà: bấm 1 điểm ở phía TRƯỚC tủ (phía đứng mở cánh):'); } catch (e) { p = null; }
        chip.hidden = true; if (an) panel.hidden = false;
        if (!p) { setStatus('Đã huỷ — chưa lấy hình.'); return; }
        k = Ph.hinhThanhKhung(dinh, { tuong, cot, truoc: [p[0], p[1]] });
      }
      if (!k.ok) { setStatus(k.loi); return; }
      // cao tủ: theo trần của tường gần hình nhất (có phòng trên bản vẽ); không có thì giữ số đang nhập
      let cao = spec.cao, theoTran = false;
      if (tuong.length && loaiDangLam() !== 'tap') {      // táp giữ cao của nó (không kéo tới trần)
        const tam = dinh.reduce((a, q) => [a[0] + q[0] / dinh.length, a[1] + q[1] / dinh.length], [0, 0]);
        const kc = w => { const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((tam[0] - w.a[0]) * dx + (tam[1] - w.a[1]) * dy) / L2)); return Math.hypot(tam[0] - w.a[0] - t * dx, tam[1] - w.a[1] - t * dy); };
        const gan = tuong.filter(w => w.cao > 0).sort((a, b) => kc(a) - kc(b))[0];
        if (gan && kc(gan) < Math.max(k.rong, k.sau) + 200) { cao = gan.cao; theoTran = true; }
      }
      // giữ cách chia khoang đang mở nếu còn hợp bề rộng mới (mỗi cánh 330–620); không thì bảng tự chọn ruột theo bề rộng
      const soCanh = spec.khoang.reduce((n, kk) => n + (kk.canh || 0), 0), rongCanh = soCanh ? k.rong / soCanh : 0;
      const giu = soCanh > 0 && rongCanh >= 330 && rongCanh <= 620 && spec.khoang.every(kk => kk.rong === 'auto' || kk.rong === '' || kk.rong === undefined || kk.rong === null);
      const t = Ph.tuChoKhung(Core, spec, { ten: spec.ma || spec.ten || 'TU', rong: k.rong, cao, sau: k.sau, mau: '', khau: k.khau, giu_ruot: giu }, spec.phong || '', null, -1);
      spec = t.spec; noi = null; sel = null; nhoKhauCho();
      const d = { goc: [k.goc[0], k.goc[1], z], xoay: k.xoay, tuong: 'hình vẽ' };
      const nguonCu = hoiTruoc && khungCho && khungCho.hinh ? khungCho.hinh.nguon : undefined;      // "Chọn lại mặt trước" của tủ đặt bằng chuột: vẫn là đặt theo điểm bấm
      khungCho = { j: -1, d, hinh: { k, h, nguon: nguonCu } };
      renderAll(); switchTab('tu');
      const ua = $('[data-ui="useAt"]');
      if (ua) dienO(d);
      capHinh();
      setStatus(`Đã lấy hình: rộng ${hien(k.rong)} × sâu ${hien(k.sau)}, cao ${hien(cao)}${theoTran ? ' (theo trần — tủ thấp hơn thì sửa ô Cao)' : ''}, xoay ${hien(k.xoay)}°. ${k.ghi_chu.concat(t.ghi_chu).join(' ')}${model && model.errors.length ? ' Tủ còn lỗi (ô đỏ) — sửa rồi bấm Vẽ.' : ' Chỉnh khoang / đợt rồi bấm “Vẽ vào Chenfeng”.'}`);
    }

    /* ---- bản 1.17: ĐẶT TỦ BẰNG CHUỘT (anh Jason 03/10/2026 23:13 "vẽ hình chữ nhật chọn rất khó"; 23:18 "chọn từ extension rồi nhập kích thước kéo vào") ----
     * Bấm điểm đầu ở chân tường → rê chuột dọc tường (bóng mờ của tủ chạy theo) → bấm điểm cuối / gõ bề rộng + Enter / Enter = bề rộng đang gõ trong bảng.
     * Lưng tủ áp mặt tường đi qua điểm đầu, mặt trước quay ra phòng; không có tường thì hỏi thêm 1 điểm phía trước. Cột của phòng nằm trong đoạn đó → tự khấu.
     * Sâu, cao lấy theo tủ đang mở trong bảng. Đặt xong: giữ chỗ ở `khungCho` như "tủ theo hình"; ô "vẽ ngay" bật thì vẽ luôn. */
    /** Hỏi CHỖ ĐẶT bằng chuột — dùng chung cho tủ của bảng (bản 1.17) và mẫu kho (bản 1.19): điểm đầu ở chân tường → rê dọc tường (bóng mờ chạy theo) → điểm cuối / gõ rộng / Enter.
     *  kt = { rong, sau, cao, vat: 'tủ' | 'mẫu' }. Trả về { k (kết quả hinhThanhKhung: rong, sau, goc, xoay, khau…), h, z, cao, haCao } hoặc null (đã huỷ / không đặt được — lý do đã ghi ở dòng trạng thái). */
    async function hoiChoDat(kt) {
      const sau = kt.sau, rongBang = kt.rong, vat = kt.vat || 'tủ', giuRong = !!kt.giu_rong;      // giu_rong (giường / vách): điểm thứ hai chỉ cho hướng, bề rộng là của món
      let ph = { tuong: [], cot: [] };
      try { ph = Drv.tuongPhong(); } catch (e) { ph = { tuong: [], cot: [] }; }
      const an = !panel.hidden; panel.hidden = true; chip.hidden = false;
      const dong = () => { try { Drv.bongMo(null); } catch (e) { /* bỏ qua */ } chip.hidden = true; if (an) panel.hidden = false; };
      chipChu.textContent = `Bấm điểm ĐẦU của ${vat} ở chân tường… (Esc = thôi)`;
      let r1 = null; try { r1 = await Drv.hoiDiem2(`Một Nhà: bấm điểm ĐẦU của ${vat} (chân tường):`); } catch (e) { r1 = null; }
      if (!r1 || !r1.diem) { dong(); setStatus(`Đã huỷ — chưa đặt ${vat}.`); return null; }
      const p1 = r1.diem, p12 = [p1[0], p1[1]];
      // sàn: lấy cao độ chân của mặt tường đi qua điểm đầu (bấm bắt vào đỉnh tường trên trần thì điểm vẫn về sàn); không có tường thì theo điểm bấm
      const ganTuong = ph.tuong.filter(w => { const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], L = Math.hypot(dx, dy) || 1, t = ((p1[0] - w.a[0]) * dx + (p1[1] - w.a[1]) * dy) / L; return t > -30 && t < L + 30 && Math.abs(-(p1[0] - w.a[0]) * dy + (p1[1] - w.a[1]) * dx) / L <= 30; });
      const z = ganTuong.length ? (ganTuong[0].z || 0) : p1[2];
      const tuong = ph.tuong.filter(w => Math.abs((w.z || 0) - z) < 1 || !w.z), cot = ph.cot.filter(c => c.z1 > z + 1);
      const tinh = (c, rong, truoc) => {
        let h = Ph.haiDiemThanhHinh(p12, [c[0], c[1]], sau, { tuong, rong, truoc, sau_min: kt.sau_min });
        if (!h.ok && h.can_diem && !truoc) { const h2 = Ph.haiDiemThanhHinh(p12, [c[0], c[1]], sau, { tuong, rong, truoc: [p1[0] - (c[1] - p1[1]), p1[1] + (c[0] - p1[0])], sau_min: kt.sau_min }); if (h2.ok) { h2.tam = true; return h2; } }
        return h;
      };
      const caoXem = Math.max(100, Number(kt.cao) || 2400);
      const netHop = (d, kieu) => {
        const P = zz => d.map(q => [q[0], q[1], zz]), day = P(z), noc = P(z + caoXem), net = [{ diem: day.concat([day[0]]), kieu }, { diem: noc.concat([noc[0]]), kieu }];
        day.forEach((q, i) => net.push({ diem: [q, noc[i]], kieu }));
        if (kieu === 'lien') net.push({ diem: [day[3], day[2]], kieu: 'truoc' }, { diem: [noc[3], noc[2]], kieu: 'truoc' });      // cạnh màu cam = mặt TRƯỚC (cánh)
        return net;
      };
      const khiRe = c => {
        const hB = tinh(c, giuRong ? rongBang : 0), hE = tinh(c, rongBang), net = [];
        if (hB.ok) net.push(...netHop(hB.dinh, 'lien'));
        if (hE.ok) net.push(...netHop(hE.dinh, hB.ok ? 'dut' : 'lien'));
        Drv.bongMo(net.length ? net : [{ diem: [p1, c], kieu: 'dut' }], hB.ok ? `bấm: rộng ${hien(hB.rong)} · Enter: rộng ${hien(rongBang)} · sâu ${hien(sau)}${hB.tam ? ' · chưa rõ phía trước — sẽ hỏi' : ''}` : `Enter: rộng ${hien(rongBang)} · sâu ${hien(sau)} — hoặc rê tiếp rồi bấm điểm cuối`);
      };
      chipChu.textContent = `Rê chuột dọc tường: bấm điểm CUỐI · gõ bề rộng + Enter · Enter = rộng ${hien(rongBang)} ${vat === 'tủ' ? 'đang gõ trong bảng' : 'ở ô Rộng'}`;
      let r2 = null; try { r2 = await Drv.hoiDiem2(`Một Nhà: điểm CUỐI / gõ rộng / Enter = rộng ${fmt(rongBang)}:`, { goc: p1, cho_enter: true, khi_re: khiRe }); } catch (e) { r2 = null; }
      try { Drv.bongMo(null); } catch (e) { /* bỏ qua */ }
      if (!r2) { dong(); setStatus(`Đã huỷ — chưa đặt ${vat}.`); return null; }
      let rong = 0, c2 = null;
      if (r2.enter) { rong = rongBang; c2 = r2.chuot; }
      else if (r2.go_so) { rong = r2.go_so; c2 = r2.chuot || r2.diem; }
      else c2 = r2.diem;
      if (giuRong) rong = rongBang;
      if (!c2) { dong(); setStatus(`Chưa rõ ${vat} chạy về phía nào — bấm lại nút, bấm điểm đầu rồi rê chuột dọc tường trước khi Enter.`); return null; }
      let h = Ph.haiDiemThanhHinh(p12, [c2[0], c2[1]], sau, { tuong, rong, sau_min: kt.sau_min });
      if (!h.ok && h.can_diem) {
        chipChu.textContent = 'Bấm 1 điểm ở phía TRƯỚC tủ (phía đứng mở cánh)…';
        let p3 = null; try { p3 = await Drv.hoiDiem('Một Nhà: bấm 1 điểm ở phía TRƯỚC tủ (phía đứng mở cánh):'); } catch (e) { p3 = null; }
        if (!p3) { dong(); setStatus(`Đã huỷ — chưa đặt ${vat}.`); return null; }
        h = Ph.haiDiemThanhHinh(p12, [c2[0], c2[1]], sau, { tuong, rong, truoc: [p3[0], p3[1]], sau_min: kt.sau_min });
      }
      if (!h.ok) { dong(); setStatus(h.loi); return null; }
      const k = Ph.hinhThanhKhung(h.dinh, { tuong, cot: giuRong ? [] : cot, truoc: h.truoc });      // giường / vách không khấu cột
      if (!k.ok) { dong(); setStatus(k.loi); return null; }
      k.mat_truoc = h.mat_truoc || k.mat_truoc;
      // cao: giữ số đang gõ trong bảng; cao hơn trần của tường phía sau thì hạ xuống bằng trần
      let cao = Number(kt.cao) || 2400, haCao = false;
      const tran = h.bam_tuong && ganTuong.length ? Math.max(...ganTuong.map(w => w.cao || 0)) : 0;
      if (tran > 0 && cao > tran + 0.5) { cao = tran; haCao = true; }
      dong();
      return { k, h, z, cao, haCao };
    }
    async function datBangChuot() {
      if (!Drv || busy || !Ph || !Ph.haiDiemThanhHinh || typeof Drv.hoiDiem2 !== 'function') return;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return; }
      const bb = model && model.parts.length ? Core.bbox(model.parts) : null;
      const sau = bb ? Math.round((bb.y1 - bb.y0) * 10) / 10 : (Number(spec.sau_thung) || 580) + 20, rongBang = Number(spec.rong) || 0, rieng = datRieng();
      if (rieng && (!bb || model.errors.length)) { setStatus(`${Core.TEN_SP[loaiDangLam()]} còn lỗi (ô đỏ) — sửa ở thẻ Tủ trước đã.`); return; }
      if (!(sau >= (rieng ? 20 : 100) && rongBang >= 200)) { setStatus('Gõ rộng / sâu của tủ ở thẻ Tủ trước đã.'); return; }
      const cho = await hoiChoDat({ rong: rongBang, sau, cao: Number(spec.cao) || 2400, sau_min: rieng ? 20 : 0, giu_rong: rieng, vat: rieng ? Core.TEN_SP[loaiDangLam()].toLowerCase() : undefined });
      if (!cho) return;
      const { k, h, z, cao, haCao } = cho;
      const coKhau = k.khau.trai.rong > 0 || k.khau.phai.rong > 0 || k.khau.giua_cot.length > 0;
      const ghi = [];
      if (rieng) ghi.push(`${Core.TEN_SP[loaiDangLam()]} giữ kích thước của nó (rộng ${hien(rongBang)}), bắt đầu ở điểm bấm đầu, lưng sát tường.`);      // (1.32) giường / vách: chỉ lấy chỗ + hướng
      else if (Math.abs(k.rong - rongBang) > 0.05 || coKhau || haCao) {
        const soCanh = spec.khoang.reduce((n, kk) => n + (kk.canh || 0), 0), rongCanh = soCanh ? k.rong / soCanh : 0;
        const giu = soCanh > 0 && rongCanh >= 330 && rongCanh <= 620 && spec.khoang.every(kk => kk.rong === 'auto' || kk.rong === '' || kk.rong === undefined || kk.rong === null);
        const t = Ph.tuChoKhung(Core, spec, { ten: spec.ma || spec.ten || 'TU', rong: k.rong, cao, sau: k.sau, mau: '', khau: k.khau, giu_ruot: giu }, spec.phong || '', null, -1);
        spec = t.spec; ghi.push(...t.ghi_chu); nhoKhauCho();
      } else if (khauCuaChoCu()) {      // (bản 1.28) chỗ mới không có cột: khấu tự sinh của lần đặt trước — bỏ (khấu gõ tay thì giữ)
        spec.khau = khongKhau(spec.khau.ho); khauCho = null; ghi.push('Chỗ này không có cột — đã bỏ khấu cột của lần đặt trước.');
      }
      noi = null; sel = null;
      const d = { goc: [k.goc[0], k.goc[1], z], xoay: k.xoay, tuong: 'điểm bấm' };
      khungCho = { j: -1, d, hinh: { k, h: { dinh3: h.dinh.map(q => [q[0], q[1], z]) }, nguon: 'diem' } };
      // giường / vách: neo theo LƯNG — đổi nệm dài / số lớp / dày ván sau khi đặt thì góc trước dời theo (lưng vẫn sát tường)
      // điểm bấm đầu ở đầu PHẢI của món (đi dọc tường về bên trái): đổi bề rộng sau khi đặt thì giữ đầu phải ở điểm bấm, góc trái – trước dời theo
      if (rieng && h.dinh && h.dinh.length === 4) {
        const L = Math.hypot(h.dinh[1][0] - h.dinh[0][0], h.dinh[1][1] - h.dinh[0][1]) || 1, kc2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
        khungCho.lung = { sau, n: [(h.dinh[3][0] - h.dinh[0][0]) / sau, (h.dinh[3][1] - h.dinh[0][1]) / sau], rong: rongBang, u: [(h.dinh[1][0] - h.dinh[0][0]) / L, (h.dinh[1][1] - h.dinh[0][1]) / L], phai: kc2(k.goc, h.dinh[2]) < kc2(k.goc, h.dinh[3]) };
      }
      renderAll(); switchTab('tu');
      const ua = $('[data-ui="useAt"]');
      if (ua) dienO(d);
      capHinh();
      const tom = rieng ? `xoay ${hien(k.xoay)}°` : `rộng ${hien(k.rong)} × sâu ${hien(k.sau)} × cao ${hien(cao)}${haCao ? ' (hạ theo trần)' : ''}, xoay ${hien(k.xoay)}°${coKhau ? ', có khấu cột' : ''}`;
      // bản 1.23 (anh Jason 04/10/2026 23:02): đặt xong KHÔNG vẽ ngay — hiện hộp chỉnh tủ, bấm Vẽ mới vẽ
      moDlg('tu', { nguon: 'chuot' });
      rebuild();
      setStatus(`Đã đặt: ${tom}. ${(rieng ? [] : k.ghi_chu).concat(ghi).join(' ')}${model && model.errors.length ? ' Còn lỗi (ô đỏ) — sửa rồi bấm Vẽ.' : rieng ? ' Bấm “Vẽ vào Chenfeng”.' : ' Xem lại khoang / đợt rồi bấm “Vẽ vào Chenfeng”.'}`);
    }

    /** (soát 1.36.2) thôi nối một táp vẽ kiểu cũ → các khoá specDaVe ghi 0 về chuẩn mới (chỉ khoá còn là 0). Trả câu báo ('' = không đổi gì). */
    function veChuanTap() {
      const k = tapCu; tapCu = null;
      // (vòng soát 1.37.3) tủ trên mở bằng Sửa còn thanh treo cũ → tủ vẽ mới theo chuẩn bếp (mặc định âm dương)
      const tr = treoCuNho; treoCuNho = false;
      const ct = tr && spec.loai_sp === 'bep' && spec.bep && spec.bep.tang === 'tren' && spec.bep.treo === 'thanh' ? (docChuanBep().treo || Core.DEFAULT_BEP.treo) : '';
      const vcTreo = ct && ct !== 'thanh' ? (spec.bep.treo = ct, ` Tủ trên về chuẩn: treo âm dương (hậu lùi ${hien(spec.van.t)} + xà âm dương).`) : '';
      const dv = dvCuNho; dvCuNho = false;
      const cd = dv && spec.loai_sp === 'bep' && spec.bep && spec.bep.tang === 'duoi' && spec.bep.ket_cau_chan === 'hoi_san' ? (docChuanBep().ket_cau_chan || Core.DEFAULT_BEP.ket_cau_chan) : '';
      const vcDV = cd && cd !== 'hoi_san' ? (spec.bep.ket_cau_chan = cd, ' Tủ dưới về chuẩn: khung đế ván (hồi ngồi trên đáy, thanh trước chập đôi, thanh sau, hậu 600).') : '';
      return vcTreo + vcDV + veChuanTap0(k);
    }
    function veChuanTap0(k) {
      const doi0 = k && spec.tap ? Core.tapVeChuan(spec, k) : [];
      // (soát 1.36.3) trả MỌI khoá về chuẩn mới, nhưng chỉ nói khoá đổi hình của táp này (táp núm / khoét không có thanh sau khe tay nắm)
      const doi = Core.tapKhoaAnh ? Core.tapKhoaAnh(spec, doi0) : doi0;
      return doi.length ? ` Táp về chuẩn mới: ${doi.map(x => x === 'hau_ranh' ? 'hậu soi rãnh lọt lòng' : x === 'xa_dung' ? `xà đứng ${hien(Core.TAP_XA)} sau khe tay nắm` : `thanh khe lùi ${hien(spec.tap.lui_thanh)} (rãnh móc tay)`).join(', ')}.` : '';
    }

    /** Người dùng chọn 1 tấm của tủ đã vẽ → mở lại thông số của tủ đó để sửa. */
    /**
     * (bản 1.38.0) "Sửa tủ đang chọn" trên tấm của một ĐOẠN thân liền: đoạn là nhiều khoang ghép (vách đơn, đáy / xà liền) — không có ô nào của tủ lẻ sửa đúng nó.
     * Máy này có bộ đó (bộ đang mở hoặc bộ nhớ ở mncf.bobep.v1, bản ghi bộ có mã tủ này) → mở bộ, chọn khoang đầu của đoạn; không có → chỉ nói, không mở (chặn Sửa).
     */
    function moDoanTu(id, sp) {
      const ma = sp.bep.day && sp.bep.day.ma, kh = (sp.bep.doan.vt || []).map(String), ten = kh.join(' + ');
      let b = boBep && boBep.ma === ma ? boBep : null; if (!b) { const cu = docBoLuu(); if (cu && cu.ma === ma) b = cu; }
      const r0 = ma ? docBoVe(ma) : null, coTam = !!(r0 && r0.da_ve.some(y => String(y.id) === String(id)));
      // (vòng soát 2 — 1.38.0) bảng đã sang bộ khác (Chỗ mới, bộ khác ở Thư viện): mở lại từ thông số bộ ghi trong bản ghi bộ lúc vẽ / Cập nhật (r0.bo)
      if (!b && coTam && r0.bo && typeof r0.bo === 'object' && r0.bo.ma === ma) b = r0.bo;
      if (!b || !coTam) {
        const loi = !r0 ? `Máy này không có bản ghi của bộ ${ma || '?'} (vẽ ở máy / trình duyệt khác): mở bộ đó trên máy đã vẽ nó (Thư viện → Bếp → Bộ bếp), sửa rồi bấm Cập nhật.`
          : !coTam ? `Bản ghi bộ ${ma} ở máy này không còn đoạn này (đã vẽ lại / hoàn tác) — tấm đang chọn có thể là phần còn sót: xoá tay, hoặc mở bộ ${ma} rồi bấm Cập nhật.`
          : `Máy này không còn thông số của bộ ${ma} (vẽ ở bản trước khi bản ghi bộ lưu thông số, và bảng đã sang bộ khác): ↶ Lùi về bộ ${ma} nếu còn, hoặc Hoàn tác bộ rồi vẽ lại.`;
        setStatus(`Tấm đang chọn thuộc đoạn thân liền ${ten} của bộ bếp ${ma || '?'} — nhiều khoang ghép chung (vách đơn, đáy / xà liền) nên bảng không mở riêng để sửa. ${loi}`); return; }
      if (boBep !== b) { const truoc = chup(); sel = null; noi = null; boBep = gonBo(Core.chuanBo(b)); boPa = 0; boPaTim = true; boChon = null; boTayId = null; boTayTren = false; boTayBao = null; boCanh = 0; boGo = null; boCho = null; boVe = null; napBoVe(); capLoai(); nho(truoc); luuBo(); }
      const pa = paBo(tinhBo()), m = pa && pa.ds.find(q => kh.indexOf(q.vt) >= 0);
      boChon = m ? m.vt : null; if (m) boCanh = m.canh || 0;
      switchTab('tu'); veBo();
      setStatus(`Đoạn thân liền ${ten} của bộ ${ma}: đã mở bộ${m ? `, chọn khoang ${m.vt}` : ''} — sửa trong bộ rồi bấm Cập nhật (vẽ lại cả đoạn).`);
    }
    function pick() {
      if (!Drv || busy) return;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return; }
      const chon = Drv.selected();
      if (!chon.length) { setStatus('Trên bản vẽ, bấm chọn 1 tấm của tủ cần sửa (hồi, đợt, cánh…) rồi bấm lại nút “Sửa tủ đang chọn”.'); return; }
      const tam = chon.find(e => Drv.tagOf(e));
      if (!tam) { setStatus('Tấm đang chọn không mang mã tủ của tiện ích (tủ vẽ từ bản trước 1.6, hoặc vẽ tay / từ mẫu Chenfeng). Tủ đó phải xoá rồi vẽ lại một lần bằng bản này thì các lần sau mới sửa tại chỗ được.'); return; }
      const id = Drv.tagOf(tam), luu = khoTu.get(id);
      let specCu = null, nguon = '', khoaBang = [];
      if (luu && luu.spec) { specCu = Core.normalize(Core.specDaVe(luu.spec, luu.ban)); nguon = 'luu'; }      // tủ vẽ bằng bản < 1.10 là thùng liền
      else {      // máy này không có thông số của tủ đó → thử chính thông số đang mở trong bảng (vd vừa bấm "Mở mẫu" file tủ đó)
        const khop = x => { const thu = Drv.locate(id, Core.build(x), tam); return thu.ok && thu.thieu <= Math.floor(thu.tong * 0.1); };
        if (khop(spec)) { specCu = clone(spec); nguon = 'bang'; }
        // (soát 1.36.2) file táp lưu ở 1.34.1 … 1.36.1 mở qua nangCap → chuẩn mới (hậu soi rãnh, rãnh móc 30), còn tấm trên bản vẽ dựng kiểu cũ → thử bản sao kiểu cũ
        else for (const b of (Core.tapBienTheCu ? Core.tapBienTheCu(spec) : [])) if (khop(b.spec)) { specCu = b.spec; nguon = 'bang'; khoaBang = b.khoa; break; }
        // (1.46.0) file tủ lưu trước 1.46 mở qua nangCap → chân lọt, còn chân trên bản vẽ là tấm phủ mặt trước → thử bản sao 'phu'
        if (!specCu && spec.chan && spec.chan.kieu === 'lot' && spec.chan.cao > 0) { const b = clone(spec); b.chan.kieu = 'phu'; if (khop(b)) { specCu = b; nguon = 'bang'; } }
        // (vòng soát 1.37.3) file tủ trên lưu ở ≤ 1.37.2 mở qua nangCap → âm dương, còn tấm trên bản vẽ dựng thanh treo → thử bản sao 'thanh'
        if (!specCu && spec.loai_sp === 'bep' && spec.bep && spec.bep.tang === 'tren' && spec.bep.treo === 'am_duong') { const b = clone(spec); b.bep.treo = 'thanh'; if (khop(b)) { specCu = b; nguon = 'bang'; } }
        // (bản 1.39.0) file tủ dưới lưu ở ≤ 1.38.0 mở qua nangCap → khung đế ván, còn tấm trên bản vẽ dựng hồi xuống sàn → thử bản sao 'hoi_san'
        if (!specCu && spec.loai_sp === 'bep' && spec.bep && spec.bep.tang === 'duoi' && spec.bep.ket_cau_chan === 'de_van') { const b = clone(spec); b.bep.ket_cau_chan = 'hoi_san'; if (khop(b)) { specCu = b; nguon = 'bang'; } }
        // (bản 1.39.1) tủ dưới khung đế ván vẽ ở 1.39.0 (hồi chưa khấu, thanh trước lớp ngoài lọt giữa hai hồi) → thử bản sao khau_hoi 0
        if (!specCu && spec.loai_sp === 'bep' && spec.bep && spec.bep.tang === 'duoi' && spec.bep.ket_cau_chan === 'de_van' && spec.bep.khau_hoi !== 0) { const b = clone(spec); b.bep.khau_hoi = 0; b.bep.xa_lien = 0; if (khop(b)) { specCu = b; nguon = 'bang'; } }
        // (bản 1.40.0) tủ dưới khung đế ván vẽ ở 1.39.1 (xà chân kẹp giữa hai đế hông) → thử bản sao xa_lien 0
        if (!specCu && spec.loai_sp === 'bep' && spec.bep && spec.bep.tang === 'duoi' && spec.bep.ket_cau_chan === 'de_van' && spec.bep.xa_lien !== 0) { const b = clone(spec); b.bep.xa_lien = 0; if (khop(b)) { specCu = b; nguon = 'bang'; } }
        // (bản 1.40.1) khoang máy rửa bát vẽ ở 1.40.0 (thùng riêng hốc + 2 hồi) mà file mở qua nangCap → hốc không thùng (rộng hốc mới) → thử bản sao thùng riêng, cả rộng cũ
        if (!specCu && spec.loai_sp === 'bep' && spec.bep && spec.bep.tang === 'duoi' && spec.bep.chuc_nang === 'mrb' && spec.bep.mrb_thung !== 1) {
          // (vòng soát 1.40.1) như nangCap: rộng gồm nẹp / ốp hông — đổi phần giữa hai phào (hốc mới → hốc cũ + 2 hồi), giữ phào
          // (bản 1.40.2) máy 45 bỏ: file 1.40.0 khoang 485 (thùng riêng) mở qua nangCap nay cũng ra hốc 610 → thử cả hai rộng thùng cũ (635 / 485)
          const t = spec.van.t, w = spec.rong - spec.phao.trai - spec.phao.phai, hs = Math.abs(w - 610) < 0.5 ? [600 + 2 * t, 450 + 2 * t] : [];
          for (const [w2, h] of [[spec.rong, 0]].concat(hs.map(h => [Math.round((spec.rong - w + h) * 100) / 100, h]))) { const b = clone(spec); b.bep.mrb_thung = 1; b.rong = w2; if (h && b.bep.nep && b.bep.nep.thung > 0) b.bep.nep.thung = h; if (khop(b)) { specCu = b; nguon = 'bang'; break; } }
          // (bản 1.40.2) hốc 460 vẽ ở 1.40.1 (máy 45, nay bỏ) mà file mở qua nangCap → hốc 610: thử bản sao hốc 460 (mrb_45 1, cùng nẹp / ốp)
          // (bản 1.40.2) hốc vẽ ở 1.40.1 có xà chân ốp (nay chân hốc để hở) → thử bản sao xa_mrb 1, cả rộng hiện tại lẫn hốc 460 (máy 45)
          if (!specCu) { const b = clone(spec); b.bep.xa_mrb = 1; if (khop(b)) { specCu = b; nguon = 'bang'; } }
          if (!specCu && hs.length) { const b = clone(spec); b.bep.mrb_45 = 1; b.bep.xa_mrb = 1; b.rong = Math.round((spec.rong - w + 460) * 100) / 100; if (b.bep.nep && b.bep.nep.thung > 0) b.bep.nep.thung = 460; if (khop(b)) { specCu = b; nguon = 'bang'; } }
        }
      }
      if (!specCu) { setStatus('Tủ này được vẽ ở máy / trình duyệt khác nên máy này không có thông số của nó. Bấm “Mở mẫu” mở file mẫu của tủ (nếu đã lưu) rồi bấm lại “Sửa tủ đang chọn”.'); return; }
      if (specCu.loai_sp === 'bep' && specCu.bep && specCu.bep.doan) return moDoanTu(id, specCu);      // (bản 1.38.0) đoạn thân liền: sửa trong bộ, không như tủ lẻ
      let doiKT = '';
      const theoModule = Drv.specTheoModule && Drv.specTheoModule(specCu, tam);      // tủ là module và đã được đổi Rộng / Sâu / Cao ngay trong Chenfeng
      if (theoModule) { specCu = theoModule; doiKT = ` Kích thước lấy theo module trong Chenfeng: ${hien(specCu.rong)} × ${hien(specCu.cao)}, sâu thùng ${hien(specCu.sau_thung)}.`; }
      const loc = Drv.locate(id, Core.build(specCu), tam);
      if (!loc.ok) { setStatus(loc.reason); return; }
      // (1.31.1) tủ vẽ trước 1.31 có hộc kéo âm: specDaVe dựng lại kiểu khe + xà ẩn như lúc vẽ — nói ra, vì tủ vẽ sau khi Bỏ nối cũng theo thông số này
      const ghiKM = (nguon === 'luu' && luu.spec && !(luu.spec.ngan_keo && luu.spec.ngan_keo.khung_mat !== undefined) && specCu.ngan_keo && specCu.ngan_keo.khung_mat === 0 && specCu.khoang.some(k => (k.o || []).some(c => c.kieu === 'nk_am'))
        ? ' Hộc kéo âm của tủ này vẽ kiểu cũ (khe + xà ẩn, chưa có khung mặt) — muốn đổi: Chuẩn xưởng → Ngăn kéo âm → Khung mặt.' : '')
        // (1.46.0) tủ vẽ trước 1.46: chân phủ mặt trước, giữ như lúc vẽ
        + (nguon === 'luu' && luu.spec && !(luu.spec.chan && luu.spec.chan.kieu !== undefined) && specCu.chan && specCu.chan.kieu === 'phu' && specCu.chan.cao > 0 ? ' Chân của tủ này vẽ kiểu cũ (một tấm phủ mặt trước) — muốn chân lọt giữa hai hồi: Chuẩn xưởng → Chân.' : '');
      const khoaCu = nguon === 'luu' ? (Core.tapKhoaCu ? Core.tapKhoaCu(luu.spec, luu.ban) : []).filter(k => specCu.tap && specCu.tap[k] === 0) : khoaBang;
      // (1.36.3) xa_dung: táp vẽ ở 1.36.2 chỉ thiếu khoá này — câu báo nói đúng bản và đúng thứ được về chuẩn mới
      const khoaBao = Core.tapKhoaAnh ? Core.tapKhoaAnh(specCu, khoaCu) : khoaCu;      // (soát 1.36.3) câu báo chỉ nêu khoá đổi hình của táp này; tapCu vẫn giữ mọi khoá
      let ghiTap = khoaBao.length ? ` Táp này vẽ trước bản ${khoaBao.some(k => k !== 'xa_dung') ? '1.36.2' : '1.36.3'} (${khoaBao.map(k => k === 'hau_ranh' ? 'hậu theo Chuẩn xưởng' : k === 'xa_dung' ? 'thanh nằm sau khe tay nắm' : 'thanh khe tay nắm phẳng').join(', ')}) — bảng giữ như lúc vẽ để Cập nhật đúng tủ; bấm “Thôi sửa” thì táp vẽ mới về chuẩn mới (${[khoaBao.indexOf('hau_ranh') >= 0 ? 'hậu soi rãnh lọt lòng' : '', khoaBao.indexOf('lui_thanh') >= 0 ? 'rãnh móc tay' : '', khoaBao.indexOf('xa_dung') >= 0 ? 'xà đứng sau khe tay nắm' : ''].filter(Boolean).join(', ')}).` : '';
      const boCho = doiLoaiBoCho(specCu);      // (1.32) món vừa chọn khác loại / khác sâu với chỗ đặt đang giữ → bỏ chỗ đặt
      spec = clone(specCu); noi = { id, spec: clone(specCu), ten: specCu.ma || specCu.ten || '', pick: tam };
      // (bản 1.39.1) tủ dưới vẽ ở 1.39.0 (hồi chưa khấu): noi.spec giữ như lúc vẽ (dò / gỡ đúng tấm cũ), bảng theo kết cấu mới → Cập nhật đưa tủ về hồi khấu + lớp ngoài
      // thanh trước chạy liền (như bộ bếp vẽ ở 1.39.0 bấm Cập nhật) — không có ô chọn giữ kiểu cũ (anh chốt: vẽ lại theo kiểu mới là được)
      const khHoi = spec.loai_sp === 'bep' && !!spec.bep && spec.bep.khau_hoi === 0;
      if (khHoi) delete spec.bep.khau_hoi;
      // (bản 1.40.0) tủ dưới vẽ ở 1.39.x (xà chân kẹp giữa hai đế hông): như khấu hồi — noi.spec giữ như lúc vẽ, bảng theo xà chân liền → Cập nhật đưa tủ về kiểu mới
      const xaLien = spec.loai_sp === 'bep' && !!spec.bep && spec.bep.xa_lien === 0;
      if (xaLien) delete spec.bep.xa_lien;
      // (bản 1.40.1) khoang máy rửa bát vẽ ở 1.40.0 (thùng riêng): noi.spec giữ thùng (dò / gỡ đúng tấm cũ), bảng theo hốc không thùng — rộng module cũ (hốc + 2 hồi) về hốc mới
      const mrbThung = spec.loai_sp === 'bep' && !!spec.bep && spec.bep.mrb_thung === 1, mrbRong = spec.rong;
      // (bản 1.40.2) hốc 460 vẽ ở 1.40.1 (mrb_45 1 — máy 45 nay bỏ): như thùng riêng — noi.spec giữ 460, bảng về hốc 610 (giữ nẹp / ốp hông)
      const mrb45 = spec.loai_sp === 'bep' && !!spec.bep && spec.bep.mrb_45 === 1;
      // (bản 1.40.2) hốc vẽ ở 1.40.1 có xà chân ốp (xa_mrb 1): noi.spec giữ, bảng bỏ khoá → Cập nhật vẽ lại hốc chỉ còn cánh ốp (chân để hở)
      const xaMrb = spec.loai_sp === 'bep' && !!spec.bep && spec.bep.xa_mrb === 1;
      if (xaMrb) delete spec.bep.xa_mrb;
      if (mrb45) { delete spec.bep.mrb_45; const w = spec.rong - spec.phao.trai - spec.phao.phai; spec.rong = Math.round((spec.rong - w + 610) * 100) / 100; if (spec.bep.nep && spec.bep.nep.thung > 0) spec.bep.nep.thung = 610; }
      if (mrbThung) { delete spec.bep.mrb_thung; const t = spec.van.t, w = spec.rong - spec.phao.trai - spec.phao.phai, moi = Math.abs(w - (600 + 2 * t)) < 0.5 || Math.abs(w - (450 + 2 * t)) < 0.5 ? 610 : null; if (moi) { spec.rong = Math.round((spec.rong - w + moi) * 100) / 100; if (spec.bep.nep && spec.bep.nep.thung > 0) spec.bep.nep.thung = moi; } }
      if (mrb45 || mrbThung) Core.tenMrb(spec);      // (vòng soát 1.40.2) tên mẫu cũ "… 45 (hốc 460)" theo hốc 610 — noi.spec giữ tên lúc vẽ
      // (vòng soát 1.40.1) nep.thung theo hốc mới — không thì normBep co nẹp, hốc giữ 635
      // (vòng soát 1.37.3) tủ trên vẽ kiểu thanh treo cũ trong khi chuẩn đang âm dương: giữ như lúc vẽ (Cập nhật đúng tủ), nói ra + lối đổi
      const treoGiu = specCu.loai_sp === 'bep' && !!specCu.bep && specCu.bep.tang === 'tren' && specCu.bep.treo === 'thanh' && (docChuanBep().treo || Core.DEFAULT_BEP.treo) !== 'thanh';
      // (bản 1.39.0) tủ dưới vẽ kiểu hồi xuống sàn trong khi chuẩn đang khung đế ván: giữ như lúc vẽ, nói ra + lối đổi
      const dvGiu = specCu.loai_sp === 'bep' && !!specCu.bep && specCu.bep.tang === 'duoi' && specCu.bep.ket_cau_chan === 'hoi_san' && (docChuanBep().ket_cau_chan || Core.DEFAULT_BEP.ket_cau_chan) !== 'hoi_san';
      sel = null; renderAll(); switchTab('tu'); tapCu = khoaCu.length ? khoaCu : null; treoCuNho = treoGiu; dvCuNho = dvGiu;
      // (vòng soát 1.39.0) "vẽ trước bản …" chỉ khi bản lưu nói vậy — tủ vẽ ở bản mới mà người dùng đã chọn kiểu cũ thì nói là kiểu cũ đã chọn lúc vẽ
      const banTruoc = m => { if (nguon !== 'luu') return nguon === 'bang'; const a = String(luu.ban || '0').split('.').map(Number), b = m.split('.').map(Number); for (let i = 0; i < 3; i++) if ((a[i] || 0) !== b[i]) return (a[i] || 0) < b[i]; return false; };
      if (khHoi) ghiTap += ` Tủ dưới này vẽ ở bản 1.39.0 (thanh trước lớp ngoài lọt giữa hai hồi) — bấm Cập nhật thì hai hồi ngoài khoét khấu, lớp ngoài thanh trước chạy liền hết bề tủ.`;
      if (mrbThung) ghiTap += ` Khoang máy rửa bát này vẽ ở bản 1.40.0 (thùng riêng: 2 hồi + 2 giằng) — bấm Cập nhật thì thành HỐC KHÔNG THÙNG${spec.rong !== mrbRong ? ` rộng ${hien(spec.rong)} (trước ${hien(mrbRong)})` : ''}: hai thành hốc là hồi của tủ kề, khoang chỉ còn cánh ốp, chân để hở — tủ kề phải sát hốc (dãy bếp: Cập nhật bộ).`;
      if (xaMrb) ghiTap += ` Khoang máy rửa bát này vẽ ở bản 1.40.1 (có xà chân ốp) — bấm Cập nhật thì bỏ xà chân ốp: chân dưới cánh ốp để hở, lộ chân máy / tấm che chân đi kèm máy (bản 1.40.2).`;
      if (mrb45) ghiTap += ` Khoang máy rửa bát này vẽ ở bản 1.40.1 với hốc ${hien(mrbRong - spec.rong + 610)} (máy 45) — máy rửa bát nay chỉ một cỡ hốc 610 (bản 1.40.2): bảng đã đổi rộng ${hien(mrbRong)} → ${hien(spec.rong)}; bấm Cập nhật thì vẽ lại khoang hốc 610 — tủ kề phải sát hốc (dãy bếp: Cập nhật bộ).`;
      if (xaLien) ghiTap += ` Tủ dưới này vẽ trước bản 1.40.0 (xà chân kẹp giữa hai đế hông) — bấm Cập nhật thì xà chân chạy liền hết bề tủ, đế hông dừng sau lưng xà (dải chân thẳng với tủ kề).`;
      if (dvGiu) ghiTap += ` Tủ dưới này hồi xuống sàn (${banTruoc('1.39.0') ? 'vẽ trước bản 1.39.0' : 'kết cấu cũ đã chọn lúc vẽ'}) — bảng giữ như lúc vẽ để Cập nhật đúng tủ; muốn đổi: ô Thân tủ → Khung đế ván; bấm “Thôi sửa” thì tủ vẽ mới theo khung đế ván.`;
      if (treoGiu) ghiTap += ` Tủ trên này treo bằng thanh treo + vít nở (${banTruoc('1.37.3') ? 'vẽ trước bản 1.37.3' : 'kiểu cũ đã chọn lúc vẽ'}) — bảng giữ như lúc vẽ để Cập nhật đúng tủ; muốn đổi: ô Treo tủ → Âm dương; bấm “Thôi sửa” thì tủ vẽ mới theo âm dương.`;
      setStatus(`Đã mở thông số của tủ “${noi.ten}” (${loc.boards.length} tấm trên bản vẽ${loc.thieu ? `, thiếu ${loc.thieu} tấm so với lúc vẽ` : ''})${nguon === 'bang' ? ' — lấy theo thông số đang mở vì khớp với tủ' : ''}${boCho.replace(/; thôi nối với[^;]*/, '')}.${doiKT} Sửa số rồi bấm “Cập nhật tủ này trên bản vẽ”.${ghiKM}${ghiTap}`);
    }

    /** Bản 1.11 — module chèn từ kho Chenfeng (kết cấu kiểu Trung) → hậu mỏng phủ sau lưng theo chuẩn xưởng. Sửa ngay trên bản vẽ, mẫu trong kho giữ nguyên. */
    async function chuanHoa() {
      if (!Drv || busy) return null;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return null; }
      const chon = Drv.selected().filter(e => Drv.isBoard(e));
      if (!chon.length) { setStatus('Trên bản vẽ, bấm chọn 1 tấm của module lấy từ kho mẫu (hồi, nóc, hậu…) rồi bấm lại nút “Chuẩn hoá mẫu kho đang chọn”.'); return null; }
      busy = true; rebuild();
      let r, dv = null;
      // bản 1.12: mẫu kho vẽ với ván 18 → trước hết đổi tham số dày ván (BH) của module sang ván của xưởng, rồi mới chuyển hậu
      if (typeof Drv.dayVan === 'function' && spec.van.t > 0) {
        try { dv = await Drv.dayVan(chon[0], spec.van.t, { onStatus: setStatus }); } catch (e) { dv = { ok: false, ly_do: String(e && e.message || e) }; }
      }
      try { r = await Drv.chuanHoa((dv && dv.tam) || chon[0], { hau: spec.hau.t || Core.DEFAULT_SPEC.hau.t, mep: spec.hau.mep, khoan: spec.khoan.thung, onStatus: setStatus }); }
      catch (e) { r = { ok: false, ly_do: String(e && e.message || e) }; }
      busy = false; rebuild();
      const h = [], dvDoi = !!(dv && dv.ok && !dv.da_dung);
      if (dvDoi) h.push(`<div class="msg ok">Dày ván: ${hien(dv.tu)} → ${hien(dv.day)} cho ${dv.doi} tấm (tham số BH của module).${dv.con ? ` Còn ${dv.con} tấm vẫn dày ${hien(dv.tu)} — ${esc(dv.ten_con.slice(0, 6).join(', '))}: tham số của mẫu không nối tới các tấm này (thường là cánh), đổi tay nếu cần.` : ''}</div>`);
      else if (dv && !dv.ok && dv.khong_noi) h.push(`<div class="msg warn">Dày ván chưa đổi: ${esc(dv.ly_do)}</div>`);
      if (r.ok && r.da_chuan) h.push(`<div class="msg ok">${esc((r.ghi_chu || [])[0] || 'Module đã đúng chuẩn.')}</div>`);
      else if (r.ok) {
        h.push(`<div class="msg ok">Đã chuẩn hoá module “${esc(r.module)}”: ${r.so_hau} tấm hậu → ${esc(r.hau.join('; '))} — phủ sau lưng thùng, không khoan.</div>`);
        if (r.sua_mep_sau.length) h.push(`<div class="msg note">Mép sau của ${r.sua_mep_sau.length} tấm đã về đúng chỗ để hậu phủ lên: ${esc(r.sua_mep_sau.join('; '))}.</div>`);
        if (r.xoa_giang) h.push(`<div class="msg note">Đã bỏ ${r.xoa_giang} thanh giằng sau hậu (hậu phủ bắn đinh không cần).</div>`);
        if (r.khoan && r.khoan.fixed) h.push(`<div class="msg note">Kiểu khoan cũ của mẫu (${esc((r.khoan.old || []).join(', '))}) đã đổi sang ${esc(r.khoan.to)} cho ${r.khoan.fixed} tấm; Chenfeng đã khoan lại.</div>`);
        h.push(`<div class="msg note mod">Module vẫn là module tham số: đổi Rộng / Sâu / Cao ở ô <b>Thông số</b> của Chenfeng thì hậu vẫn phủ kín${r.hau_tu_dong ? '' : ` (${r.dong_tac} động tác tham số của mẫu đã được tính lại)`}. Mẫu trong kho không bị sửa — lần sau chèn lại thì chuẩn hoá lại.</div>`);
      } else h.push(`<div class="msg err">Chưa chuẩn hoá được: ${esc(r.ly_do || '')}</div>`);
      (r.ghi_chu || []).slice(r.da_chuan ? 1 : 0).forEach(t => h.push(`<div class="msg warn">${esc(t)}</div>`));
      if (r.ok && !r.da_chuan) h.push(`<div class="frow" style="margin-top:10px"><button class="sec" data-act="undo-ch"${dvDoi ? ' data-dv="1"' : ''}>Hoàn tác lần chuẩn hoá này</button></div>`);
      else if (dvDoi) h.push(`<div class="frow" style="margin-top:10px"><button class="sec" data-act="undo-dv">Trả dày ván về ${hien(dv.tu)}</button></div>`);
      $('.report').innerHTML = h.join(''); lastRep = null;
      switchTab('kq');
      setStatus(r.ok ? (r.da_chuan ? 'Module này đã đúng chuẩn hậu phủ sau.' : `Đã chuẩn hoá module “${r.module}”.`) : (dvDoi ? `Đã đổi dày ván sang ${hien(dv.day)}; hậu chưa chuyển được — xem thẻ Kết quả.` : 'Chưa chuẩn hoá được — xem thẻ Kết quả.'));
      r.day_van = dv;
      return r;
    }

    /* ================= PHÒNG HIỆN TRẠNG (bản 1.8) ================= */
    // Phòng do người dùng tự điền số đo; lưu trong trình duyệt của máy này (khoá mncf.phong.v1). Ảnh hiện trạng chỉ để nhìn mà điền, lưu trong IndexedDB của máy này.
    let phong = null, hinh = null, selTuong = 0, selKhung = -1, anh = [], xemId = null;
    const gocKhac = new Set();      // tường đang gõ góc rẽ bằng số (khác ±90)
    /* LÙI Ở THẺ PHÒNG (bản 1.25 — anh Thanh 05/10/2026 08:20: "với có bắt điểm, có lệnh undo"). Mọi thay đổi của phòng đều đi qua phongStore.save():
     * nội dung khác lần cất trước thì bản trước được nhớ lại (tối đa 60 bước). Gõ liền tay trong một ô (cất trễ sau mỗi lần ngừng gõ) chỉ tính MỘT bước.
     * Không lùi qua lần đã vẽ vào Chenfeng: dấu "đã vẽ" của phòng / của khung đổi thì sổ lùi được xoá (trả bản vẽ là việc của nút Hoàn tác lần vẽ đó). */
    /* NHÀ NHIỀU PHÒNG (bản 1.36 — anh Thanh 14/10/2026: "1 nhà nó có 5 phòng thì phải cho vẽ được 5 phòng"). Thẻ Phòng làm việc trên một CÔNG TRÌNH (`nha` = Ph.chuanNha):
     * danh sách phòng, phòng đang chọn (`nha.chon`), cách ghép. `phong` vẫn là phòng đang chọn — mọi chỗ sửa phòng của bản cũ giữ nguyên; phongStore.save() chép nó vào `nha`,
     * đặt lại cả nhà (Ph.datNha: phòng ghép dời theo phòng đích) rồi cất. Lưu: mục lục mncf.nha.v1 + mỗi công trình một khoá mncf.nha.ct.<mã>;
     * mncf.phong.v1 (bản ≤ 1.35) vẫn được ghi = phòng đang chọn (lùi về bản cũ vẫn mở được phòng đang làm), lần đầu mở bản 1.36 thì nó thành phòng 1 của "Công trình mặc định". */
    const LS_NHA = 'mncf.nha.v1', LS_CT = 'mncf.nha.ct.';
    let nha = null, nhaBao = [];      // nhaBao: lưu ý của lần đặt cả nhà gần nhất (ghép bị bỏ, cao độ sàn chung…)
    const khoNha = {
      muc() { try { const o = JSON.parse(root.localStorage.getItem(LS_NHA) || 'null'); return o && Array.isArray(o.ds) ? o : null; } catch (e) { return null; } },
      doc(id) { try { const t = root.localStorage.getItem(LS_CT + id); if (!t) return null; const c = Ph.docNha(t); if (!c) return null; c.id = id; return c; } catch (e) { return null; } },
      /** cất cả công trình + dòng của nó trong mục lục (chọn = công trình đang mở) */
      ghi(c, chon) {
        try {
          root.localStorage.setItem(LS_CT + c.id, JSON.stringify(c));
          const m = khoNha.muc() || { ban: 1, chon: c.id, ds: [] }, dong = { id: c.id, ten: c.ten, so_phong: c.phong.length, luc: Date.now() }, k = m.ds.findIndex(x => x && x.id === c.id);
          if (k >= 0) m.ds[k] = dong; else m.ds.push(dong);
          if (chon !== false) m.chon = c.id;
          root.localStorage.setItem(LS_NHA, JSON.stringify(m));
        } catch (e) { /* không lưu được thì thôi */ }
      },
      bo(id) { try { root.localStorage.removeItem(LS_CT + id); const m = khoNha.muc(); if (m) { m.ds = m.ds.filter(x => x && x.id !== id); if (m.chon === id) m.chon = m.ds.length ? m.ds[0].id : ''; root.localStorage.setItem(LS_NHA, JSON.stringify(m)); } } catch (e) { /* bỏ qua */ } },
      idMoi() { const m = khoNha.muc(); let n = 0; for (const x of (m && m.ds) || []) { const r = /^C(\d+)$/.exec(x && x.id || ''); if (r) n = Math.max(n, +r[1]); } if (nha) { const r = /^C(\d+)$/.exec(nha.id); if (r) n = Math.max(n, +r[1]); } return 'C' + (n + 1); },
    };
    /** Mở công trình lúc mở bảng: mục lục → công trình đang chọn; chưa có mục lục (bản ≤ 1.35) → NÂNG mncf.phong.v1 thành "Công trình mặc định". Công trình đọc hỏng thì bỏ khỏi mục lục. */
    function napNha() {
      let m = khoNha.muc();
      if (m) {
        const ds = [m.chon].concat(m.ds.map(x => x && x.id)).filter((x, i, a) => typeof x === 'string' && x && a.indexOf(x) === i);
        for (const id of ds) { const c = khoNha.doc(id); if (c) { nha = c; break; } khoNha.bo(id); }
      }
      if (!nha) {
        let nguon = ''; try { const j = JSON.parse(root.localStorage.getItem('mncf.do.v1') || 'null'); nguon = j && typeof j.nguon === 'string' ? j.nguon : ''; } catch (e) { nguon = ''; }
        const c = Ph.nangNha(phongStore.load(), nguon);
        if (khoNha.muc()) c.id = khoNha.idMoi();      // mục lục còn mà mọi công trình đều hỏng: thêm công trình mới, không đè mã cũ
        nha = c; khoNha.ghi(nha);
      }
      const r = Ph.datNha(nha); nha = r.ct; nhaBao = r.luu_y;
      phong = nha.phong.find(p => p.id === nha.chon) || nha.phong[0];
    }
    /** Chép phòng đang chọn vào công trình rồi đặt lại cả nhà (phòng ghép dời theo phòng đích). */
    function dongBoNha() {
      phong = Ph.chuanHoa(phong); if (!phong.goc) phong.goc = [0, 0, 0];
      if (!phong.id) phong.id = nha.chon;
      const k = nha.phong.findIndex(p => p.id === phong.id);
      if (k >= 0) nha.phong[k] = phong; else nha.phong.push(phong);
      nha.chon = phong.id;
      const r = Ph.datNha(nha); nha = r.ct; nhaBao = r.luu_y;
      phong = nha.phong.find(p => p.id === nha.chon) || nha.phong[0];
    }
    const chepNha = () => JSON.parse(JSON.stringify(nha));
    /** Công trình với phòng `p` thay vào chỗ phòng cùng mã (hình xem trước, ngữ cảnh nhà lúc đang gõ). */
    const nhaVoi = p => Object.assign({}, nha, { phong: nha.phong.map(q => (q.id === p.id ? p : q)) });
    /** hinhHoc của một phòng trong công trình đang mở (tường khách dày theo phòng chủ, lỗ bóng của cửa thông). Một phòng → như bản 1.35. */
    const hinhP = p => { p = Ph.chuanHoa(p); if (!nha || nha.phong.length < 2 || !p.id) return Ph.hinhHoc(p); try { return Ph.hinhHoc(p, Ph.nguCanh(nhaVoi(p), p.id)); } catch (e) { return Ph.hinhHoc(p); } };
    /** Phòng theo MÃ ({ ct, phong }) — chỉ đọc. Công trình khác thì đọc từ kho. */
    const phongTheo = ref => {
      if (!ref || !nha) return null;
      if (!ref.phong) return phong;
      if (!ref.ct || ref.ct === nha.id) return ref.phong === (phong && phong.id) ? phong : nha.phong.find(q => q.id === ref.phong) || null;
      const c = khoNha.doc(ref.ct); return c ? c.phong.find(q => q.id === ref.phong) || null : null;
    };
    /** Sửa phòng THEO MÃ (việc vẽ kéo dài, người dùng có thể đã đổi phòng / công trình giữa chừng): fn(p) trả false = không cất. Công trình khác: đọc – sửa – cất khoá của nó. */
    function suaPhong(ref, fn) {
      if (!ref || !nha) return undefined;
      if (!ref.ct || ref.ct === nha.id) {
        const p = !ref.phong || ref.phong === phong.id ? phong : nha.phong.find(q => q.id === ref.phong); if (!p) return undefined;
        const r = fn(p); if (r !== false) phongStore.save(); return r;
      }
      const c = khoNha.doc(ref.ct); if (!c) return undefined;
      const p = c.phong.find(q => q.id === ref.phong); if (!p) return undefined;
      const r = fn(p); if (r !== false) khoNha.ghi(Ph.datNha(c).ct, false); return r;
    }
    const maVe = p => `${nha.id}:${p.id}`;      // dấu phòng của lần vẽ (D.lastRoom.phong)
    /** Phòng đã vẽ mà hình hiện tại không còn khớp bản ghi lần vẽ (sửa số đo, phòng đích của ghép đổi / dời) → cần vẽ lại. */
    const lechVe = p => { if (!p || !p.da_ve) return false; try { return Ph.lechDaVe(hinhP(p), p); } catch (e) { return false; } };      // xét cả tường chung đang giữ (da_ve.muon)
    /** Thay NỘI DUNG phòng đang chọn (mở file, dán mã, phòng mẫu): giữ mã phòng; ghép giữ nếu chỉ số tường còn đúng. */
    function thayPhong(o) {
      const cu = phong, p = Ph.chuanHoa(o);
      p.id = cu && cu.id ? cu.id : nha.chon;
      delete p.ghep; delete p.huong; delete p.nguon_do;
      if (cu && cu.ghep && cu.ghep.tuong_minh < p.tuong.length) p.ghep = Object.assign({}, cu.ghep);
      if (!(o && o.goc) && cu && cu.goc) { p.goc = cu.goc.slice(); if (cu.huong) p.huong = cu.huong; }
      phong = p;
    }
    // máy đo: phòng đang chọn lấy từ phòng đo nào — gương sang mncf.do.v1 (bản 1.24 nhớ ở đó)
    const guongNguon = () => { try { const v = (phong && phong.nguon_do) || ''; if (doS.nguon !== v) { doS.nguon = v; luuDo(); } } catch (e) { /* doS chưa khai báo lúc mở bảng */ } };
    /* LÙI: sổ lùi chụp CẢ công trình (+ phòng đang chọn) → lùi được thêm / xoá / ghép phòng; đổi công trình thì sổ lùi được xoá. */
    const pLui = { ds: [], cuoi: '', dau: '', go: '', luc: 0, ct: '' };
    // dấu "đã vẽ" của cả công trình: chỉ các phòng có bản ghi lần vẽ / khung đã vẽ tủ (thêm / xoá một phòng CHƯA vẽ không xoá sổ lùi)
    const dauVe = c => { try { return JSON.stringify(c.phong.map(p => [p.id, p.da_ve || null, (p.khung || []).map(k => k.tu_id || '').filter(Boolean).sort()]).filter(x => x[1] || x[2].length)); } catch (e) { return ''; } };
    const capLuiP = () => { const b = $('[data-act="p-lui"]'); if (b) b.disabled = !pLui.ds.length; };
    const phongStore = {
      /** phòng của bản ≤ 1.35 (mncf.phong.v1) — chỉ dùng lúc nâng lên công trình */
      load() { try { const t = root.localStorage.getItem(LS_PHONG); return t ? Ph.docMa(t) : null; } catch (e) { return null; } },
      /** Ghi mốc đầu: công trình vừa nạp (mở bảng / đổi công trình) là bản để lần sửa ĐẦU TIÊN lùi về. */
      moc() { try { dongBoNha(); pLui.cuoi = JSON.stringify(nha); pLui.dau = dauVe(nha); pLui.go = ''; pLui.ds.length = 0; pLui.ct = nha.id; } catch (e) { /* bỏ qua */ } capLuiP(); },
      /** o.go = đường dẫn ô đang gõ (các lần cất liền nhau của CÙNG một ô gộp thành một bước) · o.lui = đang lùi (không nhớ thêm bước)
       *  · o.bo_ve = NGƯỜI DÙNG bỏ một phòng / khung đã vẽ (dấu "đã vẽ" đổi mà không phải do một lần vẽ / hoàn tác vào Chenfeng) → vẫn nhớ bước, ↶ Lùi lấy lại được (1.36 vòng soát) */
      save(o) {
        let t; try { dongBoNha(); t = JSON.stringify(nha); } catch (e) { return; }
        const dau = dauVe(nha), now = Date.now(), go = (o && o.go) || '';
        // sổ lùi chỉ bị xoá khi dấu "đã vẽ" đổi vì một lần vẽ / hoàn tác vào Chenfeng — lùi về bước trong sổ (o.lui) hay người dùng tự bỏ phòng / khung (o.bo_ve) thì không
        if (pLui.ct !== nha.id || (pLui.cuoi && dau !== pLui.dau && !(o && (o.lui || o.bo_ve)))) pLui.ds.length = 0;
        else if (pLui.cuoi && t !== pLui.cuoi && !(o && o.lui)) { if (!(go && pLui.go === go && now - pLui.luc < 1500 && pLui.ds.length)) pLui.ds.push(pLui.cuoi); if (pLui.ds.length > 60) pLui.ds.shift(); }
        if (t !== pLui.cuoi) { pLui.go = go; pLui.luc = now; }
        pLui.cuoi = t; pLui.dau = dau; pLui.ct = nha.id;
        khoNha.ghi(nha);
        try { root.localStorage.setItem(LS_PHONG, JSON.stringify(phong)); } catch (e) { /* không lưu được thì thôi */ }
        guongNguon();
        capLuiP();
      },
    };
    function luiPhong() {
      if (!Ph || !pLui.ds.length || busy || (keoK && keoK.dang)) return capLuiP();
      const t = pLui.ds.pop(), c = Ph.docNha(t);
      if (!c) return capLuiP();
      dongSuaDim(); dongGhep();
      c.id = nha.id; nha = c; phong = nha.phong.find(p => p.id === nha.chon) || nha.phong[0];
      if (selKhung >= phong.khung.length) selKhung = -1; if (selTuong >= phong.tuong.length) selTuong = 0;
      phongStore.save({ lui: true }); renderPhong();
      setStatus(`Đã lùi một bước ở thẻ Phòng${pLui.ds.length ? ` (còn lùi được ${pLui.ds.length} bước)` : ' (hết bước để lùi)'}.`);
    }
    const khoAnh = (() => {
      let dbp = null;
      const mo = () => dbp || (dbp = new Promise((res, rej) => { try { const r = root.indexedDB.open('mncf_phong', 1); r.onupgradeneeded = () => { r.result.createObjectStore('anh', { keyPath: 'id', autoIncrement: true }); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }));
      const tx = (mode, fn) => mo().then(db => new Promise((res, rej) => { const t = db.transaction('anh', mode), q = fn(t.objectStore('anh')); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }));
      return { tat: () => tx('readonly', st => st.getAll()), them: o => tx('readwrite', st => st.add(o)), xoa: id => tx('readwrite', st => st.delete(id)) };
    })();

    const pf = (path, label, extra) => { const v = getP(phong, path); return `<label>${esc(label)}<input type="text" inputmode="decimal" data-p="${path}" value="${esc(v === 'auto' ? '' : fmt(v))}" ${extra || ''}></label>`; };
    const pt = (path, label, extra) => `<label>${esc(label)}<input type="text" data-text="1" data-p="${path}" value="${esc(getP(phong, path))}" ${extra || ''}></label>`;
    const psel = (path, label, opts, cur) => `<label>${esc(label)}<select data-p="${path}">${opts.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    const dsTuong = () => phong.tuong.map((t, i) => [i, t.ten]);
    // (1.41.0) chỗ đặt khung: tường chính + mặt ngoài vách phòng con (giá trị = mã mặt); mặt đã mất vẫn hiện để người dùng thấy rồi đổi
    const dsTuongK = cur => { const H = (phong.con || []).length ? hinhP(phong) : null, ds = dsTuong().concat(((H && H.vach) || []).map(f => [f.i, 'Vách ' + f.ten])); if (typeof cur === 'string' && !ds.some(x => x[0] === cur)) ds.push([cur, cur + ' (không còn)']); return ds; };
    const tuongMa = k => (hinh ? Ph.tuongTheoMa(hinh, k) : null);
    const maTuong = v => (typeof v === 'string' && /^PC\d/.test(v) ? v : +v);      // data-tuong / data-ct: số tường hoặc mã mặt vách
    let selCon = -1, xoaConCho = -1, tmrXoaCon = 0, xoaTuongCho = -1, tmrXoaTuong = 0;      // (1.41.0) phòng con đang chọn; thẻ phòng con đang chờ bấm xoá lần hai; tường mang phòng con đang chờ bấm xoá lần hai
    const CUA_CON_MAX = (Ph && Ph.CUA_CON_MAX) || 6;
    /** (vòng soát 1.41.0) nút ✕ đang chờ bấm lần hai hết hạn: chỉ trả lại chữ ✕ + title gốc (data-tt) của nút đó, không dựng lại form. */
    const traNutXoa = act => { for (const nb of $$(`[data-act="${act}"]`)) if (nb.dataset.tt) { nb.textContent = '✕'; nb.title = nb.dataset.tt; } };
    const conKhung = j => { const c = phong.con && phong.con[j]; return c ? phong.khung.filter(k => typeof k.tuong === 'string' && k.tuong.indexOf(c.id + '.') === 0) : []; };
    const dsMauTu = () => [['', 'Tự chọn theo bề rộng']].concat(Core.MAU_TU.map(m => [m.ma, m.ten]));
    const theKho = k => { const m = k.kho; return `<div class="kkho">${m ? `${m.hinh ? `<img src="${esc(hinhKho(m.hinh))}" alt="">` : ''}<div><b>${esc(m.ten)}</b>${m.kt ? `<br><span class="hint tt" style="margin:0">kích thước mặc định ${m.kt.map(hien).join(' × ')} → vẽ theo khung</span>` : ''}</div>` : `<span class="hint tt" style="margin:0">Chưa chọn mẫu — ${coKho ? 'bấm “Chọn mẫu kho…”.' : 'mở bảng này trong Chenfeng để chọn mẫu của kho.'}</span>`}</div>`; };
    /* Ô CHỌN CỦA KHUNG (bản 1.25.1 — anh Thanh 05/10/2026 08:21: "giao diện rối rắm khó sử dụng quá, vẽ cái nào thì hiện popup lên chọn là xong thôi"): vẽ xong / bấm vào một khung
     * thì ô này hiện NGAY DƯỚI mặt đứng — chọn đặt gì vào khung (tủ tự chia + ruột tủ, hoặc mẫu kho) rồi bấm Vẽ là xong, không phải cuộn xuống tìm thẻ của khung.
     * Nằm trong dòng chảy của trang (không phủ lên hình hay nút khác). Chỉ hiện cho khung đang chọn trên tường đang xem; ✕ / Esc / chọn thứ khác / vẽ xong thì đóng. */
    let kpop = -1;
    function veKpop() {
      const el = $('.kpop'); if (!el) return;
      const q = kpop >= 0 && kpop === selKhung && hinh ? hinh.p.khung[kpop] : null;
      if (!q || q.tuong !== selTuong) { kpop = -1; if (!el.hidden) { el.hidden = true; el.innerHTML = el._h = ''; } return; }
      const j = kpop, kieu = q.kieu === 'kho' ? 'kho' : 'tu', loi = hinh.loi.length > 0;
      // nút vẽ chỉ có trong Chenfeng; khung mẫu kho chưa chọn mẫu thì việc kế tiếp là "Chọn mẫu kho…" — nút đó thành nút chính, đứng trước
      const nutVe = inCF ? `<button class="pri" data-act="kpop-ve"${busy || loi || (kieu === 'kho' && !q.kho) ? ' disabled' : ''} title="${kieu === 'kho' ? 'Dựng mẫu kho đã chọn đúng kích thước khung rồi đặt vào đúng vị trí khung, quay lưng vào tường' : 'Dựng tủ vừa khung rồi vẽ vào Chenfeng tại đúng vị trí khung'}">Vẽ vào Chenfeng</button>` : '';
      const nutChon = kieu === 'kho' && coKho ? `<button class="${q.kho ? 'sec' : 'pri'}" data-act="kpop-kho"${busy ? ' disabled' : ''} title="Mở thẻ Kho mẫu để chọn một mẫu trong kho Chenfeng của tài khoản cho khung này">${q.kho ? 'Đổi mẫu kho…' : 'Chọn mẫu kho…'}</button>` : '';
      const h = `<div class="kph"><b>Khung ${esc(q.ten)}</b><span>${hien(q.rong)} × ${hien(q.cao)} · sâu ${hien(q.sau)}${q.tu_id ? ' · đã vẽ' : ''}</span><button class="x" data-act="kpop-dong" title="Đóng ô này (Esc)" aria-label="Đóng ô chọn của khung ${esc(q.ten)}">✕</button></div>
<div class="seg" role="group" aria-label="Đặt gì vào khung ${esc(q.ten)}">${[['tu', 'Tủ tự chia khoang'], ['kho', 'Mẫu kho Chenfeng']].map(([v, t]) => `<button class="segb${kieu === v ? ' on' : ''}" data-act="kpop-kieu" data-v="${v}" aria-pressed="${kieu === v}">${t}</button>`).join('')}</div>
${kieu === 'kho' ? theKho(q) : `<label>Ruột tủ<select data-kp="mau" aria-label="Ruột tủ cho khung ${esc(q.ten)}">${dsMauTu().map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(q.mau) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`}
<div class="frow">${nutChon && !q.kho ? nutChon : ''}${nutVe}${nutChon && q.kho ? nutChon : ''}${kieu === 'kho' ? '' : '<button class="sec" data-act="kpop-mo" title="Mở khung này thành tủ ở thẻ Tủ (kích thước phủ bì = khung) để chia đợt, đặt ngăn kéo">Mở thành tủ</button>'}<button class="sec" data-act="kpop-xoa" title="Bỏ khung này khỏi phòng (↶ Lùi trả lại được)">Xoá khung</button></div>${loi && inCF ? '<p class="hint tt" style="margin:7px 0 0">Phòng còn lỗi (ô đỏ bên dưới) — sửa xong mới vẽ được.</p>' : ''}`;
      if (el._h !== h) {
        // giữ tiêu điểm bàn phím qua lần vẽ lại (vừa bấm một nút / vừa đổi ô chọn trong ô này), để Esc ngay sau đó vẫn tới bảng
        const a = sh.activeElement, giu = a && el.contains(a) ? (a.dataset.act ? `[data-act="${a.dataset.act}"]` + (a.dataset.v !== undefined ? `[data-v="${a.dataset.v}"]` : '') : a.dataset.kp ? `[data-kp="${a.dataset.kp}"]` : '') : '';
        el.innerHTML = el._h = h;
        if (giu) { const n = el.querySelector(giu); try { (n && !n.disabled ? n : el).focus({ preventScroll: true }); } catch (e) { /* bỏ qua */ } }
      }
      el.hidden = false; el.dataset.kj = String(j);
      // mũi nhọn của ô chỉ vào giữa khung trên mặt đứng
      const r = $(`.pmd [data-khung="${j}"]`);
      if (r) { const a = r.getBoundingClientRect(), b = el.getBoundingClientRect(); if (b.width > 40) el.style.setProperty('--mui', Math.round(clamp(a.left + a.width / 2 - b.left, 18, b.width - 18)) + 'px'); }
    }
    const moKpop = j => { kpop = selKhung = j; };
    const hienKpop = () => { const el = $('.kpop'); if (el && !el.hidden && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); };
    function renderPhong() {
      if (!Ph) return;
      dongBoNha();
      renderNha();
      const P = phong, h = [];
      h.push(`<fieldset><legend>Phòng</legend><div class="g g3">${pt('ten', 'Tên phòng')}${pf('cao', 'Cao trần (sàn → trần)')}${pf('day', 'Dày tường', 'title="Bề dày tường khi vẽ vào Chenfeng — nằm ngoài lòng phòng, không ảnh hưởng số đo lọt lòng"')}</div></fieldset>`);
      h.push(`<fieldset><legend>Tường — theo chiều kim đồng hồ</legend>${P.tuong.map((t, i) => {
        const le = gocKhac.has(i) || (t.re !== 90 && t.re !== -90);
        return `<div class="prow" data-ti="${i}">${pt(`tuong.${i}.ten`, 'Tên')}${pf(`tuong.${i}.dai`, 'Dài', 'placeholder="tự tính"')}${le ? pf(`tuong.${i}.re`, 'Cuối tường rẽ phải (độ)', 'title="90 = góc phòng bình thường; số âm = rẽ trái (góc lồi)"') : psel(`tuong.${i}.re`, 'Cuối tường rẽ', [[90, 'phải 90° (góc phòng)'], [-90, 'trái 90° (góc lồi)'], ['khac', 'góc khác…']], t.re)}<button class="x" data-act="t-del" data-tt="Bỏ tường ${esc(t.ten)}" title="Bỏ tường ${esc(t.ten)}" aria-label="Bỏ tường ${esc(t.ten)}">✕</button></div>`;
      }).join('')}<div class="frow"><button class="sec" data-act="t-add">+ Thêm tường</button><button class="sec" data-act="pc-add" title="Thêm một phòng con (WC, kho…) áp vào tường đang chọn: ô chữ nhật lòng 1500 × 1800, vách gạch 100, một cửa 830 × 2200. Mặt ngoài vách đặt tủ được như tường.">+ Phòng con</button></div><p class="hint" style="margin:6px 0 0">Để trống chiều dài <b>một</b> tường thì bảng tự tính cho phòng khép kín. Góc lồi (cột, hộp kỹ thuật nhô ra thành hình chữ L) = rẽ trái.</p></fieldset>`);
      // PHÒNG CON (bản 1.41.0): mỗi phòng con một thẻ — tường + cách đặt, lòng rộng × sâu, vách, các cửa phụ (mỗi cửa một dòng)
      if ((P.con || []).length) {
        const Hc = hinhP(P), ds = P.con.map((c, j) => {
          const hc = (Hc.con || [])[j], mats = Ph.MAT_CON.filter(k => hc && hc.mat[k]).map(k => [k, 'Mặt ' + Ph.TEN_MAT[k]]), xoa = xoaConCho === j;
          const nK = conKhung(j).length;
          const cua = c.cua.map((d, k) => `<div class="pcrow" data-pck="${k}">${psel(`con.${j}.cua.${k}.mat`, 'Mặt', mats.length ? mats : [[d.mat, 'Mặt ' + Ph.TEN_MAT[d.mat]]], d.mat)}${pf(`con.${j}.cua.${k}.cach`, 'Cách trái', 'title="Trên mặt ngoài vách, từ đầu trái (đứng ở phòng chính nhìn vào vách) tới má cửa"')}${pf(`con.${j}.cua.${k}.rong`, 'Rộng')}${pf(`con.${j}.cua.${k}.cao`, 'Cao')}${psel(`con.${j}.cua.${k}.mo_ban`, 'Mở', [['trong.trai', 'Vào trong · bản lề trái'], ['trong.phai', 'Vào trong · bản lề phải'], ['ngoai.trai', 'Ra ngoài · bản lề trái'], ['ngoai.phai', 'Ra ngoài · bản lề phải']], `${d.mo}.${d.ban}`).replace('<label', '<label class="pcmo"')}<button class="x" data-act="pc-cua-del" title="Bỏ cửa này" aria-label="Bỏ cửa ${k + 1} của ${esc(c.ten)}">✕</button></div>`).join('');
          return `<div class="pcard${selCon === j ? ' on' : ''}" data-pcj="${j}"><div class="ph"><b>${esc(c.ten)}</b><button class="x" data-act="pc-del" data-tt="${esc(`Bỏ phòng con${nK ? ` (cùng ${nK} khung trên mặt vách)` : ''}`)}" title="${xoa ? 'Bấm lần nữa để xoá' : `Bỏ phòng con${nK ? ` (cùng ${nK} khung trên mặt vách)` : ''}`}" aria-label="Bỏ phòng con ${esc(c.ten)}">${xoa ? 'Bấm lần nữa' : '✕'}</button></div>
<div class="g g4">${pt(`con.${j}.ten`, 'Tên')}${psel(`con.${j}.tuong`, 'Tường', dsTuong(), c.tuong)}${psel(`con.${j}.ap`, 'Đặt', [['dau', 'Áp góc đầu'], ['cuoi', 'Áp góc cuối'], ['', 'Cách đầu tường']], c.ap || '')}${c.ap ? '' : pf(`con.${j}.cach`, 'Cách đầu', 'title="Từ đầu trái tường tới mặt TRONG vách trái (mép lòng phòng con)"')}</div>
<div class="g g4">${pf(`con.${j}.rong`, 'Rộng (dọc tường)')}${pf(`con.${j}.sau`, 'Sâu (vào phòng)')}${pf(`con.${j}.day`, 'Vách dày')}${pf(`con.${j}.cao`, 'Cao vách', `placeholder="${hien(P.cao)}"`)}</div>
<div class="dnhom">${cua}</div><div class="frow"><button class="sec mini" data-act="pc-cua-add">+ Cửa</button></div></div>`;
        }).join('');
        h.push(`<fieldset><legend>Phòng con (WC, kho…)</legend>${ds}<p class="hint" style="margin:6px 0 0">Rộng × sâu là lòng phòng con; vách ${hien(100)} nằm phía phòng chính. Mặt ngoài vách đặt tủ được như tường (bấm mặt vách trên mặt bằng).</p></fieldset>`);
      }
      h.push(`<fieldset><legend>Cửa, cửa sổ, ô trống</legend>${P.mo.map((m, j) => `<div class="pcard" data-mj="${j}"><div class="ph"><b>${esc(Ph.LOAI_MO[m.loai])} ${j + 1}</b><button class="x" data-act="m-del" title="Bỏ" aria-label="Bỏ ${esc(Ph.LOAI_MO[m.loai])} ${j + 1}">✕</button></div>
<div class="g g2">${psel(`mo.${j}.tuong`, 'Tường', dsTuong(), m.tuong)}${psel(`mo.${j}.loai`, 'Loại', Object.keys(Ph.LOAI_MO).map(k => [k, Ph.LOAI_MO[k]]), m.loai)}</div>
<div class="g g4">${pf(`mo.${j}.cach`, 'Cách trái')}${pf(`mo.${j}.rong`, 'Rộng')}${pf(`mo.${j}.cao`, 'Cao')}${pf(`mo.${j}.be`, 'Bệ (từ sàn)')}</div></div>`).join('')}<div class="frow"><button class="sec" data-act="m-add">+ Thêm cửa / ô trống</button></div></fieldset>`);
      h.push(`<fieldset><legend>Dầm, cột, hộp kỹ thuật</legend>${P.can.map((c, j) => `<div class="pcard" data-cj="${j}"><div class="ph"><b>${esc(Ph.LOAI_CAN[c.loai])} ${j + 1}</b><button class="x" data-act="c-del" title="Bỏ" aria-label="Bỏ ${esc(Ph.LOAI_CAN[c.loai])} ${j + 1}">✕</button></div>
<div class="g g2">${psel(`can.${j}.tuong`, 'Tường', dsTuong(), c.tuong)}${psel(`can.${j}.loai`, 'Loại', Object.keys(Ph.LOAI_CAN).map(k => [k, Ph.LOAI_CAN[k]]), c.loai)}</div>
<div class="g g3">${pf(`can.${j}.cach`, 'Cách trái')}${pf(`can.${j}.rong`, 'Rộng (dọc tường)')}${pf(`can.${j}.nho`, 'Nhô vào phòng')}</div>
<div class="g g2">${pf(`can.${j}.z0`, 'Từ cao độ (đáy dầm)')}${pf(`can.${j}.z1`, 'Đến cao độ')}</div></div>`).join('')}<div class="frow"><button class="sec" data-act="c-add" data-v="cot">+ Cột</button><button class="sec" data-act="c-add" data-v="dam">+ Dầm</button><button class="sec" data-act="c-add" data-v="hop">+ Hộp kỹ thuật</button></div></fieldset>`);
      // ĐIỆN – NƯỚC (bản 1.18): mỗi điểm một dòng; hai nhóm (trên tường / dưới sàn) vì cột số thứ tư khác nghĩa. Dòng "Điểm khác" có thêm tên + cỡ ô.
      if (Ph.LOAI_DN) {
        const LD = Ph.LOAI_DN, loaiCua = san => Object.keys(LD).filter(k => !!LD[k].san === san).map(k => [k, LD[k].ten]);
        const dong = (d, j) => { const L = LD[d.loai];
          return `<div class="drow" data-dj="${j}">${psel(`dn.${j}.loai`, 'Loại', loaiCua(!!L.san), d.loai)}${psel(`dn.${j}.tuong`, 'Tường', dsTuong(), d.tuong)}${pf(`dn.${j}.cach`, 'Cách trái', 'title="Từ đầu trái của tường (đứng trong phòng nhìn vào tường) tới TÂM điểm"')}${L.san ? pf(`dn.${j}.ra`, 'Cách tường', 'title="Từ mặt tường ra tới TÂM điểm trên sàn"') : pf(`dn.${j}.cao`, 'Cao tâm', 'title="Từ sàn lên tới TÂM điểm"')}<button class="x" data-act="d-del" title="Bỏ điểm này" aria-label="Bỏ ${esc(L.ten)} trên tường ${esc((P.tuong[d.tuong] || {}).ten || '')}">✕</button>${d.loai === 'khac' ? `<div class="dkhac">${pt(`dn.${j}.ghi`, 'Tên (vd tủ điện, ổ mạng, ống gas)')}${pf(`dn.${j}.rong`, 'Rộng ô', `placeholder="${L.rong}"`)}${pf(`dn.${j}.cao_o`, 'Cao ô', `placeholder="${L.cao_o}"`)}</div>` : ''}</div>`; };
        const nhom = san => P.dn.map((d, j) => (!!LD[d.loai].san === san ? dong(d, j) : '')).join('');
        h.push(`<fieldset><legend>Điện – nước (ổ điện, công tắc, cấp – thoát nước)</legend><div class="dnhom">${nhom(false)}</div><div class="dnhom">${nhom(true)}</div>
<div class="frow">${Object.keys(LD).map(k => `<button class="sec" data-act="d-add" data-v="${k}">+ ${esc(LD[k].ten)}</button>`).join('')}</div>
<p class="hint" style="margin:6px 0 0">Điểm mới nằm trên <b>tường đang chọn</b>. Số đo tới <b>tâm</b> điểm: “cách trái” từ đầu trái tường, “cao tâm” từ sàn; thoát sàn / ống chờ sàn thì “cách tường” từ mặt tường ra. Khung đặt tủ che điểm nào thì bảng báo ngay dưới mặt bằng; mở khung thành tủ sẽ thấy điểm rơi vào khoang nào, khoét tấm nào.</p></fieldset>`);
      }
      const dsMau = dsMauTu();
      // bản 1.19: mỗi khung chọn ĐẶT GÌ — tủ tự chia khoang (thẻ Tủ) hoặc một mẫu của kho Chenfeng; chia khung thành các ô cạnh nhau / chồng lên nhau (vách tivi, đầu giường)
      const dsKieu = [['tu', 'Tủ tự chia khoang (thẻ Tủ)'], ['kho', 'Mẫu kho Chenfeng']];
      h.push(`<fieldset><legend>Khung không gian (chỗ đặt tủ / mẫu kho)</legend>${P.khung.map((k, j) => { const laKho = k.kieu === 'kho'; return `<div class="pcard${j === selKhung ? ' on' : ''}" data-kj="${j}"><div class="ph"><b>Khung ${esc(k.ten)}</b><button class="x" data-act="k-del" title="Bỏ khung" aria-label="Bỏ khung ${esc(k.ten)}">✕</button></div>
<div class="g g3">${pt(`khung.${j}.ten`, 'Tên (= mã tủ)')}${psel(`khung.${j}.tuong`, 'Tường', dsTuongK(k.tuong), k.tuong)}${pf(`khung.${j}.cach`, 'Cách trái')}</div>
<div class="g g4">${pf(`khung.${j}.rong`, 'Rộng')}${pf(`khung.${j}.cao`, 'Cao')}${pf(`khung.${j}.sau`, 'Sâu (cả cánh)')}${pf(`khung.${j}.z`, 'Đáy (từ sàn)')}</div>
<div class="g g2">${psel(`khung.${j}.kieu`, 'Đặt gì vào khung', dsKieu, laKho ? 'kho' : 'tu')}${laKho ? '' : psel(`khung.${j}.mau`, 'Ruột tủ', dsMau, k.mau)}</div>
${laKho ? theKho(k) : ''}<div class="kinfo"></div>
<div class="frow">${laKho ? (coKho ? '<button class="sec" data-act="k-kho" title="Mở thẻ Kho mẫu để chọn một mẫu trong kho Chenfeng của tài khoản cho khung này">Chọn mẫu kho…</button><button class="sec" data-act="k-ve-kho" title="Dựng mẫu kho đã chọn đúng kích thước khung (rộng × sâu × cao) rồi đặt vào đúng vị trí khung, quay lưng vào tường">Vẽ mẫu vào khung</button>' : '') : `<button class="sec" data-act="k-mo" title="Mở khung này thành tủ ở tab Tủ (kích thước phủ bì = khung) để chia đợt, đặt ngăn kéo">Mở thành tủ</button>${inCF ? '<button class="sec" data-act="k-ve" title="Dựng tủ vừa khung rồi vẽ vào Chenfeng tại đúng vị trí khung">Vẽ tủ vào khung</button>' : ''}`}</div>
<div class="kchia">Chia khung thành <select data-ui="k-chia-n" aria-label="Số ô khi chia khung ${esc(k.ten)}">${[2, 3, 4, 5, 6].map(n => `<option>${n}</option>`).join('')}</select> ô <button class="sec mini" data-act="k-chia" data-v="doc" title="Thay khung này bằng các ô bằng nhau đứng CẠNH NHAU dọc theo tường (trái → phải). Sau đó bấm vào số của từng ô trên mặt đứng để chỉnh — ô kề tự nhận phần bù.">cạnh nhau ▯▯</button><button class="sec mini" data-act="k-chia" data-v="ngang" title="Thay khung này bằng các ô bằng nhau CHỒNG LÊN NHAU (dưới → trên): vd kệ tivi phía dưới + tủ treo phía trên.">chồng lên nhau ▭</button></div></div>`; }).join('')}<div class="frow"><button class="sec" data-act="k-add">+ Thêm khung ở tường đang chọn</button></div></fieldset>`);
      if (P.ghep) {      // (1.36) phòng ghép: chỗ đặt do phòng đích quyết định — không có ô toạ độ
        const Y = nha.phong.find(q => q.id === P.ghep.phong), tY = Y && Y.tuong[P.ghep.tuong] ? Y.tuong[P.ghep.tuong].ten : Ph.tenTuong(P.ghep.tuong), tM = P.tuong[P.ghep.tuong_minh] ? P.tuong[P.ghep.tuong_minh].ten : '';
        h.push(`<fieldset><legend>Điểm đặt phòng trong bản vẽ</legend><p class="hint tt" style="margin:0 0 6px">Ghép vào tường ${esc(tY)} của ${esc(Y ? Y.ten : '?')} (cách ${hien(P.ghep.cach || 0)}) — tường ${esc(tM)} của phòng này áp vào mặt ngoài tường đó; sửa phòng đích thì phòng này dời theo.</p><div class="frow"><button class="sec" data-act="ph-ghep">Sửa ghép…</button></div></fieldset>`);
      } else h.push(`<fieldset><legend>Điểm đặt phòng trong bản vẽ</legend><div class="g g4">${pf('goc.0', 'x đầu trái tường ' + (P.tuong[0] ? P.tuong[0].ten : 'A'))}${pf('goc.1', 'y')}${pf('goc.2', 'z (sàn)')}${pf('huong', 'Hướng tường ' + (P.tuong[0] ? P.tuong[0].ten : 'A') + ' (độ)', 'placeholder="0" title="Tường đầu tiên chạy theo hướng này (độ, ngược kim đồng hồ; 0 = theo trục x). Ghép phòng thì bảng tự tính."')}</div><p class="hint" style="margin:6px 0 0">Toạ độ trong bản vẽ Chenfeng của đầu trái tường đầu tiên, ở cao độ sàn. Vị trí các tủ tính theo điểm này.</p></fieldset>`);
      $('.pform').innerHTML = h.join('');
      paintPhong();
    }
    // Mặt đứng của tường đang chọn — dùng chung cho lần vẽ thường và hình xem trước lúc kéo khung (cùng cỡ thì hình không nhảy)
    const rongHinhP = () => { const w = $('.pview').clientWidth - 14; return w > 120 ? w : (inCF ? 410 : 560); };
    const veMatDung = (H, chon, rong) => { $('.pmd').innerHTML = Ph.matDungSVG(H, selTuong, { rong_px: rong || rongHinhP(), cao_px: 340, chon_khung: chon, sua: true }); };
    function paintPhong() {
      if (!Ph || !phong) return;
      hinh = hinhP(phong);
      const n = hinh.tuong.length;
      const nhieu = nha.phong.length > 1, kn = nhieu ? kiemNhaNay() : { loi: [], luu_y: [], ghi_chu: [] }, nc = nhieu ? (() => { try { return Ph.nguCanh(nha, phong.id).luu_y; } catch (e) { return []; } })() : [];
      renderNha(); veNhaSVG();
      if (typeof selTuong === 'string') { if (!Ph.tuongTheoMa(hinh, selTuong)) selTuong = 0; } else selTuong = clamp(selTuong, 0, Math.max(0, n - 1));      // (1.41.0) mặt vách phòng con: mất mặt thì về tường A
      if (selKhung >= hinh.p.khung.length) selKhung = -1; if (selCon >= ((hinh.p.con || []).length)) selCon = -1;
      const rong = rongHinhP();
      dongSuaDim();
      $('.pmb').innerHTML = Ph.matBangSVG(hinh, { rong_px: rong, cao_px: 400, chon_tuong: selTuong, chon_khung: selKhung, sua: true });
      veMatDung(hinh, selKhung, rong);
      const dsLoi = hinh.loi.concat(kn.loi), dsLuu = hinh.luu_y.concat(nhaBao, nc, kn.luu_y).filter((t, i, a) => a.indexOf(t) === i);
      $('.pmsgs').innerHTML = dsLoi.map(t => `<div class="msg err">${esc(t)}</div>`).concat(dsLuu.map(t => `<div class="msg warn">${esc(t)}</div>`), (hinh.ghi_chu || []).concat(kn.ghi_chu).map(t => `<div class="msg note">${esc(t)}</div>`)).join('');
      $('.psum').innerHTML = Ph.tomTat(hinh).map(t => `<li>${esc(t)}</li>`).join('');
      // tường tự tính: ghi số tính được vào chữ mờ của ô
      $$('.prow').forEach(r => { const i = +r.dataset.ti, inp = r.querySelector(`[data-p="tuong.${i}.dai"]`), tw = hinh.tuong[i]; if (inp && tw) inp.placeholder = tw.tu_tinh && tw.dai > 0 ? 'tự tính: ' + hien(tw.dai) : 'tự tính'; });
      $$('.pcard[data-kj]').forEach(c => {
        const j = +c.dataset.kj, d = Ph.datKhung(hinh, j), q = hinh.p.khung[j];
        c.classList.toggle('on', j === selKhung);
        const info = c.querySelector('.kinfo');
        if (info) info.textContent = d ? `Tường ${d.tuong} · góc trái–trước–dưới của tủ tại ${d.goc.map(hien).join('; ')}${d.xoay ? ` · xoay ${hien(d.xoay)}°` : ''}${q && q.tu_id ? ' · đã vẽ' : ''}` : '';
        const ve = c.querySelector('[data-act="k-ve"]'); if (ve) ve.disabled = busy || hinh.loi.length > 0;
        const vk = c.querySelector('[data-act="k-ve-kho"]'); if (vk) vk.disabled = busy || hinh.loi.length > 0 || !(q && q.kho);
        const ck = c.querySelector('[data-act="k-kho"]'); if (ck) ck.disabled = busy;
      });
      const vp = $('[data-act="p-ve"]'); if (vp) vp.disabled = busy || hinh.loi.length > 0 || kn.loi.length > 0;
      const vn = $('[data-act="p-ve-nha"]'); if (vn) { vn.hidden = !nhieu; vn.disabled = busy || kn.loi.length > 0 || hinh.loi.length > 0; }
      veKpop();
    }
    /* ---- (bản 1.36) CÔNG TRÌNH: hàng chọn công trình + chip phòng, ô ⋯, hộp ghép, mặt bằng cả nhà ---- */
    const kiemNhaNay = () => { try { return Ph.kiemNha(nha); } catch (e) { return { loi: [], luu_y: [], ghi_chu: [] }; } };
    let xoaCho = null, tmrXoa = 0;      // nút xoá bấm HAI lần: lần đầu đổi chữ, 3 giây không bấm lại thì thôi
    let gh = null;                       // hộp ghép đang mở: { dich, tuong, minh, cach } (bản nháp — chưa cất tới khi bấm Ghép)
    function renderNha() {
      const el = $('.nhahang'); if (!el || !nha) return;
      const m = khoNha.muc(), ds = ((m && m.ds) || []).filter(x => x && x.id);
      if (!ds.some(x => x.id === nha.id)) ds.push({ id: nha.id, ten: nha.ten });
      const opt = ds.map(x => `<option value="${esc(x.id)}"${x.id === nha.id ? ' selected' : ''}>${esc(x.id === nha.id ? nha.ten : x.ten)}</option>`).join('') + '<option value="@moi">＋ Công trình mới</option>';
      const chip = nha.phong.map(p => { const le = lechVe(p), dv = !!p.da_ve; return `<button class="pchip${p.id === phong.id ? ' on' : ''}" data-act="ph-chon" data-v="${esc(p.id)}" aria-pressed="${p.id === phong.id}" title="${esc(p.ten)}${le ? ' — đã vẽ nhưng số đo / chỗ ghép đã đổi: vẽ lại' : dv ? ' — đã vẽ vào Chenfeng' : ''}">${le ? '<i class="lech"></i>' : dv ? '<i class="ve"></i>' : ''}${esc(p.ten)}</button>`; }).join('');
      const mo = !$('.nhathem').hidden;
      const h = `<select data-ui="ct" aria-label="Công trình đang làm" title="Công trình (tên khách / địa chỉ) — mỗi công trình một danh sách phòng">${opt}</select>${chip}<button class="pchip" data-act="ph-them" title="Thêm một phòng mẫu vào công trình (đặt bên phải các phòng đang có — ghép vào phòng khác bằng ⋯ → Ghép vào…)" aria-label="Thêm phòng">+</button><button class="sec mini" data-act="nha-them" aria-expanded="${mo}" title="Tên công trình, ghép phòng, xoá phòng / công trình" aria-label="Thêm lựa chọn của công trình">⋯</button>`;
      if (el._h !== h) { el.innerHTML = el._h = h; }
      veNhaThem(); veGhep();
    }
    function veNhaThem() {
      const el = $('.nhathem'); if (!el || el.hidden) return;
      const mot = nha.phong.length < 2, chu = act => (xoaCho === act ? 'Bấm lần nữa để xoá' : act === 'ph-xoa' ? `Xoá ${phong.ten}` : 'Xoá công trình');
      const h = `<label>Tên công trình<input type="text" data-ui="ct-ten" aria-label="Tên công trình" placeholder="Tên khách / địa chỉ"></label>
<div class="frow"><button class="sec" data-act="ph-ghep"${mot ? ' disabled' : ''} title="Đặt phòng này sát một tường của phòng khác — tường chung chỉ vẽ một lần">Ghép vào…</button><button class="sec" data-act="ph-xoa"${mot || busy ? ' disabled' : ''} title="Bỏ phòng đang chọn khỏi công trình (↶ Lùi trả lại được)">${esc(chu('ph-xoa'))}</button><button class="sec" data-act="ct-xoa"${busy ? ' disabled' : ''} title="Bỏ cả công trình này khỏi máy (không lùi được)">${esc(chu('ct-xoa'))}</button></div>`;
      if (el._h !== h) el.innerHTML = el._h = h;
      const inp = el.querySelector('[data-ui="ct-ten"]'); if (inp && sh.activeElement !== inp && inp.value !== nha.ten) inp.value = nha.ten;
    }
    function batXoa(act) {
      if (xoaCho === act) { clearTimeout(tmrXoa); xoaCho = null; veNhaThem(); return true; }
      xoaCho = act; clearTimeout(tmrXoa); tmrXoa = setTimeout(safe(() => { xoaCho = null; veNhaThem(); }), 3000); veNhaThem();
      const b = $(`.nhathem [data-act="${act}"]`); if (b) try { b.focus({ preventScroll: true }); } catch (e) { /* bỏ qua */ }
      return false;
    }
    /** Mặt bằng cả nhà (≥ 2 phòng): bấm phòng = chọn; hộp ghép đang mở thì tường của các phòng khác bấm được = chọn tường đích. */
    function veNhaSVG() {
      const el = $('.pnha'); if (!el) return;
      if (!nha || nha.phong.length < 2) { el.innerHTML = ''; return; }
      let ct = nha, o = { chon: phong.id, cao_px: 180 };
      if (gh) { ct = nhaGhepXem() || nha; o.ghep = phong.id; if (gh.dich) o.dich = { phong: gh.dich, tuong: gh.tuong }; }
      try { el.innerHTML = Ph.matBangNhaSVG(ct, o); } catch (e) { el.innerHTML = ''; }
    }
    /** Công trình xem trước với ghép đang chọn trong hộp (bản sao, chưa cất). */
    function nhaGhepXem() {
      if (!gh || !gh.dich) return null;
      try { const c = chepNha(), p = c.phong.find(q => q.id === phong.id); p.ghep = { phong: gh.dich, tuong: gh.tuong, tuong_minh: gh.minh, cach: gh.cach }; return Ph.datNha(c).ct; } catch (e) { return null; }
    }
    function moGhep() {
      if (nha.phong.length < 2) return setStatus('Công trình mới có một phòng — thêm phòng (+) rồi mới ghép được.');
      const dich = Ph.dichGhep(nha, phong.id);
      if (!dich.length) return setStatus('Không còn phòng nào để ghép vào mà không thành vòng.');
      const g0 = phong.ghep;
      gh = g0 && dich.indexOf(g0.phong) >= 0 ? { dich: g0.phong, tuong: g0.tuong, minh: g0.tuong_minh, cach: g0.cach || 0 } : { dich: dich[0], tuong: 0, minh: 0, cach: 0 };
      $('.pghep').hidden = false; veGhep(); veNhaSVG();
      const el = $('.pghep'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    }
    function dongGhep() { gh = null; const el = $('.pghep'); if (el) { el.hidden = true; el.innerHTML = el._h = ''; } }
    function veGhep() {
      const el = $('.pghep'); if (!el || !gh) return;
      const dich = Ph.dichGhep(nha, phong.id);
      if (dich.indexOf(gh.dich) < 0) gh.dich = dich[0] || '';
      const Y = nha.phong.find(q => q.id === gh.dich);
      if (!Y) { dongGhep(); return; }
      gh.tuong = clamp(gh.tuong, 0, Y.tuong.length - 1); gh.minh = clamp(gh.minh, 0, phong.tuong.length - 1);
      const sel = (ui, ds, cur, nhan) => `<label>${nhan}<select data-ui="${ui}">${ds.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
      const h = `<div class="kph"><b>Ghép ${esc(phong.ten)} vào phòng khác</b><button class="x" data-act="pg-huy" title="Đóng — không ghép" aria-label="Đóng hộp ghép">✕</button></div>
<div class="g g2">${sel('pg-phong', dich.map(id => [id, nha.phong.find(q => q.id === id).ten]), gh.dich, 'Phòng đích')}${sel('pg-tuong', Y.tuong.map((t, i) => [i, 'Tường ' + t.ten]), gh.tuong, 'Tường của phòng đích')}</div>
<div class="g g2">${sel('pg-minh', phong.tuong.map((t, i) => [i, 'Tường ' + t.ten]), gh.minh, 'Tường của phòng này')}<label>Cách<input type="text" inputmode="decimal" data-ui="pg-cach" title="Từ đầu trái tường đích (đứng trong phòng đích nhìn ra) tới đầu phải tường của phòng này; 0 = phẳng đầu"></label></div>
<div class="frow"><button class="sec mini" data-act="pg-canh" data-v="trai" title="Phẳng đầu trái tường đích">Phẳng trái</button><button class="sec mini" data-act="pg-canh" data-v="giua" title="Giữa tường đích">Giữa</button><button class="sec mini" data-act="pg-canh" data-v="phai" title="Phẳng đầu phải tường đích">Phẳng phải</button></div>
<div class="frow"><button class="pri" data-act="pg-ok">Ghép</button>${phong.ghep ? '<button class="sec" data-act="pg-bo" title="Thôi ghép: phòng đứng nguyên chỗ đang đứng, gõ toạ độ được">Bỏ ghép</button>' : ''}</div>
<p class="hint" style="margin:6px 0 0">Bấm một tường trên <b>mặt bằng cả nhà</b> để chọn tường đích. Tường chung chỉ vẽ một lần (dày theo phòng vẽ trước), cửa thông nhập ở một bên là đủ.</p>`;
      if (el._h !== h) el.innerHTML = el._h = h;
      const inp = el.querySelector('[data-ui="pg-cach"]'); if (inp && sh.activeElement !== inp) inp.value = fmt(gh.cach);
      el.hidden = false;
    }
    function ghepXong() {
      if (!gh || !gh.dich) return;
      const Y = nha.phong.find(q => q.id === gh.dich); if (!Y) return dongGhep();
      phong.ghep = { phong: gh.dich, tuong: gh.tuong, tuong_minh: gh.minh, cach: gh.cach };
      dongGhep(); phongStore.save(); renderPhong();
      if (!phong.ghep) return setStatus(`Chưa ghép được — ${nhaBao.join(' ') || 'xem dòng báo dưới mặt bằng.'}`);
      setStatus(`Đã ghép ${phong.ten}: tường ${phong.tuong[phong.ghep.tuong_minh] ? phong.tuong[phong.ghep.tuong_minh].ten : ''} áp vào tường ${Y.tuong[phong.ghep.tuong] ? Y.tuong[phong.ghep.tuong].ten : ''} của ${Y.ten}.`);
    }
    /** Chọn phòng `id` của công trình đang mở. */
    function chonPhong(id) {
      dongBoNha();
      const p = nha.phong.find(q => q.id === id); if (!p || p.id === phong.id) return;
      dongSuaDim(); dongGhep(); datVeMD(false);
      phong = p; nha.chon = id; selTuong = 0; selKhung = -1; kpop = -1; gocKhac.clear();
      phongStore.save({ lui: true }); renderPhong();
      setStatus(`Phòng “${phong.ten}”.`);
    }
    function themPhong() {
      if (!Ph) return;
      dongBoNha(); dongGhep(); dongSuaDim(); datVeMD(false);
      const p = Ph.phongMoi(nha); nha.phong.push(p); phong = p; nha.chon = p.id; selTuong = 0; selKhung = -1; kpop = -1; gocKhac.clear();
      phongStore.save(); renderPhong();
      setStatus(`Đã thêm “${p.ten}” (phòng mẫu, đặt bên phải các phòng đang có). Sửa số đo, rồi ⋯ → Ghép vào… để áp vào tường của phòng khác.`);
    }
    function xoaPhongNay() {
      if (nha.phong.length < 2 || busy) return;
      if (!batXoa('ph-xoa')) return;
      dongBoNha(); dongGhep();
      const ten = phong.ten, ma = phong.id, ghepVao = nha.phong.filter(q => q.ghep && q.ghep.phong === phong.id).map(q => q.ten);
      nha = Ph.xoaPhong(nha, phong.id); phong = nha.phong.find(q => q.id === nha.chon) || nha.phong[0];
      selTuong = 0; selKhung = -1; kpop = -1; gocKhac.clear();
      if (tamTuong && tamTuong.ct === nha.id && tamTuong.phong === ma) tamTuong = null;      // khung tạm nằm trong phòng vừa xoá: không còn gì để bỏ
      phongStore.save({ bo_ve: true }); renderPhong();
      setStatus(`Đã xoá ${ten}${ghepVao.length ? ` — ${ghepVao.join(', ')} thôi ghép, đứng nguyên chỗ` : ''}. ↶ Lùi để lấy lại.`);
    }
    /** Mở công trình `id` (hoặc '@moi' = công trình mới). */
    function moCongTrinh(id) {
      dongBoNha(); dongGhep(); dongSuaDim(); datVeMD(false);
      let c;
      if (id === '@moi') {
        const m = khoNha.muc(), n = ((m && m.ds) || []).length + 1;
        c = Ph.chuanNha({ id: khoNha.idMoi(), ten: `Công trình ${n}`, phong: [Object.assign(Ph.macDinh(), { id: 'P1', ten: 'Phòng 1' })] });
      } else {
        if (id === nha.id) return renderPhong();
        c = khoNha.doc(id);
        if (!c) { khoNha.bo(id); renderPhong(); return setStatus('Công trình đó không đọc được nữa (dữ liệu trong máy hỏng) — đã bỏ khỏi danh sách.'); }
      }
      khoNha.ghi(nha, false);
      nha = Ph.datNha(c).ct; phong = nha.phong.find(q => q.id === nha.chon) || nha.phong[0];
      selTuong = 0; selKhung = -1; kpop = -1; gocKhac.clear();
      khoNha.ghi(nha); phongStore.moc(); phongStore.save({ lui: true });
      renderPhong();
      setStatus(id === '@moi' ? `Đã tạo “${nha.ten}” — đổi tên ở ⋯.` : `Công trình “${nha.ten}” (${nha.phong.length} phòng).`);
    }
    function xoaCongTrinh() {
      if (busy || !batXoa('ct-xoa')) return;
      const ten = nha.ten; khoNha.bo(nha.id);
      const m = khoNha.muc(), con = ((m && m.ds) || []).map(x => x && x.id).filter(Boolean);
      let c = null; for (const id of con) { c = khoNha.doc(id); if (c) break; khoNha.bo(id); }
      if (!c) c = Ph.chuanNha({ id: khoNha.idMoi(), ten: 'Công trình mặc định', phong: [Object.assign(Ph.macDinh(), { id: 'P1' })] });
      nha = Ph.datNha(c).ct; phong = nha.phong.find(q => q.id === nha.chon) || nha.phong[0];
      selTuong = 0; selKhung = -1; kpop = -1; gocKhac.clear(); dongGhep();
      khoNha.ghi(nha); phongStore.moc(); phongStore.save({ lui: true }); renderPhong();
      setStatus(`Đã xoá công trình “${ten}”.`);
    }
    /** Bản 1.12 — gõ số đo ngay trên hình: bấm vào số đo của mặt bằng / mặt đứng → ô nhập hiện đúng chỗ đó; Enter ghi, Esc bỏ. */
    let oSua = null;
    function dongSuaDim() { if (oSua) { const o = oSua; oSua = null; try { o.remove(); } catch (e) { /* đã gỡ */ } } }
    function suaDim(el) {
      if (!phong || !el) return;
      const path = el.dataset.sua, ks = path.split('.'); let host = el.closest('.pmb,.pmd'); if (!host) return;
      dongSuaDim();
      // tường của số đo đang sửa sáng lên trên mặt bằng, mặt đứng đổi sang tường đó (vẽ lại xong mới đặt ô nhập)
      const tw = ks[0] === 'tuong' ? +ks[1] : ((ks[0] === 'mo' || ks[0] === 'can' || ks[0] === 'dn' || ks[0] === 'khung' || (ks[0] === 'con' && ks[2] !== 'cua')) && phong[ks[0]] && phong[ks[0]][+ks[1]] ? phong[ks[0]][+ks[1]].tuong : selTuong);
      if (ks[0] === 'khung') selKhung = +ks[1];
      if (tw !== selTuong && host.classList.contains('pmb')) { selTuong = tw; paintPhong(); el = $(`.pmb [data-sua="${path}"]`); if (!el) return; host = el.closest('.pmb'); }
      const khung = host.parentElement, r = el.getBoundingClientRect(), kr = khung.getBoundingClientRect();
      khung.style.position = 'relative';
      const cu = getP(phong, path), laDai = ks[0] === 'tuong' && ks[2] === 'dai';
      const inp = document.createElement('input');
      inp.type = 'text'; inp.inputMode = 'decimal'; inp.className = 'pdim'; inp.setAttribute('aria-label', 'Sửa số đo'); inp.id = 'mncf-ui-pdim';
      inp.value = cu === 'auto' || cu === undefined || cu === null ? '' : fmt(cu);
      if (laDai) inp.placeholder = 'tự tính';
      const rong = 96;
      inp.style.left = Math.max(2, Math.min(kr.width - rong - 2, r.left - kr.left + r.width / 2 - rong / 2)) + 'px';
      inp.style.top = Math.max(2, r.top - kr.top + r.height / 2 - 15) + 'px';
      inp.style.width = rong + 'px';
      khung.appendChild(inp); oSua = inp;
      let xong = false;
      const ghi = () => {
        if (xong) return; xong = true;
        const t = String(inp.value).trim().replace(',', '.');
        let v;
        if (t === '') { if (!laDai) return dongSuaDim(); v = 'auto'; }
        else { v = Number(t); if (!isFinite(v) || v < 0) { dongSuaDim(); return setStatus('Số đo không hợp lệ — giữ số cũ.'); } }
        dongSuaDim();
        if (v === cu) return;
        if (laDai && v === 'auto') phong.tuong.forEach((w, i) => { if (i !== +ks[1] && w.dai === 'auto') { const tw = hinh && hinh.tuong[i]; w.dai = tw && tw.dai > 0 ? tw.dai : 0; } });      // chỉ một tường tự tính: tường tự tính cũ nhận số đang hiển thị
        // bản 1.19 — sửa RỘNG / CAO của một ô trên mặt đứng: ô kề (chạm mép, cùng hàng / cùng cột) nhận phần bù, tổng không đổi (không hở, không chồng)
        if (ks[0] === 'khung' && (ks[2] === 'rong' || ks[2] === 'cao') && Ph.doiCoKhung) {
          const r = Ph.doiCoKhung(phong, +ks[1], ks[2], v);
          if (!r || r.loi) return setStatus(r && r.loi ? r.loi : 'Số đo không hợp lệ — giữ số cũ.');
          const tenK = phong.khung[+ks[1]].ten;
          phong = r.p; phongStore.save(); renderPhong();
          return setStatus(`Khung ${tenK}: ${ks[2] === 'rong' ? 'rộng' : 'cao'} ${hien(v)}${r.ke ? ` — ô kề ${r.ke} nhận phần bù` : ''}.`);
        }
        setP(phong, path, v); phongStore.save(); renderPhong();
        const tenO = ks[0] === 'con' ? `${(phong.con[+ks[1]] || {}).ten || 'phòng con'} (${ks[2] === 'cua' ? 'rộng cửa' : ks[2] === 'rong' ? 'rộng' : ks[2] === 'sau' ? 'sâu' : 'cách đầu tường'})` : ks[0] === 'khung' ? `khung ${phong.khung[+ks[1]] ? phong.khung[+ks[1]].ten : ''} (${ks[2] === 'sau' ? 'sâu' : ks[2] === 'cach' ? 'cách trái' : ks[2] === 'z' ? 'đáy từ sàn' : ks[2]})` : laDai ? `tường ${phong.tuong[+ks[1]].ten}` : ks[0] === 'mo' ? (ks[2] === 'cach' ? 'khoảng cách tới cửa' : 'rộng cửa') : ks[0] === 'can' ? 'cột / hộp / dầm' : ks[0] === 'dn' ? (ks[2] === 'cach' ? 'cách trái của điểm điện – nước' : ks[2] === 'ra' ? 'khoảng cách từ tường của điểm dưới sàn' : 'cao độ điểm điện – nước') : 'chiều cao';
        setStatus(`Đã sửa ${tenO}: ${v === 'auto' ? 'tự tính' : hien(v)}.`);
      };
      inp.addEventListener('keydown', safe(e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); ghi(); } else if (e.key === 'Escape') { e.preventDefault(); xong = true; dongSuaDim(); } }));
      inp.addEventListener('blur', safe(() => ghi()));
      inp.focus(); inp.select();
    }
    let tmrP = 0; const laterPhong = path => { clearTimeout(tmrP); tmrP = setTimeout(safe(() => { phongStore.save({ go: path || '?' }); paintPhong(); }), 160); };
    function phongInput(t) {
      const path = t.dataset.p, ks = path.split('.'); let v = t.value;
      if (ks[0] === 'tuong' && ks[2] === 're' && v === 'khac') { gocKhac.add(+ks[1]); renderPhong(); const inp = $(`[data-p="${path}"]`); if (inp) { inp.focus(); inp.select(); } return; }
      if (ks[0] === 'tuong' && ks[2] === 'dai' && String(v).trim() === '') v = 'auto';
      if (ks[0] === 'goc' && !Array.isArray(phong.goc)) phong.goc = [0, 0, 0];
      if (ks[0] === 'con' && ks[4] === 'mo_ban') { const [mo, ban] = String(v).split('.'); setP(phong, `con.${ks[1]}.cua.${ks[3]}.mo`, mo); setP(phong, `con.${ks[1]}.cua.${ks[3]}.ban`, ban); phongStore.save(); renderPhong(); return; }      // (1.41.0) chiều mở cửa phụ
      if (ks[0] === 'con' && ks[2] === 'ap' && !v && phong.con[+ks[1]] && phong.con[+ks[1]].ap) { const hc = hinh && hinh.con && hinh.con[+ks[1]]; if (hc) phong.con[+ks[1]].cach = hc.a; }      // thôi áp góc: giữ chỗ đang đứng
      if (ks[2] === 'tuong' && ks[0] === 'khung' && /^PC\d/.test(String(v))) { /* mã mặt vách: giữ chuỗi */ }
      else if (ks[2] === 'tuong' || ks[0] === 'goc' || ks[0] === 'huong') v = parseFloat(String(v).replace(',', '.')) || 0;
      if (ks[0] === 'dn' && ks[2] === 'loai' && Ph.LOAI_DN && Ph.LOAI_DN[v] && phong.dn[+ks[1]]) {
        const d = phong.dn[+ks[1]], cu = Ph.LOAI_DN[d.loai] || {}, moi = Ph.LOAI_DN[v];
        delete d.rong; delete d.cao_o; if (v !== 'khac') delete d.ghi;
        if (!moi.san && (d.cao === undefined || Number(d.cao) === cu.cao)) d.cao = moi.cao;      // cao độ còn là số điền sẵn của loại cũ → theo loại mới; đã gõ số riêng thì giữ
        if (moi.san && (d.ra === undefined || Number(d.ra) === cu.ra)) d.ra = moi.ra;
      }
      setP(phong, path, v);
      if (t.tagName === 'SELECT') { if (ks[0] === 'khung' && ks[2] === 'tuong') { selKhung = +ks[1]; selTuong = v; } if (ks[0] === 'con' && ks[2] === 'tuong') { selCon = +ks[1]; selTuong = v; } phongStore.save(); renderPhong(); }      // đổi tường / loại: tên thẻ, hình đổi theo
      else laterPhong(path);
    }
    const boKhoi = (ds, i) => ds.filter(x => x.tuong !== i).map(x => (x.tuong > i ? Object.assign(x, { tuong: x.tuong - 1 }) : x));
    const rn1 = v => Math.round(v * 10) / 10;
    function phongAct(act, b) {
      phong = Ph.chuanHoa(phong);
      const H = hinhP(phong), tw = Ph.tuongTheoMa(H, selTuong);
      // (1.41.0) cột / dầm / điểm điện – nước chỉ nằm trên tường chính: đang xem mặt vách thì thêm vào tường của phòng con đó
      if ((act === 'c-add' || act === 'd-add') && typeof selTuong === 'string') { const c = tw && tw.vach ? phong.con[tw.vach.con] : null; selTuong = c ? c.tuong : 0; return phongAct(act, b); }
      if (act === 't-add') {
        const moi = { ten: '', dai: 3000, re: 90 }, k = phong.tuong.findIndex(t => t.dai === 'auto');
        if (k >= 0 && k === phong.tuong.length - 1) phong.tuong.splice(k, 0, moi); else phong.tuong.push(moi);      // tường tự tính luôn nằm cuối
        phong.tuong.forEach((t, i) => { if (!t.ten || phong.tuong.filter(x => x.ten === t.ten).length > 1) t.ten = Ph.tenTuong(i); });
        gocKhac.clear();
      } else if (act === 't-del') {
        const i = +b.closest('.prow').dataset.ti;
        if (phong.tuong.length <= 1) return setStatus('Phải giữ lại ít nhất một tường.');
        const mat = phong.mo.concat(phong.can, phong.khung, phong.dn).filter(x => x.tuong === i).length, ten = phong.tuong[i].ten;
        // (vòng soát 1.41.0) tường mang phòng con: bỏ tường là bỏ luôn phòng con + cửa phụ + khung trên mặt vách → bấm HAI lần (3 giây) như ✕ của thẻ phòng con
        const conT = (phong.con || []).filter(c => c.tuong === i), maT = conT.map(c => c.id + '.'), laMV = k => typeof k.tuong === 'string' && maT.some(m => k.tuong.indexOf(m) === 0);
        const kMV = phong.khung.filter(laMV), nCua = conT.reduce((t, c) => t + c.cua.length, 0);
        const keCon = conT.length ? ` cùng phòng con ${conT.map(c => c.ten).join(', ')}${nCua ? ` (${nCua} cửa phụ)` : ''}${kMV.length ? ` và ${kMV.length} khung trên mặt vách` : ''}` : '';
        if (conT.length && xoaTuongCho !== i) {
          xoaTuongCho = i; clearTimeout(tmrXoaTuong); tmrXoaTuong = setTimeout(safe(() => { xoaTuongCho = -1; traNutXoa('t-del'); }), 3000);
          traNutXoa('t-del');
          if (b.dataset.tt) { b.textContent = 'Bấm lần nữa'; b.title = 'Bấm lần nữa để bỏ'; }
          return setStatus(`Bỏ tường ${ten} là bỏ luôn${keCon.replace(/^ cùng/, '')}${kMV.some(k => k.tu_id) ? ' (tủ đã vẽ vẫn ở lại trên bản vẽ Chenfeng)' : ''} — bấm ✕ lần nữa để bỏ.`);
        }
        clearTimeout(tmrXoaTuong); xoaTuongCho = -1;
        if (kMV.length) phong.khung = phong.khung.filter(k => !laMV(k));
        phong.tuong.splice(i, 1); phong.mo = boKhoi(phong.mo, i); phong.can = boKhoi(phong.can, i); phong.khung = boKhoi(phong.khung, i); phong.dn = boKhoi(phong.dn, i);
        if (phong.con) { phong.con = boKhoi(phong.con, i); if (!phong.con.length) delete phong.con; selCon = -1; }      // (1.41.0) phòng con của tường đó đi theo; khung trên mặt vách của nó còn lại → hinhHoc báo "mặt đó không còn"
        gocKhac.clear(); selKhung = -1; setStatus(`Đã bỏ tường ${ten}${mat ? ` cùng ${mat} cửa / dầm cột / điểm điện – nước / khung nằm trên tường đó` : ''}${keCon ? `;${keCon.replace(/^ cùng/, ' bỏ cả')}` : ''}.`);
      } else if (act === 'm-add' && typeof selTuong === 'string') {      // (1.41.0) đang xem mặt vách phòng con → thêm cửa phụ trên mặt đó
        const f = tw && tw.vach, c = f && phong.con[f.con];
        if (!c) return setStatus('Chọn một tường trước.');
        if (c.cua.length >= CUA_CON_MAX) return setStatus(`${c.ten} đã có ${CUA_CON_MAX} cửa — mỗi phòng con tối đa ${CUA_CON_MAX} cửa.`);
        c.cua.push({ mat: f.mat, cach: rn1(Math.max(f.lo, (f.lo + f.hi - 830) / 2)), rong: 830, cao: 2200, be: 0, mo: 'trong', ban: 'trai' }); selCon = f.con;
      } else if (act === 'm-add') phong.mo.push({ tuong: selTuong, loai: 'cua', cach: 100, rong: 900, cao: 2200, be: 0 });
      else if (act === 'm-del') phong.mo.splice(+b.closest('.pcard').dataset.mj, 1);
      else if (act === 'c-add') { const loai = b.dataset.v || 'cot', dam = loai === 'dam'; phong.can.push({ tuong: selTuong, loai, cach: 0, rong: dam && tw ? tw.dai : 300, nho: dam ? 250 : 200, z0: dam ? Math.max(0, phong.cao - 350) : 0, z1: phong.cao }); }
      else if (act === 'c-del') phong.can.splice(+b.closest('.pcard').dataset.cj, 1);
      else if (act === 'd-add') {
        // điểm mới: trên tường đang chọn, cách điểm cùng nhóm vừa thêm 300 (không chồng lên nhau trên hình), cao độ / cách tường điền sẵn theo loại
        const LD = Ph.LOAI_DN, loai = LD[b.dataset.v] ? b.dataset.v : 'o_dien', L = LD[loai], dai = tw && tw.dai > 0 ? tw.dai : 2000;
        const cung = phong.dn.filter(d => d.tuong === selTuong && !!LD[d.loai].san === !!L.san), cuoi = cung[cung.length - 1];
        const d = { tuong: selTuong, loai, cach: Math.round(clamp(cuoi ? cuoi.cach + 300 : Math.min(500, dai / 2), 0, dai)) };
        if (L.san) d.ra = L.ra; else d.cao = L.cao;
        phong.dn.push(d); dnMoi = phong.dn.length - 1;
      } else if (act === 'd-del') phong.dn.splice(+b.closest('.drow').dataset.dj, 1);
      else if (act === 'k-add') {
        // khung mới: phần tường còn trống bên phải các khung đã có trên tường đang chọn
        const da = phong.khung.filter(k => k.tuong === selTuong), tu = da.reduce((m, k) => Math.max(m, k.cach + k.rong), 0), dai = tw ? tw.dai : 2000;
        let ten = 'K' + (phong.khung.length + 1); while (phong.khung.some(k => k.ten === ten)) ten += "'";
        phong.khung.push({ ten, tuong: selTuong, cach: tu < dai - 300 ? tu : 0, z: 0, rong: Math.max(300, tu < dai - 300 ? dai - tu : dai), cao: tw ? tw.cao : phong.cao, sau: 600, mau: '' });
        selKhung = phong.khung.length - 1;
      } else if (act === 'k-del') { phong.khung.splice(+b.closest('[data-kj]').dataset.kj, 1); selKhung = -1; }
      phongStore.save({ bo_ve: act === 'k-del' || act === 't-del' }); renderPhong();      // bỏ khung / tường mang khung đã vẽ tủ: ↶ Lùi vẫn lấy lại được
      if (dnMoi >= 0) { const inp = $(`[data-p="dn.${dnMoi}.cach"]`); dnMoi = -1; if (inp) { inp.focus(); inp.select(); } }      // điểm vừa thêm: con trỏ vào ô "cách trái" để gõ số đo luôn
    }
    let dnMoi = -1;
    /* PHÒNG CON (bản 1.41.0): + Phòng con (tường đang chọn — đang xem mặt vách thì tường của phòng con đó), ✕ thẻ, + Cửa / ✕ cửa. Mỗi lần một bước ↶ Lùi. */
    function conAct(act, b) {
      phong = Ph.chuanHoa(phong);
      const H = hinhP(phong), pcj = b.closest('[data-pcj]'), j = pcj ? +pcj.dataset.pcj : -1;
      if (act === 'pc-add') {
        let i = selTuong;
        if (typeof i === 'string') { const f = Ph.tuongTheoMa(H, i); i = f && f.vach && phong.con[f.vach.con] ? phong.con[f.vach.con].tuong : 0; }
        const w = H.tuong[i]; if (!w || !(w.dai > 0)) return setStatus('Tường đang chọn chưa có chiều dài — gõ chiều dài trước rồi thêm phòng con.');
        const da = new Set((phong.con || []).map(c => c.ten)); let ten = 'WC', n = 2; while (da.has(ten)) ten = `WC ${n++}`;
        const R = 1500, S = 1800, L = w.dai, loi0 = H.loi.length;
        // chỗ mặc định: áp góc đầu nếu góc vuông và vừa; không thì áp góc cuối; không thì giữa tường
        const thu = [{ ap: 'dau' }, { ap: 'cuoi' }, { cach: Math.max(100, Math.round((L - R) / 2)) }];
        const dung = o => { const c = Object.assign({ ten, tuong: i, rong: R, sau: S, day: 100, cua: [] }, o), p2 = Ph.chuanHoa(Object.assign({}, phong, { con: (phong.con || []).concat([c]) })), H2 = hinhP(p2), hc = H2.con[H2.con.length - 1];
          // một cửa 830 × 2200 giữa mặt trước; mặt trước hẹp hơn 830 + 2·50 thì sang mặt trái / phải
          const f = hc.mat.truoc && hc.R >= 930 ? hc.mat.truoc : hc.mat.trai || hc.mat.phai || hc.mat.truoc, lo = f.vach.lo, hi = f.vach.hi;
          c.cua = [{ mat: f.vach.mat, cach: rn1(Math.max(lo, (lo + hi - 830) / 2)), rong: Math.min(830, hi - lo), cao: 2200, be: 0, mo: 'trong', ban: 'trai' }];
          const p3 = Ph.chuanHoa(Object.assign({}, phong, { con: (phong.con || []).concat([c]) })); return { p: p3, loi: hinhP(p3).loi.length };
        };
        const ds = thu.map(dung), tot = ds.find(x => x.loi <= loi0) || ds[ds.length - 1];
        phong = tot.p; selCon = phong.con.length - 1; selTuong = i;
        phongStore.save(); renderPhong();
        const c = phong.con[selCon], card = $(`.pcard[data-pcj="${selCon}"]`); if (card && card.scrollIntoView) card.scrollIntoView({ block: 'nearest' });
        return setStatus(`Đã thêm ${c.ten} ${c.ap === 'dau' ? 'áp góc đầu' : c.ap === 'cuoi' ? 'áp góc cuối' : `cách đầu ${hien(c.cach)}`} tường ${w.ten}: lòng ${hien(c.rong)} × ${hien(c.sau)}, vách ${hien(c.day)}, một cửa ${hien(c.cua[0].rong)} × ${hien(c.cua[0].cao)} — sửa số ở thẻ phòng con.`);
      }
      const c = phong.con && phong.con[j]; if (!c) return;
      if (act === 'pc-del') {
        const ks = conKhung(j), daVe = ks.some(k => k.tu_id);
        if (ks.length && xoaConCho !== j) {      // có khung trên mặt vách: bấm HAI lần (3 giây)
          // (vòng soát) hết 3 giây chỉ trả chữ / title của ĐÚNG nút đó — dựng lại cả form là ô người dùng đang gõ mất tiêu điểm + mất phím
          xoaConCho = j; clearTimeout(tmrXoaCon); tmrXoaCon = setTimeout(safe(() => { xoaConCho = -1; traNutXoa('pc-del'); }), 3000); renderPhong();
          const nb = $(`.pcard[data-pcj="${j}"] [data-act="pc-del"]`); if (nb) try { nb.focus({ preventScroll: true }); } catch (e) { /* bỏ qua */ }
          return setStatus(`Bỏ ${c.ten} là bỏ luôn ${ks.length} khung trên mặt vách của nó${daVe ? ' (tủ đã vẽ vẫn ở lại trên bản vẽ Chenfeng)' : ''} — bấm ✕ lần nữa để bỏ.`);
        }
        clearTimeout(tmrXoaCon); xoaConCho = -1;
        const ma = c.id + '.';
        phong.khung = phong.khung.filter(k => !(typeof k.tuong === 'string' && k.tuong.indexOf(ma) === 0));
        phong.con.splice(j, 1); if (!phong.con.length) delete phong.con;
        if (typeof selTuong === 'string' && selTuong.indexOf(ma) === 0) selTuong = c.tuong;
        selCon = -1; selKhung = -1;
        phongStore.save({ bo_ve: daVe }); renderPhong();
        return setStatus(`Đã bỏ ${c.ten}${ks.length ? ` cùng ${ks.length} khung trên mặt vách` : ''}.`);
      }
      if (act === 'pc-cua-add') {
        if (c.cua.length >= CUA_CON_MAX) return setStatus(`${c.ten} đã có ${CUA_CON_MAX} cửa — mỗi phòng con tối đa ${CUA_CON_MAX} cửa.`);      // (vòng soát) chuanHoa cắt cửa thứ 7 lặng lẽ
        const hc = H.con && H.con[j], f = hc && (hc.mat.truoc && hc.R >= 930 ? hc.mat.truoc : hc.mat.trai || hc.mat.phai || hc.mat.truoc);
        if (!f) return;
        c.cua.push({ mat: f.vach.mat, cach: rn1(Math.max(f.vach.lo, (f.vach.lo + f.vach.hi - 830) / 2)), rong: 830, cao: 2200, be: 0, mo: 'trong', ban: 'trai' });
      } else if (act === 'pc-cua-del') { const k = +b.closest('[data-pck]').dataset.pck; c.cua.splice(k, 1); }
      selCon = j; phongStore.save(); renderPhong();
    }
    /** Khung → tủ vừa khung, mở ở tab Tủ. Trả về vị trí đặt {goc, xoay, tuong} hoặc null. */
    function moKhung(j, tc) {
      phong = Ph.chuanHoa(phong); hinh = hinhP(phong);
      let q = hinh.p.khung[j]; if (!q) return null;
      if (tc && tc.giu_ruot) q = Object.assign({}, q, { giu_ruot: true });      // đặt tủ theo tường: giữ cách chia khoang đang mở trong bảng
      if (!(q.rong > 0 && q.cao > 0 && q.sau > 0)) { setStatus(`Khung ${q.ten} chưa đủ rộng / cao / sâu.`); return null; }
      // khung treo (đáy cao hơn sàn) thì tủ không có chân; mở lại một khung đứng sàn thì trả chân về số trước đó
      if (q.z > 0.5) { if (spec.chan && spec.chan.cao > 0) chanSan = spec.chan.cao; } else if (chanSan > 0 && spec.chan && !(spec.chan.cao > 0)) spec.chan = Object.assign({}, spec.chan, { cao: chanSan });
      const r = Ph.tuChoKhung(Core, spec, q, hinh.p.ten, hinh, j), d = Ph.datKhung(hinh, j);
      spec = r.spec; noi = null; selKhung = j; khungCho = d ? { j, d, ct: nha.id, phong: phong.id } : null; nhoKhauCho(); renderAll();
      const ua = $('[data-ui="useAt"]');
      if (ua && d) dienO(d);
      return { d, q, ghi: r.ghi_chu };
    }
    let chanSan = 0;          // cao chân tủ trước khi mở một khung treo (khung treo đặt chân = 0)
    // (bản 1.28) khấu cột là của CHỖ ĐẶT (cột của phòng ở đúng chỗ đó): không có chỗ đặt nào đang giữ thì tủ mới không mang khấu của chỗ cũ
    const coKhauCot = q => !!q && ((q.trai && q.trai.rong > 0) || (q.phai && q.phai.rong > 0) || (Array.isArray(q.giua) && q.giua.some(c => c && c.rong > 0)));
    const khongKhau = ho => ({ trai: { rong: 0, sau: 0 }, phai: { rong: 0, sau: 0 }, giua: [], ho: ho >= 0 ? ho : Core.DEFAULT_SPEC.khau.ho });
    // khấu cột do LẦN ĐẶT TỦ tự sinh (theo cột của phòng ở chỗ đó) — nhớ nguyên văn để phân biệt với khấu người dùng gõ tay: chỉ khấu tự sinh mới bị bỏ khi tủ sang chỗ khác
    let khauCho = null;
    const nhoKhauCho = () => { khauCho = coKhauCot(spec.khau) ? JSON.stringify(spec.khau) : null; };
    const khauCuaChoCu = () => coKhauCot(spec.khau) && khauCho !== null && JSON.stringify(spec.khau) === khauCho;
    // bỏ chỗ đặt đang giữ; ô "Đặt tại toạ độ" đang mang đúng góc của chỗ đó (bảng tự điền) thì bỏ chọn luôn — không thì lần Vẽ sau dựng tủ mới chồng lên chỗ cũ
    function boChoDat() {
      const k = khungCho; khungCho = null; capHinh();
      const ua = $('[data-ui="useAt"]');
      if (k && k.d && ua && ua.checked && khopCho(docO(), k)) ua.checked = false; capNoi();
    }
    let khungCho = null;      // khung vừa mở thành tủ: vẽ đúng toạ độ khung thì tự xoay theo tường và ghi "đã vẽ" cho khung
    // Bản 1.23: phòng nhớ lần vẽ gần nhất của nó (phong.da_ve — đi theo phòng, lưu cùng phòng) → bấm "Vẽ phòng" lần nữa là CẬP NHẬT: cái gì đã có đúng chỗ thì giữ,
    // phần của lần vẽ trước không còn đúng thì bỏ, chỉ vẽ phần còn thiếu. Không còn cảnh "Chenfeng chỉ vẽ được 0/4 tường" khi phòng đã có sẵn.
    // (bản 1.36) daVeTruoc = { "<công trình>:<phòng>": { ct, phong, da_ve | null } } — lần vẽ cả nhà đổi bản ghi của nhiều phòng, Hoàn tác trả lại tất cả
    let daVeTruoc = null, veLaCapNhat = false;      // bản ghi trước lần vẽ vừa rồi — "Hoàn tác phòng" trả lại; lần vẽ vừa rồi là cập nhật một phòng đã có (để nói cho đúng khi hoàn tác)
    const kePhong = o => [o.tuong ? `${o.tuong} tường` : '', o.vach ? `${o.vach} vách phòng con` : '', o.mo ? `${o.mo} cửa / ô trống` : '', o.cot ? `${o.cot} cột / hộp` : '', o.dam ? `${o.dam} dầm` : ''].filter(Boolean).join(', ');
    const tongPhong = o => (o ? (o.tuong || 0) + (o.vach || 0) + (o.mo || 0) + (o.cot || 0) + (o.dam || 0) : 0);
    const laCapNhat = r => !!(tongPhong(r.giu) || tongPhong(r.bo) || tongPhong(r.trung) || (r.bo && r.bo.dn));
    /**
     * Vẽ MỘT phòng của công trình đang mở (theo mã) vào Chenfeng, ghi bản ghi lần vẽ vào ĐÚNG phòng đó (người dùng đổi phòng giữa chừng vẫn ghi đúng).
     * o = { boChong, luot (lượt vẽ cả nhà — gộp Hoàn tác), truoc (bảng daVeTruoc đang gom) }
     */
    async function veMotPhong(id, o) {
      o = o || {};
      const ctId = nha.id, p0 = nha.phong.find(q => q.id === id); if (!p0) return null;
      const H = hinhP(p0), ma = `${ctId}:${id}`, L = Drv.lastRoom;
      // bản ghi lần vẽ trước: của chính phòng này; phòng chưa có thì lấy lần vẽ phòng gần nhất của trang — trừ khi lần đó là của PHÒNG KHÁC (bản 1.36)
      const cu = p0.da_ve || (L && L.da_ve && (!L.phong || L.phong === ma) ? L.da_ve : null) || null;
      let r;
      try { r = await Drv.drawRoom(H, { day_tuong: H.p.day, onStatus: setStatus, dien_nuoc: Ph.dienNuocDXF ? Ph.dienNuocDXF(H) : null, da_ve: cu, bo_chong: !!o.boChong, khac: Ph.khacDaVe(nha, id), phong: ma, gop: o.luot || undefined, ten: H.p.ten }); }
      catch (e) { r = { ok: false, errors: [String(e && e.message || e)], warnings: [], dem: { tuong: 0, mo: 0, cot: 0, dam: 0 } }; }
      const chan = r.giai_doan === 'chan';
      if (r.da_ve && !chan && (!r.khong_doi || (r.ok && !p0.da_ve))) {      // phòng đã có sẵn đúng chỗ mà chưa có bản ghi (vẽ từ bản trước): cũng ghi nhận để lần sau cập nhật được
        suaPhong({ ct: ctId, phong: id }, p => {
          if (!r.khong_doi && o.truoc && !(ma in o.truoc)) o.truoc[ma] = { ct: ctId, phong: id, da_ve: p.da_ve ? clone(p.da_ve) : null };
          p.da_ve = r.da_ve;
        });
      }
      return r;
    }
    const phongLech = id => nha.phong.filter(q => q.id !== id && lechVe(q)).map(q => q.ten);
    async function vePhong(boChong) {
      if (!Drv || busy) return;
      if (!Drv.available()) return setStatus('Không thấy bản vẽ Chenfeng trong trang này.');
      dongBoNha(); hinh = hinhP(phong);
      if (hinh.loi.length) return setStatus('Phòng còn lỗi (ô đỏ dưới mặt bằng) — sửa xong rồi vẽ.');
      if (nha.phong.length > 1 && kiemNhaNay().loi.length) return setStatus('Công trình còn lỗi (lòng hai phòng chồng nhau) — sửa xong rồi vẽ.');
      busy = true; paintPhong();
      const truoc = {}, r = await veMotPhong(phong.id, { boChong, truoc });
      busy = false;
      const chan = r.giai_doan === 'chan';
      if (!r.khong_doi && Object.keys(truoc).length) { daVeTruoc = truoc; veLaCapNhat = laCapNhat(r); }
      const d = r.dem || {}, h = [];
      if (chan) h.push(`<div class="msg err">${esc((r.errors || [])[0] || '')}</div><div class="frow" style="margin:0 0 8px"><button class="sec" data-act="p-ve-bo" title="Bỏ các tường cũ nằm trong lòng / nằm chồng lên phòng sắp vẽ (cùng cột, dầm cũ không khớp), rồi vẽ phòng theo số đang điền. Một lần Hoàn tác phòng trả lại tất cả.">Bỏ ${r.can_hoi ? r.can_hoi.trong + r.can_hoi.chong : ''} tường cũ nằm vướng rồi vẽ phòng</button></div>`);
      else if (r.ok && r.khong_doi && r.dung) h.push(`<div class="msg warn">Chưa vẽ thêm được gì — trên bản vẽ mới có ${kePhong(d)}${d.dn ? `, ${d.dn} dấu điện – nước` : ''}; phần còn lại xem dòng báo bên dưới.</div>`);      // (bản 1.26.1) Chenfeng không trả lời lệnh: đừng nói "đã có đủ"
      else if (r.ok && r.khong_doi) h.push(`<div class="msg ok">Phòng này đã có đủ trên bản vẽ (${kePhong(d)}${d.dn ? `, ${d.dn} dấu điện – nước` : ''}) — không vẽ chồng. Sửa số đo rồi bấm lại thì bảng chỉ vẽ phần thay đổi.</div>`);
      else if (r.ok && laCapNhat(r)) {
        const boDn = !!(r.bo && r.bo.dn), themDn = (r.them && r.them.dn) || 0;
        const ph = [tongPhong(r.them) ? 'vẽ thêm ' + kePhong(r.them) : '', tongPhong(r.bo) ? `bỏ ${kePhong(r.bo)} ${boChong ? 'cũ nằm vướng' : 'của lần vẽ trước'}` : '',
          tongPhong(r.trung) ? `dọn ${kePhong(r.trung)} vẽ trùng (thừa do bấm vẽ nhiều lần ở bản trước)` : '', tongPhong(r.giu) ? 'giữ nguyên ' + kePhong(r.giu) : '',
          themDn ? `${boDn ? 'đánh lại' : 'đánh'} ${themDn} dấu điện – nước` : (boDn ? 'bỏ dấu điện – nước cũ' : '')].filter(Boolean);
        h.push(`<div class="msg ok">Đã cập nhật phòng: ${ph.join('; ')}. Bấm “Hoàn tác phòng” để về như trước lần cập nhật này.</div>`);
      }
      else if (r.ok) h.push(`<div class="msg ok">Đã vẽ phòng: ${d.tuong} tường${d.vach ? `, ${d.vach} vách phòng con` : ''}${d.mo ? `, ${d.mo} cửa / ô trống` : ''}${d.cot ? `, ${d.cot} cột / hộp` : ''}${d.dam ? `, ${d.dam} dầm` : ''}${d.dn ? `, ${d.dn} dấu điện – nước (nét + nhãn trên mặt tường / trên sàn)` : ''}. Sửa tiếp bằng các lệnh ở thẻ House Design của Chenfeng.</div>`);
      else h.push(`<div class="msg err">Chưa vẽ xong phòng.${tongPhong(r.bo) ? ` Đã bỏ ${kePhong(r.bo)} của lần vẽ trước mà chưa vẽ lại — bấm “Hoàn tác phòng” để lấy lại, hoặc bấm vẽ lại khi Chenfeng rảnh.` : ''}</div>`);      // (vòng soát 1.41.0) bước 0 đã xoá phần cũ rồi lệnh mới hỏng
      if (!chan) (r.errors || []).forEach(t => h.push(`<div class="msg err">${esc(t)}</div>`));
      (r.warnings || []).forEach(t => h.push(`<div class="msg warn">${esc(t)}</div>`));
      // (1.36) phòng khác đã vẽ mà nay lệch (phòng đích của nó vừa đổi số đo / dời): nhắc vẽ lại cả nhà
      if (!chan && nha.phong.length > 1) { const le = phongLech(phong.id); if (le.length) h.push(`<div class="msg warn" data-ui="p-lech">${esc(le.join(', '))} đã vẽ nhưng nay lệch tường chung / chỗ ghép — bấm “Cả nhà” để vẽ lại.</div>`); }
      if (!chan && d.tuong > 0 && coNhin) h.push('<div class="frow" style="margin:0 0 8px"><button class="sec" data-act="xem3d" title="Phòng vẽ vào Chenfeng là khối 3D: xoay góc nhìn của Chenfeng sang 3D (nhìn từ góc tây nam) và thu phóng vừa bản vẽ">Xem 3D</button><button class="sec" data-act="xemtren" title="Đưa góc nhìn của Chenfeng về nhìn từ trên (mặt bằng)">Nhìn từ trên</button></div>');      // (bản 1.27)
      $('.pkq').innerHTML = h.join('');
      const ht = $('[data-act="p-hoantac"]'); if (ht && !chan && !r.khong_doi) ht.disabled = !(r.so_buoc_hoan_tac > 0);
      renderPhong(); setStatus(chan ? 'Chưa vẽ — có tường cũ nằm trong lòng phòng sắp vẽ, xem ô báo dưới mặt bằng.' : r.ok && !r.dung ? (r.khong_doi ? 'Phòng đã có đủ trên bản vẽ — không vẽ chồng.' : 'Đã vẽ phòng vào Chenfeng.') : 'Vẽ phòng chưa xong — xem ô báo dưới mặt bằng.');
      if (r.ok && !r.khong_doi) Drv.zoom();
      return r;
    }
    /**
     * (bản 1.36) VẼ CẢ NHÀ: lần lượt mọi phòng theo thứ tự ghép (phòng gốc trước — phòng vẽ trước làm chủ tường chung), mỗi phòng một lần drawRoom gộp chung một lần Hoàn tác.
     * Dừng ở phòng đầu tiên Chenfeng không nhận lệnh / có tường cũ vướng / lỗi tường — không gửi lệnh nào cho các phòng sau (như quy tắc "Lệnh phòng khi Chenfeng chờ máy chủ").
     */
    async function vePhongNha() {
      if (!Drv || busy) return;
      if (!Drv.available()) return setStatus('Không thấy bản vẽ Chenfeng trong trang này.');
      dongBoNha();
      if (nha.phong.length < 2) return vePhong(false);
      const kn = kiemNhaNay(), hong = nha.phong.filter(p => hinhP(p).loi.length).map(p => p.ten);
      if (kn.loi.length || hong.length) return setStatus(`Chưa vẽ cả nhà — ${kn.loi[0] || `${hong.join(', ')} còn lỗi số đo`}.`);
      busy = true; paintPhong();
      const thu = Ph.thuTu(nha), luot = 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), truoc = {}, ds = [];
      let dung = null, soBuoc = 0, coDoi = false, capNhat = false;
      for (const id of thu) {
        const p = nha.phong.find(q => q.id === id); if (!p) continue;
        setStatus(`Đang vẽ ${p.ten} (${ds.length + 1}/${thu.length})…`);
        const r = await veMotPhong(id, { luot, truoc });
        if (!r) continue;
        ds.push({ id, ten: p.ten, r });
        if (!r.khong_doi) { coDoi = true; if (laCapNhat(r)) capNhat = true; }
        if (r.so_buoc_hoan_tac > 0) soBuoc += r.so_buoc_hoan_tac;
        if (r.giai_doan === 'chan' || r.dung || !r.ok) { dung = { id, ten: p.ten, r }; break; }
      }
      busy = false;
      if (coDoi && Object.keys(truoc).length) { daVeTruoc = truoc; veLaCapNhat = capNhat; }
      const h = [], kq = x => { const r = x.r, d = r.dem || {}; return r.giai_doan === 'chan' ? 'chưa vẽ — có tường cũ nằm vướng' : !r.ok ? 'chưa vẽ xong' : r.khong_doi ? (r.dung ? `chưa vẽ thêm được (đang có ${kePhong(d)})` : `đã có đủ (${kePhong(d)})`) : laCapNhat(r) ? `cập nhật${tongPhong(r.them) ? ': vẽ thêm ' + kePhong(r.them) : ''}` : `đã vẽ ${kePhong(d)}`; };
      const conLai = thu.slice(ds.length).map(id => (nha.phong.find(q => q.id === id) || {}).ten).filter(Boolean);
      h.push(`<div class="msg ${dung ? 'err' : 'ok'}">${dung ? `Dừng ở ${esc(dung.ten)} — ${conLai.length ? `chưa gửi lệnh nào cho ${esc(conLai.join(', '))}` : 'các phòng trước đó giữ nguyên'}.` : coDoi ? `Đã vẽ cả nhà (${ds.length} phòng) — tường chung vẽ một lần.` : `Cả nhà đã có đủ trên bản vẽ (${ds.length} phòng) — không vẽ chồng.`}</div>`);
      h.push(`<ul class="sum">${ds.map(x => `<li><b>${esc(x.ten)}</b>: ${esc(kq(x))}</li>`).concat(conLai.map(t => `<li><b>${esc(t)}</b>: chưa vẽ</li>`)).join('')}</ul>`);
      if (dung) {
        const r = dung.r;
        if (r.giai_doan === 'chan') h.push(`<div class="msg err">${esc((r.errors || [])[0] || '')}</div><div class="frow" style="margin:0 0 8px"><button class="sec" data-act="p-ve-bo" title="Chọn phòng đó rồi bỏ các tường cũ nằm vướng, vẽ lại">Mở ${esc(dung.ten)} để bỏ tường cũ vướng</button></div>`);
        else (r.errors || []).forEach(t => h.push(`<div class="msg err">${esc(t)}</div>`));
      }
      ds.forEach(x => (x.r.warnings || []).forEach(t => h.push(`<div class="msg warn">${esc(x.ten)}: ${esc(t)}</div>`)));
      if (dung && dung.id !== phong.id && dung.r.giai_doan === 'chan') chonPhong(dung.id);
      $('.pkq').innerHTML = h.join('');
      const ht = $('[data-act="p-hoantac"]'); if (ht && coDoi) ht.disabled = !(soBuoc > 0);
      renderPhong();
      setStatus(dung ? `Vẽ cả nhà dừng ở ${dung.ten} — xem ô báo dưới mặt bằng.` : coDoi ? `Đã vẽ cả nhà (${ds.length} phòng) vào Chenfeng.` : 'Cả nhà đã có đủ trên bản vẽ — không vẽ chồng.');
      if (coDoi && !dung) Drv.zoom();
      return { ok: !dung, ds, dung };
    }
    // sau khi vẽ tủ đúng vị trí một khung / một hình: ghi kết quả đặt + xoay vào báo cáo, ghi nhớ khung đã vẽ
    function ghiKhung(rep, k) {
      const d = k.d;
      if (d.xoay) {
        const kq = rep.goc_cf ? (rep.dat || { ok: false, reason: 'tủ chưa được đưa về chỗ đặt' }) : (rep.xoay_kq || { ok: false, reason: 'lệnh xoay không chạy' });
        rep.xoay = { do: d.xoay, tuong: d.tuong, goc: d.goc, ok: !!kq.ok, reason: kq.reason || '', hinh: k.hinh ? (k.hinh.nguon || true) : false };
      }
      if (rep.id && k.j >= 0) suaPhong(k.phong ? k : { phong: phong.id }, p => { if (!p.khung[k.j]) return false; p.khung[k.j].tu_id = rep.id; });      // (1.36) ghi theo MÃ phòng: người dùng đổi phòng / công trình trong lúc vẽ vẫn ghi đúng khung
    }
    async function veKhung(j) {
      if (busy) return;
      if (hinh && hinh.loi.length) return setStatus('Phòng còn lỗi (ô đỏ dưới mặt bằng) — sửa xong rồi vẽ.');
      const m = moKhung(j); if (!m) return;
      if (model && model.errors.length) { switchTab('tu'); return setStatus(`Tủ vừa khung ${m.q.ten} còn lỗi — sửa ở tab Tủ rồi bấm “Vẽ vào Chenfeng”.`); }
      await draw({ corner: m.d.goc });
      paintPhong();
    }
    /* ---- bản 1.19: CHIA Ô, KÉO VẼ KHUNG TRÊN MẶT ĐỨNG ---- */
    function chiaO(j, n, chieu) {
      phong = Ph.chuanHoa(phong);
      const q = phong.khung[j]; if (!q) return;
      const r = Ph.chiaKhung(phong, j, n, chieu);
      if (!r) return setStatus(`Khung ${q.ten} quá nhỏ để chia thành ${n} ô (mỗi ô phải từ 50 trở lên).`);
      phong = r.p; selKhung = r.tu; selTuong = phong.khung[r.tu].tuong; phongStore.save(); renderPhong();
      setStatus(`Đã chia khung ${q.ten} thành ${n} ô ${chieu === 'ngang' ? 'chồng lên nhau (từ dưới lên)' : 'cạnh nhau (từ trái sang)'}: ${phong.khung.slice(r.tu, r.den + 1).map(k => k.ten).join(', ')}. Bấm vào số của từng ô trên mặt đứng để chỉnh — ô kề tự nhận phần bù.`);
    }
    // Kéo chuột trên mặt đứng của tường đang chọn → khung mới đúng chỗ kéo. Toạ độ: s = dọc tường từ đầu trái, z = cao từ sàn (mm); số bắt chẵn 10,
    // góc khung bám mép tường / sàn / trần / cửa / cột / khung sẵn có (mốc = Ph.mocKhung) trong tầm ≈ 8 px màn hình, có vạch báo chỗ bám; giữ Alt = không bắt.
    let veMD = false, keoMD = null;
    const pmd = $('.pmd');
    const NS_SVG = 'http://www.w3.org/2000/svg';
    function datVeMD(on) {
      veMD = !!on && !!pmd; keoMD = null;
      if (pmd) { pmd.classList.toggle('ve', veMD); datConTro(''); vachBat(null, null); }
      const b = $('[data-act="k-ve-md"]'); if (b) b.setAttribute('aria-pressed', veMD ? 'true' : 'false');
    }
    const diemMD = e => {
      const sv = pmd && pmd.querySelector('svg'), w = tuongMa(selTuong); if (!sv || !w || !(w.dai > 0)) return null;
      let m = null; try { m = sv.getScreenCTM(); } catch (er) { m = null; } if (!m) return null;
      const p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(m.inverse()), C = w.cao || hinh.p.cao || 2700;
      return { sv, s: q.x, z: C - q.y, L: w.dai, C };
    };
    const tiLeMD = () => { const sv = pmd && pmd.querySelector('svg'); let m = null; try { m = sv && sv.getScreenCTM(); } catch (er) { m = null; } return m && m.a > 0 ? m.a : 0; };      // px màn hình cho 1 mm của hình
    const tamBat = tl => (tl > 0 ? clamp(8 / tl, 30, 120) : 30);      // tầm bắt điểm ≈ 8 px trên màn hình (hình thu nhỏ thì tính ra mm lớn hơn), không dưới 30, không quá 120
    const batMD = (v, moc, max, tam) => { v = clamp(v, 0, max); let gan = null; if (tam > 0) for (const m of moc) if (Math.abs(v - m) <= tam && (gan === null || Math.abs(v - m) < Math.abs(v - gan))) gan = m; return gan === null ? [Math.round(v / 10) * 10, null] : [gan, gan]; };
    // VẠCH BẮT ĐIỂM (lớp .kbat): vạch dọc tại mốc dọc tường đã bám, vạch ngang tại cao độ đã bám. Vẽ lại hình thì vạch tự mất.
    function vachBat(bs, bz) {
      const sv = pmd && pmd.querySelector('svg'), w = tuongMa(selTuong); if (!sv) return;
      sv.querySelectorAll('.kbat').forEach(x => x.remove());
      if (!w || (bs === null && bz === null)) return;
      const L = w.dai, C = w.cao || hinh.p.cao || 2700, lon = Math.max(L, C), ria = lon * 0.05, net = lon / 280;
      const ve = (x1, y1, x2, y2) => { const l = document.createElementNS(NS_SVG, 'line'); for (const [k, v] of [['class', 'kbat'], ['x1', x1], ['y1', y1], ['x2', x2], ['y2', y2], ['stroke', '#d6336c'], ['stroke-width', net], ['stroke-dasharray', `${net * 4} ${net * 2.5}`], ['pointer-events', 'none']]) l.setAttribute(k, String(v)); sv.appendChild(l); };
      if (bs !== null) ve(bs, -ria, bs, C + ria);
      if (bz !== null) ve(-ria, C - bz, L + ria, C - bz);
    }
    const chuBat = (bs, bz, L, C) => { const t = []; if (bs !== null) t.push(bs < 0.05 ? 'đầu tường' : Math.abs(bs - L) < 0.05 ? 'cuối tường' : 'mép ' + hien(bs)); if (bz !== null) t.push(bz < 0.05 ? 'sàn' : Math.abs(bz - C) < 0.05 ? 'trần' : 'cao độ +' + hien(bz)); return t.length ? ' · bắt điểm: ' + t.join(' + ') : ''; };

    /* ---- bản 1.25: KÉO KHUNG ĐÃ CÓ trên mặt đứng — nắm thân để dời, nắm mép / góc để đổi cỡ (anh Thanh 05/10/2026 08:19: "vẽ khung nhưng không move được").
     * Chỗ mới của khung do hàm thuần Ph.keoKhung tính; ở đây chỉ dò chỗ nắm, vẽ hình xem trước (phòng CHƯA đổi cho tới khi nhả chuột) rồi ghi kết quả. ---- */
    let keoK = null, keoXong = 0;
    const CON_TRO = ['kc-ew', 'kc-ns', 'kc-nwse', 'kc-nesw', 'kc-move'];
    function datConTro(c) { if (pmd) for (const k of CON_TRO) pmd.classList.toggle(k, k === c); }
    // Con trỏ đang ở khung nào, chỗ nào của khung: sát mép (trong 7 px, không quá 1/3 cạnh) = nắm mép đó, còn lại = nắm thân. Khung vẽ sau nằm trên, như trên hình.
    const noiNam = (d, tl) => {
      if (!d || !(tl > 0) || !hinh) return null;
      const ds = (hinh.khung || []).filter(q => q.tuong === selTuong && q.rong > 0 && q.cao > 0);
      let q = null;
      for (const e of [0, 3 / tl]) { for (let i = ds.length - 1; i >= 0 && !q; i--) { const k = ds[i]; if (d.s >= k.cach - e && d.s <= k.cach + k.rong + e && d.z >= k.z - e && d.z <= k.z + k.cao + e) q = k; } if (q) break; }
      if (!q) return null;
      const vx = Math.min(7 / tl, q.rong / 3), vz = Math.min(7 / tl, q.cao / 3);
      return { j: q.j, trai: d.s - q.cach <= vx, phai: q.cach + q.rong - d.s <= vx, duoi: d.z - q.z <= vz, tren: q.z + q.cao - d.z <= vz };
    };
    // hình có trục y hướng xuống: góc trên – trái / dưới – phải là chéo "\", góc trên – phải / dưới – trái là chéo "/"
    const conTroCua = n => (!n ? '' : (n.trai && n.tren) || (n.phai && n.duoi) ? 'kc-nwse' : (n.phai && n.tren) || (n.trai && n.duoi) ? 'kc-nesw' : n.trai || n.phai ? 'kc-ew' : n.duoi || n.tren ? 'kc-ns' : 'kc-move');
    const apKeo = (p, j, r) => { const q = p.khung[j]; if (!q) return; q.cach = r.cach; q.z = r.z; q.rong = r.rong; q.cao = r.cao; for (const n of r.ke || []) { const x = p.khung[n.j]; if (x) { x.cach = n.cach; x.z = n.z; x.rong = n.rong; x.cao = n.cao; } } };
    function xemKeo(e) {
      const k = keoK, d = diemMD(e); if (!k || !d) return;
      const r = Ph.keoKhung(k.H, k.j, { trai: k.trai, phai: k.phai, duoi: k.duoi, tren: k.tren, ds: d.s - k.s0, dz: d.z - k.z0, tam: k.tam, tu_do: e.altKey, giu_s: Math.abs(e.clientX - k.x) < 3, giu_z: Math.abs(e.clientY - k.y) < 3 });
      if (!r) return;
      k.kq = r;
      const p2 = Ph.chuanHoa(phong); apKeo(p2, k.j, r);
      veMatDung(hinhP(p2), k.j); vachBat(r.bat_s, r.bat_z);
      setStatus(`Khung ${p2.khung[k.j].ten} — ${k.doi ? 'đổi cỡ' : 'dời'}: cách trái ${hien(r.cach)} · đáy +${hien(r.z)} · ${hien(r.rong)} × ${hien(r.cao)}${chuBat(r.bat_s, r.bat_z, d.L, d.C)}${e.altKey ? ' · Alt: kéo tự do' : ''} — nhả chuột để ghi, Esc để thôi.`);
    }
    // thôi kéo (Esc / mất con trỏ): khung về chỗ cũ, phòng không đổi
    function huyKeo() {
      const k = keoK; keoK = null; if (!k || !k.dang) return false;
      keoXong = Date.now(); pmd.classList.remove('keo');
      try { pmd.releasePointerCapture(k.id); } catch (er) { /* bỏ qua */ }
      paintPhong(); setStatus('Đã thôi kéo khung — khung về chỗ cũ.');
      return true;
    }
    if (pmd) {
      // ---- vẽ khung MỚI (đang bật "＋ Vẽ khung trên mặt đứng") ----
      pmd.addEventListener('pointerdown', safe(e => {
        if (!veMD || e.button > 0) return;
        const d = diemMD(e); if (!d || d.s < -200 || d.s > d.L + 200 || d.z < -200 || d.z > d.C + 200) return;
        e.preventDefault();
        const moc = Ph.mocKhung(hinh, selTuong), tam = tamBat(tiLeMD()), t0 = e.altKey ? 0 : tam, s0 = batMD(d.s, moc.s, d.L, t0)[0], z0 = batMD(d.z, moc.z, d.C, t0)[0];
        const r = document.createElementNS(NS_SVG, 'rect');
        r.setAttribute('fill', '#1c5fb8'); r.setAttribute('fill-opacity', '.18'); r.setAttribute('stroke', '#1c5fb8'); r.setAttribute('stroke-width', String(Math.max(d.L, d.C) / 260)); r.setAttribute('stroke-dasharray', `${Math.max(d.L, d.C) / 60} ${Math.max(d.L, d.C) / 110}`); r.setAttribute('pointer-events', 'none'); r.setAttribute('class', 'kve');
        d.sv.appendChild(r);
        keoMD = { id: e.pointerId, s0, z0, s1: s0, z1: z0, r, moc, tam, L: d.L, C: d.C };
        try { pmd.setPointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ }
      }));
      pmd.addEventListener('pointermove', safe(e => {
        if (!veMD) return;
        const k = keoMD, d = diemMD(e);
        if (!k) {      // chưa bấm: báo trước góc khung sẽ bám vào đâu
          if (!d || d.s < -200 || d.s > d.L + 200 || d.z < -200 || d.z > d.C + 200 || e.altKey) return vachBat(null, null);
          const moc = Ph.mocKhung(hinh, selTuong), tam = tamBat(tiLeMD());
          return vachBat(batMD(d.s, moc.s, d.L, tam)[1], batMD(d.z, moc.z, d.C, tam)[1]);
        }
        if (e.pointerId !== k.id || !d) return;
        const tam = e.altKey ? 0 : k.tam, bs = batMD(d.s, k.moc.s, k.L, tam), bz = batMD(d.z, k.moc.z, k.C, tam);
        k.s1 = bs[0]; k.z1 = bz[0];
        const x = Math.min(k.s0, k.s1), rong = Math.abs(k.s1 - k.s0), zd = Math.min(k.z0, k.z1), cao = Math.abs(k.z1 - k.z0);
        k.r.setAttribute('x', String(x)); k.r.setAttribute('y', String(k.C - zd - cao)); k.r.setAttribute('width', String(rong)); k.r.setAttribute('height', String(cao));
        vachBat(bs[1], bz[1]);
        setStatus(`Khung mới: rộng ${hien(rong)} × cao ${hien(cao)} · cách trái ${hien(x)} · đáy +${hien(zd)}${chuBat(bs[1], bz[1], k.L, k.C)} — nhả chuột để tạo.`);
      }));
      const nhaMD = safe(e => {
        const k = keoMD; if (!k || e.pointerId !== k.id) return;
        keoMD = null; try { k.r.remove(); } catch (er) { /* đã gỡ */ }
        vachBat(null, null);
        try { pmd.releasePointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ }
        if (e.type !== 'pointerup') return;
        const cach = Math.min(k.s0, k.s1), rong = Math.abs(k.s1 - k.s0), z = Math.min(k.z0, k.z1), cao = Math.abs(k.z1 - k.z0);
        if (rong < 100 || cao < 100) return setStatus('Khung kéo quá nhỏ (dưới 100) — kéo lại từ góc này tới góc đối diện của ô.');
        phong = Ph.chuanHoa(phong);
        const mau = selKhung >= 0 && phong.khung[selKhung] ? phong.khung[selKhung] : phong.khung.filter(x => x.tuong === selTuong).slice(-1)[0];
        let ten = 'K' + (phong.khung.length + 1); while (phong.khung.some(x => x.ten === ten)) ten += "'";
        const moi = { ten, tuong: selTuong, cach, z, rong, cao, sau: mau ? mau.sau : 400, mau: '' };
        if (mau && mau.kieu === 'kho') { moi.kieu = 'kho'; if (mau.nhom) moi.nhom = mau.nhom; }
        phong.khung.push(moi); moKpop(phong.khung.length - 1); phongStore.save(); renderPhong();
        // vẽ xong MỘT khung thì thôi chế độ vẽ (bản 1.25): còn bật thì người dùng nắm khung định dời lại thành vẽ thêm một khung chồng lên (anh Thanh 05/10/2026 08:19)
        datVeMD(false);
        setStatus(`Đã thêm khung ${ten}: ${hien(rong)} × ${hien(cao)}, sâu ${hien(moi.sau)}, cách trái ${hien(cach)}, đáy +${hien(z)}. Chọn đặt gì vào khung ở ô ngay dưới hình · nắm khung kéo để dời, kéo mép để đổi cỡ.`);
        hienKpop();      // sau dòng trạng thái: dòng đó dài ra thì thân bảng thấp lại
      });
      pmd.addEventListener('pointerup', nhaMD); pmd.addEventListener('pointercancel', nhaMD);

      // ---- kéo khung ĐÃ CÓ (không ở chế độ vẽ khung mới) ----
      pmd.addEventListener('pointerdown', safe(e => {
        if (veMD || e.button > 0 || busy || keoK || !Ph.keoKhung || !e.target.closest || !e.target.closest('svg')) return;
        let d = diemMD(e), tl = tiLeMD(), n = noiNam(d, tl); if (!n) return;
        e.preventDefault();      // không bôi chữ trên hình lúc kéo
        const dangGo = !!oSua;
        try { pmd.focus({ preventScroll: true }); } catch (er) { /* bỏ qua */ }      // Ctrl+Z / Esc ngay sau đó tới bảng, không rơi xuống Chenfeng; ô gõ số đang mở thì ghi số đó (mất tiêu điểm)
        if (dangGo) { d = diemMD(e); tl = tiLeMD(); n = noiNam(d, tl); if (!n) return; }      // ghi số xong hình đã vẽ lại: dò lại chỗ nắm trên hình mới
        datConTro(conTroCua(n));
        keoK = Object.assign(n, { id: e.pointerId, x: e.clientX, y: e.clientY, s0: d.s, z0: d.z, tam: tamBat(tl), H: hinh, doi: n.trai || n.phai || n.duoi || n.tren, dang: false, kq: null });
      }));
      pmd.addEventListener('pointermove', safe(e => {
        if (veMD) return;
        const k = keoK;
        if (!k) { if (!busy && e.pointerType !== 'touch' && !e.buttons) datConTro(conTroCua(noiNam(diemMD(e), tiLeMD()))); return; }
        if (e.pointerId !== k.id) return;
        if (!k.dang) {
          if (Math.hypot(e.clientX - k.x, e.clientY - k.y) < 4) return;      // chưa rời chỗ bấm: vẫn là một lần bấm (chọn khung / gõ số)
          k.dang = true; dongSuaDim(); pmd.classList.add('keo');
          try { pmd.setPointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ }      // chỉ giữ con trỏ khi đã kéo thật: giữ từ lúc bấm thì lần bấm thường mất đích (không chọn được khung, không mở được ô gõ số)
        }
        xemKeo(e);
      }));
      const nhaKeo = safe(e => {
        const k = keoK; if (!k || e.pointerId !== k.id) return;
        if (e.type === 'lostpointercapture') { if (k.dang) huyKeo(); return; }
        keoK = null;
        if (!k.dang) return;      // chỉ bấm, không kéo: để sự kiện click lo (chọn khung / gõ số)
        keoXong = Date.now(); pmd.classList.remove('keo');
        try { pmd.releasePointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ }
        const r = e.type === 'pointerup' ? k.kq : null, q0 = k.H.khung[k.j];
        if (!r || (r.cach === q0.cach && r.z === q0.z && r.rong === q0.rong && r.cao === q0.cao)) { paintPhong(); return setStatus(r ? '' : 'Đã thôi kéo khung — khung về chỗ cũ.'); }
        phong = Ph.chuanHoa(phong); apKeo(phong, k.j, r); selKhung = k.j; phongStore.save(); renderPhong();
        const q = phong.khung[k.j], ke = r.ke.map(n => phong.khung[n.j] && phong.khung[n.j].ten).filter(Boolean);
        setStatus(`${k.doi ? 'Đã đổi cỡ' : 'Đã dời'} khung ${q.ten}: cách trái ${hien(q.cach)}, đáy +${hien(q.z)}, ${hien(q.rong)} × ${hien(q.cao)}${ke.length ? ` — ô kề ${ke.join(', ')} co / giãn theo` : ''}.${q.tu_id ? ' Khung này đã vẽ vào Chenfeng: tủ trên bản vẽ không tự chạy theo.' : ''} Bấm ↶ Lùi (Ctrl+Z) nếu muốn trả lại.`);
      });
      pmd.addEventListener('pointerup', nhaKeo); pmd.addEventListener('pointercancel', nhaKeo); pmd.addEventListener('lostpointercapture', nhaKeo);
      pmd.addEventListener('pointerleave', safe(() => { if (!keoK) datConTro(''); if (veMD && !keoMD) vachBat(null, null); }));
    }

    /* ================= KHO MẪU (bản 1.19) =================
     * anh Jason 03/10/2026 20:49 / 20:52 / 23:18: chọn mẫu thư viện cho từng khu vực của vách (tivi, đầu giường…), hoặc chọn mẫu → gõ kích thước → đặt bằng chuột.
     * Thư mục + mẫu đọc từ kho của TÀI KHOẢN đang đăng nhập Chenfeng (mã nguồn không ghi sẵn mã thư mục nào); nhóm nhanh dò theo TÊN thư mục. */
    // (1.45.0) nhóm = LOẠI của từng mẫu, gom trên cả kho (trước đây nhóm chỉ mở MỘT thư mục có tên khớp nên mẫu để lạc thư mục thì không thấy); "Chi tiết cong" là nhãn phụ
    const NHOM_KHO = Core.LOAI_KHO.map(L => [L[0], L[1], L[2]]); NHOM_KHO.splice(NHOM_KHO.findIndex(N => N[0] === 'vach') + 1, 0, ['cong', 'Chi tiết cong', null]);
    const nhomTen = N => !!N[2] && kho.dirs.some(d => Core.loaiKho(d.ten) === N[0]);
    // anh xếp lại loại: ghi trong máy này, KHÔNG đụng thư mục trên Chenfeng. m = theo mã mẫu, d = theo mã thư mục (cả thư mục con)
    const KHOA_LOAI = 'mncf.kho.loai';
    const loaiRieng = (() => { let o = null; try { o = JSON.parse(root.localStorage.getItem(KHOA_LOAI)); } catch (e) { /* hỏng: xếp tự động */ } const la = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}); return { m: la(o && o.m), d: la(o && o.d) }; })();
    const luuLoai = () => { try { root.localStorage.setItem(KHOA_LOAI, JSON.stringify(loaiRieng)); } catch (e) { /* hết chỗ: chỉ giữ tới khi F5 */ } };
    const coLoai = ma => Core.LOAI_KHO.some(L => L[0] === ma), tenLoai = ma => (NHOM_KHO.find(N => N[0] === ma) || ['', ''])[1];
    const chaDir = id => { const a = []; let d = kho.dirs && kho.dirs.find(x => x.id === id); while (d && a.length < 10) { a.push(d); const c = d.cha; d = c ? kho.dirs.find(x => x.id === c) : null; } return a; };
    const loaiMauKho = (m, a) => { if (coLoai(loaiRieng.m[m.id])) return loaiRieng.m[m.id]; const cd = a || chaDir(m.dir), r = cd.find(d => coLoai(loaiRieng.d[d.id])); return r ? loaiRieng.d[r.id] : Core.loaiKho(m.ten, cd.map(d => d.ten)); };
    /** Gom kho đã đọc theo loại: { mã loại: [mẫu] }. Mẫu để ở hai thư mục chỉ tính một lần. */
    function gomKho() {
      const g = {}, co = new Set();
      for (const d of kho.dirs || []) {
        const o = kho.nho.get(d.id); if (!o || !o.mau.length) continue;
        const a = chaDir(d.id), cong = Core.khoTheoTen('cong', d.ten);
        for (const m of o.mau) {
          if (co.has(m.id)) continue; co.add(m.id);
          const x = Object.assign({}, m, { dir: d.id, thu_muc: d.ten }), k = loaiMauKho(x, a); (g[k] = g[k] || []).push(x);
          if (cong || Core.khoTheoTen('cong', m.ten)) (g.cong = g.cong || []).push(x);
        }
      }
      return g;
    }
    const docDu = () => (kho.dirs || []).every(d => kho.nho.has(d.id));
    const MOI_TRANG = 12;
    const kho = { dirs: null, dangDirs: false, loiDirs: '', dir: '', nhom: '', tim: '', trang: 1, tat: null, cho: false, lan: 0, loi: '', chon: null, choKhung: -1, caKho: '', tien: '', keo: '', sotKeo: 0, loiCay: false, daCat: false, sotThuMuc: 0, nho: new Map(), dem: new Map(), dangDem: false };
    const boDau = t => String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    /* CẤT KHO TRONG MÁY (bản 1.45.0 — anh Thanh 26/12/2026: "kéo hết kho mẫu về … chứ chọn nó bị chậm"): trước đây chỉ nhớ trong bộ nhớ trang, F5 là hỏi lại máy chủ từng thư mục.
     * Nay cây thư mục + danh sách mẫu + ảnh nhỏ nằm trong IndexedDB `mncf_kho` của trình duyệt: mở thẻ là bày ngay bản đã cất, rồi mới hỏi máy chủ ngầm và thay bản mới.
     * Vẫn chỉ ĐỌC kho của tài khoản. Khoá theo mã thư mục của Chenfeng nên hai tài khoản không lẫn mẫu; cây đổi (đổi tài khoản) thì bỏ các thư mục không còn.
     * KHÔNG cất nội dung mẫu (CAD-moduleDetail): lúc vẽ Chenfeng luôn tự tải bản mới nhất. */
    const khoCat = (() => {
      let dbp = null;
      const mo = () => dbp || (dbp = new Promise((res, rej) => { try { const q = root.indexedDB.open('mncf_kho', 1); q.onupgradeneeded = () => { q.result.createObjectStore('dl'); q.result.createObjectStore('hinh'); }; q.onsuccess = () => res(q.result); q.onerror = q.onblocked = () => rej(q.error || new Error('không mở được')); } catch (e) { rej(e); } }));
      const tx = (kho, mode, fn) => mo().then(db => new Promise((res, rej) => { const t = db.transaction(kho, mode), q = fn(t.objectStore(kho)); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }));
      const im = p => p.catch(() => undefined);      // trình duyệt chặn / hết chỗ: bảng chạy như cũ, chỉ không nhớ được qua F5
      return {
        tat: kho => im(Promise.all([tx(kho, 'readonly', st => st.getAllKeys()), tx(kho, 'readonly', st => st.getAll())]).then(([k, v]) => k.map((x, i) => [x, v[i]]))),
        ghi: (kho, k, v) => im(tx(kho, 'readwrite', st => st.put(v, k))),
        xoa: (kho, ks) => im(ks.length ? tx(kho, 'readwrite', st => { for (const k of ks) st.delete(k); }) : Promise.resolve()),
      };
    })();
    const KHO_CU = 5 * 60e3, KHO_HAN = 12 * 3600e3;      // mở lại thư mục sau 5 phút thì đọc ngầm bản mới; thư mục không mở thì 12 giờ kéo lại một lần
    const khoHinh = new Map();      // địa chỉ ảnh của Chenfeng → ảnh đã cất trong máy
    const hinhKho = u => khoHinh.get(u) || u;
    const khoDangDoc = new Map();
    /** Đọc TOÀN BỘ mẫu của một thư mục từ máy chủ rồi cất. Tìm theo tên + chia trang làm ngay trong bảng — máy chủ Chenfeng lọc tên kiểu "trúng một từ là được"
     *  (đo 04/10/2026: gõ "Tủ giày 10" trả về mọi mẫu có chữ "Tủ") nên không dùng bộ lọc của máy chủ. */
    function docMoi(id) {
      if (khoDangDoc.has(id)) return khoDangDoc.get(id);
      const p = (async () => {
        let mau = [];
        for (let tr = 1; tr <= 30; tr++) { const r = await Drv.khoMau(id, { trang: tr, moi_trang: 100 }); mau = mau.concat(r.mau); if (!r.mau.length || mau.length >= r.tong) break; }
        for (const m of mau) m.dir = id;
        const o = { mau, luc: Date.now() }; kho.nho.set(id, o); kho.dem.set(id, mau.length); khoCat.ghi('dl', 'dir:' + id, o); return o;
      })().finally(() => khoDangDoc.delete(id));
      khoDangDoc.set(id, p); return p;
    }
    async function docDir(id) {
      const co = kho.nho.get(id); if (!co) return docMoi(id);
      if (Date.now() - co.luc > KHO_CU) docMoi(id).then(o => { if (kho.tat === co) { kho.tat = o; veLuoi(); } }, () => { /* máy chủ chậm: cứ dùng bản đã cất */ });
      return co;
    }
    const locKho = () => { const all = kho.tat ? kho.tat.mau : [], tu = boDau(kho.tim).split(/\s+/).filter(Boolean); return tu.length ? all.filter(m => { const t = boDau(m.ten); return tu.every(x => t.includes(x)); }) : all; };
    // (bản 1.29.1 — anh Thanh: "những cái chưa có mẫu thì bỏ đi") thư mục KHÔNG có mẫu (và không thư mục con nào có) thì ẩn khỏi ô Thư mục + hàng thư mục con (`dirCoMau` — `coMau` là cờ thẻ Màu);
    // số mẫu đếm ngầm sau khi có cây (khoKeo, chỉ ĐỌC); chưa đếm xong thì còn hiện; thư mục đang mở luôn hiện
    const dirCoMau = (d, n) => { if (!d) return false; if (d.id === kho.dir) return true; const c = kho.dem.get(d.id); if (c === undefined || c > 0) return true; return (n || 0) < 10 && (kho.dirs || []).some(x => x.cha === d.id && dirCoMau(x, (n || 0) + 1)); };
    const dirCon = id => (kho.dirs || []).filter(d => d.cha === id && dirCoMau(d));
    /** Kéo cả kho về máy: từng thư mục một (chỉ ĐỌC), rồi tới ảnh nhỏ. het = đọc lại cả thư mục còn mới (nút Cập nhật). */
    async function khoKeo(het) {
      if (!kho.dirs || kho.dangDem || !Drv || typeof Drv.khoMau !== 'function') return;
      kho.dangDem = true; const dirs = kho.dirs; let i = 0, sot = 0;
      try {
        for (const d of dirs) {
          if (kho.dirs !== dirs) return;      // đã đọc lại cây
          i++; const co = kho.nho.get(d.id);
          if (co && !het && Date.now() - co.luc < KHO_HAN) continue;
          kho.keo = `Đang cất kho mẫu vào máy… ${i} / ${dirs.length} thư mục`; veCat();
          try { const o = await docMoi(d.id); if (co && kho.tat === co) { kho.tat = o; veLuoi(); } } catch (e) { sot++; }
          await new Promise(r => setTimeout(r, 150));      // lần lượt, thưa — kho có hàng chục thư mục, máy chủ Chenfeng hay rớt gói
        }
        kho.sotKeo = sot; kho.keo = 'Đang cất ảnh mẫu…';
        if (kho.dirs === dirs && kho.caKho && !kho.cho) kho.tat = { mau: gomKho()[kho.nhom] || [] };
        if (kho.dirs === dirs && panel.dataset.tabon === 'kho') renderKho();      // một lần vẽ lại duy nhất khi kéo xong (đang chọn ở ô Thư mục thì ô không bị đóng giữa chừng)
        await khoKeoHinh(dirs, sot);
      } finally { kho.dangDem = false; kho.keo = ''; veCat(); if (kho.dirs && kho.dirs !== dirs) khoKeo(); }
    }
    async function khoKeoHinh(dirs, sot) {
      const can = new Set(); for (const o of kho.nho.values()) for (const m of o.mau) if (m.hinh) can.add(m.hinh);
      if (!sot) khoCat.xoa('hinh', [...khoHinh.keys()].filter(u => !can.has(u)));
      const ds = [...can].filter(u => !khoHinh.has(u)); let k = 0, hong = 0;
      const tho = async () => {
        while (k < ds.length && hong < 5 && kho.dirs === dirs) {      // 5 ảnh hỏng liền = máy chủ ảnh không cho đọc → thôi, ảnh vẫn hiện thẳng từ Chenfeng như cũ
          const u = ds[k++];
          try { const r = await root.fetch(u, { mode: 'cors', credentials: 'omit' }), b = r.ok ? await r.blob() : null; if (!b || !/^image\//.test(b.type) || b.size > 500e3) throw new Error('ảnh'); khoHinh.set(u, URL.createObjectURL(b)); await khoCat.ghi('hinh', u, b); hong = 0; } catch (e) { hong++; }
          if (k % 20 === 0) { kho.keo = `Đang cất ảnh mẫu… ${k} / ${ds.length}`; veCat(); }
        }
      };
      await Promise.all([tho(), tho(), tho()]);
    }
    function veCat() {
      const el = $('.khocat'); if (!el) return;
      const ds = [...kho.nho.values()]; let h = '';
      if (kho.keo) h = esc(kho.keo);
      else if (ds.length) {
        const cu = new Date(Math.min(...ds.map(o => o.luc))), so = n => String(n).padStart(2, '0');
        h = `Đã cất ${ds.reduce((n, o) => n + o.mau.length, 0)} mẫu trong máy (${so(cu.getHours())}:${so(cu.getMinutes())} ${so(cu.getDate())}/${so(cu.getMonth() + 1)})${kho.sotKeo ? ` · ${kho.sotKeo} thư mục chưa đọc được` : ''}${kho.loiCay ? ' · máy chủ Chenfeng chưa trả lời, đang dùng bản đã cất' : ''} <button class="knut" data-act="kho-cap" title="Đọc lại cả kho từ Chenfeng">Cập nhật</button>`;
      }
      if (el.innerHTML !== h) el.innerHTML = h;
    }
    const oKT = () => ['kho-rong', 'kho-sau', 'kho-cao'].map(n => $(`[data-ui="${n}"]`));
    const datKTKho = kt => { const o = oKT(); if (o[0]) kt.forEach((v, i) => { o[i].value = fmt(v); }); };
    const docKTKho = () => {
      const o = oKT(); if (!o[0]) return null;
      const kt = o.map(i => parseFloat(String(i.value).replace(',', '.')));
      if (!kt.every(v => isFinite(v) && v >= 50 && v <= 20000)) { setStatus('Gõ đủ Rộng / Sâu / Cao của mẫu (mỗi số từ 50 trở lên).'); return null; }
      return kt;
    };
    // khung đang chờ chọn mẫu (mở thẻ Kho mẫu từ thẻ của khung): nhớ chỉ số + tên; khung đó bị xoá / đổi tên / đổi chỗ trong danh sách thì thôi chế độ chọn
    const khungDangChon = () => { const K = kho.choKhung >= 0 && phong && (!kho.choPhong || kho.choPhong === phong.id) && phong.khung[kho.choKhung] ? phong.khung[kho.choKhung] : null; if (K && K.ten === kho.choTen) return K; kho.choKhung = -1; return null; };
    function veLuoi() {
      const el = $('.kluoi'), tr = $('.ktrang'); if (!el) return;
      const thuLai = ' <button class="knut" data-act="kho-lai">Thử lại</button>';
      if (!kho.dirs) { el.innerHTML = `<p class="hint tt">${kho.dangDirs ? 'Đang đọc kho mẫu của tài khoản…' : kho.loiDirs ? esc('Không đọc được kho mẫu: ' + kho.loiDirs) + thuLai : ''}</p>`; tr.innerHTML = ''; return; }
      if (kho.cho) { el.innerHTML = `<p class="hint tt">${esc(kho.tien || 'Đang đọc mẫu…')}</p>`; tr.innerHTML = ''; return; }
      if (kho.loi) { el.innerHTML = `<p class="hint tt">${esc('Không đọc được mẫu: ' + kho.loi)}${thuLai}</p>`; tr.innerHTML = ''; return; }
      if (!kho.tat) { el.innerHTML = ''; tr.innerHTML = ''; return; }
      const tatCa = kho.tat.mau, ds = locKho();
      const sot = kho.caKho && kho.sotThuMuc ? ` · ${kho.sotThuMuc} thư mục không đọc được${thuLai}` : '';
      if (!ds.length && kho.caKho) { el.innerHTML = `<p class="hint tt">${tatCa.length ? `Không có mẫu nào tên chứa “${esc(kho.tim)}” trong ${tatCa.length} mẫu tìm được.` : 'Không mẫu nào trong kho của tài khoản có tên thuộc nhóm này — mở thư mục rồi tìm bằng mắt, hoặc thêm mẫu vào kho Chenfeng.'}${sot}</p>`; tr.innerHTML = ''; return; }
      if (!ds.length) { el.innerHTML = `<p class="hint tt">${tatCa.length ? `Không có mẫu nào tên chứa “${esc(kho.tim)}” trong thư mục này (${tatCa.length} mẫu).` : dirCon(kho.dir).length ? 'Thư mục này không có mẫu trực tiếp — chọn một thư mục con ở trên.' : 'Thư mục này chưa có mẫu.'}</p>`; tr.innerHTML = ''; return; }
      const soTrang = Math.max(1, Math.ceil(ds.length / MOI_TRANG)); kho.trang = clamp(kho.trang, 1, soTrang);
      el.innerHTML = ds.slice((kho.trang - 1) * MOI_TRANG, kho.trang * MOI_TRANG).map(m => `<button class="kmc${kho.chon && kho.chon.id === m.id ? ' on' : ''}" data-act="kho-chon" data-v="${m.id}" title="${esc(m.ten)}${m.thu_muc ? ' · thư mục ' + esc(m.thu_muc) : ''}${m.kt ? ' — mặc định ' + m.kt.map(hien).join(' × ') : ''}">${m.hinh ? `<img src="${esc(hinhKho(m.hinh))}" alt="">` : ''}<b>${esc(m.ten)}</b>${m.kt ? `<small>${m.kt.map(hien).join(' × ')}</small>` : ''}</button>`).join('');
      tr.innerHTML = soTrang > 1 ? `<button class="sec" data-act="kho-trang" data-v="-1"${kho.trang <= 1 ? ' disabled' : ''} aria-label="Trang trước">◂</button><span>Trang ${kho.trang} / ${soTrang} · ${ds.length} mẫu</span><button class="sec" data-act="kho-trang" data-v="1"${kho.trang >= soTrang ? ' disabled' : ''} aria-label="Trang sau">▸</button>` : `<span>${ds.length} mẫu</span>`;
      if (sot) tr.insertAdjacentHTML('beforeend', `<span>${sot}</span>`);
    }
    function veXep(m) {
      const el = $('.kxep'); if (!el) return;
      const d = m && m.dir && kho.dirs ? kho.dirs.find(x => x.id === m.dir) : null; el.hidden = !d; if (!d) { el.innerHTML = ''; return; }
      const nay = loaiMauKho(m), tu = !coLoai(loaiRieng.m[m.id]) && !chaDir(m.dir).some(x => coLoai(loaiRieng.d[x.id]));
      el.innerHTML = `<label>Loại${tu ? ' (tự xếp)' : ''}<select data-ui="kho-loai">${Core.LOAI_KHO.map(L => `<option value="${L[0]}"${L[0] === nay ? ' selected' : ''}>${esc(L[1])}</option>`).join('')}${tu ? '' : '<option value="">↺ Để bảng tự xếp</option>'}</select></label><button class="sec" data-act="kho-xep-dir" title="Mọi mẫu trong thư mục “${esc(d.ten)}” vào cùng loại này. Chỉ đổi trong bảng, không đổi thư mục trên Chenfeng.">Cả thư mục “${esc(d.ten)}” vào loại này</button>`;
    }
    function veChon() {
      const el = $('.kmau'); if (!el) return;
      const m = kho.chon, K = khungDangChon();
      el.innerHTML = m ? `${m.hinh ? `<img src="${esc(hinhKho(m.hinh))}" alt="">` : ''}<div><b>${esc(m.ten)}</b>${m.kt ? `<br>Kích thước mặc định của mẫu: ${m.kt.map(hien).join(' × ')} (rộng × sâu × cao)` : ''}</div>` : '<span class="hint tt" style="margin:0">Bấm vào một mẫu ở trên.</span>';
      veXep(m);
      const chu = $('[data-ui="kho-chuan-chu"]'); if (chu) chu.textContent = `Theo chuẩn xưởng: ván ${hien(spec.van.t)}${spec.hau.kieu === 'phu' ? ` · hậu ${hien(spec.hau.t || Core.DEFAULT_SPEC.hau.t)} li phủ sau` : ''}`;
      const bk = $('[data-act="kho-khung"]'), bd = $('[data-act="kho-dat"]'), bv = $('[data-act="kho-ve"]'), ban = $('.khochon');
      if (bk) { bk.hidden = !K; bk.disabled = !m || busy; if (K) bk.textContent = `Dùng mẫu này cho khung ${K.ten}`; }
      if (bd) { bd.disabled = !m || busy; bd.className = K ? 'sec' : 'pri'; }
      if (bv) bv.disabled = !m || busy;
      if (ban) { ban.hidden = !K; ban.innerHTML = K ? `<span>Đang chọn mẫu cho <b>khung ${esc(K.ten)}</b> (${hien(K.rong)} × ${hien(K.cao)}, sâu ${hien(K.sau)}) — bấm một mẫu rồi bấm “Dùng mẫu này cho khung ${esc(K.ten)}”.</span><button data-act="kho-thoi">Thôi</button>` : ''; }
    }
    function renderKho() {
      if (!coKho) return;
      const nh = $('.knhom'), selDir = $('[data-ui="kho-dir"]'), con = $('.kcon');
      if (!kho.dirs) { nh.innerHTML = ''; selDir.innerHTML = '<option value="">—</option>'; con.innerHTML = ''; veLuoi(); veChon(); return; }
      const gom = gomKho(), du = docDu();      // chưa đọc hết kho: nhóm có thư mục khớp tên cũng hiện (chưa biết có mẫu không)
      nh.innerHTML = NHOM_KHO.filter(N => gom[N[0]] || N[0] === kho.nhom || (!du && nhomTen(N))).map(N => `<button class="knut${kho.nhom === N[0] ? ' on' : ''}" data-act="kho-nhom" data-v="${N[0]}"${gom[N[0]] ? ` data-so="${gom[N[0]].length}"` : ''}>${esc(N[1])}</button>`).join('');
      const sau = d => { let n = 0; while (d && d.cha && n < 10) { n++; const c = d.cha; d = kho.dirs.find(x => x.id === c); } return n; };
      // (bản 1.29.1) chia Tủ / Phụ kiện / Khác theo TÊN (Core.nhomThuMuc) — kho của tài khoản bày lẫn hai loại. Tên mình không nói lên gì ("Khác", "Blum") thì theo thư mục chứa; giữ thứ tự cây.
      const nhomCua = d => { let n = 0; while (d && n < 10) { const k = Core.nhomThuMuc(d.ten); if (k !== 'khac') return k; if (!d.cha) break; n++; d = kho.dirs.find(x => x.id === d.cha); } return 'khac'; };
      const opt = d => `<option value="${esc(d.id)}"${d.id === kho.dir ? ' selected' : ''}>${'   '.repeat(sau(d))}${esc(d.ten)}</option>`;
      selDir.innerHTML = (kho.caKho ? '<option value="" selected>Cả kho</option>' : '') + [['tu', 'Tủ'], ['pk', 'Phụ kiện'], ['khac', 'Khác']].map(([k, ten]) => { const ds = kho.dirs.filter(d => nhomCua(d) === k && dirCoMau(d)); return ds.length ? `<optgroup label="${ten}">${ds.map(opt).join('')}</optgroup>` : ''; }).join('');
      const cs = kho.caKho ? [] : dirCon(kho.dir), cha = (kho.dirs.find(d => d.id === kho.dir) || {}).cha;
      con.innerHTML = (cha ? `<button class="knut" data-act="kho-dir" data-v="${esc(cha)}" title="Lên thư mục chứa">↑ lên</button>` : '') + cs.map(d => `<button class="knut" data-act="kho-dir" data-v="${esc(d.id)}">${esc(d.ten)} ›</button>`).join('');
      veLuoi(); veChon(); veCat();
    }
    async function khoTai() {      // đọc mẫu của thư mục đang chọn (lần đầu; các lần sau lấy trong trí nhớ)
      if (!kho.dirs || !kho.dir) return;
      const lan = ++kho.lan; kho.cho = true; kho.loi = ''; veLuoi();
      let r = null, loi = '';
      try { r = await docDir(kho.dir); } catch (e) { loi = String(e && e.message || e); }
      if (lan !== kho.lan) return;      // đã có yêu cầu mới hơn
      kho.cho = false; kho.tat = r; kho.loi = loi;
      veLuoi();
    }
    /** Bấm một nhóm: mọi mẫu của loại đó trong CẢ KHO. Kho đã cất thì ra ngay; chưa thì đọc từng thư mục (thư mục trùng tên loại trước), ra tới đâu bày tới đó. */
    async function khoNhom(ma) {
      const N = NHOM_KHO.find(x => x[0] === ma); if (!N || !kho.dirs) return;
      const lan = ++kho.lan, tim = $('[data-ui="kho-tim"]'), dirs = kho.dirs; if (tim) tim.value = '';
      Object.assign(kho, { nhom: ma, caKho: ma, dir: '', tim: '', trang: 1, loi: '', sotThuMuc: 0, tien: `Đang tìm ${N[1].toLowerCase()} trong cả kho…` });
      const bay = xong => { const mau = gomKho()[ma] || []; kho.tat = { mau }; kho.cho = !xong && !mau.length; };
      const can = dirs.filter(d => !kho.nho.has(d.id)).sort((a, b) => (Core.loaiKho(b.ten) === ma) - (Core.loaiKho(a.ten) === ma));
      bay(!can.length); renderKho();
      let i = 0, sot = 0;
      for (const d of can) {
        i++; const coSan = kho.nho.has(d.id);      // khoKeo chạy ngầm có thể đã đọc xong
        if (!coSan) try { await docMoi(d.id); } catch (e) { sot++; }
        if (lan !== kho.lan || kho.dirs !== dirs) return;
        kho.tien = `Đang tìm ${N[1].toLowerCase()} trong cả kho… ${i} / ${can.length} thư mục`; bay(false); veLuoi();
        if (!coSan) { await new Promise(q => setTimeout(q, 150)); if (lan !== kho.lan || kho.dirs !== dirs) return; }      // thưa như khoKeo — máy chủ Chenfeng hay rớt gói
      }
      if (!can.length) return;
      kho.tien = ''; kho.sotThuMuc = sot; bay(true); renderKho();
    }
    /** Anh xếp lại loại của mẫu đang chọn (hoặc cả thư mục chứa nó). ma = '' → trả về xếp tự động. */
    function khoXep(ma, caDir) {
      const m = kho.chon; if (!m || (ma && !coLoai(ma))) return;
      const o = caDir ? loaiRieng.d : loaiRieng.m, k = caDir ? m.dir : m.id; if (k == null || k === '') return;
      if (caDir) for (const x of (kho.nho.get(m.dir) || { mau: [] }).mau) delete loaiRieng.m[x.id];      // xếp cả thư mục thì bỏ các mẫu lẻ đã xếp trong đó
      if (ma) o[k] = ma; else delete o[k];
      luuLoai();
      if (kho.caKho && !kho.cho) kho.tat = { mau: gomKho()[kho.nhom] || [] };
      renderKho();
      const d = kho.dirs.find(x => x.id === m.dir);
      setStatus(`${caDir ? `Cả thư mục “${d ? d.ten : ''}”` : `“${m.ten}”`} đã xếp vào nhóm ${tenLoai(loaiMauKho(m))}. Chỉ đổi trong bảng này, thư mục trên Chenfeng giữ nguyên.`);
    }
    async function khoNap(het) {      // mở thẻ: bày bản đã cất trong máy trước, rồi đọc cây thư mục của tài khoản
      if (!coKho || kho.dangDirs || (kho.dirs && !het && !kho.loiCay)) return;
      kho.dangDirs = true; kho.loiDirs = ''; if (!kho.dirs) renderKho();
      if (!kho.daCat) {
        kho.daCat = true;
        const [dl, hinh] = await Promise.all([khoCat.tat('dl'), khoCat.tat('hinh')]);
        for (const [u, b] of hinh || []) try { khoHinh.set(u, URL.createObjectURL(b)); } catch (e) { /* ảnh hỏng: dùng ảnh của Chenfeng */ }
        let cay = null;
        for (const [k, v] of dl || []) { if (k === 'cay') cay = v; else if (v && Array.isArray(v.mau)) { const id = k.slice(4); kho.nho.set(id, v); kho.dem.set(id, v.mau.length); } }
        if (Array.isArray(cay) && cay.length) { kho.dirs = cay; khoMoDau(); }
      }
      let moi = null; try { moi = await Drv.templateDirs(); } catch (e) { if (!kho.dirs) kho.loiDirs = String(e && e.message || e); }
      kho.dangDirs = false; kho.loiCay = !moi;
      if (moi && JSON.stringify(moi) !== JSON.stringify(kho.dirs)) {
        const dau = !kho.dirs, co = new Set(moi.map(d => d.id)), bo = [...kho.nho.keys()].filter(id => !co.has(id));
        kho.dirs = moi; khoCat.ghi('dl', 'cay', moi);
        for (const id of bo) { kho.nho.delete(id); kho.dem.delete(id); } khoCat.xoa('dl', bo.map(id => 'dir:' + id));
        if (bo.length && !(gomKho()[kho.nhom] || []).length) kho.nhom = '';      // đổi tài khoản: nhóm đang mở có thể không còn mẫu nào
        if (dau || kho.caKho || (kho.dir && !co.has(kho.dir))) khoMoDau(); else renderKho();
      }
      if (!kho.dirs) return renderKho();
      if (moi) khoKeo(het); else veCat();      // kéo ngầm, không chờ
    }
    function khoMoDau() {
      const nhomDau = kho.nhom || ((docDu() ? (g => NHOM_KHO.find(N => g[N[0]]))(gomKho()) : NHOM_KHO.find(nhomTen)) || [])[0];
      if (nhomDau) return khoNhom(nhomDau);
      kho.dir = kho.dirs.length ? kho.dirs[0].id : ''; renderKho(); return khoTai();
    }
    function khoDoiDir(id) { if (!id) return; kho.caKho = ''; kho.dir = String(id); kho.nhom = ''; kho.trang = 1; kho.tim = ''; kho.tat = null; const tim = $('[data-ui="kho-tim"]'); if (tim) tim.value = ''; renderKho(); return khoTai(); }
    let tmrKho = 0; const laterKho = () => { clearTimeout(tmrKho); tmrKho = setTimeout(safe(() => { const t = $('[data-ui="kho-tim"]'); kho.tim = t ? String(t.value).trim() : ''; kho.trang = 1; veLuoi(); }), 160); };
    function khoChon(id) {
      const m = kho.tat && kho.tat.mau.find(x => x.id === id); if (!m) return;
      kho.chon = m;
      const K = khungDangChon();
      if (K) datKTKho([K.rong, K.sau, K.cao]); else if (m.kt) datKTKho(m.kt);
      veLuoi(); veChon();
      setStatus(K ? `Mẫu “${m.ten}” — bấm “Dùng mẫu này cho khung ${K.ten}”.` : `Mẫu “${m.ten}”${m.kt ? ` (mặc định ${m.kt.map(hien).join(' × ')})` : ''} — sửa kích thước nếu cần rồi bấm “Đặt bằng chuột”.`);
    }
    /** Từ thẻ của khung: mở thẻ Kho mẫu để chọn mẫu cho khung j. */
    function khoChoKhung(j) {
      phong = Ph.chuanHoa(phong);
      const K = phong.khung[j]; if (!K || !coKho) return;
      kho.choKhung = j; kho.choTen = K.ten; kho.choPhong = phong.id; selKhung = j;
      if (K.kho && (!kho.chon || kho.chon.id !== K.kho.id)) kho.chon = { id: K.kho.id, ten: K.kho.ten, hinh: K.kho.hinh, kt: K.kho.kt || null };
      datKTKho([K.rong, K.sau, K.cao]);
      // khung đã có nhóm mẫu (lần chọn trước) → mở đúng nhóm đó; chưa có thì giữ nguyên chỗ đang xem trong kho
      const doiNhom = !!K.nhom && K.nhom !== kho.nhom;
      if (doiNhom && !kho.dirs) kho.nhom = K.nhom;
      switchTab('kho');
      if (doiNhom && kho.dirs) khoNhom(K.nhom);
      setStatus(`Chọn mẫu kho cho khung ${K.ten} (${hien(K.rong)} × ${hien(K.cao)}, sâu ${hien(K.sau)}).`);
    }
    function khoDung() {
      const K = khungDangChon(), j = kho.choKhung, m = kho.chon;
      if (!K || !m) return veChon();
      K.kieu = 'kho'; K.kho = { id: m.id, ten: m.ten, hinh: m.hinh }; if (m.kt) K.kho.kt = m.kt.slice(); if (kho.nhom) K.nhom = kho.nhom; delete K.tu_id;
      kho.choKhung = -1; selKhung = j; selTuong = K.tuong; phongStore.save(); renderPhong(); veChon(); switchTab('phong');
      setStatus(`Khung ${K.ten}: dùng mẫu kho “${m.ten}”. Bấm ${kpop === j ? '“Vẽ vào Chenfeng” ở ô ngay dưới mặt đứng' : '“Vẽ mẫu vào khung”'} để dựng đúng ${hien(K.rong)} × ${hien(K.cao)}, sâu ${hien(K.sau)} tại chỗ khung.`);
      // ô chọn của khung đang mở (đi từ ô chọn sang đây): quay về đúng ô đó; không thì về thẻ của khung như trước. Cuộn SAU dòng trạng thái (dòng đó dài ra thì thân bảng thấp lại).
      if (kpop === j) hienKpop(); else { const c = $(`.pcard[data-kj="${j}"]`); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest' }); }
    }
    function showReportKho(rep, ctx) {
      lastRep = rep; const h = [], kt = a => (a || []).map(hien).join(' × '), xongRoi = rep.giai_doan === 'xong';
      if (rep.ok) h.push(`<div class="msg ok">Đã vẽ mẫu kho “${esc(rep.mau.ten)}” — ${kt(rep.kich)} (rộng × sâu × cao): ${rep.so_tam} tấm${rep.so_phu_kien ? `, ${rep.so_phu_kien} phụ kiện` : ''}, ${rep.so_lo} lỗ khoan.</div>`);
      else h.push(`<div class="msg err">${xongRoi ? 'Đã dựng mẫu kho nhưng có chỗ chưa đúng.' : 'Chưa vẽ được mẫu kho.'}</div>`);
      (rep.errors || []).forEach(t => h.push(`<div class="msg err">${esc(t)}</div>`));
      (rep.warnings || []).forEach(t => h.push(`<div class="msg warn">${esc(t)}</div>`));
      (rep.notes || []).forEach(t => h.push(`<div class="msg note">${esc(t)}</div>`));
      if (xongRoi && rep.do_loi) h.push(phieuVeHTML(rep.do_loi, 'Dò lỗi sản xuất trên tấm thật', 'phieu-ve', rep.do_loi.dem.loi + rep.do_loi.dem.luu_y > 0) + dongDoLoi(rep.do_loi, true));
      h.push(mauVeHTML(rep));
      if (xongRoi) {
        const tt = rep.ten_tam || {}, ds = Object.keys(tt);
        if (rep.doi_ten) h.push(`<div class="msg note">Đã ghi tên tiếng Việt cho ${rep.doi_ten} tấm: ${esc(ds.slice(0, 12).map(t => (tt[t] > 1 ? `${t} ×${tt[t]}` : t)).join(', '))}${ds.length > 12 ? '…' : ''}.</div>`);
        if (rep.la_module) h.push(`<div class="msg note mod">Mẫu vẫn là <b>module tham số của Chenfeng</b> “${esc(rep.module)}”: chọn 1 tấm → thẻ <b>Template</b> (Thông số) ở bảng phải → gõ L / W / H mới vào cột <b>Expression</b> → <b>Apply data modifications</b>. Các tham số riêng của mẫu (số đợt, khoang, ngăn kéo…) cũng sửa ở đó.</div>`);
        const rows = [['Mẫu trong kho', `${rep.mau.ten} (mã ${rep.mau.id})`], ['Kích thước yêu cầu (rộng × sâu × cao)', kt(rep.yeu_cau)], ['Các tấm chiếm', kt(rep.kich) + (rep.hop && rep.hop[2] < -0.6 ? ` — mặt trước nhô ra ngoài chiều sâu yêu cầu ${hien(-rep.hop[2])}` : '')], ['Góc trái – trước – dưới', (rep.goc || []).map(fmt).join(', ')], ['Xoay', hien(rep.xoay_do || 0) + '°']];
        if (ctx && ctx.ten) rows.unshift(['Khung', ctx.ten]);
        h.push(`<table>${rows.map(r => `<tr><td>${esc(r[0])}</td><td class="n">${esc(r[1])}</td></tr>`).join('')}</table>`);
      }
      $('.report').innerHTML = h.join('');
      switchTab('kq');
    }
    /** Vẽ một mẫu kho: o = { id, ten, rong, sau, cao, corner?, xoay?, phong, ma }; ctx = { j: khung đang vẽ (để ghi "đã vẽ"), ten: tên ghi ở báo cáo, luu_y: [] }. */
    async function veKho(o, ctx) {
      if (!Drv || busy || typeof Drv.veKho !== 'function') return null;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return null; }
      ctx = ctx || {};
      const bat = n => { const el = $(`[data-ui="${n}"]`); return !el || el.checked; }, chuan = bat('kho-chuan');
      const opt = Object.assign({ onStatus: setStatus, khoan: spec.khoan.thung, ten_viet: bat('kho-ten'), day: chuan ? spec.van.t : 0, hau: chuan && spec.hau.kieu === 'phu' && Core.khoPhuHau(o.ten, o.sau) ? (spec.hau.t || Core.DEFAULT_SPEC.hau.t) : 0, mep: spec.hau.mep, kho: { dai: spec.van.kho_dai, rong: spec.van.kho_rong } }, o);      // (1.32) mẫu giường / vách đầu giường không có hậu: chỉ đổi dày ván
      busy = true; paint(); veChon(); if (Ph) paintPhong();
      if (!opt.corner) { panel.hidden = true; chipChu.textContent = 'Bấm 1 điểm trên bản vẽ để đặt mẫu (góc trái – trước – dưới)… Esc = thôi'; chip.hidden = false; }
      let rep;
      try { rep = await Drv.veKho(opt); }
      catch (e) { rep = { ok: false, kho: true, giai_doan: 'nhap', errors: [String(e && e.message || e)], warnings: [], notes: [], mau: { id: o.id, ten: o.ten } }; }
      if (rep.giai_doan === 'xong') rep.do_mau = await tuDoMau();
      chip.hidden = true; panel.hidden = false; launch.hidden = true; busy = false;
      try {
        if (ctx.luu_y && ctx.luu_y.length && rep.warnings) rep.warnings.unshift(...ctx.luu_y);
        if (rep.giai_doan === 'xong' && ctx.j >= 0) { const ref = ctx.phong ? ctx : { ct: nha.id, phong: phong.id }; suaPhong(ref, p => { if (!p.khung[ctx.j]) return false; p.khung[ctx.j].tu_id = 'kho-' + (rep.mau && rep.mau.id); rep.khung_ve = { j: ctx.j, ten: p.khung[ctx.j].ten, ct: ref.ct || nha.id, phong: ref.phong }; }); }      // khung_ve: để "Hoàn tác lần vẽ này" bỏ đúng dấu "đã vẽ" của khung này
        paint(); veChon(); if (Ph) paintPhong();
        showReportKho(rep, ctx);
        setStatus(rep.ok ? `Đã vẽ mẫu kho “${rep.mau.ten}”.` : rep.giai_doan === 'xong' ? 'Đã vẽ mẫu kho nhưng có chỗ cần xem — thẻ Kết quả.' : 'Chưa vẽ được mẫu kho — xem thẻ Kết quả.');
        if (rep.giai_doan === 'xong') Drv.zoom();
      } catch (e) { setStatus('Lỗi khi hiện kết quả: ' + (e && e.message || e)); }
      return rep;
    }
    /* ---- bản 1.44.0: PHỐI VÁCH (mncf-phoi.js + mncf-phoi-ui.js) ---- */
    let phoiUI = null;
    function moPhoi() {
      if (!coPhoi || busy) return null;
      if (!phoiUI) phoiUI = root.MNCFPhoiUI({ chuan: () => spec, ve: inCF ? vePhoi : null, dem: inCF ? d => Drv.soVach(d) : null, dong: () => {} });
      phoiUI.mo(); return phoiUI;
    }
    /** Hỏi hai điểm trên mép tường (trái → phải, người đứng nhìn vào vách) rồi vẽ. opt.goc + opt.xoay: đặt thẳng, không hỏi. */
    async function vePhoi(V, sp, ra, opt) {
      if (!Drv || busy) return null;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return null; }
      let goc = opt && opt.goc, xoay = (opt && opt.xoay) || 0, hut = 0, rep = null;
      busy = true; paint(); panel.hidden = true; chip.hidden = false;
      try {
        if (!goc) {
          chipChu.textContent = 'Đứng nhìn vào tường: bấm đầu TRÁI của vách, ngay trên mép tường… Esc = thôi';
          goc = await Drv.hoiDiem('Một Nhà: bấm đầu trái của vách trên mép tường:');
          chipChu.textContent = 'Bấm tiếp một điểm bên PHẢI, cũng trên mép tường đó… Esc = thôi';
          const p = goc && await Drv.hoiDiem('Một Nhà: bấm điểm bên phải trên mép tường:');
          const dai = p ? Math.hypot(p[0] - goc[0], p[1] - goc[1]) : 0;
          if (!goc || !p || dai < 50) { goc = null; }
          else { xoay = Math.atan2(p[1] - goc[1], p[0] - goc[0]) * 180 / Math.PI; const tron = Math.round(xoay / 90) * 90; xoay = Math.abs(xoay - tron) < 0.3 ? tron : Math.round(xoay * 1000) / 1000; hut = V.rong - dai; }
        }
        if (goc) {
          chipChu.textContent = 'Đang vẽ vách…';
          rep = await Drv.veVach(V, { goc, xoay, khoan: spec.khoan.thung, kho: { dai: spec.van.kho_dai, rong: spec.van.kho_rong }, onStatus: setStatus });
          if (rep.giai_doan === 'xong') {
            if (hut > 1) rep.warnings.unshift(`Vách rộng ${hien(V.rong)} mà hai điểm vừa bấm chỉ cách nhau ${hien(Math.round(V.rong - hut))} — xem vách có lấn qua tường bên không.`);
            rep.do_mau = await tuDoMau();
          }
        }
      } catch (e) { rep = { ok: false, vach: true, giai_doan: 'nhap', errors: [String(e && e.message || e)], warnings: [] }; }
      finally { chip.hidden = true; panel.hidden = false; launch.hidden = true; busy = false; paint(); }
      if (!rep) { setStatus('Đã thôi — chưa vẽ gì.'); moPhoi(); return null; }
      showReportVach(rep, V, sp, ra);
      if (rep.giai_doan === 'xong') Drv.zoom();
      return rep;
    }
    function showReportVach(rep, V, sp, ra) {
      lastRep = rep; const h = [], xong = rep.giai_doan === 'xong';
      h.push(rep.ok ? `<div class="msg ok">Đã vẽ vách ${esc(sp.ma)} — ${hien(sp.rong)} × ${hien(sp.cao)}: ${rep.so_tam} tấm, ${rep.so_lo} lỗ khoan.</div>` : `<div class="msg err">${xong ? 'Đã vẽ vách nhưng có chỗ chưa đúng.' : 'Chưa vẽ được vách.'}</div>`);
      (rep.errors || []).forEach(t => h.push(`<div class="msg err">${esc(t)}</div>`));
      (rep.warnings || []).forEach(t => h.push(`<div class="msg warn">${esc(t)}</div>`));
      if (xong) {
        if (rep.do_loi) h.push(phieuVeHTML(rep.do_loi, 'Dò lỗi sản xuất trên tấm thật', 'phieu-ve', rep.do_loi.dem.loi + rep.do_loi.dem.luu_y > 0) + dongDoLoi(rep.do_loi, true));
        h.push(`<table><tr><td><b>Phụ kiện, đồ đặt ngoài</b></td><td class="n"><b>SL</b></td></tr>${ra.phu_kien.map(q => `<tr><td>${esc(q.ten)}<br><span class="hint tt" style="margin:0">${esc(q.ghi_chu)}</span></td><td class="n">${esc(q.sl)}</td></tr>`).join('')}</table>`);
      }
      $('.report').innerHTML = h.join(''); switchTab('kq');
      setStatus(rep.ok ? `Đã vẽ vách ${sp.ma}.` : xong ? 'Đã vẽ vách nhưng có chỗ cần xem — thẻ Kết quả.' : 'Chưa vẽ được vách — xem thẻ Kết quả.');
    }
    let veLaiKho = -1;      // khung mẫu kho đã vẽ mà người dùng vừa bấm vẽ lần nữa (bấm lần hai mới vẽ)
    async function veKhoKhung(j) {
      if (busy) return null;
      phong = Ph.chuanHoa(phong); hinh = hinhP(phong);
      if (hinh.loi.length) { setStatus('Phòng còn lỗi (ô đỏ dưới mặt bằng) — sửa xong rồi vẽ.'); return null; }
      const q = hinh.p.khung[j]; if (!q) return null;
      if (!q.kho) { setStatus(`Khung ${q.ten} chưa chọn mẫu kho — bấm “Chọn mẫu kho…”.`); return null; }
      if (!(q.rong > 0 && q.cao > 0 && q.sau > 0)) { setStatus(`Khung ${q.ten} chưa đủ rộng / cao / sâu.`); return null; }
      if (q.tu_id && veLaiKho !== j) { veLaiKho = j; setStatus(`Khung ${q.ten} đã vẽ một lần. Nếu mẫu cũ còn trên bản vẽ thì vẽ nữa sẽ chồng lên — xoá / hoàn tác mẫu cũ trước. Vẫn muốn vẽ: bấm “Vẽ mẫu vào khung” lần nữa.`); return null; }
      veLaiKho = -1;
      const d = Ph.datKhung(hinh, j); selKhung = j;
      return veKho({ id: q.kho.id, ten: q.kho.ten, rong: q.rong, sau: q.sau, cao: q.cao, corner: d.goc, xoay: d.xoay, phong: hinh.p.ten, ma: q.ten }, { j, ten: `${q.ten} — tường ${d.tuong}`, ct: nha.id, phong: phong.id });
    }
    /** Thẻ Kho mẫu: đặt mẫu đang chọn bằng chuột (bấm chân tường → rê → điểm cuối / gõ rộng / Enter) rồi vẽ luôn. */
    async function khoDat() {
      const m = kho.chon; if (!m || busy || !Ph || !Ph.haiDiemThanhHinh || typeof Drv.hoiDiem2 !== 'function') return null;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return null; }
      const kt = docKTKho(); if (!kt) return null;
      const cho = await hoiChoDat({ rong: kt[0], sau: kt[1], cao: kt[2], vat: 'mẫu' });
      if (!cho) return null;
      const k = cho.k, luu = [];
      if (k.khau.trai.rong > 0 || k.khau.phai.rong > 0 || k.khau.giua_cot.length > 0) luu.push('Chỗ đặt vướng cột của phòng — mẫu kho không khấu cột được: mẫu đang đè lên cột, dời mẫu hoặc đặt lại ở đoạn tường không có cột.');
      if (cho.haCao) luu.push(`Cao mẫu đã hạ xuống ${hien(cho.cao)} cho bằng trần của tường phía sau.`);
      datKTKho([k.rong, k.sau, cho.cao]);
      return veKho({ id: m.id, ten: m.ten, rong: k.rong, sau: k.sau, cao: cho.cao, corner: [k.goc[0], k.goc[1], cho.z], xoay: k.xoay, phong: phong ? phong.ten : '', ma: m.ten }, { j: -1, ten: '', luu_y: luu });
    }
    async function khoVeDiem() {
      const m = kho.chon; if (!m || busy) return null;
      const kt = docKTKho(); if (!kt) return null;
      return veKho({ id: m.id, ten: m.ten, rong: kt[0], sau: kt[1], cao: kt[2], phong: phong ? phong.ten : '', ma: m.ten }, { j: -1, ten: '' });
    }
    /* ---- THẺ MÀU (bản 1.21 — anh Jason 04/10/2026: "chọn một tủ: thùng một màu riêng, cánh + phào một màu … liệt kê các màu của mình cho nhanh, cho phép tìm kiếm và thay thế") ----
     * Màu = vật liệu trong kho vật liệu của tài khoản (Drv.khoVatLieu — chỉ đọc). Ba ô (thùng / cánh + phào / hậu) giữ màu sẽ đổ; "ô đang bật" là ô nhận màu khi bấm vào danh sách
     * và cũng là màu dùng cho "đổ riêng các tấm đang chọn" / "thay màu". Việc gán vào tấm do bộ điều khiển làm (Drv.doMauTu / doMau / thayMau — mỗi lần một bước hoàn tác). */
    const vl = { ds: null, nhom: [], dang: false, loi: '', tim: '', loc: '', het: false, dung: null, tu: null, ban: false };      // dung = màu đang dùng trên bản vẽ (sau khi bấm "Xem…"); tu = màu cần thay (null = chưa bấm, '' = tấm chưa đổ màu)
    const MAU_HIEN = 120;      // kho của xưởng vài trăm mã: dựng 120 ô đầu cho nhẹ; gõ mã để tìm, hoặc bấm "Hiện hết" (vl.het)
    const tenNhomMau = k => (NHOM_MAU.find(N => N[0] === k) || [k, k])[1];
    const mauBat = () => mauS.o[mauS.bat] || (mauS.bat === 'hau' ? mauS.o.thung : null);      // ô Hậu chưa có màu riêng = theo màu thùng
    const anhMau = m => (m && m.hinh ? `<img src="${esc(m.hinh)}" alt="" loading="lazy">` : '<i></i>');
    function veO() {
      const el = $('.vlos'); if (!el) return;
      el.innerHTML = NHOM_MAU.map(([k, ten]) => {
        const m = mauS.o[k], on = mauS.bat === k;
        return `<div class="vlo${on ? ' on' : ''}" data-v="${k}"><button class="vlob" data-act="vl-o" data-v="${k}" aria-pressed="${on}" title="Bấm để bật ô ${esc(ten)}: màu bấm ở danh sách sẽ vào ô này">${anhMau(m)}<span><small>${esc(ten)}</small><b${m ? '' : ' class="tr"'}>${m ? esc(m.ten) : k === 'hau' ? 'như thùng' : 'chưa chọn'}</b></span></button>${m ? `<button class="x" data-act="vl-bo" data-v="${k}" title="Bỏ màu của ô ${esc(ten)}" aria-label="Bỏ màu của ô ${esc(ten)}">✕</button>` : ''}</div>`;
      }).join('');
      veThay();
    }
    function veGan() { const el = $('.vlgan'); if (!el) return; el.innerHTML = mauS.gan.length ? '<span>Vừa dùng:</span>' + mauS.gan.map((m, i) => `<button class="vlg" data-act="vl-gan" data-v="${i}" title="Gán ${esc(m.ten)} cho ô đang bật">${anhMau(m)}${esc(m.ten)}</button>`).join('') : ''; }
    function veNhom() { const el = $('[data-ui="vl-nhom"]'); if (!el) return; el.innerHTML = '<option value="">Mọi nhóm</option>' + vl.nhom.map(n => `<option value="${esc(n)}"${n === vl.loc ? ' selected' : ''}>${esc(n)}</option>`).join(''); }
    function danhDauDS() { const m = mauS.o[mauS.bat], id = m ? m.id : null; $$('.vlds .vlc').forEach(c => c.classList.toggle('on', id !== null && c.dataset.v === id)); }
    function veDS() {
      const el = $('.vlds'), chan = $('.vlchan'); if (!el || !chan) return;
      const datChan = (chu, conNua) => { chan.innerHTML = `<span data-ui="vl-dem">${esc(chu)}</span><span class="frow">${conNua ? '<button class="knut" data-act="vl-het" title="Dựng hết các màu còn lại vào danh sách (để cuộn xem)">Hiện hết</button>' : ''}<button class="knut" data-act="vl-lai" title="Vừa thêm / đổi tên vật liệu trong Chenfeng thì bấm để đọc lại danh sách">↻ Đọc lại kho</button></span>`; };
      datChan('', false);
      if (vl.dang) { el.innerHTML = '<p class="hint tt">Đang đọc kho vật liệu của tài khoản Chenfeng…</p>'; return; }
      if (vl.loi) { el.innerHTML = `<p class="hint tt">Không đọc được kho vật liệu: ${esc(vl.loi)} Bấm “Đọc lại kho” để thử lại.</p>`; return; }
      if (!vl.ds) { el.innerHTML = ''; return; }
      const ds = Core.locMau(vl.ds, vl.tim, vl.loc), tong = vl.ds.length, hien_ = vl.het ? ds.length : Math.min(ds.length, MAU_HIEN);
      el.innerHTML = ds.length ? ds.slice(0, hien_).map(m => `<button class="vlc" data-act="vl-chon" data-v="${esc(m.id)}" title="${esc(m.ten)}${m.nhom ? ' — ' + esc(m.nhom) : ''}">${m.hinh ? `<img src="${esc(m.hinh)}" alt="" loading="lazy">` : ''}<b>${esc(m.ten)}</b></button>`).join('')
        : `<p class="hint tt">${tong ? `Không có mã màu nào khớp “${esc(vl.tim)}”${vl.loc ? ` trong nhóm ${esc(vl.loc)}` : ''}.` : 'Kho vật liệu của tài khoản chưa có màu nào — thêm vật liệu trong Chenfeng (thẻ Material) rồi bấm “Đọc lại kho”.'}</p>`;
      datChan((vl.tim || vl.loc ? `${ds.length} / ${tong} màu` : `${tong} màu`) + (ds.length > hien_ ? ` — đang hiện ${hien_}, còn ${ds.length - hien_} (gõ mã để tìm)` : ''), ds.length > hien_);
      danhDauDS();
    }
    let tmrVL = 0; const laterVL = () => { clearTimeout(tmrVL); tmrVL = setTimeout(safe(() => { const t = $('[data-ui="vl-tim"]'); vl.tim = t ? String(t.value).trim() : ''; veDS(); }), 160); };
    async function vlNap(lamMoi) {      // lần đầu mở thẻ: đọc kho vật liệu của tài khoản (bộ điều khiển nhớ lại; lamMoi = hỏi lại máy chủ)
      if (!coMau || vl.dang || (vl.ds && !lamMoi)) return;
      vl.dang = true; vl.loi = ''; veDS();
      try { const k = await Drv.khoVatLieu(lamMoi ? { lam_moi: true } : undefined); vl.ds = k.ds; vl.nhom = k.nhom; if (vl.loc && vl.nhom.indexOf(vl.loc) < 0) vl.loc = ''; }
      catch (e) { vl.loi = String(e && e.message || e); }
      vl.dang = false; veNhom(); veDS(); veDung();
      if (lamMoi) setStatus(vl.loi ? 'Chưa đọc lại được kho vật liệu.' : `Đã đọc lại kho vật liệu: ${vl.ds.length} màu.`);
    }
    function ganMau(m) {      // bấm một màu (ở danh sách / ở "Vừa dùng") → vào ô đang bật
      if (!m) return;
      const g = { id: String(m.id), ten: String(m.ten), nhom: m.nhom || '', hinh: m.hinh || '' };
      mauS.o[mauS.bat] = g; mauS.gan = [g].concat(mauS.gan.filter(x => x.ten !== g.ten)).slice(0, 8);
      luuMau(); veO(); veGan(); danhDauDS();
      setStatus(`Ô ${tenNhomMau(mauS.bat)}: ${g.ten}.`);
    }
    const tamChon = () => { try { return Drv.selected().filter(Drv.isBoard); } catch (e) { return []; } };
    const tenTuCua = tam => { const t = [...new Set(tam.map(b => { try { return String((b.BoardProcessOption && b.BoardProcessOption.cabinetName) || ''); } catch (e) { return ''; } }).filter(Boolean))]; return t.length && t.length <= 3 ? 'tủ ' + t.join(', ') : t.length ? `${t.length} tủ` : `${tam.length} tấm`; };
    const tenDS = o => Object.keys(o || {}).sort((a, b) => a.localeCompare(b, 'vi')).map(t => (o[t] > 1 ? `${t} ×${o[t]}` : t)).join(', ');
    function vlKQ(html, coHoan) { const el = $('[data-ui="vl-kq"]'); if (el) el.innerHTML = html + (coHoan ? '<div class="frow" style="margin-bottom:8px"><button class="sec" data-act="vl-hoan" title="Lùi đúng lần đổ / thay màu vừa rồi (chỉ khi sau đó bản vẽ chưa có thao tác khác)">Hoàn tác lần đổ màu này</button></div>' : ''); }
    // mọi việc đụng bản vẽ của thẻ Màu đi qua đây: không chạy chồng, không chen vào lúc bảng đang vẽ
    async function vlLam(fn) {
      if (!coMau || vl.ban) return;
      if (busy) { setStatus('Bảng đang vẽ — chờ vẽ xong rồi đổ màu.'); return; }
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return; }
      vl.ban = true;
      try { await fn(); }
      catch (e) { vlKQ(`<div class="msg err">Chưa làm được: ${esc(String(e && e.message || e))}</div>`); setStatus('Chưa đổ được màu.'); }
      finally { vl.ban = false; }
    }
    async function vlDoTu() {      // "Đổ màu tủ đang chọn"
      const chon = tamChon();
      if (!chon.length) return setStatus('Chọn 1 tấm của tủ trên bản vẽ (hồi, đợt, cánh… — chọn tấm của nhiều tủ thì đổ nhiều tủ một lượt) rồi bấm lại.');
      if (!mauS.o.thung && !mauS.o.mat && !mauS.o.hau) return setStatus('Chưa chọn màu: bấm một ô (Thùng / Cánh + phào / Hậu) rồi bấm một màu trong danh sách.');
      const tam = Drv.tamCuaTu(chon), tu = tenTuCua(tam);
      vlKQ('<p class="hint tt">Đang đổ màu…</p>'); setStatus(`Đang đổ màu ${tu} (${tam.length} tấm)… màu dùng lần đầu phải tải từ kho, mất vài giây.`);
      const r = await Drv.doMauTu(tam, mauS.o);
      if (!r.ok) { vlKQ(`<div class="msg err">${esc(r.reason)}</div>`); return setStatus('Chưa đổ được màu.'); }
      const giu = NHOM_MAU.filter(N => !r.mau[N[0]]).map(N => N[1].toLowerCase());
      vlKQ(`<div class="msg ok">Đã đổ màu ${esc(tu)}: ${esc(dongMau(r) || 'không có tấm nào thuộc nhóm đã chọn màu')}.</div>`
        + (r.so.mat ? `<div class="msg note">Cánh + phào gồm: ${esc(tenDS(r.ten.mat))}.</div>` : r.mau.mat ? '<div class="msg note">Tủ này không có tấm nào thuộc nhóm cánh + phào.</div>' : '')
        + (giu.length ? `<div class="msg note">Phần ${esc(giu.join(', '))} giữ nguyên vì ô đó chưa chọn màu.</div>` : '')
        + (r.khoa ? `<div class="msg warn">${esc(khoaMau(r).trim())}</div>` : ''), r.steps > 0);
      setStatus(`Đã đổ màu ${tu}.`); vlQuetLai();
    }
    async function vlDoTam() {      // "Đổ màu ô đang bật cho riêng các tấm đang chọn"
      const chon = tamChon(), m = mauBat();
      if (!m) return setStatus(`Ô ${tenNhomMau(mauS.bat)} chưa có màu — bấm một màu trong danh sách trước.`);
      if (!chon.length) return setStatus('Chọn các tấm cần đổ màu trên bản vẽ rồi bấm lại.');
      vlKQ('<p class="hint tt">Đang đổ màu…</p>'); setStatus(`Đang đổ màu ${m.ten} cho ${chon.length} tấm…`);
      const r = await Drv.doMau(chon, m);
      if (!r.ok) { vlKQ(`<div class="msg err">${esc(r.reason)}</div>`); return setStatus('Chưa đổ được màu.'); }
      vlKQ(`<div class="msg ok">Đã đổ màu ${esc(m.ten)} cho ${r.so} tấm đang chọn.</div>` + (r.khoa ? `<div class="msg warn">${esc(khoaMau(r).trim())}</div>` : ''), r.steps > 0);
      setStatus(`Đã đổ màu ${m.ten} cho ${r.so} tấm.`); vlQuetLai();
    }
    async function vlHoan() {
      setStatus('Đang hoàn tác…');
      const r = await Drv.undoMau();
      if (!r.ok) return setStatus(r.reason);
      vlKQ('<p class="hint tt">Đã hoàn tác lần đổ màu vừa rồi.</p>'); setStatus('Đã hoàn tác lần đổ màu vừa rồi.'); vlQuetLai();
    }
    /* tìm và thay */
    function vlQuet() { vl.dung = Drv.mauDangDung(); if (vl.tu !== null && !vl.dung.some(x => x.ten === vl.tu)) vl.tu = null; veDung(); }
    function vlQuetLai() { if (vl.dung) vlQuet(); }
    function veDung() {
      const el = $('[data-ui="vl-dung"]'); if (!el) return;
      el.innerHTML = !vl.dung ? '' : !vl.dung.length ? '<p class="hint tt">Bản vẽ chưa có tấm ván nào.</p>'
        : vl.dung.map(x => `<button class="vld${vl.tu === x.ten ? ' on' : ''}" data-act="vl-tu" data-v="${esc(x.ten)}" aria-pressed="${vl.tu === x.ten}" title="${x.ten ? 'Màu ' + esc(x.ten) : 'Tấm còn vật liệu mặc định của bản vẽ'} — bấm để chọn tấm hoặc thay màu này">${anhMau(x.ten && vl.ds ? vl.ds.find(q => q.ten === x.ten) : null)}${x.ten ? esc(x.ten) : 'Chưa đổ màu'} · ${x.so} tấm</button>`).join('');
      veThay();
    }
    function veThay() {
      const tu = $('[data-ui="vl-tu"]'), den = $('[data-ui="vl-den"]'), o = $('[data-ui="vl-den-o"]'); if (!tu || !den) return;
      const m = mauBat();
      tu.textContent = vl.tu === null ? '(bấm một màu đang dùng)' : vl.tu === '' ? 'tấm chưa đổ màu' : vl.tu;
      den.textContent = m ? m.ten : '(chưa có màu)';
      if (o) o.textContent = `— màu của ô đang bật: ${tenNhomMau(mauS.bat)}`;
    }
    function vlXem() {
      if (!coMau || !Drv.available()) return;
      if (vl.tu === null) return setStatus('Bấm “Xem màu đang dùng trên bản vẽ” rồi bấm vào một màu trước.');
      const ds = Drv.tamTheoMau(vl.tu);
      if (!ds.length) { vlQuet(); return setStatus('Không còn tấm nào mang màu đó trên bản vẽ.'); }
      Drv.chonRieng(ds);      // bỏ chọn cũ trước: lệnh chọn của Chenfeng cộng thêm vào tập đang chọn
      setStatus(`Đã chọn ${ds.length} tấm ${vl.tu ? 'màu ' + vl.tu : 'chưa đổ màu'} trên bản vẽ.`);
    }
    async function vlThay(phamVi) {
      const m = mauBat(), tuTen = vl.tu;
      if (tuTen === null) return setStatus('Bấm “Xem màu đang dùng trên bản vẽ” rồi bấm vào màu cần thay.');
      if (!m) return setStatus(`Ô ${tenNhomMau(mauS.bat)} chưa có màu — bấm ô đó rồi bấm màu thay vào trong danh sách.`);
      if (m.ten === tuTen) return setStatus(`Màu thay vào (${m.ten}) trùng với màu cần thay — bật ô khác hoặc chọn màu khác.`);
      let pv = null;
      if (phamVi === 'chon') { pv = tamChon(); if (!pv.length) return setStatus('Trên bản vẽ, quét chọn các tấm cần thay màu (một tủ, một phòng…) rồi bấm lại.'); }
      const chuTu = tuTen || 'chưa đổ màu', cho = pv ? 'trong các tấm đang chọn' : 'trên cả bản vẽ';
      vlKQ('<p class="hint tt">Đang thay màu…</p>'); setStatus(`Đang thay ${chuTu} → ${m.ten}…`);
      const r = pv ? await Drv.thayMau(tuTen, m, pv) : await Drv.thayMau(tuTen, m);
      if (!r.ok) { vlKQ(`<div class="msg err">${esc(r.reason)}</div>`); return setStatus('Chưa thay được màu.'); }
      if (!r.so && !r.khoa) { vlKQ(`<div class="msg note">Không có tấm nào ${tuTen ? 'màu ' + esc(tuTen) : 'chưa đổ màu'} ${cho}.</div>`); setStatus('Không có tấm nào để thay.'); return vlQuetLai(); }
      vlKQ(`<div class="msg ok">Đã thay ${esc(chuTu)} → ${esc(m.ten)}: ${r.so} tấm ${cho}.</div>` + (r.khoa ? `<div class="msg warn">${esc(khoaMau(r).trim())}</div>` : ''), r.steps > 0);
      setStatus(`Đã thay ${chuTu} → ${m.ten}: ${r.so} tấm.`); vlQuetLai();
    }
    /** Tủ / mẫu kho vừa vẽ xong: đổ màu ngay theo 3 ô (khi ô "tự đổ màu" đang bật). → null (không làm) | kết quả Drv.doMauTu. Không ném lỗi. */
    async function tuDoMau() {
      if (!coMau || !mauS.tu_dong || !(mauS.o.thung || mauS.o.mat || mauS.o.hau)) return null;
      let tam = [];
      try { tam = ((Drv.last && Drv.last.added) || []).filter(e => e && !e.IsErase && Drv.isBoard(e)); } catch (e) { tam = []; }
      if (!tam.length) return null;
      setStatus('Đang đổ màu tủ vừa vẽ…');
      try { return await Drv.doMauTu(tam, mauS.o, { gop_ve: true }); } catch (e) { return { ok: false, reason: String(e && e.message || e) }; }
    }

    /* ---- ảnh hiện trạng ---- */
    function veAnh() {
      const el = $('.thumbs'); if (!el) return;
      el.innerHTML = anh.map(a => `<div class="thumb${a.id === xemId ? ' on' : ''}" data-aid="${esc(a.id)}"><button class="im" data-act="anh-xem" title="${esc(a.ten)} — bấm để xem to"><img src="${esc(a.url)}" alt="${esc(a.ten)}"></button><button class="x" data-act="anh-xoa" title="Bỏ ảnh này" aria-label="Bỏ ảnh ${esc(a.ten)}">✕</button></div>`).join('');
    }
    let soTam = 0;
    async function themAnh(files) {
      const ds = [...(files || [])].filter(f => f && /^image\//.test(f.type || ''));
      if (!ds.length) return 0;
      for (const f of ds) {
        const ten = f.name || 'ảnh dán';
        let id = null; try { id = await khoAnh.them({ blob: f, ten, luc: Date.now() }); } catch (e) { /* không lưu được: chỉ giữ trong phiên này */ }
        anh.push({ id: id === null || id === undefined ? 't' + (++soTam) : id, ten, url: URL.createObjectURL(f) });
      }
      veAnh(); setStatus(`Đã thêm ${ds.length} ảnh hiện trạng — bấm vào ảnh để xem to bên cạnh bảng.`);
      return ds.length;
    }
    function xoaAnh(id) {
      const i = anh.findIndex(a => String(a.id) === String(id)); if (i < 0) return;
      const a = anh[i]; anh.splice(i, 1); try { URL.revokeObjectURL(a.url); } catch (e) { /* bỏ qua */ }
      if (typeof a.id === 'number') khoAnh.xoa(a.id).catch(() => {});
      if (String(xemId) === String(id)) dongXem();
      veAnh();
    }
    const xem = $('.xem');
    function moXem(id) {
      const a = anh.find(x => String(x.id) === String(id)); if (!a || !xem) return;
      xemId = a.id; xem.hidden = false; xem.querySelector('img').src = a.url; xem.querySelector('.xemh span').textContent = `${a.ten} (${anh.indexOf(a) + 1}/${anh.length}) — bấm vào ảnh để phóng to`;
      xem.querySelector('.xemb').classList.remove('to'); veAnh();
    }
    function dongXem() { if (xem) { xem.hidden = true; xem.querySelector('img').removeAttribute('src'); } xemId = null; veAnh(); }
    function buocXem(k) { if (!anh.length) return; const i = anh.findIndex(a => String(a.id) === String(xemId)); moXem(anh[(i + k + anh.length) % anh.length].id); }
    if (Ph) {
      // kéo thả ảnh vào bảng: bắt ở window (pha bắt) để Chenfeng không hiểu là thả file vào bản vẽ
      const trongBang = e => { try { return e.composedPath().indexOf(host) >= 0; } catch (err) { return false; } };
      const coFile = e => { try { return [...(e.dataTransfer && e.dataTransfer.types || [])].indexOf('Files') >= 0; } catch (err) { return false; } };
      const dz = () => $('.drop');
      root.addEventListener('dragover', safe(e => { if (!trongBang(e) || !coFile(e)) { if (dz()) dz().classList.remove('keo'); return; } e.preventDefault(); e.stopImmediatePropagation(); if (dz()) dz().classList.add('keo'); }), true);
      root.addEventListener('drop', safe(e => { if (!trongBang(e) || !coFile(e)) return; e.preventDefault(); e.stopImmediatePropagation(); if (dz()) dz().classList.remove('keo'); switchTab('phong'); return themAnh(e.dataTransfer.files).then(n => { if (!n) setStatus('File vừa thả không phải ảnh.'); }); }), true);
      rootEl.addEventListener('paste', safe(e => { const fs = e.clipboardData && e.clipboardData.files; if (fs && fs.length && [...fs].some(f => /^image\//.test(f.type))) { e.preventDefault(); return themAnh(fs); } }));
      napNha(); phongStore.moc();
      khoAnh.tat().then(ds => { for (const r of ds || []) if (r && r.blob) anh.push({ id: r.id, ten: r.ten || 'ảnh', url: URL.createObjectURL(r.blob), nguon: typeof r.nguon === 'string' ? r.nguon : '' }); veAnh(); }).catch(() => {});
    }

    /* ---- PHÒNG ĐÃ ĐO TRÊN ĐIỆN THOẠI (bản 1.24) ---- */
    // Trang "Đo hiện trạng" của xưởng (chạy trên máy chủ của xưởng) giữ số đo trong một kho dùng chung. Bảng ĐỌC kho đó — hai cửa /phong và /anh/<mã> — bằng
    // "chuỗi kết nối" (địa chỉ kho # mã) quản lý cấp trong trang đo: phòng đo xong tự hiện ở thẻ Phòng, không ai phải gửi file.
    // Bảng không gửi gì lên máy chủ đó, không kèm cookie, không ghi cứng địa chỉ xưởng nào; và KHÔNG tự vẽ — lấy phòng / vẽ phòng là do người dùng bấm.
    // Mọi phép tính số đo (cạnh tự suy, chỗ đặt số trên ảnh) do MÁY ĐO làm sẵn trong gói `gui`; ở đây chỉ đọc (Ph.phongDaDo) rồi kẻ lại đúng các nét đó lên ảnh.
    const LS_DO = 'mncf.do.v1';
    const doS = { goc: '', ma: '', da_lay: {}, nguon: '' };      // nguon = khoá của phòng đang nằm ở thẻ Phòng nếu nó được lấy từ máy chủ (để lần lấy sau giữ khung tủ đã đánh dấu)
    const DO = { ds: [], tt: 'chua', luc: 0, lap: 60000, hen: 0, dang: null, luot: 0, luot_anh: 0 };      // tt: chua · dang · xong · mang (không tới được) · tu_choi (mã hết hiệu lực)
    const doNoi = () => !!(doS.goc && doS.ma);
    const luuDo = () => {
      try {
        if (!doNoi()) return root.localStorage.removeItem(LS_DO);
        const k = Object.keys(doS.da_lay); if (k.length > 400) { const con = new Set(DO.ds.map(r => r.khoa)); for (const x of k) if (!con.has(x)) delete doS.da_lay[x]; }
        root.localStorage.setItem(LS_DO, JSON.stringify(doS));
      } catch (e) { /* không lưu được thì thôi: lần sau dán lại chuỗi */ }
    };
    if (inCF && Ph && Ph.docKetNoi) {
      try {
        const j = JSON.parse(root.localStorage.getItem(LS_DO) || 'null') || {}, k = Ph.docKetNoi(`${j.goc || ''}#${j.ma || ''}`);
        if (k.goc) { doS.goc = k.goc; doS.ma = k.ma; if (j.da_lay && typeof j.da_lay === 'object') for (const x of Object.keys(j.da_lay).slice(0, 400)) if (Number(j.da_lay[x]) > 0) doS.da_lay[x] = Number(j.da_lay[x]); doS.nguon = typeof j.nguon === 'string' ? j.nguon : ''; }
      } catch (e) { /* dữ liệu cũ hỏng: coi như chưa nối */ }
    }
    /** Phòng ở thẻ Phòng vừa bị thay bằng phòng khác (mở file, dán mã, phòng mẫu): không còn là phòng lấy từ máy chủ nữa. */
    function phongKhac() { if (phong) delete phong.nguon_do; if (doS.nguon) { doS.nguon = ''; luuDo(); } }
    /** Phòng mẫu chưa sửa gì (công trình vừa tạo): lấy phòng đo về thì thay luôn phòng này, khỏi thêm một phòng mẫu thừa. */
    const laMauChuaSua = p => { try { const bo = q => { const o = Object.assign({}, Ph.chuanHoa(q)); for (const k of ['id', 'goc', 'huong', 'nguon_do', 'ghep']) delete o[k]; return JSON.stringify(o); }; return !p.da_ve && bo(p) === bo(Ph.macDinh()); } catch (e) { return false; } };
    const doMay = () => { try { return new URL(doS.goc).host; } catch (e) { return 'máy chủ'; } };
    const doGoi = duong => root.fetch(doS.goc + duong, { method: 'GET', headers: { authorization: 'Bearer ' + doS.ma }, cache: 'no-store', credentials: 'omit', mode: 'cors' });
    const gioPhut = ms => { const d = new Date(ms), h2 = v => String(v).padStart(2, '0'); return `${h2(d.getHours())}:${h2(d.getMinutes())}`; };
    const ngayGio = ms => { const d = new Date(ms), h2 = v => String(v).padStart(2, '0'); return `${h2(d.getDate())}/${h2(d.getMonth() + 1)} ${gioPhut(ms)}`; };
    function veDo() {
      const el = $('.pdo-than'); if (!el) return;
      if (!doNoi()) {
        if (el.dataset.kieu !== 'chua') {
          el.dataset.kieu = 'chua';
          el.innerHTML = `<p class="hint">Đo bằng trang <b>Đo hiện trạng</b> của xưởng trên điện thoại — phòng đo xong <b>tự hiện ở đây</b>, không phải gửi file. Nối một lần: ở trang đo, người có tài khoản đăng nhập rồi bấm <b>Mã kết nối máy vẽ</b> → <b>Cấp mã</b> → <b>Chép mã</b>, rồi dán vào ô dưới.</p>
<div class="pdo-noi"><input type="text" class="che" data-ui="do-chuoi" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Chuỗi kết nối máy vẽ" placeholder="Dán chuỗi kết nối (https://…#mn-…)"><button class="sec" data-act="do-noi">Nối máy chủ</button></div><div class="pdo-bao"></div>`;
        }
        return;
      }
      if (el.dataset.kieu !== 'noi') { const pd = el.closest('details'); if (pd) pd.open = true; }
      el.dataset.kieu = 'noi';
      const may = esc(doMay());
      const tt = DO.tt === 'tu_choi' ? '<b>Mã kết nối không đúng hoặc đã bị thu hồi</b> — xin chuỗi mới ở trang đo (Mã kết nối máy vẽ), bấm Ngắt rồi nối lại.'
        : DO.tt === 'mang' ? `<b>Không tới được máy chủ ${may}</b> — xem lại mạng rồi bấm Làm mới${DO.luc ? '; danh sách dưới là của lần hỏi trước' : ''}.`
          : !DO.luc ? `Đang hỏi máy chủ ${may}…`
            : `● Đã nối ${may} · ${DO.ds.length ? DO.ds.length + ' phòng đã đo' : 'chưa có phòng nào được đo'} · hỏi lúc ${gioPhut(DO.luc)}`;
      const dong = r => {
        const phu = [r.ct, r.nguoi ? r.nguoi + ' gửi' : '', r.sua_luc ? ngayGio(r.sua_luc) : ''].filter(Boolean).join(' · ');
        const soAnh = r.anh.length ? `${r.anh.length} ảnh${r.anh_thieu ? ` (${r.anh_thieu} ảnh chưa lên máy chủ — điện thoại chưa gửi xong)` : ''}` : '';
        const ghi = r.goi === 'khong' ? '<small class="canh">Phòng này gửi từ trang đo bản cũ — mở lại phòng này trên điện thoại (trang đo tự gửi lại) rồi bấm Làm mới.</small>'
          : r.goi === 'la' ? '<small class="canh">Phòng này gửi từ trang đo bản mới hơn bảng — tải lại trang Chenfeng (F5) để bảng tự cập nhật.</small>'
            : (r.loi.length ? `<small class="canh">Chưa vẽ ngay được: ${esc(r.loi.slice(0, 3).join(' '))}</small>` : '') + (r.bo.length ? `<small>Máy đo chưa đưa sang (mới phác / chưa đủ số): ${esc(r.bo.join(', '))}</small>` : '');
        return `<div class="pdo-r" data-khoa="${esc(r.khoa)}"><div class="t"><b>${esc(r.ten)}</b>${r.moi ? ' <span class="moi">mới</span>' : ''}${r.xong || r.goi !== 'co' ? '' : ' <span class="dang">đang đo</span>'}${phu ? `<small>${esc(phu)}</small>` : ''}${r.tom || soAnh ? `<small>${esc([r.tom, soAnh].filter(Boolean).join(' · '))}</small>` : ''}${ghi}</div>
<div class="n"><button class="sec mini" data-act="do-lay"${r.phong ? '' : ' disabled'} title="Đưa số đo của phòng này vào thẻ Phòng (kèm ảnh đã ghi kích thước) để xem lại — chưa vẽ gì vào bản vẽ">Lấy phòng</button><button class="sec mini" data-act="do-ve"${r.ve_duoc ? '' : ' disabled'} title="Lấy số đo rồi vẽ ngay phòng này vào bản vẽ bằng lệnh phòng của Chenfeng">Lấy &amp; vẽ</button></div></div>`;
      };
      el.innerHTML = `<div class="pdo-tt"><span>${tt}</span><button class="sec mini" data-act="do-moi">Làm mới</button><button class="sec mini" data-act="do-ngat" title="Thôi nối máy chủ này: xoá chuỗi kết nối khỏi máy vẽ này">Ngắt</button></div>` + DO.ds.map(dong).join('');
    }
    /** Hỏi máy chủ danh sách phòng đã đo. Lỗi mạng thì giữ danh sách cũ; mã bị từ chối thì bỏ danh sách (số đo nhà khách) và thôi tự hỏi lại. */
    function doNap() {
      if (!doNoi()) return Promise.resolve();
      if (DO.dang) return DO.dang;
      const luot = ++DO.luot;
      if (DO.tt !== 'xong') DO.tt = 'dang';
      // lần hỏi này xong thì gỡ dấu "đang hỏi" và hẹn lần kế — nhưng CHỈ khi nó còn là lần hỏi hiện hành: người dùng đã ngắt / nối lại thì dấu đó là của lần hỏi mới,
      // lần cũ về sau mà gỡ đi là bấm Làm mới sẽ gửi chồng thêm một lời hỏi nữa
      const dong = () => { if (DO.dang === hua) { DO.dang = null; doHen(); } };
      const hua = (async () => {
        let tt = 'mang', ds = null;
        try {
          const r = await doGoi('/phong');
          if (r.status === 401 || r.status === 403) tt = 'tu_choi';
          else if (r.ok) { const b = await r.json(); ds = Ph.phongDaDo(b && b.phong, doS.da_lay); tt = 'xong'; }
        } catch (e) { tt = 'mang'; }
        if (luot !== DO.luot) return;      // đã ngắt / nối lại trong lúc chờ: bỏ câu trả lời cũ
        DO.tt = tt;
        if (tt === 'xong') { DO.ds = ds; DO.luc = Date.now(); } else if (tt === 'tu_choi') DO.ds = [];
        veDo();
      })().then(dong, dong);
      DO.dang = hua;
      return hua;
    }
    const doDangXem = () => inCF && doNoi() && !panel.hidden && panel.dataset.tabon === 'phong' && document.visibilityState !== 'hidden';
    /** Hẹn lần hỏi kế: chỉ khi thẻ Phòng đang mở trước mắt và mã chưa bị từ chối. */
    function doHen() { clearTimeout(DO.hen); DO.hen = 0; if (doDangXem() && DO.tt !== 'tu_choi') DO.hen = setTimeout(safe(() => { DO.hen = 0; if (doDangXem()) doNap(); }), DO.lap); }
    /** Thẻ Phòng vừa hiện ra (đổi thẻ, mở bảng, quay lại cửa sổ): vẽ khối; danh sách cũ quá một nhịp thì hỏi lại ngay. */
    function doVao() {
      if (!inCF) return;
      veDo();
      if (!doDangXem()) { clearTimeout(DO.hen); DO.hen = 0; return; }
      if (DO.tt !== 'tu_choi' && Date.now() - DO.luc > Math.min(DO.lap, 5000)) doNap(); else doHen();
    }
    /** Kẻ lại lên ảnh đúng các nét + nhãn máy đo đã tính (toạ độ theo điểm ảnh của ảnh gốc a.w × a.h). Không kẻ được thì trả ảnh gốc. */
    async function anhCoNet(blob, a) {
      if (!(a.w > 0 && a.h > 0) || (!a.net.length && !a.chu.length)) return blob;
      const url = URL.createObjectURL(blob);
      try {
        const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('ảnh')); i.src = url; });
        const c = document.createElement('canvas'); c.width = a.w; c.height = a.h;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0, a.w, a.h); x.lineCap = 'round';
        for (const [mau, day] of [['#ffffff', a.co / 4.2], ['#e8281e', a.co / 8.5]]) { x.strokeStyle = mau; x.lineWidth = day; for (const d of a.net) { x.beginPath(); x.moveTo(d[0], d[1]); x.lineTo(d[2], d[3]); x.stroke(); } }
        for (const t of a.chu) {
          x.save(); x.translate(t.x, t.y); x.rotate(t.goc * Math.PI / 180); x.font = `700 ${t.co}px sans-serif`;
          const rong = Math.max(x.measureText(t.text).width, t.co * 0.6) + t.co * 0.7, cao = t.co * 1.35;
          x.fillStyle = '#e8281e'; x.strokeStyle = '#ffffff'; x.lineWidth = t.co / 14; x.beginPath();
          if (x.roundRect) x.roundRect(-rong / 2, -cao / 2, rong, cao, t.co * 0.25); else x.rect(-rong / 2, -cao / 2, rong, cao);
          x.fill(); x.stroke(); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.text, 0, t.co * 0.04); x.restore();
        }
        return await new Promise(res => c.toBlob(b => res(b || blob), 'image/jpeg', 0.9));
      } catch (e) { return blob; } finally { URL.revokeObjectURL(url); }
    }
    /** Ảnh hiện trạng của phòng vừa lấy → dãy "Ảnh hiện trạng": thay ảnh của lần lấy trước (ảnh người dùng tự kéo vào thì giữ). @returns số ảnh đã thêm */
    async function doAnh(r) {
      const luot = ++DO.luot_anh;
      for (const a of anh.filter(x => x.nguon)) xoaAnh(a.id);
      let n = 0;
      for (const a of r.anh) {
        if (!a.tren_may_chu) continue;
        let tep = null;
        try { const q = await doGoi('/anh/' + a.id); if (q.ok) tep = await anhCoNet(await q.blob(), a); } catch (e) { tep = null; }
        if (luot !== DO.luot_anh) return n;      // người dùng đã lấy phòng khác trong lúc tải
        if (!tep) continue;
        const ten = `${a.mat ? 'Mặt ' + a.mat : 'Ảnh chung'} — ${r.ten}${a.ghi ? ' · ' + a.ghi : ''}`;
        let id = null; try { id = await khoAnh.them({ blob: tep, ten, luc: Date.now(), nguon: r.khoa }); } catch (e) { /* không lưu được: chỉ giữ trong phiên này */ }
        anh.push({ id: id === null || id === undefined ? 't' + (++soTam) : id, ten, url: URL.createObjectURL(tep), nguon: r.khoa }); n++;
        veAnh();
      }
      return n;
    }
    /** Đưa phòng đã đo vào thẻ Phòng. Lấy lại CÙNG phòng (máy đo sửa tiếp) thì giữ khung tủ đã đánh dấu, chỗ đặt và bản ghi lần vẽ trước. */
    function doLay(khoa, ve) {
      const r = DO.ds.find(x => x.khoa === khoa); if (!r || !r.phong) return;
      if (busy) return setStatus('Bảng đang vẽ — chờ xong rồi lấy phòng.');
      const moi = clone(r.phong);
      // (bản 1.36) mỗi phòng nhớ nó lấy từ phòng đo nào (nguon_do): lấy lại CÙNG phòng đo → cập nhật đúng phòng đó (giữ mã, ghép, chỗ đặt, khung, bản ghi lần vẽ) và chọn nó;
      // phòng đo khác → thêm phòng MỚI vào công trình (công trình chỉ có một phòng mẫu chưa sửa thì thay phòng đó). Không bao giờ đè phòng khác.
      dongBoNha();
      const cu = nha.phong.find(p => p.nguon_do === khoa), n = moi.tuong.length;
      if (cu) {
        moi.id = cu.id; moi.khung = cu.khung.filter(k => k.tuong < n); if (cu.goc) moi.goc = cu.goc; if (cu.huong) moi.huong = cu.huong; if (cu.da_ve) moi.da_ve = cu.da_ve;
        if (cu.ghep && cu.ghep.tuong_minh < n) moi.ghep = cu.ghep;
      } else if (nha.phong.length === 1 && laMauChuaSua(phong)) { moi.id = phong.id; moi.goc = phong.goc; }
      else { const pm = Ph.phongMoi(nha); moi.id = pm.id; moi.goc = pm.goc; }
      moi.nguon_do = khoa;
      phong = Ph.chuanHoa(moi); selTuong = 0; selKhung = -1; gocKhac.clear(); dongGhep(); phongStore.save(); renderPhong();
      if (r.sua_luc > 0) doS.da_lay[khoa] = r.sua_luc; r.moi = false; luuDo(); veDo();
      const coAnh = r.anh.filter(a => a.tren_may_chu).length;
      setStatus(`Đã lấy phòng “${r.ten}”${r.ct ? ` (${r.ct})` : ''}${coAnh ? ` — đang tải ${coAnh} ảnh có ghi kích thước` : ''}${ve ? '' : '. Soát lại trên mặt bằng rồi bấm “Vẽ phòng vào Chenfeng”.'}`);
      const xongAnh = doAnh(r).then(n => { if (n && !busy && !ve) setStatus(`Đã lấy phòng “${r.ten}” + ${n} ảnh có ghi kích thước. Soát lại trên mặt bằng rồi bấm “Vẽ phòng vào Chenfeng”.`); });
      return ve && r.ve_duoc ? vePhong(false) : xongAnh;
    }
    if (inCF) document.addEventListener('visibilitychange', safe(() => { if (panel.dataset.tabon === 'phong') doVao(); }));

    /* ---- dòng gợi ý của chân bảng: rê chuột / đưa con trỏ bàn phím vào một nút biểu tượng thì ghi liền nút đó làm gì (tooltip của trình duyệt hiện chậm) ---- */
    {
      const gy = $('footer .goiy'), ft = $('footer');
      if (gy && ft) {
        const loi = b => { const ten = b.getAttribute('aria-label') || '', tip = b.getAttribute('title') || ''; return tip && tip !== ten ? `${ten} — ${tip}` : ten; };
        const ghi = e => { const b = e.target && e.target.closest ? e.target.closest('button.ic') : null; gy.textContent = b ? loi(b) : ''; };
        ft.addEventListener('mouseover', safe(ghi)); ft.addEventListener('focusin', safe(ghi));
        ft.addEventListener('mouseleave', safe(() => { gy.textContent = ''; })); ft.addEventListener('focusout', safe(() => { gy.textContent = ''; }));
      }
    }

    /* ---- sự kiện: ô nhập ---- */
    // ô đang gõ (thẻ Tủ, Chuẩn xưởng, dãy khoang): lần gõ đầu nhớ một bước lùi (giống thao tác trên hình), rời ô thì thôi — ↶ Lùi trả về trước khi gõ
    rootEl.addEventListener('focusout', e => { if (e.target === goPK) goPK = null; });
    rootEl.addEventListener('input', safe(e => {
      const t = e.target;
      if (boBep && t.dataset.ui && /^bo-/.test(t.dataset.ui)) { if (t.tagName !== 'SELECT') boInput(t); return; }      // (1.34) ô của Bộ bếp (ô chọn xử lý ở 'change')
      if (boBep && t.dataset.ui && /^bok-/.test(t.dataset.ui)) return;      // (1.35) ô trong ô chọn của bộ: áp ở 'change'
      // (bản 1.28) gõ vào ô toạ độ = muốn đặt tủ tại toạ độ đó → tự chọn "Đặt tại toạ độ" (vẽ xong đúng chỗ đặt thì bảng đã bỏ chọn ô này)
      if (t.dataset.ui === 'ax' || t.dataset.ui === 'ay' || t.dataset.ui === 'az') { const ua = $('[data-ui="useAt"]'); if (ua && String(t.value).trim() !== '') ua.checked = true; capNoi(); }
      if (t.dataset.ui === 'useAt') capNoi();      // nút vẽ ghi "Vẽ tại x, y, z" khi đang tích
      if (t.dataset.ui === 'ct-ten') { nha.ten = String(t.value).slice(0, 80); renderNha(); clearTimeout(tmrP); tmrP = setTimeout(safe(() => phongStore.save({ go: 'ct-ten' })), 160); return; }      // (1.36) tên công trình
      if (t.dataset.ui === 'pg-cach') { if (gh) { const v = parseFloat(String(t.value).replace(',', '.')); gh.cach = isFinite(v) ? v : 0; veNhaSVG(); } return; }
      if (t.dataset.p) { if (t.tagName !== 'SELECT') phongInput(t); return; }      // thẻ Phòng (ô chọn xử lý ở 'change')
      if (t.dataset.lk) {      // bảng loại ngăn kéo
        const i = +t.closest('.lkr').dataset.li, x = spec.ngan_keo.loai[i]; if (!x) return;
        if (t.dataset.lk === 'md') { if (t.checked) spec.ngan_keo.mac_dinh = x.ma; }
        else if (t.dataset.lk === 'mau_id') x.mau_id = Math.max(0, Math.round(parseFloat(t.value) || 0));
        else if (t.dataset.lk === 'ts') x.ts = Core.parseTS(t.value);
        else x.ten = t.value;
        later();
      }
      else if (t.dataset.nem) {      // (bản 1.32) cỡ nệm → phủ bì giường
        if (goPK !== t) { nho(); goPK = t; }
        const n = nemCua(spec), v = parseFloat(String(t.value).replace(',', '.')), r = t.dataset.nem === 'r' ? v : n[0], d = t.dataset.nem === 'd' ? v : n[1];
        if (r > 0 && d > 0) { const pb = Core.phuBiGiuong(spec, r, d); spec.rong = pb.rong; spec.sau_thung = pb.sau_thung; napO(); later(); }
      }
      else if (t.dataset.bep) {      // (bản 1.33) ô Tủ bếp
        if (goPK !== t) { nho(); goPK = t; }
        const chon = t.tagName === 'SELECT', kb = t.dataset.bep, cb0 = LUI_CB.indexOf(kb) >= 0 ? docChuanBep()[kb] : undefined;
        if (datBepO(t.dataset.bep, t.value, chon)) {
          // (vòng soát 2 — 1.39.0) ô kết cấu (Thân tủ / Treo tủ) ghi CHUẨN BẾP của máy: nhớ giá trị cũ theo bước ↶ Lùi vừa chụp — lùi bước đó trả cả chuẩn
          if (LUI_CB.indexOf(kb) >= 0 && hist.length) luiCb.push({ h: hist[hist.length - 1], k: kb, cu: cb0 === undefined ? null : cb0, moi: docChuanBep()[kb] }); napO(); if (chon) { capLoai(); renderBays(); rebuild(); } else later();
          if (t.dataset.bep === 'treo' || t.dataset.bep === 'ket_cau_chan') { const k = t.dataset.bep; renderSP(); const el = $(`[data-bep="${k}"]`); if (el) el.focus(); } }      // (1.37.3) ô Thanh treo chỉ có ở kiểu cũ; (1.39.0) chữ ô Nóc / Chân theo kết cấu
      }
      else if (t.dataset.bepNk) {      // tủ ngăn kéo bếp: số ngăn, cao mặt ngăn trên cùng (mặt nông đựng thìa đũa — chuẩn nk_nong)
        const c = spec.khoang[0] && (spec.khoang[0].o || []).find(x => x.kieu === 'nk_trum'), v = parseFloat(String(t.value).replace(',', '.'));
        if (c && isFinite(v) && v > 0) {
          if (goPK !== t) { nho(); goPK = t; }
          // (1.33 vòng soát 2) cao ngăn trên ngoài khoảng chuẩn (đang gõ dở, hay số lạ) thì KHÔNG ghi vào chuẩn bếp — datBep sẽ kẹp về mép khoảng mà ô vẫn hiện số gõ
          const kh = (Core.SO_BEP && Core.SO_BEP.nk_nong) || [100, 400];
          if (t.dataset.bepNk === 'so') c.so = Math.max(1, Math.min(6, Math.round(v))); else { c.cao = [v]; if (v >= kh[0] && v <= kh[1]) { spec = Core.datBep(spec, { nk_nong: v }); luuChuanBep(['nk_nong']); } }
          later();
        }
      }
      else if (t.dataset.k && (/^giuong\.(lop|lop_dau|ho_nem)$/.test(t.dataset.k) || (t.dataset.k === 'van.t' && loaiDangLam() === 'giuong'))) {      // đổi số lớp / khe / dày ván: giữ cỡ nệm, phủ bì đi theo
        if (goPK !== t) { nho(); goPK = t; }
        const n = nemCua(spec); setP(spec, t.dataset.k, t.value); spec = Core.normalize(spec);
        const pb = Core.phuBiGiuong(spec, n[0], n[1]); spec.rong = pb.rong; spec.sau_thung = pb.sau_thung; napO(); later();
      }
      else if (t.dataset.k) { if (goPK !== t) { nho(); goPK = t; } if (t.dataset.k === 'rong' && rongBepCu == null && loaiDangLam() === 'bep') rongBepCu = spec.rong; setP(spec, t.dataset.k, t.type === 'checkbox' ? t.checked : t.value); if (t.dataset.k === 'doc.bat' || t.dataset.k === 'doc.ben_cao') batGCT(t); if (t.dataset.k === 'dot_nghieng.bat') batGiay(t); if (/^bo_cong\.(bat|ben|chan|rong)$/.test(t.dataset.k)) batBoCong(t); if (t.dataset.k === 'den.bat') batDen(t); if (/^(cao|sau_thung|chan\.cao)$/.test(t.dataset.k)) goChuanBep(t); if (t.dataset.k === 'giuong.kieu' || t.dataset.k === 'giuong.nk_ben') { spec = Core.normalize(spec); renderSP(); } if (t.dataset.k === 'hau.kieu') { setP(spec, 'hau.t', t.value === 'day' ? getP(spec, 'van.t') : Core.DEFAULT_SPEC.hau.t); spec = Core.normalize(spec); renderSettings(); } else if (t.dataset.k === 'canh.loai_ban_le' || t.dataset.k === 'thung.noc_day' || t.dataset.k === 'ngan_keo.khung_mat') { spec = Core.normalize(spec); renderSettings(); }
        else if (t.dataset.k === 'ngan_keo.ray' && t.closest('.settings')) { const co = !!(spec.ngan_keo.khung_mat && parseFloat(t.value) > 0), hien = !!$('.settings [data-k="ngan_keo.khe_tren"]'); if (co === hien && !t.__mncfRay) { t.__mncfRay = 1; t.addEventListener('change', () => { spec = Core.normalize(spec); renderSettings(); }, { once: true }); } } later(); }
      else if (t.dataset.b) { if (t.dataset.b !== 'dot' && goPK !== t) { nho(); goPK = t; } readBay(t.closest('.bay')); later(); }
      else if (t.dataset.ui === 'doors') { showDoors = t.checked; paintView(); }
      else if (t.dataset.ui === 'kho-tim') laterKho();
      else if (t.dataset.ui === 'vl-tim') laterVL();
      else if (t.dataset.ui === 'vl-tudong') { mauS.tu_dong = !!t.checked; luuMau(); setStatus(mauS.tu_dong ? 'Đã bật: tủ và mẫu kho vẽ mới tự đổ màu theo 3 ô của thẻ Màu.' : 'Đã tắt tự đổ màu cho tủ vẽ mới.'); }
    }));
    // ô "Đợt": nhớ trạng thái lúc bắt đầu gõ để ngăn kéo / suốt treo đi theo đợt; rời ô thì ghi lại danh sách đã chuẩn hoá
    rootEl.addEventListener('focusin', safe(e => {
      const t = e.target;
      // thẻ Phòng: đang gõ ở dòng tường / cửa / cột nào thì tường đó sáng lên trên mặt bằng (để biết đang sửa cạnh nào của hình)
      if (t.dataset && t.dataset.p && phong && t.closest) {
        const ks = t.dataset.p.split('.'); let i = -1;
        if (ks[0] === 'tuong') i = +ks[1]; else if ((ks[0] === 'mo' || ks[0] === 'can' || ks[0] === 'khung' || ks[0] === 'dn' || ks[0] === 'con') && phong[ks[0]] && phong[ks[0]][+ks[1]]) i = phong[ks[0]][+ks[1]].tuong;
        if (ks[0] === 'con' && ks[2] === 'cua' && phong.con[+ks[1]] && phong.con[+ks[1]].cua[+ks[3]]) i = `${phong.con[+ks[1]].id}.${phong.con[+ks[1]].cua[+ks[3]].mat}`;      // (1.41.0) dòng cửa phụ → mặt vách của nó
        if (ks[0] === 'con' && selCon !== +ks[1]) { selCon = +ks[1]; $$('.pcard[data-pcj]').forEach(c => c.classList.toggle('on', +c.dataset.pcj === selCon)); }
        if ((typeof i === 'string' || i >= 0) && i !== selTuong && (typeof i !== 'string' || (hinh && Ph.tuongTheoMa(hinh, i)))) { selTuong = i; paintPhong(); }
      }
      if (!t.dataset || t.dataset.b !== 'dot') return;
      const i = +t.closest('.bay').dataset.i, k = spec.khoang[i];
      dotSnap = k ? { i, dot: k.dot.slice(), o: clone(k.o || []), truoc: chup() } : null;
    }));
    rootEl.addEventListener('focusout', safe(e => {
      const t = e.target; if (!t.dataset || t.dataset.b !== 'dot') return;
      const truoc = dotSnap && dotSnap.truoc; dotSnap = null;
      clearTimeout(tmr); rebuild();
      if (truoc && truoc !== chup()) nho(truoc);
    }));
    /* ---- bản 1.28: PHÀO và CỘT sửa ngay trên hình (anh Thanh 06/10/2026: "phải có nút trên hình cho nó nhanh … chọn trên ảnh thêm phào sửa phào luôn") ---- */
    const TEN_PHAO = { trai: 'trái', phai: 'phải', tren: 'trên' }, PHAO_MD = Core.DEFAULT_SPEC.phao.trai;
    function datPhao(ben, v) {
      if (loaiDangLam() === 'bep') { sel = null; renderBar(); return; }      // (1.33 vòng soát 2) tủ bếp không có phào — normalize đặt lại 0, đừng báo "đã thêm"
      v = Math.max(0, Math.round(v * 10) / 10);
      const ds = ben === '*' ? ['trai', 'phai', 'tren'] : [ben];
      if (ds.every(b => Math.abs(spec.phao[b] - v) < 0.05)) { renderBar(); return; }
      nho(); ds.forEach(b => { spec.phao[b] = v; }); napO(); rebuild();
      setStatus(ben === '*' ? `Phào trái, phải, trên đều ${hien(v)}.` : v > 0 ? `Phào ${TEN_PHAO[ben]} rộng ${hien(v)}.` : `Đã bỏ phào ${TEN_PHAO[ben]}.`);
    }
    function applyPhao(inp) {
      if (!sel || sel.loai !== 'phao') return;
      const v = parseFloat(String(inp.value).replace(',', '.'));
      if (!isFinite(v) || v < 0) { inp.value = fmt(spec.phao[sel.ben]); return; }
      datPhao(sel.ben, v);
    }
    // các cột trong thông số (khấu cột) nằm trùm khoảng x0 … x1 (toạ độ ngang của cây cột trên hình nhìn từ trên xuống) → [{ ben: 'trai' | 'phai' | 'giua', i }]
    function cotCua(x0, x1) {
      const k = spec.khau || {}, W = spec.rong, ds = [];
      if (k.trai && k.trai.rong > 0 && k.trai.sau > 0 && x0 < k.trai.rong - 0.5) ds.push({ ben: 'trai' });
      (k.giua || []).forEach((q, i) => { if (q && q.rong > 0 && q.sau > 0 && q.cach < x1 - 0.5 && q.cach + q.rong > x0 + 0.5) ds.push({ ben: 'giua', i }); });
      if (k.phai && k.phai.rong > 0 && k.phai.sau > 0 && x1 > W - k.phai.rong + 0.5) ds.push({ ben: 'phai' });
      return ds;
    }
    function boCot(ds) {
      if (!ds.length) return;
      nho();
      const k = spec.khau, boGiua = new Set(ds.filter(d => d.ben === 'giua').map(d => d.i));
      for (const d of ds) if (d.ben !== 'giua') k[d.ben] = { rong: 0, sau: 0 };
      k.giua = (k.giua || []).filter((q, i) => !boGiua.has(i));
      sel = null; napO(); rebuild();
      setStatus(`Đã bỏ khấu ${ds.length > 1 ? ds.length + ' cột' : 'cột'} — tủ không còn khoét quanh ${ds.length > 1 ? 'các cột đó' : 'cột đó'}. ↶ Lùi để lấy lại.`);
    }
    function applyZ(inp) {
      if (!sel || sel.loai !== 'dot') return;
      const i = sel.khoang, j = sel.idx, cu = spec.khoang[i].dot[j], v = parseFloat(String(inp.value).replace(',', '.'));
      if (!isFinite(v)) { inp.value = fmt(cu); return; }
      const [lo, hi] = limits(i, j), z = Math.round(clamp(v, lo, hi) * 10) / 10, truoc = chup();
      if (moveDot(i, j, z)) { nho(truoc); rebuild(); } else inp.value = fmt(cu);
      if (Math.abs(z - v) > 0.05) setStatus(`Đợt này chỉ đặt được trong khoảng +${hien(lo)} … +${hien(hi)}.`);
    }
    function applyWL(inp) {
      if (!sel || sel.loai !== 'vach') return;
      const w = (model && model.info.khoang) || [], cu = w[sel.idx - 1], v = parseFloat(String(inp.value).replace(',', '.'));
      if (!isFinite(v)) { inp.value = fmt(cu); return; }
      const truoc = chup();
      if (doiVach(sel.idx, v)) { nho(truoc); renderBays(); rebuild(); } else inp.value = fmt(cu);
      const tong = cu + w[sel.idx];
      if (v < RONG_MIN - 0.05 || v > tong - RONG_MIN + 0.05) setStatus(`Vách này chỉ dời được để khoang trái lọt lòng ${hien(RONG_MIN)} … ${hien(tong - RONG_MIN)}.`);
    }
    rootEl.addEventListener('pointerdown', () => { boNhan = true; }, true);
    // nhả chuột: lần bấm (click) chạy trong cùng nhịp với pointerup — lần vẽ lại hoãn chạy SAU nó
    const nhaBo = () => setTimeout(safe(() => { boNhan = false; const f = boHoan; boHoan = null; if (f) f(); }), 0);
    window.addEventListener('pointerup', nhaBo, true); window.addEventListener('pointercancel', nhaBo, true);      // nhả ngoài bảng (kéo ra ngoài) cũng tính
    rootEl.addEventListener('change', safe(e => {
      const t = e.target;
      if (boBep && t.dataset.ui && /^bok-tl-/.test(t.dataset.ui)) return goMayTL(t);
      // (vòng soát 1.37.0) rời ô vì đang BẤM chuột vào chỗ khác (chip / nút): vẽ lại sau khi nhả chuột — vẽ ngay lúc này (giữa mousedown và mouseup) là dòng báo mới
      // phía trên đẩy thẻ xuống, mouseup rơi chỗ khác, mất lần bấm
      if (boBep && t.dataset.ui && /^bo-/.test(t.dataset.ui)) { if (t.tagName === 'SELECT') boChon1(t); else { boGo = null; if (boTmr) { clearTimeout(boTmr); boTmr = 0; const giu = t.dataset.ui === 'bo-tay-rong', f = () => { if (boBep) veBoView({ giuTay: giu }); }; if (boNhan) boHoan = f; else f(); } } return; }      // (1.37.0) rời ô rộng của thẻ khoang: chỉ ghi số, không dựng lại thẻ (lần bấm sang thẻ / nút khác không mất đích)      // rời ô: chỉ vẽ lại khi còn lần chia đang chờ (vẽ lại lúc bấm nút làm mất lần bấm)
      if (t.dataset.ui === 'file' && t.files && t.files[0]) {
        if (busy) { t.value = ''; return setStatus('Đang vẽ — chờ lần vẽ xong rồi hẵng mở file.'); }      // (vòng soát 1.34)
        t.files[0].text().then(txt => { try { const o = JSON.parse(txt), nc = Core.nangCap(o.spec || o, o.spec ? o.mncf : undefined), moi = Core.roiDay(Core.normalize(nc.spec)), bc = doiLoaiBoCho(moi); spec = moi; noi = null; khauCho = null; renderAll(); setStatus([`Đã mở file ${Core.TEN_SP[Core.loaiSP(spec)].toLowerCase()}${bc}.`].concat(nc.doi).join(' ')); } catch (err) { setStatus('File không đọc được.'); } t.value = ''; }).catch(() => setStatus('File không đọc được.'));
      } else if (t.dataset.ui === 'cad-file' && t.files && t.files[0]) {
        docCad(t.files[0]); t.value = '';
      } else if (t.dataset.ui === 'phong-file' && t.files && t.files[0]) {
        t.files[0].text().then(txt => {
          const c = Ph.docNha(txt);      // (1.36) file công trình ({ phong: [...] }) = công trình MỚI, không đè công trình đang mở
          if (c && busy) { t.value = ''; return setStatus('Bảng đang vẽ — chờ xong rồi hẵng mở file công trình.'); }
          if (c) { dongBoNha(); khoNha.ghi(nha, false); dongGhep(); c.id = khoNha.idMoi(); nha = Ph.datNha(c).ct; phong = nha.phong.find(q => q.id === nha.chon) || nha.phong[0]; selTuong = 0; selKhung = -1; gocKhac.clear(); khoNha.ghi(nha); phongStore.moc(); phongStore.save({ lui: true }); renderPhong(); setStatus(`Đã mở công trình “${nha.ten}” (${nha.phong.length} phòng).`); t.value = ''; return; }
          const o = Ph.docMa(txt); if (o) { phongKhac(); thayPhong(o); selTuong = 0; selKhung = -1; gocKhac.clear(); phongStore.save(); renderPhong(); setStatus(`Đã mở phòng “${o.ten}”.`); } else setStatus('File không phải file phòng.'); t.value = '';
        }).catch(() => setStatus('File không đọc được.'));
      } else if (t.dataset.ui === 'anh-file') { const fs = [...(t.files || [])]; t.value = ''; return themAnh(fs); }
      else if (t.dataset.ui === 'ct') { const v = t.value; if (busy) { t.value = nha.id; return setStatus('Bảng đang vẽ — chờ xong rồi hẵng đổi công trình.'); } return moCongTrinh(v); }      // (1.36) đổi / tạo công trình (đang vẽ thì không: lượt vẽ cả nhà đọc phòng của công trình đang mở)
      else if (t.dataset.ui === 'pg-phong' || t.dataset.ui === 'pg-tuong' || t.dataset.ui === 'pg-minh') { if (!gh) return; if (t.dataset.ui === 'pg-phong') { gh.dich = t.value; gh.tuong = 0; } else gh[t.dataset.ui === 'pg-tuong' ? 'tuong' : 'minh'] = +t.value; veGhep(); veNhaSVG(); }
      else if (t.dataset.p) { if (t.tagName === 'SELECT') phongInput(t); else if (/\.ten$/.test(t.dataset.p)) { phongStore.save(); renderPhong(); } }
      else if (t.dataset.kp === 'mau') { if (kpop >= 0 && phong.khung[kpop]) { setP(phong, `khung.${kpop}.mau`, t.value); phongStore.save(); renderPhong(); } }
      else if (t.dataset.cs) suaSoCC(t);
      else if (t.dataset.ui === 'kho-loai') return khoXep(t.value, false);
      else if (t.dataset.ui === 'kho-dir') { if (t.value) return khoDoiDir(t.value); }
      else if (t.dataset.ui === 'vl-nhom') { vl.loc = t.value; veDS(); }
      else if (t.dataset.ed === 'z') applyZ(t);
      else if (t.dataset.ed === 'wl') applyWL(t);
      else if (t.dataset.ed === 'phao') applyPhao(t);
      else if ((t.dataset.bep && t.tagName !== 'SELECT') || t.dataset.bepNk) { clearTimeout(tmr); rebuild(); napBep(t); }      // (1.33 vòng soát 2) rời ô Tủ bếp: dựng ngay rồi ô hiện số thật đang dùng
      else if (t.dataset.ed === 'loai') { const c = sel && sel.loai === 'o' ? cellFor(sel.khoang, sel.tu) : null; if (c && c.kieu && c.kieu !== 'suot') setCell(c, c.kieu, c.so, t.value); }
    }));
    rootEl.addEventListener('keydown', safe(e => {
      if (boBep && (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.bov [data-bo-dau], .bov [data-bo-tl]')) { e.preventDefault(); e.target.closest('.bov [data-bo-dau], .bov [data-bo-tl]').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); return; }
      if (boBep && e.key === 'Enter' && e.target.dataset && /^bok-tl-/.test(e.target.dataset.ui || '')) { e.preventDefault(); goMayTL(e.target); return; }
      // (vòng soát 1.37.0) con trỏ đang ở ô rộng của thẻ: dựng lại thẻ (không thì thẻ vẫn sáng + còn hàng chip), con trỏ về lại ô đó
      if (boBep && e.key === 'Escape' && boChon && panel.dataset.tabon !== 'phong' && !dlg) { e.preventDefault(); const a = sh.activeElement, id = a && a.dataset && a.dataset.ui === 'bo-tay-rong' ? a.dataset.id : null;
        boChon = null; boTayId = null; boTayTren = false; if (id) { boGo = null; if (boTmr) { clearTimeout(boTmr); boTmr = 0; } }
        veBoView({ tay: !!id }); const n = id && $(`.botay [data-ui="bo-tay-rong"][data-id="${id}"]`); if (n) n.focus({ preventScroll: true }); return; }
      // (1.37.0) Enter ở ô rộng của thẻ khoang: chia lại + dựng lại đủ thẻ, con trỏ ở lại ô đó
      if (boBep && e.key === 'Enter' && e.target.dataset && e.target.dataset.ui === 'bo-tay-rong') { e.preventDefault(); const id = e.target.dataset.id; boGo = null; if (boTmr) { clearTimeout(boTmr); boTmr = 0; } veBoView({ tay: true }); const n = $(`.botay [data-ui="bo-tay-rong"][data-id="${id}"]`); if (n) { n.focus({ preventScroll: true }); n.select(); } return; }
      if (e.key === 'Escape' && xem && !xem.hidden) { e.preventDefault(); dongXem(); }
      else if (xem && !xem.hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); buocXem(e.key === 'ArrowRight' ? 1 : -1); }
      else if (e.key === 'Enter' && e.target.dataset && e.target.dataset.ed === 'z') { e.preventDefault(); applyZ(e.target); }
      else if (e.key === 'Enter' && e.target.dataset && e.target.dataset.ed === 'wl') { e.preventDefault(); applyWL(e.target); }
      else if (e.key === 'Enter' && e.target.dataset && e.target.dataset.ed === 'phao') { e.preventDefault(); applyPhao(e.target); }
      else if (e.key === 'Escape' && cheDoVach) { e.preventDefault(); datCheDoVach(false); setStatus(''); }
      else if (e.key === 'Escape' && keoK && keoK.dang) { e.preventDefault(); huyKeo(); }
      else if (e.key === 'Escape' && veMD) { e.preventDefault(); datVeMD(false); setStatus('Đã thôi vẽ khung trên mặt đứng.'); }
      else if (e.key === 'Escape' && kpop >= 0 && !dlg && panel.dataset.tabon === 'phong' && !oSua) { e.preventDefault(); kpop = -1; veKpop(); }
      else if (e.key === 'Enter' && e.target.dataset && e.target.dataset.ui === 'kho-tim') { e.preventDefault(); clearTimeout(tmrKho); kho.tim = String(e.target.value).trim(); kho.trang = 1; veLuoi(); }
      else if (e.key === 'Enter' && e.target.dataset && e.target.dataset.ui === 'vl-tim') { e.preventDefault(); clearTimeout(tmrVL); vl.tim = String(e.target.value).trim(); veDS(); }
      else if (e.key === 'Enter' && e.target.dataset && e.target.dataset.ui === 'do-chuoi') { e.preventDefault(); const nut = $('[data-act="do-noi"]'); if (nut) nut.click(); }
      else if (e.key === 'Escape' && moLoai) { e.preventDefault(); moLoai = false; renderBar(); }
      // Ctrl+Z ngoài ô nhập = lùi thao tác trên hình (trong ô nhập thì để trình duyệt lùi chữ đang gõ)
      else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && String(e.key).toLowerCase() === 'z' && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); if (panel.dataset.tabon === 'phong') luiPhong(); else lui(); }      // thẻ Phòng có sổ lùi riêng (khung, số đo của phòng)
      else if (e.key === 'Escape' && dlg && !sel) { e.preventDefault(); escDlg(); }      // hộp chỉnh tủ / hộp chọn chỗ: Esc = đóng hộp (đang chọn một ô trên hình thì Esc bỏ chọn trước)
    }));

    /* ---- sự kiện: hình đứng (kéo đợt, chọn ô / đợt, bàn phím) ---- */
    const svgScale = () => { const g = view.querySelector('svg'); if (!g) return null; const r = g.getBoundingClientRect(), vb = g.viewBox.baseVal; return r.height > 0 && vb.height > 0 ? { k: r.height / vb.height, top: r.top, y0: vb.y } : null; };
    const zAt = y => { const s = svgScale(); return s ? spec.cao - (s.y0 + (y - s.top) / s.k) : 0; };
    const xAt = x => { const g = view.querySelector('svg'); if (!g) return 0; const r = g.getBoundingClientRect(), vb = g.viewBox.baseVal; return r.width > 0 ? vb.x + (x - r.left) * vb.width / r.width : 0; };
    view.addEventListener('pointerdown', safe(e => {
      if (e.button || drag) return;
      // hình 3D: kéo để xoay. Chỉ giữ con trỏ khi đã kéo thật (≥ 4 px) — giữ ngay từ lúc bấm thì lần bấm thường (chọn phào / cột) mất đích
      boClickXoay = false;
      if (xem3d) { xoay = { id: e.pointerId, x: e.clientX, y: e.clientY, az: goc3d.az, el: goc3d.el, moved: false }; return; }
      const v = !cheDoVach && e.target.closest && e.target.closest('[data-vach]');
      if (v) {
        const idx = +v.dataset.vach, s = svgScale(), w = (model && model.info.khoang) || [];
        if (!s || !(w[idx - 1] > 0) || !(w[idx] > 0)) return;
        drag = { vach: idx, id: e.pointerId, x0: e.clientX, w0: w[idx - 1], k: s.k, moved: false };
        try { view.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
        return;
      }
      if (cheDoVach) return;
      const d = e.target.closest && e.target.closest('[data-dot]'); if (!d) return;
      const [i, j] = d.dataset.dot.split(':').map(Number), s = svgScale();
      if (!s || !spec.khoang[i] || spec.khoang[i].dot[j] === undefined) return;
      drag = { i, j, id: e.pointerId, y0: e.clientY, z0: spec.khoang[i].dot[j], k: s.k, moved: false };
      try { view.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
    }));
    // Màn hình cảm ứng: Chromium không áp dụng touch-action cho phần tử con của SVG (đã thử: vẫn cuộn trang rồi huỷ thao tác kéo),
    // nên chặn cuộn ngay từ touchstart khi ngón tay đặt lên một đợt; chạm chỗ khác trên hình thì trang vẫn cuộn bình thường.
    view.addEventListener('touchstart', safe(e => { if (e.cancelable && e.target.closest && e.target.closest('[data-dot],[data-vach]')) e.preventDefault(); }), { passive: false });
    // đưa đợt đang kéo tới vị trí con trỏ (bắt bước, chặn trong giới hạn); trả về true nếu hình đã vẽ lại
    function dragTo(y, x) {
      if (drag.vach) {      // kéo vách sang trái / phải
        if (!drag.moved && Math.abs(x - drag.x0) < 3) return false;
        if (!drag.moved) { drag.moved = true; view.classList.add('keov'); sel = { loai: 'vach', idx: drag.vach }; nho(); }
        if (!doiVach(drag.vach, Math.round((drag.w0 + (x - drag.x0) / drag.k) / BUOC_KEO) * BUOC_KEO)) return false;
        rebuild(true); return true;
      }
      if (!drag.moved && Math.abs(y - drag.y0) < 3) return false;      // rung tay khi bấm chưa tính là kéo
      if (!drag.moved) { drag.moved = true; view.classList.add('keo'); sel = { loai: 'dot', khoang: drag.i, idx: drag.j }; nho(); }
      const [lo, hi] = limits(drag.i, drag.j);
      const z = clamp(Math.round((drag.z0 + (drag.y0 - y) / drag.k) / BUOC_KEO) * BUOC_KEO, lo, hi);
      if (!moveDot(drag.i, drag.j, z)) return false;
      rebuild(true); return true;
    }
    view.addEventListener('pointermove', safe(e => { if (drag && e.pointerId === drag.id) dragTo(e.clientY, e.clientX); }));
    view.addEventListener('pointermove', safe(e => {
      if (!xoay || e.pointerId !== xoay.id) return;
      if (!xoay.moved && !(e.buttons & 1)) { xoay = null; return; }      // nhả chuột ở ngoài hình trước khi kịp kéo: thôi xoay (không thì hình tự xoay theo chuột)
      const dx = e.clientX - xoay.x, dy = e.clientY - xoay.y;
      if (!xoay.moved) { if (Math.hypot(dx, dy) < 4) return; xoay.moved = true; try { view.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ } }
      goc3d.az = clamp(xoay.az + dx * 0.4, -85, 85); goc3d.el = clamp(xoay.el + dy * 0.3, 0, 75); veLai3d();
    }));
    const thoiXoay = safe(e => { if (!xoay || e.pointerId !== xoay.id) return; if (xoay.moved) boClickXoay = true; xoay = null; try { view.releasePointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ } });
    view.addEventListener('pointerup', thoiXoay); view.addEventListener('pointercancel', thoiXoay); view.addEventListener('lostpointercapture', thoiXoay);
    const endDrag = safe(e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.type === 'pointerup') dragTo(e.clientY, e.clientX);      // màn hình cảm ứng có thể gộp mất lần di chuyển cuối: lấy vị trí lúc nhấc tay
      const d = drag; drag = null; view.classList.remove('keo'); view.classList.remove('keov');
      try { view.releasePointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
      if (d.vach) { sel = { loai: 'vach', idx: d.vach }; dragEnd = Date.now(); if (d.moved) { renderBays(); rebuild(); } else { paintView(); renderBar(); } return; }
      sel = { loai: 'dot', khoang: d.i, idx: d.j };
      if (d.moved) { dragEnd = Date.now(); rebuild(); } else { paintView(); renderBar(); }
    });
    view.addEventListener('pointerup', endDrag); view.addEventListener('pointercancel', endDrag); view.addEventListener('lostpointercapture', endDrag);
    view.addEventListener('keydown', safe(e => {
      const key = e.key;
      if (key === 'Escape') { if (sel) { e.preventDefault(); sel = null; paintView(); renderBar(); } return; }
      if (!/^Arrow/.test(key) && key !== 'Delete' && key !== 'Backspace') return;
      e.preventDefault();
      if (xem3d && /^Arrow/.test(key)) {      // hình 3D: mũi tên xoay góc nhìn (kể cả khi đang chọn phào / cột)
        if (key === 'ArrowLeft' || key === 'ArrowRight') goc3d.az = clamp(goc3d.az + (key === 'ArrowRight' ? 10 : -10), -85, 85);
        else goc3d.el = clamp(goc3d.el + (key === 'ArrowUp' ? 5 : -5), 0, 75);
        paintView(); return;
      }
      if (sel && sel.loai === 'phao') { if (key === 'Delete' || key === 'Backspace') datPhao(sel.ben, 0); return; }
      if (sel && sel.loai === 'cot') { if (key === 'Delete' || key === 'Backspace') boCot(cotCua(sel.x0, sel.x1)); return; }
      if (xem3d) return;
      if (sel && sel.loai === 'vach') {
        if (key === 'ArrowLeft' || key === 'ArrowRight') {
          const w = (model && model.info.khoang) || [], truoc = chup(), gop = nhich && nhich.v === sel.idx && Date.now() - nhich.t < 2500;
          if (doiVach(sel.idx, w[sel.idx - 1] + (e.shiftKey ? 10 : 1) * (key === 'ArrowRight' ? 1 : -1))) { if (!gop) nho(truoc); nhich = { v: sel.idx, t: Date.now() }; renderBays(); rebuild(); }
        } else if (key === 'Delete' || key === 'Backspace') xoaVach(sel.idx);
        return;
      }
      if (sel && sel.loai === 'dot') {
        const i = sel.khoang, j = sel.idx;
        if (key === 'ArrowUp' || key === 'ArrowDown') {
          const [lo, hi] = limits(i, j), truoc = chup(), gop = nhich && nhich.i === i && nhich.j === j && Date.now() - nhich.t < 2500;      // nhích liên tiếp cùng một đợt = 1 bước lùi
          if (moveDot(i, j, clamp(spec.khoang[i].dot[j] + (e.shiftKey ? 10 : 1) * (key === 'ArrowUp' ? 1 : -1), lo, hi))) { if (!gop) nho(truoc); nhich = { i, j, t: Date.now() }; rebuild(); }
        }
        else if (key === 'Delete' || key === 'Backspace') delDot(i, j);
        return;
      }
      const cur = sel ? cellFor(sel.khoang, sel.tu) : null;
      if (!cur) { const c = cellsOf(0)[0]; if (c && /^Arrow/.test(key)) selCell(c); return; }      // chưa chọn gì: mũi tên chọn ô đầu tiên
      if (key === 'Delete' || key === 'Backspace') { if (cur.kieu) setCell(cur, ''); return; }
      if (key === 'ArrowUp' || key === 'ArrowDown') { const cs = cellsOf(cur.khoang), c = cs[cs.indexOf(cur) + (key === 'ArrowUp' ? 1 : -1)]; if (c) selCell(c); return; }
      const cs = cellsOf(cur.khoang + (key === 'ArrowRight' ? 1 : -1)), mid = (cur.z0 + cur.z1) / 2;
      if (cs.length) selCell(cs.find(c => mid >= c.z0 - 20 && mid <= c.z1 + 20) || cs[0]);
    }));
    let rz = 0;
    root.addEventListener('resize', safe(() => { clearTimeout(rz); rz = setTimeout(safe(() => { if (model && !panel.hidden) { paintView(); if (Ph && !$('[data-pane="phong"]').hidden) paintPhong(); } }), 150); }));

    /* ---- sự kiện: bấm ---- */
    rootEl.addEventListener('click', safe(e => {
      // bảng chọn loại bằng hình đang mở mà bấm ra ngoài → đóng
      if (moLoai && !e.target.closest('.lpop,[data-ed="loai-hinh"]')) { moLoai = false; renderBar(); }
      // nút trên thanh sửa
      const ed = e.target.closest('[data-ed]');
      if (ed) {
        const a = ed.dataset.ed;
        if (sel && sel.loai === 'o') {
          const c = cellFor(sel.khoang, sel.tu); if (!c) return;
          if (a === 'kieu') setCell(c, ed.dataset.v, c.so);
          else if ((a === 'so-' || a === 'so+') && c.kieu && c.kieu !== 'suot') setCell(c, c.kieu, clamp(c.so + (a === 'so+' ? 1 : -1), 1, 12));
          else if (a === 'split') { if (addDot(c, (c.z0 + c.z1 - spec.van.t) / 2)) rebuild(); }
          else if (a === 'loai-hinh') { moLoai = !moLoai; renderBar(); }
          else if (a === 'loai-chon') { moLoai = false; barHTML = null; if (c.kieu && c.kieu !== 'suot') setCell(c, c.kieu, c.so, ed.dataset.v); else renderBar(); }
        } else if (sel && sel.loai === 'phao') {
          if (a === 'phao-bo') datPhao(sel.ben, 0);
          else if (a === 'phao-them') datPhao(sel.ben, PHAO_MD);
          else if (a === 'phao-ca3') datPhao('*', spec.phao[sel.ben] > 0 ? spec.phao[sel.ben] : PHAO_MD);
        } else if (sel && sel.loai === 'cot') {
          if (a === 'cot-bo') boCot(cotCua(sel.x0, sel.x1));
          else if (a === 'cot-bo-het') boCot(cotCua(-Infinity, Infinity));
        } else if (sel && sel.loai === 'dot' && a === 'del') delDot(sel.khoang, sel.idx);
        else if (sel && sel.loai === 'vach' && a === 'del-vach') xoaVach(sel.idx);
        return;
      }
      // chế độ "＋ Vách": bấm vào đâu trong tủ thì thêm vách đứng tại đó
      if (cheDoVach && e.target.closest('.view')) {
        const x = xAt(e.clientX), xk = (model && model.info.x_khoang) || [], wk = (model && model.info.khoang) || [];
        let i = xk.findIndex((x0, j) => x >= x0 && x <= x0 + wk[j]);
        if (i < 0) { const o2 = e.target.closest('[data-o]'); if (o2) i = +o2.dataset.o.split(':')[0]; }
        if (i < 0) { setStatus('Bấm vào bên trong một khoang của tủ để đặt vách.'); return; }
        themVach(i, x);
        return;
      }
      // (bản 1.28) bấm vào phào / cột trên hình (hình đứng hoặc 3D): chọn để sửa ở thanh dưới hình
      { const ph = e.target.closest('.view [data-phao]'), ct = e.target.closest('.view [data-cot]');
        if (ph || ct) {
          if (boClickXoay || Date.now() - dragEnd < 250) { boClickXoay = false; return; }
          if (ph && loaiDangLam() === 'bep') return;      // tủ bếp không có phào
          if (ph) sel = { loai: 'phao', ben: ph.dataset.phao };
          else { const [x0, x1] = ct.dataset.cot.split(':').map(Number); sel = { loai: 'cot', x0, x1 }; }
          paintView(); renderBar();
          return;
        } }
      // (1.34) bộ bếp: bấm tủ trên mặt bằng / mặt đứng → ô chọn; bấm đầu dãy → tường ↔ hở
      if (boBep) { const bd = e.target.closest('.bov [data-bo-dau]'), bvt = e.target.closest('.bov [data-bo-vt]'), btl = e.target.closest('.bov [data-bo-tl]');
        if (btl) { const [i, ben] = btl.dataset.boTl.split(':'); return bamTL(i, ben); }
        if (bd) { const [i, ben] = bd.dataset.boDau.split(':'); doiBo(o => { const c = o.canh[+i]; if (c) c[ben] = c[ben] === 'ho' ? 'tuong' : 'ho'; }); return; }
        if (bvt) { if (Date.now() - boKeoXong < 300) return; boChon = boChon === bvt.dataset.boVt ? null : bvt.dataset.boVt;
          // (1.37.0) Từng khoang: bấm tủ trên hình = chọn thẻ khoang của nó (tủ trên theo mối nối → thẻ khoang bên dưới) và cuộn tới thẻ
          if (laTay()) { const r = tinhBo(), pa = paBo(r), m = pa && boChon ? pa.ds.find(q => q.vt === boChon) : null; boTayId = m ? (m.id_tay || m.id_duoi || null) : null; boTayTren = !!(m && !m.id_tay && m.id_duoi); if (m && r.bo.kieu === 'L') boCanh = m.canh === 1 ? 1 : 0; }
          veBoView({ tay: true }); const k = $('.bokpop'); if (k && !k.hidden && k.scrollIntoView) k.scrollIntoView({ block: 'nearest' });
          const the = boTayId && $(`.botay .bobay[data-id="${boTayId}"]`); if (the && the.scrollIntoView) the.scrollIntoView({ block: 'nearest' }); return; } }
      // (1.36) mặt bằng cả nhà: đang ghép thì bấm tường của phòng khác = chọn tường đích; không thì bấm phòng = chọn phòng
      if (e.target.closest('.pnha')) {
        const nt = e.target.closest('[data-nha-tuong]'), pg = e.target.closest('[data-phong]');
        if (nt && gh) { const v = nt.getAttribute('data-nha-tuong'), k = v.lastIndexOf(':'); gh.dich = v.slice(0, k); gh.tuong = +v.slice(k + 1); veGhep(); veNhaSVG(); return; }
        if (pg) return chonPhong(pg.getAttribute('data-phong'));
        return;
      }
      if (e.target.closest('[data-vach]')) return;      // chọn vách đã làm ở pointerup
      // bấm vào ô trên hình: chọn ô; bấm đúp: thêm đợt tại chỗ bấm
      const o = e.target.closest('[data-o]');
      if (o) {
        if (Date.now() - dragEnd < 250) return;
        const [i, tu] = o.dataset.o.split(':').map(Number), c = cellFor(i, tu); if (!c) return;
        if (e.detail === 2) { if (addDot(c, zAt(e.clientY) - spec.van.t / 2)) rebuild(); }
        else if (!(sel && sel.loai === 'o' && sel.khoang === c.khoang && Math.abs(sel.tu - c.tu) < 0.6)) selCell(c);
        return;
      }
      // hộp chọn chỗ đặt tủ (bản 1.23): bấm chọn tường ở dãy nút / trên mặt bằng; mặt đứng do sự kiện con trỏ lo (chạm / kéo)
      if (e.target.closest('.pane[data-pane="chon"]')) {
        const ct = e.target.closest('[data-ct]'), tg = e.target.closest('.chonmb [data-tuong]');
        if (ct || tg) { cc.tuong = maTuong(ct ? ct.dataset.ct : tg.dataset.tuong); cc.co = false; cc.bao = ''; cc.loi = false; veChonCho(); }
        return;
      }
      // thẻ Phòng: bấm tường / khung trên mặt bằng, mặt đứng; bấm ảnh đang xem để phóng to
      if (Date.now() - keoXong < 60 && e.target.closest('.pmd')) return;      // "click" đi kèm lần nhả chuột sau khi kéo khung: không chọn lại, không mở ô gõ số
      const psu = e.target.closest('[data-sua]');
      if (psu) return suaDim(psu);
      const pdn = e.target.closest('[data-dn]');
      if (pdn) { const j = +pdn.dataset.dn, d = phong && phong.dn && phong.dn[j]; if (d) { selTuong = d.tuong; paintPhong(); const inp = $(`[data-p="dn.${j}.cach"]`); if (inp) { if (inp.scrollIntoView) inp.scrollIntoView({ block: 'nearest' }); inp.focus(); inp.select(); } } return; }
      const pk = e.target.closest('[data-khung]');
      if (pk) { moKpop(+pk.dataset.khung); const q = hinh && hinh.p.khung[selKhung]; if (q) selTuong = q.tuong; paintPhong(); hienKpop(); return; }      // bản 1.25.1: ô chọn của khung hiện ngay dưới mặt đứng (trước đây: cuộn xuống thẻ của khung)
      const ptg = e.target.closest('[data-tuong]');
      if (ptg) { selTuong = maTuong(ptg.dataset.tuong); paintPhong(); return; }
      const pcn = e.target.closest('[data-con]');      // (1.41.0) bấm phòng con trên mặt bằng / mặt đứng → chọn + cuộn tới thẻ của nó
      if (pcn) { const j = +pcn.dataset.con, c = phong && phong.con && phong.con[j]; if (c) { selCon = j; renderPhong(); const inp = $(`[data-p="con.${j}.rong"]`); if (inp) { if (inp.scrollIntoView) inp.scrollIntoView({ block: 'nearest' }); inp.focus(); inp.select(); } } return; }
      if (e.target.closest('.xemb')) { e.target.closest('.xemb').classList.toggle('to'); return; }
      { const mg = e.target.closest('.msg'); if (mg && panel.classList.contains('itchu') && !e.target.closest('button,a,input,select,label,summary')) mg.classList.toggle('mo'); }      // (bản 1.27) dòng báo đang thu 2 dòng: bấm để xem hết
      const b = e.target.closest('[data-act],[data-tab],.launch'); if (!b) return;
      if (b.classList.contains('launch')) return open();
      if (b.dataset.tab) return switchTab(b.dataset.tab);
      const act = b.dataset.act;
      if (/^(bo-|kpop-bo-)/.test(act)) return boAct(act, b);      // (1.34) Bộ bếp
      // (bản 1.29) nút "Thôi" trên dòng nhắc bấm điểm: như Esc — lệnh hỏi điểm của bảng dừng, bảng mở lại với "Đã huỷ" (anh Thanh 07/10: "bấm vẽ rồi kích vào vị trí là stop lệnh, extension tự tắt")
      if (act === 'chip-thoi') { if (Drv && typeof Drv.cancel === 'function') Drv.cancel(); chipThoi.hidden = true; return; }
      if (/^[tmckd]-(add|del)$/.test(act)) return phongAct(act, b);
      if (/^pc-/.test(act)) return conAct(act, b);      // (1.41.0) phòng con
      if (act === 'kpop-dong') { kpop = -1; return veKpop(); }
      if (act === 'kpop-kieu') { if (kpop < 0 || !phong.khung[kpop]) return; setP(phong, `khung.${kpop}.kieu`, b.dataset.v === 'kho' ? 'kho' : 'tu'); phongStore.save(); return renderPhong(); }
      if (act === 'kpop-kho') return kpop >= 0 ? khoChoKhung(kpop) : undefined;
      if (act === 'kpop-xoa') return phongAct('k-del', b);
      if (act === 'kpop-ve') {
        const j = kpop, K = j >= 0 ? phong.khung[j] : null; if (!K) return;
        const truoc = K.tu_id || '';
        // vẽ xong (khung nhận mã tủ mới) thì ô chọn đóng: xong việc. Lần bấm chỉ nhắc "khung đã vẽ một lần" thì ô vẫn mở để bấm lần nữa.
        return Promise.resolve(K.kieu === 'kho' ? veKhoKhung(j) : veKhung(j)).then(() => { const K2 = phong.khung[j]; if (kpop === j && K2 && K2.tu_id && K2.tu_id !== truoc) { kpop = -1; veKpop(); } });
      }
      if (act === 'k-mo' || act === 'kpop-mo') { const m = moKhung(act === 'kpop-mo' ? kpop : +b.closest('.pcard').dataset.kj); if (m) { switchTab('tu'); setStatus(`Đã mở khung ${m.q.ten} thành tủ ${hien(m.q.rong)} × ${hien(m.q.cao)}, sâu ${hien(m.q.sau)}. ${m.ghi.join(' ')}${inCF ? ` Ô “Đặt tại toạ độ” đã điền vị trí khung — bấm “Vẽ vào Chenfeng”${m.d.xoay ? `, tủ tự xoay ${hien(m.d.xoay)}° theo tường ${m.d.tuong}` : ''}.` : ''}`); } return; }
      if (act === 'k-ve') return veKhung(+b.closest('.pcard').dataset.kj);
      // bản 1.19: khung đặt mẫu kho, chia ô, vẽ khung trên mặt đứng, thẻ Kho mẫu
      if (act === 'k-kho') return khoChoKhung(+b.closest('.pcard').dataset.kj);
      if (act === 'k-ve-kho') return veKhoKhung(+b.closest('.pcard').dataset.kj);
      if (act === 'k-chia') { const c = b.closest('.pcard'), n = +(c.querySelector('[data-ui="k-chia-n"]') || {}).value || 2; return chiaO(+c.dataset.kj, n, b.dataset.v === 'ngang' ? 'ngang' : 'doc'); }
      if (act === 'k-ve-md') { datVeMD(!veMD); return setStatus(veMD ? `Kéo chuột trên mặt đứng tường ${tuongMa(selTuong) ? tuongMa(selTuong).ten : ''} để vẽ một khung mới (từ góc này tới góc đối diện). Esc để thôi.` : ''); }
      if (act === 'kho-nhom') return khoNhom(b.dataset.v);
      if (act === 'kho-dir') return khoDoiDir(b.dataset.v);
      if (act === 'kho-chon') return khoChon(+b.dataset.v);
      if (act === 'kho-trang') { kho.trang = Math.max(1, kho.trang + (+b.dataset.v || 0)); return veLuoi(); }
      if (act === 'kho-cap') return khoNap(true);
      if (act === 'kho-xep-dir') { const t = $('[data-ui="kho-loai"]'); return khoXep(t ? t.value : '', true); }
      if (act === 'kho-lai') { if (!kho.dirs) return khoNap(); if (kho.caKho) return khoNhom(kho.nhom); kho.nho.delete(kho.dir); return khoTai(); }
      if (act === 'kho-thoi') { kho.choKhung = -1; veChon(); switchTab('phong'); return; }
      if (act === 'kho-khung') return khoDung();
      if (act === 'kho-dat') return khoDat();
      if (act === 'kho-ve') return khoVeDiem();
      if (act === 'vl-o') { mauS.bat = b.dataset.v; luuMau(); veO(); return danhDauDS(); }
      if (act === 'vl-bo') { mauS.o[b.dataset.v] = null; luuMau(); veO(); return danhDauDS(); }
      if (act === 'vl-chon') return ganMau(vl.ds && vl.ds.find(m => m.id === b.dataset.v));
      if (act === 'vl-gan') return ganMau(mauS.gan[+b.dataset.v]);
      if (act === 'vl-do') return vlLam(vlDoTu);
      if (act === 'vl-tam') return vlLam(vlDoTam);
      if (act === 'vl-hoan') return vlLam(vlHoan);
      if (act === 'vl-thay') return vlLam(() => vlThay(b.dataset.v));
      if (act === 'vl-quet') { vlQuet(); return setStatus(vl.dung && vl.dung.length ? `Bản vẽ đang dùng ${vl.dung.filter(x => x.ten).length} màu — bấm vào một màu để chọn tấm hoặc thay.` : 'Bản vẽ chưa có tấm ván nào.'); }
      if (act === 'vl-tu') { vl.tu = b.dataset.v; return veDung(); }
      if (act === 'vl-xem') return vlXem();
      if (act === 'vl-lai') return vlNap(true);
      if (act === 'vl-het') { vl.het = true; return veDS(); }
      if (act === 'p-lui') return luiPhong();
      // (1.36) công trình, phòng, ghép
      if (act === 'ph-chon') return chonPhong(b.dataset.v);
      if (act === 'ph-them') { if (busy) return setStatus('Bảng đang vẽ — chờ xong rồi thêm phòng.'); return themPhong(); }
      if (act === 'nha-them') { const el = $('.nhathem'); el.hidden = !el.hidden; b.setAttribute('aria-expanded', String(!el.hidden)); $('.nhahang')._h = ''; veNhaThem(); return; }
      if (act === 'ph-ghep') { if (busy) return; return gh ? (dongGhep(), veNhaSVG()) : moGhep(); }
      if (act === 'ph-xoa') return xoaPhongNay();
      if (act === 'ct-xoa') return xoaCongTrinh();
      if (act === 'pg-huy') { dongGhep(); return veNhaSVG(); }
      if (act === 'pg-canh') { if (!gh) return; const Y = nha.phong.find(q => q.id === gh.dich); if (!Y) return; gh.cach = Ph.cachGhep(hinhP(Y), gh.tuong, Ph.hinhHoc(Object.assign({}, phong, { huong: 0, goc: [0, 0, 0] })), gh.minh, b.dataset.v); veGhep(); return veNhaSVG(); }
      if (act === 'pg-ok') { if (busy) return; return ghepXong(); }
      if (act === 'pg-bo') { if (busy) return; dongGhep(); const ten = phong.ten; delete phong.ghep; phongStore.save(); renderPhong(); return setStatus(`${ten} thôi ghép — đứng nguyên chỗ, gõ toạ độ / hướng ở “Điểm đặt phòng”.`); }
      if (act === 'p-ve-nha') return vePhongNha();
      if (act === 'p-luu-ct') { dongBoNha(); return saveFile((nha.ten || 'cong_trinh').replace(/[^\wÀ-ỹ\-]+/g, '_') + '_cong_trinh.json', JSON.stringify(nha, null, 1), 'application/json', `Đã lưu công trình “${nha.ten}” (${nha.phong.length} phòng) — “Mở phòng” file này là thành một công trình mới.`); }
      if (act === 'p-ve') return vePhong(false);
      if (act === 'p-ve-bo') return vePhong(true);
      if (act === 'p-hoantac') {
        if (!Drv || busy) return;
        setStatus('Đang hoàn tác phòng…');
        // (1.36 vòng soát) chỉ trả bản ghi của các phòng Chenfeng THẬT SỰ lùi (D.lastRoom.ds_phong): vẽ cả nhà mà giữa hai phòng có thao tác khác thì lần hoàn tác chỉ lùi phòng sau cùng
        const L = Drv.lastRoom, dsLui = L && Array.isArray(L.ds_phong) ? L.ds_phong : null;
        return Drv.undoRoom().then(r => {
          if (!r.ok) return setStatus(r.reason);
          $('.pkq').innerHTML = ''; b.disabled = true;
          const tr = daVeTruoc || {}; daVeTruoc = null;
          const tra = Object.keys(tr).filter(k => !dsLui || dsLui.indexOf(k) >= 0), con = Object.keys(tr).filter(k => tra.indexOf(k) < 0);
          for (const k of tra) suaPhong(tr[k], p => { if (tr[k].da_ve) p.da_ve = tr[k].da_ve; else delete p.da_ve; });
          const ten = k => { const q = phongTheo(tr[k]); return q ? q.ten : tr[k].phong; };
          setStatus(con.length ? `Đã hoàn tác ${tra.map(ten).join(', ') || 'lần vẽ phòng sau cùng'} — ${con.map(ten).join(', ')} vẽ trước một thao tác khác trên bản vẽ nên vẫn giữ (lùi bằng Ctrl+Z của Chenfeng nếu cần).`
            : veLaCapNhat ? 'Đã hoàn tác lần cập nhật phòng — bản vẽ về như trước lần đó.' : 'Đã bỏ phòng vừa vẽ khỏi bản vẽ.');
          renderPhong();
        });
      }
      if (act === 'anh-chon') return $('[data-ui="anh-file"]').click();
      if (act === 'p-them') { const pf = $('.pfile'); if (pf) { pf.hidden = !pf.hidden; b.setAttribute('aria-expanded', String(!pf.hidden)); if (!pf.hidden && pf.scrollIntoView) pf.scrollIntoView({ block: 'nearest' }); } return; }
      if (act === 'anh-xem') return moXem(b.closest('.thumb').dataset.aid);
      if (act === 'anh-xoa') return xoaAnh(b.closest('.thumb').dataset.aid);
      if (act === 'xem-dong') return dongXem();
      if (act === 'xem-truoc' || act === 'xem-sau') return buocXem(act === 'xem-sau' ? 1 : -1);
      if (act === 'p-luu') return saveFile((Ph.chuanHoa(phong).ten || 'phong').replace(/[^\wÀ-ỹ\-]+/g, '_') + '_phong.json', JSON.stringify(Ph.chuanHoa(phong), null, 1), 'application/json', 'Đã lưu phòng — lần sau bấm “Mở phòng” để dùng lại.');
      if (act === 'p-mo') return $('[data-ui="phong-file"]').click();
      if (act === 'p-mau') { phongKhac(); thayPhong(Ph.macDinh()); selTuong = 0; selKhung = -1; gocKhac.clear(); phongStore.save(); renderPhong(); return setStatus('Đã về phòng mẫu 3600 × 3000.'); }
      if (act === 'do-noi') {
        const o = $('[data-ui="do-chuoi"]'), bao = $('.pdo-bao'), k = Ph.docKetNoi(o ? o.value : '');
        if (k.loi) { if (bao) bao.innerHTML = `<div class="msg err">${esc(k.loi)}</div>`; return; }
        doS.goc = k.goc; doS.ma = k.ma; doS.da_lay = {}; luuDo(); DO.ds = []; DO.luc = 0; DO.tt = 'dang'; DO.luot++; DO.dang = null; veDo();
        return doNap();
      }
      if (act === 'do-ngat') { doS.goc = ''; doS.ma = ''; doS.da_lay = {}; doS.nguon = ''; luuDo(); DO.ds = []; DO.luc = 0; DO.tt = 'chua'; DO.luot++; DO.dang = null; clearTimeout(DO.hen); DO.hen = 0; veDo(); return setStatus('Đã ngắt máy chủ đo — chuỗi kết nối đã xoá khỏi máy này.'); }
      if (act === 'do-moi') { if (DO.tt === 'tu_choi') DO.tt = 'dang'; DO.luc = DO.tt === 'xong' ? DO.luc : 0; veDo(); return doNap(); }
      if (act === 'do-lay' || act === 'do-ve') { const d = b.closest('.pdo-r'); return d ? doLay(d.dataset.khoa, act === 'do-ve') : undefined; }
      if (act === 'p-dan') { const d = $('.pdan'); d.hidden = !d.hidden; if (!d.hidden) $('.pma').focus(); return; }
      if (act === 'p-dan-huy') { $('.pdan').hidden = true; return; }
      if (act === 'p-dan-ok') { const o = Ph.docMa($('.pma').value); if (!o) return setStatus('Không đọc được mã phòng — mã phải là JSON có danh sách "tuong".'); phongKhac(); thayPhong(o); selTuong = 0; selKhung = -1; gocKhac.clear(); phongStore.save(); renderPhong(); $('.pdan').hidden = true; $('.pma').value = ''; return setStatus(`Đã dùng mã phòng “${o.ten}” — soát lại từng số trên mặt bằng.`); }
      if (act === 'p-chep') { const txt = JSON.stringify(Ph.chuanHoa(phong)); const xong = () => setStatus('Đã chép mã phòng.'), hong = () => { const d = $('.pdan'); d.hidden = false; $('.pma').value = txt; $('.pma').focus(); $('.pma').select(); setStatus('Không chép tự động được — mã nằm trong ô bên dưới, bấm Ctrl+C.'); }; try { return root.navigator.clipboard.writeText(txt).then(xong, hong); } catch (err) { return hong(); } }
      if (act === 'close') close();
      else if (act === 'lui') lui();
      else if (act === 'them-vach') datCheDoVach(!cheDoVach);
      else if (act === 'tap-kieu') {      // (1.34.1) đổi kiểu táp, giữ cỡ — một bước ↶ Lùi
        if (busy) return setStatus('Đang vẽ — chờ lần vẽ xong rồi hẵng đổi kiểu táp.');
        const moi = Core.doiKieuTap && Core.doiKieuTap(spec, b.dataset.kieu); if (!moi) return;
        // (soát 1.34.1) như ô Thư viện: sâu phủ bì đổi (nóc / đáy chồm ra trước) thì chỗ đặt đang giữ (góc TRƯỚC theo sâu cũ) không còn đúng → bỏ
        const truoc = chup(), bc = doiLoaiBoCho(moi), chanCu = spec.chan && spec.chan.cao, kCu = spec.khoang.length;
        spec = moi; nho(truoc); capLoai(); renderBays(); napO(); rebuild();
        // (soát 1.36.2) capLoai → renderSP dựng lại khối .sp: thẻ vừa bấm bị thay bằng phần tử mới, tiêu điểm rơi về BODY — người dùng bàn phím phải Tab lại
        // từ đầu bảng. Trả tiêu điểm về thẻ của kiểu vừa chọn.
        { const the = $(`.sp [data-act="tap-kieu"][data-kieu="${b.dataset.kieu}"]`); if (the && the !== b) try { the.focus({ preventScroll: true }); } catch (e) { /* trình duyệt cũ */ } }
        const xa = chanCu !== spec.chan.cao ? `; xà đế về ${hien(spec.chan.cao)} theo kiểu` : '', gop = kCu > 1 ? `; gộp còn 1 khoang` : '';
        setStatus(`Táp kiểu ${b.dataset.kieu} — ruột chia lại theo cỡ${xa}${gop}${bc}. ↶ Lùi để lấy lại.`);
      }
      else if (act === 'bep-kieu') {      // (1.34.1) chip chức năng tủ bếp — giữ rộng đang gõ, một bước ↶ Lùi
        if (busy) return setStatus('Đang vẽ — chờ lần vẽ xong rồi hẵng đổi chức năng.');
        if (loaiDangLam() !== 'bep') return;
        const truoc = chup(), lat0 = !!(spec.bep && spec.bep.lat); if (!doiKieuBep(b.dataset.v)) return;
        sel = null; nho(truoc); capLoai(); renderBays(); napO(); rebuild();
        // (vòng soát 1.36.5) bepTheoKieu giữ cánh lật khi tủ mới vẫn lật được; không thì nói rõ đã bỏ
        setStatus(`${spec.ten}${lat0 && !(spec.bep && spec.bep.lat) ? ' — bỏ cánh lật (tủ này không làm cánh lật)' : ''}${model.errors.length ? ' — tủ còn lỗi (dòng đỏ).' : '.'} ↶ Lùi để lấy lại chức năng trước.`);
      }
      else if (act === 'bep-co') { const n = +b.dataset.v; if (n > 0 && loaiDangLam() === 'bep') { nho(); const w0 = spec.rong; spec.rong = n; tenTheoRong(w0); tenTheoRong(null); spec = Core.normalize(spec); const cb = Core.canhBepTheoRong ? Core.canhBepTheoRong(spec, w0) : null; if (cb && cb.doi) spec = cb.spec; sel = null; napO(); renderBays(); rebuild(); setStatus(`Đã chuyển sang tủ ${n}${cb && cb.doi ? `, ${cb.so} cánh` : ''}${model.errors.length ? ' — tủ còn lỗi (dòng đỏ).' : '.'} Bấm ↶ Lùi nếu muốn trả lại.`); } }
      else if (act === 'vua-kho') { const r = vuaKho(); if (r && r.doi.length) { nho(); spec = r.spec; sel = null; renderBays(); rebuild(); setStatus(r.doi.join(' ') + (model.errors.length ? ' Tủ còn lỗi (dòng đỏ).' : ' Bấm ↶ Lùi nếu muốn trả lại.')); } }
      else if (act === 'lk-md') { const x = spec.ngan_keo.loai.find(q => q.ma === b.dataset.v); if (x) { spec.ngan_keo.mac_dinh = x.ma; rebuild(); renderSettings(); setStatus(`Loại ngăn kéo mặc định: ${x.ten}.`); } }
      else if (act === 'nap-kt') { const N = root.__MNCF_NAP__; if (N && N.kiemTra) { setStatus('Đang hỏi kho…'); N.kiemTra().then(r => setStatus(!r.ok ? 'Không vào được kho GitHub — đang dùng v' + Core.VERSION + '. Kiểm tra mạng rồi thử lại.' : r.co_moi ? 'Có bản mới v' + r.phien_ban + ' trên kho (' + r.nguon + ') — bấm F5 tải lại trang Chenfeng để dùng (nhớ lưu bản vẽ trước).' : 'Đang dùng bản mới nhất: v' + Core.VERSION + '.'), () => setStatus('Không kiểm tra được bản mới.')); } }
      else if (act === 'dich') { const Dc = root.MNCFDich; if (Dc) { if (Dc.dangBat) Dc.tat(); else Dc.bat(); b.textContent = Dc.dangBat ? 'Tắt dịch ghi chú' : 'Bật dịch ghi chú'; setStatus(Dc.dangBat ? 'Đã bật: ghi chú tham số mẫu hiện bằng tiếng Việt.' : 'Đã tắt: ghi chú tham số mẫu hiện chữ gốc.'); } }
      else if (act === 'chu') { chuDay = !chuDay; panel.classList.toggle('itchu', !chuDay); b.setAttribute('aria-pressed', chuDay ? 'true' : 'false'); try { root.localStorage.setItem(LS_CHU, chuDay ? '1' : '0'); } catch (err) { /* bỏ qua */ } paintView(); paintPhong(); }
      else if (act === 'the-them') { if (THE_PHU.indexOf(panel.dataset.tabon) < 0) hangThePhu($('.tabs2').hidden); }      // đang ở một thẻ phụ thì hàng thẻ phụ luôn mở
      else if (act === 'nut-them') { const h = $('.themnut'); if (h) { h.hidden = !h.hidden; b.setAttribute('aria-expanded', h.hidden ? 'false' : 'true'); } }
      else if (act === 'do-mang') { doMang(); }
      else if (act === 'do-boc-hoi') {      // (bản 1.31) vẽ thử thùng bằng lệnh hồi + nóc đáy (bọc hồi), ghi lại, hoàn tác → tải tệp chữ gửi Claude
        if (busy) return;
        if (!Drv.gocDuoc()) { setStatus('Trang này chưa chạy được lệnh gốc của Chenfeng (mở bản vẽ rồi bấm lại).'); return; }
        busy = true; b.disabled = true; rebuild();
        (async () => {
          let r = null; try { r = await Drv.doBocHoi({ onStatus: setStatus }); } catch (e) { r = { ok: false, loi: String(e && e.message || e) }; }
          // (1.31.1) lệnh của Chenfeng tới trễ: bảng còn canh để trả lựa chọn + xoá thùng thử — giữ khoá các nút (vẽ tủ lúc đó thì lệnh của bảng chen vào lệnh trễ, lựa chọn bị trả chéo)
          if (r && r.canh && !r.canh.xong) { setStatus(`Chenfeng còn chờ máy chủ để dựng thùng thử (x ≈ ${r.x}) — bảng chờ lệnh đó xong rồi xoá thùng thử (tối đa 3 phút). Đừng chạy lệnh khác trong Chenfeng lúc này.`); while (!r.canh.xong) await new Promise(res => setTimeout(res, 500)); }
          busy = false; b.disabled = false; rebuild();
          if (!r || !r.noi_dung) { setStatus('Chưa đo được: ' + ((r && r.loi) || 'lỗi không rõ') + '.'); return; }
          if (r.ban && !r.so_luot && !r.con) { setStatus(`Chưa đo: Chenfeng đang chạy dở lệnh ${r.ban} (chờ máy chủ?) — bảng không đụng vào. Chờ lệnh đó xong rồi bấm lại.`); return; }
          const kq = await download(`chenfeng-boc-hoi-${new Date().toISOString().slice(0, 10)}.txt`, r.noi_dung, 'text/plain');
          const sot = r.canh ? (r.canh.con ? ` CHÚ Ý: thùng thử Chenfeng dựng trễ còn ${r.canh.con} tấm ở x ≈ ${r.x} (bảng không xoá được vì Chenfeng đang chạy lệnh khác) — xoá tay (bấm chọn rồi Delete).` : r.canh.xoa ? ` Chenfeng dựng thùng thử trễ — bảng đã xoá ${r.canh.xoa} tấm đó.` : '') : r.con ? ` CHÚ Ý: còn ${r.con} tấm thử chưa hoàn tác được ở x ≈ ${r.x} — xoá tay (bấm chọn rồi Delete).` : '';
          setStatus((kq === 'saved' ? `Đã đo ${r.so_luot}/3 lượt${r.con || (r.canh && r.canh.con) ? '' : ' và dọn sạch'} — đã tải tệp chenfeng-boc-hoi, gửi tệp đó cho Claude.` : 'Đã đo xong nhưng chưa tải được tệp.') + sot);
        })();
      }
      else if (act === 'tham-do') {      // (bản 1.29.1) chỉ đọc mã các lớp lệnh của Chenfeng → tải tệp chữ về máy để gửi cho Claude
        (async () => {      // (1.47.0) Chenfeng đóng gói kiểu Vite: gom thêm các mô-đun ES của trang (D.thamDoLoiMoi) — có sổ lệnh trở lại
          let r = null; try { r = typeof Drv.thamDoLoiMoi === 'function' ? await Drv.thamDoLoiMoi() : Drv.thamDoLoi(); } catch (e) { r = null; }
          if (!r || !r.so_lop) { setStatus('Chưa gom được mã lệnh của Chenfeng trong trang này.'); return; }
          download(`chenfeng-loi-${new Date().toISOString().slice(0, 10)}.txt`, r.noi_dung, 'text/plain').then(kq => setStatus(kq === 'saved' ? `Đã tải tệp mã lõi Chenfeng (${r.so_lop} lớp${r.so_lenh ? `, ${r.so_lenh} lệnh` : ''}, ${Math.round(r.noi_dung.length / 1024)} KB) — gửi tệp đó cho Claude.` : 'Chưa tải được tệp.'));
        })();
      }
      else if (act === 'phoi') { moPhoi(); return; }
      else if (act === 'wide') { wide = !wide; panel.classList.toggle('wide', wide); if (xem) xem.classList.toggle('rong', wide); b.textContent = wide ? 'Thu hẹp' : 'Mở rộng'; try { root.localStorage.setItem(LS_WIDE, wide ? '1' : '0'); } catch (err) { /* bỏ qua */ } paintView(); paintPhong(); }
      else if (act === 'vach-cot') {
        const r = Core.vachTheoCot(spec);
        if (r.loi) return setStatus('Chưa đặt được vách theo mép cột: ' + r.loi);
        const truoc = chup(); spec = r.spec; sel = null; nho(truoc); renderBays(); rebuild();
        setStatus(r.doi.length ? `Đã đặt vách theo mép cột: ${r.doi.join('; ')}. Khoang trước cột là khoang nông, các tấm cắt thẳng.` : 'Hai vách đã trùng hai mép cột sẵn rồi.');
      }
      else if (act === 'add') { spec.khoang.push({ rong: 'auto', canh: 2, dot: [], o: [] }); sel = null; hist = []; capNut(); renderBays(); rebuild(); }
      else if (act === 'bl-them' || act === 'bl-bot' || act === 'bl-tu') {      // (bản 1.36.5) số bản lề mỗi cánh của một khoang — một bước ↶ Lùi
        if (busy) return;
        const i = +b.closest('.bay').dataset.i, k = spec.khoang[i]; if (!k) return;
        const ds = model.parts.filter(p => p.loai === 'CANH' && p.khoang === i && p.ban_le).map(p => p.ban_le.so);
        if (!ds.length) return setStatus(`Khoang ${i + 1} chưa có cánh.`);
        const cu = k.so_ban_le || Math.max(...ds), v = act === 'bl-tu' ? 0 : cu + (act === 'bl-them' ? 1 : -1);
        if (act !== 'bl-tu' && v < 2) return setStatus('Tối thiểu 2 bản lề mỗi cánh.');
        if (act !== 'bl-tu' && v > 12) return setStatus('Tối đa 12 bản lề mỗi cánh.');
        nho(); if (v) k.so_ban_le = v; else delete k.so_ban_le; rebuild();
        const dd = [...new Set(model.parts.filter(p => p.loai === 'CANH' && p.khoang === i && p.ban_le).map(p => p.ban_le.so))];
        // (vòng soát 1.36.5) số chỉnh áp cho cánh CHÍNH (cánh cao nhất); cánh thấp hơn giữ số tự tính (không vượt số chỉnh)
        const chinh = dd.length ? Math.max(...dd) : v, phu = dd.filter(x => x !== chinh);
        setStatus(v ? `Khoang ${i + 1}: ${chinh} bản lề / cánh${chinh !== v ? ` (cánh chỉ đủ chỗ ${chinh} — xem dòng vàng)` : ''}${phu.length ? `, cánh thấp giữ ${phu.join(' / ')}` : ''}, vị trí chia đều lại, tránh đợt. ↶ Lùi để bỏ.` : `Khoang ${i + 1}: số bản lề tự tính (${dd.join(' / ')} / cánh).`);
      }
      else if (act === 'bep-loz' || act === 'bep-vs') {      // (bản 1.37.2) tủ cao lò: lò thấp ↔ ngang mặt đá, hốc vi sóng — một bước ↶ Lùi
        if (busy) return setStatus('Đang vẽ — chờ lần vẽ xong rồi hẵng đổi tủ lò.');
        if (loaiDangLam() !== 'bep' || !spec.bep || spec.bep.chuc_nang !== 'lo') return;
        const k = act === 'bep-loz' ? 'lo_z' : 'vs', v = k === 'vs' ? +b.dataset.v : b.dataset.v; if ((k === 'lo_z' ? (spec.bep.lo_z === 'thap' ? 'thap' : 'mat_da') : spec.bep[k]) === v) return;      // lo_z thiếu = ngang mặt đá
        const truoc = chup(); spec = Core.datBep(spec, { [k]: v });
        sel = null; nho(truoc); capLoai(); renderBays(); napO(); rebuild();
        const kb = $(`[data-act="${act}"][data-v="${b.dataset.v}"]`); if (kb) kb.focus();
        setStatus((k === 'lo_z' ? (v === 'thap' ? `Lò thấp: cánh dưới, hốc lò đáy ${Core.LO_THAP}, vi sóng trên lò.` : 'Lò ngang mặt đá: 2 ngăn kéo, đợt đỡ lò mặt trên = mặt đá.') : (v ? `Hốc vi sóng ${v} trên lò.` : 'Không hốc vi sóng.')) + (model.errors.length ? ' Tủ còn lỗi (dòng đỏ).' : '') + ' ↶ Lùi để bỏ.');
      }
      else if (act === 'bep-lat') {      // (bản 1.36.5) tủ trên bếp: cánh mở ngang ↔ lật lên (+ tay nâng) — một bước ↶ Lùi
        if (busy) return setStatus('Đang vẽ — chờ lần vẽ xong rồi hẵng đổi kiểu mở cánh.');
        if (loaiDangLam() !== 'bep' || !Core.datLat) return;
        const on = b.dataset.v === '1'; if (!!(spec.bep && spec.bep.lat) === on) return;
        const truoc = chup(); spec = Core.datLat(spec, on);
        if (!!spec.bep.lat !== on) return setStatus('Tủ này không làm cánh lật được (chỉ tủ trên có cánh: cánh, giá bát, hút mùi âm).');
        sel = null; nho(truoc); capLoai(); renderBays(); napO(); rebuild();
        const tn = model.parts.find(p => p.loai === 'CANH' && p.tay_nang);
        setStatus(on ? `Cánh lật lên: mỗi khoang một cánh, bản lề cạnh trên${tn && tn.tay_nang.ma ? `, 2 tay nâng ${tn.tay_nang.ten.replace(/^Tay nâng /, '')} / cánh (~${hien(tn.tay_nang.nang)} kg)` : ''}${model.errors.length ? ' — tủ còn lỗi (dòng đỏ).' : '.'} ↶ Lùi để bỏ.` : 'Cánh mở ngang (bản lề bên hông). ↶ Lùi để bỏ.');
      }
      else if (act === 'del') { spec.khoang.splice(+b.closest('.bay').dataset.i, 1); sel = null; hist = []; capNut(); renderBays(); rebuild(); }
      else if (act === 'tv-nhom' && b.dataset.nhom !== 'tap') { tvMo = tvMo === b.dataset.nhom ? '' : b.dataset.nhom; capTV(); }      // (1.36.4) mở / gập lưới thẻ của nhóm
      else if (act === 'tv-the' || act === 'tv-nhom' || act === 'reset') {      // (1.36.4) bấm thẻ Thư viện = dùng luôn (trước: ô chọn + nút Dùng); nhóm Táp chỉ một mẫu → bấm nhóm là dùng
        if (busy) return setStatus('Đang vẽ — chờ lần vẽ xong rồi hẵng đổi món (đổi giữa chừng thì các tủ vẽ sau không còn thuộc bộ / tủ đang vẽ).');      // (vòng soát 1.34)
        const ma = act === 'reset' ? '' : act === 'tv-nhom' ? '@TAP' : (b.dataset.ma || ''), truoc = chup();
        if (act === 'tv-nhom' && tvMo) { tvMo = ''; capTV(); }
        // (soát 1.36.4) bấm lại thẻ / chip ĐANG SÁNG (món đang mở đúng là mẫu đó): không làm gì. Thẻ sáng trông như nút bật đang bật — dùng lại là dựng lại
        // mẫu mặc định: táp mất kiểu + cỡ, bộ bếp mất chỗ đặt + phương án đang xem (vaoBo), lặng lẽ. Thẻ Tủ bếp sáng theo TẦNG (không theo đúng mẫu) nên
        // bấm vẫn là về tủ <tầng> cánh 600 như cũ.
        if (act !== 'reset' && !laMauBep(ma) && ma === maDangDung()) return setStatus(`Đang dùng ${ma === '@TAP' ? 'táp' : /^@BO-/.test(ma) ? 'bộ bếp này' : 'đúng mẫu này'} rồi${ma === '@TAP' ? ' — đổi kiểu ở các thẻ hình Kiểu táp bên dưới' : ''}.`);
        if (/^@BO-[IL]$/.test(ma)) return vaoBo(ma.slice(4));      // (1.34) Bộ bếp chữ I / L
        let moi, baoCu = '';
        if (ma) {
          // (bản vá 1.33.1) mẫu bếp lấy chuẩn bếp từ MỘT nguồn: chuẩn đã lưu ở máy (đã nâng — docChuanBep), KHÔNG từ số của món đang mở (tủ bếp làm ở bản
          // trước, tủ vừa bấm Sửa mang số của nó — giữ cho chính nó, không truyền sang mẫu sau)
          if (laMauBep(ma)) {
            const cuMo = loaiDangLam() === 'bep' && spec.bep && Array.isArray(spec.bep.chuan_cu) ? spec.bep.chuan_cu.slice() : [];
            moi = Core.apMau(Object.assign(clone(spec), { loai_sp: 'bep', bep: docChuanBep() }), ma);
            // tủ bếp đang mở làm ở bản trước (mặc định cũ) mà chưa có chuẩn lưu nào để nâng: cũng báo một lần (gian bếp làm dở lệch mặt đá)
            if (moi && moi.bep && !baoChuanBep && !daBaoChuanCu && Core.baoChuanBepMoi) datBao(cuMo.filter(k => Core.MAC_DINH_BEP_CU && moi.bep[k] !== Core.MAC_DINH_BEP_CU[k]));
            if (baoChuanBep && !daBaoChuanCu) { baoCu = baoChuanBep; daBaoChuanCu = true; }      // dòng trạng thái: một lần; dòng vàng dưới hình còn tới khi đặt lại mặt đá / tay nắm
          } else moi = Core.apMau(spec, ma);
        }
        else { const keep = Core.veTuAo(spec); delete keep.doc; delete keep.dot_nghieng; delete keep.bo_cong; moi = Core.normalize(Object.assign(keep, { rong: Core.DEFAULT_SPEC.rong, cao: Core.DEFAULT_SPEC.cao, sau_thung: Core.DEFAULT_SPEC.sau_thung, khoang: clone(Core.DEFAULT_SPEC.khoang), than: clone(Core.DEFAULT_SPEC.than), chan: clone(Core.DEFAULT_SPEC.chan), phao: Object.assign({}, keep.phao, { trai: 50, phai: 50, tren: 50 }) })); }
        if (moi) {
          // khấu cột là của chỗ đặt: không giữ chỗ đặt nào và không đang sửa tủ đã vẽ (tủ đó vẫn đứng cạnh cột) thì tủ có sẵn không mang khấu
          const boCho = doiLoaiBoCho(moi);
          let boK = false; if (!khungCho && !noi && coKhauCot(moi.khau)) { moi.khau = khongKhau(moi.khau.ho); khauCho = null; boK = true; }
          spec = moi; renderAll(); nho(truoc);
          const m = Core.MAU_TU.find(x => x.ma === ma) || [].concat(...(Core.THU_VIEN || []).filter(n => n.loai !== 'tu').map(n => n.ds)).find(x => x.ma === ma);
          setStatus(`Đã dùng ${m ? `"${m.ten}" — ${m.mo_ta}` : 'tủ mặc định 3 khoang'}${boK ? '; bỏ khấu cột của tủ trước' : ''}${boCho}. ↶ Lùi để lấy lại thông số món đang làm.${baoCu ? ' ' + baoCu : ''}`);
        }
      }
      else if (act === 'lk-add') { let n = 1; while (spec.ngan_keo.loai.some(x => x.ma === 'rieng' + n)) n++; spec.ngan_keo.loai.push({ ma: 'rieng' + n, ten: 'Loại mới ' + n, mau_id: 0, ten_mau: '', ts: {} }); renderSettings(); rebuild(); const inp = $(`#${fid('lk' + (spec.ngan_keo.loai.length - 1) + '-ten')}`); if (inp) { inp.focus(); inp.select(); } }
      else if (act === 'lk-del') { const i = +b.closest('.lkr').dataset.li; if (spec.ngan_keo.loai.length <= 1) return setStatus('Phải giữ lại ít nhất một loại ngăn kéo.'); spec.ngan_keo.loai.splice(i, 1); rebuild(); renderSettings(); }
      else if (act === 'lk-do') {
        if (!Drv || !Drv.available() || busy) return;
        setStatus('Đang đọc kho mẫu của tài khoản Chenfeng…');
        return Drv.drawerTemplates().then(r => { const k = mergeLoai(r.mau); rebuild(); renderSettings();
          // (bản 1.29.2) kể tham số của từng mẫu (tên = giá trị · chú thích) — để tìm tham số DÀY ĐÁY ngăn kéo của mẫu Chenfeng (xưởng dùng ván 6,5; chưa biết mẫu gọi tham số đó là gì)
          const ke = r.mau.map(m => `${m.ten}: ${Object.keys(m.ts || {}).map(q => `${q}=${m.ts[q]}${m.mt && m.mt[q] ? ' (' + m.mt[q] + ')' : ''}`).join(', ') || '(không đọc được tham số)'}`).join(' · ');
          setStatus(`Thư mục ${r.thu_muc} có ${r.mau.length} mẫu — cập nhật mã cho ${k.capNhat} loại, thêm ${k.them} loại mới. Tham số của từng mẫu — ${ke}`); });
      }
      else if (act === 'defaults') { const sp = { rong: spec.rong, cao: spec.cao, sau_thung: spec.sau_thung, khoang: spec.khoang, than: spec.than, chan: spec.chan }; if (spec.loai_sp) Object.assign(sp, { loai_sp: spec.loai_sp, ma: spec.ma, ten: spec.ten, phao: spec.phao, khau: spec.khau }, spec.giuong ? { giuong: spec.giuong } : {}, spec.vach ? { vach: spec.vach } : {}, spec.bep ? { bep: spec.bep } : {}, spec.tap ? { tap: spec.tap } : {}); const nem = loaiDangLam() === 'giuong' ? nemCua(spec) : null; spec = Core.normalize(Object.assign(clone(Core.DEFAULT_SPEC), sp)); if (nem) { const pb = Core.phuBiGiuong(spec, nem[0], nem[1]); spec.rong = pb.rong; spec.sau_thung = pb.sau_thung; } renderAll(true); switchTab('chuan'); }      // giường / vách / táp: về chuẩn xưởng vẫn là giường / vách / táp
      else if (act === 'json') { if (model && !model.errors.length) return saveFile(fileBase() + '_chenfeng.json', JSON.stringify(Core.toChenfeng(model).json), 'application/json', 'Đã tải file JSON — kéo thả vào cửa sổ Chenfeng, rồi bấm 1 điểm để đặt.'); }
      else if (act === 'csv') { if (model && !model.errors.length) return saveFile(fileBase() + '_bang_ke.csv', Core.cutListCSV(model), 'text/csv;charset=utf-8', 'Đã tải bảng kê tấm (CSV, mở bằng Excel).'); }
      else if (act === 'save') return saveFile(fileBase() + '_mau_tu.json', JSON.stringify({ mncf: Core.VERSION, spec: Core.roiDay(clone(spec)) }, null, 1), 'application/json', 'Đã lưu mẫu tủ — lần sau bấm "Mở mẫu" để dùng lại.');
      else if (act === 'open') $('[data-ui="file"]').click();
      else if (act === 'cad') $('[data-ui="cad-file"]').click();
      else if (act === 'cad-chon') chonCad(b.dataset.id);
      else if (act === 'cad-dong') { cad = null; veCad(); }
      else if (act === 'draw') return draw();
      else if (act === 'redraw') return redraw();
      else if (act === 'pick') return pick();
      else if (act === 'dat') return datBangChuot();
      else if (act === 'dat-tuong') return moChonCho(false);
      else if (act === 'hop-ve') return hopVe();
      else if (act === 'hop-lai') return hopLai();
      else if (act === 'hop-dong') return dongHop();
      else if (act === 'chon-tiep') return chonTiep();
      else if (act === 'chon-thoi') return escDlg();
      else if (act === 'hinh') return theoHinh(false);
      else if (act === 'hinh-truoc') return theoHinh(true);
      else if (act === 'hinh-bo') { boChoDat(); setStatus('Đã bỏ hình — bảng trở lại đặt tủ theo điểm bấm / toạ độ.'); }
      else if (act === 'chuanhoa') return chuanHoa();
      else if (act === 'undo-ch') { if (Drv && !busy) { const coDV = b.dataset.dv === '1'; setStatus('Đang hoàn tác…'); return Drv.undoChuanHoa().then(r => (r.ok && coDV && Drv.undoDayVan ? Drv.undoDayVan().then(d => (d.ok ? r : { ok: true, luu_y: d.reason })) : r)).then(r => { if (r.ok) { setStatus('Đã hoàn tác lần chuẩn hoá vừa rồi.'); $('.report').innerHTML = `<p class="hint tt">Đã hoàn tác lần chuẩn hoá vừa rồi — module trở lại kết cấu gốc của mẫu${r.luu_y ? ` (riêng dày ván chưa trả lại: ${esc(r.luu_y)})` : ''}.</p>`; } else setStatus(r.reason); }); } }
      else if (act === 'undo-dv') { if (Drv && !busy && Drv.undoDayVan) { setStatus('Đang hoàn tác…'); return Drv.undoDayVan().then(r => { if (r.ok) { setStatus('Đã trả dày ván của module về như mẫu.'); $('.report').innerHTML = '<p class="hint tt">Đã trả dày ván của module về như mẫu gốc.</p>'; } else setStatus(r.reason); }); } }
      else if (act === 'unlink') { noi = null; Core.roiDay(spec); const vc = veChuanTap(); rebuild(); setStatus(`Đã bỏ nối — bấm “Vẽ vào Chenfeng” sẽ vẽ một tủ mới.${vc}`); }
      else if (act === 'undo') { if (Drv && lastRep && !busy) { const laKho = !!lastRep.kho, kv = lastRep.khung_ve, kt = lastRep.khung_tu, idTu = lastRep.id, specCu = lastRep.spec_cu; setStatus('Đang hoàn tác…'); return Drv.undoLast().then(r => { if (r.ok) { if (specCu && idTu) khoTu.save(idTu, specCu); setStatus('Đã hoàn tác lần vẽ vừa rồi.'); $('.report').innerHTML = '<p class="hint tt">Đã hoàn tác lần vẽ vừa rồi.</p>'; lastRep = null;
        // tủ vừa hoàn tác đứng trong một khung của phòng: khung thôi ghi "đã vẽ"; khung do "Đặt tủ theo tường" tự tạo cho lần đó thì bỏ hẳn (tường trống lại)
        if (kt && phong) { suaPhong(kt.phong ? kt : { phong: phong.id }, p => { const K = p.khung[kt.j]; if (!(K && K.ten === kt.ten && K.tu_id === idTu)) return false; if (kt.tam) { p.khung.splice(kt.j, 1); if (p === phong) selKhung = -1; } else delete K.tu_id; }); renderPhong(); }
        if (laKho) { if (kv && phong) { suaPhong(kv.phong ? kv : { phong: phong.id }, p => { const K = p.khung[kv.j]; if (!(K && K.ten === kv.ten && /^kho-/.test(K.tu_id || ''))) return false; delete K.tu_id; }); paintPhong(); } return; } noi = null; const rd = $('[data-act="redraw"]'); if (rd) rd.disabled = true; capNoi(); } else setStatus(r.reason); }); } }
      else if (act === 'zoom') { if (Drv) Drv.zoom(); }
      else if (act === 'xem3d') { if (coNhin) Drv.xem3D().then(ok => setStatus(ok ? 'Chenfeng đang ở góc nhìn 3D.' : 'Chenfeng đang bận một lệnh — xong lệnh đó rồi bấm lại.')); }
      else if (act === 'xem-3d') datXem3d(!xem3d);
      else if (act === 'tu-kiem') { const pe = $('[data-ui="phieu"]'); if (pe) { const mo = pe.hidden || !pe.open; moTK = mo; pe.hidden = false; pe.open = mo; if (!mo) paint(); b.setAttribute('aria-expanded', String(mo)); } }
      else if (act === 'xemtren') { if (coNhin) Drv.nhinTren().then(ok => setStatus(ok ? 'Chenfeng đang nhìn từ trên.' : 'Chenfeng đang bận một lệnh — xong lệnh đó rồi bấm lại.')); }
      else if (act === 'doloi') return doLoi();
      else if (act === 'xuatvan') return xuatVan('');
      else if (act === 'xuatvan-van') return xuatVan('van');
      else if (act === 'xuatvan-lai') return xuatVan('lai');
    }));

    // (bản 1.32) giường / vách đầu giường: một ô thông số riêng thay cho phào / khấu cột / khoang của tủ; hình luôn là 3D (kéo để xoay)
    let loaiTruoc = 'tu';
    const loaiDangLam = () => (Core.loaiSP ? Core.loaiSP(spec) : 'tu'), khongTu = () => { const l = loaiDangLam(); return l === 'giuong' || l === 'vach'; };
    // (bản 1.33) tủ bếp dưới: ruột theo chức năng (ô Tủ bếp), ẩn mọi phần của tủ áo, hình mặc định 3D có đá; tủ trên / cao giữ ô khoang (đợt, cánh) — chỉ ẩn phào / khấu cột (normBep ép bỏ)
    // (không dùng khongTu(): nó còn ép 3D, neo lưng, ẩn khoang — tủ trên / cao cần ô khoang của tủ)
    const laBepDuoi = () => loaiDangLam() === 'bep' && !!spec.bep && spec.bep.tang === 'duoi';
    const loaiHien = () => { if (boBep) return 'bo-bep'; const l = loaiDangLam(); return l === 'bep' ? (laBepDuoi() ? 'bep-duoi' : 'bep') : l; };
    // đặt theo tường / theo hình dựng khung của TỦ ÁO (sâu, cao theo trần, tự chọn ruột) → giường, vách, tủ bếp chỉ đặt bằng Chuột / toạ độ, giữ bề rộng của món, lưng sát tường
    const datRieng = () => khongTu() || loaiDangLam() === 'bep';
    const oBep = (k, label, extra) => `<label>${esc(label)}<input type="text" inputmode="decimal" id="${fid('bep.' + k)}" data-bep="${k}" value="${esc(fmt(getP(spec.bep, k)))}" ${extra || ''}></label>`;
    const chonBep = (k, label, ds, extra) => `<label>${esc(label)}<select id="${fid('bep.' + k)}" data-bep="${k}" ${extra || ''}>${ds.map(([v, t]) => `<option value="${esc(String(v))}"${String(getP(spec.bep, k)) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    const chonTB = (loai, label) => chonBep(`tb.${loai}.ma`, label, (Core.LOAI_TB_BEP[loai] || []).map(x => [x.ma, x.ten]).concat([['tu_chon', 'Tự gõ số theo model khách mua']]));
    // ô "Tủ bếp": chỉ các ô liên quan tới tầng + chức năng của module (bảng ít chữ — giải thích nằm ở title)
    /** (1.33 vòng soát 2) ô Tủ bếp hiện lại số thật sau mỗi lần dựng: sửa Cao (ô chung) thì "Cao mặt đá" theo kịp; số bị kẹp / bỏ (số ngăn > 6, ngăn trên < 60) thì ô hiện số đang dùng.
     *  Ô đang gõ thì để yên (trừ `ep` — ô vừa rời, sự kiện 'change'). */
    function napBep(ep) {
      if (!spec.bep) return;
      const nk = spec.khoang[0] && (spec.khoang[0].o || []).find(c => c.kieu === 'nk_trum');
      for (const el of rootEl.querySelectorAll('[data-bep], [data-bep-nk]')) {
        if (el !== ep && sh.activeElement === el) continue;
        let v;
        if (el.dataset.bepNk) { if (!nk) continue; v = el.dataset.bepNk === 'so' ? fmt(nk.so) : fmt((nk.cao || [])[0] || ''); }
        else { const x = getP(spec.bep, el.dataset.bep); if (x === undefined || x === null) continue; v = el.tagName === 'SELECT' ? String(x) : fmt(x); }
        if (el.tagName === 'SELECT' && ![...el.options].some(o => o.value === v)) continue;
        if (el.value !== v) el.value = v;
      }
    }
    function bepHTML() {
      const B = spec.bep, tang = B.tang, tb = B.tb || {}, f = [];
      // (1.34.1 — thư viện bếp gọn) chức năng = hàng chip (Core.KIEU_BEP); bấm = dựng chức năng đó ở RỘNG đang gõ (Core.bepTheoKieu), một bước ↶ Lùi
      const kn = Core.kieuBep ? Core.kieuBep(spec) : '';
      const chip = `<div class="bochip bepkieu" data-ui="bep-kieu" role="group" aria-label="Chức năng">${((Core.KIEU_BEP || {})[tang] || []).map(x => `<button class="segb${x.ma === kn ? ' on' : ''}" data-act="bep-kieu" data-v="${esc(x.ma)}" aria-pressed="${x.ma === kn ? 'true' : 'false'}" aria-label="${esc(x.ten)}" title="${esc(x.ten)} — ${x.ma === 'goc' ? 'rộng theo phụ kiện góc' : x.ma === 'tl' ? 'rộng theo máy tủ lạnh' : 'giữ Rộng đang gõ'}">${esc(x.nut)}</button>`).join('')}</div>`;
      // (bản 1.36.5) tủ trên có cánh: kiểu mở cánh — mở ngang (bản lề hông) / lật lên (bản lề cạnh trên + tay nâng Higold / Eurogold)
      const latH = Core.laTuLat && (B.lat || Core.laTuLat(spec)) ? `<div class="bochip" data-ui="bep-lat" role="group" aria-label="Kiểu mở cánh"><span class="bonhan">Mở cánh</span><button class="segb${B.lat ? '' : ' on'}" data-act="bep-lat" data-v="0" aria-pressed="${B.lat ? 'false' : 'true'}" title="Cánh mở ngang, bản lề bên hông">Mở ngang</button><button class="segb${B.lat ? ' on' : ''}" data-act="bep-lat" data-v="1" aria-pressed="${B.lat ? 'true' : 'false'}" title="Cánh lật lên: mỗi khoang một cánh, bản lề cạnh trên, 2 tay nâng hơi / cánh (Higold / Eurogold) — hợp tủ thấp ≤ 600">Lật lên</button></div>` : '';
      // (bản 1.37.2) tủ cao lò: kiểu đặt lò + hốc vi sóng (chip, một bước ↶ Lùi)
      const sgB = (act, v, chu, on, tip) => `<button class="segb${on ? ' on' : ''}" data-act="${act}" data-v="${esc(String(v))}" aria-pressed="${on ? 'true' : 'false'}" title="${esc(tip)}">${esc(chu)}</button>`;
      const loH = B.chuc_nang === 'lo' ? `<div data-ui="bep-lo"><div class="bochip" role="group" aria-label="Kiểu đặt lò"><span class="bonhan">Lò</span>${sgB('bep-loz', 'thap', 'Lò thấp', B.lo_z === 'thap', 'Cánh dưới, hốc lò đáy ~' + Core.LO_THAP + ' (lò cắt ngang mặt đá), vi sóng trên lò, cánh trên')}${sgB('bep-loz', 'mat_da', 'Ngang mặt đá', B.lo_z !== 'thap', '2 ngăn kéo dưới, đợt đỡ lò mặt trên = mặt đá')}</div><div class="bochip" role="group" aria-label="Hốc vi sóng"><span class="bonhan">Vi sóng</span>${[[0, 'không'], [380, '380'], [460, '460']].map(([v, t]) => sgB('bep-vs', v, t, +B.vs === v, v ? `Hốc vi sóng ${v} trên lò` : 'Chỉ lò, không hốc vi sóng')).join('')}</div></div>` : '';      // (vòng soát 1.37.2) hai hàng: màn hẹp không tách nhãn Vi sóng khỏi cỡ
      if (B.chuc_nang === 'goc') f.push(chonBep('goc_pk', 'Phụ kiện góc', Object.keys(Core.GOC_BEP || {}).map(k => [k, Core.GOC_BEP[k].ten])), (() => { const kh = spec.khoang.find(k => k && k.mu), ben = kh && kh.mu.ben === 'phai' ? 'phai' : 'trai'; return `<label>Phía mù<select id="${fid('bep.goc_ben')}" data-bep="goc_ben"><option value="trai"${ben === 'trai' ? ' selected' : ''}>Mù trái</option><option value="phai"${ben === 'phai' ? ' selected' : ''}>Mù phải</option></select></label>`; })());
      if (B.chuc_nang === 'tl') f.push(chonBep('tb.tl.ma', 'Tủ lạnh', (Core.LOAI_TB_BEP.tl || []).map(x => [x.ma, `${x.ten} — ${x.rong} × ${x.cao}`]), 'title="Khoang rộng theo máy: máy + 2 hở hông + 2 hồi"'));
      const caoMat = oBep('cao_mat', 'Cao mặt đá', 'title="Sàn tới mặt đá hoàn thiện (mm). Tủ dưới cao = mặt đá − đá − ván lót; tủ trên treo ở mặt đá + khoảng cách"');
      if (tang === 'duoi') f.push(caoMat, oBep('day_da', 'Đá dày'), oBep('van_lot', 'Ván lót đá', 'title="Ván lót dưới đá (mm), 0 = không lót"'), oBep('dua_da', 'Đá đua', 'title="Đá nhô trước mặt cánh (mm)"'), oBep('chan', 'Chân', B.ket_cau_chan === 'de_van' ? 'title="Khung đế ván cao bằng số này, đáy liền đặt trên khung (mm)"' : 'title="Hồi xuống sàn, đáy ở cao độ này (mm)"'), oBep('len_lui', 'Lùi xà chân', 'title="Xà chân lùi vào trong so với mặt thùng (mm) — chỗ để mũi chân"'),
        // (bản 1.39.0) kết cấu thân tủ dưới: khung đế ván + đáy liền, hồi ngồi trên đáy, thanh trước 70 chập đôi, thanh sau 160, hậu 600 (mặc định) / hồi xuống sàn (≤ 1.38.0) — chọn là ghi chuẩn bếp
        chonBep('ket_cau_chan', 'Thân tủ', [['de_van', 'Khung đế ván'], ['hoi_san', 'Hồi xuống sàn (cũ)']], `title="Khung đế ván: đáy liền, hai hồi ngồi trên đáy, khung đế ván cao bằng chân (xà chân lùi, đế sau, đế hông, đế dọc dưới vách), thanh trước ${hien((Core.DV_BEP || {}).truoc || 70)} chập đôi, thanh sau ${hien((Core.DV_BEP || {}).sau || 160)} sát lưng, hậu cao ${hien((Core.DV_BEP || {}).hau || 600)}. Hồi xuống sàn (kết cấu trước 1.39.0): hồi chạy xuống sàn, đáy lọt, 2 thanh giằng nằm, hậu suốt cao"`));
      // (bản 1.37.3) treo tủ trên: âm dương (hậu lùi một dày ván + xà âm dương sau hậu, mặc định) / thanh treo + vít nở (kết cấu trước 1.37.3) — chọn là ghi chuẩn bếp của máy
      else if (tang === 'tren') f.push(oBep('cach_tren', 'Cách mặt đá', 'title="Đáy tủ trên tới mặt đá (mm) — bảng treo tủ ở cao độ mặt đá + khoảng này"'), caoMat,
        chonBep('treo', 'Treo tủ', [['am_duong', 'Âm dương (hậu lùi + xà)'], ['thanh', 'Thanh treo + vít nở (cũ)']], `title="Âm dương: hậu ${hien(spec.van.t)} lọt lòng lùi ${hien(spec.van.t)}, xà âm dương cao ${hien(Core.XA_AD || 100)} sau hậu sát nóc, nóc / đáy kịch tường, thanh treo kim loại bắt vào xà + tường. Thanh treo (cũ): thanh áp trước hậu, vít nở xuyên vào tường"`),
        ...(B.treo === 'thanh' ? [oBep('thanh_treo', 'Thanh treo', 'title="Bản thanh treo áp trước hậu, sát nóc (mm) — vít nở xuyên qua thanh này vào tường"')] : []));
      else f.push(oBep('chan', 'Chân'), oBep('len_lui', 'Lùi xà chân'), caoMat, oBep('cach_tren', 'Cách mặt đá'), oBep('cao_tren', 'Cao tủ trên', 'title="Tủ cao lên tới đỉnh tủ trên: cao = mặt đá + cách mặt đá + cao tủ trên"'));
      // (1.33.1) nóc tủ dưới: 2 thanh giằng (mặc định — vẽ bằng nhập tấm) / nóc liền (lệnh gốc vẽ được); tủ chậu / bếp nấu luôn giằng, tủ trên / tủ cao luôn nóc liền → không có ô
      if (tang === 'duoi' && B.chuc_nang !== 'chau' && B.chuc_nang !== 'bep') f.push(chonBep('noc', 'Nóc', [['giang', B.ket_cau_chan === 'de_van' ? 'Thanh trước + sau' : '2 thanh giằng'], ['lien', 'Nóc liền']], B.ket_cau_chan === 'de_van'
        ? `title="Thanh trước + sau: thanh trước ${hien((Core.DV_BEP || {}).truoc || 70)} chập đôi + thanh sau ${hien((Core.DV_BEP || {}).sau || 160)} thay nóc. Nóc liền: một tấm nóc, thanh sau dưới nóc. Khung đế ván vẽ bằng nhập tấm (cả hai kiểu)"`      // (vòng soát 1.39.0)
        : 'title="Giằng: 2 thanh trước / sau thay nóc (vẽ bằng nhập tấm). Nóc liền: một tấm nóc (Chenfeng vẽ bằng lệnh gốc)"'));
      f.push(chonBep('tay_nam', 'Tay nắm', [['vat', 'Vát cạnh'], ['an_mo', 'Ấn mở'], ['noi', 'Tay nắm nổi'], ['gola', 'Gola'], ['j', 'Nẹp J']], 'title="Vát cạnh: mép cánh vát 45° làm chỗ cầm. Ấn mở: bộ nhấn mở + bản lề không giảm chấn, ngăn kéo ray nhấn mở. Nổi: khách chọn mẫu (bảng không kê)"'));
      const tuChon = loai => tb[loai] && tb[loai].ma === 'tu_chon';
      if (tb.chau) {
        f.push(chonTB('chau', 'Chậu'));
        if (tuChon('chau')) f.push(chonBep('tb.chau.lap', 'Kiểu lắp', [['duong', 'Dương (trên đá)'], ['am', 'Âm (dưới đá)']]), oBep('tb.chau.phu_bi.0', 'Phủ bì rộng'), oBep('tb.chau.phu_bi.1', 'Phủ bì sâu'), oBep('tb.chau.khoet.0', 'Khoét rộng'), oBep('tb.chau.khoet.1', 'Khoét sâu'));
      }
      if (tb.bep) {
        f.push(chonBep('bep_loai', 'Bếp', [['tu', 'Từ'], ['gas', 'Gas']]), chonTB('bep', B.chuc_nang === 'hm' ? 'Bếp bên dưới' : 'Model bếp'));
        if (tuChon('bep')) f.push(oBep('tb.bep.phu_bi.0', 'Bếp rộng'), oBep('tb.bep.phu_bi.1', 'Bếp sâu'), oBep('tb.bep.khoet.0', 'Khoét rộng'), oBep('tb.bep.khoet.1', 'Khoét sâu'));
      }
      if (tb.hm) {
        f.push(chonTB('hm', 'Máy hút mùi'));
        if (tuChon('hm')) f.push(chonBep('tb.hm.kieu', 'Kiểu máy', [['am', 'Âm tủ'], ['kinh', 'Kính / chữ T']]), oBep('tb.hm.rong', 'Máy rộng'), oBep('tb.hm.sau', 'Máy sâu'), oBep('tb.hm.cao', 'Máy cao'), oBep('tb.hm.tam_keo', 'Tấm kéo'));
      }
      if (B.chuc_nang === 'bat') f.push(chonBep('pk', 'Giá bát', (Core.LOAI_PK_BEP || []).filter(q => q.lap === 'tren').map(q => [q.ma, q.ten])));
      const nk = B.chuc_nang === 'nk' && spec.khoang[0] && (spec.khoang[0].o || []).find(c => c.kieu === 'nk_trum');
      if (nk) f.push(`<label>Số ngăn<input type="text" inputmode="decimal" id="mncf-bep-nk-so" data-bep-nk="so" value="${esc(fmt(nk.so))}"></label>`, `<label>Ngăn trên cao<input type="text" inputmode="decimal" id="mncf-bep-nk-cao" data-bep-nk="cao" value="${esc(fmt((nk.cao || [])[0] || ''))}" title="Mặt ngăn kéo trên cùng (mm) — các ngăn dưới chia đều phần còn lại"></label>`);
      return `<legend>Tủ bếp · ${tang === 'tren' ? 'tủ trên' : tang === 'cao' ? 'tủ cao' : 'tủ dưới'}</legend>${chip}${latH}${loH}<div class="g g3">${f.join('')}</div><p class="hint tt" data-ui="bep-pk"></p>`;
    }
    const nemCua = sp => { const q = sp.giuong || {}, t = sp.van.t; return [Math.round((sp.rong - 2 * (q.lop || 2) * t - 2 * (q.ho_nem || 0)) * 100) / 100, Math.round((sp.sau_thung - ((q.lop || 2) + (q.lop_dau || 1)) * t - 2 * (q.ho_nem || 0)) * 100) / 100]; };
    const selK = (path, label, ds, extra) => `<label>${esc(label)}<select id="${fid(path)}" data-k="${path}" ${extra || ''}>${ds.map(([v, t]) => `<option value="${esc(String(v))}"${String(getP(spec, path)) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    // (1.36.2) hình 3D nhỏ của từng kiểu táp cho thẻ hình: dựng một lần ở cỡ mặc định + Chuẩn xưởng mặc định (không theo món đang mở — hình chỉ để nhận kiểu) rồi nhớ;
    // bỏ con trỏ "kéo xoay" của hình 3D lớn (thẻ là nút bấm). Không tải ảnh ngoài.
    // (1.36.4) hình nhỏ cho thẻ Thư viện: dựng LƯỜI lần đầu nhóm được mở, nhớ một lần (như HINH_TAP). Hình theo mẫu đặt lên Chuẩn xưởng MẶC ĐỊNH (chỉ để nhận
    // mẫu, không theo món đang mở). Bộ bếp: hình mặt bằng tĩnh (dãy chữ I / chữ L) — dựng 3D cả dãy cho một thẻ nhỏ là thừa.
    const HINH_TV = {};
    const HINH_BO = {
      I: '<svg viewBox="0 0 72 44" aria-hidden="true"><rect x="4" y="6" width="64" height="12" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M20 6v12M36 6v12M52 6v12" stroke="currentColor" stroke-width="1"/><rect x="4" y="22" width="64" height="16" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M14 22v16M28 22v16M44 22v16M58 22v16" stroke="currentColor" stroke-width="1"/></svg>',
      L: '<svg viewBox="0 0 72 44" aria-hidden="true"><path d="M4 4h64v14H20v22H4z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 4v14M36 4v14M52 4v14M4 22h16M4 31h16" stroke="currentColor" stroke-width="1"/></svg>',
    };
    const hinhTV = ma => {
      if (/^@BO-[IL]$/.test(ma)) return HINH_BO[ma.slice(4)];
      if (!(ma in HINH_TV)) {
        let h = '';
        try { const sp = ma ? Core.apMau(Core.DEFAULT_SPEC, ma) : Core.normalize(Core.DEFAULT_SPEC); h = sp ? Core.hinh3D(Core.build(sp), { az: 30, el: 20, canh: !/^TG-/.test(ma), rong_px: 72 }).replace(/touch-action:none;cursor:grab;/, '').replace(/ role="img" aria-label="[^"]*"/, '') : ''; } catch (err) { h = ''; }
        HINH_TV[ma] = h;
      }
      return HINH_TV[ma];
    };
    let tvMo = '';      // nhóm đang mở lưới ('' = gập)
    // thẻ đang dùng = mẫu mà món đang mở đúng là nó: bộ bếp → @BO-*, táp → @TAP, tủ bếp → @BEP-<tầng>; tủ áo → mẫu (hoặc tủ mặc định) có cùng rộng / cao / thân dưới /
    // khoang (sửa đợt / cánh là thôi sáng — món không còn là mẫu đó); giường / vách → mẫu cùng tên (mẫu đặt tên món theo tên mẫu)
    // (ô sát đáy: normalize ghi `tu` = mặt dưới tấm đáy, mẫu ghi 0 — mọi `tu` không phải cao độ một đợt của khoang là ô sát đáy)
    const sigTu = (rong, cao, cd, kh) => JSON.stringify([rong, cao, cd || 0, (kh || []).map(k => [k.canh, k.dot || [], (k.o || []).map(o => [(k.dot || []).indexOf(o.tu) >= 0 ? o.tu : 0, o.kieu, o.so || 0])])]);
    const maDangDung = () => {
      if (boBep) return '@BO-' + (boBep.kieu === 'L' ? 'L' : 'I');
      const l = loaiDangLam();
      if (l === 'tap') return '@TAP';
      if (l === 'bep') return spec.bep ? '@BEP-' + spec.bep.tang : null;
      if (l === 'tu') {
        if (spec.doc) return Core.maMauGCT ? Core.maMauGCT(spec) : null;      // (1.49.0) tủ gầm cầu thang: chỉ sáng thẻ của nhóm Gầm cầu thang
        if (spec.dot_nghieng) return Core.maMauGiay ? Core.maMauGiay(spec) : null;      // (1.49.1) tủ giày đợt nghiêng: chỉ sáng thẻ của nhóm Tủ giày
        if (spec.bo_cong) return Core.maMauBC ? Core.maMauBC(spec) : null;      // (1.49.2) tủ có kệ bo cong: chỉ sáng thẻ của nhóm Kệ bo cong
        const sg = sigTu(spec.rong, spec.cao, spec.than && spec.than.cao_duoi, spec.khoang), D = Core.DEFAULT_SPEC;
        if (sg === sigTu(D.rong, D.cao, D.than.cao_duoi, D.khoang)) return '';
        const m = Core.MAU_TU.find(x => sg === sigTu(x.rong, x.cao, x.cao_duoi, x.khoang()));
        return m ? m.ma : null;
      }
      // (soát 1.36.4) giường / vách: cùng tên mẫu CHƯA đủ — tên không đổi khi gõ kích thước (vách 2600 gõ Rộng 3400 vẫn mang tên "…2600 × 1200…").
      // Như tủ áo: phải cùng cỡ phủ bì với chính mẫu đó dựng trên Chuẩn xưởng đang mở (apMau(spec) — vách tự tính dày theo Chuẩn xưởng).
      const N = TV_NHOM.find(n => n.loai === l), m = N && N.ds.find(x => x.ten === spec.ten);
      if (!m) return null;
      let mm = null; try { mm = Core.apMau(spec, m.ma); } catch (e) { mm = null; }
      return mm && mm.rong === spec.rong && mm.cao === spec.cao && mm.sau_thung === spec.sau_thung ? m.ma : null;
    };
    const tenNganTV = t => String(t).replace(/^Tủ áo /, '').replace(/^Tủ bếp /, 'Tủ ').replace(/^Vách đầu giường /, '').replace(/^Giường (?=\d)/, '').replace(/\s*\(.*\)$/, '');
    /** Vẽ lại hàng nhóm + lưới (lưới chỉ khi có nhóm mở). Gọi sau mỗi lần đổi món (capLoai) và khi mở / gập nhóm. */
    function capTV() {
      const L = $('[data-ui="tv-luoi"]'); if (!L) return;
      const dang = maDangDung(), nd = dang === null ? '' : nhomCuaMa(dang);
      for (const b of $$('[data-act="tv-nhom"]')) { const n = b.dataset.nhom; if (n !== 'tap') b.setAttribute('aria-expanded', String(n === tvMo)); else b.setAttribute('aria-pressed', String(nd === 'tap')); b.classList.toggle('on', n === tvMo || (n === 'tap' && nd === 'tap')); b.classList.toggle('dang', n === nd); }
      const N = TV_NHOM.find(n => n.loai === tvMo);
      L.hidden = !N;
      if (!N) { L.innerHTML = ''; delete L.dataset.nhom; return; }
      if (L.dataset.nhom !== tvMo) {
        L.dataset.nhom = tvMo;
        L.innerHTML = `<div class="tapkieu tvkieu" role="group" aria-label="${esc(N.ten)}">${N.ds.map(m => `<button class="tapthe tvthe" data-act="tv-the" data-ma="${esc(m.ma)}" aria-pressed="false" aria-label="${esc(m.ten)}" title="${esc(m.ten)}${m.mo_ta ? ' — ' + esc(m.mo_ta) : ''}. Bấm là dùng luôn; ↶ Lùi để lấy lại món đang làm."><span class="h" aria-hidden="true">${hinhTV(m.ma)}</span><span class="t">${esc(tenNganTV(m.ten))}</span></button>`).join('')}</div>`;
      }
      for (const b of L.querySelectorAll('[data-act="tv-the"]')) b.setAttribute('aria-pressed', String(b.dataset.ma === dang));
    }
    const HINH_TAP = {};
    const hinhTap = k => {
      if (!(k in HINH_TAP)) {
        let h = '';
        try { h = Core.hinh3D(Core.build(Core.tapTheoKieu(k, null, Core.DEFAULT_SPEC)), { az: 30, el: 20, canh: true, rong_px: 72 }).replace(/touch-action:none;cursor:grab;/, '').replace(/ role="img" aria-label="[^"]*"/, ''); } catch (err) { h = ''; }
        HINH_TAP[k] = h;
      }
      return HINH_TAP[k];
    };
    /** (1.49.0) Bật / tắt gầm cầu thang, đổi bên cao: chuẩn hoá lại (một thân, không phào trên), vẽ lại khối và các ô bị đổi theo. */
    function batGCT(t) {
      const k = t.dataset.k;
      if (k === 'doc.bat') { if (t.checked) spec.doc = { bat: 1, thap: Math.min(400, Math.max(0, Math.round((parseFloat(spec.cao) || 0) / 3))), ben_cao: 'phai' }; else delete spec.doc; }      // (xoá khoá, không gán undefined: merge của lõi không nhận undefined)
      spec = Core.normalize(spec); renderGCT(); renderGiay(); renderBoCong();      // (1.49.1) bật gầm cầu thang là hết đợt nghiêng; (1.49.2) và hết kệ bo cong
      for (const p of ['than.cao_duoi', 'phao.tren']) { const i = $(`[data-k="${p}"]`); if (i && !i.closest('.settings')) i.value = fmt(getP(spec, p)); }
      const c = $(`[data-k="${k}"]`); if (c) c.focus();
    }
    /** (1.49.0) Khối "Gầm cầu thang": hộp bật + cao đầu thấp + đầu cao bên nào. Vẽ lại mỗi lần đổi món (renderSP) và khi bật / tắt. */
    function renderGCT() {
      const fs = $('[data-ui="gct"]'); if (!fs) return;
      const d = spec.doc, tu = loaiDangLam() === 'tu';
      fs.hidden = !tu;
      if (!tu) { fs.innerHTML = ''; return; }
      fs.innerHTML = `<legend>Gầm cầu thang</legend><label class="row"><input type="checkbox" id="${fid('doc.bat')}" data-k="doc.bat"${d ? ' checked' : ''}> Tủ gầm cầu thang: nóc dốc theo thang</label>`
        + (d ? `<div class="g g3">${numField('doc.thap', 'Cao đầu thấp', 'title="Cao phủ bì ở mép ngoài đầu thấp của tủ (mm), kể cả chân. Đầu cao lấy ô Cao phủ bì. 0 = nhọn tới sàn (phải đặt phào bên thấp làm tấm bù)"')}<label>Đầu cao ở bên<select id="${fid('doc.ben_cao')}" data-k="doc.ben_cao"><option value="phai"${d.ben_cao === 'phai' ? ' selected' : ''}>Phải</option><option value="trai"${d.ben_cao === 'trai' ? ' selected' : ''}>Trái</option></select></label></div>
          <p class="hint" style="margin:6px 0 0">Đường dốc chạy từ <b>Cao đầu thấp</b> ở mép ngoài bên thấp lên <b>Cao phủ bì</b> ở mép ngoài bên cao. Hồi, vách cắt ngắn theo dốc; cánh, hậu, phào cắt xiên (CNC cắt theo đường bao); đợt, suốt treo cấn dốc thì bảng bỏ và báo. <b>Nóc dốc</b> là tấm thẳng đặt lên đầu hồi / vách, <b>bắt vít</b>, không khoan cam. Phào bên thấp là <b>tấm bù</b> cho phần nhọn. Tủ này vẽ bằng cách nhập tấm.</p>` : '');
    }
    /** (1.49.1) Bật / tắt đợt nghiêng của tủ giày: chuẩn hoá lại (góc 15°, nẹp chặn 30 khi mới bật), vẽ lại khối. */
    function batGiay(t) {
      if (t.checked) spec.dot_nghieng = { bat: 1, goc: 15, nep: 30 }; else delete spec.dot_nghieng;      // (xoá khoá, không gán undefined)
      spec = Core.normalize(spec); renderGiay(); renderBoCong();
      const c = $('[data-k="dot_nghieng.bat"]'); if (c) c.focus();
    }
    /** (1.49.2) Bật / tắt kệ bo cong, đổi bên, đổi rộng, đổi kiểu chân: kệ chiếm chỗ phào đứng bên đó → bên không còn kệ thì phào về mặc định; chuẩn hoá, vẽ lại khối. */
    function batBoCong(t) {
      const k = t.dataset.k, D0 = Core.DEFAULT_SPEC.phao, cu = spec.bo_cong || {};
      if (k === 'bo_cong.rong') { const b = cu.ben === 'phai' ? 'phai' : 'trai', i = $(`[data-k="phao.${b}"]`), v = Math.min(600, Math.max(200, parseFloat(String(t.value).replace(',', '.')) || 350)); spec.phao[b] = v; if (i && !i.closest('.settings')) i.value = fmt(v); return; }      // đang gõ: không vẽ lại khối (mất con trỏ), chỉ cho ô phào chạy theo
      if (k === 'bo_cong.bat') { if (t.checked) spec.bo_cong = { bat: 1, ben: 'trai', rong: 350, r: 150, chan: 'cong' }; else delete spec.bo_cong; }      // (xoá khoá, không gán undefined)
      const b = spec.bo_cong;
      for (const ben of ['trai', 'phai']) if (!(b && (b.ben === 'phai' ? 'phai' : 'trai') === ben) && parseFloat(spec.phao[ben]) >= 200) spec.phao[ben] = D0[ben];      // phào đứng không ai làm rộng từ 200: đó là chỗ kệ vừa rời đi
      spec = Core.normalize(spec); renderBoCong(); renderGCT(); renderGiay();
      const c = $(`[data-k="${k}"]`); if (c) c.focus();
    }
    /** (1.49.2) Khối "Kệ bo cong": hộp bật + bên + rộng kệ + bán kính bo + kiểu chân. Ô phào của bên có kệ khoá lại (kệ nằm đúng chỗ đó). */
    function renderBoCong() {
      const fs = $('[data-ui="bocong"]'); if (!fs) return;
      const d = spec.bo_cong, tu = loaiDangLam() === 'tu', khoa = !!(spec.doc || spec.dot_nghieng);
      fs.hidden = !tu;
      for (const ben of ['trai', 'phai']) { const i = $(`[data-k="phao.${ben}"]`); if (i && !i.closest('.settings')) { const ke = !!(tu && d && (d.ben === 'phai' ? 'phai' : 'trai') === ben); i.disabled = ke; i.title = ke ? 'Bên này là kệ bo cong: đổi ở ô Rộng kệ' : ''; i.value = fmt(getP(spec, 'phao.' + ben)); } }
      if (!tu) { fs.innerHTML = ''; return; }
      const chon = (k, nhan, ds) => `<label>${nhan}<select id="${fid(k)}" data-k="${k}">${ds.map(([v, ten]) => `<option value="${v}"${getP(spec, k) === v ? ' selected' : ''}>${ten}</option>`).join('')}</select></label>`;
      fs.innerHTML = `<legend>Kệ bo cong</legend><label class="row"><input type="checkbox" id="${fid('bo_cong.bat')}" data-k="bo_cong.bat"${d ? ' checked' : ''}${khoa ? ' disabled' : ''}> Kệ hở bo cong ở đầu tủ</label>`
        + (khoa ? '<p class="hint" style="margin:6px 0 0">Tủ gầm cầu thang và tủ giày đợt nghiêng chưa làm được kệ bo cong.</p>' : '')
        + (d ? `<div class="g g3">${chon('bo_cong.ben', 'Kệ ở bên', [['trai', 'Trái'], ['phai', 'Phải']])}${numField('bo_cong.rong', 'Rộng kệ', 'title="Bề rộng kệ hở (mm), từ 200 tới 600. Kệ nằm trong ô Rộng của tủ, thay cho phào đứng bên đó"')}${numField('bo_cong.r', 'Bán kính bo', 'title="Bán kính bo góc trước phía ngoài của đáy, nóc, đợt kệ (mm). Phải nhỏ hơn rộng kệ ít nhất 20"')}${chon('bo_cong.chan', 'Chân kệ', [['cong', 'Cong theo kệ'], ['lui', 'Thẳng, lùi vào']])}</div>
          <p class="hint" style="margin:6px 0 0">Kệ nằm trong <b>Rộng</b> của tủ, thay cho phào đứng bên đó. Đáy, nóc, đợt kệ <b>bo góc trước</b> (CNC cắt theo đường bao, cạnh cong dán tay), khoan cam vào hồi và hậu kệ. Đợt kệ bảng tự chia đều, né bản lề và đợt ở mặt trong hồi. <b>Chân cong</b> là phôi thẳng đem uốn: bảng ghi sẵn kích thước tách đơn. Bán kính nhỏ quá không uốn được thì bảng đổi sang chân thẳng. Tủ này vẽ bằng cách nhập tấm.</p>` : '');
    }
    function batDen(t) {
      if (t.dataset.k === 'den.bat') { if (t.checked) spec.den = { bat: 1, cho: 'ca', cach: Core.DEN_CACH, rong: Core.DEN_RONG, sau: Core.DEN_SAU, dau: 'suot' }; else delete spec.den; }      // (xoá khoá, không gán undefined)
      spec = Core.normalize(spec); renderDen();
      const c = $(`[data-k="${t.dataset.k}"]`); if (c) c.focus();
    }
    /** (1.49.3) Khối "Rãnh đèn": hộp bật + chỗ soi + cách mép trước + rộng, sâu rãnh + rãnh chạy suốt hay dừng trước đầu tấm. Chỉ cho tủ thường. */
    function renderDen() {
      const fs = $('[data-ui="den"]'); if (!fs) return;
      const d = spec.den, tu = loaiDangLam() === 'tu';
      fs.hidden = !tu;
      if (!tu) { fs.innerHTML = ''; return; }
      const chon = (k, nhan, ds) => `<label>${nhan}<select id="${fid(k)}" data-k="${k}">${ds.map(([v, ten]) => `<option value="${v}"${getP(spec, k) === v ? ' selected' : ''}>${ten}</option>`).join('')}</select></label>`;
      fs.innerHTML = `<legend>Rãnh đèn</legend><label class="row"><input type="checkbox" id="${fid('den.bat')}" data-k="den.bat"${d ? ' checked' : ''}> Soi rãnh đèn LED dưới nóc và đợt</label>`
        + (d ? `<div class="g g3">${chon('den.cho', 'Soi ở', [['ca', 'Nóc và đợt'], ['noc', 'Chỉ nóc'], ['dot', 'Chỉ đợt']])}${numField('den.cach', 'Cách mép trước', 'title="Từ mép trước tấm tới mép trước rãnh (mm). Tới 29 thì rãnh chạy suốt tấm được; xa hơn là trùng chỗ lỗ cam, bảng cho rãnh dừng trước đầu tấm"')}${chon('den.dau', 'Hai đầu rãnh', [['suot', 'Chạy suốt tấm'], ['dung', 'Dừng trước đầu tấm 30']])}${numField('den.rong', 'Rộng rãnh', 'title="Bề rộng lòng rãnh (mm), từ 6 tới 30 — theo máng nhôm của thanh đèn"')}${numField('den.sau', 'Sâu rãnh', 'title="Rãnh ăn vào ván bao nhiêu (mm). Bảng giữ lại ít nhất 6 mm thịt ván dưới đáy rãnh"')}</div>
          <p class="hint" style="margin:6px 0 0">Rãnh nằm ở <b>mặt dưới</b> nóc và đợt cố định, máy CNC soi theo bản vẽ. Rãnh <b>chạm lỗ cam</b> là Chenfeng bỏ cam đó mà không báo, nên chỗ trùng bảng tự cho rãnh <b>dừng trước đầu tấm 30</b>. Tấm có tấm khác tì ngay dưới chỗ rãnh, ô bên dưới thấp hơn 200, tấm nghiêng và tấm bo cong thì không soi. Tủ này vẽ bằng cách nhập tấm.</p>` : '');
    }
    /** (1.49.1) Khối "Tủ giày": hộp bật + góc nghiêng + cao nẹp chặn. Vẽ lại mỗi lần đổi món (renderSP) và khi bật / tắt. */
    function renderGiay() {
      const fs = $('[data-ui="giay"]'); if (!fs) return;
      const d = spec.dot_nghieng, tu = loaiDangLam() === 'tu';
      fs.hidden = !tu;
      if (!tu) { fs.innerHTML = ''; return; }
      fs.innerHTML = `<legend>Tủ giày</legend><label class="row"><input type="checkbox" id="${fid('dot_nghieng.bat')}" data-k="dot_nghieng.bat"${d ? ' checked' : ''}${spec.doc ? ' disabled' : ''}> Tủ giày: đợt nằm nghiêng, mép trước thấp</label>`
        + (spec.doc ? '<p class="hint" style="margin:6px 0 0">Tủ gầm cầu thang chưa làm được đợt nghiêng.</p>' : '')
        + (d ? `<div class="g g3">${numField('dot_nghieng.goc', 'Góc nghiêng (độ)', 'title="Đợt nghiêng bao nhiêu độ so với mặt nằm ngang, từ 0 tới 30. Gõ 0 là đợt phẳng như tủ thường"')}${numField('dot_nghieng.nep', 'Nẹp chặn cao', 'title="Nẹp ở cạnh trước đợt nhô cao hơn mặt đợt bao nhiêu (mm) để giày không trượt. Gõ 0 là không làm nẹp"')}</div>
          <p class="hint" style="margin:6px 0 0">Cao độ đợt ở bảng khoang là <b>mép trước, mặt dưới</b> của đợt; đầu sau cao hơn. Đợt <b>bắt vít qua hồi / vách</b>, không khoan cam; <b>nẹp chặn</b> áp vào cạnh trước đợt, bắt vít. Khoang có ngăn kéo hoặc suốt treo thì đợt vẫn phẳng. Tủ này vẽ bằng cách nhập tấm.</p>` : '');
    }
    function renderSP() {
      const l = loaiDangLam(), fs = $('.sp'), dg = $('.dims .g');
      renderGCT(); renderGiay(); renderBoCong(); renderDen();
      panel.dataset.loai = loaiHien();
      if (dg) dg.innerHTML = l === 'bep' ? numField('rong', 'Rộng', 'title="Rộng module (mm) — theo cỡ hãng phụ kiện 300 … 900"') + numField('cao', spec.bep && spec.bep.tang === 'duoi' ? 'Cao (chưa gồm đá)' : 'Cao', 'title="Cao thùng kể cả chân (mm). Tủ dưới: đổi số này là đổi mặt đá"') + numField('sau_thung', 'Sâu thùng', 'title="Sâu thùng, chưa kể cánh (mm)"')
        : l === 'giuong' ? numField('rong', 'Rộng phủ bì', 'title="Rộng phủ bì của giường (mm) — gõ cỡ nệm ở ô Giường thì bảng tự tính"') + numField('sau_thung', 'Dài phủ bì', 'title="Dài phủ bì: từ mặt ngoài đuôi giường tới mặt sau đầu giường (mm)"') + numField('cao', 'Cao đầu giường', 'title="Đầu giường cao bao nhiêu tính từ sàn (mm)"')
        : l === 'vach' ? numField('rong', 'Rộng vách', 'title="Rộng vách đầu giường (mm)"') + numField('cao', 'Cao vách', 'title="Cao vách từ sàn (mm)"')
        : numField('rong', 'Rộng phủ bì', 'title="Rộng phủ bì của cả tủ, KỂ CẢ phào trái / phải (mm)"') + numField('cao', 'Cao phủ bì', 'title="Cao phủ bì của cả tủ, KỂ CẢ phào trên và chân (mm)"') + numField('sau_thung', 'Sâu thùng', 'title="Sâu thùng, CHƯA kể cánh (mm)"');
      if (!fs) return;
      fs.hidden = !khongTu() && l !== 'bep' && l !== 'tap';
      if (fs.hidden) { fs.innerHTML = ''; return; }
      if (l === 'bep') { fs.innerHTML = bepHTML(); return; }
      if (l === 'tap') {      // (1.34.1) KIỂU táp — đổi kiểu giữ rộng / sâu / cao đang gõ; ruột tự chia theo cỡ
        // (1.36.2 — anh Thanh: "trong đó hiện nhiều mẫu có hình ảnh click vào là xong") lưới THẺ HÌNH: mỗi kiểu một hình 3D nhỏ + tên ngắn, lưới tự xuống dòng ở bề ngang hẹp
        const K = Core.KIEU_TAP || {}, kn = spec.tap && spec.tap.kieu;
        fs.innerHTML = `<legend>Kiểu táp</legend><div class="tapkieu">${Object.keys(K).map(k => `<button class="tapthe" data-act="tap-kieu" data-kieu="${k}" aria-pressed="${k === kn}" aria-label="${esc(K[k].ten)}" title="${esc(K[k].ten)} — giữ cỡ đang gõ, ruột tự chia lại"><span class="h" aria-hidden="true">${hinhTap(k)}</span><span class="t">${k} · ${esc(K[k].nut)}</span></button>`).join('')}</div>`;
        return;
      }
      if (l === 'giuong') {
        const q = spec.giuong, n = nemCua(spec), f = [];
        f.push(selK('giuong.kieu', 'Kiểu', Core.KIEU_GIUONG));
        f.push(`<label>Nệm rộng<input type="text" inputmode="decimal" id="mncf-nem-r" data-nem="r" value="${esc(fmt(n[0]))}" title="Cỡ nệm (mm) — rộng phủ bì tự tính = nệm + 2 khe + 2 hông"></label>`, `<label>Nệm dài<input type="text" inputmode="decimal" id="mncf-nem-d" data-nem="d" value="${esc(fmt(n[1]))}" title="Cỡ nệm (mm) — dài phủ bì tự tính = nệm + 2 khe + đuôi + đầu giường"></label>`);
        f.push(numField('giuong.cao_thanh', 'Cao thành', 'title="Mặt trên hông / đuôi giường tính từ sàn (mm)"'), numField('giuong.lun', 'Phản lún', 'title="Mặt phản thấp hơn mặt hông (mm) — chỗ nệm lọt xuống"'));
        f.push(selK('giuong.lop', 'Hông, đuôi', [[2, '2 lớp ván'], [1, '1 lớp ván']]));
        if (q.kieu === 'bay') f.push(numField('giuong.cao_de', 'Cao đế', 'title="Khe hở dưới thân giường (mm) — chỗ hắt LED"'), numField('giuong.lui_de', 'Lùi đế', 'title="Đế lùi vào trong so với mặt ngoài hông / đuôi (mm)"'));
        if (q.kieu === 'nk') f.push(selK('giuong.nk_ben', 'Ngăn kéo', [['hai', 'hai bên'], ['trai', 'bên trái'], ['phai', 'bên phải']]), numField('giuong.nk_so', 'Số ngăn / bên'), numField('giuong.nk_sau', 'Sâu ngăn kéo', 'title="Sâu hộp ngăn kéo vào trong gầm (mm) — ray bi ngắn hơn chừng 10 – 50"'));
        else f.push(numField('giuong.so_thang', 'Vách ngăn gầm', 'placeholder="0 = tự" title="Số vách ngăn gầm đỡ phản (kể cả 2 vách ở đầu và đuôi); 0 = tự chia cách ≤ 600"'));
        fs.innerHTML = `<legend>Giường</legend><div class="g g3">${f.join('')}</div>`;
      } else {
        fs.innerHTML = `<legend>Vách đầu giường</legend><div class="g g3">${numField('vach.so_o', 'Số ô', 'placeholder="0 = tự" title="Số ô tấm ốp theo bề ngang (0 = tự: ô rộng ≤ 800)"')}${numField('vach.khe', 'Khe giữa ô', 'title="Khe chỉ âm giữa các ô (mm) — nẹp U inox 5 / 10"')}${numField('vach.xuong_cach', 'Xương cách', 'title="Khoảng cách tối đa giữa 2 xương dọc / ngang (mm)"')}${numField('vach.xuong_rong', 'Bản xương', 'title="Bề rộng thanh xương ván (mm)"')}</div>`;
      }
    }
    // ô thông số theo loại sản phẩm; đổi sang / khỏi giường, vách: bật / tắt hình 3D
    function capLoai() {
      renderSP(); veBo(true); capTV(); const l = loaiHien();
      if (l !== loaiTruoc) { const truoc = loaiTruoc; loaiTruoc = l; if (l === 'bep-duoi') datXem3d(true); else if (khongTu() || truoc === 'giuong' || truoc === 'vach' || truoc === 'bep-duoi') datXem3d(khongTu()); }      // tủ bếp dưới: mặc định 3D (thấy đá), bấm 3D để về hình đứng
    }
    // (bản 1.33) chuẩn bếp (mặt đá, chân, sâu…) nhớ ở máy: đổi sang tủ áo rồi quay lại tủ bếp không phải gõ lại. Trình duyệt chặn lưu thì chỉ nhớ trong phiên (chuanMem).
    // (bản vá 1.33.1) MỘT nguồn chuẩn: bản lưu ở máy, đọc qua docChuanBep (Core.nangChuanBep — bản lưu trước 1.33.1 mang mặc định cũ 850 / tay nắm nổi thì nhận mặc
    // định mới, ghi lại kèm `ban`). Mọi lần ghi đi qua luuChuanBep: đọc (nâng) trước rồi CHỈ gộp các khoá người dùng VỪA đổi ở khối Tủ bếp — dựng lại / mở / Sửa /
    // Cập nhật một tủ bếp KHÔNG ghi số của tủ đó thành chuẩn (tủ bếp làm ở bản trước giữ 850 cho chính nó, không chốt 850 thành "đã chọn").
    // (soát 1.33.1 v2) baoDoi = các khoá đang được báo (cao_mat / tay_nam): người dùng đặt khoá nào thì chỉ bỏ khoá đó khỏi dòng báo.
    // khongGhi: localStorage đọc được mà ghi không được (bộ nhớ đầy) — lúc đó chuanMem mới là bản đúng (bản trên đĩa là bản cũ chưa nâng: đọc lại là nâng + báo lại mãi).
    let chuanMem = null, baoChuanBep = '', baoDoi = [], daBaoChuanCu = false, khongGhi = false;
    const datBao = doi => { baoDoi = (doi || []).slice(); baoChuanBep = baoDoi.length && Core.baoChuanBepMoi ? Core.baoChuanBepMoi(baoDoi) : ''; };
    function ghiChuanBep(o) { chuanMem = o; try { root.localStorage.setItem(LS_BEP, JSON.stringify(o)); khongGhi = false; } catch (e) { khongGhi = true; /* trình duyệt chặn lưu / đầy */ } }
    function docChuanBep() {
      let o = null;
      if (khongGhi && chuanMem) o = chuanMem;
      // (1.37.3) khoá đã bị xoá (người dùng / tab khác dọn) = không có chuẩn — chỉ khi ĐỌC hỏng mới lấy bản trong bộ nhớ (trước: mọi lần trống đều lấy chuanMem → chuẩn đã
      // xoá vẫn sống tới hết phiên sau một lần nâng bản lưu)
      else { try { o = JSON.parse(root.localStorage.getItem(LS_BEP) || 'null'); } catch (e) { o = chuanMem; } }
      if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
      if (!Core.nangChuanBep) return o;
      const r = Core.nangChuanBep(o);
      if (o.ban !== r.luu.ban) {      // nâng MỘT lần, ghi lại kèm phiên bản; mặc định cũ bị bỏ → báo (lần đầu nâng)
        ghiChuanBep(r.luu);
        if (r.doi.length && Core.baoChuanBepMoi) { datBao(r.doi); daBaoChuanCu = false; }
      }
      return r.chuan;
    }
    function luuChuanBep(khoa, nguon) {
      const B = nguon || spec.bep;
      if (loaiDangLam() !== 'bep' || !B) return;
      const c = Object.assign({}, docChuanBep());
      for (const k of khoa || []) if ((Core.KHOA_CHUAN_BEP || []).indexOf(k) >= 0 && k in B) c[k] = B[k];
      c.ban = Core.VERSION; ghiChuanBep(c);
      // người dùng đã đặt khoá đang báo (mặt đá / tay nắm): bỏ khoá đó khỏi dòng báo — khoá còn lại vẫn báo (nó đã đổi mà người dùng chưa biết)
      if ((khoa || []).some(k => baoDoi.indexOf(k) >= 0)) datBao(baoDoi.filter(k => (khoa || []).indexOf(k) < 0));
    }
    /** (soát 1.33.1 v2) Ô chung Cao / Sâu thùng của tủ bếp: đổi kích thước module = đổi chuẩn (normBep tính ngược mặt đá, sâu tủ dưới, cao / sâu tủ trên…) →
     *  ghi các khoá chuẩn mà lần gõ ô này làm đổi (tủ che ống / tủ cao chiều cao riêng: cao_rieng không phải chuẩn → không ghi). Số đang gõ dở / bị kẹp / ngoài khoảng chuẩn: chưa ghi. */
    let goBep = null;
    function goChuanBep(t) {
      if (loaiDangLam() !== 'bep' || !spec.bep) return;
      if (!goBep || goBep.t !== t) goBep = { t, bep: clone(spec.bep), khoa: [] };
      const n = Core.normalize(clone(spec)), v = parseFloat(String(t.value).replace(',', '.'));
      if (!n.bep || !isFinite(v) || !(Math.abs(+getP(n, t.dataset.k) - v) < 0.01)) return;
      for (const k of Core.KHOA_CHUAN_BEP || []) if (n.bep[k] !== goBep.bep[k] && goBep.khoa.indexOf(k) < 0) goBep.khoa.push(k);
      const kh = Core.SO_BEP || {}, khoa = goBep.khoa.filter(k => !kh[k] || (n.bep[k] >= kh[k][0] && n.bep[k] <= kh[k][1]));
      if (khoa.length) luuChuanBep(khoa, n.bep);
    }
    const laMauBep = ma => [].concat(...(Core.THU_VIEN || []).filter(n => n.loai === 'bep').map(n => n.ds)).some(x => x.ma === ma);
    /** Ô của "Tủ bếp" (data-bep = khoá trong spec.bep): đi qua Core.datBep — tính lại kích thước module theo chuẩn mới (normBep tính ngược mặt đá, sâu… từ kích thước module, nên ghi thẳng vào spec.bep là mất). */
    function datBepO(k, v, chon) {
      const B = spec.bep; if (!B) return false;
      // (1.34.1) phụ kiện góc / phía mù / máy tủ lạnh: rộng của tủ theo nó → dựng lại theo chip (không ghi vào chuẩn bếp)
      if (k === 'goc_pk' || k === 'goc_ben') return doiKieuBep(kieuBepCua(), { [k === 'goc_pk' ? 'goc_pk' : 'ben']: v });
      if (k === 'tb.tl.ma') return doiKieuBep('tl', { may: v });
      const so = parseFloat(String(v).replace(',', '.')), chu = chon || /\.(ma|lap|kieu)$/.test(k);
      if (!chu && !isFinite(so)) return false;
      if (k.indexOf('tb.') === 0) {
        const tb = clone(B.tb || {}); setP(tb, k.slice(3), chu ? v : so);
        const loai = k.split('.')[1]; if (!/\.ma$/.test(k) && tb[loai]) tb[loai].ma = 'tu_chon';      // gõ số của thiết bị = tự gõ theo model
        spec = Core.datBep(spec, { tb });
      } else spec = Core.datBep(spec, { [k]: chu ? v : so });
      luuChuanBep([k]);      // nhớ ngay, CHỈ khoá vừa đổi (gộp vào chuẩn đã lưu)
      return true;
    }
    /** (1.34.1) Dựng tủ bếp theo chip chức năng, GIỮ rộng đang gõ (Core.bepTheoKieu); chuẩn bếp lấy bản đã lưu (như mẫu Thư viện — bản vá 1.33.1), không số của tủ đang mở.
     *  Tủ góc / tủ lạnh: phụ kiện góc, phía mù, máy mang theo từ tủ đang mở trừ khi `opt` đổi. @returns true nếu đã thay spec */
    const kieuBepCua = () => (Core.kieuBep ? Core.kieuBep(spec) : '');
    function doiKieuBep(kieu, opt) {
      const B = spec.bep; if (!B || !Core.bepTheoKieu) return false;
      const kh = spec.khoang.find(x => x && x.mu), o = Object.assign({ tang: B.tang, rong: spec.rong }, B.chuc_nang === 'goc' ? { goc_pk: B.goc_pk, ben: kh && kh.mu.ben === 'phai' ? 'phai' : 'trai' } : {}, B.chuc_nang === 'tl' && B.tb && B.tb.tl ? { may: B.tb.tl.ma } : {}, opt || {});
      if (kieu === 'tl' && B.chuc_nang !== 'tl' && !(opt && opt.may)) delete o.rong;      // khoang tủ lạnh: máy mặc định (rộng của tủ khác không phải cỡ máy)
      // (vòng soát 1.36.5) mang theo kiểu mở cánh (bep.lat) — bepTheoKieu giữ khi tủ mới vẫn lật được
      const moi = Core.bepTheoKieu(Object.assign(clone(spec), { bep: Object.assign(docChuanBep(), { tang: B.tang }, B.lat ? { lat: 1 } : {}, B.tang === 'tren' && B.treo ? { treo: B.treo } : {}, B.tang === 'duoi' && B.ket_cau_chan ? { ket_cau_chan: B.ket_cau_chan } : {}) }), kieu, o);      // (1.39.0) cũng vậy với kết cấu thân tủ dưới      // (vòng soát 1.37.3) mang theo kiểu treo của tủ đang mở (gõ Rộng cũng giữ) — đổi chức năng không đổi kết cấu treo lặng lẽ
      if (!moi) return false;
      spec = moi; return true;
    }
    // lỗi chậu / bếp / hút mùi của lõi kèm "chuyển sang tủ N" (Core.coTuChoTB) → một nút làm việc đó.
    // (1.34.1) rổ lệch cỡ hãng (tủ một khoang): lỗi "Đặt tủ rộng N", hay cảnh báo "tủ rộng X không có trong các cỡ … rổ cỡ N" → cùng nút
    const bepCo = () => {
      if (loaiDangLam() !== 'bep' || !model) return 0;
      // (soát 1.34.1) lỗi THIẾT BỊ (chậu / bếp / hút mùi lọt lòng) trước lỗi rổ: tủ bếp nấu 450 có cả lỗi giá xoong "Đặt tủ rộng 600" lẫn bếp "chuyển sang tủ 800" — 600 vẫn không lọt bếp
      for (const re of [/chuyển sang tủ (\d+)/, /Đặt tủ rộng (\d+)/]) for (const t of model.errors) { const m = re.exec(t); if (m && +m[1] !== spec.rong) return +m[1]; }
      for (const t of model.warnings || []) { const m = /: tủ rộng [\d,]+ không có trong các cỡ của hãng .*rổ cỡ (\d+)/.exec(t); if (m && +m[1] !== spec.rong) return +m[1]; }
      return 0;
    };
    /** (bản 1.32) Sắp thay thông số bằng `moi` (ô Thư viện, mở file): đổi loại sản phẩm (tủ ↔ táp ↔ giường ↔ vách), hay cùng loại khác tủ áo mà sâu khác, thì chỗ đặt
     *  đang giữ (góc TRƯỚC tính theo sâu của món cũ; khung tường là chỗ của tủ) và tủ đang nối không còn đúng → bỏ. Trả về đoạn báo (rỗng = không bỏ gì). */
    /* ---- (bản 1.42.0) NẠP BẢN VẼ CAD — anh Thanh 16/11/2026: "Nạp bản vẽ CAD" ----
     * Chọn file DXF (mặt đứng ruột tủ của người thiết kế) → MNCFDxf.doc (hàm thuần, đọc trong máy) → danh sách tủ tìm thấy TRONG dòng chảy của thẻ Tủ
     * (dưới Thư viện, không hộp nổi). Bấm một tủ: thông số vào bảng như mở file (doiLoaiBoCho, một bước ↶ Lùi), dựng theo Chuẩn xưởng của bảng (dày ván của
     * bản vẽ chỉ liệt kê); bếp → Bộ bếp với dãy đã đọc; loại khác → chỉ kể kích thước. Không vẽ gì vào Chenfeng khi người dùng chưa bấm Vẽ.
     * Tên file + kết quả chỉ nhớ trong bộ nhớ (cad) — bản vẽ của khách là dữ liệu riêng, không ghi localStorage. */
    let cad = null;      // { ten (tên file), kq (MNCFDxf.doc), chon (id mục đang nạp), sig (chup() ngay sau khi nạp — mục chỉ "sáng" khi bảng còn đúng như vừa nạp) }
    // đọc đồng bộ trên luồng của trang Chenfeng: ~0,1 s / MB trên máy thử → giới hạn 30 MB (file to hơn thường là cả bộ hồ sơ — tách tờ)
    const CAD_MAX = 30 * 1024 * 1024;
    function docCad(f) {
      const Dxf = root.MNCFDxf;
      if (!Dxf || typeof Dxf.doc !== 'function') return setStatus('Bản này chưa có bộ đọc DXF.');
      if (busy) return setStatus('Đang vẽ — chờ lần vẽ xong rồi hẵng nạp bản vẽ CAD.');
      const ten = String(f.name || 'bản vẽ').slice(0, 120);
      // DWG / DXF nhị phân: MNCFDxf.doc tự nhận ra (theo byte đầu) và nói cách lưu lại thành DXF
      if (f.size > CAD_MAX) return setStatus(`File quá lớn (${Math.round(f.size / 1048576)} MB) — tách bớt tờ rồi nạp lại.`);
      setStatus(`Đang đọc ${ten}…`);
      const p = typeof f.arrayBuffer === 'function' ? f.arrayBuffer() : new Promise((ok, hong) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => hong(r.error); r.readAsArrayBuffer(f); });
      p.then(buf => new Promise(ok => setTimeout(() => ok(buf), 0))).then(safe(buf => {      // một nhịp cho dòng "Đang đọc…" hiện trước khi đọc (file lớn đọc mất vài trăm ms)
        let kq; try { kq = Dxf.doc(buf, { t: spec && spec.van ? spec.van.t : undefined }); } catch (e) { kq = { muc: [], loi_file: [{ muc: 'loi', cau: 'Không đọc được file: ' + (e && e.message || e) }] }; }
        cad = { ten, kq: kq || { muc: [], loi_file: [] }, chon: null, sig: '' };
        switchTab('tu'); veCad(true);
        const ds = cad.kq.muc || [], n = ds.filter(m => m.loai === 'tu' && m.spec).length, nb = ds.filter(m => m.loai === 'bep' && m.bo).length;
        // file không đọc được (DWG, trống, cắt cụt…): câu của bộ đọc lên dòng trạng thái — dòng đỏ trong mục nằm cuối thẻ Tủ, người dùng nhìn dòng này trước
        const loiF = (cad.kq.loi_file || []).find(l => l.muc === 'loi');
        setStatus(ds.length ? `Đọc ${ten}: ${ds.length} mặt đứng (${n} tủ${nb ? `, ${nb} bếp` : ''} dựng được) — bấm một mục để nạp vào bảng.${loiF ? ' ' + loiF.cau : ''}` : loiF ? `${ten}: ${loiF.cau}` : `Không tìm thấy mặt đứng tủ nào trong ${ten}.`);
      })).catch(() => setStatus('File không đọc được.'));
    }
    const CAD_MUC = { loi: 'err', canh_bao: 'warn', luu_y: 'note' };
    const cadDem = m => { const l = m.loi || []; return { loi: l.filter(x => x.muc === 'loi').length, cb: l.filter(x => x.muc === 'canh_bao').length }; };
    // hình gốc của mặt đứng (muc.hinh từ MNCFDxf): hình chữ nhật + chữ + chấm ở chỗ có lỗi — nhỏ, để so với hình đứng của bảng
    function cadSVG(m) {
      const h = m.hinh; if (!h || !h.r || !h.r.length) return '';
      let x0 = 0, z0 = 0, x1 = m.rong || 0, z1 = m.cao || 0;
      for (const r of h.r) { x0 = Math.min(x0, r[0]); z0 = Math.min(z0, r[1]); x1 = Math.max(x1, r[0] + r[2]); z1 = Math.max(z1, r[1] + r[3]); }
      const pad = Math.max(x1 - x0, z1 - z0) * 0.03 + 10, W = x1 - x0 + 2 * pad, Hh = z1 - z0 + 2 * pad, Y = z => z1 + pad - z, X = x => x - x0 + pad, f = n => Math.round(n * 10) / 10;
      const fs = Math.max(W, Hh) / 38;
      const rs = h.r.map(r => `<rect x="${f(X(r[0]))}" y="${f(Y(r[1] + r[3]))}" width="${f(Math.max(r[2], 0.5))}" height="${f(Math.max(r[3], 0.5))}" class="${r[4] ? 't' : 'k'}"/>`).join('');
      const cs = (h.c || []).map(c => `<text x="${f(X(c[0]))}" y="${f(Y(c[1]))}" font-size="${f(fs)}" text-anchor="middle">${esc(c[2])}</text>`).join('');
      const ls = (m.loi || []).filter(l => l.x !== null && l.y !== null && isFinite(l.x) && isFinite(l.y) && l.muc !== 'luu_y').map(l => `<circle cx="${f(X(l.x))}" cy="${f(Y(l.y))}" r="${f(fs * 0.7)}" class="${l.muc === 'loi' ? 'e' : 'w'}"><title>${esc(l.cau)}</title></circle>`).join('');
      return `<svg class="cadsvg" data-ui="cad-hinh" viewBox="0 0 ${f(W)} ${f(Hh)}" role="img" aria-label="Hình gốc trong bản vẽ CAD: ${esc(m.ten)}">${rs}${cs}${ls}</svg>`;
    }
    function veCad(cuon) {
      const el = $('[data-ui="cad"]'); if (!el) return;
      if (!cad) { el.hidden = true; el.innerHTML = ''; return; }
      const k = cad.kq, ds = k.muc || [], c = ds.find(m => m.id === cad.chon) || null, sang = c && cad.sig === chup() ? c.id : null;
      // dựng lại cả mục: giữ chỗ cuộn của danh sách + nút đang có tiêu điểm (bấm một mục ở dưới không nhảy danh sách về đầu, bàn phím không mất chỗ)
      const dsCu = el.querySelector('.cadds'), cuonCu = dsCu ? dsCu.scrollTop : 0, ae = sh.activeElement, tdId = ae && el.contains(ae) && ae.dataset ? (ae.dataset.id || ae.dataset.act || '') : '';
      const dong = (cls, chu, them) => `<div class="msg ${cls}"${them || ''}>${esc(chu)}</div>`;
      const loaiTen = { tu: '', bep: 'Bếp · ', khac: 'Khác · ' };
      let h = `<div class="cadh"><b>Bản vẽ CAD</b><span class="cadf" title="${esc(cad.ten)}">${esc(cad.ten)}${ds.length ? ` · ${ds.length} mục` : ''}</span><button class="ibtn" data-act="cad-dong" aria-label="Đóng bản vẽ CAD" title="Đóng danh sách (bảng giữ thông số đã nạp)">✕</button></div>`;
      h += (k.loi_file || []).map(l => dong(CAD_MUC[l.muc] || 'note', l.cau, ' data-ui="cad-loi-file"')).join('');
      if (ds.length) h += `<div class="cadds" role="group" aria-label="Các mặt đứng trong bản vẽ">${ds.map(m => { const d = cadDem(m), dung = (m.loai === 'tu' && m.spec) || (m.loai === 'bep' && m.bo);
        return `<button class="cadmuc${dung ? '' : ' chi'}" data-act="cad-chon" data-id="${esc(m.id)}" aria-pressed="${m.id === sang ? 'true' : 'false'}" title="${esc(dung ? 'Nạp vào bảng' : 'Chưa dựng được — chỉ xem kích thước + lỗi')}"><span class="t">${esc(loaiTen[m.loai] || '')}${esc(m.ten || m.id)}</span><span class="s">${esc(hien(m.rong))} × ${esc(hien(m.cao))} · ${Math.round((m.tin_cay || 0) * 100)}%${d.loi ? ` · <i class="e">${d.loi} lỗi</i>` : ''}${d.cb ? ` · <i class="w">${d.cb} cảnh báo</i>` : ''}</span></button>`; }).join('')}</div>`;
      if (c) {
        const l = c.loi || [], xam = l.filter(x => x.lam_tron);      // chỉ số ghi làm tròn (1012,5 ghi "1013") mới gập vào dòng xám — ván dày khác, LED… vẫn hiện (anh muốn thấy danh sách khác biệt)
        h += `<div class="cadct" data-ui="cad-ct" data-id="${esc(c.id)}">`;
        const svg = cadSVG(c); if (svg) h += `<div class="cadhinh">${svg}<span class="hint tt">Hình gốc · ${esc(hien(c.rong))} × ${esc(hien(c.cao))}${c.sau ? ` · sâu ${esc(hien(c.sau))}` : ''}${c.t ? ` · ván ${esc(hien(c.t))}` : ''}</span></div>`;
        if (!((c.loai === 'tu' && c.spec) || (c.loai === 'bep' && c.bo))) h += dong('note', c.loai === 'khac' ? 'Loại này (vách / bàn / giường…) chưa dựng thành tủ — chỉ có kích thước.' : 'Mặt đứng này chưa dựng được thành tủ — xem lỗi bên dưới, vẽ tay trong bảng.', ' data-ui="cad-khong"');
        const chinh = l.filter(x => !x.lam_tron);
        if (chinh.length) h += `<div class="cadnhom" data-ui="cad-loi"><div class="hint tt">Lỗi bóc tách</div>${chinh.map(x => dong(CAD_MUC[x.muc] || 'note', x.cau, x.chua_ho_tro ? ' data-chua="1"' : '')).join('')}</div>`;
        if ((c.doan || []).length) h += `<div class="cadnhom" data-ui="cad-doan"><div class="hint tt">Số đoán (bản vẽ không có — kiểm lại)</div>${c.doan.map(x => dong('warn', x)).join('')}</div>`;
        if (xam.length) h += `<details class="cadxam" data-ui="cad-xam"><summary>${xam.length} chỗ chỉ do số ghi làm tròn</summary>${xam.map(x => dong('xam', x.cau, ' data-lam-tron="1"')).join('')}</details>`;
        h += '</div>';
      }
      el.innerHTML = h; el.hidden = false;
      const dsMoi = el.querySelector('.cadds'); if (dsMoi && cuonCu) dsMoi.scrollTop = cuonCu;
      if (tdId) { const b = [...el.querySelectorAll('[data-act]')].find(x => (x.dataset.id || x.dataset.act) === tdId); if (b) try { b.focus({ preventScroll: true }); } catch (e) { /* bỏ qua */ } }
      // mục đang nạp nằm trong tầm nhìn của DANH SÁCH (chỉ cuộn hộp danh sách — không kéo cả bảng khi ↶ Lùi ở chỗ khác)
      const bat = el.querySelector('.cadmuc[aria-pressed="true"]');
      if (bat && dsMoi && bat.getBoundingClientRect) { const a = bat.getBoundingClientRect(), c = dsMoi.getBoundingClientRect(); if (a.top < c.top) dsMoi.scrollTop -= c.top - a.top; else if (a.bottom > c.bottom) dsMoi.scrollTop += a.bottom - c.bottom; }
      if (cuon && el.scrollIntoView) try { el.scrollIntoView({ block: 'nearest' }); } catch (e) { /* bỏ qua */ }
    }
    // thông số đọc từ bản vẽ chỉ có khoá THIẾT KẾ — ghép vào Chuẩn xưởng của bảng (như Thư viện: veTuAo giữ ván, hậu, khoan, phụ trợ phào…)
    function specCad(d) {
      const keep = Core.veTuAo(Core.roiDay(clone(spec)));
      const o = Object.assign(keep, { ten: d.ten || keep.ten, rong: d.rong, cao: d.cao, sau_thung: d.sau_thung, khoang: clone(d.khoang || []),
        phao: Object.assign({}, keep.phao, d.phao || {}), chan: Object.assign({}, keep.chan, d.chan || {}), than: Object.assign({}, keep.than, d.than || {}), thung: Object.assign({}, keep.thung, d.thung || {}) });
      const moi = Core.roiDay(Core.normalize(o));
      if (!khungCho && coKhauCot(moi.khau)) moi.khau = khongKhau(moi.khau.ho);      // bản vẽ không có cột: khấu cột là của chỗ đặt (như Thư viện)
      return moi;
    }
    function chonCad(id) {
      if (!cad) return;
      const m = (cad.kq.muc || []).find(x => x.id === id); if (!m) return;
      if (busy) return setStatus('Đang vẽ — chờ lần vẽ xong rồi hẵng nạp tủ khác (đổi giữa chừng thì các tủ vẽ sau không còn thuộc lần vẽ đang chạy).');
      // bấm lại mục đang sáng (bảng còn đúng như vừa nạp): không làm gì — nạp lại là thêm một bước ↶ Lùi vô ích; đã sửa sau khi nạp thì nạp lại = bỏ phần đã sửa (nói rõ)
      if (id === cad.chon && cad.sig && cad.sig === chup()) return setStatus(`“${m.ten || m.id}” đang mở trong bảng đúng như bản vẽ — sửa tiếp trên bảng, hoặc bấm Vẽ.`);
      // cad.roi: ↶ Lùi đã đưa bảng về món khác (không phải sửa tủ vừa nạp) → nạp lại thường, không nói "bỏ phần đã sửa"
      const boSua = id === cad.chon && cad.sig && !cad.roi ? ' — nạp lại từ bản vẽ, bỏ phần đã sửa sau lần nạp trước' : '';
      cad.roi = false;
      const ten = m.ten || m.id, dem = cadDem(m), baoLoi = dem.loi || dem.cb ? ` Xem ${dem.loi ? dem.loi + ' lỗi' : ''}${dem.loi && dem.cb ? ', ' : ''}${dem.cb ? dem.cb + ' cảnh báo' : ''} bóc tách ở mục Bản vẽ CAD.` : '';
      if (m.loai === 'tu' && m.spec) {
        let moi; try { moi = specCad(m.spec); } catch (e) { cad.chon = id; veCad(); return setStatus(`Không nạp được “${ten}”: ${e && e.message || e}`); }
        // như Thư viện: cùng loại thì GIỮ nối với tủ đang sửa (Cập nhật thay tủ đó bằng tủ của bản vẽ); khác loại thì doiLoaiBoCho bỏ nối + nói cách sửa tiếp
        const truoc = chup(), bc = doiLoaiBoCho(moi), giuNoi = noi ? `; Cập nhật sẽ thay “${noi.ten}” đang sửa trên bản vẽ (muốn vẽ thành tủ mới: Thôi sửa)` : '';
        spec = moi; khauCho = null; renderAll(); nho(truoc);
        cad.chon = id; cad.sig = chup(); veCad();
        const nd = (m.doan || []).length;
        return setStatus(`Đã nạp “${ten}” từ bản vẽ CAD (dựng theo Chuẩn xưởng)${boSua}${bc}${giuNoi}.${nd ? ` ${nd} số đoán — dòng vàng ở mục Bản vẽ CAD.` : ''}${baoLoi} Chưa vẽ gì vào Chenfeng. ↶ Lùi để lấy lại thông số món đang làm.`);
      }
      if (m.loai === 'bep' && m.bo) {
        const truoc = chup();
        sel = null; boReNho = ''; boMrbSua = 0; boBep = gonBo(Core.chuanBo(Object.assign(clone(m.bo), { ma: maBoMoi() }))); boPa = 0; boPaTim = true; boChon = null; boTayId = null; boTayTren = false; boTayBao = null; boCanh = 0; boGo = null; boCho = null; boVe = null;
        napBoVe(); capLoai(); nho(truoc); luuBo();
        cad.chon = id; cad.sig = chup(); veCad();
        return setStatus(`Đã mở “${ten}” thành Bộ bếp chữ ${boBep.kieu}${boSua}: lấy dài dãy + chỗ chậu / bếp / tủ lạnh theo chữ ghi, bảng tự chia tủ.${baoLoi} Chưa vẽ gì vào Chenfeng. ↶ Lùi để lấy lại món đang làm.`);
      }
      cad.chon = id; cad.sig = ''; veCad();
      setStatus(`“${ten}” chưa dựng được thành tủ — chỉ có kích thước ${hien(m.rong)} × ${hien(m.cao)}.`);
    }
    function doiLoaiBoCho(moi) {
      const tangBep = x => (Core.loaiSP(x) === 'bep' && x.bep ? x.bep.tang : '');      // (1.33) tủ bếp khác tầng = khác món (tủ trên treo ở chỗ khác hẳn tủ dưới)
      const khacLoai = Core.loaiSP(moi) !== Core.loaiSP(spec) || tangBep(moi) !== tangBep(spec), ua = $('[data-ui="useAt"]'), coCho = !!khungCho || !!(ua && ua.checked);
      const sauCua = x => { try { const b = Core.bbox(Core.build(x).parts); return b ? b.y1 - b.y0 : 0; } catch (e) { return 0; } };
      const khacSau = !khacLoai && coCho && Core.loaiSP(moi) !== 'tu' && Math.abs(sauCua(moi) - sauCua(spec)) > 0.5;
      if (!khacLoai && !khacSau) return '';
      let bao = '';
      if (khacLoai && noi) { bao += `; thôi nối với “${noi.ten}” trên bản vẽ (muốn sửa tiếp món đó: bấm Sửa rồi chọn 1 tấm của nó)`; noi = null; }
      if (coCho) {
        if (tamTuong) boKhungTam();      // khung tạm của lần đặt theo tường đang dở: bỏ (không để khung tủ trống chặn đoạn tường)
        if (dlg && dlg.kieu === 'tu' && dlg.nguon === 'tuong') { dlg.nguon = 'chuot'; delete dlg.j; }
        boChoDat(); if (ua) ua.checked = false;
        bao += '; bỏ chỗ đặt của món trước — đặt lại bằng Chuột / toạ độ';
      }
      if (khacLoai) khauCho = null;
      return bao;
    }

    /* ---- (bản 1.34) BỘ BẾP CHỮ I / CHỮ L — thiết kế "dãy bếp" §8 ----
     * Bảng tự chia (Core.xepBep, hàm thuần) ngay khi gõ dài / bấm chip; hình mặt bằng + mặt đứng từng cạnh; ‹ › đổi phương án; bấm tủ → ô chọn (Đổi thành /
     * Ghim / Mở thành tủ) nằm TRONG dòng chảy ngay dưới hình; kéo chậu / bếp / tủ lạnh trên mặt bằng (Core.keoBo, lưới 50 — chỉ bắt con trỏ khi đã kéo ≥ 4 px);
     * bấm đầu dãy để đổi tường / hở. Bộ bếp là dữ liệu của BẢNG (mỗi tủ vẫn là một spec — "Mở thành tủ" ra đúng spec của tuBo); `spec` giữ nguyên trong lúc
     * làm bộ (Chuẩn xưởng lấy từ đó). Mọi thay đổi bộ đi qua doiBo → nho() (chup() gói cả bộ) → ↶ Lùi được. Lựa chọn lần trước nhớ ở localStorage
     * mncf.bobep.v1 (KHÔNG nhớ chuẩn bếp — chuẩn một nguồn ở mncf.bep.v1); đọc / ghi hỏng thì vẫn chạy (chỉ không nhớ).
     * Vẽ cả bộ vào Chenfeng (D.veDay, Vẽ tiếp, Hoàn tác bộ, Cập nhật bộ) là bước driver — chưa có ở đây. */
    const LS_BOBEP = 'mncf.bobep.v1';
    const TEN_CHUC_BO = { canh: 'Cánh', nk: 'Ngăn kéo', xn: 'Xoong nồi', gv: 'Gia vị', gao: 'Gạo', rac: 'Rác', chau: 'Chậu', bep: 'Bếp', ke: 'Kệ hở', goc: 'Góc', bat: 'Giá bát', hm: 'Hút mùi', tl: 'Tủ lạnh', lo: 'Lò', kho: 'Kho', mrb: 'MRB' };      // (1.40.0) khoang máy rửa bát
    // (bản 1.40.2) mrb_sua: bộ lưu mang máy rửa bát 45 (bỏ) → 600 — nhớ để báo một dòng (boMrbSua), không lưu vào bộ (lần sau mở là 600 sẵn: chỉ báo một lần)
    const gonBo = b => { const o = clone(b); delete o.chuan; delete o.tay_sua; delete o.tay_bo; if (o.mrb_sua) boMrbSua = o.mrb_sua; delete o.mrb_sua; return o; };      // tay_sua / tay_bo: lời báo của một lần chuẩn hoá, không phải dữ liệu bộ
    function docBoLuu() { try { const o = JSON.parse(root.localStorage.getItem(LS_BOBEP) || 'null'); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; } }
    function luuBo() { if (!boBep) return; try { root.localStorage.setItem(LS_BOBEP, JSON.stringify(gonBo(boBep))); } catch (e) { /* trình duyệt chặn lưu: chỉ không nhớ */ } }
    // số để vẽ hình: chuẩn bếp đang nhớ (một nguồn) + dày cánh của Chuẩn xưởng
    function soHinhBo() {
      const B = Object.assign({}, Core.DEFAULT_BEP, docChuanBep()), n = v => (isFinite(+v) ? +v : 0), tc = n(spec.van.t_canh);
      const caoMat = n(B.cao_mat), Hd = caoMat - n(B.day_da) - n(B.van_lot);
      return { F: n(B.sau_duoi) + tc + n(B.cach_tuong), Pt: n(B.sau_tren) + tc, Pc: n(B.sau_cao) + tc + n(B.cach_tuong), caoMat, Hd, Hc: caoMat + n(B.cach_tren) + n(B.cao_tren), Ht: n(B.cao_tren), tc, chan: n(B.chan), t: n(spec.van.t) };
    }
    const boChuan = () => { const c = docChuanBep(), o = {}; for (const k of Core.KHOA_CHUAN_BEP || []) if (k in c) o[k] = c[k]; return o; };
    const nenBo = () => Core.veTuAo(spec);
    /** Kết quả chia của bộ đang làm (nhớ theo bộ + chuẩn + dày ván — mỗi lần chia là vài chục lần dựng tủ). */
    function tinhBo() {
      const b = Object.assign({}, boBep, { chuan: boChuan() }), key = JSON.stringify([b, spec.van]);
      if (!boNho || boNho.key !== key) {
        let r; try { r = Core.xepBep(b, { nen: nenBo() }); } catch (e) { r = { bo: Core.chuanBo(b), pa: [], loi_chung: ['Không chia được: ' + (e && e.message || e)] }; }
        boNho = { key, b, r, sua: null };
      }
      if (boPaTim) { boPaTim = false; boPa = paTheoDaVe(boNho.r); }
      return boNho.r;
    }
    const paBo = r => (r.pa.length ? r.pa[clamp(boPa, 0, r.pa.length - 1)] : null);
    /* (bản 1.38.0) THÂN LIỀN THEO ĐOẠN (Core.doanBo / tuDoan): đơn vị vẽ là ĐOẠN — các khoang liền nhau chung đáy / xà / giằng, vách đơn khoét khấu — trừ tủ chậu, góc,
     * khối cao… đứng riêng; bo.than = 'tung_tu' ("Giữ kiểu từng tủ") = mỗi tủ một module như ≤ 1.37.4. Cách chia (pa.ds) không đổi: hình vẽ khoang như cũ + khung đoạn,
     * vạch vách đơn; bản ghi bộ (boVe) ghi theo đơn vị vẽ (mã đoạn theo chỗ, `khoang` = các mã vị trí) + `than` của lần vẽ (bản ghi cũ thiếu khoá = vẽ từng tủ). */
    const laThanLien = () => !!boBep && boBep.than !== 'tung_tu';
    function doanBoPa(pa) {
      if (!pa || !boNho) return [];
      if (boNho.doanPa === pa) return boNho.doan;
      let d = []; try { d = Core.doanBo(boKem(), pa, { nen: nenBo() }); } catch (e) { d = []; }
      boNho.doanPa = pa; boNho.doan = d; return d;
    }
    const doanCuaVt = (pa, vt) => doanBoPa(pa).find(d => !d.rieng && d.vt.indexOf(vt) >= 0) || null;
    /* (vòng soát 1.38.0) phần kiểm riêng của thân liền (Core.kiemDoan — LỖI ghép đoạn, tủ chậu lệch cao độ, bản lề trùm 0, bản lề sát tủ cao, so le, hậu đối xuyên):
     * trước không ai gọi → cảnh báo trùm 0 không hiện, LỖI ghép đoạn không khoá nút vẽ (bộ dừng giữa chừng ở đoạn hỏng). Nhớ theo phương án như doanBoPa. */
    function kiemDoanPa(pa) {
      const rong = { loi: [], canh_bao: [], luu_y: [], doan: [] };
      if (!pa || !boNho || !laThanLien()) return rong;
      if (boNho.kdPa === pa) return boNho.kd;
      let q = rong; try { q = Core.kiemDoan(boKem(), pa, { nen: nenBo() }); } catch (e) { q = rong; }
      boNho.kdPa = pa; boNho.kd = q; return q;
    }
    const loiBo = pa => (pa && pa.loi ? pa.loi : []).concat(kiemDoanPa(pa).loi);      // LỖI khoá Vẽ / Vẽ tiếp / Cập nhật: của phương án + của thân liền
    // mép thùng (trục x của tủ) — ghim / đổi mẫu theo thùng, không theo nẹp / ốp (như tủ ghim của xepBep)
    const s0Thung = m => Math.round((m.s0 + ((m.nep && m.nep.trai) || 0) + (m.op === 'trai' ? spec.van.t_canh : 0)) * 100) / 100;
    const rongMa = ma => { const k = /-(\d+(?:\.\d+)?)(?:-[TP])?$/.exec(ma || ''); return k ? +k[1] : 0; };
    // (bản 1.35) đầu dãy của một tủ lạnh: chữ L — cạnh (đầu xa góc), chữ I — đầu trái / phải (Core.tlBo nhận đúng dạng này)
    const tlDauBo = (b, m) => (b.kieu === 'L' ? { canh: m.canh === 1 ? 1 : 0 } : { dau: (m.u0 + m.u1) / 2 < b.canh[0].dai / 2 ? 'dau' : 'cuoi' });
    const tlCua = (b, m) => (m.tl_i === 1 ? b.tl2 : b.tl);
    const mayTL = tl => { if (!tl) return null; if (tl.may && typeof tl.may === 'object') return tl.may; return (Core.LOAI_TB_BEP.tl || []).find(x => x.ma === tl.may) || null; };
    // cánh khung kính của một tủ trên (như lõi: giá bát mặc định, hoặc danh sách vị trí; tầng trên kịch trần không làm)
    // (vòng soát 1.35) chọn theo CHỖ { canh, s } — mã vị trí đánh lại sau mỗi lần chia
    const laKinhBo = (b, m) => m.tang === 'tren' && !m.t2 && (m.chuc === 'bat' || m.chuc === 'canh') && (b.kinh === 'bat' ? m.chuc === 'bat' : Core.kinhO(b.kinh, m));
    const choKinh = m => ({ canh: m.canh, s: Math.round((m.s0 + m.dai / 2) * 10) / 10 });
    const thayBo = (o, x) => { Object.keys(o).forEach(k => delete o[k]); Object.assign(o, x); };
    // (1.37.1) lật góc chữ L (chip Góc trái / phải và Chỗ khi điểm bấm cho góc kia — MỘT đường): s0 của tủ ghim, tâm chậu / bếp / ống, chỗ kính / cánh lật đo theo
    // trục tủ — lật góc là trục đảo chiều, giữ số cũ là tủ nhảy chỗ / ghim không xếp được → bỏ; Từng khoang dựng lại từ tự chia của góc mới. → phần lời báo đã bỏ ('' = không bỏ gì)
    function lanGoc(o, re) {
      const b0 = Core.chuanBo(o);
      const co = !!(b0.khoa && Object.keys(b0.khoa).length) || !!(b0.chau && b0.chau.s != null) || !!(b0.bep && b0.bep.s != null) || !!b0.ong || Array.isArray(b0.kinh) || !!(b0.lat && b0.lat.length);
      o.canh[1] = Object.assign({}, o.canh[1], { re });
      o.khoa = {}; if (o.chau) o.chau = Object.assign({}, o.chau, { s: null }); if (o.bep) o.bep = Object.assign({}, o.bep, { s: null }); delete o.ong;
      if (Array.isArray(o.kinh)) o.kinh = 'khong'; delete o.lat;
      if (o.tay) thayBo(o, Core.tayDoiKieu(o, { nen: nenBo() }));
      return co ? '; tủ ghim / tâm chậu / bếp / ống / kính / cánh lật đã bỏ (đo theo hướng cũ)' : '';
    }
    /** Một bước của bộ: chụp trước → sửa bản sao → chuẩn hoá → nhớ ↶ Lùi + máy → vẽ lại (form nữa trừ khi đang gõ). */
    function doiBo(f, opt) {
      opt = opt || {};
      const truoc = chup(), o = clone(boBep); f(o); boMrbSua = 0;
      const nb = Core.chuanBo(o); boTayBao = nb.tay_sua || nb.tay_bo ? { sua: nb.tay_sua || [], bo: nb.tay_bo || '' } : null;      // (1.37.0) rộng gõ không có mẫu / chữ L → I bỏ danh sách cạnh B: báo một dòng
      boBep = gonBo(nb);
      if (!opt.giuPa) { boPa = 0; boPaTim = true; }
      if (!opt.go) { nho(truoc); boGo = null; }
      luuBo();
      if (opt.go) { clearTimeout(boTmr); boTmr = setTimeout(safe(() => { boTmr = 0; veBoView(); }), 250); }
      else veBo(!opt.giuForm);
    }
    function vaoBo(kieu) {
      const truoc = chup(), cu = docBoLuu() || {};
      if (cu.kieu !== kieu && cu.bep && typeof cu.bep === 'object') cu.bep = Object.assign({}, cu.bep, { canh: null });      // bộ nhớ là kiểu kia: bếp tự chọn cạnh
      // (vòng soát 2 — 1.37.0) bộ nhớ là kiểu kia mà còn danh sách "Từng khoang": dựng lại theo kiểu này (như chip Chữ I / L)
      const moi = cu.kieu !== kieu && cu.tay ? Core.tayDoiKieu(Object.assign({}, cu, { kieu }), { nen: nenBo() }) : Object.assign({}, cu, { kieu });
      sel = null; boReNho = ''; boMrbSua = 0; boBep = gonBo(Core.chuanBo(moi)); boPa = 0; boPaTim = true; boChon = null; boTayId = null; boTayBao = null; boCanh = 0; boGo = null; boCho = null; boVe = null;
      // (vòng soát 2 — 1.34) bộ nhớ là kiểu kia mà đã vẽ: kiểu này là bộ MỚI (mã khác) — không bám bản ghi + chỗ đặt của bộ kiểu kia (góc trong ≠ đầu trái)
      const mm = maKhacKieu(boBep.ma, kieu); if (mm) boBep.ma = mm;
      napBoVe();
      // (vòng soát 2 — 1.38.0) "Giữ kiểu từng tủ" là của bộ đang thi công đã vẽ: bộ mở ra mà không có trên bản vẽ này (bộ mới) thì về thân liền
      const tt = !boVeCo() ? thoiTungTu() : ''; if (tt) delete boBep.than;
      capLoai(); nho(truoc); luuBo();
      setStatus(`Bộ bếp chữ ${kieu}: gõ dài tường, chọn tủ lạnh / + Lò / + Kho — bảng tự chia tủ dưới, tủ trên, nẹp, đá. ↶ Lùi để lấy lại món đang làm.${tt}`);
    }
    function boHTML() {
      const b = Core.chuanBo(boBep), L = b.kieu === 'L', tl = b.tl, may = tl ? (typeof tl.may === 'object' ? 'tu_chon' : tl.may) : '';
      const ip = (k, label, v, extra) => `<label>${esc(label)}<input type="text" inputmode="decimal" id="mncf-${k}" data-ui="${k}" value="${esc(v === null || v === undefined ? '' : fmt(v))}" ${extra || ''}></label>`;
      const sl = (k, label, ds, v, extra) => `<label>${esc(label)}<select id="mncf-${k}" data-ui="${k}" ${extra || ''}>${ds.map(([a, t]) => `<option value="${esc(String(a))}"${String(v) === String(a) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
      const nut = (act, v, chu, on, tip) => `<button class="segb${on ? ' on' : ''}" data-act="${act}"${v !== null ? ` data-v="${esc(v)}"` : ''} aria-pressed="${on ? 'true' : 'false'}"${tip ? ` title="${esc(tip)}"` : ''}>${esc(chu)}</button>`;
      const coCao = l => b.cao.some(c => c.loai === l), kho = b.cao.find(c => c.loai === 'kho');
      const f = [];
      f.push(`<legend>Bộ bếp chữ ${L ? 'L' : 'I'}</legend>`);
      // (bản 1.37.0) cách chia: Tự chia (bảng chấm điểm, ‹ › phương án) | Từng khoang (danh sách khoang như tủ áo — anh chốt "Dãy như tủ áo")
      const tay = b.chia === 'tay';
      f.push(`<div class="frow bohang"><div class="bochip" role="group" aria-label="Kiểu dãy">${nut('bo-kieu', 'I', 'Chữ I', !L, 'Một dãy thẳng')}${nut('bo-kieu', 'L', 'Chữ L', L, 'Hai cạnh, góc trong là tủ góc mù + phụ kiện góc')}</div>${L ? `<div class="bochip" role="group" aria-label="Góc chữ L">${nut('bo-re', 'trai', 'Góc trái', b.canh[1].re === 'trai', 'Đứng nhìn vào tường A: góc trong ở bên TRÁI, cạnh B chạy về phía trái')}${nut('bo-re', 'phai', 'Góc phải', b.canh[1].re !== 'trai', 'Đứng nhìn vào tường A: góc trong ở bên PHẢI, cạnh B chạy về phía phải')}</div>` : ''}<div class="bochip" role="group" aria-label="Cách chia">${nut('bo-chia', 'tu', 'Tự chia', !tay, 'Bảng tự chia tủ dưới / tủ trên theo dài tường, tủ lạnh, ống thoát (‹ › xem phương án khác)')}${nut('bo-chia', 'tay', 'Từng khoang', tay, 'Tự chọn từng khoang như tủ áo: chức năng + rộng mỗi khoang (bắt đầu từ phương án đang xem); bảng vẫn kiểm lỗi')}</div></div>`);
      f.push(`<div class="g g3">${ip('bo-dai-a', L ? 'Dài A (cạnh có tủ góc)' : 'Dài tường', b.canh[0].dai, 'title="Dài tường đặt tủ (mm), tính cả nẹp hai đầu. Chữ L: cạnh A đi vào góc, tính từ góc trong"')}${L ? ip('bo-dai-b', 'Dài B', b.canh[1].dai, 'title="Dài cạnh B (mm), tính từ góc trong"') : ''}${sl('bo-hm', 'Hút mùi', [['am', 'Âm tủ'], ['kinh', 'Kính / chữ T']], b.hm)}${b.tran > 0 ? ip('bo-tran', 'Trần', b.tran, 'title="Cao trần chỗ đặt bếp (mm) — tầng trên của tủ trên chồng tới sát trần (khe 10)"') : ''}${L ? sl('bo-goc', 'Góc', Object.keys(Core.GOC_BEP || {}).map(k => [k, Core.GOC_BEP[k].ten]), b.goc.pk, 'title="Phụ kiện góc cho tủ góc mù (chỉ Higold / Eurogold)"') : ''}</div>`);
      f.push(`<div class="bochip" data-ui="bo-tl" role="group" aria-label="Tủ lạnh"><span class="bonhan">Tủ lạnh</span>${nut('bo-tl', '', '—', !tl, 'Không có khoang tủ lạnh')}${(Core.LOAI_TB_BEP.tl || []).map(x => nut('bo-tl', x.ma, String(x.rong), may === x.ma, `${x.ten}: ${x.rong} × ${x.sau} × ${x.cao}`)).join('')}${nut('bo-tl', 'tu_chon', 'gõ', may === 'tu_chon', 'Gõ kích thước máy thật (ở ⋯)')}</div>`);
      // (bản 1.35) cỡ chung chậu = bếp (700 / 800 / 900; "tự" = theo dài phần dãy dưới — chip ghi cỡ đang dùng) + tủ trên: 2 tầng kịch trần, cánh kính, LED
      let coThat = 0; try { const rr = tinhBo(), m = (paBo(rr) || { ds: [] }).ds.find(q => q.chuc === 'chau'); coThat = m ? rongMa(m.ma) : 0; } catch (e) { coThat = 0; }
      f.push(`<div class="bochip" role="group" aria-label="Cỡ chậu và bếp"><span class="bonhan">Chậu = bếp</span>${nut('bo-co', '', b.co === null && coThat ? `tự · ${coThat}` : 'tự', b.co === null, 'Cỡ chung tủ chậu và tủ bếp theo dài dãy (dài 900, vừa 800, ngắn 700)')}${[700, 800, 900].map(c => nut('bo-co', String(c), String(c), b.co === c, `Tủ chậu và tủ bếp cùng rộng ${c} (chậu, bếp nấu phải lọt cỡ này)`)).join('')}</div>`);
      const kinhOn = b.kinh === 'bat' || (Array.isArray(b.kinh) && b.kinh.length > 0);
      f.push(`<div class="bochip" role="group" aria-label="Tủ trên"><span class="bonhan">Tủ trên</span>${nut('bo-t2', null, '2 tầng', b.tran > 0, 'Tầng trên chồng kịch trần, mối nối thẳng tầng dưới (gõ cao trần ở ô Trần)')}${nut('bo-kinh', null, 'Kính', kinhOn, 'Cánh khung kính cho tủ giá bát (bấm một tủ trên ở mặt đứng để chọn khoang kính khác)')}${nut('bo-led', null, 'LED', !!b.led, 'Dải LED âm dưới đáy tủ trên (rãnh đáy + LED + nguồn cho cả dãy)')}</div>`);
      f.push(`<div class="bochip" role="group" aria-label="Thêm tủ cao, kệ">${nut('bo-cao', 'lo', '+ Lò', coCao('lo'), 'Tủ cao lò nướng + vi sóng 600 (lò thấp), liền khoang tủ lạnh — bấm tủ lò trên hình để đổi kiểu lò / vi sóng / đặt đầu kia')}${nut('bo-cao', 'kho', '+ Kho', coCao('kho'), 'Tủ kho cao (đồ khô), xếp liền khối cao')}${nut('bo-ke', null, '+ Kệ', !tay && !!b.ke, tay ? 'Thêm một khoang kệ hở 300 ở đầu dãy HỞ (không có đầu hở: cuối cạnh đang xem)' : 'Kệ hở 300 sát đầu dãy HỞ (không chạm tường)')}${nut('bo-mrb', null, '+ MRB', tay ? coMrbTay(b) : !!b.mrb, tay ? 'Khoang máy rửa bát 60 (hốc 610 không thùng) kề tủ chậu phía xa bếp — bấm lần nữa bỏ' : 'Khoang máy rửa bát âm toàn phần 60 (hốc 610 không thùng) kề tủ chậu, phía xa bếp')}<button class="sec mini" data-act="bo-them" aria-expanded="${boThem}" title="Ô phụ: tâm chậu / bếp, ống thoát, tủ lạnh, hốc vi sóng">⋯</button></div>`);
      const g = [];
      // (1.37.0) Từng khoang: chậu / bếp đứng đúng chỗ trong danh sách — tâm gõ tay không dùng (ẩn); ống thoát chỉ còn là phép kiểm
      if (!tay) g.push(ip('bo-chau-s', 'Tâm chậu', b.chau.s, 'placeholder="tự" title="Tâm chậu tính dọc tường từ đầu trái khi nhìn vào tường (mm); rỗng = bảng tự đặt"'), ip('bo-bep-s', 'Tâm bếp', b.bep.s, 'placeholder="tự" title="Tâm bếp nấu (mm); rỗng = bảng tự đặt"'));
      g.push(ip('bo-ong', 'Ống thoát', b.ong ? b.ong.s : null, 'placeholder="không" title="Ống thoát nước chờ ở tường, tính từ đầu trái cạnh có chậu (mm) — chậu đặt trùm lên ống"'));
      // (vòng soát 3 — 1.34) chữ L: chọn cạnh của chậu (cạnh đang đặt không đủ chỗ thì bảng tự thử cạnh kia — ô này hiện cạnh chậu THẬT của lần chia)
      if (L && !tay) { let cc = b.chau.canh; try { const rr = tinhBo(); if (rr && rr.bo) cc = rr.bo.chau.canh; } catch (e) { /* giữ cạnh của bộ */ } g.push(sl('bo-chau-canh', 'Chậu ở', [[0, 'cạnh A'], [1, 'cạnh B']], cc, b.ong ? `disabled title="Chậu theo ống thoát (cạnh ${'AB'[b.ong.canh]}) — xoá ô Ống thoát để chọn cạnh"` : 'title="Cạnh đặt chậu rửa"')); }
      if (tl) {
        g.push(L ? sl('bo-tl-canh', 'Tủ lạnh ở', [[0, 'cạnh A'], [1, 'cạnh B']], tl.canh) : sl('bo-tl-dau', 'Tủ lạnh ở', [['dau', 'đầu trái'], ['cuoi', 'đầu phải']], tl.dau));
        g.push(sl('bo-tl-bl', 'Bản lề tủ lạnh', [['tuong', 'phía tường'], ['trong', 'phía trong']], tl.ban_le));
        g.push(ip('bo-tl-ho_hong', 'Hở hông', tl.ho_hong), ip('bo-tl-ho_tren', 'Hở trên', tl.ho_tren), ip('bo-tl-ho_sau', 'Hở sau', tl.ho_sau));
        if (may === 'tu_chon') g.push(ip('bo-may-rong', 'Máy rộng', tl.may.rong), ip('bo-may-sau', 'Máy sâu', tl.may.sau), ip('bo-may-cao', 'Máy cao', tl.may.cao));
      }
      // (bản 1.38.0) thân dãy: liền theo đoạn (mặc định) | từng tủ (bộ đang thi công vẽ ở ≤ 1.37.4)
      g.push(sl('bo-than', 'Thân dãy', [['lien', 'Liền theo đoạn'], ['tung_tu', 'Từng tủ']], b.than === 'tung_tu' ? 'tung_tu' : 'lien', 'title="Liền: các khoang liền nhau chung đáy / xà / giằng, vách đơn khoét khấu (ít ván hơn); tủ chậu, góc, khối cao vẫn thùng riêng. Từng tủ: mỗi khoang một thùng hai hồi như bản ≤ 1.37.4"'));
      if (coCao('lo')) g.push(sl('bo-vs', 'Hốc vi sóng', [[380, '380'], [460, '460'], [0, 'không']], b.vs));
      if (kho) g.push(sl('bo-kho-rong', 'Tủ kho', [[400, '400 kéo'], [450, '450 cánh'], [600, '600 cánh']], kho.rong));
      f.push(`<div class="bothem"${boThem ? '' : ' hidden'}><div class="g g3">${g.join('')}</div></div>`);
      f.push(tay ? `<p class="hint">Từng khoang: sửa danh sách dưới hình (ô rộng trống = tự chia) · bấm tủ trên hình để chọn thẻ của nó · kéo khoang trên hình để đổi chỗ · bấm đầu dãy để đổi tường / hở.</p>` : `<p class="hint">Bấm tủ trên hình để đổi / ghim · kéo chậu, bếp, tủ lạnh trên mặt bằng để dời · kéo khoang khác (hay mọi khoang trên mặt đứng) để đổi chỗ — tự chuyển Từng khoang · bấm đầu dãy để đổi tường / hở.</p>`);
      if (!inCF) f.push(`<p class="hint tt">Vẽ cả bộ vào Chenfeng: mở bảng trong Chenfeng (tiện ích) — ở đây bấm một tủ → “Mở thành tủ” để xem / tải từng tủ.</p>`);
      else f.push(`<p class="hint">Bấm <b>Chỗ</b> rồi bấm điểm trên bản vẽ (${L ? 'góc trong, một điểm trên tường cạnh A, một điểm trên tường cạnh B' : 'đầu trái dãy ở chân tường, rồi một điểm dọc tường'}) → <b>Vẽ bộ bếp</b>: mỗi tủ một module.</p><p class="hint tt" data-ui="bo-cho-tt"></p>`);
      return f.join('');
    }
    function veBo(form) {
      const fb = $('.bo'), bv = $('.bov'), bt = $('.botay'), co = !!boBep;
      if (fb) fb.hidden = !co; if (bv) bv.hidden = !co;
      if (!co) { if (fb && fb.innerHTML) fb.innerHTML = ''; if (bv && bv.innerHTML) bv.innerHTML = ''; if (bt) { bt.hidden = true; if (bt.innerHTML) bt.innerHTML = ''; } return; }
      if (form !== false && fb) fb.innerHTML = boHTML();
      veBoView();
    }
    // hình chữ nhật trên mặt bằng của một đoạn [u0, u1] × [d0, d1] (d tính từ tường) của cạnh i — chữ L rẽ phải: góc trong ở trên – phải
    function hopMB(b, i, u0, u1, d0, d1) {
      if (b.kieu !== 'L') return [u0, d0, u1 - u0, d1 - d0];
      const WA = b.canh[0].dai, phai = b.canh[1].re !== 'trai';
      if (i === 0) return phai ? [WA - u1, d0, u1 - u0, d1 - d0] : [u0, d0, u1 - u0, d1 - d0];
      return phai ? [WA - d1, u0, d1 - d0, u1 - u0] : [d0, u0, d1 - d0, u1 - u0];
    }
    // điểm (mm) trên mặt bằng → cạnh gần nhất + u (từ góc / đầu trái) + s (trục tủ)
    function uMB(b, pa, x, y) {
      if (b.kieu !== 'L') return { canh: 0, u: x, s: x };
      const WA = b.canh[0].dai, phai = b.canh[1].re !== 'trai', dA = y, dB = phai ? WA - x : x, canh = dA <= dB ? 0 : 1;
      const u = canh === 0 ? (phai ? WA - x : x) : y, e = pa && pa.canh[canh], dai = b.canh[canh].dai;
      return { canh, u, s: e && e.lat ? dai - u : u };
    }
    const r0 = v => Math.round(v * 10) / 10;
    function svgMB(b, pa, Q) {
      const L = b.kieu === 'L', WA = b.canh[0].dai, H = L ? Math.max(b.canh[1].dai, Q.F + 520) : Math.max(Q.F + 520, Q.Pc), m = 200, fs = Math.max(50, Math.min(90, (L ? Math.max(WA, H) : WA) / 45));
      const o = [];
      const rect = (h, cls, them) => `<rect x="${r0(h[0])}" y="${r0(h[1])}" width="${r0(Math.max(0, h[2]))}" height="${r0(Math.max(0, h[3]))}" class="${cls}"${them || ''}/>`;
      // tường
      o.push(`<line x1="0" y1="0" x2="${r0(L ? WA : b.canh[0].dai)}" y2="0" class="bo-tuong"/>`);
      if (L) { const x = b.canh[1].re !== 'trai' ? WA : 0; o.push(`<line x1="${x}" y1="0" x2="${x}" y2="${r0(H)}" class="bo-tuong"/>`); }
      if (pa) {
        for (const d of pa.da || []) o.push(rect(hopMB(b, d.canh, d.u0, d.u1, 0, d.sau), 'bo-da'));
        for (const k of pa.ds.filter(q => q.tang !== 'tren')) {
          const h = hopMB(b, k.canh, k.u0, k.u1, 0, k.tang === 'cao' ? Q.Pc : Q.F), keo = ((k.chuc === 'chau' || k.chuc === 'bep') && b.chia !== 'tay') || k.chuc === 'tl' ? ` data-bo-keo="${k.chuc}"${k.chuc === 'tl' ? ` data-bo-tli="${k.tl_i === 1 ? 1 : 0}"` : ''}` : '';      // (vòng soát 1.35) tủ lạnh thứ hai kéo đúng nó
          const lb = [h[0] + h[2] / 2, h[1] + h[3] / 2];
          let ic = '';
          if (k.chuc === 'chau') ic = rect([lb[0] - h[2] * 0.3, lb[1] - h[3] * 0.25, h[2] * 0.6, h[3] * 0.5], 'bo-ic');
          else if (k.chuc === 'bep') { const rr = Math.min(h[2], h[3]) * 0.16; ic = `<circle cx="${r0(lb[0] - (h[2] > h[3] ? rr * 1.4 : 0))}" cy="${r0(lb[1] - (h[2] > h[3] ? 0 : rr * 1.4))}" r="${r0(rr)}" class="bo-ic"/><circle cx="${r0(lb[0] + (h[2] > h[3] ? rr * 1.4 : 0))}" cy="${r0(lb[1] + (h[2] > h[3] ? 0 : rr * 1.4))}" r="${r0(rr)}" class="bo-ic"/>`; }
          o.push(`<g data-bo-vt="${esc(k.vt)}"${keo} class="bo-k k-${esc(k.chuc || 'canh')}${k.vt === boChon ? ' on' : ''}${k.ghim ? ' ghim' : ''}"><title>${esc(`${k.vt} · ${k.ma} — ${TEN_CHUC_BO[k.chuc] || ''} ${hien(k.rong)}`)}</title>${rect(h, 'bo-r')}${ic}<text x="${r0(lb[0])}" y="${r0(lb[1] + fs * 0.35)}" font-size="${r0(fs)}">${esc(hien(k.rong))}</text></g>`);
        }
        for (const k of pa.ds.filter(q => q.tang === 'tren')) o.push(rect(hopMB(b, k.canh, k.u0, k.u1, 0, k.sau_cao ? Q.Pc : Q.Pt), 'bo-tren'));
        // (bản 1.38.0) đoạn thân liền của tầng dưới: một khung nét đứt quanh các khoang ghép chung
        for (const d of doanBoPa(pa).filter(q => !q.rieng && q.tang === 'duoi')) {
          const ks = d.vt.map(v => pa.ds.find(q => q.vt === v)).filter(Boolean); if (ks.length < 2) continue;
          o.push(rect(hopMB(b, d.canh, Math.min(...ks.map(q => q.u0)) + 10, Math.max(...ks.map(q => q.u1)) - 10, 10, Q.F - 10), 'bo-doan', ` data-bo-doan="${esc(d.ma)}"`));
        }
      }
      // (bản 1.35) "+ Tủ lạnh" trước mỗi đầu dãy (không phải góc) — bấm lần nữa bỏ (Core.tlBo)
      for (const [i, ben] of L ? [[0, 'dau'], [1, 'cuoi']] : [[0, 'dau'], [0, 'cuoi']]) {
        const dai = b.canh[i].dai, xa = L || ben === 'cuoi', u0 = xa ? Math.max(0, dai - 440) : 0, u1 = xa ? dai : Math.min(dai, 440);
        const co = [b.tl, b.tl2].some(t => t && (L ? t.canh === i : t.dau === ben)), h = hopMB(b, i, u0, u1, Q.F + 60, Q.F + 500), cx = h[0] + h[2] / 2, cy = h[1] + h[3] / 2;
        o.push(`<g data-bo-tl="${i}:${ben}" class="bo-tlb${co ? ' co' : ''}" role="button" tabindex="0" aria-pressed="${co}" aria-label="${co ? 'Bỏ tủ lạnh ở đầu này' : 'Thêm tủ lạnh ở đầu này'}"><title>${co ? 'Bỏ khoang tủ lạnh ở đầu này' : 'Thêm khoang tủ lạnh ở đầu này (gõ kích thước máy ở ô chọn của nó)'}</title>${rect(h, 'bo-dr')}<text x="${r0(cx)}" y="${r0(cy - fs * 0.2)}" font-size="${r0(fs * 1.3)}">${co ? '−' : '+'}</text><text x="${r0(cx)}" y="${r0(cy + fs * 0.95)}" font-size="${r0(fs * 0.9)}">Tủ lạnh</text></g>`);
      }
      // đầu dãy (không phải góc): bấm để đổi tường / hở
      const dau = [];
      if (L) { dau.push([0, 'dau', b.canh[0].dai, b.canh[0].dau]); dau.push([1, 'cuoi', b.canh[1].dai, b.canh[1].cuoi]); }
      else { dau.push([0, 'dau', 0, b.canh[0].dau]); dau.push([0, 'cuoi', b.canh[0].dai, b.canh[0].cuoi]); }
      for (const [i, ben, u, k] of dau) {
        const xa = L || ben === 'cuoi', h = hopMB(b, i, xa ? u + 15 : u - 175, xa ? u + 175 : u - 15, -40, Q.F + 40), ho = k === 'ho';
        o.push(`<g data-bo-dau="${i}:${ben}" class="bo-dau${ho ? ' ho' : ''}" role="button" tabindex="0" aria-label="Đầu dãy ${ho ? 'hở' : 'chạm tường'} — bấm để đổi"><title>${ho ? 'Đầu hở (ốp hông) — bấm: chạm tường' : 'Chạm tường (nẹp) — bấm: đầu hở'}</title>${rect(h, 'bo-dr')}<text x="${r0(h[0] + h[2] / 2)}" y="${r0(h[1] + h[3] / 2 + fs * 0.35)}" font-size="${r0(fs * 0.6)}">${ho ? 'hở' : 'tường'}</text></g>`);
      }
      const W = L ? WA : b.canh[0].dai;
      return `<svg data-bo="mb" viewBox="${-m} ${-m} ${r0(W + 2 * m)} ${r0(H + 2 * m)}" role="group" aria-label="Mặt bằng bộ bếp — bấm tủ để chọn, kéo khoang để đổi chỗ">${o.join('')}</svg>`;
    }
    function svgMD(b, pa, Q, canh) {
      const e = pa.canh[canh], dai = e ? e.dai : b.canh[canh].dai, mx = 120, fs = Math.max(55, Math.min(85, dai / 45)), o = [];
      const Top = Math.max(Q.Hc, ...pa.ds.filter(q => q.canh === canh && q.t2).map(q => q.z + (+q.cao || 0))), Y = z => r0(Top - z);
      o.push(`<line x1="${-mx}" y1="${Y(0)}" x2="${r0(dai + mx)}" y2="${Y(0)}" class="bo-san"/>`);
      for (const d of (pa.da || []).filter(q => q.canh === canh)) o.push(`<rect x="${r0(d.s0)}" y="${Y(Q.caoMat)}" width="${r0(d.s1 - d.s0)}" height="${r0(Math.max(8, Q.caoMat - Q.Hd))}" class="bo-da"/>`);
      for (const k of pa.ds.filter(q => q.canh === canh)) {
        const z0 = k.tang === 'tren' ? k.z : 0, z1 = k.tang === 'duoi' ? Q.Hd : k.tang === 'cao' ? Q.Hc : k.t2 ? k.z + (+k.cao || 0) : (/^BT-HMK/.test(k.ma) ? Q.Hc : k.z + Q.Ht);
        const x = k.s0, w = k.dai, nt = (k.nep && k.nep.trai) || 0, np = (k.nep && k.nep.phai) || 0, op = k.op ? Q.tc : 0;
        const ten = TEN_CHUC_BO[k.chuc] || '', hep = k.rong < 280;
        let them = '';
        if (nt) them += `<rect x="${r0(x)}" y="${Y(z1)}" width="${r0(nt)}" height="${r0(z1 - z0)}" class="bo-nep"/>`;
        if (np) them += `<rect x="${r0(x + w - np)}" y="${Y(z1)}" width="${r0(np)}" height="${r0(z1 - z0)}" class="bo-nep"/>`;
        if (op) them += `<rect x="${r0(k.op === 'trai' ? x : x + w - op)}" y="${Y(z1)}" width="${r0(op)}" height="${r0(z1 - z0)}" class="bo-nep"/>`;
        const may = k.chuc === 'tl' && k.may ? (k.may.cao ? k.may : (Core.LOAI_TB_BEP.tl || []).find(q => q.ma === k.may.ma)) : null;
        // (bản 1.37.2) tủ lò: hốc lò / vi sóng theo kiểu đặt lò của bộ (Core.hocLo — cùng hàm với ruột tủ dựng thật)
        if (k.chuc === 'lo' && Core.hocLo) { const x0 = x + nt + (k.op === 'trai' ? op : 0), mr = k.rong - 2 * Q.t; for (const h of Core.hocLo({ lo_z: b.lo_z, vs: b.vs, cao_mat: Q.caoMat, chan: Q.chan, cao: Q.Hc, t: Q.t }).hoc) them += `<rect data-bo-hoc="${h.tb}" x="${r0(x0 + Q.t)}" y="${Y(h.z1)}" width="${r0(Math.max(0, mr))}" height="${r0(Math.max(0, h.z1 - h.z0))}" class="bo-hoc"/>`; }
        if (may && may.cao) { const mr = +may.rong || 0, x0 = x + nt + (k.op === 'trai' ? op : 0) + (k.rong - mr) / 2; them += `<rect x="${r0(x0)}" y="${Y(+may.cao)}" width="${r0(mr)}" height="${r0(+may.cao)}" class="bo-may"/>`; }
        // (vòng soát 1.36.5) tủ ở chỗ đó không nhận lật (BT-HMK, kệ, góc) → không vẽ ký hiệu
        if (Core.latO && Core.latNhanBo(k) && Core.latO(b.lat, k)) { const x0 = x + nt + (k.op === 'trai' ? op : 0), x1 = x0 + k.rong; them += `<polyline data-bo-lat="1" points="${r0(x0 + 20)},${Y(z1) + 10} ${r0((x0 + x1) / 2)},${Y(z0) - 10} ${r0(x1 - 20)},${Y(z1) + 10}" class="bo-lat"/>`; }      // (bản 1.36.5) cánh lật: ký hiệu mở lên
        if (laKinhBo(b, k)) { const kk = 70, x0 = x + nt + (k.op === 'trai' ? op : 0); them += `<rect data-bo-kinh="1" x="${r0(x0 + kk)}" y="${Y(z1 - kk)}" width="${r0(Math.max(0, k.rong - 2 * kk))}" height="${r0(Math.max(0, z1 - z0 - 2 * kk))}" class="bo-kinh"/>`; }
        if (b.led && k.tang === 'tren' && !k.t2 && k.chuc !== 'hm') them += `<line data-bo-led="1" x1="${r0(x + nt + 20)}" y1="${Y(z0) + 12}" x2="${r0(x + w - np - 20)}" y2="${Y(z0) + 12}" class="bo-led"/>`;
        const cx = x + w / 2, cy = (Y(z1) + Y(z0)) / 2;
        const dk = doanCuaVt(pa, k.vt);
        o.push(`<g data-bo-vt="${esc(k.vt)}"${dk ? ` data-doan="${esc(dk.ma)}"` : ''} class="bo-k k-${esc(k.chuc || 'canh')}${k.vt === boChon ? ' on' : ''}${k.ghim ? ' ghim' : ''}"><title>${esc(`${k.vt} · ${k.ma} — ${ten} ${hien(k.rong)}${dk ? ` · thân liền ${dk.vt.join(' + ')}` : ''}`)}</title><rect x="${r0(x)}" y="${Y(z1)}" width="${r0(w)}" height="${r0(z1 - z0)}" class="bo-r"/>${them}${hep ? '' : `<text x="${r0(cx)}" y="${r0(cy - fs * 0.25)}" font-size="${r0(fs)}">${esc(ten)}</text>`}<text x="${r0(cx)}" y="${r0(cy + fs * (hep ? 0.35 : 1.05))}" font-size="${r0(fs * (hep ? 0.8 : 0.9))}">${esc(hien(k.rong))}</text></g>`);
      }
      // (bản 1.38.0) khung từng đoạn thân liền + vạch vách đơn ở mối nối khoang trong đoạn (cách chia không đổi — chỉ cách dựng thân)
      for (const d of doanBoPa(pa).filter(q => !q.rieng && q.canh === canh)) {
        const ks = d.vt.map(v => pa.ds.find(q => q.vt === v)).filter(Boolean).sort((a, c) => a.s0 - c.s0); if (ks.length < 2) continue;
        const k0 = ks[0], zA = k0.tang === 'tren' ? k0.z : 0, zB = k0.tang === 'duoi' ? Q.Hd : k0.t2 ? k0.z + (+k0.cao || 0) : k0.z + Q.Ht, xa = k0.s0, xb = ks[ks.length - 1].s0 + ks[ks.length - 1].dai;
        o.push(`<rect data-bo-doan="${esc(d.ma)}" x="${r0(xa + 8)}" y="${r0(Y(zB) + 8)}" width="${r0(Math.max(0, xb - xa - 16))}" height="${r0(Math.max(0, zB - zA - 16))}" class="bo-doan"/>`);
        for (let j = 1; j < ks.length; j++) o.push(`<line data-bo-vach="${esc(d.ma)}" x1="${r0(ks[j].s0)}" y1="${Y(zB)}" x2="${r0(ks[j].s0)}" y2="${Y(zA)}" class="bo-vach"/>`);
      }
      return `<svg data-bo="md" viewBox="${-mx} -80 ${r0(dai + 2 * mx)} ${r0(Top + 160)}" role="group" aria-label="Mặt đứng cạnh ${'AB'[canh]} — bấm tủ để chọn, kéo khoang để đổi chỗ">${o.join('')}</svg>`;
    }
    // nút sửa nhanh (thiết kế §7): thử từng cách, chỉ hiện cách làm bớt LỖI / CẢNH BÁO; bấm = một bước ↶ Lùi
    const diemBo = r => (r.pa.length ? r.pa[0].canh_bao.length : 1000);
    function suaBo(act, o, v, r) {
      const pa = r && paBo(r);
      if (act === 'bo-sua-tl') { if (!o.tl) return false; if (o.kieu === 'L') o.tl.canh = o.tl.canh === 1 ? 0 : 1; else o.tl.dau = o.tl.dau === 'cuoi' ? 'dau' : 'cuoi'; return true; }
      if (act === 'bo-sua-bep') { if (o.kieu !== 'L') return false; const m = pa && pa.ds.find(q => q.chuc === 'bep'), c = m ? m.canh : (o.bep && o.bep.canh === 0 ? 0 : 1); o.bep = Object.assign({}, o.bep, { canh: 1 - c, s: null }); return true; }
      if (act === 'bo-sua-goc') { if (o.kieu !== 'L' || !v || v === (o.goc && o.goc.pk)) return false; o.goc = Object.assign({}, o.goc, { pk: v }); return true; }
      // (bản 1.37.0) Từng khoang: nút của Core.suaTay — bộ đã sửa sẵn (tính sau một nhịp ở tinhSua)
      if (act === 'bo-sua-tay') { const x = boNho && boNho.sua && boNho.sua[+v]; if (!x || !x.bo) return false; thayBo(o, gonBo(x.bo)); return true; }
      if (act === 'bo-sua-chau') { const m = pa && pa.ds.find(q => q.chuc === 'chau'); if (o.co === 800 || (o.chau && o.chau.co === 800)) return false; if (m && !/900/.test(m.ma)) return false; o.co = 800; o.chau = Object.assign({}, o.chau, { co: 800 }); o.bep = Object.assign({}, o.bep, { co: 800 }); return true; }
      return false;
    }
    function tinhSua() {
      const N = boNho; if (!N || N.sua) return;
      const r = N.r, cur = diemBo(r), out = [];
      // (bản 1.37.0) Từng khoang: một phương án (kể cả khi có LỖI) — nút sửa nhanh của lõi (khoang → tự chia, thêm / bỏ khoang tự chia, "Đặt bếp = chậu N" — anh chốt C4, cỡ rổ, hút mùi lên trên bếp)
      if (r.bo.chia === 'tay') { const pa = paBo(r); let ds = []; try { ds = pa ? Core.suaTay(N.b, pa, { nen: nenBo() }) : []; } catch (e) { ds = []; } N.sua = ds.map((q, i) => ({ act: 'bo-sua-tay', v: String(i), ten: q.nhan, bo: q.bo })); return; }
      if (cur > 0) {
        const nen = nenBo(), thu = (act, v, ten) => { const o = clone(N.b); if (!suaBo(act, o, v, r)) return null; let r2; try { r2 = Core.xepBep(o, { nen }); } catch (e) { return null; } const d = diemBo(r2); return d < cur ? { act, v, ten, d } : null; };
        const b = r.bo, x = [];
        if (b.tl) x.push(thu('bo-sua-tl', '', b.kieu === 'L' ? `Tủ lạnh sang cạnh ${b.tl.canh === 1 ? 'A' : 'B'}` : 'Đổi bên tủ lạnh'));
        if (b.kieu === 'L') { const m = paBo(r) && paBo(r).ds.find(q => q.chuc === 'bep'), c = m ? m.canh : (b.bep.canh === 0 ? 0 : 1); x.push(thu('bo-sua-bep', '', `Bếp sang cạnh ${c === 1 ? 'A' : 'B'}`));
          const g = Object.keys(Core.GOC_BEP || {}).filter(k => k !== b.goc.pk).map(k => thu('bo-sua-goc', k, `Góc: ${Core.GOC_BEP[k].ten}`)).filter(Boolean).sort((p, q) => p.d - q.d)[0]; if (g) x.push(g); }
        x.push(thu('bo-sua-chau', '', 'Chậu, bếp 900 → 800'));
        for (const q of x) if (q) out.push(q);
        // (vòng soát 1.40.0) "+ MRB" không xếp được ở Tự chia (dãy chia như không MRB + cảnh báo): lối ra có thật — Từng khoang có cách xếp sạch (1.40.2: bỏ lối "máy 45")
        const mb = r.mrb_bo;
        if (mb && mb.tay) out.push({ act: 'bo-sua-tay', v: String(out.length), ten: 'Từng khoang + MRB', bo: mb.tay });
      }
      N.sua = out;
    }
    function boMsgs(r, pa) {
      const h = [];
      for (const t of r.loi_chung) h.push(`<div class="msg err">${esc(t)}${Object.keys(boBep.khoa || {}).length ? ' <button class="sec mini" data-act="bo-bo-ghim">Bỏ hết ghim</button>' : ''}</div>`);
      const sua = boNho && boNho.sua, tay = r.bo.chia === 'tay', kd = kiemDoanPa(pa), coLoi = !!(pa && pa.loi && pa.loi.length) || kd.loi.length > 0;
      // (vòng soát 1.37.2) câu nâng chuẩn bếp (tủ cao 620) cũng ở Bộ bếp — nơi có tủ cao; bộ đã vẽ còn tủ cao thùng 560 → nói lý do + lối giữ 560
      if (baoChuanBep && baoDoi.indexOf('sau_cao') >= 0) h.push(`<div class="msg warn" data-ui="bao-chuan-bep">${esc(baoChuanBep)}</div>`);
      // (bản 1.37.3) tủ trên của bộ đã vẽ kết cấu thanh treo cũ, chuẩn đang âm dương → Cập nhật sẽ vẽ lại chúng; lối giữ: ghi chuẩn treo 'thanh' cho máy này
      { const cu = treoCuBo(); if (cu.length) h.push(`<div class="msg warn" data-ui="bo-treo-cu">Tủ trên đã vẽ ${esc(cu.join(', '))} treo bằng thanh treo + vít nở — chuẩn nay hậu lùi ${hien(spec.van.t)} + xà âm dương (bản 1.37.3): Cập nhật sẽ vẽ lại ${cu.length > 1 ? 'chúng' : 'tủ đó'} theo kết cấu mới. <button class="sec mini" data-act="bo-giu-treo" title="Ghi Treo tủ: Thanh treo vào chuẩn bếp của máy này — bộ khớp lại tủ đã vẽ">Giữ thanh treo</button></div>`); }
      // (bản 1.39.0) tủ dưới của bộ đã vẽ hồi xuống sàn, chuẩn đang khung đế ván → Cập nhật sẽ vẽ lại chúng; lối giữ: ghi chuẩn 'hoi_san' cho máy này
      { const { ds: cu, kc } = dvCuBo(), ds = esc(cu.slice(0, 8).join(', ')) + (cu.length > 8 ? '…' : ''), chung = cu.length > 1 ? 'chúng' : 'tủ đó';
        // (vòng soát 2 — 1.39.0) hai chiều: bộ vẽ khung đế ván mà chuẩn máy nay hồi xuống sàn (chọn ở tủ lẻ / "Giữ kết cấu cũ" của bộ khác) cũng báo trước + nút giữ
        if (cu.length && kc === 'hoi_san') h.push(`<div class="msg warn" data-ui="bo-dv-cu">Tủ dưới đã vẽ ${ds} hồi xuống sàn — chuẩn nay khung đế ván, hồi ngồi trên đáy, thanh trước chập đôi (bản 1.39.0): Cập nhật sẽ vẽ lại ${chung} theo kết cấu mới. <button class="sec mini" data-act="bo-giu-dv" data-v="hoi_san" title="Ghi Thân tủ: Hồi xuống sàn vào chuẩn bếp của máy này — bộ khớp lại tủ đã vẽ">Giữ kết cấu cũ</button></div>`);
        else if (cu.length) h.push(`<div class="msg warn" data-ui="bo-dv-cu">Tủ dưới đã vẽ ${ds} khung đế ván — chuẩn bếp của máy này đang hồi xuống sàn: Cập nhật sẽ vẽ lại ${chung} hồi xuống sàn. <button class="sec mini" data-act="bo-giu-dv" data-v="de_van" title="Ghi Thân tủ: Khung đế ván vào chuẩn bếp của máy này — bộ khớp lại tủ đã vẽ">Giữ khung đế ván</button></div>`); }
      // (bản 1.38.0) bộ đã vẽ từng tủ (≤ 1.37.4, hoặc Thân dãy: Từng tủ) mà bộ nay thân liền → Cập nhật vẽ lại TỪNG ĐOẠN; lối giữ: "Giữ kiểu từng tủ"
      // (vòng soát 1.38.0) Cập nhật dừng giữa chừng: bản ghi đã có đoạn thân liền mà vẫn còn tủ cũ — nói đúng là bộ đang dở hai kiểu; "Giữ kiểu từng tủ" lúc đó vẽ ngược đoạn đã vẽ về từng tủ
      { const tc = thanCuBo(pa), n = tc.n, dd = n ? boVe.da_ve.filter(y => y.khoang && y.khoang.length > 1).length : 0, rg = tuRiengCu(tc);
        if (n) h.push(`<div class="msg warn" data-ui="bo-than-cu">${dd ? `Bộ ${esc(boVe.ma)} đang dở hai kiểu (lần Cập nhật trước dừng giữa chừng): đã vẽ ${dd} đoạn thân liền, còn tủ cũ vẽ từng tủ — Cập nhật sẽ vẽ nốt ${n} đoạn${esc(rg)}.` : `Bộ ${esc(boVe.ma)} đã vẽ từng tủ — chuẩn nay thân liền theo đoạn (bản 1.38): Cập nhật sẽ vẽ lại ${n} đoạn (bỏ các tủ cũ trong đoạn rồi vẽ đoạn, từng đoạn một)${esc(rg)}.`} <button class="sec mini" data-act="bo-giu-tu" title="${dd ? `Về mỗi tủ một thùng: Cập nhật sẽ vẽ lại cả ${dd} đoạn đã vẽ thành từng tủ (đổi lại ở ⋯ → Thân dãy)` : 'Bộ này giữ mỗi tủ một thùng như đã vẽ (đổi lại ở ⋯ → Thân dãy)'}">Giữ kiểu từng tủ</button></div>`); }
      { const cu = caoCuBo(); if (cu.length) h.push(`<div class="msg warn" data-ui="bo-cao-cu">Tủ cao đã vẽ ${esc(cu.join(', '))} sâu thùng ${hien(Core.MAC_DINH_BEP_CU2.sau_cao)} — chuẩn nay ${hien(Core.DEFAULT_BEP.sau_cao)} (phủ bì 620 gồm cánh, bản 1.37.2): Cập nhật sẽ vẽ lại ${cu.length > 1 ? 'chúng' : 'tủ đó'} sâu 620. <button class="sec mini" data-act="bo-giu-cao" title="Ghi Sâu thùng tủ cao ${hien(Core.MAC_DINH_BEP_CU2.sau_cao)} vào chuẩn bếp của máy này — bộ khớp lại tủ đã vẽ">Giữ thùng ${hien(Core.MAC_DINH_BEP_CU2.sau_cao)}</button></div>`); }
      if (pa && pa.luu_y.indexOf(Core.KE_BO_CAO) >= 0) h.push(`<div class="msg warn" data-ui="bo-ke-bo">${esc(Core.KE_BO_CAO)}</div>`);
      if (boMrbSua) h.push(`<div class="msg warn" data-ui="bo-mrb-sua">Bộ này lưu khoang máy rửa bát 45 — máy rửa bát nay chỉ một cỡ hốc 610 (máy 60, bản 1.40.2): bảng đã đổi sang hốc 610. Bộ đã vẽ: bấm Cập nhật để vẽ lại khoang đó (tủ kề dời theo).</div>`);
      if (tay && boTayBao && boTayBao.bo) h.push(`<div class="msg warn">Chữ I: bỏ danh sách khoang của cạnh B.</div>`);
      if (tay && boTayBao && boTayBao.sua.length) h.push(`<div class="msg warn" data-ui="bo-tay-sua">Rộng đã gõ chưa làm được — bảng lấy cỡ gần nhất (chậu / bếp / rổ chỉ có vài cỡ mẫu, khoang khác 150 … 905): ${esc(boTayBao.sua.map(x => { const m = pa && pa.ds.find(q => q.id_tay === x.id); return `${m ? m.vt : x.id} ${hien(x.cu)} → ${hien(x.moi)}`; }).join(', '))}.</div>`);
      // (bản 1.37.0) dòng đỏ của phương án (Từng khoang: luôn có phương án, lỗi nằm ở đây; tự chia: lỗi cánh lật của chỗ đã chọn) — nút vẽ khoá
      if (coLoi) (pa.loi || []).forEach(t => h.push(`<div class="msg err">${esc(t)}</div>`));
      kd.loi.forEach(t => h.push(`<div class="msg err" data-ui="bo-doan-loi">${esc(t)}</div>`));      // (vòng soát 1.38.0) LỖI thân liền: khoá nút vẽ
      if (sua && sua.length) h.push(`<div class="msg ${tay ? (coLoi ? 'err' : 'warn') : r.pa.length ? 'warn' : 'err'} bosua">${sua.map(q => `<button class="sec mini" data-act="${q.act}"${q.v ? ` data-v="${esc(q.v)}"` : ''}>${esc(q.ten)}</button>`).join(' ')} <span class="hint tt">${tay ? (coLoi ? 'bớt lỗi' : 'bớt cảnh báo') : r.pa.length ? 'bớt cảnh báo' : 'xếp được'}</span></div>`);
      if (pa) {
        // (vòng soát 1.38.0) cảnh báo / lưu ý của thân liền nối sau của phương án (data-ui riêng cho dòng thân liền)
        const cb = pa.canh_bao.map(t => [t, '']).concat(kd.canh_bao.map(t => [t, ' data-ui="bo-doan-cb"'])), ly = pa.luu_y.concat(kd.luu_y);
        cb.slice(0, 6).forEach(([t, a]) => h.push(`<div class="msg warn"${a}>${esc(t)}</div>`));
        if (cb.length > 6) h.push(`<div class="msg warn">… còn ${cb.length - 6} cảnh báo.</div>`);
        if (ly.length) h.push(`<details class="boluuy"><summary>Lưu ý (${ly.length})</summary><ul class="bods">${ly.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>`);
        if (r.chau_tu !== undefined) h.unshift(`<div class="msg warn" data-ui="bo-chau-tu">Cạnh ${'AB'[1 - r.chau_tu]} không đủ chỗ cho chậu — bảng tự đặt chậu ở cạnh ${'AB'[r.chau_tu]} (đổi ở ⋯ → Chậu ở).</div>`);
        const da = (pa.da || []).map(d => `${'AB'[d.canh]}: ${d.tam.map(x => hien(x.dai)).join(' + ')} × ${hien(d.sau)}`).join(' · ');
        // (vòng soát 3 — 1.34) tủ trong dãy không in dòng Mặt đá riêng → bảng kê đá CỦA DÃY (tấm, mối nối, khoét chậu / bếp kèm vị trí, đầu nhô) cho xưởng đá
        if (da) h.push(`<p class="hint tt">Đá ${esc(da)} <button class="sec mini" data-act="bo-da" title="Tải bảng gia công đá của cả dãy (CSV): từng tấm, mối nối, khoét chậu / bếp kèm vị trí, đầu nhô">Bảng đá</button></p>`);
      }
      return h.join('');
    }
    function boKpopHTML(pa) {
      const m = pa && boChon ? pa.ds.find(q => q.vt === boChon) : null; if (!m) return '';
      // (bản 1.35) khoang chia đều (BD-CANH / NK3 / KE-<rộng>, mọi bề rộng) ghim / đổi được như mẫu thư viện
      const DEU = /^BD-(NK3|CANH|KE)-\d/, b = Core.chuanBo(boBep), tay = b.chia === 'tay';
      // (bản 1.37.0) Từng khoang: không Đổi thành / Ghim — chức năng, rộng đổi ở thẻ khoang dưới hình (ghim là của tự chia)
      const chuan = !tay && ((Core.MAU_BEP_DUOI || []).some(x => x.ma === m.ma) || DEU.test(m.ma)) && m.tang === 'duoi' && m.chuc !== 'goc';      // tủ góc: bảng tự đặt, không ghim
      const doi = [];
      if (!tay && m.tang === 'duoi' && ['chau', 'bep', 'goc', 'tl'].indexOf(m.chuc) < 0) {
        const w = m.rong, ws = String(Math.round(w * 10) / 10);
        for (const x of Core.MAU_BEP_DUOI || []) if (x.ma !== m.ma && ['chau', 'bep', 'goc'].indexOf(x.chuc_nang) < 0 && Math.abs(rongMa(x.ma) - w) < 0.5) doi.push({ ma: x.ma, ten: x.ten.replace(/^Tủ (dưới )?/, ''), tip: x.ten });
        for (const [k, ten, ok] of [['CANH', 'cánh', true], ['NK3', '3 ngăn kéo', w >= 300 - 0.5], ['KE', 'kệ hở', true]]) {
          const ma = `BD-${k}-${ws}`; if (ok && ma !== m.ma && !doi.some(q => q.ma === ma || rongMa(q.ma) === w && new RegExp(`^BD-${k}-`).test(q.ma))) doi.push({ ma, ten: `${ten} ${ws}`, tip: `Tủ ${ten} rộng ${ws}` });
        }
      }
      const tang = m.tang === 'tren' ? (m.t2 ? 'tủ trên tầng 2' : 'tủ trên') : m.tang === 'cao' ? 'tủ cao' : 'tủ dưới';
      // tủ lạnh: kiểu khoang (dương / âm) + kích thước máy — gõ xong (rời ô / Enter) bảng sinh lại khoang
      let tlH = '';
      if (m.chuc === 'tl') {
        const t = tlCua(b, m), my = mayTL(t) || {}, am = t && t.kieu === 'am';
        const io = (k, ten, v) => `<label>${ten}<input type="text" inputmode="decimal" data-ui="bok-tl-${k}" value="${esc(v ? fmt(+v) : '')}" title="${ten} máy (mm) — rời ô / Enter để sinh lại khoang"></label>`;
        tlH = `<div class="bochip" role="group" aria-label="Kiểu khoang tủ lạnh"><span class="bonhan">Khoang</span><button class="segb${am ? '' : ' on'}" data-act="kpop-bo-tlk" data-v="duong" aria-pressed="${!am}" title="Tủ lạnh đứng ngoài: hở hông 20, trên 50, không cánh">Dương</button><button class="segb${am ? ' on' : ''}" data-act="kpop-bo-tlk" data-v="am" aria-pressed="${am}" title="Tủ lạnh lắp âm: hở 5 mỗi hông, tủ cao bao quanh có hậu, cánh ốp theo máy + bộ ray dẫn cánh">Âm</button></div>
<div class="g g3">${io('rong', 'Máy rộng', my.rong)}${io('sau', 'Máy sâu', my.sau)}${io('cao', 'Máy cao', my.cao)}</div>`;
      }
      // (bản 1.37.2) tủ lò: lò thấp (ảnh anh Thanh: cánh dưới, lò đáy ~480, vi sóng trên lò) / ngang mặt đá (2 ngăn kéo); hốc vi sóng; liền tủ lạnh / đầu kia dãy
      let loH = '';
      if (m.chuc === 'lo') {
        const sg = (act, v, chu, on, tip) => `<button class="segb${on ? ' on' : ''}" data-act="${act}" data-v="${esc(v)}" aria-pressed="${on}" title="${esc(tip)}">${esc(chu)}</button>`;
        loH = `<div class="bochip" role="group" aria-label="Kiểu đặt lò"><span class="bonhan">Lò</span>${sg('kpop-bo-loz', 'thap', 'Lò thấp', b.lo_z === 'thap', 'Cánh dưới, hốc lò đáy ~' + Core.LO_THAP + ' (lò cắt ngang mặt đá), vi sóng ngay trên lò, cánh trên tới nóc')}${sg('kpop-bo-loz', 'mat_da', 'Ngang mặt đá', b.lo_z !== 'thap', '2 ngăn kéo dưới, đợt đỡ lò mặt trên = mặt đá, vi sóng trên lò')}</div>
<div class="bochip" role="group" aria-label="Hốc vi sóng"><span class="bonhan">Vi sóng</span>${[[0, 'không'], [380, '380'], [460, '460']].map(([v, t]) => sg('kpop-bo-vs', String(v), t, b.vs === v, v ? `Hốc vi sóng ${v} trên lò` : 'Không hốc vi sóng (chỉ lò)')).join('')}</div>
<div class="bochip" role="group" aria-label="Chỗ tủ lò"><span class="bonhan">Đặt</span>${sg('kpop-bo-lodau', 'cung', b.tl ? 'Liền tủ lạnh' : 'Đầu này', b.lo_dau !== 'kia', b.tl ? 'Tủ lò đứng liền khoang tủ lạnh thành một khối cao' : 'Tủ lò ở đầu dãy như hiện tại')}${sg('kpop-bo-lodau', 'kia', 'Đầu kia', b.lo_dau === 'kia', 'Tủ lò tách rời, đứng ở đầu kia dãy' + (b.kieu === 'L' ? ' (đầu xa góc của cạnh kia)' : ''))}</div>`;
      }
      const kinhH = m.tang === 'tren' && !m.t2 && (m.chuc === 'bat' || m.chuc === 'canh') ? (on => `<button class="sec" data-act="kpop-bo-kinh" aria-pressed="${on}" title="${on ? 'Bỏ cánh kính: cánh ván như các tủ khác' : 'Làm cánh khung kính cho tủ này (khung 4 thanh + kính)'}">${on ? 'Bỏ kính' : 'Cánh kính'}</button>`)(laKinhBo(b, m)) : '';
      // (bản 1.36.5) tủ trên có cánh (cả tầng trên kịch trần): cánh lật lên — theo CHỖ { canh, s, t2 } như cánh kính
      // (vòng soát 1.36.5) tủ mà lật là LỖI (tay nâng không đỡ nổi — tủ 830 / 900 cao 800) → nút khoá, title nói lỗi (đang bật thì vẫn cho bỏ)
      const latH = Core.latNhanBo && Core.latNhanBo(m) ? (on => { const ll = on ? [] : Core.latLoi(b, pa, m);
        return `<button class="sec" data-act="kpop-bo-lat" aria-pressed="${on}"${ll.length ? ' disabled' : ''} title="${esc(on ? 'Bỏ cánh lật: cánh mở ngang như các tủ khác' : ll.length ? 'Không làm cánh lật được: ' + ll.join(' ') : 'Cánh lật lên cho tủ này: một cánh mỗi khoang, bản lề cạnh trên, 2 tay nâng / cánh')}">${on ? 'Bỏ cánh lật' : 'Cánh lật'}</button>`; })(Core.latO(b.lat, m)) : '';
      return `<div class="kph"><b>${esc(m.vt)} · ${esc(TEN_CHUC_BO[m.chuc] || m.ma)}</b><span>${esc(m.ma)} · ${tang} · rộng ${hien(m.rong)}${m.nep ? ` + nẹp ${hien((m.nep.trai || 0) + (m.nep.phai || 0))}` : ''}${m.op ? ' + ốp' : ''}${m.ghim ? ' · đã ghim' : ''}</span><button class="x" data-act="kpop-bo-dong" title="Đóng (Esc)" aria-label="Đóng ô chọn của tủ ${esc(m.vt)}">✕</button></div>
${(dk => (dk ? `<p class="hint tt" data-ui="bok-doan">Thân liền ${esc(dk.vt.join(' + '))} — vách đơn, ${m.tang === 'duoi' ? ((boChuan().ket_cau_chan || Core.DEFAULT_BEP.ket_cau_chan) === 'de_van' ? 'đáy, thanh trước chập đôi, khung đế' : 'đáy, xà, giằng') : 'đáy, nóc, xà âm dương'} liền: vẽ / Cập nhật cả đoạn.${(w => (w.length ? ` <span class="bodcb" data-ui="bok-doan-cb">${esc(w.join(' '))}</span>` : ''))(kiemDoanPa(pa).canh_bao.concat(kiemDoanPa(pa).loi).filter(t => t.indexOf(`-${dk.ma}: ${m.vt}:`) >= 0).map(t => t.slice(t.indexOf(`${m.vt}:`) + m.vt.length + 2)))}</p>` : ''))(doanCuaVt(pa, m.vt))}${tlH}${loH}${doi.length ? `<div class="bochip" role="group" aria-label="Đổi thành"><span class="bonhan">Đổi thành</span>${doi.map(x => `<button class="segb" data-act="kpop-bo-doi" data-v="${esc(x.ma)}" title="${esc(x.tip)} — ghim tại chỗ này">${esc(x.ten)}</button>`).join('')}</div>` : ''}
<div class="frow">${kinhH}${latH}${chuan ? `<button class="sec" data-act="kpop-bo-ghim" aria-pressed="${m.ghim ? 'true' : 'false'}" title="${m.ghim ? 'Bỏ ghim: bảng tự chia lại chỗ này' : 'Ghim tủ này đúng mẫu, đúng chỗ — chia lại không đổi nó'}">${m.ghim ? 'Bỏ ghim' : '📌 Ghim'}</button>` : ''}<button class="sec" data-act="kpop-bo-mo" title="Mở tủ này thành tủ bếp lẻ ở thẻ Tủ (đúng thông số trong bộ) — để xem kỹ, vẽ từng tủ. ↶ Lùi về bộ.">Mở thành tủ</button></div>`;
    }
    /* ---- (bản 1.37.0) DÃY BẾP TỪNG KHOANG — giao diện (thiết kế chon-khoang §3; anh chốt C1 … C6) ----
     * bo.chia = 'tay': danh sách khoang tủ dưới THEO TRỤC TỦ (trái → phải khi nhìn vào tường, như mặt đứng) của cạnh đang xem (tab A / B của mặt đứng), nằm trong dòng
     * chảy ngay dưới hình (.botay — không hộp nổi). Mỗi thẻ: mã vị trí + chức năng + rộng thật sau chia (.w), ô rộng bề THÙNG (trống = tự chia; kiểu chỉ có vài cỡ mẫu
     * — chậu, bếp, rổ, xoong, giá bát, hút mùi — là ô chọn cỡ: số ngoài cỡ thì tủ đó không có mẫu, mất khỏi lần vẽ), ‹ › đổi chỗ, ✕ bỏ. Hàng chip chức năng + hàng "Trên"
     * (tủ trên theo mối nối) CHỈ ở thẻ đang chọn — bảng ít chữ, ít nút: tám khoang × mười bốn chip là cả trang nút. Khối cao / góc / tủ đầu cạnh B là thẻ khoá (bảng
     * tự đặt; bấm = chọn tủ đó, sửa bằng nút sẵn có). Mọi đổi đi qua doiBo → nho() (một bước ↶ Lùi). Ô rộng: lần gõ đầu nhớ một bước; đang gõ chỉ cập nhật số (.w,
     * .botong) — dựng lại thẻ là mất tiêu điểm (bài học 1.25 / 1.34); Enter dựng lại đủ rồi trả con trỏ về ô. */
    const laTay = () => !!(boBep && boBep.chia === 'tay');
    const TEN_TAY = { duoi: {}, tren: {} };
    for (const t of ['duoi', 'tren']) for (const k of (Core.KIEU_BEP && Core.KIEU_BEP[t]) || []) TEN_TAY[t][k.ma] = k.nut;
    // khoang (id) → tủ của phương án: tủ dưới (danh sách tủ dưới) / tủ trên (danh sách riêng) mang id_tay
    const mTay = (pa, id) => (pa && id ? pa.ds.find(m => m.id_tay === id) || null : null);
    // tủ trên của phương án → kiểu khoang trên (như lõi); luật suy của tủ trên theo mối nối (như dungPA)
    const kieuTrenM = m => (m.chuc === 'hm' ? (/^BT-HMK-/.test(m.ma || '') ? 'hmk' : 'hm') : m.chuc === 'bat' ? 'bat' : m.chuc === 'ke' ? 'ke' : 'canh');
    const suyTren = (b, K) => (K.kieu === 'chau' ? 'bat' : K.kieu === 'bep' ? (b.hm === 'kinh' ? 'hmk' : 'hm') : K.kieu === 'ke' ? 'ke' : 'canh');
    function timTay(tay, id) {
      const ca = (tay && tay.canh) || [];
      for (let i = 0; i < ca.length; i++) for (const tang of ['duoi', 'tren']) { const ds = ca[i] && ca[i][tang]; if (!Array.isArray(ds)) continue; const j = ds.findIndex(q => q && q.id === id); if (j >= 0) return { i, c: ca[i], tang, ds, j, q: ds[j] }; }
      return null;
    }
    // dòng lỗi có nêu tủ vt (mã bộ "B1-" đứng trước mã vị trí không tính — chữ L có tủ B1)
    const neuVt = (ds, vt) => { const re = new RegExp(`(^|[^A-Za-z0-9])${vt}(?![0-9A-Za-z-])`); return (ds || []).some(t => re.test(t)); };
    function botongHTML(r, pa, i) {
      const b = r.bo, c = b.canh[i], con = (r.con || []).find(q => q.canh === i), ty = pa && pa.canh[i] && pa.canh[i].tay, t = [];
      t.push(`${b.kieu === 'L' ? `Cạnh ${'AB'[i]} · ` : ''}dài ${hien(c.dai)}`);
      if (ty && ty.n_tu) t.push(`${ty.n_tu} khoang tự chia ${hien(con && con.auto !== null && con.auto !== undefined ? con.auto : ty.w_tu)}`);
      const nep = con && con.nep ? [con.nep.trai, con.nep.phai].filter(v => v !== null && v !== undefined && v > 0) : [];
      if (nep.length) t.push(`nẹp ${nep.map(hien).join(' + ')}`);
      const du = con ? con.du : 0;
      // (vòng soát 2 — 1.37.0) cùng chữ với dòng LỖI: du > 0 = tổng khoang + nẹp THIẾU so với dài (dãy hở ở cuối), du < 0 = THỪA (dãy thò)
      if (du > 0.4) t.push(`thiếu ${hien(du)}, chưa có chỗ nhận`); else if (du < -0.4) t.push(`thừa ${hien(-du)}`);
      const xau = Math.abs(du) > 0.4 || !!(pa && pa.loi.some(x => x.indexOf(`Cạnh ${'AB'[i]}:`) === 0));
      // nẹp tường đã gõ số (C1: mọi nẹp là số) → nút “Nẹp tự”: hai nẹp nhận phần dư (lối ra mà dòng LỖI nhắc tới)
      const np = b.tay && b.tay.canh[i] && b.tay.canh[i].nep, coSo = !!np && (typeof np.dau === 'number' || typeof np.cuoi === 'number') && nep.length > 0;
      const nut = coSo ? ` <button class="sec mini" data-act="bo-tay-nep" data-canh="${i}" title="Nẹp tường hai đầu cạnh để “tự”: nhận phần dư khi đổi rộng khoang (đang là số ${esc([np.dau, np.cuoi].filter(x => typeof x === 'number').map(hien).join(' / '))})">Nẹp tự</button>` : '';
      return `<p class="hint tt botong${xau ? ' err' : ''}" data-ui="bo-tay-tong" data-canh="${i}">${esc(t.join(' · '))}${nut}</p>`;
    }
    function theTayHTML(b, pa, c, q, tang, j, n, lechCo) {
      const m = mTay(pa, q.id), co = Core.coBo(q.kieu, tang, spec.van.t), ten = TEN_TAY[tang][q.kieu] || q.kieu, chon = boTayId === q.id;      // tủ trên theo mối nối đang chọn: thẻ khoang bên dưới sáng (hàng "Trên" là của nó)
      const loi = !!(m && pa && neuVt(pa.loi, m.vt)), vang = lechCo && tang === 'duoi' && (q.kieu === 'chau' || q.kieu === 'bep');
      const tip = `${ten} — rộng bề thùng (mm), không gồm nẹp / ốp`;
      const rong = co ? `<select data-ui="bo-tay-co" data-id="${esc(q.id)}" aria-label="Cỡ ${esc(ten)}" title="${esc(tip + ' — chỉ có các cỡ có mẫu; “tự” = ' + (q.kieu === 'chau' || q.kieu === 'bep' ? 'cỡ chung chậu = bếp' : q.kieu === 'mrb' ? 'máy 60 (hốc 610 không thùng)' : 'cỡ nhỏ nhất'))}">${[['', 'tự']].concat(co.map(w => [String(w), hien(w)])).map(([v, t]) => `<option value="${v}"${(q.rong === 'auto' ? '' : String(q.rong)) === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`
        : `<input type="text" inputmode="decimal" data-ui="bo-tay-rong" data-id="${esc(q.id)}" value="${q.rong === 'auto' ? '' : esc(fmt(q.rong))}" placeholder="tự" aria-label="Rộng ${esc(ten)} (mm, trống = tự chia)" title="${esc(tip + ' — để trống: tự chia phần còn lại của cạnh')}">`;
      const ds = tang === 'tren' ? Core.TAY_TREN : Core.TAY_DUOI, nut = (act, v, chu, on) => `<button class="segb${on ? ' on' : ''}" data-act="${act}" data-id="${esc(q.id)}" data-v="${v}" aria-pressed="${on}">${esc(chu)}</button>`;
      let chip = '';
      if (chon) {
        chip = `<div class="bochip" role="group" aria-label="Chức năng">${ds.map(k => nut('bo-tay-kieu', k, TEN_TAY[tang][k] || k, q.kieu === k)).join('')}</div>`;
        const u = tang === 'duoi' && !Array.isArray(c.tren) && pa ? pa.ds.find(x => x.tang === 'tren' && !x.t2 && x.id_duoi === q.id) : null;
        // (vòng soát 2 — 1.37.0) kiểu tủ trên cỡ cố định (giá bát / hút mùi / hút mùi kính) không có mẫu bằng rộng khoang: chip khoá + nói cỡ có (trước: bấm được,
        // báo "đã đổi" mà hình không đổi, mỗi lần bấm một bước ↶ Lùi rỗng)
        const khoaT = k => { const co = Core.coBo(k, 'tren'); return co && !co.some(w => Math.abs(w - u.rong) < 0.5) ? co : null; };
        if (u) chip += `<div class="bochip" role="group" aria-label="Tủ trên của khoang"><span class="bonhan">Trên</span>${Core.TAY_TREN.map(k => { const co = kieuTrenM(u) === k ? null : khoaT(k), h = nut('bo-tay-tren-kieu', k, TEN_TAY.tren[k] || k, kieuTrenM(u) === k);
          return co ? h.replace('<button ', `<button disabled title="${esc(`Không có mẫu ${TEN_TAY.tren[k] || k} rộng ${hien(u.rong)} — có ${co.map(hien).join(' / ')}; gõ rộng khoang bằng một cỡ đó`)}" `) : h; }).join('')}</div>`;
      }
      return `<div class="bobay${chon ? ' on' : ''}${loi ? ' err' : vang ? ' warn' : ''}" data-id="${esc(q.id)}" data-tang="${tang}"><div class="bbh"><button class="bbt" data-act="bo-tay-chon" data-id="${esc(q.id)}" aria-pressed="${chon}" title="${chon ? 'Bỏ chọn' : 'Chọn khoang này: đổi chức năng, xem trên hình'}"><b>${esc(m ? m.vt : '·')}</b> ${esc(ten)}<span class="hint tt w" data-id="${esc(q.id)}">${m ? esc(hien(m.rong)) : ''}</span></button>${rong}<button class="sec mini" data-act="bo-tay-dich" data-id="${esc(q.id)}" data-v="-1" aria-label="Đổi chỗ với khoang bên trái"${j > 0 ? '' : ' disabled'}>‹</button><button class="sec mini" data-act="bo-tay-dich" data-id="${esc(q.id)}" data-v="1" aria-label="Đổi chỗ với khoang bên phải"${j < n - 1 ? '' : ' disabled'}>›</button><button class="sec mini" data-act="bo-tay-bo" data-id="${esc(q.id)}" aria-label="Bỏ khoang ${esc(m ? m.vt : ten)}"${n > 1 || tang === 'tren' ? '' : ' hidden'}>✕</button></div>${chip}</div>`;
    }
    // đang gõ ô rộng: chỉ ghi lại số (rộng thật từng khoang, dòng tổng) — không dựng lại thẻ
    function capTaySo(el, r, pa) {
      for (const w of el.querySelectorAll('.w[data-id]')) { const m = mTay(pa, w.dataset.id); w.textContent = m ? hien(m.rong) : ''; }
      for (const t of el.querySelectorAll('[data-ui="bo-tay-tong"]')) { const d = document.createElement('div'); d.innerHTML = botongHTML(r, pa, +t.dataset.canh); t.replaceWith(d.firstChild); }
    }
    function veBoTay(r, pa, du, giu) {
      const el = $('.botay'); if (!el) return;
      const b = r && r.bo, on = !!(boBep && b && b.chia === 'tay' && b.tay);
      el.hidden = !on; if (!on) { if (el.innerHTML) el.innerHTML = ''; return; }
      const a = sh.activeElement;
      if (!du && el.innerHTML && (giu || (a && el.contains(a) && a.dataset.ui === 'bo-tay-rong'))) return capTaySo(el, r, pa);
      const i = b.kieu === 'L' ? boCanh : 0, c = b.tay.canh[i]; if (!c) { el.innerHTML = ''; return; }
      const duoi = pa ? pa.ds.filter(m => m.canh === i && m.tang !== 'tren').sort((p, q) => p.s0 - q.s0) : [];
      const cs = pa ? pa.ds.find(m => m.tang === 'duoi' && m.chuc === 'chau') : null, bs = pa ? pa.ds.find(m => m.tang === 'duoi' && m.chuc === 'bep') : null;
      const lechCo = !!(cs && bs && Math.abs(cs.rong - bs.rong) > 0.4);
      const h = [botongHTML(r, pa, i)], xong = new Set();
      const khoa = m => `<button class="sec mini bokhoa${boChon === m.vt && !boTayId ? ' on' : ''}" data-act="bo-tay-khoa" data-v="${esc(m.vt)}" title="${esc(`${m.vt} · ${m.ma} — bảng tự đặt (sửa bằng Tủ lạnh / + Lò / + Kho${b.kieu === 'L' ? ' / ô Góc' : ''}); bấm để chọn`)}">${esc(`${m.vt} · ${TEN_CHUC_BO[m.chuc] || m.ma} ${hien(m.rong)}`)}</button>`;
      let cho = [];
      const xa = () => { if (cho.length) { h.push(`<div>${cho.join('')}</div>`); cho = []; } };
      for (const m of duoi) {
        if (!m.id_tay) { cho.push(khoa(m)); continue; }
        const j = c.duoi.findIndex(q => q.id === m.id_tay); if (j < 0 || xong.has(m.id_tay)) continue;
        xa(); xong.add(m.id_tay); h.push(theTayHTML(b, pa, c, c.duoi[j], 'duoi', j, c.duoi.length, lechCo));
      }
      xa();
      c.duoi.forEach((q, j) => { if (!xong.has(q.id)) h.push(theTayHTML(b, pa, c, q, 'duoi', j, c.duoi.length, lechCo)); });      // chưa dựng được phương án: thẻ theo danh sách
      const rieng = Array.isArray(c.tren);
      h.push(`<div class="botayhang"><button class="sec mini" data-act="bo-tay-them" data-canh="${i}" data-v="duoi" title="Thêm một khoang tủ cánh tự chia (sau khoang đang chọn, không thì cuối cạnh)">+ Thêm khoang</button><div class="bochip" role="group" aria-label="Tủ trên"><span class="bonhan">Tủ trên</span><button class="segb${rieng ? '' : ' on'}" data-act="bo-tay-tren" data-canh="${i}" data-v="noi" aria-pressed="${!rieng}" title="Tủ trên trùng mối nối tủ dưới (đổi chức năng ở thẻ khoang: Trên)">Theo tủ dưới</button><button class="segb${rieng ? ' on' : ''}" data-act="bo-tay-tren" data-canh="${i}" data-v="rieng" aria-pressed="${rieng}" title="Danh sách tủ trên riêng — mối nối khác tủ dưới">Sửa riêng</button></div></div>`);
      if (rieng) {
        h.push(`<p class="hint tt botong">Tủ trên (danh sách riêng, trái → phải)</p>`);
        c.tren.forEach((q, j) => h.push(theTayHTML(b, pa, c, q, 'tren', j, c.tren.length, false)));
        h.push(`<div class="botayhang"><button class="sec mini" data-act="bo-tay-them" data-canh="${i}" data-v="tren">+ Thêm tủ trên</button></div>`);
      }
      el.innerHTML = h.join('');
    }
    // một bước của Từng khoang + trả tiêu điểm về nút vừa bấm (thẻ dựng lại — nút cũ không còn)
    function doiTay(f, b, opt) {
      const k = b && b.dataset ? `[data-act="${b.dataset.act}"]${b.dataset.id ? `[data-id="${b.dataset.id}"]` : ''}${b.dataset.v !== undefined ? `[data-v="${b.dataset.v}"]` : ''}${b.dataset.canh !== undefined ? `[data-canh="${b.dataset.canh}"]` : ''}` : '';
      doiBo(f, opt);
      if (k) { const n = $(k); if (n && !n.disabled && !n.hidden) n.focus({ preventScroll: true }); }
    }
    function chiaBo(v, b, pa) {
      const tay = v === 'tay'; if (tay === laTay()) return;
      if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng đổi cách chia.');
      const coDS = !!(boBep.tay && Array.isArray(boBep.tay.canh)), ng = Object.keys(boBep.khoa || {}).length;
      boChon = null; boTayId = null; boTayTren = false;
      // C1: bắt đầu từ phương án đang xem; C3: về Tự chia vẫn giữ danh sách (bấm lại là có)
      doiTay(o => { if (tay) { o.chia = 'tay'; if (!coDS && pa) o.tay = Core.tayTuPA(boKem(), pa); } else delete o.chia; }, b);
      if (tay) return setStatus(coDS ? 'Từng khoang: danh sách lần trước — sửa từng khoang dưới hình (ô rộng trống = tự chia). ↶ Lùi để về.' : pa ? 'Từng khoang: bắt đầu từ phương án đang xem — sửa từng khoang dưới hình (ô rộng trống = tự chia). ↶ Lùi để về.' : 'Từng khoang: chưa có phương án tự chia — bắt đầu từ cánh · chậu · cánh · bếp · cánh (tự chia). ↶ Lùi để về.');
      setStatus(`Tự chia lại${ng ? ` — ${ng} ghim cũ được dùng lại` : ''}; danh sách từng khoang vẫn giữ (bấm “Từng khoang” là có lại). ↶ Lùi để bỏ.`);
    }
    // "+ Kệ" ở Từng khoang: một khoang kệ hở 300 ở đầu HỞ (tủ có ốp hông) — không có đầu hở thì cuối cạnh đang xem
    // (vòng soát 1.37.0) danh sách chỉ là phần chạy giữa khối cao: đầu hở là tủ lạnh / tủ cao thì kệ không ra ngoài được (tự chia cũng không đặt kệ ở đó) — kệ đứng
    // sát tủ cao, lời báo nói thật. Cạnh không còn khoang tự chia (C1: mọi rộng là số) thì khoang tự do gần kệ nhất nhường 300 (không thì LỖI "thừa 300" khoá nút vẽ)
    /** (bản 1.40.0) danh sách Từng khoang đang có khoang máy rửa bát? (chip "+ MRB" sáng) */
    function coMrbTay(b) { return !!(b && b.tay && (b.tay.canh || []).some(c => c && (c.duoi || []).some(q => q && q.kieu === 'mrb'))); }
    /** (bản 1.40.0) "+ MRB" ở Từng khoang: chưa có thì chèn một khoang MRB (tự = 60) kề tủ chậu phía xa bếp (không có chậu: cuối cạnh đang xem) — cạnh không còn
     *  khoang tự chia thì khoang cánh / ngăn kéo / kệ rộng nhất thành tự chia (nhường chỗ); có rồi thì bỏ mọi khoang MRB. Một bước ↶ Lùi. */
    function mrbTay(b, pa) {      // b = nút vừa bấm (như keTay) — (vòng soát 1.40.0) lõi Core.tayMRB (cùng hàm với gợi ý "Từng khoang + MRB" của Tự chia)
      let x = null; try { x = Core.tayMRB(boKem(), pa, { canh: boCanh || 0, nen: nenBo() }); } catch (e) { x = null; }
      if (!x) return setStatus('Chưa có danh sách khoang.');
      doiTay(o => thayBo(o, gonBo(x.bo)), b);
      if (!x.them) return setStatus('Đã bỏ khoang máy rửa bát. ↶ Lùi để lấy lại.');
      boTayId = x.id; boTayTren = false; if (boBep.kieu === 'L') boCanh = x.canh; veBoView({ tay: true });
      const n = x.nhuong, m = n && pa && pa.ds.find(q => q.id_tay === n.id), ten = m ? m.vt : n ? n.id : '';
      const nhuong = n ? (n.moi === 'bo' ? ` (bỏ ${ten} ${hien(n.cu)} nhường chỗ)` : ` (${ten} ${hien(n.cu)} → ${hien(n.moi)} nhường chỗ)`) : '';
      setStatus(`Đã thêm khoang máy rửa bát 60 (hốc 610 không thùng) kề tủ chậu${nhuong}. Hốc chuẩn 610 × 815 × 550 — đối chiếu máy khách mua. ↶ Lùi để bỏ.`);      // (1.40.2) một cỡ
    }
    function keTay(b, pa) {
      const op = pa ? pa.ds.filter(m => m.tang !== 'tren' && m.op).sort((p, q) => (p.canh === boCanh ? 0 : 1) - (q.canh === boCanh ? 0 : 1))[0] : null;
      const i = op ? op.canh : boBep.kieu === 'L' ? boCanh : 0, dau = !!(op && op.op === 'trai'), cao = !!(op && !op.id_tay);
      let id = null, nhuong = null;
      doiTay(o => { const c = o.tay && o.tay.canh[i]; if (!c) return; o.tay.dem = (+o.tay.dem || 0) + 1; id = 'k' + o.tay.dem;
        const tuDo = q => q.kieu === 'canh' || q.kieu === 'nk' || q.kieu === 'ke';
        if (!c.duoi.some(q => tuDo(q) && q.rong === 'auto')) {
          const ds = dau ? c.duoi : c.duoi.slice().reverse(), k = ds.find(q => tuDo(q) && typeof q.rong === 'number');
          if (k) { const m = pa && pa.ds.find(x => x.id_tay === k.id), cu = k.rong; k.rong = cu - 300 >= 150 ? cu - 300 : 'auto'; nhuong = `${m ? m.vt : k.id} ${hien(cu)} → ${k.rong === 'auto' ? 'tự chia' : hien(k.rong)}`; }
        }
        const q = { id, kieu: 'ke', rong: 300 }; if (dau) c.duoi.unshift(q); else c.duoi.push(q); }, b);
      if (id) { boTayId = id; boTayTren = false; if (boBep.kieu === 'L') boCanh = i; veBoView({ tay: true }); }
      const them = nhuong ? ` (${nhuong} nhường chỗ)` : '';
      setStatus(op && !cao ? `Đã thêm kệ hở 300 ở đầu hở (${'AB'[i]})${them}. ↶ Lùi để bỏ.`
        : op ? `Đầu hở cạnh ${'AB'[i]} là ${op.chuc === 'tl' ? 'khoang tủ lạnh' : 'tủ cao'} — kệ không ra ngoài tủ cao được; đã thêm kệ hở 300 sát ${op.chuc === 'tl' ? 'khoang tủ lạnh' : 'tủ cao'}${them}. ↶ Lùi để bỏ.`
        : `Dãy không có đầu hở — đã thêm kệ hở 300 ở cuối cạnh${them}. ↶ Lùi để bỏ.`);
    }
    function tayAct(act, b, r, pa) {
      const id = b.dataset.id, v = b.dataset.v;
      if (act === 'bo-tay-chon') {
        const bo = boTayId === id && !boTayTren; boTayId = bo ? null : id; boTayTren = false;
        const m = mTay(pa, id); boChon = !bo && m ? m.vt : null;
        veBoView({ tay: true }); const n = $(`.botay [data-act="bo-tay-chon"][data-id="${id}"]`); if (n) n.focus({ preventScroll: true }); return;
      }
      if (act === 'bo-tay-khoa') { boTayId = null; boTayTren = false; boChon = boChon === v ? null : v; veBoView({ tay: true }); const k = $('.bokpop'); if (k && !k.hidden && k.scrollIntoView) k.scrollIntoView({ block: 'nearest' }); return; }
      if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng sửa khoang.');
      const x = id ? timTay(boBep.tay, id) : null, m = mTay(pa, id);
      if (act === 'bo-tay-kieu') {
        if (!x || x.q.kieu === v) return;
        const co = Core.coBo(v, x.tang, spec.van.t), cu = Core.coBo(x.q.kieu, x.tang, spec.van.t), w = m ? m.rong : (x.q.rong === 'auto' ? null : x.q.rong);
        doiTay(o => { const y = timTay(o.tay, id); if (!y) return;
          // giữ chỗ các khoang khác: kiểu tự do giữ rộng đang có (cỡ cố định → số); cỡ cố định lấy cỡ gần rộng đang có (chậu / bếp: cỡ chung)
          if (co) y.q.rong = v === 'chau' || v === 'bep' ? 'auto' : w ? co.reduce((p, k) => (Math.abs(k - w) < Math.abs(p - w) ? k : p), co[0]) : 'auto';
          else if (cu || y.q.rong !== 'auto') y.q.rong = w ? w : 'auto';
          y.q.kieu = v;
          if (y.tang === 'duoi' && y.c.tren_kieu && y.c.tren_kieu[id] === suyTren(o, y.q)) delete y.c.tren_kieu[id];
        }, b);
        return setStatus(`${m ? m.vt : 'Khoang'}: ${TEN_TAY[x.tang][v] || v}. ↶ Lùi để bỏ.`);
      }
      if (act === 'bo-tay-tren-kieu') {
        if (!x || x.tang !== 'duoi') return;
        { const u = pa && pa.ds.find(q => q.tang === 'tren' && !q.t2 && q.id_duoi === id), co = Core.coBo(v, 'tren');
          if (u && kieuTrenM(u) === v) return;      // đang là kiểu đó: không thêm bước ↶ Lùi rỗng
          if (u && co && !co.some(w => Math.abs(w - u.rong) < 0.5)) return setStatus(`Không có mẫu ${TEN_TAY.tren[v] || v} rộng ${hien(u.rong)} (có ${co.map(hien).join(' / ')}) — gõ rộng khoang ${m ? m.vt : ''} bằng một cỡ đó trước.`); }
        boTayTren = false;
        doiTay(o => { const y = timTay(o.tay, id); if (!y) return; y.c.tren_kieu = Object.assign({}, y.c.tren_kieu); if (v === suyTren(o, y.q)) delete y.c.tren_kieu[id]; else y.c.tren_kieu[id] = v; }, b);
        return setStatus(`Tủ trên của ${m ? m.vt : 'khoang'}: ${TEN_TAY.tren[v] || v}. ↶ Lùi để bỏ.`);
      }
      if (act === 'bo-tay-dich') {
        if (!x) return; const k = x.j + (+v === 1 ? 1 : -1); if (k < 0 || k >= x.ds.length) return;
        // (vòng soát 1.40.0) qua Core.keoTay (chèn ở k sau khi nhấc ra = đổi chỗ hai khoang kề) — cánh kính / cánh lật theo CHỖ đi theo tủ trên (theoTuTren)
        doiTay(o => { const y = timTay(o.tay, id); if (!y) return; const nb = Core.keoTay(Object.assign({}, o, { chuan: boChuan() }), { tu: id, toi: { canh: y.i, tang: y.tang, chi_so: k }, nen: nenBo() }); if (nb) thayBo(o, gonBo(nb)); }, b);
        const n = $(`.botay [data-act="bo-tay-dich"][data-id="${id}"]:not([disabled])`); if (n && sh.activeElement !== n && (!sh.activeElement || sh.activeElement.dataset.id !== id)) n.focus({ preventScroll: true });
        return setStatus(`${m ? m.vt : 'Khoang'} sang ${+v === 1 ? 'phải' : 'trái'}. ↶ Lùi để bỏ.`);
      }
      if (act === 'bo-tay-bo') {
        if (!x || (x.tang === 'duoi' && x.ds.length < 2)) return;
        const ke = x.ds[x.j + 1] || x.ds[x.j - 1];
        doiTay(o => { const y = timTay(o.tay, id); if (!y) return; y.ds.splice(y.j, 1); if (y.c.tren_kieu) delete y.c.tren_kieu[id]; });
        if (boTayId === id) boTayId = ke ? ke.id : null;
        veBoView({ tay: true });
        const n = ke && $(`.botay [data-act="bo-tay-bo"][data-id="${ke.id}"]`); if (n && !n.hidden) n.focus({ preventScroll: true });
        return setStatus(`Đã bỏ khoang ${m ? m.vt : ''}. ↶ Lùi để lấy lại.`);
      }
      if (act === 'bo-tay-them') {
        const i = +b.dataset.canh || 0, tang = v === 'tren' ? 'tren' : 'duoi', c = boBep.tay && boBep.tay.canh[i], ds = c && c[tang];
        if (!Array.isArray(ds)) return;
        if (ds.length >= 40) return setStatus('Một cạnh tối đa 40 khoang.');
        const sau = boTayId ? ds.findIndex(q => q.id === boTayId) : -1;
        let moi = null, chia = null;
        // (vòng soát 2 — 1.37.0) C1 làm mọi rộng thành số: khoang tự chia mới không còn chỗ (nhận 0 → LỖI "chỉ còn 0", nút Vẽ khoá). Cạnh không có khoang tự
        // chia nào thì một khoang cánh / ngăn kéo / kệ (khoang đang chọn, không thì khoang rộng nhất) thành tự chia — khoang mới chia đôi chỗ của nó (như "+ Kệ" nhường)
        const tuDo = q => q.kieu === 'canh' || q.kieu === 'nk' || q.kieu === 'ke';
        doiTay(o => { const y = o.tay.canh[i], d = y[tang]; o.tay.dem = (+o.tay.dem || 0) + 1; moi = (tang === 'tren' ? 't' : 'k') + o.tay.dem;
          if (!d.some(q => tuDo(q) && q.rong === 'auto')) {
            const cs = d.filter(q => tuDo(q) && typeof q.rong === 'number' && q.rong >= 2 * 150), k = cs.find(q => q.id === boTayId) || cs.sort((p2, q2) => q2.rong - p2.rong)[0];
            if (k) { const mk = pa && pa.ds.find(x => (tang === 'tren' ? x.tang === 'tren' && x.id_tay === k.id : x.id_tay === k.id)); chia = `${mk ? mk.vt : k.id} ${hien(k.rong)}`; k.rong = 'auto'; }
          }
          const q = { id: moi, kieu: 'canh', rong: 'auto' }; if (sau >= 0) d.splice(sau + 1, 0, q); else d.push(q); }, b);
        boTayId = moi; boTayTren = false; veBoView({ tay: true });
        const n = $(`.botay [data-act="bo-tay-them"][data-v="${tang}"]`); if (n) n.focus({ preventScroll: true });
        return setStatus(`Đã thêm khoang cánh tự chia${sau >= 0 ? ' sau khoang đang chọn' : ''}${chia ? ` — chia đôi chỗ với ${chia} (nay cũng tự chia)` : ''} — bấm chip để đổi chức năng, gõ rộng nếu cần. ↶ Lùi để bỏ.`);
      }
      if (act === 'bo-tay-nep') {      // (vòng soát 2 — 1.37.0) nẹp tường hai đầu cạnh về “tự”
        const i = +b.dataset.canh || 0, c = boBep.tay && boBep.tay.canh[i]; if (!c || (c.nep.dau === 'auto' && c.nep.cuoi === 'auto')) return;
        doiTay(o => { o.tay.canh[i].nep = { dau: 'auto', cuoi: 'auto' }; });
        const n = $('.botay [data-ui="bo-tay-tong"]'); if (n) { n.tabIndex = -1; n.focus({ preventScroll: true }); }
        return setStatus(`Nẹp tường cạnh ${'AB'[i]}: tự — nẹp nhận phần dư khi đổi rộng khoang. ↶ Lùi để bỏ.`);
      }
      if (act === 'bo-tay-tren') {
        const i = +b.dataset.canh || 0, c = boBep.tay && boBep.tay.canh[i]; if (!c) return;
        if (v === 'noi') { if (!Array.isArray(c.tren)) return; doiTay(o => { o.tay.canh[i].tren = null; }, b); return setStatus('Tủ trên theo mối nối tủ dưới. ↶ Lùi để bỏ.'); }
        if (Array.isArray(c.tren)) return;
        // Sửa riêng: chép tủ trên đang suy (theo mối nối, trừ góc / tủ đầu cạnh B) thành danh sách riêng — sửa tiếp từ cái đang thấy
        const tr = pa ? pa.ds.filter(m => m.canh === i && m.tang === 'tren' && !m.t2 && m.id_duoi).sort((p, q) => p.s0 - q.s0) : [];
        doiTay(o => { const y = o.tay.canh[i]; let d = +o.tay.dem || 0; y.tren = tr.map(m => ({ id: 't' + (++d), kieu: kieuTrenM(m), rong: m.rong })); o.tay.dem = d; }, b);
        return setStatus(`Tủ trên sửa riêng: ${tr.length} tủ chép từ tủ trên đang có — mối nối được khác tủ dưới. “Theo tủ dưới” để về. ↶ Lùi để bỏ.`);
      }
    }
    // (vòng soát 1.37.0) giữ chỗ thứ đang có tiêu điểm trong danh sách khoang (ô đang gõ, chip vừa bấm) qua một lần vẽ lại: dòng báo phía trên (.bomsgs, hình) thêm / bớt thì
    // cuộn bù — ô không nhảy giữa lúc gõ. Trả hàm gọi SAU lần vẽ.
    function neoTay() {
      const neo = sh.activeElement && sh.activeElement.closest && sh.activeElement.closest('.botay') ? sh.activeElement : null; if (!neo) return () => {};
      const y = neo.getBoundingClientRect().top, d0 = neo.dataset, k = [d0.act, d0.ui, d0.id, d0.v];
      return () => {
        // thẻ dựng lại thì phần tử cũ không còn — tìm lại theo data-act / data-ui + id + v
        const n = neo.isConnected ? neo : $(`.botay [${k[0] ? `data-act="${k[0]}"` : `data-ui="${k[1]}"`}]${k[2] ? `[data-id="${k[2]}"]` : ''}${k[3] !== undefined ? `[data-v="${k[3]}"]` : ''}`), b0 = $('.body');
        // khung cuộn: thân bảng (trong Chenfeng bảng cao cố định) — bảng đứng riêng một trang thì cả trang cuộn
        const cu = b0 && b0.scrollHeight > b0.clientHeight + 1 ? b0 : document.scrollingElement;
        if (n && cu) { const d = n.getBoundingClientRect().top - y; if (Math.abs(d) > 0.5) cu.scrollTop += d; }
      };
    }
    function veBoView(opt) {
      const bv = $('.bov'); if (!bv || !boBep) return;
      const r = tinhBo(), pa = paBo(r), Q = soHinhBo(), b = r.bo, L = b.kieu === 'L', tay = b.chia === 'tay';
      // (1.37.0) Từng khoang: chọn theo id khoang (mã vị trí đánh lại khi thêm / bỏ / đổi chỗ khoang) — tủ đang chọn theo thẻ
      if (tay && boTayId) { const m = boTayTren ? pa && pa.ds.find(q => q.tang === 'tren' && !q.t2 && q.id_duoi === boTayId) : mTay(pa, boTayId); if (m) boChon = m.vt; else if (!timTay(b.tay, boTayId)) { boTayId = null; boTayTren = false; boChon = null; } }      // thẻ đã bỏ: bỏ cả tủ đang chọn theo nó
      if (!tay) { boTayId = null; boTayTren = false; }
      if (boChon && !(pa && pa.ds.some(q => q.vt === boChon))) boChon = null;
      if (!L) boCanh = 0;
      const n = r.pa.length, i = pa ? clamp(boPa, 0, n - 1) : 0;
      const tt = tay ? (pa ? `Từng khoang · ${pa.ds.length} tủ${pa.so_che !== undefined ? ` · sơ chế ${hien(pa.so_che)}` : ''}${pa.loi.length ? ` · ${pa.loi.length} lỗi` : ''}` : 'Chưa dựng được — xem dòng đỏ.')
        : pa ? `Phương án ${i + 1}/${n} · ${pa.ds.length} tủ · sơ chế ${hien(pa.so_che)}` : 'Chưa xếp được — xem dòng đỏ.';
      const kp = boKpopHTML(pa);
      const giu = neoTay();
      // Từng khoang: đúng một phương án — không ‹ ›
      bv.innerHTML = `<div class="frow bonav">${tay ? '' : `<button class="sec mini" data-act="bo-pa" data-v="-1" aria-label="Phương án trước"${pa && i > 0 ? '' : ' disabled'}>‹</button>`}<span class="hint tt" data-ui="bo-tt">${esc(tt)}</span>${tay ? '' : `<button class="sec mini" data-act="bo-pa" data-v="1" aria-label="Phương án sau"${pa && i < n - 1 ? '' : ' disabled'}>›</button>`}</div>
${svgMB(b, pa, Q)}${L && pa ? `<div class="bochip botab" role="group" aria-label="Mặt đứng cạnh"><span class="bonhan">Mặt đứng</span>${[0, 1].map(c => `<button class="segb${boCanh === c ? ' on' : ''}" data-act="bo-canh" data-v="${c}" aria-pressed="${boCanh === c}">Cạnh ${'AB'[c]}</button>`).join('')}</div>` : ''}${pa ? svgMD(b, pa, Q, boCanh) : ''}
<div class="bokpop" tabindex="-1"${kp ? '' : ' hidden'}>${kp}</div><div class="bomsgs">${boMsgs(r, pa)}</div>`;
      veBoTay(r, pa, opt && opt.tay, opt && opt.giuTay);
      giu();
      if (boNho && boNho.sua === null) { const N = boNho; setTimeout(safe(() => { if (boNho !== N || !boBep) return; tinhSua(); const el = $('.bomsgs'); if (el && N.sua && N.sua.length) { const g2 = neoTay(); el.innerHTML = boMsgs(N.r, paBo(N.r)); g2(); } }), 30); }
      capBoNut(pa);
    }
    // ô gõ của khối Bộ bếp (gõ dở cũng chia lại sau một nhịp; lần gõ đầu vào một ô = một bước ↶ Lùi)
    function boInput(t) {
      const k = t.dataset.ui, v = String(t.value).trim().replace(',', '.'), n = parseFloat(v), so = v !== '' && isFinite(n);
      if (boGo !== t) { boGo = t; nho(); }
      // (vòng soát 2 — 1.34) chữ L, bếp tự chọn cạnh: tâm bếp gõ theo cạnh ĐANG có bếp — ghi luôn cạnh đó (không thì bếp nhảy sang tường kia với cùng số)
      // (vòng soát 3 — 1.34) tâm chậu / ống thoát gõ theo cạnh ĐANG có chậu (bảng có thể đã tự đặt chậu sang cạnh B)
      let chauCanh = null; if ((k === 'bo-chau-s' || k === 'bo-ong') && so && boBep.kieu === 'L') { try { const rr = tinhBo(), m = (paBo(rr) || { ds: [] }).ds.find(q => q.chuc === 'chau'); chauCanh = m ? m.canh : rr.bo.chau.canh; } catch (e) { chauCanh = null; } }
      let bepCanh = null; if (k === 'bo-bep-s' && so && boBep.kieu === 'L' && (boBep.bep || {}).canh == null) { try { const m = (paBo(tinhBo()) || { ds: [] }).ds.find(q => q.chuc === 'bep'); if (m) bepCanh = m.canh; } catch (e) { bepCanh = null; } }
      doiBo(o => {
        if (k === 'bo-dai-a' && so) o.canh[0].dai = n;
        else if (k === 'bo-dai-b' && so && o.canh[1]) o.canh[1].dai = n;
        else if (k === 'bo-tran' && so && n >= 2000 && n <= 4000) o.tran = n;      // gõ dở (< 2000) chưa áp
        else if (k === 'bo-chau-s') { o.chau.s = so ? n : null; if (chauCanh !== null) o.chau.canh = chauCanh; }
        else if (k === 'bo-bep-s') { o.bep.s = so ? n : null; if (bepCanh !== null) o.bep.canh = bepCanh; }
        else if (k === 'bo-ong') o.ong = so ? { canh: chauCanh !== null ? chauCanh : (o.chau.canh || 0), s: n } : null;
        else if (/^bo-tl-ho_/.test(k) && o.tl && so) o.tl[k.slice(6)] = n;
        else if (k === 'bo-tay-rong') { const y = timTay(o.tay, t.dataset.id); if (y && (v === '' || (so && n >= 150))) y.q.rong = v === '' ? 'auto' : n; }      // (1.37.0) rộng khoang: trống = tự chia; gõ dở (< 150) chưa áp
        else if (/^bo-may-/.test(k) && o.tl && so) o.tl.may = Object.assign({ ma: 'tu_chon', rong: 700, sau: 700, cao: 1800 }, typeof o.tl.may === 'object' ? o.tl.may : {}, { [k.slice(7)]: n });
      }, { go: true });
    }
    // (bản 1.35) chọn khoang tủ lạnh ở một đầu (sau khi thêm / đổi) — ô chọn của nó hiện kích thước máy
    function chonTL(q) {
      const r = tinhBo(), pa = paBo(r), b = r.bo, m = pa && pa.ds.find(x => x.chuc === 'tl' && JSON.stringify(tlDauBo(b, x)) === JSON.stringify(q));
      boChon = m ? m.vt : null; veBoView();
      const k = $('.bokpop'); if (m && k && !k.hidden && k.scrollIntoView) k.scrollIntoView({ block: 'nearest' });
    }
    function bamTL(i, ben) {
      if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng thêm / bỏ tủ lạnh.');
      const b0 = Core.chuanBo(boBep), L = b0.kieu === 'L', q = L ? { canh: +i === 1 ? 1 : 0 } : { dau: ben === 'cuoi' ? 'cuoi' : 'dau' };
      const co = [b0.tl, b0.tl2].some(t => t && (L ? t.canh === q.canh : t.dau === q.dau));
      boChon = null; doiBo(o => thayBo(o, Core.tlBo(o, q)));
      if (co) return setStatus('Đã bỏ khoang tủ lạnh ở đầu đó — bảng chia lại phần còn lại. ↶ Lùi để lấy lại.');
      chonTL(q); setStatus('Đã thêm khoang tủ lạnh — gõ kích thước máy (rộng × sâu × cao), chọn Dương / Âm ở ô chọn dưới hình. ↶ Lùi để bỏ.');
    }
    function goMayTL(t) {      // ô Máy rộng / sâu / cao trong ô chọn của khoang tủ lạnh: áp khi rời ô / Enter (ô nằm trong hình — vẽ lại lúc gõ là mất ô)
      const r = tinhBo(), pa = paBo(r), m = pa && boChon ? pa.ds.find(q => q.vt === boChon) : null; if (!m || m.chuc !== 'tl') return;
      const b0 = Core.chuanBo(boBep), tl = tlCua(b0, m), my = mayTL(tl), k = t.dataset.ui.slice(7), n = parseFloat(String(t.value).trim().replace(',', '.'));
      const lim = { rong: [400, 1400], sau: [300, 1000], cao: [800, 2300] }[k];
      if (!lim || !isFinite(n) || n < lim[0] || n > lim[1]) { veBoView(); return setStatus(`Máy ${k === 'rong' ? 'rộng' : k === 'sau' ? 'sâu' : 'cao'} phải trong ${lim ? lim[0] + ' … ' + lim[1] : '?'} mm.`); }
      if (my && Math.abs(+my[k] - n) < 0.05) return;
      const q = tlDauBo(b0, m), may = { ma: 'tu_chon', rong: +((my && my.rong) || 700), sau: +((my && my.sau) || 700), cao: +((my && my.cao) || 1800) }; may[k] = n;
      doiBo(o => thayBo(o, Core.tlBo(o, Object.assign({ may }, q))));
      chonTL(q); setStatus(`Máy tủ lạnh ${hien(may.rong)} × ${hien(may.sau)} × ${hien(may.cao)} — khoang sinh lại theo máy. ↶ Lùi để bỏ.`);
    }
    function boChon1(t) {      // ô chọn của khối Bộ bếp: một bước ↶ Lùi
      const k = t.dataset.ui, v = t.value;
      doiBo(o => {
        if (k === 'bo-hm') o.hm = v;
        else if (k === 'bo-goc') o.goc = Object.assign({}, o.goc, { pk: v });
        else if (k === 'bo-chau-co') o.chau.co = v ? +v : null;
        else if (k === 'bo-chau-canh') { o.chau = Object.assign({}, o.chau, { canh: +v === 1 ? 1 : 0, s: null }); o.khoa = Object.assign({}, o.khoa); for (const vt of Object.keys(o.khoa)) if (/^BD-CHAU-/.test(o.khoa[vt].ma)) delete o.khoa[vt]; }
        else if (k === 'bo-tl-dau' && o.tl) o.tl.dau = v;
        else if (k === 'bo-tl-canh' && o.tl) o.tl.canh = +v;
        else if (k === 'bo-tl-bl' && o.tl) o.tl.ban_le = v;
        else if (k === 'bo-vs') o.vs = +v;
        else if (k === 'bo-than') { if (v === 'tung_tu') o.than = 'tung_tu'; else delete o.than; }
        else if (k === 'bo-kho-rong') o.cao.forEach(c => { if (c.loai === 'kho') c.rong = +v; });
        else if (k === 'bo-tay-co') { const y = timTay(o.tay, t.dataset.id); if (y) y.q.rong = v ? +v : 'auto'; }      // (1.37.0) cỡ khoang chậu / bếp / rổ …: "tự" = cỡ chung (chậu / bếp) hoặc cỡ nhỏ nhất
      }, { giuForm: k !== 'bo-goc' && k !== 'bo-chau-canh', giuPa: k === 'bo-than' });
      if (k === 'bo-tay-co') { const n = $(`.botay [data-ui="bo-tay-co"][data-id="${t.dataset.id}"]`); if (n) n.focus({ preventScroll: true }); }
    }
    function boAct(act, b) {
      if (!boBep) return;
      if (act === 'bo-cho') return chonChoBo();      // (1.34 bước 4) vẽ cả bộ vào Chenfeng
      if (act === 'bo-ve') return veBoBep();
      if (act === 'bo-ve-tiep') return veBoBep({ tiep: true });
      if (act === 'bo-cap-nhat') return capNhatBo();
      if (act === 'bo-hoan-tac') return hoanTacBo();
      const v = b.dataset.v, r = boBep ? tinhBo() : null, pa = r && paBo(r);
      if (act === 'bo-kieu') {      // đổi kiểu: bếp tự chọn cạnh lại (chữ I ép cạnh 0)
        if (v === boBep.kieu) return;
        if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng đổi kiểu dãy (bộ đang vẽ chưa ghi xong bản ghi, đổi kiểu lúc này là bộ mới cùng mã ghi đè lên nó).');      // (vòng soát 3 — 1.34)
        boCanh = 0; boChon = null; boTayId = null; boTayTren = false;
        // (vòng soát 2 — 1.34) bộ kiểu cũ đã vẽ: kiểu mới là bộ MỚI, chỗ đặt chọn lại (chỗ của chữ I là đầu trái, của chữ L là góc trong) — Cập nhật không được dời bộ cũ
        const kieu = v === 'L' ? 'L' : 'I', cu = boBep.ma, mm = maKhacKieu(cu, kieu), coCho = !!boCho, tay = laTay();
        // (vòng soát 2 — 1.37.0) danh sách "Từng khoang" của kiểu cũ không dùng được (chữ I → L: cạnh B rỗng, cạnh A thừa cả nghìn): đang Từng khoang thì
        // dựng lại từ phương án tự chia của kiểu mới (C1), đang Tự chia thì bỏ danh sách cũ — ↶ Lùi lấy lại cả hai
        // (vòng soát 1.37.1) chữ I chỉ giữ một cạnh (mất góc): L → I nhớ góc, I → L đặt lại góc đó
        if (boBep.kieu === 'L') boReNho = Core.chuanBo(boBep).canh[1].re;
        doiBo(o => { o.kieu = kieu; if (kieu === 'L' && boReNho) { if (!o.canh[1]) o.canh[1] = {}; o.canh[1] = Object.assign({}, o.canh[1], { re: boReNho }); } if (o.bep) o.bep.canh = null; if (mm) o.ma = mm; if (o.tay) thayBo(o, Core.tayDoiKieu(o, { nen: nenBo() })); });
        boVe = null; boCho = null; napBoVe(); capBoNut();
        if (tay) setStatus(`Chữ ${kieu}: danh sách từng khoang dựng lại từ phương án tự chia của chữ ${kieu}${mm ? ` (bộ mới ${mm} — bộ ${cu} đã vẽ giữ nguyên)` : ''}${mm || coCho ? '; bấm “Chỗ” để chọn chỗ đặt' : ''}. ↶ Lùi để về chữ ${kieu === 'L' ? 'I' : 'L'}.`);
        else if (mm) setStatus(`Chữ ${kieu}: bộ ${cu} (chữ ${kieu === 'L' ? 'I' : 'L'}) đã vẽ giữ nguyên — đây là bộ mới ${mm}; bấm “Chỗ” để chọn chỗ đặt.`);
        else if (coCho) setStatus(`Chữ ${kieu}: chọn lại chỗ đặt (bấm “Chỗ”) — ${kieu === 'L' ? 'chữ L đặt theo góc trong' : 'chữ I đặt theo đầu trái'}.`);
        return;
      }
      if (act === 'bo-re') {      // (1.37.1) góc chữ L bên trái / phải — trước đây chỉ đổi được bằng điểm bấm lúc chọn Chỗ
        const re = v === 'trai' ? 'trai' : 'phai', b0 = Core.chuanBo(boBep);
        if (b0.kieu !== 'L' || b0.canh[1].re === re) return;
        if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng đổi góc.');
        // (vòng soát 1.37.1) chặn theo bộ CÓ trên bản vẽ đang mở (boVeCo sau napBoVe / locBoVe) — bản ghi của bản vẽ khác không khoá chip (vẽ thì veBoBep tự lấy mã mới)
        napBoVe(); locBoVe();
        if (boVeCo()) return setStatus(`Bộ ${boBep.ma} đã vẽ với góc ${b0.canh[1].re === 'trai' ? 'trái' : 'phải'} — đổi góc là dựng bộ khác: Hoàn tác bộ rồi đổi, hoặc bấm “Chỗ” để đặt bộ mới (góc theo điểm bấm).`);
        const tay = laTay(), coCho = !!boCho; let bo = '';
        boChon = null; boTayId = null; boTayTren = false;
        doiTay(o => { bo = lanGoc(o, re); }, b);
        boCho = null; capBoNut();
        return setStatus(`Góc ${re === 'trai' ? 'trái' : 'phải'}: cạnh B chạy về phía ${re === 'trai' ? 'trái' : 'phải'}${bo}${tay ? '; danh sách từng khoang dựng lại' : ''}${coCho ? '; bấm “Chỗ” để chọn lại chỗ đặt' : ''}. ↶ Lùi để về như cũ.`);
      }
      if (act === 'bo-tl') return doiBo(o => {
        if (!v) { o.tl = null; o.tl2 = null; return; }
        const may = v === 'tu_chon' ? Object.assign({ ma: 'tu_chon', rong: 700, sau: 700, cao: 1800 }, o.tl && typeof o.tl.may === 'object' ? o.tl.may : {}) : v;
        const mx = typeof may === 'string' ? (Core.LOAI_TB_BEP.tl || []).find(x => x.ma === may) : null;
        if (v === 'tu_chon') boThem = true;
        if (!o.tl) { o.tl = { may }; return; }
        // (bản 1.35) máy lắp âm → khoang âm; máy đứng ngoài đang ở khoang âm → về dương (hở theo kiểu mới)
        const kieu = mx && mx.kieu === 'am' ? 'am' : mx && o.tl.kieu === 'am' ? 'duong' : o.tl.kieu, b0 = Core.chuanBo(o);
        thayBo(o, Core.tlBo(o, Object.assign(b0.kieu === 'L' ? { canh: b0.tl.canh } : { dau: b0.tl.dau }, { may }, kieu !== b0.tl.kieu ? { kieu } : {})));
      });
      if (act === 'bo-co') return doiBo(o => { const c = v ? +v : null; o.co = c; o.chau = Object.assign({}, o.chau, { co: c }); o.bep = Object.assign({}, o.bep, { co: c }); });
      if (act === 'bo-t2') return doiBo(o => { if (+o.tran > 0) { boTranNho = +o.tran; o.tran = 0; } else o.tran = boTranNho || 2700; });
      if (act === 'bo-kinh') return doiBo(o => { const on = o.kinh === 'bat' || (Array.isArray(o.kinh) && o.kinh.length > 0); o.kinh = on ? 'khong' : 'bat'; });
      if (act === 'bo-led') return doiBo(o => { o.led = !Core.chuanBo(o).led; });
      if (act === 'bo-cao') return doiBo(o => { const j = o.cao.findIndex(c => c.loai === v); if (j >= 0) { o.cao.splice(j, 1); if (v === 'lo') { delete o.lo_z; delete o.lo_dau; } } else { o.cao.push({ loai: v, rong: v === 'lo' ? 600 : 400 }); if (v === 'lo') o.lo_z = 'thap'; }      // (1.37.2) + Lò mới = lò thấp (ảnh anh Thanh); bộ cũ thiếu khoá = ngang mặt đá
 o.cao.sort((p, q) => (p.loai === 'lo' ? 0 : 1) - (q.loai === 'lo' ? 0 : 1)); });
      if (act === 'bo-ke' && laTay()) { if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng sửa khoang.'); return keTay(b, pa); }
      if (act === 'bo-ke') return doiBo(o => { if (o.ke) delete o.ke; else o.ke = true; });
      // (bản 1.40.0) "+ MRB": khoang máy rửa bát kề tủ chậu phía xa bếp — Tự chia: khoá bo.mrb (bấm lần nữa bỏ); Từng khoang: thêm / bỏ một khoang MRB trong danh sách
      if (act === 'bo-mrb' && laTay()) { if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng sửa khoang.'); return mrbTay(b, pa); }
      if (act === 'bo-mrb') { const bat = !b.mrb; doiBo(o => { if (o.mrb) delete o.mrb; else o.mrb = 600; }); return setStatus(bat ? 'Đã thêm khoang máy rửa bát 60 (hốc 610 không thùng — hai thành hốc là hồi tủ kề) kề tủ chậu, phía xa bếp — phía đó hết chỗ thì đứng giữa chậu và bếp. Cỡ hốc / cao máy [CĐ] — đối chiếu máy khách mua. ↶ Lùi để bỏ.' : 'Đã bỏ khoang máy rửa bát. ↶ Lùi để lấy lại.'); }
      if (act === 'bo-giu-tu') {      // (bản 1.38.0) bộ đã vẽ từng tủ: giữ kiểu đó (Cập nhật chỉ sửa tủ đổi, không vẽ lại thành đoạn)
        if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng đổi thân dãy.');
        doiBo(o => { o.than = 'tung_tu'; }, { giuPa: true });
        return setStatus(`Bộ ${boBep.ma} giữ kiểu từng tủ (mỗi khoang một thùng) như đã vẽ — Cập nhật chỉ sửa tủ đổi. Đổi lại ở ⋯ → Thân dãy. ↶ Lùi để bỏ.`);
      }
      if (act === 'bo-giu-treo') {      // (bản 1.37.3) giữ thanh treo cũ cho tủ trên (chuẩn bếp của máy) — bộ đã vẽ khớp lại; đổi lại ở ô Treo tủ của một tủ trên lẻ
        if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng đổi chuẩn.');
        ghiChuanBep(Object.assign({}, docChuanBep(), { treo: 'thanh', ban: Core.VERSION }));
        veBoView();
        return setStatus('Chuẩn bếp của máy này: tủ trên treo bằng thanh treo + vít nở (như bản trước). Muốn lại âm dương: mở một tủ trên lẻ, chọn Treo tủ: Âm dương.');
      }
      if (act === 'bo-giu-dv') {      // (bản 1.39.0) giữ kết cấu hồi xuống sàn cho tủ dưới (chuẩn bếp của máy) — bộ đã vẽ khớp lại; đổi lại ở ô Thân tủ của một tủ dưới lẻ
        if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng đổi chuẩn.');
        const v = b.dataset.v === 'de_van' ? 'de_van' : 'hoi_san';
        ghiChuanBep(Object.assign({}, docChuanBep(), { ket_cau_chan: v, ban: Core.VERSION }));
        veBoView();
        return setStatus(v === 'de_van' ? 'Chuẩn bếp của máy này: tủ dưới khung đế ván (như bộ đã vẽ). Muốn hồi xuống sàn: mở một tủ dưới lẻ, chọn Thân tủ: Hồi xuống sàn (cũ).' : 'Chuẩn bếp của máy này: tủ dưới hồi xuống sàn (như bản trước). Muốn lại khung đế ván: mở một tủ dưới lẻ, chọn Thân tủ: Khung đế ván.');
      }
      if (act === 'bo-giu-cao') {      // (vòng soát 1.37.2) giữ thùng tủ cao 560 cũ cho máy này (chuẩn bếp) — bộ đã vẽ khớp lại; đặt lại Sâu thùng ở tủ cao lẻ để đổi
        if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng đổi chuẩn.');
        const c = Object.assign({}, docChuanBep(), { sau_cao: Core.MAC_DINH_BEP_CU2.sau_cao, ban: Core.VERSION }); ghiChuanBep(c); datBao(baoDoi.filter(k => k !== 'sau_cao'));
        veBoView();
        return setStatus(`Chuẩn bếp của máy này: tủ cao sâu thùng ${hien(Core.MAC_DINH_BEP_CU2.sau_cao)} (như bản trước). Muốn lại 620: mở một tủ cao lẻ, gõ Sâu thùng ${hien(Core.DEFAULT_BEP.sau_cao)}.`);
      }
      if (act === 'bo-da') { if (!pa) return; let csv = ''; try { csv = Core.daDayCSV(boKem(), pa, { nen: nenBo() }); } catch (e) { return setStatus('Chưa kê được đá của dãy: ' + (e && e.message || e)); } return saveFile(`bo_bep_${boBep.ma}_da.csv`, csv, 'text/csv;charset=utf-8', `Đã tải bảng gia công đá của bộ ${boBep.ma} (CSV): từng tấm, mối nối, khoét chậu / bếp.`); }
      if (act === 'bo-them') { boThem = !boThem; const el = $('.bothem'); if (el) el.hidden = !boThem; b.setAttribute('aria-expanded', String(boThem)); return; }
      if (act === 'bo-pa') { if (!r || !r.pa.length) return; boPa = clamp(boPa + (+v || 0), 0, r.pa.length - 1); boChon = null; return veBoView(); }
      if (act === 'bo-canh') { boCanh = +v === 1 ? 1 : 0; return veBoView(); }
      if (act === 'bo-bo-ghim') { boChon = null; return doiBo(o => { o.khoa = {}; }); }
      if (act === 'bo-chia') return chiaBo(v, b, pa);      // (bản 1.37.0) Tự chia ↔ Từng khoang
      if (/^bo-tay-/.test(act)) return tayAct(act, b, r, pa);
      if (/^bo-sua-/.test(act)) { const ten = b.textContent; doiBo(o => { suaBo(act, o, v, r); }); setStatus(`Đã sửa nhanh: ${ten}. ↶ Lùi để bỏ.`); return; }
      if (act === 'kpop-bo-dong') { boChon = null; boTayId = null; boTayTren = false; return veBoView(); }
      const m = pa && boChon ? pa.ds.find(q => q.vt === boChon) : null; if (!m) return;
      if (act === 'kpop-bo-tlk' && m.chuc === 'tl') {      // (bản 1.35) khoang tủ lạnh dương ↔ âm (hở về mặc định của kiểu mới)
        const b0 = Core.chuanBo(boBep), q = tlDauBo(b0, m), t = tlCua(b0, m); if (!t || t.kieu === v) return;
        doiBo(o => thayBo(o, Core.tlBo(o, Object.assign({ kieu: v === 'am' ? 'am' : 'duong' }, q, typeof t.may === 'object' ? { may: t.may } : (Core.LOAI_TB_BEP.tl || []).some(x => x.ma === t.may && x.kieu === 'am') && v !== 'am' ? { may: 'hai_canh_700' } : {}))));
        chonTL(q); return setStatus(`Khoang tủ lạnh ${v === 'am' ? 'âm (hở 5 mỗi hông, tủ cao bao quanh, cánh ốp theo máy)' : 'dương (đứng ngoài, hở 20 mỗi hông)'}. ↶ Lùi để bỏ.`);
      }
      if ((act === 'kpop-bo-loz' || act === 'kpop-bo-vs' || act === 'kpop-bo-lodau') && m.chuc === 'lo') {      // (bản 1.37.2) tủ lò của bộ: kiểu đặt lò / hốc vi sóng / chỗ đứng — một bước ↶ Lùi
        if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng đổi tủ lò.');
        const b0 = Core.chuanBo(boBep), cu = act === 'kpop-bo-loz' ? b0.lo_z : act === 'kpop-bo-vs' ? String(b0.vs) : (b0.lo_dau === 'kia' ? 'kia' : 'cung');
        if (cu === v) { const kb = $(`.bokpop [data-act="${act}"][data-v="${v}"]`); if (kb) kb.focus(); return; }
        doiBo(o => { if (act === 'kpop-bo-loz') o.lo_z = v; else if (act === 'kpop-bo-vs') o.vs = +v; else if (v === 'kia') o.lo_dau = 'kia'; else delete o.lo_dau; }, act === 'kpop-bo-lodau' ? {} : { giuPa: true });
        const p2 = paBo(tinhBo()), m2 = p2 && p2.ds.find(q => q.chuc === 'lo'); boChon = m2 ? m2.vt : null;
        if (m2 && Core.chuanBo(boBep).kieu === 'L') boCanh = m2.canh === 1 ? 1 : 0;      // (vòng soát 1.37.2) "Đầu kia" của chữ L đưa tủ lò sang cạnh kia — mặt đứng theo nó
        veBoView();
        const kb = $(`.bokpop [data-act="${act}"][data-v="${v}"]`); if (kb) kb.focus();
        return setStatus(act === 'kpop-bo-loz' ? (v === 'thap' ? `Tủ lò: lò thấp — cánh dưới, hốc lò đáy ${Core.LO_THAP}, vi sóng trên lò, cánh trên.` : 'Tủ lò: lò ngang mặt đá — 2 ngăn kéo, đợt đỡ lò mặt trên = mặt đá.') + ' ↶ Lùi để bỏ.'
          : act === 'kpop-bo-vs' ? `Tủ lò: ${+v ? 'hốc vi sóng ' + v : 'không hốc vi sóng'}. ↶ Lùi để bỏ.` : `Tủ lò ${v === 'kia' ? 'tách rời — đứng ở đầu kia dãy' : b0.tl ? 'đứng liền tủ lạnh' : 'về đầu dãy cũ'}. ↶ Lùi để bỏ.`);
      }
      if (act === 'kpop-bo-kinh' && m.tang === 'tren') {      // (bản 1.35) chọn khoang cánh kính: chuyển "giá bát" thành danh sách vị trí rồi bật / tắt tủ này
        const b0 = Core.chuanBo(boBep), on = laKinhBo(b0, m);
        const ds = b0.kinh === 'bat' ? pa.ds.filter(q => laKinhBo(b0, q)).map(choKinh) : Array.isArray(b0.kinh) ? b0.kinh.slice() : [];
        const moi = on ? ds.filter(x => !Core.kinhO([x], m)) : ds.concat([choKinh(m)]);
        doiBo(o => { o.kinh = moi.length ? moi : 'khong'; }, { giuPa: true });
        boChon = m.vt; veBoView(); return setStatus(`${m.vt}: ${on ? 'bỏ cánh kính' : 'cánh khung kính'}. ↶ Lùi để bỏ.`);
      }
      if (act === 'kpop-bo-lat' && Core.latNhanBo(m)) {      // (bản 1.36.5) bật / tắt cánh lật cho tủ trên này (theo chỗ, phân biệt tầng trên kịch trần)
        const b0 = Core.chuanBo(boBep), on = Core.latO(b0.lat, m), ds = Array.isArray(b0.lat) ? b0.lat.slice() : [];
        const cho = Object.assign(choKinh(m), m.t2 ? { t2: 1 } : {}), moi = on ? ds.filter(x => !Core.latO([x], m)) : ds.concat([cho]);
        doiBo(o => { if (moi.length) o.lat = moi; else delete o.lat; }, { giuPa: true });
        boChon = m.vt; veBoView(); return setStatus(`${m.vt}: ${on ? 'cánh mở ngang' : 'cánh lật lên (bản lề cạnh trên, 2 tay nâng / cánh)'}. ↶ Lùi để bỏ.`);
      }
      if (act === 'kpop-bo-ghim' || act === 'kpop-bo-doi') {
        const s0 = s0Thung(m), ma = act === 'kpop-bo-doi' ? v : m.ma, khoaCu = Object.keys(boBep.khoa || {}).find(k => { const q = boBep.khoa[k]; return k === m.vt_ghim || (q.canh === m.canh && Math.abs(q.s0 - s0) < 0.5); });
        doiBo(o => { o.khoa = Object.assign({}, o.khoa); if (khoaCu) delete o.khoa[khoaCu]; if (act === 'kpop-bo-doi' || !m.ghim) o.khoa[khoaCu || m.vt] = { ma, s0, canh: m.canh }; });
        const p2 = paBo(tinhBo()), m2 = p2 && p2.ds.find(q => q.ma === ma && q.canh === m.canh && Math.abs(s0Thung(q) - s0) < 0.5);
        boChon = m2 ? m2.vt : null; veBoView();
        return setStatus(act === 'kpop-bo-doi' ? `Đã đổi ${m.vt} thành ${ma} (ghim tại chỗ). ↶ Lùi để bỏ.` : m.ghim ? `Đã bỏ ghim ${m.vt}.` : `Đã ghim ${m.vt} ${m.ma} — chia lại vẫn giữ tủ này. ↶ Lùi để bỏ.`);
      }
      if (act === 'kpop-bo-mo') {
        if (busy) return setStatus('Đang vẽ bộ — chờ xong rồi hẵng mở tủ thành tủ lẻ.');      // (vòng soát 1.34)
        let x = null; try { x = Core.tuBo(Object.assign({}, boBep, { chuan: boChuan() }), pa, { nen: nenBo() }).find(q => q.vt === m.vt); } catch (e) { x = null; }
        if (!x) return setStatus(`Tủ ${m.vt} (${m.ma}) chưa mở được thành tủ lẻ.`);
        Core.roiDay(x.spec);      // (vòng soát 2 — 1.34) tủ lẻ: không còn thuộc dãy — bảng kê in lại dòng Mặt đá (kèm khoét) của nó
        const truoc = chup(), bc = doiLoaiBoCho(x.spec);
        boBep = null; boChon = null; spec = x.spec; noi = null; renderAll(); nho(truoc);
        const dk = doanCuaVt(pa, m.vt);
        return setStatus(`Đã mở tủ ${m.vt} (${m.ma}) của bộ thành tủ bếp lẻ${bc}${dk ? ` — tủ lẻ là thùng riêng hai hồi, còn trong bộ khoang này thuộc thân liền ${dk.vt.join(' + ')} (vách đơn, đáy liền)` : ''}. ↶ Lùi để về bộ bếp.`);
      }
    }
    // kéo chậu / bếp / tủ lạnh trên mặt bằng (giữ con trỏ chỉ khi đã kéo ≥ 4 px — giữ từ lúc bấm thì lần bấm chọn tủ mất đích)
    {
      const bv = $('.bov');
      const svgPt = (g, e) => { const M = g.getScreenCTM(); if (!M) return null; const p = g.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(M.inverse()); return [q.x, q.y]; };
      if (bv) {
        bv.addEventListener('pointerdown', safe(e => { const t = e.target.closest('svg[data-bo="mb"] [data-bo-keo]'); if (!t || e.button) return; boKeo = { t, g: t.ownerSVGElement, vat: t.dataset.boKeo, tli: +(t.dataset.boTli || 0), x: e.clientX, y: e.clientY, id: e.pointerId, dang: false }; }));
        bv.addEventListener('pointermove', safe(e => {
          const k = boKeo; if (!k || e.pointerId !== k.id) return;
          if (!k.dang && Math.hypot(e.clientX - k.x, e.clientY - k.y) >= 4) { k.dang = true; k.p0 = svgPt(k.g, { clientX: k.x, clientY: k.y }); try { k.g.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ } }
          if (k.dang && k.p0) { const p = svgPt(k.g, e); if (p) k.t.setAttribute('transform', `translate(${r0(p[0] - k.p0[0])} ${r0(p[1] - k.p0[1])})`); }
        }));
        const tha = safe(e => {
          const k = boKeo; if (!k || e.pointerId !== k.id) return; boKeo = null;
          if (!k.dang) return;
          boKeoXong = Date.now();
          const p = e.type === 'pointerup' ? svgPt(k.g, e) : null;
          if (!p || !boBep) return veBoView();
          const r = tinhBo(), q = uMB(r.bo, paBo(r), p[0], p[1]);
          // (vòng soát 2 — 1.34) chậu luôn trùm ống thoát: kéo sang cạnh không có ống thì không dời, nói rõ
          if (k.vat === 'chau' && r.bo.ong && q.canh !== undefined && q.canh !== null && q.canh !== r.bo.ong.canh) { veBoView(); return setStatus(`Chậu phải trùm ống thoát (cạnh ${'AB'[r.bo.ong.canh]}) — muốn đặt chậu cạnh ${'AB'[q.canh]} thì xoá ô Ống thoát trước (hoặc gõ ống mới sau khi kéo).`); }
          doiBo(o => { const x = Core.keoBo(o, k.vat, { canh: q.canh, s: k.vat === 'tl' ? q.u : q.s, tl_i: k.tli }); Object.keys(o).forEach(kk => delete o[kk]); Object.assign(o, x); });
          setStatus(`Đã dời ${k.vat === 'chau' ? 'chậu' : k.vat === 'bep' ? 'bếp' : 'tủ lạnh'}${k.vat === 'tl' ? '' : ` — tâm ${hien(Math.round(q.s / 50) * 50)}`}. ↶ Lùi để bỏ.`);
        });
        bv.addEventListener('pointerup', tha); bv.addEventListener('pointercancel', tha);
      }
    }
    /* ---- (bản 1.40.0) KÉO THẢ KHOANG trên mặt đứng + mặt bằng (anh Thanh 28/10/2026: "bổ sung thêm chức năng kéo thả khoang bếp nữa nhé") ----
     * Kéo một khoang thả vào chỗ khác → Core.keoTay (chèn, khoang khác dồn); đang Tự chia thì tự chuyển Từng khoang (phương án đang xem) — MỘT bước ↶ Lùi cho cả hai.
     * Chỉ bắt con trỏ khi đã kéo ≥ 4 px (bấm thường vẫn là chọn khoang); lúc kéo: khoang thành bóng đi theo con trỏ + vạch chỗ thả (svg [data-bo-tha]); thả mới ghi;
     * Esc / pointercancel = huỷ. Khối cao / tủ góc / tủ trên góc: không kéo (con trỏ "không được", báo lời của Core.tayKeoDuoc). Mặt bằng: kéo sang cạnh kia (chữ L);
     * chậu / bếp / tủ lạnh trên mặt bằng ở Tự chia vẫn là Core.keoBo (dời tâm) — khối trên. Ngón tay: pointer events (svg touch-action:none như kéo chậu / bếp — không chặn touchstart: chặn là mất lần chạm để chọn). */
    {
      const bv = $('.bov');
      const svgPt = (g, e) => { const M = g.getScreenCTM(); if (!M) return null; const p = g.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(M.inverse()); return [q.x, q.y]; };
      let kk = null;
      const NS = 'http://www.w3.org/2000/svg';
      // danh sách đích (khoang của phương án Từng khoang trên cạnh + tầng đó, trừ khoang đang kéo) theo trục tủ → chỗ chèn theo s (tâm khoang < s)
      const choTha = (k, e) => {
        const p = svgPt(k.g, e); if (!p) return null;
        let canh = 0, s = p[0];
        if (k.mb) {
          let q = uMB(k.b2, k.p2, p[0], p[1]);
          // (vòng soát 1.40.0) chữ L: ô vuông ở góc nằm chung với hình tủ góc cạnh A — uMB chọn cạnh theo khoảng cách tới tường, thả lên phần ngoài tủ góc A thành
          // "đầu cạnh B" (khoang nhảy cạnh, 3 khoang thành tự chia). Con trỏ nằm trên hình một tủ tầng dưới / cao nào thì theo CẠNH của tủ đó.
          if (k.b2.kieu === 'L') {
            const tr = k.p2.ds.find(m => { if (m.tang === 'tren') return false; const h = hopMB(k.b2, m.canh, m.u0, m.u1, 0, m.tang === 'cao' ? k.Q.Pc : k.Q.F); return p[0] >= h[0] && p[0] <= h[0] + h[2] && p[1] >= h[1] && p[1] <= h[1] + h[3]; });
            if (tr && tr.canh !== q.canh) { const WA = k.b2.canh[0].dai, phai = k.b2.canh[1].re !== 'trai', u = tr.canh === 0 ? (phai ? WA - p[0] : p[0]) : p[1], e = k.p2.canh[tr.canh]; q = { canh: tr.canh, u, s: e && e.lat ? k.b2.canh[tr.canh].dai - u : u }; }
          }
          canh = k.b2.kieu === 'L' ? q.canh : 0; s = q.s;
        }
        else canh = k.b2.kieu === 'L' ? boCanh : 0;
        if (k.d.tang === 'tren' && !Array.isArray((k.b2.tay.canh[canh] || {}).tren)) canh = k.d.canh;      // tủ trên riêng: chỉ hàng trên có danh sách riêng
        const ds = k.p2.ds.filter(m => m.canh === canh && m.id_tay && m.id_tay !== k.d.id && (k.d.tang === 'tren' ? m.tang === 'tren' : m.tang === 'duoi')).sort((a, b) => a.s0 - b.s0);
        const chi_so = ds.filter(m => m.s0 + m.dai / 2 < s).length;
        const sb = ds.length ? (chi_so < ds.length ? ds[chi_so].s0 : ds[ds.length - 1].s0 + ds[ds.length - 1].dai) : s;
        return { canh, tang: k.d.tang, chi_so, sb };
      };
      const veVach = (k, t) => {
        let ln = k.g.querySelector('[data-bo-tha]');
        if (!ln) { ln = document.createElementNS(NS, 'line'); ln.setAttribute('data-bo-tha', '1'); ln.setAttribute('class', 'bo-tha'); k.g.appendChild(ln); }
        let a, b;
        if (k.mb) { const e = k.p2.canh[t.canh], dai = k.b2.canh[t.canh].dai, u = e && e.lat ? dai - t.sb : t.sb, h = hopMB(k.b2, t.canh, u, u, -60, k.Q.F + 60); a = [h[0], h[1]]; b = [h[0] + h[2], h[1] + h[3]]; }
        else { const vb = k.g.viewBox.baseVal; a = [t.sb, vb.y + 20]; b = [t.sb, vb.y + vb.height - 20]; }
        ln.setAttribute('x1', r0(a[0])); ln.setAttribute('y1', r0(a[1])); ln.setAttribute('x2', r0(b[0])); ln.setAttribute('y2', r0(b[1]));
        if (!k.mb && k.b2.kieu === 'L' && t.canh !== boCanh) ln.setAttribute('hidden', ''); else ln.removeAttribute('hidden');
      };
      const thoi = (k, huy) => {
        window.removeEventListener('keydown', k.esc, true);
        try { if (k.bat) k.g.releasePointerCapture(k.id); } catch (err) { /* bỏ qua */ }
        k.g.classList.remove('keo-dang', 'keo-khong');
        if (k.dang) boKeoXong = Date.now();      // lần click sau khi nhả không thành "chọn khoang"
        if (huy && k.bat) { veBoView(); setStatus('Đã thôi kéo khoang.'); }
      };
      if (bv) {
        bv.addEventListener('pointerdown', safe(e => {
          const t = e.target.closest && e.target.closest('svg[data-bo] [data-bo-vt]'); if (!t || e.button || !boBep) return;
          const g = t.ownerSVGElement, mb = g.dataset.bo === 'mb';
          if (mb && t.hasAttribute('data-bo-keo')) return;      // chậu / bếp (Tự chia) / tủ lạnh: dời bằng Core.keoBo
          kk = { t, g, mb, vt: t.dataset.boVt, x: e.clientX, y: e.clientY, id: e.pointerId, dang: false };
        }));
        bv.addEventListener('pointermove', safe(e => {
          const k = kk; if (!k || e.pointerId !== k.id) return;
          // (vòng soát 1.40.0) nút đã nhả mà không thấy pointerup (nhả ngoài bảng trước khi kịp kéo 4 px — chưa bắt con trỏ): thôi kéo, đừng để bóng chạy theo chuột
          if (e.pointerType === 'mouse' && e.buttons === 0) { kk = null; thoi(k, true); return; }
          if (!k.dang) {
            if (Math.hypot(e.clientX - k.x, e.clientY - k.y) < 4) return;
            k.dang = true;
            const r = tinhBo(), pa = paBo(r), bk = boKem();
            k.d = pa ? Core.tayKeoDuoc(bk, pa, k.vt, { nen: nenBo() }) : { ly_do: 'Chưa có phương án — sửa dòng đỏ trước.' };
            if (busy) k.d = { ly_do: 'Đang vẽ bộ — chờ xong rồi hẵng kéo khoang.' };
            if (k.d.ly_do) { k.g.classList.add('keo-khong'); setStatus(k.d.ly_do); return; }
            k.pa = pa; k.bk = bk; k.Q = soHinhBo();
            k.b2 = k.d.chuyen ? Core.chuanBo(Object.assign({}, bk, { chia: 'tay', tay: Core.tayTuPA(bk, pa) })) : r.bo;
            k.p2 = k.d.chuyen ? (Core.xepBep(Object.assign({}, k.b2, { chuan: boChuan() }), { nen: nenBo() }).pa[0] || pa) : pa;
            // khoang kéo = bóng: tủ đó (tủ trên theo mối nối: kéo cả tủ dưới) — mặt đứng: mọi g của khoang + tủ trên theo nó
            const vts = new Set(k.p2.ds.filter(m => m.id_tay === k.d.id || m.id_duoi === k.d.id).map(m => m.vt)); vts.add(k.vt);
            k.bong = [...k.g.querySelectorAll('[data-bo-vt]')].filter(x => vts.has(x.dataset.boVt));
            for (const x of k.bong) x.classList.add('keo');
            k.p0 = svgPt(k.g, { clientX: k.x, clientY: k.y });
            k.esc = ev => { if (ev.key !== 'Escape' || kk !== k) return; ev.preventDefault(); ev.stopPropagation(); kk = null; thoi(k, true); };
            window.addEventListener('keydown', k.esc, true);
            try { k.g.setPointerCapture(e.pointerId); k.bat = true; } catch (err) { k.bat = true; }
            k.g.classList.add('keo-dang');
          }
          if (!k.d || k.d.ly_do || !k.p0) return;
          const p = svgPt(k.g, e); if (!p) return;
          for (const x of k.bong) x.setAttribute('transform', `translate(${r0(p[0] - k.p0[0])} ${k.mb ? r0(p[1] - k.p0[1]) : 0})`);
          const tt = choTha(k, e); if (tt) { k.toi = tt; veVach(k, tt); }
        }));
        const tha = safe(e => {
          const k = kk; if (!k || e.pointerId !== k.id) return; kk = null;
          if (!k.dang) return;
          const huy = e.type !== 'pointerup' || !k.d || k.d.ly_do;
          thoi(k, false);
          if (huy) { if (k.bat) veBoView(); if (k.bat && e.type !== 'pointerup') setStatus('Đã thôi kéo khoang.'); return; }
          const toi = choTha(k, e) || k.toi;
          const ghi = {}, x = toi && Core.keoTay(k.bk, { tu: k.d.id, toi: { canh: toi.canh, tang: toi.tang, chi_so: toi.chi_so }, pa: k.pa, ghi, nen: nenBo() });
          if (!x) { veBoView(); return setStatus(toi && k.p2.canh.length > 1 && toi.canh !== k.d.canh && k.d.tang === 'duoi' ? 'Cạnh chỉ còn một khoang — không kéo sang cạnh kia được.' : 'Thả đúng chỗ cũ — dãy không đổi.'); }
          const cu = mTay(k.p2, k.d.id), ten = cu ? `${cu.vt} ${TEN_TAY[k.d.tang][((timTay(k.b2.tay, k.d.id) || {}).q || {}).kieu] || ''}`.trim() : 'Khoang';
          doiBo(o => { Object.keys(o).forEach(q => delete o[q]); Object.assign(o, x); });
          boTayId = k.d.id; boTayTren = false; if (x.kieu === 'L') boCanh = toi.canh;
          veBoView({ tay: true });
          const moi = mTay(paBo(tinhBo()), k.d.id), nh = (ghi.tu_chia || []).map(id => { const m = mTay(paBo(tinhBo()), id); return m ? m.vt : id; });
          setStatus(`${ghi.chuyen ? 'Đã chuyển sang Từng khoang (từ phương án đang xem) — ' : ''}${ten} → ${moi ? moi.vt : 'chỗ mới'}${toi.canh !== k.d.canh ? ` (cạnh ${'AB'[toi.canh]})` : ''}${nh.length ? `; ${nh.join(', ')} nay tự chia (nhận phần dư)` : ''}. ↶ Lùi để bỏ.`);
        });
        bv.addEventListener('pointerup', tha); bv.addEventListener('pointercancel', tha);
        // (vòng soát 1.40.0) nhả / huỷ ở NGOÀI .bov (chưa bắt con trỏ): window vẫn nghe — tha() bỏ lần thứ hai (kk đã null)
        const thaNgoai = e => { if (kk && e.pointerId === kk.id && !bv.contains(e.target)) tha(e); };
        window.addEventListener('pointerup', thaNgoai, true); window.addEventListener('pointercancel', thaNgoai, true);
      }
    }
    /* ---- (bản 1.34, bước 4 — thiết kế §9) VẼ CẢ BỘ VÀO CHENFENG ----
     * Chỗ đặt: bấm điểm trên bản vẽ (Core.choDiem) → boCho { goc, xoay }; chữ L: rẽ trái / phải theo điểm bấm (ghi vào bộ, một bước ↶ Lùi). Vẽ: Core.datDay → Drv.veDay
     * (mỗi tủ một module; sau MỖI tủ: tự đổ màu, lưu thông số tủ theo mã — Sửa tủ / đổ màu tủ chậu đọc được — và ghi bản ghi bộ NGAY, dừng giữa chừng vẫn biết tủ nào đã có).
     * Bản ghi bộ (khoTu 'bo:<mã bộ>' = { ma, cho, da_ve: [{ vt, id, sig, at, xoay, tang }], tong, dung }) — máy này nhớ; tủ người dùng tự xoá thì bỏ khỏi bản ghi (locBoVe).
     * Vẽ tiếp: tủ đã có giữ nguyên. Cập nhật bộ: Core.doiDay → Drv.capNhatDay (chỉ tủ đổi). Hoàn tác bộ: Drv.xoaDay theo mã tủ — không UNDO. Chọn chỗ mới khi bộ này đã có
     * trên bản vẽ = bộ MỚI (mã B2, B3…) — bộ cũ giữ nguyên. */
    const KHOA_BOVE = ma => 'bo:' + ma;
    function docBoVe(ma) { const l = khoTu.get(KHOA_BOVE(ma)), r = l && l.spec; return r && typeof r === 'object' && Array.isArray(r.da_ve) ? r : null; }
    function luuBoVe(b) { b = b || boVe; if (b) khoTu.save(KHOA_BOVE(b.ma), b); }      // (vòng soát 1.34) lần vẽ / cập nhật đang chạy ghi bản ghi CỦA NÓ (dv), không theo boVe hiện hành
    const tagTren = () => { try { return Drv && Drv.available() ? new Set(Drv.all().filter(Drv.isBoard).map(Drv.tagOf)) : null; } catch (e) { return null; } };
    // tủ người dùng đã tự xoá khỏi bản vẽ: bỏ khỏi bản ghi (bản vẽ khác / đã đóng thì bản ghi rỗng)
    // (vòng soát 3 — 1.34) KHÔNG tủ nào của bộ trên bản vẽ đang mở (bản vẽ khác, bản vẽ chưa nạp xong): không phải bộ của bản vẽ này — bỏ khỏi bảng (boVe = null)
    // nhưng KHÔNG ghi đè bản ghi (bản ghi chỉ khoá theo mã bộ: ghi đè ở đây là bộ thật ở bản vẽ kia mất Hoàn tác / Cập nhật vĩnh viễn)
    function locBoVe(co) {
      if (!boVe) return; co = co || tagTren(); if (!co) return;
      const n = boVe.da_ve.length, con = boVe.da_ve.filter(y => y && co.has(String(y.id)));
      if (con.length === n) return;
      if (!con.length) { boVe = null; return; }
      boVe.da_ve = con; luuBoVe();
    }
    // bản ghi của bộ đang làm (theo mã bộ) + chỗ đặt của nó
    // kiểu của bộ đã vẽ (bản ghi trước vòng soát 2 không ghi kiểu: có tủ cạnh B là chữ L)
    const kieuBoVe = r => (r.kieu === 'L' || r.kieu === 'I' ? r.kieu : r.da_ve.some(y => y && /^B/.test(y.vt)) ? 'L' : 'I');
    // mã bộ còn dùng được cho kiểu `kieu`: bản ghi của mã đó là bộ kiểu kia đã vẽ → mã mới (null = giữ mã)
    function maKhacKieu(ma, kieu) { const r = docBoVe(ma); return r && r.da_ve.length && kieuBoVe(r) !== kieu ? maBoMoi() : null; }
    // phương án khớp bộ đã vẽ nhất (ít tủ phải sửa / bỏ / vẽ mới); chưa vẽ thì phương án 1
    function paTheoDaVe(r) {
      if (!boVeCo() || !r.pa.length || !boVe.cho) return 0;
      let bi = 0, bn = Infinity;
      r.pa.forEach((pa, i) => { let ds = null; try { ds = Core.datDay(boKem(), pa, boVe.cho, { nen: nenBo() }); } catch (e) { ds = null; } if (!ds) return; const v = Core.doiDay(boVe.da_ve, ds), n = v.sua.length + v.doi.length + v.bo.length + v.them.length; if (n < bn) { bn = n; bi = i; } });
      return bi;
    }
    function napBoVe() {
      if (!boBep) { boVe = null; return; }
      if (boVe && boVe.ma === boBep.ma && kieuBoVe(boVe) === boBep.kieu) return;      // (vòng soát 3 — 1.34) ↶ Lùi về bộ kiểu kia cùng mã: không giữ bản ghi khác kiểu
      boVe = docBoVe(boBep.ma); locBoVe();
      if (boVe && kieuBoVe(boVe) !== boBep.kieu) { boVe = null; return; }      // (vòng soát 2 — 1.34) bản ghi của bộ kiểu kia: không phải bộ này
      if (boVe && !boVe.da_ve.length) boVe = null;
      if (boVe && boVe.cho) boCho = clone(boVe.cho);
    }
    const boVeCo = () => !!(boVe && boVe.da_ve.length);
    // (vòng soát 1.34) tủ đã vẽ của bộ còn đúng dãy hiện tại không (Vẽ tiếp chỉ vẽ nốt — tủ đã vẽ ở bố cục cũ thì phải Cập nhật). → '' | mô tả ngắn
    /** (vòng soát 1.37.2) tủ cao của bộ đã vẽ (bản ghi trên bản vẽ đang mở) mang thùng 560 cũ trong khi chuẩn bếp đang khác 560 → mã vị trí của chúng. */
    /** (bản 1.37.3) tủ trên của bộ đã vẽ (bản vẽ đang mở) mang thanh treo cũ trong khi chuẩn bếp đang âm dương → mã vị trí của chúng. */
    function treoCuBo() {
      if (!boVeCo()) return [];
      const c = boChuan(); if ((c.treo || Core.DEFAULT_BEP.treo) === 'thanh') return [];
      return boVe.da_ve.filter(y => { const l = khoTu.get(y.id), sp = l && l.spec; return sp && sp.bep && sp.bep.tang === 'tren' && sp.bep.treo !== 'am_duong'; }).map(y => y.vt);
    }
    /** (bản 1.39.0) tủ dưới / đoạn tủ dưới của bộ đã vẽ (bản vẽ đang mở) dựng hồi xuống sàn trong khi chuẩn bếp đang khung đế ván → mã vị trí của chúng. */
    // (vòng soát 2 — 1.39.0) cả chiều ngược: chuẩn đang hồi xuống sàn mà tủ dưới đã vẽ khung đế ván → { ds, kc: 'de_van' } (kc = kết cấu của các tủ đã vẽ đó)
    function dvCuBo() {
      if (!boVeCo()) return { ds: [], kc: '' };
      const c = boChuan(), cd = c.ket_cau_chan || Core.DEFAULT_BEP.ket_cau_chan, kc = cd === 'hoi_san' ? 'de_van' : 'hoi_san';
      return { kc, ds: boVe.da_ve.filter(y => { const l = khoTu.get(y.id), sp = l && l.spec; return sp && sp.bep && sp.bep.tang === 'duoi' && (kc === 'de_van' ? sp.bep.ket_cau_chan === 'de_van' : sp.bep.ket_cau_chan !== 'de_van'); }).map(y => y.vt) };
    }
    /** (bản 1.38.0) bộ đã vẽ (bản vẽ đang mở) KHÔNG theo thân liền (bản ghi thiếu khoá than = vẽ ở ≤ 1.37.4) mà bộ nay thân liền → số đoạn Cập nhật sẽ vẽ lại (0 = không báo). */
    function thanCuBo(pa) {
      const KH = { n: 0, rieng: [] };
      if (!pa || !boVeCo() || boVe.than === 'lien' || !laThanLien() || !boVe.cho) return KH;
      const k = JSON.stringify([boVe.ma, boVe.cho, boVe.da_ve.map(y => [y.vt, y.sig])]);
      if (boNho && boNho.thanCu && boNho.thanCu.pa === pa && boNho.thanCu.k === k) return boNho.thanCu.r;
      let r = KH;
      // (vòng soát 2 — 1.38.0) kèm TỦ RIÊNG cũng sửa / vẽ lại theo (hồi kề tủ chậu nay ván chống ẩm…) — lời báo trước khi bấm nói đủ
      try { const ds = Core.datDay(boKem(), pa, boVe.cho, { nen: nenBo() }), v = Core.doiDay(boVe.da_ve, ds), giu = new Set(v.giu.map(q => q.vt));
        r = { n: ds.filter(x => x.khoang && !giu.has(x.vt)).length, rieng: v.sua.concat(v.doi).filter(q => !q.x.khoang).map(q => q.vt) }; } catch (e) { r = KH; }
      if (boNho) boNho.thanCu = { pa, k, r };
      return r;
    }
    function tuRiengCu(tc) { return tc && tc.rieng.length ? `, kèm sửa ${tc.rieng.length} tủ riêng ${tc.rieng.slice(0, 6).join(', ')}${tc.rieng.length > 6 ? '…' : ''} (hồi kề tủ chậu ván chống ẩm / tủ đổi khác)` : ''; }
    function caoCuBo() {
      if (!boVeCo() || !Core.MAC_DINH_BEP_CU2) return [];
      const cu = Core.MAC_DINH_BEP_CU2.sau_cao, c = boChuan(), nay = 'sau_cao' in c ? +c.sau_cao : Core.DEFAULT_BEP.sau_cao;
      if (Math.abs(nay - cu) < 0.01) return [];
      return boVe.da_ve.filter(y => { const l = khoTu.get(y.id), sp = l && l.spec; return sp && sp.bep && sp.bep.tang === 'cao' && Math.abs(+sp.sau_thung - cu) < 0.01; }).map(y => y.vt);
    }
    function boLech(pa) {
      if (!boVeCo() || !pa) return '';
      let ds = null; try { ds = Core.datDay(boKem(), pa, boVe.cho, { nen: nenBo() }); } catch (e) { ds = null; }
      if (!ds) return 'chưa tính được chỗ đặt';
      // (vòng soát 3 — 1.34) tủ vẽ chưa trọn (dấu '|chua_tron' của ghiTu) không phải "bộ đã sửa": Vẽ tiếp vẫn vẽ nốt được, Cập nhật (đọc bản ghi gốc) vẽ lại tủ đó
      const dvs = boVe.da_ve.map(y => (/\|chua_tron$/.test(String(y.sig)) ? Object.assign({}, y, { sig: String(y.sig).replace(/\|chua_tron$/, '') }) : y));
      const v = Core.doiDay(dvs, ds), n = v.sua.length + v.doi.length + v.bo.length;
      boLech.tien = { giu: v.giu.length, tong: ds.length };      // (vòng soát 1.38.0) số đơn vị của dãy hiện tại đã có đúng trên bản vẽ — nút Vẽ đếm theo nó khi bản ghi lẫn kiểu
      return n ? `${n} tủ đã vẽ khác dãy hiện tại: ${v.sua.concat(v.doi, v.bo).map(q => q.vt).slice(0, 6).join(', ')}` : '';
    }
    function capBoNut(pa) {
      if (!inCF) return;
      const v = $('[data-act="bo-ve"]'), t = $('[data-act="bo-ve-tiep"]'), c = $('[data-act="bo-cap-nhat"]'), h = $('[data-act="bo-hoan-tac"]'), ch = $('[data-act="bo-cho"]'), tt = $('[data-ui="bo-cho-tt"]');
      if (!v) return;
      if (pa === undefined && boBep) { try { pa = paBo(tinhBo()); } catch (e) { pa = null; } }
      // (bản 1.37.0) phương án mang LỖI (Từng khoang luôn có phương án; tự chia: chỗ cánh lật lỗi) — không vẽ / cập nhật / vẽ tiếp
      const loi = loiBo(pa).length > 0;
      // (bản 1.38.0) thân liền: đếm theo đơn vị vẽ (mỗi đoạn / tủ riêng một module)
      const dd = laThanLien() ? doanBoPa(pa) : [], nDoan = dd.filter(q => !q.rieng).length;
      const n = pa ? (nDoan ? dd.length : pa.ds.length) : 0, co = boVeCo(), thieu = co && boVe.da_ve.length < (boVe.tong || 0);
      v.textContent = co ? `Bộ ${boVe.ma} đã vẽ ${boVe.da_ve.length}/${boVe.tong}` : `Vẽ bộ bếp${n ? ` (${n} ${nDoan ? 'module' : 'tủ'})` : ''}`;
      v.disabled = busy || !pa || loi || !boCho || co;
      v.title = !pa || loi ? 'Bộ còn LỖI (dòng đỏ) — sửa xong mới vẽ được.' : !boCho ? 'Bấm “Chỗ” để chọn chỗ đặt dãy trên bản vẽ trước.' : co ? 'Bộ này đã có trên bản vẽ: sửa rồi bấm Cập nhật; Hoàn tác để bỏ; chọn Chỗ mới để vẽ bộ khác.' : nDoan ? `Vẽ ${n} module vào Chenfeng: ${nDoan} đoạn thân liền (khoang ghép chung đáy / xà, vách đơn) + ${n - nDoan} tủ riêng, đúng chỗ đã chọn` : `Vẽ ${n} tủ vào Chenfeng, mỗi tủ một module, đúng chỗ đã chọn`;
      // (vòng soát 2 — 1.34) bộ đã vẽ đủ cũng so với phương án đang xem: khác thì nói trước khi bấm Cập nhật (nhớ theo phương án — capBoNut gọi luôn)
      const kLech = co ? JSON.stringify([boVe.ma, boVe.cho, boVe.da_ve.map(y => [y.vt, y.sig, y.xoay])]) : '';
      const doi = co && pa ? (boLechNho && boLechNho.pa === pa && boLechNho.k === kLech ? boLechNho.v : (boLechNho = { pa, k: kLech, v: (boLech.tien = null, boLech(pa)), tien: boLech.tien }).v) : '';
      // (vòng soát 1.38.0) bản ghi lẫn đơn vị cũ (Cập nhật dừng giữa chừng: tủ cũ + đoạn mới) — "đã vẽ 19/12" là sai: đếm đơn vị của dãy hiện tại đã đúng trên bản vẽ
      const tien = doi && boLechNho && boLechNho.tien, daN = tien ? `${tien.giu}/${tien.tong} đúng như bảng` : co ? `${boVe.da_ve.length}/${boVe.tong}` : '';
      v.textContent = co ? `Bộ ${boVe.ma} đã vẽ ${daN}` : v.textContent;
      if (t) { t.hidden = !thieu || !!doi; t.disabled = busy || !pa || loi; }
      if (c && !c.dataset.t0) c.dataset.t0 = c.title;
      const tcN = co && pa ? thanCuBo(pa) : { n: 0, rieng: [] }, nThan = tcN.n, rgN = tuRiengCu(tcN);
      if (c) c.title = nThan ? (boVe.da_ve.some(y => y.khoang && y.khoang.length > 1) ? `Bộ đang dở hai kiểu (lần Cập nhật trước dừng) — Cập nhật sẽ vẽ nốt ${nThan} đoạn thân liền (từng đoạn một)${rgN}.` : `Bộ đã vẽ từng tủ — Cập nhật sẽ vẽ lại ${nThan} đoạn thân liền (từng đoạn một)${rgN}; muốn giữ như đã vẽ: “Giữ kiểu từng tủ”.`) : doi ? (thieu ? `Bộ đã sửa sau lần vẽ dừng (${doi}) — bấm Cập nhật để sửa tủ đã vẽ và vẽ nốt.` : `Phương án đang xem khác bộ đã vẽ (${doi}) — bấm Cập nhật để vẽ lại các tủ đó.`) : (c.dataset.t0 || c.title);
      if (c) c.disabled = busy || !co || !pa || loi;
      if (h) h.disabled = busy || !co;
      if (ch) ch.disabled = busy;
      if (tt) tt.textContent = boCho ? `Chỗ đặt: ${boBep && boBep.kieu === 'L' ? 'góc trong' : 'đầu trái'} ${boCho.goc.map(x => hien(Math.round(x))).join(', ')} · hướng ${hien(boCho.xoay)}°${co ? ` · bộ ${boVe.ma} đã vẽ ${daN}` : ''}` : 'Chưa chọn chỗ đặt trên bản vẽ.';
    }
    // mã bộ còn trống trên bản vẽ này (bộ đã vẽ ở bản vẽ khác không giữ chỗ)
    /** (vòng soát 2 — 1.38.0) bộ sắp thành bộ MỚI (mã mới / không có trên bản vẽ): "Giữ kiểu từng tủ" của bộ cũ không theo sang — trả câu báo ('' = bộ không mang khoá). */
    function thoiTungTu() { return boBep && boBep.than === 'tung_tu' ? ' Bộ mới vẽ thân liền theo đoạn (“Giữ kiểu từng tủ” chỉ cho bộ đã vẽ — chọn lại ở ⋯ → Thân dãy nếu cần).' : ''; }
    function maBoMoi() {
      // (vòng soát 3 — 1.34) mã còn bản ghi bộ đã vẽ (dù ở bản vẽ khác) không dùng lại: vẽ bộ mới với mã đó là ghi đè bản ghi của bộ kia
      for (let i = 1; i < 1000; i++) { const m = 'B' + i, r = docBoVe(m); if (!r || !r.da_ve.length) return m; }
      return 'B' + Date.now() % 100000;
    }
    async function chonChoBo() {
      if (!Drv || busy || !boBep || typeof Drv.hoiDiem2 !== 'function') return null;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return null; }
      const L = boBep.kieu === 'L', hoi = L ? ['GÓC TRONG của chữ L (chân tường)', 'một điểm trên tường cạnh A', 'một điểm trên tường cạnh B'] : ['đầu TRÁI của dãy ở chân tường (lưng tủ)', 'một điểm dọc tường về phía đầu phải'];
      const pts = [];
      busy = true; capBoNut(); panel.hidden = true; chip.hidden = false;
      try {
        for (let i = 0; i < hoi.length; i++) {
          chipChu.textContent = `Bộ bếp: bấm ${hoi[i]}… Esc = thôi`;
          const r = await Drv.hoiDiem2(`Một Nhà: bấm ${Drv.khongDau ? Drv.khongDau(hoi[i]) : hoi[i]}:`, i ? { goc: pts[0] } : {});
          if (!r || !r.diem) { pts.length = 0; break; }
          pts.push(r.diem);
        }
      } finally { chip.hidden = true; panel.hidden = false; busy = false; }
      if (pts.length < hoi.length) { capBoNut(); setStatus('Đã huỷ — chưa chọn chỗ.'); return null; }
      const c = Core.choDiem(boBep.kieu, pts);
      if (!c) { capBoNut(); setStatus(L ? 'Hai cạnh bấm chưa vuông góc (hoặc điểm quá gần góc) — bấm lại: góc trong, một điểm trên tường A, một điểm trên tường B.' : 'Hai điểm quá gần nhau — bấm lại: đầu trái dãy, rồi một điểm dọc tường cách xa hơn.'); return null; }
      const ghi = [];
      // bộ này đã có trên bản vẽ: chỗ mới = bộ mới (bộ cũ giữ nguyên, Cập nhật / Hoàn tác vẫn theo bản ghi của nó)
      if (boVeCo()) { const cu = boVe.ma, m = maBoMoi(), tt = thoiTungTu(); boBep = gonBo(Core.chuanBo(Object.assign({}, boBep, { ma: m }, tt ? { than: undefined } : {}))); boVe = null; luuBo(); ghi.push(`Bộ ${cu} đã có trên bản vẽ — đây là bộ mới ${m}.${tt}`); }
      // (vòng soát 1.37.1) góc theo điểm bấm khác bộ: đi chung đường với chip Góc trái / phải (lanGoc — bỏ ghim / tâm / ống…, Từng khoang dựng lại);
      // chỗ đặt ghi SAU bước đó để ↶ Lùi về góc cũ không mang chỗ của góc mới
      if (L && c.re && c.re !== Core.chuanBo(boBep).canh[1].re) {
        let bo = ''; const tay = laTay(); boChon = null; boTayId = null; boTayTren = false;
        doiBo(o => { bo = lanGoc(o, c.re); });
        ghi.push(`Cạnh B rẽ ${c.re === 'trai' ? 'trái' : 'phải'} theo điểm bấm${bo.replace(/^;/, ' —')}${tay ? '; danh sách từng khoang dựng lại' : ''}.`);
        boCho = { goc: c.goc, xoay: c.xoay };
      } else { boCho = { goc: c.goc, xoay: c.xoay }; veBo(true); }
      const b = Core.chuanBo(boBep), lech = c.dai.map((d, i) => (b.canh[i] && Math.abs(d - b.canh[i].dai) > 30 ? `${L ? 'cạnh ' + 'AB'[i] : 'dài'} đo được ≈ ${hien(Math.round(d))} (bảng: ${hien(b.canh[i].dai)})` : '')).filter(Boolean);
      setStatus(`Đã chọn chỗ đặt dãy: ${L ? 'góc trong' : 'đầu trái'} ${c.goc.map(x => hien(Math.round(x))).join(', ')}, hướng ${hien(c.xoay)}°. ${ghi.join(' ')}${lech.length ? ` Lưu ý: ${lech.join('; ')} — điểm thứ hai chỉ cho hướng; dài lấy theo ô Dài.` : ''} Bấm “Vẽ bộ bếp”.`.replace(/\s+/g, ' ').trim());
      capBoNut();
      return clone(boCho);
    }
    const boKem = () => Object.assign({}, boBep, { chuan: boChuan() });
    const tomDung = d => (d.ly_do === 'ban' ? `Chenfeng đang chạy dở một lệnh khác (${d.loi.replace(/^Chenfeng đang chạy dở lệnh /, '').replace(/ — .*/, '')}) — làm xong lệnh đó rồi bấm “Vẽ tiếp”` : d.ly_do === 'may_chu' ? 'Chenfeng còn đang chờ máy chủ — lúc mạng ổn bấm “Vẽ tiếp”' : `tủ ${d.vt} chưa vẽ được: ${String(d.loi || '').slice(0, 160)}`);
    // (vòng soát 2 — 1.34) tủ vẽ xong mà chưa trọn (Drv.vanDeVe): bản ghi mang dấu khác (sig + '|chua_tron', xoay thật) → Cập nhật bộ vẽ lại đúng các tủ đó
    const vanDe = rep => (Drv && typeof Drv.vanDeVe === 'function' ? Drv.vanDeVe(rep) : []);
    const ghiTu = (x, rep) => { const vd = vanDe(rep); return Object.assign({ sig: vd.length ? x.sig + '|chua_tron' : x.sig, at: x.at, xoay: rep && rep.xoay_kq && rep.xoay_kq.ok === false ? 0 : x.xoay, tang: x.tang }, x.khoang ? { khoang: x.khoang.slice() } : {}); };      // (1.38.0) đoạn: các mã vị trí khoang
    const tomVanDe = ds => (ds && ds.length ? ` — ${ds.length} tủ chưa trọn: ${ds.slice(0, 4).map(q => `${q.vt} (${q.tin.join('; ')})`).join(', ')}${ds.length > 4 ? '…' : ''}. Bấm “Cập nhật” để vẽ lại các tủ đó.` : '');
    const tomDoLoi = dl => (dl && dl.loi.length ? ` Dò lỗi sản xuất cả bộ: ${dl.loi.length} mục lỗi — ${dl.loi[0]}${dl.loi.length > 1 ? '…' : ''}` : dl ? ' Dò lỗi sản xuất cả bộ: không có lỗi.' : '');
    /** Vẽ cả bộ (opt.tiep = vẽ nốt các tủ còn thiếu). opt.onTu: lời gọi thêm sau mỗi tủ (phép thử). → tóm tắt kết quả | null */
    async function veBoBep(opt) {
      opt = opt || {};
      if (!Drv || busy || !boBep || typeof Drv.veDay !== 'function') return null;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return null; }
      const r = tinhBo(), pa = paBo(r);
      if (!pa || loiBo(pa).length) { setStatus('Bộ còn LỖI (dòng đỏ) — sửa xong mới vẽ được.'); return null; }
      locBoVe();
      if (opt.tiep && !boVeCo()) opt = Object.assign({}, opt, { tiep: false });      // tủ đã vẽ đều không còn: vẽ lại từ đầu
      if (!opt.tiep && boVeCo()) { setStatus(`Bộ ${boVe.ma} đã có trên bản vẽ — sửa rồi bấm Cập nhật, hoặc Hoàn tác bộ, hoặc chọn Chỗ mới để vẽ bộ khác.`); return null; }
      if (opt.tiep) { const lech = boLech(pa); if (lech) { setStatus(`Bộ ${boVe.ma} đã sửa sau lần vẽ dừng (${lech}) — Vẽ tiếp chỉ vẽ nốt, sẽ để tủ cũ lệch chỗ; bấm Cập nhật để sửa tủ đã vẽ rồi vẽ nốt.`); capBoNut(pa); return { ok: false, lech, xong: 0, tong: boVe.tong, da_ve: boVe.da_ve.length }; } }
      const cho = opt.tiep ? boVe.cho : boCho;
      if (!cho) { setStatus('Bấm “Chỗ” để chọn chỗ đặt dãy trên bản vẽ trước.'); return null; }
      // (vòng soát 3 — 1.34) mã bộ còn bản ghi của bộ đã vẽ ở bản vẽ khác (locBoVe không ghi đè nó nữa): bộ này lấy mã mới — không ghi đè bản ghi kia
      let maDoi = '';
      if (!opt.tiep) { const cu = docBoVe(boBep.ma); if (cu && cu.da_ve.length) { const m = maBoMoi(), tt = thoiTungTu(); maDoi = ` (mã ${boBep.ma} là bộ đã vẽ ở bản vẽ khác — bộ này lấy mã ${m}${tt ? `;${tt.replace(/\.$/, '')}` : ''})`; const maCu = boBep.ma; boBep = gonBo(Core.chuanBo(Object.assign({}, boBep, { ma: m }, tt ? { than: undefined } : {}))); luuBo(); doiMaLui(maCu, m); } }
      let ds = null; try { ds = Core.datDay(boKem(), pa, cho, { nen: nenBo() }); } catch (e) { ds = null; }
      if (!ds || !ds.length) { setStatus('Chưa tính được chỗ đặt các tủ của bộ.'); return null; }
      if (!opt.tiep) boVe = { ma: boBep.ma, kieu: boBep.kieu, than: laThanLien() ? 'lien' : 'tung_tu', cho: clone(cho), da_ve: [], tong: ds.length, dung: null };      // (1.38.0) than: kiểu thân của lần vẽ
      // (vòng soát 1.34) bản ghi CỦA LẦN VẼ NÀY: người dùng đổi món giữa chừng (renderAll → boVe = null) thì các tủ vẽ sau vẫn được ghi vào bộ
      const dv = boVe, daCo = new Set(dv.da_ve.map(y => y.vt)), ids_cu = dv.da_ve.map(y => String(y.id));
      dv.bo = gonBo(boBep);      // (vòng soát 2 — 1.38.0) thông số bộ của lần vẽ: "Sửa tủ đang chọn" trên đoạn mở lại bộ này cả khi bảng đã sang bộ khác (moDoanTu)
      const lam = ds.filter(x => !daCo.has(x.vt));
      dv.tong = ds.length; luuBoVe(dv);
      busy = true; capBoNut(pa); lastRep = null; capKQ();
      let kq;
      try {
        kq = await Drv.veDay(lam.map(x => ({ vt: x.vt, spec: x.spec, at: x.at, xoay: x.xoay, khoang: x.khoang })), { ids_cu, kho: { dai: spec.van.kho_dai, rong: spec.van.kho_rong },
          onStatus: t => setStatus(`Bộ ${dv.ma}: ${t}`),
          onTu: async (i, rep, x) => {
            const y = lam[i];
            if (rep && rep.giai_doan === 'xong' && rep.id) {
              try { rep.do_mau = await tuDoMau(); } catch (e) { /* bỏ qua */ }
              khoTu.save(rep.id, y.spec);
              dv.da_ve.push(Object.assign({ vt: y.vt, id: rep.id }, ghiTu(y, rep))); luuBoVe(dv);
              setStatus(`Bộ ${dv.ma}: đã vẽ ${dv.da_ve.length}/${dv.tong} tủ…`);
            }
            if (typeof opt.onTu === 'function') await opt.onTu(i, rep, x);
          } });
      } catch (e) { kq = { ok: false, tong: lam.length, xong: 0, dung: { i: 0, vt: lam[0].vt, ly_do: 'hong', loi: String(e && e.message || e) }, loi: '' }; }
      busy = false;
      dv.dung = kq.dung ? { vt: kq.dung.vt, ly_do: kq.dung.ly_do } : null; luuBoVe(dv);
      if (!dv.da_ve.length && boVe === dv) boVe = null;
      // (vòng soát 3 — 1.34) tủ chưa trọn (bản ghi mang '|chua_tron') không làm ẩn Vẽ tiếp (boLech bỏ qua dấu đó) — lời báo nêu tủ đó và nói Cập nhật sau khi vẽ nốt
      const chuaTron = dv.da_ve.filter(y => /\|chua_tron$/.test(String(y.sig))).map(y => y.vt), vdVt = new Set((kq.van_de || []).map(q => q.vt)), chuaTronCu = chuaTron.filter(vt => !vdVt.has(vt));
      if (kq.loi) setStatus(kq.loi);
      else if (kq.dung) setStatus(`Đã vẽ ${dv.da_ve.length}/${ds.length} tủ — dừng: ${tomDung(kq.dung)}. Tủ đã vẽ giữ nguyên; bấm “Vẽ tiếp” để vẽ nốt${chuaTron.length ? `; ${chuaTron.length} tủ đã vẽ chưa trọn (${(kq.van_de || []).filter(q => chuaTron.indexOf(q.vt) >= 0).map(q => `${q.vt}: ${q.tin.join('; ')}`).concat(chuaTronCu).slice(0, 4).join(', ')}) — vẽ nốt xong bấm “Cập nhật” để vẽ lại các tủ đó` : ''}.${maDoi ? ` Bộ ${dv.ma}${maDoi}.` : ''}`);
      else setStatus(`Đã vẽ bộ bếp ${dv.ma}${maDoi}: ${(nd => (nd ? `${ds.length} module — ${nd} đoạn thân liền + ${ds.length - nd} tủ riêng` : `${ds.length} tủ, mỗi tủ một module`))(ds.filter(x => x.khoang).length)}${tomVanDe(kq.van_de) || (chuaTronCu.length ? '' : '.')}${chuaTronCu.length ? ` — còn ${chuaTronCu.length} tủ vẽ lần trước chưa trọn: ${chuaTronCu.slice(0, 4).join(', ')}. Bấm “Cập nhật” để vẽ lại các tủ đó.` : ''}${tomDoLoi(kq.do_loi)}`);
      veBoView(); capBoNut();
      return { ok: !!kq.ok, xong: kq.xong, tong: ds.length, da_ve: dv.da_ve.length, van_de: kq.van_de || [], dung: kq.dung ? { i: kq.dung.i, vt: kq.dung.vt, ly_do: kq.dung.ly_do, loi: kq.dung.loi } : null, do_loi: kq.do_loi || null, loi: kq.loi || '' };
    }
    async function capNhatBo() {
      if (!Drv || busy || !boBep || typeof Drv.capNhatDay !== 'function') return null;
      if (!Drv.available()) { setStatus('Không thấy bản vẽ Chenfeng trong trang này.'); return null; }
      locBoVe();
      if (boVe && kieuBoVe(boVe) !== boBep.kieu) { boVe = null; capBoNut(); }      // (vòng soát 3 — 1.34) bản ghi bộ kiểu kia: không bao giờ đem bộ này đè lên (chỗ đặt chữ I là đầu trái, chữ L là góc trong)
      if (!boVeCo()) { setStatus('Bộ này chưa có trên bản vẽ — bấm “Vẽ bộ bếp”.'); capBoNut(); return null; }
      const pa = paBo(tinhBo()); if (!pa || loiBo(pa).length) { setStatus('Bộ còn LỖI (dòng đỏ) — sửa xong mới cập nhật được.'); return null; }
      let ds = null; try { ds = Core.datDay(boKem(), pa, boVe.cho, { nen: nenBo() }); } catch (e) { ds = null; }
      if (!ds) { setStatus('Chưa tính được chỗ đặt các tủ của bộ.'); return null; }
      // (vòng soát 1.40.2) thông số LÚC VẼ = specDaVe(bản lưu, bản đã vẽ) như Sửa tủ đang chọn — bản lưu thô qua lõi mới dựng hình khác lúc vẽ (hốc 1.40.1 mất xà chân
      // ốp, thùng riêng 1.40.0 thành hốc): driver dò / gỡ tủ cũ theo hộp bao đó → tấm cũ nằm ngoài hộp còn sót trên bản vẽ, mang mã tủ
      const specCu = specTuDaVe;
      // (bản 1.38.0) ĐOẠN thân liền mới / dời chỗ: gom các tủ cũ nằm trong đoạn → driver bỏ chúng rồi vẽ đoạn, TỪNG ĐOẠN một (dừng giữa chừng chỉ dở một đoạn).
      // (vòng soát 2 — 1.38.0) kế hoạch là hàm thuần Core.phaCapNhat: tủ cũ CHỒNG HỘP THẬT với đơn vị vẽ ở pha sớm hơn thì bỏ ngay trước pha đó (mã vị trí đánh lại
      // khi chèn / bỏ khoang — gom theo tên để chậu cũ "A6" vào đoạn của kệ "A6" mới trong khi chậu mới A7 đã vẽ ở pha trước: dừng giữa chừng là hai chậu chồng khít)
      const kh = Core.phaCapNhat(boVe.da_ve, ds, specCu), v = kh.v, sua = kh.sua, xoa = kh.xoa, ve = kh.ve, doan = kh.doan;
      const ghiCu = new Map(boVe.da_ve.map(y => [y.vt, y]));
      if (!sua.length && !xoa.length && !ve.length && !doan.length) { setStatus(`Bộ ${boVe.ma} trên bản vẽ đã đúng như bảng — không có tủ nào phải cập nhật.`); return { ok: true, sua: 0, xoa: 0, ve: 0 }; }
      busy = true; capBoNut(pa); lastRep = null; capKQ();
      const dv = boVe, giu = new Set(v.giu.map(q => q.vt));
      dv.bo = gonBo(boBep);      // (vòng soát 2 — 1.38.0) bộ của lần Cập nhật (moDoanTu mở lại từ đây)
      let kq;
      try {
        kq = await Drv.capNhatDay({ xoa, sua: sua.map(q => ({ vt: q.vt, id: q.id, spec: q.spec, specCu: q.specCu, at: q.x.at, xoay: q.x.xoay })), ve: ve.map(x => ({ vt: x.vt, spec: x.spec, at: x.at, xoay: x.xoay })), doan: doan.map(g => ({ vt: g.vt, spec: g.spec, at: g.at, xoay: g.xoay, khoang: g.khoang, xoa: g.xoa })) },
          { ids_cu: dv.da_ve.filter(y => giu.has(y.vt)).map(y => String(y.id)), kho: { dai: spec.van.kho_dai, rong: spec.van.kho_rong }, onStatus: t => setStatus(`Bộ ${dv.ma}: ${t}`),
            onSua: async (vt, rep) => { const q = sua.find(z => z.vt === vt); if (!q || !rep || rep.giai_doan !== 'xong') return; if (!rep.giu_mau) { try { await tuDoMau(); } catch (e) { /* bỏ qua */ } } khoTu.save(q.id, q.spec); const y = dv.da_ve.find(z => z.vt === vt); if (y) Object.assign(y, ghiTu(q.x, rep)); luuBoVe(dv); },
            onTu: async (i, rep) => { const x = ve[i]; if (!rep || rep.giai_doan !== 'xong' || !rep.id) return; try { await tuDoMau(); } catch (e) { /* bỏ qua */ } khoTu.save(rep.id, x.spec); dv.da_ve = dv.da_ve.filter(z => z.vt !== x.vt); dv.da_ve.push(Object.assign({ vt: x.vt, id: rep.id }, ghiTu(x, rep))); luuBoVe(dv); },
            // (bản 1.38.0) đoạn: tủ cũ của đoạn đã bỏ → bỏ khỏi bản ghi NGAY; đoạn vẽ xong → ghi ngay
            onXoaDoan: async (gi) => { const ids = new Set(doan[gi].xoa.map(q => String(q.id))); dv.da_ve = dv.da_ve.filter(z => !ids.has(String(z.id))); luuBoVe(dv); },
            onDoan: async (gi, rep) => { const g = doan[gi]; if (!rep || rep.giai_doan !== 'xong' || !rep.id) return; try { await tuDoMau(); } catch (e) { /* bỏ qua */ } khoTu.save(rep.id, g.spec); dv.da_ve = dv.da_ve.filter(z => z.vt !== g.vt); dv.da_ve.push(Object.assign({ vt: g.vt, id: rep.id }, ghiTu(g.x, rep))); luuBoVe(dv); } });
      } catch (e) { kq = { ok: false, dung: { vt: '', ly_do: 'hong', loi: String(e && e.message || e) }, xoa: { xoa: [], mat: [] }, sua: [], loi: '' }; }
      busy = false;
      const bo_ = new Set(((kq.xoa && kq.xoa.xoa) || []).concat((kq.xoa && kq.xoa.mat) || []));
      const idBo = new Set(xoa.concat(...doan.map(g => g.xoa)).filter(q => bo_.has(q.vt)).map(q => String(q.id)));
      dv.da_ve = dv.da_ve.filter(y => !idBo.has(String(y.id)));      // tủ đã bỏ theo MÃ TỦ (dời chỗ thì bản ghi mới — mã mới — đã thay; vòng soát 2: dấu có thể mang '|chua_tron')
      dv.tong = ds.length; dv.dung = kq.dung ? { vt: kq.dung.vt, ly_do: kq.dung.ly_do } : null;
      if (!kq.dung && !kq.loi) dv.than = laThanLien() ? 'lien' : 'tung_tu';      // (1.38.0) cập nhật trọn: bản ghi theo kiểu thân hiện tại
      luuBoVe(dv);
      const soSua = (kq.sua || []).filter(q => q.giai_doan === 'xong').length;
      if (kq.loi) setStatus(kq.loi);
      // (vòng soát 1.38.0) dừng giữa chừng: tủ cũ đã bỏ mà khoang của nó chưa có đơn vị mới nào thay → nói ra (trên bản vẽ đang có chỗ trống)
      // (vòng soát 2) "trống chỗ" xét theo HỘP THẬT: tủ cũ đã bỏ mà không đơn vị mới đã vẽ nào phủ lên chỗ nó (mã vị trí đánh lại — chậu cũ A6 nay là chậu mới A7);
      //  thiếu thông số (máy khác) thì theo khoang như trước
      else if (kq.dung) { const phu = new Set([].concat(...dv.da_ve.map(y => y.khoang || [y.vt]))), cuIds = new Set([...ghiCu.values()].map(y => String(y.id)));
        const hopMoi = dv.da_ve.filter(y => !cuIds.has(String(y.id))).map(y => Core.hopDonVi({ spec: specCu(y.id), at: y.at, xoay: y.xoay })).filter(Boolean);
        const trong = q => { const y = ghiCu.get(q.vt), h = y && q.spec ? Core.hopDonVi({ spec: q.spec, at: y.at, xoay: y.xoay }) : null; return h ? !hopMoi.some(m => Core.chongDonVi(h, m)) : ((y || {}).khoang || [q.vt]).some(k => !phu.has(k)); };
        const hut = xoa.concat(...doan.map(g => g.xoa)).filter(q => bo_.has(q.vt) && trong(q)).map(q => q.vt);
        setStatus(`Cập nhật bộ ${dv.ma} dừng: ${tomDung(kq.dung)}.${hut.length ? ` Đã bỏ ${hut.length > 1 ? 'các tủ cũ' : 'tủ cũ'} ${hut.join(', ')} mà chưa vẽ lại — trên bản vẽ đang trống chỗ đó; bấm Cập nhật lần nữa để vẽ nốt.` : ' Bấm Cập nhật lần nữa khi sẵn sàng.'}`); }
      else setStatus(`Đã cập nhật bộ ${dv.ma}: ${soSua} tủ cập nhật tại chỗ, ${bo_.size} tủ bỏ, ${(kq.xong || 0) - (kq.doan || 0)} tủ vẽ mới${kq.doan ? `, ${kq.doan} đoạn thân liền vẽ lại` : ''}; ${v.giu.length} tủ giữ nguyên${tomVanDe(kq.van_de) || '.'}${tomDoLoi(kq.do_loi)}`);
      if (!dv.da_ve.length && boVe === dv) boVe = null;
      veBoView();
      return { ok: !!kq.ok, sua: soSua, xoa: bo_.size, ve: kq.xong || 0, doan: kq.doan || 0, giu: v.giu.length, van_de: kq.van_de || [], dung: kq.dung || null };
    }
    async function hoanTacBo() {
      if (!Drv || busy || !boBep || typeof Drv.xoaDay !== 'function') return null;
      locBoVe();
      if (!boVeCo()) { setStatus('Bộ này không còn tủ nào trên bản vẽ.'); boVe = null; capBoNut(); return null; }
      const dv = boVe, ds = dv.da_ve.map(y => ({ vt: y.vt, id: y.id, spec: specTuDaVe(y.id) }));      // (vòng soát 1.40.2) thông số lúc vẽ
      busy = true; capBoNut(); lastRep = null; capKQ();
      let kq; try { kq = await Drv.xoaDay(ds, { onStatus: t => setStatus(`Bộ ${dv.ma}: ${t}`) }); } catch (e) { kq = { ok: false, xoa: [], mat: [], con: ds.map(x => x.vt), loi: String(e && e.message || e) }; }
      busy = false;
      const bo_ = new Set(kq.xoa.concat(kq.mat)); dv.da_ve = dv.da_ve.filter(y => !bo_.has(y.vt)); luuBoVe(dv);
      if (kq.ok && !dv.da_ve.length) { if (boVe === dv) boVe = null; setStatus(`Đã bỏ bộ bếp ${dv.ma} khỏi bản vẽ (${kq.xoa.length} tủ, tìm theo mã tủ) — việc khác trên bản vẽ giữ nguyên.`); }
      else setStatus(`Hoàn tác bộ ${dv.ma} dừng: ${kq.loi || 'chưa xoá hết'} — còn ${dv.da_ve.length} tủ trên bản vẽ. Bấm Hoàn tác lần nữa khi sẵn sàng.`);
      veBoView();
      return { ok: !!kq.ok, xoa: kq.xoa.length, con: dv.da_ve.length };
    }
    function renderAll(giuBo) {
      if (!giuBo) { boBep = null; boChon = null; boCho = null; boVe = null; tapCu = null; treoCuNho = false; dvCuNho = false; }      // (1.34) thông số mới thay cả món (mẫu, file, Sửa tủ, khung phòng) = thôi bộ bếp
      sel = null; hist = []; nhich = null; capNut();
      capLoai();
      $$('[data-k]').forEach(i => { if (i.closest('.settings')) return; i.value = fmt(getP(spec, i.dataset.k)); });
      renderBays(); renderSettings(); rebuild();
    }
    (inCF ? document.documentElement : document.body).appendChild(host);
    renderAll();
    if (coMau) { veO(); veGan(); veDung(); }
    if (Ph) renderPhong();
    if (daLuu.doi.length) setStatus(daLuu.doi.join(' '));
    // phông chữ tải xong có thể làm thanh sửa đổi chiều cao → tính lại cỡ hình một lần
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(safe(() => { if (model && !panel.hidden) paintView(); })).catch(() => {}); } catch (e) { /* bỏ qua */ }

    return { host, open, close, toggle: () => (panel.hidden ? open() : close()), getSpec: () => clone(spec), setSpec: s => { spec = Core.normalize(s); renderAll(); return clone(spec); },
      // (1.34) bộ bếp: đọc / đặt bộ, kết quả chia (phương án đang xem)
      getBoCho: () => (boCho ? clone(boCho) : null), setBoCho: c => { if (!boBep || !c || !Array.isArray(c.goc)) return null; boCho = { goc: c.goc.slice(0, 3).map(Number), xoay: Number(c.xoay) || 0 }; capBoNut(); return clone(boCho); },
      getBoVe: () => (boVe ? clone(boVe) : null), veBo: o => veBoBep(o), chonChoBo: () => chonChoBo(),
      getBo: () => (boBep ? clone(boBep) : null), setBo: o => { if (!boBep) return null; boBep = gonBo(Core.chuanBo(o)); boPa = 0; boChon = null; luuBo(); veBo(true); return clone(boBep); },
      getBoKq: () => { if (!boBep) return null; const r = tinhBo(), p = paBo(r); return { i: p ? clamp(boPa, 0, r.pa.length - 1) : 0, pa: clone(r.pa), loi_chung: r.loi_chung.slice() }; }, getModel: () => model, draw, switchTab, rebuild: () => rebuild(), pick: () => pick(), getBoDoan: () => { if (!boBep) return null; const p = paBo(tinhBo()); return p ? clone(doanBoPa(p)) : []; },
      // thẻ Phòng — cũng là chỗ để app hiện trạng (sx.motnha.vn) nối vào sau: đặt phòng, thêm ảnh
      getPhong: () => (Ph ? Ph.chuanHoa(phong) : null), setPhong: p => { if (!Ph) return null; const o = Ph.docMa(p); if (!o) return null; phongKhac(); o.id = phong.id; phong = o; selTuong = 0; selKhung = -1; gocKhac.clear(); phongStore.save(); renderPhong(); return Ph.chuanHoa(phong); },
      // (bản 1.36) công trình đang mở: đọc / thay cả công trình, chọn phòng, vẽ cả nhà
      getNha: () => { if (!Ph || !nha) return null; dongBoNha(); return chepNha(); },
      setNha: c => { if (!Ph) return null; const x = Ph.docNha(c); if (!x) return null; dongGhep(); x.id = nha.id; nha = Ph.datNha(x).ct; phong = nha.phong.find(q => q.id === nha.chon) || nha.phong[0]; selTuong = 0; selKhung = -1; gocKhac.clear(); phongStore.save(); renderPhong(); return chepNha(); },
      chonPhong: id => { chonPhong(id); return phong ? phong.id : null; }, veNha: () => vePhongNha(), vePhong: () => vePhong(false),
      moPhoi, vePhoi,
      themAnh: files => themAnh(files), moKhung, veKhung, chuanHoa,
      // phòng đã đo (bản 1.24): nhịp tự hỏi lại máy chủ — phép thử chỉnh cho nhanh
      datDo: o => { if (o && Number(o.lap) >= 100) { DO.lap = Number(o.lap); doVao(); } return { lap: DO.lap }; } };
  }

  /* ---- khởi động ---- */
  const API = root.MNCF = root.MNCF || {};
  Object.assign(API, { version: Core.VERSION, core: Core, driver: Drv, app: null,
    build: s => Core.build(s === undefined && API.app ? API.app.getSpec() : s),
    draw: (s, opt) => Drv.draw(s === undefined && API.app ? API.app.getSpec() : s, opt),
    open: () => API.app && API.app.open(), close: () => API.app && API.app.close(),
    phong: { lay: () => API.app && API.app.getPhong(), dat: p => API.app && API.app.setPhong(p), themAnh: f => API.app && API.app.themAnh(f), core: Ph,
      nha: () => API.app && API.app.getNha(), datNha: c => API.app && API.app.setNha(c), chon: id => API.app && API.app.chonPhong(id) } });

  function boot() {
    if (API.app || root.__MNCF_BOOTING__) return; root.__MNCF_BOOTING__ = true;
    const page = document.documentElement.hasAttribute('data-mncf-page');
    if (page) { try { API.app = App('page'); } catch (e) { document.body.textContent = 'Lỗi khởi động: ' + (e && e.message || e); } return; }
    if (!/(^|\.)cfcad\.(cn|com)$/.test(location.hostname) || /^\/help/.test(location.pathname)) return;
    const tryMount = () => { if (API.app) return true; try { if (Drv && Drv.available()) { API.app = App('panel'); return true; } } catch (e) { try { console.warn('[Một Nhà · Vẽ tủ] không khởi động được bảng:', e); } catch (e2) { /* bỏ qua */ } return true; } return false; };
    if (!tryMount()) { const iv = setInterval(() => { if (tryMount()) clearInterval(iv); }, 1500); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(typeof self !== 'undefined' ? self : this);
