# Navigate Hanoi LEZ — Policy Explorer v2

Bản nghiên cứu dựa trên `Nội dung.docx`, không phải ứng dụng chỉ dẫn lưu thông. Không suy luận phương tiện được phép đi vào vùng chỉ từ màu bản đồ. Hình học lấy từ bộ KML tham chiếu v1; chưa có polygon 2013/2020 và phần lớn tuyến ngoại lệ chưa có tọa độ. Các tuyến trùng phạm vi được tái sử dụng tham chiếu, không có xác nhận lịch sử. LEZ chưa đủ thông tin trong Word để tự động tính tiêu chí khí thải/nhiên liệu. Phố đi bộ và xe trên 16 chỗ là lớp tham chiếu riêng, không được tính tự động vào bộ lọc xe tải.

## Cập nhật GitHub Pages hiện có
1. Giải nén ZIP. Upload **4 file** `index.html`, `app.js`, `policy-data.json`, `geometry.geojson` vào root của repository `Navigate_HanoiLEZ`, thay thế file cùng tên. Commit cùng một lần. Không upload nguyên ZIP, không thay đổi cấu hình Pages, giữ `.nojekyll` hiện có.
2. Khi Actions báo thành công, mở trang GitHub Pages và tải lại không dùng cache (Cmd+Shift+R).
3. Excel là file quản trị; không cần upload lên repo công khai. Lưu `export_data.py` trên máy để cập nhật JSON sau này. Dùng `python3 export_data.py Hanoi_Policy_Map_Input_v2.xlsx policy-data.json` (Python 3, không cần cài thêm gói). Dùng ngày dạng văn bản YYYY-MM-DD; các ngưỡng khối lượng phải là số, các cờ inclusive phải là boolean TRUE/FALSE. Không chỉnh sửa tên sheet/cột/ID. `geometry.geojson` cập nhật riêng, id phải trùng geometry_id trong SPATIAL.
4. Thử loại xe tải thông dụng 1.800 kg lúc 08:00 và chọn các thời kỳ; QĐ06/QĐ24/QĐ01 = hạn chế, QĐ52 = cần chấp thuận. Thử 1.400 kg lúc 10:00 để thấy thay đổi từ 2020. Đúng 1.500 kg năm 2020 = cần xác minh. Không suy diễn các kết quả này thành quyết định lưu thông.

## Kiểm thử
`node test_engine.js` chạy 24 ca tính quy tắc, 9 ca biên ngày và 2 ca phân cấp thẩm quyền. `test-results.json` chứa kết quả 24 ca chính. Không cần upload test files để chạy website. Bộ lọc chỉ thực thi nhóm xe tải thông dụng, pickup/VAN, quá khổ; các nhóm chuyên dùng, khách, khác đọc qua danh mục.

## Hoàn thiện hình học
Từ hai bản đồ My Maps trong Word: menu 3 chấm cạnh tên bản đồ > Export to KML/KMZ > chọn toàn bộ bản đồ, lưu KML/KMZ. Gửi hai file xuất; cần xác định tên lớp/tuyến và các giai đoạn trước khi ghép vào SPATIAL. Không cần mở quyền công khai bản đồ riêng tư. Các ranh giới được số hóa từ nguồn chính thức cần kiểm tra và xác minh trước công bố.
