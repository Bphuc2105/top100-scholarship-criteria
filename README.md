# Top 100 Scholarship Criteria Dataset

Repo này thống kê tiêu chí săn học bổng cho các đại học top 100 thế giới và có thêm dữ liệu mã hoá từ hồ sơ người đã đạt học bổng.

## Dữ liệu có trong repo

- `data/top100_universities_scholarship_criteria.csv`: 100 trường theo bảng QS World University Rankings 2026 được trích từ bảng top 100, kèm quốc gia, landscape học bổng, tiêu chí cần chứng minh và link seed tới trang scholarship khi tìm được.[1][2][3]
- `data/winner_profiles_khs_2025.csv`: 82 hồ sơ công khai của Knight-Hennessy Scholars 2025 tại Stanford, được crawl từ từng profile và keyword-code thành các tín hiệu như academic excellence, research/publication, leadership, community/public service, global exposure và professional impact.[4][5]
- `data/winner_signal_summary.json` và `data/analysis_summary.json`: thống kê tổng hợp từ sample winner profiles.
- `index.html` + `assets/js/app.js` + `assets/css/styles.css`: web app tĩnh. Khi chọn 1 trường và nhập hồ sơ hiện tại, hệ thống tính readiness score và vẽ lộ trình theo tháng/tuần để tiến tới mục tiêu đó.
- `scripts/build_datasets.py`: script tái tạo dataset từ nguồn public.
- `scripts/analyze.py`: script tính thống kê.
- `docs/guide_vi.md`: hướng dẫn đọc dữ liệu và xây hồ sơ học bổng.
- `docs/methodology.md`: phương pháp, giới hạn và cách mở rộng.

## Kết quả thống kê nhanh từ winner profiles

Sample hiện tại gồm 82 hồ sơ Knight-Hennessy Scholars 2025. Đây là chương trình học bổng lãnh đạo tại Stanford; Knight-Hennessy công bố tiêu chí chọn gồm independence of thought, purposeful leadership và civic mindset.[4][5]

Tín hiệu xuất hiện trong public bios:

| Signal | Count | % sample |
|---|---:|---:|
| professional_impact | 68 | 82.9% |
| research_publication | 64 | 78.0% |
| community_public_service | 56 | 68.3% |
| academic_excellence | 52 | 63.4% |
| leadership_initiative | 48 | 58.5% |
| global_cross_cultural | 40 | 48.8% |

Cách hiểu đúng: đây không phải công thức đỗ, mà là pattern bằng chứng hay xuất hiện trong hồ sơ người đã đạt học bổng. Các chương trình khác cũng nhấn mạnh các cụm tương tự: Rhodes nói về academic excellence, character, leadership, energy và commitment to solving humanity’s challenges; Fulbright nói về strong academic background, intellectual curiosity, leadership/potential, mutual understanding và adaptability; Schwarzman nói về academic excellence, exceptional results và outstanding leadership qualities.[6][7][8][9]

## Chạy web planner

```bash
npm run dev
```

Mở:

```text
http://127.0.0.1:5175/
```

Cách dùng:

1. Chọn trường mục tiêu trong top 100.
2. Chọn bậc học và nhập điểm GPA, research, leadership, community impact, global exposure, professional impact, English readiness, số tháng còn lại tới deadline.
3. Bấm `Tạo lộ trình`.
4. App sẽ trả về readiness score, các gap ưu tiên, timeline theo tháng, weekly actions, checklist bằng chứng, essay spine và recommender strategy.
5. Bấm `Tải PDF lộ trình` để xuất file PDF kế hoạch cá nhân hoá. Nếu trình duyệt chặn auto-download, app sẽ hiện thêm link `vào đây để tải` và link `mở PDF trong tab mới` ngay dưới nút xuất file. Tính năng PDF chạy ngay trong trình duyệt, không cần backend; nút `In / lưu bằng trình duyệt` là fallback cuối cùng.

## Chạy lại phân tích

```bash
python3 scripts/build_datasets.py
python3 scripts/analyze.py
```

## Verify

```bash
npm test
# hoặc
python3 scripts/validate.py
```

## Gợi ý dùng repo

1. Mở `data/top100_universities_scholarship_criteria.csv` để lọc theo quốc gia/trường.
2. Với mỗi trường target, mở `scholarship_url_seed` hoặc tự search trang chính thức nếu cột này trống.
3. Mở `data/winner_profiles_khs_2025.csv` để xem winner bios thể hiện loại bằng chứng nào.
4. Dùng `docs/guide_vi.md` để lập kế hoạch hồ sơ 6–18 tháng.

## Sources

[1] QS World University Rankings 2026: Top 100 list (Careers360 mirror) — https://studyabroad.careers360.com/articles/qs-world-university-rankings
[2] QS World University Rankings 2026 official page — https://www.topuniversities.com/world-university-rankings/2026
[3] Scholars4Dev links to scholarship programs of top universities — https://www.scholars4dev.com/8801/worlds-top-100-universities-international-scholarships
[4] Knight-Hennessy Scholars overview and selection criteria — https://knight-hennessy.stanford.edu/about-knight-hennessy-scholars/overview-knight-hennessy-scholars
[5] Knight-Hennessy Scholars 2025 cohort profiles — https://knight-hennessy.stanford.edu/scholars/2025-cohort
[6] Rhodes Scholarship selection criteria — https://www.rhodeshouse.ox.ac.uk/scholarships/selection-criteria
[7] Rhodes Scholar Class of 2025 announcement — https://www.rhodeshouse.ox.ac.uk/about/latest-news/2025/january/introducing-the-rhodes-scholar-class-of-2025
[8] Fulbright FAQ: common Fulbrighter characteristics — https://fulbrightprogram.org/about/faq-contact
[9] Schwarzman Scholars admissions criteria — https://www.schwarzmanscholars.org/admissions
