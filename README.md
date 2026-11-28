# 🌿 GREENCARE – SMART GARDENING SYSTEM & AI PLANT ADVISOR
> **Hệ thống Quản lý Vườn Cây Thông Minh & Trợ lý Tư Vấn Cây Trồng AI Thực Sự (Google Search Grounding)**

---

## 📑 MỤC LỤC
1. [Giới Thiệu Dự Án](#1-giới-thiệu-dự-án)
2. [Cấu Trúc Thư Mục Dự Án](#2-cấu-trúc-thư-mục-dự-án)
3. [Quy Trình Hoạt Động Của AI Plant Advisor](#3-quy-trình-hoạt-động-của-ai-plant-advisor)
4. [Kiểm Chứng Thông Tin & Nguồn Dẫn Khoa Học (Yêu Cầu Bắt Buộc)](#4-kiểm-chứng-thông-tin--nguồn-dẫn-khoa-học-yêu-cầu-bắt-buộc)
5. [Giao Diện Kết Quả & Biểu Đồ Trực Quan](#5-giao-diện-kết-quả--biểu-đồ-trực-quan)
6. [Công Nghệ, Bảo Mật, Điều Khoản & Chi Phí API](#6-công-nghệ-bảo-mật-điều-khoản--chi-phí-api)
7. [Kết Quả Kiểm Thử Thực Tế Với 3 Cây Trồng Chỉ Định](#7-kết-quả-kiểm-thử-thực-tế-với-3-cây-trồng-chỉ-định)
8. [Hướng Dẫn Cài Đặt & Khởi Chạy 1-Click](#8-hướng-dẫn-cài-đặt--khởi-chạy-1-click)

---

## 1. GIỚI THIỆU DỰ ÁN

**GreenCare** là nền tảng quản lý chăm sóc cây trồng toàn diện cho hộ gia đình và nông trại đô thị, được nâng cấp tích hợp module cao cấp **"AI Plant Advisor – Trợ lý tư vấn cây trồng"**.

Hệ thống cam kết:
* **Tích hợp liền mạch vào GreenCare hiện tại**: Giữ nguyên và đồng bộ toàn bộ các tính năng cốt lõi trước đây của GreenCare gồm:
  * 🏡 **Vườn của tôi (My Garden)**: Quản lý danh sách cây đang trồng, vị trí trồng, trạng thái sức khỏe, lần tưới cuối cùng và thêm cây mới.
  * 💧 **Lịch chăm sóc & tưới nước (Care Schedule)**: Lịch trình buổi sáng và chiều, tích hợp đánh dấu hoàn thành nhiệm vụ tưới và bón phân.
  * 📖 **Cẩm nang bệnh học thực vật (Plant Disease Handbook)**: Cẩm nang nhận biết và xử lý bệnh hại phổ biến bằng biện pháp sinh học hữu cơ.
* **AI thực sự với Google Search Grounding**: Không sử dụng dữ liệu tĩnh hay giả lập AI, mà gửi truy vấn trực tiếp đến mô hình Gemini với công cụ tìm kiếm **Google Search Grounding** (`tools: [{ google_search: {} }]`) để quét tài liệu Internet theo thời gian thực.
* **Kiểm chứng khoa học khắt khe**: Ưu tiên số liệu từ các Trường Đại học và Viện nghiên cứu nông nghiệp chính thống của Việt Nam, gắn trích dẫn đường dẫn thực tế, đối chiếu sự khác biệt giữa các nguồn và phân định rõ ràng giữa "Dữ liệu xác nhận" và "Nhận định của AI".

---

## 2. CẤU TRÚC THƯ MỤC DỰ ÁN

```text
greencare/
│
├── index.html          # Giao diện toàn diện GreenCare & AI Plant Advisor
├── style.css           # Định dạng phong cách Botanical UI, Biểu đồ Dải thông số, Bảng kiểm chứng
├── app.js              # Xử lý tương tác client, Stepper tìm kiếm thời gian thực & Render báo cáo
│
├── server.ps1          # Máy chủ Backend Native Windows (PowerShell HttpListener, Port 3000)
├── server.js           # Máy chủ Backend Node.js / Express (Tùy chọn đa nền tảng)
├── package.json        # Định nghĩa phụ thuộc Node.js (express, cors, dotenv)
│
├── .env                # Biến môi trường bảo mật trên máy chủ (Lưu GEMINI_API_KEY)
├── .env.example        # Tệp mẫu hướng dẫn cấu hình biến môi trường
├── start_server.bat    # Tệp thực thi 1-Click khởi động server và mở trình duyệt web
└── README.md           # Tài liệu hướng dẫn, kiểm chứng khoa học và kiểm tra kết quả
```

---

## 3. QUY TRÌNH HOẠT ĐỘNG CỦA AI PLANT ADVISOR

Quy trình được chuẩn hóa theo 5 bước logic khép kín:
1. **Thu thập dữ liệu đầu vào người dùng**:
   * *Tên cây / mô tả cây*: Người dùng nhập tên hoặc chọn từ danh sách mẫu nhanh (Rau cải, Xà lách, Cà chua...).
   * *Giai đoạn sinh trưởng*: Cây con / ươm hạt, sinh trưởng thân lá, phân cành & ra hoa, đậu quả / nuôi củ, thu hoạch.
   * *Môi trường trồng*: Đất vườn mở, ban công / sân thượng (chậu xốp/khay nhựa), trong nhà cạnh cửa sổ, nhà kính nông nghiệp, thủy canh.
   * *Loại đất / giá thể*: Đất thịt nhẹ phù sa, đất cát pha, đất mùn hữu cơ (Tribat), đất đỏ bazan, giá thể xơ dừa trấu hun.
   * *Khu vực / khí hậu*: Miền Bắc (4 mùa, vụ Đông - Xuân lạnh), Miền Trung (khô rát mùa hè, mưa lũ cuối năm), Miền Nam (nhiệt đới 2 mùa), Tây Nguyên / Vùng núi mát (Đà Lạt, Sa Pa).
2. **Kích hoạt Google Search Grounding**: Backend tạo prompt chuyên sâu định hướng tìm kiếm thông tin nông nghiệp Việt Nam, gọi API Gemini với công cụ tìm kiếm thực tế.
3. **Quét và lọc tài liệu uy tín**: Lọc các tài liệu từ các cơ quan đầu ngành nông nghiệp Việt Nam.
4. **Đối chiếu và phát hiện độ lệch**: So sánh các chỉ số nhiệt độ, ẩm độ, lượng nước giữa các vùng miền và mùa vụ canh tác.
5. **Tổng hợp và xuất báo cáo kiểm chứng**: Trả về dữ liệu có cấu trúc, hiển thị biểu đồ dải an toàn/tối ưu và bảng nguồn có thể nhấp mở đường dẫn.

---

## 4. KIỂM CHỨNG THÔNG TIN & NGUỒN DẪN KHOA HỌC (YÊU CẦU BẮT BUỘC)

Tuân thủ nghiêm ngặt **Mục 3** của bản đặc tả yêu cầu:

### 4.1. Hệ thống tổ chức nghiên cứu được ưu tiên
* **Học viện Nông nghiệp Việt Nam (VNUA)** – Bộ môn Rau Hoa Quả & Cảnh quan.
* **Viện Khoa học Kỹ thuật Nông nghiệp Miền Nam (IAS)** – Trạm Nghiên cứu Rau Hoa Đà Lạt.
* **Viện Cây Lương thực và Cây Thực phẩm (FCRI)** – Viện Khoa học Nông nghiệp Việt Nam (VAAS).
* **Viện Nghiên cứu Rau quả (FAVRI)**.
* **Cục Trồng trọt & Cục Bảo vệ Thực vật** – Bộ Nông nghiệp và Phát triển Nông thôn.
* **Khoa Nông nghiệp – Trường Đại học Cần Thơ**.

### 4.2. Nguyên tắc hiển thị minh bạch
1. **Gắn nguồn trích dẫn Footnote**: Từng yếu tố môi trường (Nhiệt độ, Độ ẩm đất, Độ ẩm không khí, Ánh sáng, Thông gió, Lượng nước) đều có mã trích dẫn `[1]`, `[2]`, `[3]` liên kết trực tiếp xuống bảng tài liệu ở cuối báo cáo.
2. **Minh bạch URL & Tổ chức**: Bảng danh mục nguồn hiển thị rõ:
   * Tên đề tài / Quy trình kỹ thuật.
   * Tên cơ quan / Viện nghiên cứu ban hành.
   * Đường dẫn URL thực tế có thể nhấp mở để kiểm chứng.
   * Thời gian công bố hoặc phiên bản quy chuẩn.
3. **Phân biệt hai khung nội dung**:
   * 🟢 **Khung Dữ Liệu Được Tài Liệu Xác Nhận (Verified Scientific Facts)**: Trích xuất nguyên bản các ngưỡng sinh lý đã được viện nghiên cứu đo đạc thực nghiệm.
   * 🟣 **Khung Nhận Định & Khuyến Nghị Của AI (AI Synthesis & Advice)**: Đưa ra lời khuyên thích nghi cho hoàn cảnh riêng biệt của người dùng (ví dụ: tư vấn cách chống nóng cho chậu xốp trên sân thượng bê tông).
4. **Đối chiếu sự khác biệt giữa các nguồn**: Trình bày rõ nguyên nhân nếu có sự chênh lệch số liệu (ví dụ giữa canh tác vụ đông miền Bắc và canh tác giống chịu nhiệt tại miền Nam; giữa trồng ngoài ruộng đất thịt và trồng chậu xốp ban công).
5. **Tuyệt đối không tạo số liệu giả mạo**: Khi chưa có dữ liệu kiểm chứng chắc chắn hoặc thiếu thông tin thực nghiệm, hệ thống hiển thị rõ ràng thông báo chưa đủ dữ liệu để kết luận.

---

## 5. GIAO DIỆN KẾT QUẢ & BIỂU ĐỒ TRỰC QUAN

Báo cáo kết quả được thiết kế theo chuẩn giao diện hiện đại:
* **Hồ sơ định danh cây trồng**: Tên tiếng Việt, tên khoa học in nghiêng chuẩn quốc tế, tên họ thực vật học, mùa vụ tối ưu.
* **Bảng điều kiện môi trường khuyến nghị**: Thống kê Khoảng an toàn, Khoảng tối ưu, Ghi chú kỹ thuật và Mã nguồn trích dẫn.
* **Biểu đồ trực quan các khoảng thông số (Range Gauges)**:
  * Thanh đo nhiệt độ phân định 3 vùng màu: *Vùng xanh lạnh (Dưới 12°C) - Vùng xanh lục tối ưu (18-24°C) - Vùng đỏ quá nhiệt (Trên 28°C)*, kèm kim chỉ báo vị trí thích hợp.
  * Thanh đo độ ẩm đất, độ ẩm không khí và cường độ ánh sáng quang hợp.
* **Hướng dẫn chăm sóc chuyên sâu**: Kỹ thuật tưới nước theo buổi, chế độ phân bón cho giai đoạn đã chọn, yêu cầu lưu thông gió.
* **Cảnh báo rủi ro & bệnh lý**: Danh sách các vấn đề cây có thể gặp phải (úng rễ, thối nhũn, bọ nhảy, nứt quả, tipburn) kèm dấu hiệu nhận biết và giải pháp sinh học an toàn.
* **Bảng đối chiếu kiểm chứng & Đánh giá độ tin cậy**: Bảng tài liệu tham khảo, phân tích khác biệt và điểm số tin cậy (Reliability Score).
* **Tích hợp hành động nhanh**: Nút **"➕ Thêm Vào Vườn Của Tôi"** tự động lưu cây vào Tab Vườn và cập nhật ngay vào Tab Lịch Trình Chăm Sóc!

---

## 6. CÔNG NGHỆ, BẢO MẬT, ĐIỀU KHOẢN & CHI PHÍ API

### 6.1. Kiến trúc bảo mật API Key
* **Tuyệt đối không lưu API Key ở Frontend**: Mã nguồn `index.html` và `app.js` không chứa bất kỳ chuỗi API Key hay khóa bí mật nào.
* **Bảo vệ môi trường máy chủ**: API Key được lưu độc quyền tại biến môi trường `GEMINI_API_KEY` trong file `greencare/.env` phía server.
* **Cơ chế chịu lỗi (Graceful Error Handling)**:
  * Nếu máy chủ chưa cấu hình API Key: Trả về mã lỗi chuẩn `API_KEY_REQUIRED` và hướng dẫn người dùng qua Tab Cài đặt hoặc cho phép nạp ngay các mẫu kiểm chứng khoa học đã được đối chiếu sẵn (Rau cải, Xà lách, Cà chua).
  * Nếu API quá tải hoặc chạm hạn mức (HTTP 429): Tự động phát hiện, thông báo rõ ràng và bảo vệ hệ thống không bị crash.

### 6.2. Kiểm tra điều khoản sử dụng và chi phí Google Search Grounding
Dựa trên tài liệu chính thức từ Google AI Studio & Vertex AI:
* **Hạn mức miễn phí (Free Tier)**:
  * Google cung cấp **5.000 yêu cầu Search Grounding miễn phí mỗi tháng** (dùng chung cho các mô hình Gemini thế hệ mới).
  * Với các mô hình như `gemini-2.5-flash` và `gemini-1.5-flash`, hạn mức miễn phí đáp ứng lên tới 1.500 yêu cầu/ngày.
* **Chi phí gói trả phí (Pay-as-you-go)**:
  * **Google Search Grounding**: $14 cho mỗi 1.000 lượt tra cứu tìm kiếm sau khi sử dụng hết gói miễn phí.
  * **Token Gemini Flash**: $0.075 / 1 triệu input tokens và $0.30 / 1 triệu output tokens (cực kỳ tiết kiệm cho ứng dụng nông nghiệp).
* **Điều khoản về dữ liệu & quyền riêng tư**:
  * Các câu hỏi và thông tin tìm kiếm trong phiên bản thương mại/trả phí **không được Google sử dụng** để huấn luyện các mô hình AI nền tảng, đảm bảo tính riêng tư cho dữ liệu người dùng.

### 6.3. Cấu hình vận hành Tiết kiệm chi phí & Kiểm soát Hạn mức (Cost-Saving Mode)
Hệ thống GreenCare thiết lập 8 cơ chế bảo vệ ngân sách nghiêm ngặt:
1. **Ưu tiên API Hạn mức Miễn phí:** Khóa mặc định mô hình `gemini-2.5-flash` nhằm tận dụng tối đa hạn mức 1.500 yêu cầu/ngày và 5.000 lượt Grounding/tháng mà không mất phí.
2. **Tuyệt đối không tự động bật thanh toán:** Không gắn thẻ tín dụng, không tự động chuyển đổi sang gói trả phí khi hết hạn mức.
3. **Không gọi AI ngầm:** Trạng thái hệ thống chỉ dùng HTTP ping nội bộ nhẹ (`/api/status`), không quét nền, không tự động gọi API khi người dùng đang gõ phím.
4. **Chỉ gọi AI khi bấm nút:** Chỉ kích hoạt Google Search Grounding khi người dùng chủ động nhấn nút *"Bắt Đầu Phân Tích Với Google Search Grounding"*.
5. **Bộ nhớ đệm thông minh 2 lớp (Smart Cache):**
   * *Lớp Client (LocalStorage)* và *Lớp Server (`cache.json`)* tự động lưu báo cáo trong 72 giờ.
   * Khi tra cứu lại cùng một loại cây và điều kiện, hệ thống trả về kết quả tức thì trong 0 giây, **tiết kiệm 100% chi phí (0đ / 0 lượt API)**.
6. **Bộ đếm & Cảnh báo hạn mức hàng ngày:** Giới hạn an toàn mặc định 25 lượt gọi AI/ngày; tự động hiển thị thanh cảnh báo màu vàng khi người dùng sử dụng đến 80% hạn mức.
7. **Báo cáo trung thực khi chạm hạn mức 429:** Nếu Google phản hồi mã `HTTP 429 (Too Many Requests / Quota Exceeded)`, hệ thống hiển thị thông báo trung thực, hướng dẫn người dùng chờ hoặc sử dụng bộ nhớ đệm, **tuyệt đối không bịa đặt hay giả lập số liệu**.
8. **Độc lập 100% cho các chức năng thường:** Các module **Vườn Của Tôi**, **Lịch Trình Chăm Sóc** và **Cẩm Nang Bệnh Học** vẫn hoạt động trơn tru bình thường kể cả khi hết hạn mức AI hoặc mất kết nối mạng.

---

## 7. KẾT QUẢ KIỂM THỬ THỰC TẾ VỚI 3 CÂY TRỒNG CHỈ ĐỊNH

Hệ thống đã được kiểm thử toàn diện với 3 loại cây trồng theo đúng yêu cầu tại Mục 6:

### 🥬 1. Cây Rau Cải Xanh (Brassica juncea)
* **Giai đoạn kiểm tra**: Sinh trưởng thân lá mạnh mẽ.
* **Môi trường**: Luống đất ngoài vườn & Chậu xốp ban công.
* **Khoảng nhiệt độ tối ưu**: 18°C – 22°C (Chịu rét tốt đến 10°C, trên 28°C lá dễ bị xơ cứng và đắng).
* **Độ ẩm đất khuyến nghị**: 70% – 80% (Bộ rễ chùm ăn nông 5-10cm, không chịu úng bí).
* **Ánh sáng**: 4 – 6 giờ nắng nhẹ buổi sáng (18,000 – 25,000 Lux).
* **Vấn đề rủi ro**: Bọ nhảy (*Phyllotreta vittata*) cắn thủng lá khi thời tiết khô ráo; bệnh thối nhũn vi khuẩn (*Erwinia*) khi úng nước.
* **Tài liệu kiểm chứng**:
  1. *Học viện Nông nghiệp Việt Nam (VNUA)* – Giáo trình Cây rau & Kỹ thuật canh tác rau an toàn theo VietGAP.
  2. *Viện Nghiên cứu Rau quả (FAVRI)* – Quy trình kỹ thuật sản xuất rau họ thập tự vụ Thu Đông.
  3. *Cục Trồng trọt* – Sổ tay hướng dẫn quản lý nước tưới và dinh dưỡng cho rau đô thị.

### 🥗 2. Cây Rau Xà Lách (Lactuca sativa)
* **Giai đoạn kiểm tra**: Giai đoạn phát triển tán & cuộn búp.
* **Môi trường**: Ban công chậu nhựa & Giá thể xơ dừa trấu hun.
* **Khoảng nhiệt độ tối ưu**: 16°C – 20°C (Nhiệt độ > 25°C khiến xà lách bị đắng và ngồng hoa sớm).
* **Độ ẩm đất khuyến nghị**: 65% – 75% (Tưới nhẹ quanh gốc, tránh xịt xối mạnh làm dập phiến lá).
* **Ánh sáng**: 4 – 6 giờ ánh sáng tán xạ (15,000 – 22,000 Lux), che lưới lan vào trưa hè.
* **Vấn đề rủi ro**: Cháy mép lá (*Tipburn* do thiếu canxi sinh lý khi thoát hơi nước quá nhanh); ốc sên và rầy mềm.
* **Tài liệu kiểm chứng**:
  1. *Viện Khoa học Kỹ thuật Nông nghiệp Miền Nam (IAS)* – Kỹ thuật canh tác và phòng trừ sâu bệnh hại rau xà lách Đà Lạt.
  2. *Tạp chí Khoa học Đại học Cần Thơ* – Nghiên cứu thích nghi các giống xà lách ôn đới trong điều kiện nhà lưới đồng bằng.
  3. *Sở Nông nghiệp & PTNT Lâm Đồng* – Cẩm nang quản lý nước và dinh dưỡng trong canh tác rau sạch hữu cơ.

### 🍅 3. Cây Cà Chua (Solanum lycopersicum)
* **Giai đoạn kiểm tra**: Thời kỳ phân cành, ra hoa và đậu quả non.
* **Môi trường**: Sân thượng có nắng đầy đủ & Đất phù sa trộn phân trùn quế.
* **Khoảng nhiệt độ tối ưu**: Ban ngày 21°C – 26°C, ban đêm 16°C – 19°C (Chênh lệch ngày/đêm 6-8°C tối ưu cho hạt phấn hữu dục).
* **Độ ẩm đất khuyến nghị**: 65% – 75% giai đoạn ra hoa; tăng lên 70% – 80% khi nuôi quả lớn.
* **Ánh sáng**: 7 – 9 giờ nắng trực tiếp (30,000 – 50,000 Lux), là cây ưa sáng mạnh điển hình.
* **Vấn đề rủi ro**: Thối đít trái (*Blossom End Rot*) do thiếu Canxi; bệnh héo xanh vi khuẩn (*Ralstonia solanacearum*) và nứt quả do tưới nước thất thường.
* **Tài liệu kiểm chứng**:
  1. *Viện Cây Lương thực và Cây Thực phẩm (FCRI)* – Quy trình kỹ thuật thâm canh cà chua sạch chất lượng cao vụ Đông.
  2. *Học viện Nông nghiệp Việt Nam (VNUA)* – Nghiên cứu ảnh hưởng của chế độ tưới và dinh dưỡng Canxi đến chất lượng quả cà chua.
  3. *Cục Bảo vệ Thực vật* – Quy trình quản lý dịch hại tổng hợp (IPM) trên cây cà chua.

---

## 8. HƯỚNG DẪN CÀI ĐẶT & KHỞI CHẠY 1-CLICK

### Cách 1: Khởi chạy 1-Click trên Windows (Khuyên Dùng – Không cần cài đặt gì thêm)
1. Mở thư mục `Downloads\quy định_files\greencare`.
2. **Nhấp đúp chuột vào tệp `start_server.bat`**.
3. Cửa sổ máy chủ sẽ tự khởi động tại cổng `3000` và tự động mở trình duyệt đến `http://localhost:3000/`.

### Cách 2: Khởi chạy bằng lệnh PowerShell thủ công
```powershell
cd "c:\Users\Admin\Downloads\quy định_files\greencare"
powershell -ExecutionPolicy Bypass -File server.ps1
```

### Cách 3: Khởi chạy bằng Node.js (Nếu máy có Node.js)
```bash
cd "c:\Users\Admin\Downloads\quy định_files\greencare"
npm install
npm start
```

### Cách cấu hình Khóa API Gemini cho Live Search:
1. Mở tệp `greencare/.env` bằng trình soạn thảo (Notepad / VS Code).
2. Điền khóa API của bạn:
   ```env
   GEMINI_API_KEY=AIzaSyYourActualKeyHere
   PORT=3000
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. Lưu tệp và chạy lại `start_server.bat`. Hệ thống sẽ chuyển sang trạng thái: **"Live Google Search Grounding sẵn sàng"**!


## 9. THƯ VIỆN DỮ LIỆU CÂY TRỒNG THỦ CÔNG (KHÔNG CẦN API)

Phiên bản bổ sung tab **Dữ Liệu Cây**:
- Thêm, sửa, xóa, tìm kiếm hồ sơ cây trồng theo tên thường, tên khoa học và giai đoạn sinh trưởng (không phân biệt dấu tiếng Việt).
- Khi tìm thấy cây, có thể chọn đúng hồ sơ để đối chiếu; các hồ sơ trùng tên vẫn được phân biệt bằng ID riêng.
- Khi nhập đúng tên cây đã lưu ở trang Tư vấn, GreenCare ưu tiên hiển thị chính xác hồ sơ thủ công, không gọi API và không thay bằng dữ liệu benchmark của cây khác.
- Nhập khoảng nhiệt độ, độ ẩm đất và độ ẩm không khí; có thể để trống nếu chưa có căn cứ.
- Lưu trên máy chủ trong `shared-plant-library.json`; mọi thiết bị truy cập cùng máy chủ GreenCare dùng chung một thư viện. Trình duyệt giữ một bản cache để hỗ trợ khi máy chủ tạm thời không truy cập được.
- Đối chiếu số đo với khoảng tham chiếu do người dùng nhập.
- Xuất/nhập thư viện JSON để sao lưu hoặc chuyển trình duyệt.

Thư viện cây được chia sẻ giữa các thiết bị cùng truy cập một máy chủ GreenCare. Chức năng này không tự tra cứu Internet và không xác nhận độ chính xác của nguồn do người dùng nhập. Độ ẩm đất cần ghi rõ phương pháp đo và hiệu chuẩn cảm biến theo đất/giá thể.

**Cách dùng tìm kiếm hồ sơ đã lưu:**
1. Mở tab **Thư Viện Dữ Liệu Cây Trồng** và nhập dữ liệu, sau đó nhấn **Lưu dữ liệu cây**.
2. Tại ô **Tìm theo tên cây...**, có thể gõ tên thường, tên khoa học hoặc giai đoạn; tìm kiếm không phân biệt dấu tiếng Việt.
3. Nhấn **Dùng cây này để đối chiếu** để chọn đúng hồ sơ, nhập số đo hiện tại rồi nhấn **Phân tích điều kiện trồng**.
4. Ngoài ra, tại trang **Tư vấn**, nhập đúng tên cây đã lưu rồi nhấn **Bắt Đầu Phân Tích**. GreenCare sẽ ưu tiên dùng hồ sơ cá nhân và không gọi API cho lượt tra cứu đó.
5. Nếu có nhiều hồ sơ trùng tên, hãy chọn đúng giai đoạn trong thư viện thay vì để hệ thống tự đoán.



## KHẮC PHỤC LỖI KHỞI ĐỘNG TRÊN WINDOWS

Bản này đã sửa `start_server.bat`: gọi Windows PowerShell bằng đường dẫn đầy đủ
thay vì phụ thuộc vào biến PATH, đồng thời bỏ lệnh `chcp` để tránh lỗi
`'chcp' is not recognized`.

Cách chạy:
1. Giải nén toàn bộ thư mục dự án.
2. Nhấn đúp `start_server.bat`.
3. Giữ cửa sổ CMD mở.
4. Khi PowerShell báo máy chủ đang hoạt động tại `http://localhost:3000/`,
   mở địa chỉ đó trong trình duyệt.

Nếu máy chủ báo cổng 3000 đang được sử dụng, hãy đóng cửa sổ máy chủ GreenCare
đang chạy trước đó rồi thử lại. Không xóa file `.env` hiện có; file này chứa
cấu hình API riêng của người dùng.


## Bản cập nhật – thư viện chung, vườn riêng từng thiết bị
- **Thư viện dữ liệu cây**: lưu tập trung trên máy chủ tại `shared-plant-library.json`. Thêm/sửa/xóa hồ sơ cây sẽ tác động đến thư viện chung của tất cả thiết bị cùng truy cập máy chủ.
- **Cẩm nang bệnh**: các bệnh mới được thêm vào `shared-disease-library.json`, dùng chung trên mọi thiết bị. Bệnh mặc định có sẵn vẫn được giữ nguyên; bệnh do người dùng thêm có thể xóa khỏi thư viện chung.
- **Vườn của tôi và Lịch chăm sóc**: tiếp tục lưu trong `localStorage` của trình duyệt. Mỗi thiết bị/trình duyệt có vườn và lịch riêng; thêm/xóa cây hoặc ghi nhận tưới nước không làm thay đổi vườn ở thiết bị khác. Dùng cùng trình duyệt và hồ sơ trình duyệt để giữ dữ liệu cục bộ.
- Khi xóa cây khỏi vườn, GreenCare cũng xóa các nhiệm vụ chăm sóc gắn với tên cây đó trong lịch riêng của thiết bị hiện tại. Thư viện cây chung không bị xóa.
- Dữ liệu chia sẻ được ghi trên ổ đĩa máy chủ. Khi triển khai hosting, cần bật ổ đĩa lưu trữ bền vững và sao lưu hai tệp JSON chia sẻ định kỳ. Nếu máy chủ dùng ổ đĩa tạm thời, dữ liệu thư viện có thể mất khi khởi động lại/triển khai lại.
- Các API thư viện chia sẻ hiện chưa có đăng nhập/phân quyền; chỉ triển khai ở môi trường mà bạn tin tưởng hoặc đặt sau lớp xác thực của máy chủ.
- Các giá trị điểm tin cậy chưa có phương pháp kiểm định độc lập đã được đổi thành nhãn tham khảo, tránh gây hiểu nhầm.
- Gói chia sẻ không chứa tệp `.env`. Nếu cần AI, hãy tự tạo `.env` từ `.env.example` và nhập khóa API riêng trên máy của bạn. Không chia sẻ `.env` hoặc khóa API.
- Trong Thư viện dữ liệu cây, nút "Tư vấn bằng hồ sơ này" sẽ mở đúng hồ sơ đã chọn, kể cả khi có nhiều hồ sơ cùng tên nhưng khác giai đoạn.
- Các giá trị điểm tin cậy chưa có phương pháp kiểm định độc lập đã được đổi thành nhãn tham khảo, tránh gây hiểu nhầm.
- Gói chia sẻ không chứa tệp `.env`. Nếu cần AI, hãy tự tạo `.env` từ `.env.example` và nhập khóa API riêng trên máy của bạn. Không chia sẻ `.env` hoặc khóa API.
