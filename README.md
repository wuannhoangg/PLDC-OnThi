<p align="center">
  <img src="app/icon-192.png" width="112" alt="PLĐC Ôn thi">
</p>

<h1 align="center">PLĐC Ôn thi</h1>

<p align="center">
  Ôn thi <b>Pháp luật Việt Nam đại cương (SP1007)</b> trên iPad, điện thoại và máy tính<br>
  858 câu có giải thích từng phương án · 82 trang lý thuyết · tóm tắt nhanh
</p>

<p align="center">
  <a href="https://wuannhoangg.github.io/PLDC-OnThi/app/"><b>Mở app</b></a> ·
  <a href="https://wuannhoangg.github.io/PLDC-OnThi/">Trang giới thiệu</a>
</p>

---

## Tính năng

| Phần | Nội dung |
|---|---|
| Làm bài | Hai chế độ: hiện đáp án ngay khi chọn, hoặc làm xong mới xem |
| Ôn tổng hợp | Cả 858 câu, cả một chương hoặc từng chủ đề (xếp theo sườn ôn tập 4 chương, phần ngoài sườn để cuối), tự lưu chỗ dừng để làm tiếp |
| Đề thi thử | 40 câu ngẫu nhiên theo tỉ lệ các chương, đồng hồ 50 phút, điểm thang 10 |
| Câu sai, đánh dấu | Câu làm sai tự vào danh sách đánh dấu; bỏ từng câu, nhiều câu hoặc các câu đã làm đúng lại |
| Cần hỏi lại | 87 câu chưa chắc chắn đáp án (còn tranh cãi hoặc tài liệu khác chọn khác), mỗi câu có lý do ngắn |
| Giải thích | Vì sao đáp án đúng, vì sao từng phương án kia sai, mẹo nhớ, nguồn |
| Lý thuyết | 82 trang, mục lục, tìm kiếm không cần gõ dấu, tải về file PDF |
| Tóm tắt nhanh | Cheat sheet theo chương: con số vàng, bẫy hay gặp |
| Giao diện | JARVIS xanh, nền sáng, tối dịu; chỉnh cỡ chữ |
| Ngoại tuyến | Dùng được khi không có mạng, cài được lên màn hình chính |

## Bật trang web (một lần)

Settings › Pages › Build and deployment › Source: **Deploy from a branch** › Branch: **main**, thư mục **/ (root)** › Save. Sau 1 đến 2 phút:

- Trang giới thiệu: `https://wuannhoangg.github.io/PLDC-OnThi/`
- App ôn thi: `https://wuannhoangg.github.io/PLDC-OnThi/app/`

## Cài lên iPad

1. Mở Safari, vào địa chỉ app ở trên.
2. Bấm Chia sẻ › **Thêm vào MH chính**, rồi mở app từ biểu tượng PLĐC.
3. Trong Tổng quan, bấm **Tải lý thuyết về máy** để dùng cả khi không có mạng.

## Tiến độ

- Lưu trong trình duyệt của từng thiết bị (localStorage), không gửi đi đâu.
- Safari có thể xóa dữ liệu trang web không mở trong 7 ngày. Mở bằng biểu tượng trên màn hình chính và thỉnh thoảng bấm **Xuất file tiến độ** để sao lưu.
- File tiến độ cùng định dạng với `userdata/progress.json` của app desktop, nhập qua lại được.

## Cấu trúc repo

```
index.md, _config.yml, assets/css/   trang giới thiệu (Jekyll, theme Cayman)
sw.js                                gỡ service worker của bản cũ ở thư mục gốc
app/                                 web app, HTML/CSS/JS thuần, không thư viện ngoài
  index.html, app.css, app.js        giao diện và logic
  sw.js, manifest.webmanifest        dùng ngoại tuyến, cài lên màn hình chính
  data/questions.json                câu hỏi, đáp án, giải thích
  data/theory.json                   mục lục và chữ từng trang lý thuyết (để tìm kiếm)
  data/cheatsheet.html               tóm tắt nhanh
  assets/theory/pNNN.jpg             82 trang lý thuyết
  assets/PLDC_LyThuyet.pdf           bản PDF lý thuyết để tải về
```

Chạy thử trên máy: `python -m http.server 8000` trong thư mục repo rồi mở `http://localhost:8000/app/`. Khi sửa app, đổi `VERSION` trong `app/sw.js` để iPad tải bản mới.
