# Hướng dẫn dùng dữ liệu để săn học bổng top 100

## 1. Đừng bắt đầu bằng “trường nào cho nhiều tiền?”

Hãy bắt đầu bằng fit:

- Ngành/mục tiêu nghiên cứu hoặc nghề nghiệp của mày.
- Quốc gia và bậc học: undergraduate, master, PhD, MBA, professional degree.
- Loại funding: need-based aid, merit scholarship, research assistantship, government scholarship, leadership fellowship.
- Deadline và điều kiện quốc tịch.

Sau đó dùng `data/top100_universities_scholarship_criteria.csv` để lọc danh sách trường.

## 2. Sáu nhóm bằng chứng nên có trong hồ sơ

Từ sample 82 hồ sơ Knight-Hennessy Scholars 2025, các signal nổi bật là professional impact 82.9%, research/publication 78.0%, community/public service 68.3%, academic excellence 63.4%, leadership/initiative 58.5% và global/cross-cultural exposure 48.8%.[4][5]

Biến thành checklist thực chiến:

### A. Academic excellence

Bằng chứng:
- GPA/rank mạnh.
- Coursework khó, thesis/honors.
- Giải thưởng học thuật.
- Recommendation nói rõ mày thuộc nhóm top bao nhiêu phần trăm.

### B. Research / publication / intellectual output

Bằng chứng:
- Research assistant, thesis, paper, poster, patent, open-source project, policy report.
- Có câu hỏi nghiên cứu rõ, không chỉ “em thích ngành này”.
- Nếu chưa có publication, làm project có output public: dataset, website, paper draft, demo, field report.

### C. Leadership / initiative

Bằng chứng:
- Founder/co-founder/lead một dự án.
- Dẫn team có kết quả đo được.
- Tự tạo initiative khi chưa ai giao.
- Có impact: số người dùng, tiền gây quỹ, policy thay đổi, sản phẩm triển khai, cộng đồng được phục vụ.

### D. Community / public service

Bằng chứng:
- Dự án phục vụ nhóm cụ thể, đặc biệt underserved communities.
- Mentoring, education access, health equity, environment, public policy.
- Không chỉ tình nguyện ngắn hạn; tốt nhất là có continuity và ownership.

### E. Global / cross-cultural

Bằng chứng:
- Làm việc với cộng đồng/quốc gia/ngôn ngữ khác.
- Dự án có góc nhìn quốc tế.
- Chứng minh adaptability, mutual understanding, cultural humility.

### F. Professional impact

Bằng chứng:
- Internship/job tạo output thật.
- Startup, sản phẩm, hospital/project, government/policy, lab/industry.
- Có metrics và người xác nhận.

## 3. Công thức chọn học bổng theo quốc gia

### Mỹ

Nhiều trường top private dùng need-based aid, còn merit full-ride cho international ít hơn. Cần CSS/financial aid docs, essays mạnh và external fellowships.

### Anh

Tập trung vào scholarships trung tâm của trường, college scholarships và external awards như Rhodes, Chevening, Commonwealth, Clarendon, Gates Cambridge. Với Oxford/Cambridge, fit với college/department rất quan trọng.

### Singapore / Hong Kong

Hay có entrance merit, government-linked hoặc bonded scholarships. Cần hồ sơ học thuật mạnh, leadership, phỏng vấn tốt và đôi khi cam kết làm việc.

### Australia / Canada

Có international merit, research training/stipend, named scholarships. Undergraduate thường cạnh tranh cao; graduate research cần supervisor fit.

### Châu Âu

Nhiều học bổng master/excellence hoặc government/foundation: DAAD, Eiffel, ETH ESOP, NL/Sweden scholarship. Cần SOP rõ và academic fit.

## 4. Lộ trình 12 tháng

### Tháng 1–2: chọn thesis hồ sơ

Viết 1 câu:

> Tôi muốn học X ở Y để giải quyết Z cho nhóm/ngành W, dựa trên bằng chứng A/B/C tôi đã làm.

Nếu câu này mơ hồ, đừng nộp vội.

### Tháng 3–5: tạo evidence gap

Chọn 1–2 signal yếu nhất và build bằng chứng:

- Thiếu research → làm RA/project/paper draft.
- Thiếu leadership → lead một initiative nhỏ có metrics.
- Thiếu service → làm dự án cộng đồng liên tục 8–12 tuần.
- Thiếu English → IELTS/TOEFL sớm.

### Tháng 6–8: shortlist và match funding

Tạo bảng 15–25 trường:

- reach / target / safer.
- deadline.
- học bổng nào.
- yêu cầu riêng.
- recommender phù hợp.

### Tháng 9–10: viết essays

Mỗi essay phải có:

- Claim: mày là ai / muốn giải quyết gì.
- Evidence: ví dụ thật, metric thật.
- Reflection: học được gì, thay đổi ra sao.
- Fit: vì sao trường/học bổng này là bước tiếp theo.

### Tháng 11–12: phỏng vấn và backup

Chuẩn bị 10 câu:

- Why this field?
- Why this university?
- Why this scholarship?
- Tell me about a leadership failure.
- What impact have you created?
- What will you do after graduation?
- How will you contribute to cohort/community?

## 5. Cách đọc winner profile trong repo

Mở `data/winner_profiles_khs_2025.csv`.

Các cột signal là 0/1, được keyword-code từ bio công khai:

- `academic_excellence`
- `research_publication`
- `leadership_initiative`
- `community_public_service`
- `global_cross_cultural`
- `professional_impact`

Đọc `bio_excerpt` để học cách người đạt học bổng kể bằng chứng: họ thường không nói chung chung “passionate”; họ đưa tổ chức, dự án, lab, award, cộng đồng, kết quả.

## 6. Template tự chấm hồ sơ

Chấm mỗi mục 0–3:

| Tiêu chí | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Academic | yếu/chưa rõ | đủ điều kiện | mạnh | top cohort/award/thesis |
| Research/output | chưa có | project nhỏ | RA/thesis/output | paper/patent/public product |
| Leadership | member | role nhỏ | lead team | founder/large impact |
| Service/impact | rời rạc | volunteer | project liên tục | impact đo được |
| Fit | chung chung | fit ngành | fit faculty/program | fit cực rõ + future plan |
| Essays | kể lại CV | có story | có reflection | thesis sắc + evidence |
| Recommendations | generic | tốt | specific | top-X% + examples |

Nếu tổng dưới 14/21, nên build thêm evidence trước khi nộp các học bổng cực cạnh tranh.

## Sources

[4] Knight-Hennessy Scholars overview and selection criteria — https://knight-hennessy.stanford.edu/about-knight-hennessy-scholars/overview-knight-hennessy-scholars
[5] Knight-Hennessy Scholars 2025 cohort profiles — https://knight-hennessy.stanford.edu/scholars/2025-cohort
