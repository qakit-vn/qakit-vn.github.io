# Thiệp Đức Tuyên & Thu Nga (nhà trai)

- `template.html`: nguồn duy nhất của thiệp. `moi.html`: trang tạo link có tên khách (`?khach=`).
- Build (từ thư mục `cuoi/thunga-ductuyen`): `python3 _src/build.py .` → `index.html`, `moi/index.html`.
- Lời chúc: API `https://autogen-testcase.duckdns.org/wishes`, khóa riêng `site=tn-dt` (không lẫn với `dl-an-*`). Mất mạng thì lưu localStorage `tn-dt-wishes` và tự gửi lại khi mở thiệp.
- Nhạc nền: `audio/bg.m4a` (AAC 96k) + `audio/bg.mp3` (dự phòng), từ goi-contim-lam-qua.mp3, lặp vòng.
- Xem nhanh bỏ qua màn mở thiệp: thêm `#mo` vào cuối link.
