# Hệ thống Trợ lý ảo tra cứu tài liệu nội bộ ứng dụng kiến trúc RAG

Dự án xây dựng hệ thống Trợ lý ảo hỗ trợ tra cứu và đọc hiểu tài liệu nội bộ ứng dụng kiến trúc RAG (Retrieval-Augmented Generation). Hệ thống hoạt động theo cơ chế tìm kiếm nội dung ngữ cảnh trước, sau đó đưa cho mô hình ngôn ngữ lớn đọc và tóm tắt lại thành câu trả lời. Giải pháp này giúp tối ưu hóa hiệu quả tìm kiếm ngữ nghĩa và ngăn chặn triệt để hiện tượng ảo giác thông tin của AI.

## Kiến trúc hệ thống

Dự án được thiết kế theo kiến trúc Microservices tối giản nhằm đảm bảo tính độc lập và dễ dàng bảo trì giữa các phân lớp. Hệ thống bao gồm ba dịch vụ độc lập:

1. Frontend (ReactJS / Vite): Giao diện người dùng tối giản, quản lý trạng thái hội thoại thời gian thực và hiển thị các nguồn trích dẫn. Mã nguồn giao diện ứng dụng phương pháp luận BEM để cấu trúc các thành phần CSS gọn gàng.
2. Main Backend (Node.js / Express): Đóng vai trò là API Gateway trung tâm. Lớp này chịu trách nhiệm điều phối luồng dữ liệu, tiếp nhận yêu cầu từ phía máy khách và chuyển tiếp sang dịch vụ AI.
3. AI Microservice (Python / FastAPI): Khối xử lý thuật toán chuyên sâu. Dịch vụ tích hợp framework LangChain để điều phối logic RAG, quản lý cơ sở dữ liệu vector bằng ChromaDB, và kết nối cổng API của Groq (Mô hình Llama 3.3 70B) để tổng hợp câu trả lời dựa trên ngữ cảnh được tra cứu.

## Yêu cầu chức năng cốt lõi

- Giao diện hỏi đáp: Cho phép người dùng nhập câu hỏi bằng ngôn ngữ tự nhiên để truy vấn tài liệu.
- Trích dẫn nguồn dữ liệu: Dưới mỗi câu trả lời, hệ thống hiển thị tường minh tên tệp tài liệu và số trang gốc được dùng để trích xuất tri thức.
- Từ chối an toàn: Nếu thông tin cần tìm không nằm trong vùng dữ liệu được nạp, hệ thống sẽ thực hiện thông báo từ chối thay vì tự tạo ra thông tin sai lệch.

## Hướng dẫn cài đặt và khởi chạy hệ thống

Để vận hành toàn bộ hệ thống trên môi trường máy cục bộ, cần kích hoạt độc lập ba dịch vụ theo các hướng dẫn chi tiết dưới đây.

### 1. Cấu hình phân lớp AI Microservice (ai-service)

Di chuyển vào thư mục chứa mã nguồn dịch vụ AI:
cd ai-service

Khởi tạo môi trường ảo Python:
python -m venv venv

Kích hoạt môi trường ảo trên hệ điều hành Windows:
.\venv\Scripts\Activate.ps1

Cài đặt danh sách các thư viện phụ thuộc:
pip install -r requirements.txt

Tạo một tệp cấu hình biến môi trường có tên chính xác là .env nằm tại thư mục gốc ai-service/ với nội dung sau:
GEMINI_API_KEY=nhập_khóa_api_gemini_của_bạn
GROQ_API_KEY=nhập_khóa_api_groq_của_bạn

Khởi chạy máy chủ dịch vụ AI bằng lệnh:
python src/main.py

Dịch vụ AI sẽ khởi động và lắng nghe các yêu cầu tại địa chỉ: http://localhost:8000

2. Cấu hình phân lớp API Gateway (backend)
   Mở một cửa sổ dòng lệnh mới và di chuyển vào thư mục backend:
   cd backend

Cài đặt toàn bộ các gói thư viện Node.js được khai báo:
npm install

Tạo một tệp cấu hình biến môi trường có tên chính xác là .env nằm tại thư mục gốc backend/ với nội dung sau:
PORT=5000
AI_SERVICE_URL=http://localhost:8000

Khởi chạy máy chủ API Gateway trong môi trường phát triển:
npm run dev

Máy chủ Express sẽ hoạt động và lắng nghe yêu cầu tại địa chỉ: http://localhost:5000

3. Cấu hình phân lớp Giao diện người dùng (frontend)
   Mở một cửa sổ dòng lệnh mới và di chuyển vào thư mục frontend:
   cd frontend

Cài đặt các gói thư viện phụ thuộc cho ứng dụng React:
npm install

Khởi chạy máy chủ phát triển giao diện của Vite:
npm run dev

Ứng dụng giao diện người dùng sẽ được kích hoạt tại địa chỉ: http://localhost:5173

QUY TRÌNH NGHIỆM THU KIỂM THỬ
Đảm bảo cả ba máy chủ dịch vụ (Cổng 8000, 5000 và 5173) đều đang hoạt động ổn định trên các cửa sổ dòng lệnh.

Mở trình duyệt web và truy cập vào địa chỉ ứng dụng: http://localhost:5173

Kiểm tra bằng cách bấm vào các câu hỏi gợi ý có sẵn hoặc nhập câu hỏi trực tiếp vào ô chat. Phản hồi thu được phải hiển thị đúng nội dung kỹ thuật kèm theo các thẻ ghi rõ số trang trích dẫn nguồn từ tài liệu gốc.

Kiểm thử khả năng chịu lỗi của hệ thống bằng cách ngắt chủ động dịch vụ tại cổng 8000. Thực hiện gửi lại câu hỏi tại giao diện, API Gateway tại cổng 5000 phải bẫy lỗi lập tức và phản hồi mã lỗi 502 Bad Gateway một cách an toàn, đảm ứng dụng không bị treo.
