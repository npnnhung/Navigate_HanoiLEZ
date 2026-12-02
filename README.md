# Hanoi Traffic Policy Explorer – prototype v1

## Đưa lên GitHub Pages
1. Giải nén ZIP. Kiểm tra dữ liệu trước khi đưa lên repository Public.
2. Tạo repository `hanoi-policy-map`. Upload 4 file `index.html`, `app.js`, `policy-data.json`, `geometry.geojson` vào thư mục gốc, không upload nguyên file ZIP. Commit changes.
3. Settings > Pages > Build and deployment > Source: Deploy from a branch > main > /(root) > Save. Mở Visit site sau khi build thành công.
4. Không cần API key. Leaflet được tải từ unpkg, bản đồ nền từ OpenStreetMap. Nếu dùng công khai với lưu lượng lớn, lựa chọn nhà cung cấp tile phù hợp và tuân thủ điều khoản OSM.

## Xem trên máy trước khi công bố
Trong thư mục giải nén, chạy `python3 -m http.server 8000`, mở `http://localhost:8000`. Không mở trực tiếp index.html (fetch có thể bị trình duyệt chặn). Cần kết nối internet để tải Leaflet và bản đồ nền.

## Cập nhật
Lưu Excel theo cấu trúc v1; giữ các ID và ngày ISO ở dạng text. Chạy `python3 export_data.py /path/to/Hanoi_Policy_Map_Data_Model_v1.xlsx policy-data.json`. Thay file JSON trên GitHub. Khi cập nhật GeoJSON, giữ properties.feature_id khớp FEATURES và tên file geometry.geojson. Không tự tạo hình học cho các đối tượng thiếu. Công cụ xuất JSON không thay thế rà soát chất lượng dữ liệu.

## Giới hạn prototype
- Chỉ hiển thị hình học hiện có, 103/151 đối tượng; trong đó vùng LEZ, vùng 2020 và phạm vi 5014 chưa có polygon. Tất cả hình học gốc là tham chiếu.
- Lọc danh mục rule theo ngày, giờ, loại phương tiện, nhiên liệu, số chỗ, khối lượng và các điều kiện nhập. Khi thiếu dữ liệu, trả kết quả có thể liên quan; không tính quyền lưu thông. Không tự miễn quy định theo ngoại lệ; quan hệ rule chỉ hiển thị để đối chiếu.
- Chọn đối tượng trên bản đồ chỉ lọc liên kết trực tiếp SCOPE_MEMBERS INCLUDE. Chưa có giao cắt GIS, snap đường, kiểm tra hướng/làn, áp dụng EXCLUDE hình học, giải quyết xung đột, phân tích tuyến hành trình. Bật/tắt lớp bản đồ độc lập với bộ lọc quy định, nhằm tránh nhầm với kết quả pháp lý đã kiểm chứng.
- Không dùng làm bản đồ chỉ dẫn giao thông. Trước khi công bố chính thức cần xác minh văn bản, hiệu lực, thực thi, tọa độ, ngoại lệ, nguồn và giấy phép dữ liệu; triển khai kiểm thử các tình huống trong Excel. Không upload dữ liệu cá nhân hoặc thông tin nội bộ vào repo public.
