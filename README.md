# Một Nhà · Vẽ tủ vào Chenfeng

Tiện ích Chrome cho [Chenfeng WebCAD](https://cfcad.cn): nhập thông số tủ, kéo chia đợt trên hình, đặt ngăn kéo / suốt treo → bảng tự dựng tủ vào bản vẽ Chenfeng theo chuẩn kết cấu xưởng Một Nhà, Chenfeng tự khoan lỗ. Cần có tài khoản Chenfeng; tiện ích chỉ chạy trên trang `cfcad.cn` và trang sản xuất của Chenfeng (`sc.leye.site` — tab mở ra khi tách đơn), không gửi dữ liệu đi đâu. Riêng khi xưởng tự nối bảng với trang đo hiện trạng của mình (bản 1.24, xem dưới) thì bảng **đọc** danh sách phòng đã đo từ địa chỉ máy chủ mà chính người dùng dán vào — chỉ đọc, không gửi gì lên.

## Cài (mỗi máy một lần)

1. Tải **[mn-chenfeng-tien-ich.zip](https://github.com/thanhmotnha/mn-chenfeng/raw/main/tai-ve/mn-chenfeng-tien-ich.zip)**, giải nén ra một thư mục cố định (vd `D:\MOTNHA\mn-chenfeng`).
2. Chrome → `chrome://extensions` → bật **Developer mode** → **Load unpacked** → chọn thư mục vừa giải nén.
3. Mở https://cfcad.cn, đăng nhập, mở bản vẽ → nút **Một Nhà · Vẽ tủ** ở góc dưới bên phải.

**Máy đã cài bản trước 1.22** — cài lại một lần để có trợ lý ở trang sản xuất: tải zip mới ở trên, giải nén **đè** lên thư mục cũ → `chrome://extensions` → bấm nút tải lại (⟳) trên thẻ tiện ích → F5 trang Chenfeng. Thẻ **Hướng dẫn → Cập nhật tự động** của bảng ghi rõ máy đang có trợ lý hay chưa.

Dùng Tampermonkey thay cho tiện ích: cài [mn-chenfeng.user.js](https://raw.githubusercontent.com/thanhmotnha/mn-chenfeng/main/dist/mn-chenfeng.user.js) (Tampermonkey tự cập nhật theo lịch của nó). Bản này chỉ có bảng vẽ tủ, không có trợ lý ở trang sản xuất.

## Thư viện thẻ hình (bản 1.36.4)

- Đầu thẻ Tủ là hàng nhóm **Tủ áo · Táp · Giường · Vách · Bếp**. Bấm một nhóm → hiện các thẻ mẫu, mỗi thẻ có hình nhỏ; **bấm thẻ là dùng luôn** (Chuẩn xưởng giữ nguyên, ↶ Lùi để lấy lại món đang làm). Bấm lại nhóm đang mở để gập. Nhóm Táp chỉ có một mẫu: bấm là ra táp, kiểu A – E chọn ở khối Kiểu táp.
- Tủ mặc định mới (3000 × 2800): khoang 1 và 3 hai tầng treo, khoang 2 hai ngăn kéo + treo dài; thân dưới 2150, thân trên 600. Mẫu tủ áo không còn khoang "đợt đều" — khoang đó để trống, tự thêm đợt / suốt trên hình; **+ Thêm khoang** cũng ra khoang trống.

## Tủ bếp (bản 1.33)

- Ô **Thư viện** có thêm 3 nhóm **Bếp · tủ dưới / tủ trên / tủ cao**. Mỗi tủ bếp là một module riêng: vẽ từng tủ, đặt bằng Chuột hoặc gõ toạ độ (nút Tường / Hình ẩn).
- **Chuẩn mặc định** (sửa ở ô Tủ bếp, bảng nhớ trên máy):
  - Tủ dưới: mặt đá cao 850, đá 20, chân 100, sâu thùng 560, đá đưa ra 20. Hồi xuống sàn, xà chân lùi 50 (vẽ được bằng lệnh của Chenfeng).
  - Tủ trên: cao 800, sâu 350, đáy cách mặt đá 700 (đặt ở cao độ 1550). Có thanh treo bắt vít nở — hậu 6,5 không giữ được tủ đầy bát.
  - Tủ cao (tủ kho): 2350 × 560.
- **Tủ chậu, tủ bếp nấu 800 / 900:** thay nóc bằng 2 thanh giằng; tủ chậu bỏ hậu, kê nhôm lót đáy. Chọn chậu / bếp (hoặc gõ số theo model), bảng kiểm chậu, bếp có lọt tủ không; không lọt thì báo đỏ và có nút **Chuyển tủ 900 / 1000**.
- **Tủ hút mùi:** máy âm 700 trong tủ 800 (máy 900 cần tủ 950, hoặc dùng hút mùi kính để ô trống). Bảng kiểm khoảng mặt bếp → đáy máy: bếp từ ≥ 650, gas ≥ 700.
- **Phụ kiện chỉ Higold + Eurogold:** giá xoong nồi / bát đĩa 600–900, gia vị 150–400, thùng gạo 300, thùng rác 300 / 400, giá bát tủ trên (cố định / nâng hạ), tủ đồ khô 400 / 450 / 600. Bảng kiểm lọt lòng của khoang (cỡ tủ − 2 × dày ván) nằm trong dải hãng nhận (cỡ − 38 … cỡ − 32); rổ chỉ có cỡ cố định, khoang lẻ không lắp được.
- **Bảng kê:** thêm "Phụ kiện bếp" (ghi hãng, mã) và "Gia công đá" (đá không phải tấm ván, không vào bảng cắt).
- **Xưởng xem lại các số mặc định** (cao mặt đá, chân, lùi xà chân, cao / sâu / khoảng cách tủ trên, cách treo). Số phụ kiện lấy từ trang hãng / đại lý, chưa có catalogue gốc.
- Chưa có (bản sau): tự xếp cả dãy bếp chữ I theo chiều dài tường, máy rửa bát / lò / khoang tủ lạnh, hút mùi loại kéo, cánh lật, tay nắm Gola, chân nhựa + len suốt dãy; bếp chữ L / U với tủ góc.

## Thư viện: táp, giường, vách đầu giường (bản 1.32)

- **Thư viện** ở thẻ Tủ chia nhóm: Tủ áo · Táp · Giường · Vách · Bếp. Bấm nhóm rồi bấm thẻ mẫu (bản 1.36.4: thẻ có hình, bấm là dùng). Không ưng thì bấm ↶ Lùi, bảng trả lại cái đang làm.
- **Táp đầu giường** (5 mẫu, rộng 450 – 600): là tủ 1 khoang không cánh, ngăn kéo trùm (mẫu ngăn kéo của Chenfeng). Vẽ như tủ.
- **Giường** (7 mẫu): thường 1m2 / 1m6 / 1m8, bay 1m6 / 1m8, có ngăn kéo 1m6 / 1m8. Gõ cỡ nệm ở ô Giường là rộng / dài phủ bì tự tính. Kết cấu:
  - Đầu giường chạy suốt bề ngang, sát tường, xuống tận sàn.
  - Đuôi và hai hông ghép 2 lớp ván. Mặt trên hông cao 300 (giường bay / ngăn kéo: 350).
  - Hông kẹp giữa đầu và đuôi, bắt **bát giường** để tháo lắp (không khoan cam).
  - Gầm có vách ngăn cách nhau ≤ 600. Lòng rộng hơn 1000 thì thêm đà giữa 2 lớp.
  - Phản chia 2 tấm, mối nối nằm trên đà. Mặt phản thấp hơn mặt hông 40.
  - Giường bay: thân đặt trên khung đế lùi vào 150, cao 120, có dòng LED hắt gầm. Một vách ngăn gầm đứng ngay trên đế trước. Khung đế ráp cam; thân giường bắt ke góc + vít xuống đế.
  - Giường ngăn kéo: mỗi bên 2 ngăn, mặt ngăn kéo phẳng mặt hông. Hộp làm bằng ván, chạy ray bi giữa 2 vách ngăn gầm. Trên nóc hộp có thanh đỡ phản để phản không võng. Phản lún sâu / ván dày thì thanh hông trên tự cao lên (thò dưới phản ≥ 20).
- **Vách đầu giường** (4 mẫu, cao 1200 / kịch trần 2400, đứng từ sàn): tấm ốp chia ô rộng ≤ 800, khe 5 để nẹp U inox. Tấm ốp bắn lên khung xương ván 80:
  - Xương dọc ở hai mép, dưới mỗi mối nối ô, và cách nhau ≤ 600.
  - Xương ngang ở trên, dưới và giữa.
  - Khung bắt vào tường bằng vít nở.
- **Đặt giường / vách:** bấm nút **Chuột** (điểm đầu ở chân tường, điểm thứ hai chỉ cho hướng chạy dọc tường, rồi 1 điểm phía trước nếu bảng hỏi) hoặc gõ toạ độ ở hàng nút ⋯. Giường / vách giữ kích thước của nó, lưng sát tường; đặt xong mà đổi nệm dài / dày ván thì lưng vẫn sát tường.
  - Nút Tường / Hình ẩn khi đang mở giường / vách: hai nút đó dựng khung cho tủ (sâu ≤ 1200, cao theo trần).
  - Khung ở thẻ Phòng là chỗ đặt tủ: mở khung khi đang làm giường / vách thì bảng đổi sang tủ áo. Táp chỉ giữ ngăn kéo của nó khi chỗ đặt cỡ táp (cao ≤ 1000, rộng ≤ 1200); khung tủ áo thì cũng đổi sang tủ áo.
  - Đổi loại sản phẩm (ô Thư viện hay mở file) thì bảng bỏ chỗ đặt và tủ đang nối của món trước; đổi giữa các mẫu táp khác sâu cũng bỏ chỗ đặt.
  - Từ táp / giường / vách quay về tủ áo: phào, chân, sâu, khấu cột về mặc định của tủ; Chuẩn xưởng (phụ trợ phào, cách nối phào, cách vẽ, khe hở cột) giữ nguyên.
- **Vẽ vào Chenfeng:** Chenfeng chưa có lệnh dựng giường / vách, nên bảng nhập tấm rồi gom cả sản phẩm thành **một module**.
  - Ở ô *Thông số* của Chenfeng sửa được: giường thì rộng, dài phủ bì, cao đầu giường; vách thì rộng, cao (bề dày khoá).
  - Một vài trường hợp module khoá kích thước (chỉ đổi ở bảng): giường ngăn kéo có sâu hộp sát đà giữa (Rộng), vách kịch khổ ván 2440 (Cao).
  - Vách: ô hẹp quá so với bản xương thì bảng báo đỏ kèm số ô tối đa; không xương ngang vụn dưới 50.
  - Vách chia xương dư sẵn: kéo module to thêm tới 240 trong Chenfeng xương vẫn cách ≤ 600. Kéo nhiều hơn thì bấm Sửa rồi gõ lại Rộng / Cao ở bảng để chia lại xương.
  - Giường bay lùi đế quá 300 (hay đế hẹp hơn nửa thân giường) thì bảng cảnh báo dễ lật.
  - Tấm rộng hơn khổ 1220 (đầu / đuôi / hông giường, phản, đà) mang vân ngang như hậu rộng của tủ — cắt dọc theo chiều dài khổ ván.
  - Cập nhật giường / vách đã vẽ (đổi nệm dài, dày ván…): lưng vẫn sát tường, chân giường dời ra / vào.
  - Như tủ: Sửa tủ đang chọn, Cập nhật, bảng kê (có dòng phụ kiện: bát giường, ray, LED, nẹp, vít nở), phiếu tự kiểm, đổ màu, xuất ván.
  - Mẫu giường / vách đầu giường chèn từ thẻ Kho mẫu không bị phủ thêm hậu (nhận theo danh từ chính của tên: "Giường hộc kéo", "抽屉床" là giường; "Táp / Bàn đầu giường", "床头柜" là tủ — vẫn phủ hậu).
- **Xưởng xem lại các số mặc định** (cao thành, phản lún, khe nệm, đế giường bay, sâu ngăn kéo 500, khe ray 13) ở ô Giường. Các số này tra theo cách làm phổ biến của xưởng gỗ công nghiệp VN, chưa đo ở xưởng mình.
- Thân giường (đầu, đuôi, hông, vách ngăn gầm, đà, phản) và vách đầu giường ráp bằng bát giường / vít / ke / vít nở: bảng **không khoan cam** các tấm đó (chỉ khung đế giường bay khoan cam). Lỗ bát giường, lỗ ray, lỗ vít nở xưởng khoan theo phụ kiện thật.

## Bản vá 1.31.1 (soát lỗi bản 1.30 – 1.31)

- **Bản lề:** tránh cả đáy, nóc (cánh thấp ở thân trên); cánh thấp không nhồi quá số bản lề lọt chỗ; khe giữa hai đợt còn lọt chén thì bản lề giữ chỗ hoặc dời vào đó; cánh thấp có đợt không còn hai đế bản lề chồng nhau (bảng dàn lại cho cách nhau đủ 45), chỗ trống vừa đúng 2 bản lề cũng xếp được, hết báo oan "không đủ chỗ" khi đợt gõ số lẻ; "cách đầu cánh" gõ 0 hay âm không đưa chén ra ngoài cánh. Bật khoét chén thì tủ vẽ bằng cách nhập tấm (lệnh cánh của Chenfeng không nhận lỗ chén của bảng) và có báo.
- **Thêm vách cho vừa khổ ván:** tủ có sẵn kéo rộng nhiều (vd 4 cánh 2000 kéo 4000) nay chia tới khi hết lỗi; không chia khi việc chia không gỡ được gì, làm khoang / cánh quá hẹp, hay dời chỗ treo ra trước cột; tủ nông (đã có cảnh báo "khoang treo chỉ sâu") hay tủ khấu cột (đã có cảnh báo "hộp che cột") vẫn chia được — cảnh báo cũ của chính khoang đó lặp ở hai nửa, hay cùng cây cột nay nằm sau khoang khác, không tính là hỏng thêm; còn chia mà làm một khoang treo đang tốt lấn vào vùng cột thì không chia; đếm cả tấm vượt khổ theo chiều cao; dòng báo nói tủ thành / còn mấy thùng. Đáy / nóc / đế liền thùng dài hơn khổ thì có dòng nhắc riêng (hiện cả khi không thêm vách được): "Rộng tối đa một thùng" đang 0 thì bảo đặt số đó, đang số lớn thì bảo giảm.
- **Khung mặt hộc kéo:** thanh ngang giữa để keo + đinh khi cả hai đầu tì nẹp; khoang không cánh / 1 cánh thì thanh cao 50 (mối nối ngắn hơn 60, không khoan cam được) ghi "bắt vít / chốt gỗ", thanh từ 60 trở lên khoan cam; bảng kê tách dòng theo cách bắt. Ô Khung mặt thành ô chọn. Tủ có ngăn kéo âm vẽ ở bản trước 1.31 khi bấm Sửa / Cập nhật được dựng lại đúng hộc kéo cũ (hết báo oan "thiếu 4 tấm") và có dòng báo — thông số đó cũng là thông số của tủ vẽ sau khi Bỏ nối; muốn khung mặt: *Chuẩn xưởng → Ngăn kéo âm → Khung mặt*. Tủ cũ không có ngăn kéo âm thì không đụng tới ô Khung mặt.
- **Phủ hồi:** rãnh hậu soi rãnh đúng chỗ trên đáy / nóc liền và nằm gọn trong hồi; khung đế khép kín khi vách sẵn có làm vách khấu (thêm đế dọc; hai cột hai bên một vách thì một đế dọc, không còn hai tấm chồng nhau), không còn đoạn đế vụn; thẻ Phòng báo ống chờ sàn trúng vách đứng trên đáy (cả tủ không chân).
- **Đo bọc hồi:** không đo khi Chenfeng đang mở một hộp thoại (nói tên hộp — trước đây bảng có thể bấm OK hộ hộp của anh), còn chạy dở lệnh trước, hay đang chờ máy chủ cho một lệnh của anh (bảng thấy Chenfeng không nhận lệnh thì dừng, không hoàn tác / huỷ gì của anh). Chờ Chenfeng dựng tấm tới 45 giây (lượt chưa ra tấm thì không tính); quá hạn mà Chenfeng còn chờ máy chủ thì bảng canh thêm 3 phút (các nút vẽ khoá trong lúc đó): lệnh xong mới trả lại lựa chọn của anh rồi tự xoá thùng thử; anh đã chạy lệnh khác hay đang chọn tấm trong Chenfeng lúc đó thì bảng không chen vào, chỉ báo còn mấy tấm thử để xoá tay. Lệnh hỏng còn để hộp mở thì bảng đóng hộp rồi mới hoàn tác. Báo rõ nếu còn tấm thử chưa hoàn tác (đếm tấm, không đếm lỗ), trả lại hướng nhìn sau khi đo.

## Khung mặt hộc kéo; nóc, đáy phủ hồi (lựa chọn); đo lệnh bọc hồi (bản 1.31)

- **Khung mặt hộc kéo âm** (theo ảnh mẫu của anh, mặc định): hai nẹp đứng hai bên, thanh ngang cao 50 phẳng mặt ngăn kéo. Thanh trên sát dưới đợt, chạy suốt bề ngang khoang; thanh giữa nằm giữa các mặt. Mặt ngăn kéo lọt trong ô, khe 2 quanh mặt. Không còn xà ẩn sau khe. Ô thấp mà nhiều ngăn có thể không còn đủ chỗ (mỗi thanh chiếm 50): bảng báo đỏ, bớt ngăn hoặc nới ô. Muốn kiểu cũ: *Chuẩn xưởng → Ngăn kéo âm → Khung mặt = 0*.
- **Nóc, đáy phủ hồi** (*Chuẩn xưởng → Thùng → Kết cấu nóc, đáy*): nóc và đáy liền cả thùng, phủ lên đầu hồi; hồi và vách kẹp giữa. Thân có chân thì đáy nằm trên khung đế của từng thùng (2 đế hông suốt sâu, đế trước + đế sau kẹp giữa); chân trước bắt vít vào đế trước. Kiểu này hiện vẽ bằng cách nhập tấm, nên **mặc định vẫn là kết cấu cũ** (vẽ bằng lệnh gốc) cho tới khi bảng vẽ được phủ hồi bằng lệnh của Chenfeng.
- **Đo lệnh nóc, đáy bọc hồi** (*⚙ → Hướng dẫn → Đo bọc hồi*, chỉ trong Chenfeng): bảng vẽ thử một thùng nhỏ ở chỗ trống bằng lệnh hồi + lệnh nóc đáy, 3 lượt (bọc hồi · bọc hồi có chân trước / sau · trùm ra 2 bên), ghi lại tấm Chenfeng dựng, rồi hoàn tác hết. Tải về tệp `chenfeng-boc-hoi-<ngày>.txt` — gửi tệp đó cho Claude để làm phủ hồi bằng lệnh gốc.

## Nút "Thêm vách cho vừa khổ ván" (bản 1.30.1)

- Chọn tủ có sẵn rồi kéo rộng ra (vd tủ 4 cánh 2000 đặt rộng 2600) làm khoang rộng 1280, tấm hậu rộng hơn khổ 1220 nên bảng báo đỏ và khoá nút Vẽ. Nay dưới các dòng đỏ đó có nút **Thêm vách cho vừa khổ ván**: bảng tách đôi khoang rộng nhất đang có tấm vượt khổ, lặp tới khi hết. Mỗi khoang mới giữ số cánh, đợt, ngăn kéo / suốt treo của khoang cũ. Không ưng thì bấm ↶ Lùi.
- Khoang gõ số rộng cố định thì bảng không đụng. Tấm vượt khổ theo chiều cao (thân cao hơn 2440) không sửa bằng nút này.

## Bản lề Kolity K53 / Imundex thép, số bản lề theo tiêu chuẩn (bản 1.30, 1.30.1)

- **Chuẩn xưởng → Cánh → Loại bản lề:** Kolity K53 (mặc định) hoặc Imundex thép 105° của An Cường, hoặc "Tự gõ số". Chọn loại thì chén Ø35, sâu chén và tâm chén cách mép cánh lấy theo loại (K53: sâu 12, cánh dày 15–25; Imundex thép: sâu 11,5, cánh dày 14–22; tâm chén cách mép 21,5 cho cả hai). Cánh dày ngoài khoảng của loại đang chọn thì bảng cảnh báo.
- **Số bản lề mỗi cánh** theo chiều cao cánh: đến 900 là 2, đến 1600 là 3, đến 2000 là 4, cao hơn là 5; cánh rộng hơn 600 thêm 1. Bản lề trên / dưới cách đầu cánh 100 (đổi ở Chuẩn xưởng), các bản lề giữa chia đều. Bản lề tự tránh đợt cố định (đế bản lề trên hồi sẽ cấn đợt, tâm bản lề cách mặt đợt ít nhất 25) rồi chia đều lại. Vùng hộc kéo âm có vách đệm 5 cm không cấn bản lề nên bản lề không dời vì hộc kéo.
- Vị trí bản lề hiện thành vòng tròn trên cánh ở hình đứng; bảng kê ghi số bản lề mỗi cánh, phần phụ kiện có tổng số bản lề theo loại. Khoét chén vào cánh khi vẽ vẫn là lựa chọn thử nghiệm (tắt sẵn). Chọn "hậu soi rãnh" ở Chuẩn xưởng nay ra dày 6,5 (trước đó vẫn còn đặt 5).
- **Chưa đo:** khoảng cách mép cánh tới mép chén (K) của cả hai hãng chưa có tài liệu chính hãng, bảng đang lấy 4. Xưởng khoan thử một cánh rồi báo lại số đúng.

## Hậu 6,5; mã tủ không còn dính vào tên tấm (bản 1.29.2)

- **Hậu dày 6,5** là mặc định cho cả hậu phủ sau lẫn hậu soi rãnh (xưởng chỉ có ván mỏng 6,5, không có 6 hay 5). Thông số đang lưu để đúng mặc định cũ (6 hoặc 5) thì bảng tự đổi sang 6,5 và báo một dòng; số gõ tay thì giữ. Đáy hộp ngăn kéo là tham số của mẫu Chenfeng — bấm *Chuẩn xưởng → Ngăn kéo → Dò kho mẫu*, dòng báo nay kể tên + giá trị từng tham số của mỗi mẫu; gửi dòng đó để chốt tham số dày đáy rồi bảng ghi đè 6,5 cho mọi loại.
- **Trang sản xuất của Chenfeng nối nội dung ghi chú vào tên tấm** ("K1-TĐáy29A99WHS", khó chọn). Mã tủ mà bảng gắn vào tấm (để chọn 1 tấm là tìm lại cả tủ) nay nằm ở *tên* ghi chú ("MNCF 29A99WHS"), nội dung để trống — tên tấm trên trang sản xuất và tem sạch trở lại với tủ vẽ từ bản này; tủ vẽ bản cũ vẫn tìm lại được (bảng đọc cả hai dạng), bấm *Cập nhật tủ* là chuyển sang dạng mới.

## Phối vách tivi, vách đầu giường (bản 1.44.0)

- Thẻ **Phối vách** mở màn hình riêng: chọn vách tivi / đầu giường và một kiểu dựng sẵn, gõ rộng × cao, hình 3D hiện ngay. Bấm từng mảng ở dải dưới để đổi loại (gỗ phẳng, nền sáng, vân đá viền đèn, lam, bọc nỉ, vòm, kệ mở có đèn, **tủ cánh kính**, tủ cánh kín), gõ bề rộng hoặc để tự chia, kéo thả đổi chỗ, thêm, xoá.
- **Vẽ vào Chenfeng:** đứng nhìn vào tường, bấm đầu **trái** của vách trên mép tường rồi bấm một điểm bên **phải**. Vách tự xoay theo tường, lưng nằm đúng mép tường. *Hoàn tác* ở thẻ Kết quả bỏ cả vách.
- Dày ván, khổ ván, kiểu khoan lấy theo Chuẩn xưởng. Tấm ốp và xương không khoan lỗ; tủ trong vách khoan như tủ thường.
- **Chưa có trên tấm, xưởng tự lo:** cánh khung nhôm kính (đặt ngoài, có kích thước trong thẻ Kết quả) và lỗ bản lề của nó, rãnh đèn LED, ke treo kệ tivi.
- **Bản 1.46.2 (phát hành riêng 28/12/2026) và 1.49.5, hết treo khi mở:** trước đó bấm Phối vách có thể làm Chrome đứng, vì vân đá được vẽ bằng cách làm mờ từng nét một. Máy có card đồ hoạ rảnh thì mất chừng một giây; lúc Chrome phải vẽ bằng phần mềm thì đứng từ 18 giây tới 4 phút. Nay vẽ hết nét rồi làm mờ một lần, mở dưới một giây ở cả hai trường hợp.
- **Số tạm đặt, chưa hỏi xưởng [CĐ]:** tủ sâu 350, kệ tivi sâu 400, tủ dưới cao 700, nỉ cao 1150, lam nhô 40.

## Rãnh đèn dưới nóc và đợt (bản 1.49.3)

- **Chọn ở đâu:** thẻ Tủ → khối **Rãnh đèn** → tích **Soi rãnh đèn LED dưới nóc và đợt**. Năm ô: **Soi ở** (nóc và đợt, chỉ nóc, chỉ đợt), **Cách mép trước** (mặc định 25), **Hai đầu rãnh** (chạy suốt tấm, hoặc dừng trước đầu tấm 30), **Rộng rãnh** (mặc định 12, từ 6 tới 30), **Sâu rãnh** (mặc định 8, bảng giữ lại ít nhất 6 mm thịt ván).
- **Bảng tự làm gì:** soi một rãnh ở **mặt dưới** nóc và từng đợt cố định, chạy theo chiều ngang tấm. Rãnh đi theo tấm vào Chenfeng như một tạo hình (造型), máy CNC soi theo bản vẽ. Bảng cắt ghi "soi rãnh đèn …" trên từng tấm; phụ kiện thêm thanh LED (tổng chiều dài) và một nguồn.
- **Rãnh và lỗ cam:** Chenfeng gặp rãnh **chạm** chén cam thì bỏ luôn cam đó mà không báo. Cam nằm cách hai đầu mặt chạm 50, chén Ø12, nên rãnh chạy suốt chỉ được nằm hẳn phía trước cam trước (cách mép trước tới 29 với rãnh rộng 12) hoặc hẳn phía sau cam sau. Trùng thì bảng tự cho rãnh **dừng trước mỗi đầu tấm 30** và ghi chú lý do. Vẽ xong bảng đếm lại: tấm nào thiếu rãnh hoặc mất cam thì báo.
- **Tấm không soi (có ghi chú):** đợt ngay trên hộc ngăn kéo, tấm có tấm khác tì ngay dưới chỗ rãnh (nóc phủ hồi thì rãnh ngắt ở chỗ hồi, vách), ô bên dưới thấp hơn 200, tấm nghiêng, tấm bo cong, tấm khấu cột.
- **Tủ cao:** cam của nóc ở mặt trên, rãnh ở mặt dưới, nên tấm nóc phải gia công hai mặt. Bảng nhắc việc này; chọn **Chỉ đợt** nếu xưởng không muốn lật tấm.
- **Đã thử trên Chenfeng thật 27/12/2026** bằng cách đưa dữ liệu tấm vào: rãnh lên đúng mặt dưới, đúng chỗ, sâu 8, bán kính dao 3. Rãnh 29…41 và 59…71 giữ đủ 4 cam; rãnh 32…44, 34…46, 44…56, 56…68 chạy suốt thì mỗi đầu mất cam trước; rãnh dừng trước đầu tấm 30 thì đủ cam. Cam ở mặt kia mà đáy rãnh ăn tới cũng bị bỏ. Bấm nút Vẽ thì mới kiểm trên trang giả lập.
- **Tủ bếp (bản 1.49.4, 1.49.5):** tủ bếp và tủ thường dùng chung một bộ số rãnh đèn (rộng 12, sâu 8, cách mép trước 25). Lời ghi rãnh LED dưới đáy tủ trên đổi từ cách mép trước 40 về **25**. Dải 40 … 52 cũ trùng chén cam trước (44 … 56); soi suốt theo lời ghi đó là cắt vào lỗ cam. Tủ bếp vẫn chỉ ghi lời trên tấm đáy và dòng phụ kiện, chưa đưa rãnh vào bản vẽ.
- **Chưa làm:** rãnh dọc trên hồi và vách, đèn chữ L ở góc, rãnh đèn tủ bếp vẽ thẳng vào tấm, lỗ luồn dây (khoan khi lắp).
- **Số tạm đặt, chưa hỏi xưởng [CĐ]:** rãnh 12 × 8, cách mép trước 25, dừng trước đầu tấm 30, hở cam 3, ô thấp nhất 200, đoạn rãnh ngắn nhất 150, LED 10 W/m.

## Tủ có kệ bo cong (bản 1.49.2)

- **Chọn ở đâu:** Thư viện → nhóm **Kệ bo cong** (tủ áo 2 cánh 1100 + kệ 350, tủ áo 4 cánh 2000 + kệ 350, mỗi cỡ có bản kệ trái và kệ phải), hoặc tích **Kệ hở bo cong ở đầu tủ** trong khối Kệ bo cong rồi chọn **Kệ ở bên**, **Rộng kệ** (200 tới 600), **Bán kính bo** (mặc định 150), **Chân kệ** (cong theo kệ, hoặc thẳng lùi vào).
- **Bảng tự làm gì:** kệ nằm trong ô Rộng của tủ, thay cho phào đứng bên đó. Đáy, nóc và các đợt kệ là tấm nằm **bo một góc trước phía ngoài**, khoan cam vào hồi và vào tấm hậu kệ (ván thùng). Đợt kệ bảng tự chia đều; cao độ nào trùng đợt hay đế bản lề ở mặt trong tấm hồi thì đổi số ô, không được nữa thì dời đợt, có ghi chú.
- **Chân cong:** một dải cao bằng chân tủ, uốn theo mép đáy kệ. Vẽ trong Chenfeng là hình cong; bảng cắt lấy **phôi thẳng** (dài theo đường tim, dư 20). Vẽ xong bảng tự ghi ba ô kích thước tách đơn của tấm; ghi không được thì nhắc điền tay. Bán kính trong nhỏ hơn 60 thì đổi sang hai tấm chân thẳng.
- **Lỗ thông trên hồi:** đáy và nóc kệ ngang đáy và nóc thùng, nên cam phía trước của hai bên trùng trục trên tấm hồi và hai lỗ mồi gặp nhau thành lỗ thông. Bảng ghi chú số lỗ đó; dùng ốc liên kết hai đầu, hoặc bật dời lỗ thông trong cấu hình khoan của Chenfeng.
- **Vẽ vào Chenfeng:** bằng cách nhập tấm. Đã thử trên Chenfeng thật 27/12/2026 bằng cách đưa dữ liệu tấm vào (phần kệ của bản trái, cả tủ 29 tấm của bản phải): đủ tấm đúng hộp bao, cung đúng góc và đúng bán kính, chân cong không lỗ, phiếu dò lỗi 0 lỗi, ghi được ba ô kích thước tách đơn. Bấm nút Vẽ thì mới kiểm trên trang giả lập.
- **Chưa làm:** cánh cong, bo cong cả hai đầu tủ, kệ bo cong đi cùng gầm cầu thang hoặc đợt nghiêng, dán cạnh đoạn cong (dán tay).
- **Số tạm đặt, chưa hỏi xưởng [CĐ]:** kệ rộng 350, bo R150, ô kệ khoảng 400, phôi chân dư 20, bán kính uốn nhỏ nhất 60, so le lỗ hai mặt hồi 32.

## Tủ giày đợt nghiêng (bản 1.49.1)

- **Chọn ở đâu:** Thư viện → nhóm **Tủ giày** (ba mẫu sâu 350: 800 × 1200, 1200 × 1200, 1000 × 2000), hoặc tích **Tủ giày: đợt nằm nghiêng** trong khối Tủ giày của thẻ Tủ rồi gõ **Góc nghiêng** (mặc định 15°, tối đa 30°, gõ 0 là đợt phẳng) và **Nẹp chặn cao** (mặc định 30, gõ 0 là không làm nẹp).
- **Bảng tự làm gì:** mọi đợt của khoang không có ngăn kéo, suốt treo đều nằm nghiêng, **mép trước thấp**. Cao độ đợt gõ ở bảng khoang là mép trước, mặt dưới của đợt; đầu sau cao hơn. Tấm đợt cắt chẵn mm, mép sau sát hậu. Cạnh trước mỗi đợt có một **nẹp chặn giày** áp mặt vào cạnh đợt, mép dưới bằng mặt dưới đợt, nhô cao hơn mặt đợt đúng số đã gõ; đỉnh nẹp vừa chạm mặt trước thùng, không lấn ra cánh.
- **Liên kết:** đợt nghiêng **bắt vít qua hồi / vách** vào hai đầu đợt, **không khoan cam**; nẹp bắt vít từ mặt nẹp vào cạnh đợt. Bảng kê ghi rõ hai việc này. Bản lề tự né vùng nẹp và đầu trước của đợt.
- **Khoang có ngăn kéo hoặc suốt treo:** đợt vẫn phẳng, khoan cam như thường, bảng ghi chú khoang nào.
- **Báo lỗi:** hai đợt quá sát (khe lọt giày giữa đỉnh nẹp và đợt trên dưới 60), đầu sau của đợt chạm nóc, thùng quá nông (tấm đợt dưới 150).
- **Nhắc so le:** hai đợt nghiêng ở hai bên một vách mà gần cùng cao độ thì vít bắt qua vách của đợt này bị đầu đợt kia che. Bảng cảnh báo và nói phải so le ít nhất bao nhiêu (18 mm với góc 15°), hoặc bắt vít xiên từ trong khoang. Ba mẫu trong thư viện đã đặt so le sẵn.
- **Vẽ vào Chenfeng:** bằng cách nhập tấm. Đã thử trên Chenfeng thật 27/12/2026 bằng cách đưa dữ liệu tấm của mẫu 800 × 1200 vào (37 tấm, 9 đợt nghiêng, 9 nẹp): đúng từng hộp bao, Chenfeng tự khoan cam cho thùng, không lỗ nào ở đợt và nẹp, phiếu dò lỗi 0 lỗi. Bấm nút Vẽ thì mới kiểm trên trang giả lập (đủ tấm, đúng chỗ, soát bằng hình thật), chưa bấm trên Chenfeng thật.
- **Module trong Chenfeng:** Rộng / Sâu / Cao **chỉ để xem**. Muốn đổi cỡ thì sửa trong bảng rồi bấm Cập nhật.
- **Chưa làm:** tủ có khấu cột (đợt để phẳng, có ghi chú), tủ gầm cầu thang có đợt nghiêng, đợt nghiêng mép trước cao, đợt kéo ra được. Bảng chưa ghi vị trí lỗ vít trên hồi; thợ vạch theo góc nghiêng.
- **Số tạm đặt, chưa hỏi xưởng [CĐ]:** khe lọt giày tối thiểu 60, tấm đợt nông nhất 150, tim vít cách mặt đợt bên kia vách ít nhất 8, bản lề né thêm phần đợt trong 80 tính từ mép trước hồi; cỡ và số đợt của ba mẫu.

## Tủ gầm cầu thang (bản 1.49.0)

- **Chọn ở đâu:** Thư viện → nhóm **Gầm cầu thang** (bốn mẫu: 2000 × 1300 và 3000 × 2400 kín tới sàn, mỗi mẫu hai chiều dốc), hoặc tích **Tủ gầm cầu thang** trong khối Gầm cầu thang của thẻ Tủ rồi gõ **Cao đầu thấp** và chọn **Đầu cao ở bên** trái / phải. Đầu cao lấy ô Cao phủ bì.
- **Bảng tự làm gì:** dựng tủ một thân rồi cắt theo đường dốc. Hồi, vách cắt ngắn (cắt phẳng). Cánh, hậu, phào cắt xiên cạnh trên (CNC cắt theo đường bao). **Nóc dốc** là tấm thẳng nằm nghiêng, đặt lên đầu hồi / vách, **bắt vít, không khoan cam**; tủ tách nhiều thùng thì mỗi thùng một tấm nối trên hồi đôi, tấm còn dài hơn khổ ván thì nối thêm trên vách.
- **Phần nhọn:** phào bên thấp là **tấm bù** hình tam giác hoặc hình thang. Đầu thấp của thùng phải cao hơn chân ít nhất 200; thấp hơn thì bảng báo lỗi và gợi ý tăng Cao đầu thấp hoặc nới tấm bù.
- **Chỗ cấn dốc:** đợt cấn dốc thì bỏ và báo (kèm cao độ tối đa của khoang đó); suốt treo mất chỗ treo thì bỏ và báo; ngăn kéo cấn dốc là lỗi, phải hạ xuống hoặc chuyển sang khoang cao. Cánh có cạnh bản lề ngắn hơn 130: khoang một cánh tự đổi bản lề sang cạnh cao, khoang hai cánh thì bỏ cánh phía thấp và báo.
- **Vẽ vào Chenfeng:** bằng cách nhập tấm (lệnh gốc không vẽ được tấm cắt xiên và tấm nằm nghiêng). Đã thử trên Chenfeng thật 26/12/2026 bằng cách đưa dữ liệu tấm vào: tủ 2000 × 1300 (24 tấm) và mẫu 3000 × 2400 kín tới sàn (35 tấm, nóc dốc hai tấm, tấm bù tam giác) đúng từng hộp bao, Chenfeng tự khoan cam, không lỗ nào của nóc dốc, phiếu dò lỗi 0 lỗi (tấm nằm nghiêng thì phiếu ghi rõ là không kiểm được va chạm). Bấm nút Vẽ thì mới kiểm trên trang giả lập (đủ tấm, đúng chỗ, hoàn tác sạch), chưa bấm trên Chenfeng thật.
- **Module trong Chenfeng:** Rộng / Sâu / Cao của module **chỉ để xem**, không kéo giãn được: đổi một số là đổi độ dốc, mọi tấm xiên phải tính lại. Muốn đổi cỡ thì sửa trong bảng rồi bấm Cập nhật.
- **Hình đứng:** nét đứt chỉ chiều mở cánh bám theo đa giác của cánh, không vẽ tới góc hộp bao.
- **Soát sau khi vẽ:** nóc dốc nằm nghiêng nên hộp bao của nó trùm lên hồi, vách bên dưới. Bảng xét chỗ đè nhau của tấm nghiêng bằng hình thật; đặt sát (chạm tới 0,05) không tính là đè.
- **Chưa làm:** tủ gầm cầu thang có khấu cột, hậu lọt lòng hoặc soi rãnh, tủ hai thân, táp và tủ bếp có dốc. Cánh xiên chưa khoét chén bản lề theo cạnh xiên (bản lề chỉ đặt trên cạnh đứng).
- **Số tạm đặt, chưa hỏi xưởng [CĐ]:** đầu thấp của thùng cao hơn chân ít nhất 200; cạnh bản lề ngắn nhất 130; dốc không quá 60°; tấm đứng còn dưới 60 thì bỏ.

## Mọi tấm khoan Cam12; đọc lõi Chenfeng kiểu đóng gói mới (bản 1.47.0)

- **Kiểu khoan:** thùng, chân, phào, nẹp đều khoan **Cam12** (cam lỗ 12, không chốt gỗ). Trước đây thùng để Cam3Tp. Máy đang lưu chuẩn xưởng với thùng Cam3Tp thì lần mở đầu tự đổi sang Cam12 và báo một dòng; tên kiểu khoan tự gõ thì giữ. Đổi lại ở **Chuẩn xưởng → Kiểu khoan**.
- Tủ **đã vẽ** trước bản này giữ đúng kiểu khoan lúc vẽ, bấm Cập nhật không tự đổi.
- **Thăm dò lõi** (cuối thẻ Hướng dẫn) thấy lại sổ lệnh: Chenfeng đã đổi cách đóng gói mã từ bản 20261222, bảng đọc thêm các mô-đun trang đã nạp. Chỉ đọc.
- **Tạo tấm trực tiếp** (`MNCFDriver.taoTam`, chưa gắn vào nút nào): gọi thẳng hàm tạo tấm của Chenfeng, cả lô trong một lệnh, một bước hoàn tác, Chenfeng tự khoan. Chỉ tấm chữ nhật; tấm không co giãn theo mẫu. Không tìm được hàm của Chenfeng thì từ chối, nơi gọi vẽ theo cách cũ.

## Chân tủ lùi 1 thân ván (bản 1.46.1)

- Tủ áo, tủ thường: chân trước nằm **giữa hai hồi** của từng khoang, mặt trước **lùi 1 thân ván (17,5) so với mặt cánh**, tức ngang mép hồi. Trước đây là một tấm phủ ngang mặt cánh.
- Đổi ở **Chuẩn xưởng → Chân**: kiểu chân và số lùi thêm. Tủ bếp, táp giữ cách làm chân riêng.
- Tủ **đã vẽ** trước bản này mở ra vẫn giữ chân cũ; muốn đổi thì chọn kiểu mới rồi bấm Cập nhật.

## Kho mẫu cất sẵn trong máy, phân loại từng mẫu (bản 1.45.0)

- Mỗi mẫu được xếp vào **một loại** theo tên (Tủ áo, Tủ tivi, Tủ giày, Bếp, Vách ốp, Cánh, Phụ kiện…), gom trên cả kho; số bên cạnh nút là số mẫu. Mẫu tên không rõ nằm ở **Chưa xếp loại**.
- Xếp sai thì bấm mẫu → đổi ở ô **Loại**, hoặc bấm **Cả thư mục … vào loại này**. Bảng nhớ trong máy đó; thư mục trên Chenfeng giữ nguyên.
- Lần đầu mở thẻ **Kho mẫu**, bảng kéo ngầm cả kho (tên, kích thước, ảnh nhỏ) về trình duyệt. Từ đó F5 xong bấm nhóm nào ra ngay nhóm đó, máy chủ Chenfeng chậm hay đứt vẫn xem được.
- Bảng tự đọc lại mẫu mới ở phía sau; cần ngay thì bấm **Cập nhật** ở cuối thẻ.
- Lúc **vẽ** mẫu, Chenfeng vẫn tải nội dung mẫu từ máy chủ của họ, để luôn đúng bản mới nhất. Bản cất nằm riêng ở từng máy, không gửi đi đâu.

## Vách ốp, chi tiết cong từ kho Chenfeng (bản 1.43.0)

- Thẻ **Kho mẫu** có thêm nút **Vách ốp** (vách tivi, đầu giường, ốp tường) và **Chi tiết cong**: bảng tìm khắp các thư mục theo tên, tiếng Việt lẫn tiếng Trung. Gõ thêm ở ô *Tìm theo tên* để lọc tiếp ("tivi", "đầu giường").
- Mẫu mỏng tới 80 là vách ốp nên không bị phủ thêm hậu chuẩn xưởng.
- Tự vẽ tấm cong trong Chenfeng: gõ lệnh `DAA` (圆弧板). Khai *dày để lại* và *rộng rãnh* theo dao của xưởng: sâu rãnh = dày ván − dày để lại.

## Kho mẫu gọn hơn; thăm dò lõi Chenfeng (bản 1.29.1)

- **Thẻ Kho mẫu:** ô *Thư mục* chia ba nhóm **Tủ / Phụ kiện / Khác** theo tên thư mục (bản lề, tay nắm, ray, chân, đèn, khoá… là phụ kiện). Thư mục **không có mẫu** (kể cả thư mục con) tự ẩn: sau khi đọc cây thư mục, bảng đếm ngầm số mẫu từng thư mục (chỉ đọc, mỗi thư mục một lần hỏi) rồi dọn danh sách một lần. Thư mục đang mở luôn hiện.
- **⚙ → Hướng dẫn → Thăm dò lõi:** gom mã nguồn các lệnh vẽ tấm của Chenfeng (chỉ đọc — không có bản vẽ, không có tài khoản) thành tệp `chenfeng-loi-<ngày>.txt` tải về máy. Gửi tệp đó cho Claude để bước sau bảng gọi thẳng vào lõi Chenfeng thay vì giả bấm hộp và rê chuột (máy của Claude không vào được cfcad.cn).

## Chenfeng giao diện tiếng Việt; giữ sẵn kết nối tới máy chủ Chenfeng (bản 1.29)

- **Sửa lỗi: bấm Vẽ rồi bấm điểm, Chenfeng mở hộp "Hông tủ trái/phải" rồi đứng đó, bảng biến mất.** Bảng tìm nút xác nhận của hộp theo chữ "OK / 确定", nên với giao diện Chenfeng tiếng Việt ("Xác nhận") bảng không thấy hộp. Nay bảng nhận cả chữ Trung, Anh, Việt và nhận theo màu nút.
- Lúc chờ bấm điểm, dòng nhắc trên cùng có nút **Thôi** — bấm là bỏ lời nhắc, bảng mở lại (như phím Esc).

- Máy chủ dữ liệu của Chenfeng ở Trung Quốc; đường từ Việt Nam sang **rớt gói từng đợt** (nặng nhất khoảng 19 – 22 giờ). Để im vài giây là máy chủ đóng kết nối, lần gọi sau phải mở lại — trên đường đang rớt gói, mở lại có khi mất thêm 1 – 3 giây, đúng lúc Chenfeng tải hộp ngăn kéo / suốt treo.
- Nay trong lúc bảng đang vẽ tủ, cập nhật tủ, vẽ phòng hay dựng mẫu kho, hễ đường tới máy chủ im quá 2 giây thì bảng hỏi máy chủ một câu chỉ đọc cho kết nối còn mở. Chenfeng đang tự gọi máy chủ thì bảng không hỏi chen. Vẽ xong thì thôi.
- **⚙ → Đo mạng** nay kèm một dòng về các lần *chính Chenfeng* gọi máy chủ từ lúc mở trang (gọi bằng gì, giao thức, mẫu tải thường mất bao lâu, lâu nhất bao lâu). Vẽ vài tủ có ngăn kéo rồi bấm Đo mạng, chụp dòng đó gửi lại: đó là số đo để làm bước sau — *bảng tự gửi lại khi rớt gói* (chưa có).
- Đổi đường mạng (nhà mạng khác, 4G, VPN) rồi bấm Đo mạng để so — vẫn là cách rẻ nhất.

## Sửa ngay trên hình, hình 3D; nẹp che kín hộc ngăn kéo; tủ mới không mang khấu cột cũ (bản 1.28)

- **Bấm phào trên hình** để sửa bề rộng, *Bỏ phào*, hoặc *Cả 3 phào* cùng một số. Mép chưa có phào có dải **+ phào** nét đứt ngay ngoài mép, bấm vào để thêm. Rộng / cao phủ bì giữ nguyên, thùng tự hẹp lại hoặc rộng ra theo phào.
- **Bấm cột** trên hình *nhìn từ trên xuống* → **Bỏ cột này** (tủ thôi khoét quanh cột), hoặc *Bỏ hết* khi có nhiều cột. Phím Delete cũng bỏ được phào / cột đang chọn; **↶ Lùi** lấy lại.
- **Hình 3D**: nút **3D** trên hình. Kéo trên hình (hoặc phím mũi tên) để xoay; bấm phào / cột trên hình 3D vẫn sửa được. Bấm lại nút để về hình đứng.
- **Ngăn kéo âm sau cánh: nẹp che kín.** Nẹp hai bên hộc kéo rộng ra bằng khoảng đệm (50) và che luôn cạnh trước của vách đệm; vách đệm lùi ra sau nẹp. Mặt trước chỉ còn: cạnh hồi · nẹp · khe · mặt ngăn kéo — không còn lộ cạnh ván. Tắt nẹp ở Chuẩn xưởng → Ngăn kéo thì vách đệm ra lại ngang mặt ngăn kéo như cũ.
- **Khấu cột là của chỗ đặt.** Đặt tủ bằng chuột ở chỗ không có cột thì bỏ khấu cột của lần đặt trước; *Tủ có sẵn → Dùng* (khi không giữ chỗ đặt nào) cho tủ không khấu; vẽ xong đúng chỗ đặt hoặc *Bỏ hình* thì ô *Đặt tại toạ độ* do bảng tự điền cũng bỏ chọn — lần Vẽ sau không dựng chồng lên chỗ cũ.
- **Bảng gọn hơn.** Thẻ Tủ: hình tủ to hơn; bấm một ô trên hình hiện hàng nút *Trống · NK âm · NK trùm · Suốt*; ô chọn *Tủ có sẵn* + nút *Dùng* thay cho khung mẫu tủ và nút *Về tủ mẫu* (↶ Lùi lấy lại tủ đang làm). Ghi chú kiểm tra gom vào nút **✓ Tự kiểm** trên hình (đỏ khi có chỗ cần xem). Đang nối với tủ trên bản vẽ thì nút xanh là **Cập nhật tủ**, *Thôi sửa* nằm cạnh.
- **Thẻ Kết quả:** chân bảng là việc làm tiếp — *Hoàn tác · Dò lỗi · Vừa màn · 3D · Xuất ván*. Phiếu dò lỗi gom theo mục (mục đạt gom một dòng), bỏ chữ Trung / chữ kỹ thuật, *Số liệu* thu gọn.
- **Thẻ Phòng:** nút *Vẽ phòng vào Chenfeng* + *Hoàn tác* ở chân bảng; *Phòng đã đo trên điện thoại* thu gọn khi chưa nối; lưu / mở / dán mã / phòng mẫu nằm sau nút *Khác*.

## Bảng ít chữ, ít nút; Đo mạng; Xem 3D (bản 1.27)

- **Ít chữ.** Chữ hướng dẫn, chú giải màu, dòng mô tả tủ ẩn sẵn; dòng báo dài thu còn 2 dòng — **bấm vào dòng báo** để xem hết. Nút **?** ở đầu bảng hiện lại đủ chữ (máy nhớ lựa chọn).
- **Ít thẻ.** Hàng thẻ chỉ còn *Tủ · Phòng · Kho mẫu · Kết quả*; *Màu, Chuẩn xưởng, Hướng dẫn, Đo mạng* nằm sau nút **⚙**.
- **Ít nút.** Chân thẻ Tủ: *Vẽ vào Chenfeng · Tường · Chuột · Hình · Sửa tủ* · **⋯**. Chuẩn hoá, JSON, CSV, Lưu, Mở và ô toạ độ nằm sau nút ⋯; nút *Cập nhật* chỉ hiện khi bảng đang nối với một tủ trên bản vẽ.
- **Đo mạng** (⚙ → Đo mạng): bảng hỏi máy chủ Chenfeng 20 lần (chỉ đọc, khoảng 15 giây) rồi báo **tốt / tạm được / kém** và *mấy lần bị chậm hoặc rớt*. Bảng không làm mạng nhanh lên được — nút này để so các đường mạng / VPN: đổi đường rồi bấm đo lại, dòng báo ghi luôn kết quả lần trước. Mất liền 3 lần thì báo *đứt* và dừng.
- **Xem 3D / Nhìn từ trên.** Vẽ phòng hoặc vẽ tủ xong, cạnh nút *Xem toàn bộ* có nút xoay góc nhìn của Chenfeng sang 3D (ở thẻ Phòng có thêm nút nhìn lại từ trên). Chenfeng đang bận một lệnh thì bảng báo bận và không gửi gì.

## Vẽ phòng khi mạng tới Chenfeng chậm; tủ có cột giữa (bản 1.26.1)

- **Vẽ phòng không còn báo oan "Chenfeng không nhận lệnh vẽ tường"** khi mạng tới Chenfeng chậm. Đã đo trên Chenfeng: bản vẽ chưa có *vật liệu sàn mặc định* thì lệnh vẽ tường / mở lỗ cửa / dầm của Chenfeng phải **tải vật liệu đó từ máy chủ của nó** rồi mới hỏi điểm. Máy đã từng vẽ phòng thì Chrome nhớ sẵn (0,2 giây); máy mới, hồ sơ Chrome mới hoặc vừa xoá dữ liệu duyệt web thì phải tải — mạng chậm là 4 giây, có lúc hơn 20 giây. Bản trước chỉ chờ 5 giây, quá là bỏ cuộc rồi vẫn gửi tiếp lệnh cửa, cột (ra một chuỗi "chưa mở được… / chưa vẽ được…") trong khi lệnh tường còn chạy ngầm. Giờ bảng **chờ tới 60 giây**, dòng trạng thái ghi rõ đang chờ Chenfeng làm gì; quá hạn thì **dừng hẳn** và nói lý do, lệnh tới trễ được tự huỷ. Bấm **Vẽ phòng vào Chenfeng** lại là vẽ nốt phần còn thiếu — phần đã vẽ được giữ nguyên.
- Chenfeng **đang chạy dở một lệnh khác**, **đang mở một hộp thoại**, **đang ở khung nhìn bố cục**, hoặc tự từ chối lệnh: bảng nói ngay đúng chuyện đó (tên lệnh đang chạy dở / tên hộp đang mở / lời Chenfeng báo) và không gửi gì thêm — lệnh gửi vào lúc đó Chenfeng bỏ lặng lẽ. Bảng không tự đóng hộp thoại đang mở của anh.
- Mọi lệnh bảng gửi cho Chenfeng giờ cách nhau ít nhất 0,12 giây: Chenfeng bỏ (không báo gì) lệnh gõ cách lệnh trước chưa tới 0,09 giây — trước đây thỉnh thoảng một lệnh "biến mất" là vì thế.
- **Tủ có cột giữa: ô Rộng (L) của module chỉ để xem.** Cột đứng yên còn các khoang thì chia lại theo bề rộng mới, nên vách khấu / hậu khấu không chạy đều theo L được (thử trên Chenfeng: tủ 3000 có cột giữa, gõ L 2900 ở ô Thông số thì vách khấu chỉ còn cách vách khoang 2 mm thay vì 30). Giờ gõ số mới vào ô đó tủ không chạy, ô ghi chú của tham số ghi rõ lý do. Đổi rộng tủ có cột giữa: sửa **Rộng** ở bảng rồi bấm **Cập nhật** (tủ vẽ lại đúng chỗ cũ, phần khấu tính lại đúng). Lỡ gõ số vào ô L rồi cũng không sao — tủ không đổi, *Sửa tủ* / *Cập nhật* vẫn tìm ra tủ.
- **Sâu (W) / Cao (H)** của tủ có cột giữa vẫn đổi được ở ô Thông số; tủ **khấu cột góc** (trái / phải) đổi được cả ba như trước. Kích thước nào đổi là kết cấu phải đổi theo (vd tủ mà mọi khoang đều gõ bề rộng cố định → Rộng) cũng được khoá như vậy, thay cho kiểu kéo thô của Chenfeng.
- Tủ có cột giữa vẽ từ bản trước: module vẫn co giãn theo L kiểu cũ — đổi rộng thì dùng *Sửa tủ → Cập nhật*, đừng gõ L ở ô Thông số.

## Ngăn kéo vẽ bằng lệnh ngăn kéo của Chenfeng (bản 1.26)

- Tủ vẽ bằng lệnh gốc thì **ô ngăn kéo** (âm sau cánh hoặc trùm ngoài) cũng được dựng bằng chính lệnh ngăn kéo của Chenfeng (`DRAWER`, hộp *Drawer Design*) với mẫu ngăn kéo trong kho của tài khoản: bảng tự chọn 4 tấm kẹp của ô (vách đệm / hồi / vách, đáy, đợt), ghi số ngăn, lọt lòng hay trùm ngoài, khe hở, trùm ra, sâu hộp (ô có mặt cao khác nhau thì khoá cao từng ngăn) rồi bấm OK hộ. Ngăn kéo nằm trong cây mẫu của thùng như cánh và đợt — không còn là mẫu chèn rời: đổi rộng / sâu / cao của tủ trong Chenfeng thì mặt và hộp ngăn kéo tự chạy theo (sâu hộp tự nhảy bậc 50).
- Mỗi ô một lệnh; Chenfeng chỉ hỏi máy chủ **một lần cho cả ô** (trước đây mỗi hộp ngăn kéo một lần). Vẽ xong bảng đối chiếu từng mặt ngăn kéo và sâu hộp với thiết kế; lệch thì bỏ lệnh đó.
- Dùng được với các loại ngăn kéo của thẻ *Chuẩn xưởng*: ray bi (đáy mỏng / dày), ray âm đỡ đáy (kể cả hông soi rãnh), khung kéo treo quần, hộp ray Blum, khay bàn phím. Tham số riêng của từng loại (khe ray, hở trên / dưới…) và dày mặt của thiết kế được ghi vào mẫu khi vẽ.
- Mã mẫu ghi ở *Chuẩn xưởng* không có trong kho của tài khoản đang đăng nhập → bảng lấy mẫu **cùng tên** của tài khoản (chỉ đọc kho) và nhắc sửa mã.
- Ô nào chưa vẽ được bằng lệnh đó — ngăn kéo chia ô, *hở sau* khác 5 hoặc *bước sâu* khác 50, kho không có mẫu, Chenfeng dựng khác thiết kế… — thì bảng **chèn mẫu như bản trước** và ghi rõ ô nào, vì sao ở thẻ Kết quả. Suốt treo vẫn chèn mẫu.
- Sửa: loại ngăn kéo chưa khai mã mẫu (không vẽ ngăn kéo) không còn bị báo oan "Mẫu ngăn kéo đặt mặt khác thiết kế".

## Bảng gọn hơn; dời / đổi cỡ khung ngay trên mặt đứng (bản 1.25)

- **Chân thẻ Tủ là hàng nút biểu tượng** — chỉ còn một nút chữ lớn **Vẽ vào Chenfeng**; bên cạnh là **Tường** (đặt tủ theo tường) · **Chuột** (đặt tủ bằng chuột) · **Hình** (tủ theo hình đang chọn trên mặt bằng); hàng dưới: **Cập nhật** · **Sửa tủ** · **Chuẩn hoá** · JSON · CSV · Lưu · Mở. Rê chuột vào nút nào thì dòng ngay trên hàng nút ghi tên đầy đủ và cách dùng. Bảng rộng hơn (560) cho hình to, dễ nắm.
- **Khung trên mặt đứng kéo được** (thẻ Phòng): *nắm khung kéo* là dời, *nắm mép / góc kéo* là đổi cỡ — con trỏ đổi hình báo trước. Số của khung chỉ đổi khi nhả chuột; Esc lúc đang kéo là thôi.
- **Bắt điểm** — mép khung tới gần mép tường, sàn, trần, mép cửa, cột, dầm hay mép khung khác thì tự bám vào đó, có vạch báo chỗ bám; không gần gì thì số bắt chẵn 10. Giữ **Alt** = kéo tự do. Kéo mép chung của hai ô đã chia thì ô kề co giãn theo (không hở, không chồng).
- **↶ Lùi** (Ctrl + Z khi đang ở thẻ Phòng) — trả lại từng bước sửa của thẻ Phòng: dời, đổi cỡ, thêm, xoá khung, sửa số đo, lấy phòng khác. Gõ liền tay trong một ô là một bước. Không lùi qua lần đã vẽ vào Chenfeng — cái đó dùng nút *Hoàn tác* của lần vẽ.
- **Ô chọn của khung** (bản 1.25.1) — vẽ xong một khung, hoặc bấm vào một khung trên mặt bằng / mặt đứng, thì ngay dưới mặt đứng hiện ô chọn của khung đó: *Tủ tự chia khoang* (kèm ruột tủ) hoặc *Mẫu kho Chenfeng* (*Chọn mẫu kho…*), rồi **Vẽ vào Chenfeng** — không phải cuộn xuống tìm thẻ của khung. ✕ hoặc Esc để đóng; vẽ xong thì ô tự đóng.
- **＋ Vẽ khung trên mặt đứng** vẽ xong một khung là tự tắt (trước đây còn bật, nắm khung định dời lại thành vẽ thêm một khung chồng lên); lúc rê chuột đã thấy vạch báo góc khung sẽ bám vào đâu.

## Phòng đã đo trên điện thoại (bản 1.24)

Xưởng có trang **Đo hiện trạng** riêng (chạy trên máy chủ của xưởng) thì nối bảng với trang đó một lần: thẻ **Phòng** → khối **Phòng đã đo trên điện thoại** → dán *chuỗi kết nối* (địa chỉ kho `#` mã đọc — người có tài khoản đăng nhập trong trang đo rồi bấm *Mã kết nối máy vẽ → Cấp mã → Chép mã*) → **Nối máy chủ**.

- Phòng đo xong **tự hiện** trong khối đó — bảng tự hỏi lại mỗi phút khi thẻ Phòng đang mở; không ai phải gửi file hay chép mã phòng.
- **Lấy phòng** đưa số đo vào thẻ Phòng kèm ảnh hiện trạng đã kẻ sẵn kích thước để soát lại; **Lấy & vẽ** lấy rồi vẽ luôn phòng vào bản vẽ. Bảng không tự vẽ gì khi chưa bấm. Lấy lại cùng phòng (máy đo sửa tiếp) thì khung tủ đã đánh dấu, chỗ đặt và bản ghi lần vẽ trước vẫn giữ.
- Phòng chưa đủ số (chưa khép kín, thiếu cạnh…) thì bảng nêu thiếu gì và khoá nút vẽ; ảnh điện thoại chưa gửi xong thì bảng nói còn mấy ảnh chưa lên máy chủ.
- Bảng chỉ **đọc** hai địa chỉ của máy chủ đó (danh sách phòng, ảnh) bằng mã trong chuỗi kết nối: không gửi gì lên, không kèm cookie. Mã bị thu hồi thì bảng bỏ danh sách đang bày và thôi tự hỏi. Chuỗi kết nối cất trong máy vẽ này (localStorage `mncf.do.v1`), bấm **Ngắt** là xoá. Mã nguồn không ghi sẵn địa chỉ máy chủ nào.
- Mọi phép tính số đo (cạnh tự suy, chỗ đặt số trên ảnh) do máy đo làm sẵn trong gói gửi kèm từng phòng; bảng chỉ đọc gói đó. Phòng gửi từ trang đo bản cũ hơn / mới hơn bảng thì bảng nói rõ phải làm gì chứ không đoán.

## Đặt tủ theo tường, hộp chỉnh tủ, vẽ lại phòng (bản 1.23)

- **Đặt tủ theo tường** — thẻ Tủ → nút **Tường** (Đặt tủ theo tường): chọn tường → trên mặt đứng của tường đó *chạm* vào đoạn tường trống (lấy cả đoạn, sàn → trần hoặc tới đáy dầm) hoặc *kéo* một ô → **Tiếp**. Chỗ đặt tính từ phòng khai ở thẻ Phòng nên không phải bấm điểm nào trong bản vẽ. Khung đã có, cửa đi, cửa sổ thì chắn; cột / hộp kỹ thuật không chắn — tủ phủ qua và được khấu cột. Bấm *Hoàn tác lần vẽ này* thì chỗ vừa đặt cũng được trả lại (tường trống như trước).
- **Hộp chỉnh tủ** — đặt xong (bằng chuột hay theo tường) bảng hiện hộp chỉnh tủ: xem lại khoang, đợt, ngăn kéo; bấm **Vẽ vào Chenfeng** thì tủ mới được vẽ. *Chọn lại chỗ* quay về bước đặt; *Đóng* giữ tủ và chỗ đặt ở thẻ Tủ, chưa vẽ gì.
- **Khấu cột giữa** — cột nằm trong khoang: khoang giữ cân đối như tủ không có cột, đáy / nóc / đợt khoét quanh cột; bảng không tự thêm hay dời vách, đợt. Muốn vách đứng theo mép cột thì bấm *Đặt vách theo mép cột giữa (tuỳ chọn)*. Suốt treo của khoang có cột vẫn nằm giữa chiều sâu khoang (thanh suốt đi trước hộp che cột) — bảng chỉ nhắc đoạn suốt bị cột che; cột quá sâu, thanh suốt không lọt thì suốt mới lùi ra phần nông trước cột và có cảnh báo. Đổi khung không còn làm mất ngăn kéo / suốt treo ở ô sát đáy.
- **Vẽ lại phòng không vẽ chồng** — bấm *Vẽ phòng vào Chenfeng* lần nữa: bảng đối chiếu với phòng đang có trên bản vẽ, cái đã có đúng chỗ thì giữ, chỉ vẽ phần thay đổi; lỗ cửa / cột / dầm vẽ trùng từ bản trước được dọn; dấu điện – nước không đánh chồng. Tường lạ nằm trong lòng phòng sắp vẽ thì bảng dừng lại hỏi, không tự xoá.
- **Tấm trước, mẫu sau** — phần tấm của tủ không cần máy chủ Chenfeng nên được vẽ trước; hộp ngăn kéo / suốt treo (mẫu Chenfeng tải từ máy chủ) thêm sau. Máy chủ chậm hay rớt thì tủ vẫn đủ tấm, thẻ Kết quả nói rõ còn thiếu gì và có nút *Vẽ lại tủ này kèm ngăn kéo / suốt treo*. Mã mẫu ở thẻ Chuẩn xưởng không thuộc tài khoản đang đăng nhập → bảng dùng mẫu cùng tên trong kho của tài khoản đó và nhắc sửa mã.

## Xuất ván (bản 1.22)

Thẻ **Kết quả** → nút **Xuất ván (tách đơn CD)**:

1. Bảng dò lỗi sản xuất trên đúng các tấm sắp xuất (đang chọn tấm nào thì lấy cả tủ chứa tấm đó; không chọn gì = cả bản vẽ). Còn mục LỖI thì dừng, nêu lỗi, có nút "Vẫn xuất".
2. Bảng tự chọn tấm + phụ kiện rồi chạy lệnh tách đơn `CD` của Chenfeng → khung nhỏ **Order Splitting** hiện. Tới đây chưa có gì rời máy.
3. Người dùng bấm **打开** trong khung nhỏ → Chenfeng mở trang sản xuất ở tab mới. Bảng không bấm hộ bước này.
4. Ở tab đó, **trợ lý Một Nhà** (góc dưới bên phải) báo máy chủ Chenfeng đang tính tới đâu, gọi lại khi trang kẹt trắng, rồi tự bấm 开始优化 → dừng khi số tờ ván đứng yên → 确认新优化 để mở sơ đồ cắt. Trợ lý **không** lưu, không xuất NC, không in tem — các nút 保存优化 / 一键NC / 打印标签 vẫn do người dùng bấm. Bỏ chọn "Tự tối ưu khi mở trang" nếu muốn tự làm; đụng vào hộp 优化进度 lúc trợ lý đang chạy thì trợ lý thôi ngay.

Đừng F5 tab trang sản xuất: dữ liệu tấm chỉ được trao một lần lúc bấm 打开, tải lại là mất — đóng tab, bấm Xuất ván lại.

## Tự cập nhật

Tiện ích là một **bộ nạp** (`src/mncf-nap.js`). Mỗi lần mở / tải lại trang Chenfeng nó:

1. hỏi `dist/phien-ban.json` trên kho này (phiên bản + mã kiểm SHA-256);
2. mã kiểm khác bản đang cất trong máy → tải `dist/mn-chenfeng.js`, **đối chiếu mã kiểm** rồi mới chạy và cất lại;
3. không vào được GitHub → thử jsDelivr → chạy bản đã cất → chạy bản kèm sẵn trong tiện ích.

Vì vậy có bản mới chỉ cần **F5** trang Chenfeng (GitHub giữ bản đệm khoảng 5 phút). Xem bản đang chạy: bảng Một Nhà → thẻ **Hướng dẫn** → **Cập nhật tự động**.

Ở trang sản xuất (`sc.leye.site`) bộ nạp (bản 2, có từ 1.22) nạp `dist/mn-chenfeng-sx.js` — trợ lý xuất ván, mã kiểm ở mục `sx` của `phien-ban.json`. Trợ lý phải có từ giây đầu nên bộ nạp **chạy ngay** bản đang có trong máy (bản đã cất hoặc bản kèm tiện ích, lấy bản mới hơn) rồi mới hỏi kho; kho có bản khác thì tải ngầm, đối chiếu mã kiểm, cất lại — lần mở trang sản xuất sau dùng bản đó.

> Ai ghi được vào nhánh `main` của kho này thì chạy được mã trong phiên Chenfeng của các máy đã cài. Chỉ cấp quyền ghi cho người tin cậy.

## Phát triển

```bash
node build.js                 # dựng dist/ (bản gộp, phien-ban.json, userscript, tiện ích, trang HTML)
node test/core.test.js        # lõi kết cấu — không cần thư viện
node test/dich.test.js        # bảng dịch ghi chú tham số
node test/phong.test.js       # thẻ Phòng
node test/kiem.test.js        # dò lỗi sản xuất: quy tắc thiết kế + tấm và lỗ khoan thật (hàm thuần)
node test/mau.test.js         # đổ màu: chia tấm của tủ thành nhóm thùng / cánh + phào / hậu, lọc màu (hàm thuần)
# các bộ cần Playwright + Chromium: chuanhoa, ui, phong-ui, ext, nap, kho, doloi, mau-ui, xuatvan, sx, nk, goc, phoi, loi
NODE_PATH=<node_modules> PLAYWRIGHT_BROWSERS_PATH=<trình duyệt> node test/nap.test.js
./phat-hanh.sh "ghi chú"      # dựng + thử + commit + đẩy lên main → các máy tự nhận
```

- `src/mncf-core.js` — lõi: thông số tủ → danh sách tấm, kiểm tra, bảng kê, kế hoạch lệnh gốc Chenfeng, phiếu tự kiểm trước khi vẽ và các phép dò lỗi sản xuất trên tấm / lỗ khoan thật. Số phiên bản (`VERSION`) nằm ở đây.
- `src/mncf-driver.js` — điều khiển Chenfeng (lệnh gốc 左右侧板 / 立板 / 顶底板 / 背板 / 层板 / 门板, cổng nhập tấm, module tham số, đọc kho mẫu của tài khoản và vẽ mẫu kho theo kích thước, đọc tấm + lỗ khoan thật để dò lỗi sản xuất sau khi vẽ, đọc kho vật liệu của tài khoản và đổ màu cho tấm — vật liệu hiển thị + tên ván / vật liệu / màu).
- `src/mncf-phong.js` — thẻ Phòng (hiện trạng, khung đặt tủ / mẫu kho, chia ô trên mặt đứng, khấu cột, điểm điện – nước) và hình vẽ trên mặt bằng → khung tủ.
- `src/mncf-dich.js` — dịch ghi chú tham số mẫu sang tiếng Việt.
- `src/mncf-ui.js` — bảng nổi trong Chenfeng / trang độc lập.
- `src/mncf-sx.js` — trợ lý ở trang sản xuất của Chenfeng (bản gộp riêng `dist/mn-chenfeng-sx.js`): báo trạng thái, cứu trang trắng, tự tối ưu → mở sơ đồ cắt.
- `src/mncf-nap.js` — bộ nạp tự cập nhật của tiện ích (trang CAD nạp bảng vẽ tủ, trang sản xuất nạp trợ lý).
- `test/` — phép thử + trang giả lập Chenfeng (`mock-chenfeng.html`; bật `window.__MOCK_GOC__` thì có cả các lệnh vẽ tấm gốc — `goc.test.js` chạy trọn `D.veGoc` trên đó, `nk.test.js` thử lệnh ngăn kéo gốc) và trang sản xuất (`mock-sanxuat.html` + `mock-cutblock.html`); `kho-gia.js` chặn kênh cập nhật về `dist/` trong máy để phép thử chạy đúng bản vừa dựng.
- `dist/` — chỉ lưu 4 tệp của kênh cập nhật (`mn-chenfeng.js`, `mn-chenfeng-sx.js`, `phien-ban.json`, `mn-chenfeng.user.js`); phần còn lại sinh bằng `node build.js`.
- `tai-ve/` — zip tiện ích để cài (chỉ dựng lại khi sửa bộ nạp / manifest; mỗi lần dựng lại thì các máy phải cài lại một lần).
