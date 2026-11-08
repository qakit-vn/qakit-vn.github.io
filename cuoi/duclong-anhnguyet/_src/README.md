# Nguồn thiệp Đức Long & Ánh Nguyệt

- `template.html`: nguồn dùng chung cho thiệp nhà trai và nhà gái.
- `moi.html`: trang tạo link tên khách; tự lấy tên miền và đường dẫn của thiệp bên cạnh thư mục `moi/`.
- `build.py`: sinh `index.html`, `nha-trai/index.html`, `nha-gai/index.html`, `moi/index.html`.

Từ thư mục `invitation`, chạy:

```powershell
python _src/build.py
python -m http.server 8080 --bind 127.0.0.1
```

Xem thiệp tại `http://127.0.0.1:8080/`, tạo link tại `http://127.0.0.1:8080/moi/`.
Link tạo ở localhost dùng để xem thử tại máy này. Khi mở `moi/` trên tên miền công khai, link được tạo sẽ sử dụng đúng tên miền đó.

Phim ngắn vẫn phát sau khi mở cửa. Khi phim kết thúc, chọn **Xem thiệp mời**, hoặc **Bỏ qua**, thiệp tự cuộn. Nút **DỪNG / TIẾP TỤC** điều khiển cuộn. Khi tương tác với lời chúc, cuộn trang dừng để khách đọc và nhập nội dung.

Danh sách lời chúc giữ toàn bộ dữ liệu và có khung cuộn riêng, giới hạn theo chiều cao của tối đa năm mục và chiều cao màn hình. Lời chúc dài được đọc tiếp bằng cuộn trong khung; không rút gọn văn bản. Lưu dự phòng trên trình duyệt cũng không còn cắt danh sách ở 30 mục.

Trang `moi/` gộp tên trùng sau khi chuẩn hóa Unicode, khoảng trắng và chữ hoa/thường; giữ cách viết của tên đầu tiên. Tên trong URL được mã hóa và đưa vào thiệp bằng `textContent`.

## Kiểm thử

`tests/verify.cjs` cần Node.js và Playwright cùng Chromium/WebKit. Script mở máy chủ tạm trên loopback, chặn mọi yêu cầu tới dịch vụ lời chúc và dùng dữ liệu giả lập. Một lần gửi lời chúc được mô phỏng hoàn toàn để kiểm tra lưu dự phòng; không ghi ra backend thật.

```powershell
# Nếu Playwright có sẵn ở vị trí khác, trỏ NODE_PATH tới node_modules đó.
node _src/tests/verify.cjs
```

Có thể truyền đường dẫn thư mục kết quả làm đối số đầu tiên để lưu báo cáo và ảnh kiểm thử bên ngoài repository. Nếu không truyền, kết quả mặc định được ghi vào `../invitation-checks/`, bên ngoài thư mục thiệp; không đưa thư mục kết quả vào commit triển khai.

Các ảnh, nhạc, địa chỉ backend, dữ liệu lễ/tiệc và metadata tên miền được giữ nguyên. Mọi thay đổi của thiệp nằm trong `cuoi/duclong-anhnguyet/`; không cần đổi cấu hình GitHub Pages hoặc phần khác của website.
