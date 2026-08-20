/*
 * Scholarship Planner — static, no backend.
 * Reads data/top100_universities_scholarship_criteria.csv + data/winner_signal_summary.json,
 * scores the user's profile against the selected school and renders a Vietnamese action plan.
 * Planning guidance only: it does not predict or guarantee an admission/scholarship outcome.
 */
'use strict';

const CSV_PATH = 'data/top100_universities_scholarship_criteria.csv';
const SIGNAL_SUMMARY_PATH = 'data/winner_signal_summary.json';
const STORAGE_KEY = 'scholarship-planner-profile-v1';

const SIGNALS = [
  { key: 'academic_excellence', label: 'Học thuật (GPA, giải thưởng)', short: 'Học thuật' },
  { key: 'research_publication', label: 'Research / publication', short: 'Research' },
  { key: 'leadership_initiative', label: 'Leadership / initiative', short: 'Leadership' },
  { key: 'community_public_service', label: 'Community / public service', short: 'Cộng đồng' },
  { key: 'global_cross_cultural', label: 'Global / cross-cultural', short: 'Quốc tế' },
  { key: 'professional_impact', label: 'Professional impact', short: 'Nghề nghiệp' },
];

/* Fallback nếu file summary không đọc được (số liệu trong data/winner_signal_summary.json). */
const FALLBACK_SIGNAL_PCT = {
  academic_excellence: 63.4,
  research_publication: 78.0,
  leadership_initiative: 58.5,
  community_public_service: 68.3,
  global_cross_cultural: 48.8,
  professional_impact: 82.9,
};

const ACTION_LIBRARY = {
  academic_excellence: [
    'Dành 3 buổi/tuần cho 2 môn có trọng số cao nhất trong ngành nộp hồ sơ; mục tiêu kéo GPA kỳ này lên rõ rệt.',
    'Mỗi tuần gặp/nhắn 1 giảng viên để hỏi sâu 1 chủ đề — vừa học tốt hơn vừa xây quan hệ để xin thư giới thiệu.',
    'Ghi lại điểm số, xếp hạng lớp, môn nâng cao đã học vào file "academic evidence" để dùng khi khai hồ sơ.',
    'Đăng ký 1 khoá nâng cao hoặc 1 kỳ thi/cuộc thi học thuật mỗi học kỳ để có mốc thành tích mới.',
  ],
  research_publication: [
    'Mỗi tuần đọc và tóm tắt 2 paper của khoa/giáo sư ở trường mục tiêu, lưu vào bảng "research fit".',
    'Dành ít nhất 6 giờ/tuần cho 1 đề tài duy nhất (RA, khoá luận, hoặc side project có dữ liệu thật).',
    'Cuối mỗi tháng viết 1 bản cập nhật 1 trang: câu hỏi nghiên cứu, phương pháp, kết quả sơ bộ.',
    'Nhắm 1 hội thảo/workshop có deadline trong 6 tháng tới và làm ngược từ deadline đó.',
    'Xin làm đồng tác giả hoặc trợ lý phân tích dữ liệu cho 1 nghiên cứu đang chạy trong khoa.',
  ],
  leadership_initiative: [
    'Nhận (hoặc tạo) 1 vai trò có trách nhiệm rõ ràng: ngân sách, nhân sự, hoặc KPI cụ thể.',
    'Mỗi tuần ghi lại 3 số liệu vai trò của bạn tạo ra: số người tham gia, số tiền gây quỹ, % tăng trưởng.',
    'Xây quy trình bàn giao/đào tạo người kế nhiệm — hội đồng đánh giá cao leadership để lại hệ thống.',
    'Mỗi tháng phỏng vấn 1 người bạn từng dẫn dắt, xin quote cụ thể để dùng trong essay và thư giới thiệu.',
  ],
  community_public_service: [
    'Chọn 1 vấn đề cộng đồng duy nhất và cam kết tối thiểu 4 giờ/tuần trong 6 tháng liên tục.',
    'Thiết kế cách đo tác động ngay từ đầu: số người hưởng lợi, khảo sát trước–sau, chi phí trên mỗi người.',
    'Mỗi tháng công bố 1 bản báo cáo ngắn (post, newsletter) để tạo dấu vết công khai kiểm chứng được.',
    'Kết nối với 1 tổ chức địa phương/NGO để dự án có đối tác xác nhận thay vì chỉ là hoạt động cá nhân.',
  ],
  global_cross_cultural: [
    'Ứng tuyển 1 chương trình quốc tế mỗi tháng: exchange, summer school, học bổng hội nghị, cuộc thi toàn cầu.',
    'Tham gia 1 cộng đồng/dự án đa quốc gia và đóng góp hằng tuần để có bằng chứng cộng tác xuyên biên giới.',
    'Mỗi tuần trao đổi với 1 sinh viên/alumni của trường mục tiêu để hiểu môi trường và lấy chi tiết cho essay.',
    'Duy trì ngoại ngữ thứ hai hoặc tìm việc/dự án có khách hàng, dữ liệu ở nước khác.',
  ],
  professional_impact: [
    'Viết lại CV theo công thức "hành động → kết quả có số" cho từng đầu việc, cập nhật mỗi tháng.',
    'Chủ động nhận 1 dự án có kết quả đo được trong 3 tháng và xin được nêu tên trong báo cáo nội bộ.',
    'Mỗi tuần dành 2 giờ xây portfolio công khai: case study, sản phẩm, repo, hoặc bài phân tích ngành.',
    'Xin feedback 1–1 hằng tháng từ quản lý và lưu lại đánh giá bằng văn bản để dùng cho thư giới thiệu.',
  ],
  english_test: [
    'Đặt lịch thi thật ngay bây giờ — có ngày thi cố định là cách duy nhất để việc ôn không trôi.',
    'Mỗi tuần: 2 bài full test bấm giờ, 3 buổi speaking 30 phút, 2 bài writing được chấm.',
    'Ghi lại điểm từng kỹ năng theo tuần; kỹ năng thấp nhất được chia gấp đôi thời gian ôn.',
  ],
  application_craft: [
    'Mỗi tuần đọc 1 trang chính thức về học bổng/khoa của trường mục tiêu và ghi lại yêu cầu vào bảng theo dõi.',
    'Duy trì bảng deadline: học bổng trường, học bổng chính phủ, quỹ ngoài — kèm ngày, giấy tờ, người viết thư.',
  ],
};

const EVIDENCE_LIBRARY = {
  academic_excellence: [
    'Bảng điểm chính thức (tiếng Anh) + bảng quy đổi thang điểm',
    'Xác nhận xếp hạng lớp/khoá hoặc phần trăm top nếu có',
    'Giấy chứng nhận giải thưởng, học bổng đã nhận',
    'Danh sách môn nâng cao / đề tài khoá luận',
  ],
  research_publication: [
    'Danh mục công trình (paper, preprint, poster, báo cáo hội thảo) có link DOI/arXiv',
    'Research statement 1–2 trang nêu câu hỏi nghiên cứu và hướng muốn theo ở trường mục tiêu',
    'Thư/email xác nhận vai trò trong lab hoặc dự án nghiên cứu',
    'Sản phẩm kỹ thuật kiểm chứng được: repo, dataset, notebook, mô hình',
  ],
  leadership_initiative: [
    'Bản mô tả vai trò: thời gian, quy mô nhóm, ngân sách quản lý',
    'Số liệu kết quả trước–sau khi bạn nhận vai trò',
    'Ảnh/biên bản/bài đăng chứng minh hoạt động đã diễn ra',
    'Xác nhận từ tổ chức hoặc người kế nhiệm',
  ],
  community_public_service: [
    'Log giờ tình nguyện có xác nhận của tổ chức',
    'Báo cáo tác động: số người hưởng lợi, khảo sát, phản hồi người thụ hưởng',
    'Thư cảm ơn/đối tác từ NGO, trường học, chính quyền địa phương',
    'Đường link công khai tới dự án hoặc bài báo đưa tin',
  ],
  global_cross_cultural: [
    'Chứng nhận exchange, summer school, hội nghị quốc tế',
    'Bằng chứng làm việc với nhóm/khách hàng ở nước khác',
    'Chứng chỉ ngoại ngữ khác ngoài tiếng Anh (nếu có)',
    'Ghi chú kết nối với alumni/khoa của trường mục tiêu',
  ],
  professional_impact: [
    'CV 1–2 trang theo chuẩn quốc tế, mỗi gạch đầu dòng có số liệu',
    'Thư xác nhận công tác, hợp đồng hoặc bảng lương (khi học bổng yêu cầu kinh nghiệm)',
    'Case study/portfolio mô tả vấn đề – giải pháp – kết quả',
    'Đánh giá hiệu suất hoặc thư khen từ quản lý',
  ],
};

const ESSAY_SPINE = {
  academic_excellence: 'chiều sâu học thuật và cách bạn biến kiến thức thành câu hỏi riêng',
  research_publication: 'một câu hỏi nghiên cứu bạn theo đuổi bền bỉ và vì sao trường này là nơi trả lời nó',
  leadership_initiative: 'một tình huống bạn dẫn dắt khi chưa có ai trao quyền cho bạn',
  community_public_service: 'một cộng đồng cụ thể bạn phục vụ và thay đổi đo được mà bạn tạo ra',
  global_cross_cultural: 'khoảnh khắc bạn làm việc qua khác biệt văn hoá và học được điều không thể học ở nhà',
  professional_impact: 'một vấn đề thực tế trong công việc bạn giải quyết và hệ quả của nó với người dùng/tổ chức',
};

const RECOMMENDER_MAP = {
  academic_excellence: 'Giảng viên dạy môn chuyên ngành cho bạn điểm cao nhất — người nói được bạn thuộc top bao nhiêu phần trăm.',
  research_publication: 'Người hướng dẫn nghiên cứu/khoá luận — người mô tả được đóng góp kỹ thuật cụ thể của bạn.',
  leadership_initiative: 'Người từng chứng kiến bạn dẫn dắt: cố vấn CLB, trưởng ban tổ chức, đồng sáng lập.',
  community_public_service: 'Đại diện tổ chức cộng đồng/NGO nơi bạn phục vụ — người xác nhận tác động thật.',
  global_cross_cultural: 'Người giám sát ở môi trường quốc tế: điều phối exchange, quản lý ở nhóm đa quốc gia.',
  professional_impact: 'Quản lý trực tiếp gần nhất — người trích được số liệu kết quả bạn tạo ra.',
};

const COUNTRY_NOTES = {
  'United States': [
    'Bậc đại học ở Mỹ chủ yếu là need-based aid: nộp CSS Profile/ISFAA và hỏi rõ trường có need-blind cho quốc tế hay không.',
    'Bậc sau đại học, tiền thường đến từ funding của khoa (RA/TA), fellowship nội bộ và quỹ ngoài — liên hệ khoa, không chỉ phòng tài chính.',
    'Chuẩn bị hồ sơ tài chính của gia đình sớm; thiếu giấy tờ tài chính là lý do trượt aid phổ biến hơn thiếu thành tích.',
  ],
  'United Kingdom': [
    'Kết hợp học bổng của trường/college với quỹ ngoài: Chevening, Commonwealth, Clarendon, Gates Cambridge.',
    'Chevening yêu cầu kinh nghiệm làm việc và 4 essay về leadership, networking, chọn trường, kế hoạch sự nghiệp — viết sớm.',
    'Nhiều học bổng UK đóng trước cả deadline nhập học: kiểm tra ngày của từng quỹ riêng, đừng dùng chung một mốc.',
  ],
  'Australia': [
    'Ưu tiên research training scholarship (RTP) và học bổng quốc tế của trường; PhD gần như phải có supervisor đồng ý trước.',
    'Viết email tiếp cận supervisor kèm research proposal 1–2 trang, đây là bước quyết định.',
  ],
  'Canada': [
    'Entrance award thường tự động xét theo hồ sơ nhập học, nhưng các giải lớn (ví dụ Pearson ở Toronto) cần trường cấp 3 đề cử.',
    'Kiểm tra hạn đề cử của trường bạn đang học — hạn này thường sớm hơn hạn nộp hồ sơ nhiều tháng.',
  ],
  'Germany': [
    'DAAD và các quỹ chính trị/tôn giáo là nguồn chính; hồ sơ DAAD nặng về động cơ học tập và kế hoạch quay về đóng góp.',
    'Học phí thấp nên trọng tâm là chi phí sinh hoạt: Deutschlandstipendium, quỹ khoa, và tài khoản phong toả.',
  ],
  'France': [
    'Eiffel Excellence do trường đề cử, không nộp trực tiếp — phải liên hệ khoa/phòng quốc tế rất sớm.',
    'Kiểm tra chương trình dạy bằng tiếng Anh và yêu cầu tiếng Pháp cho từng ngành.',
  ],
  'Japan': [
    'Hai đường MEXT: qua đại sứ quán (nộp sớm hơn một năm) hoặc qua trường đề cử.',
    'Có giáo sư nhận trước làm tăng mạnh cơ hội; chuẩn bị research plan theo mẫu MEXT.',
  ],
  'China (Mainland)': [
    'Chinese Government Scholarship (CSC) nộp qua đại sứ quán hoặc trường; cần agency number của trường.',
    'Các chương trình leadership như Schwarzman/Yenching xét riêng, nặng về lãnh đạo và tác động xã hội.',
  ],
  'Hong Kong SAR': [
    'Entrance scholarship xét theo thành tích đầu vào; bậc PhD có Hong Kong PhD Fellowship Scheme với hạn rất sớm (thường tháng 12).',
  ],
  'Singapore': [
    'Nhiều học bổng có ràng buộc làm việc sau tốt nghiệp (bond) — đọc kỹ điều khoản trước khi nhận.',
    'Học bổng nghiên cứu (SINGA, president fellowship) yêu cầu hồ sơ nghiên cứu mạnh.',
  ],
  'South Korea': [
    'Global Korea Scholarship (GKS) nộp qua đại sứ quán hoặc trường, có yêu cầu học tiếng Hàn 1 năm.',
    'Điểm TOPIK và thư động lực rõ ràng về Hàn Quốc là điểm cộng lớn.',
  ],
  'Switzerland': [
    'Học bổng chủ yếu ở bậc master/PhD (excellence scholarship, quỹ bang); ít suất toàn phần cho bậc cử nhân.',
    'Swiss Government Excellence Scholarship nộp qua đại sứ quán, hạn thường trước tháng 11.',
  ],
  'Netherlands': [
    'Holland Scholarship và học bổng excellence của trường thường có hạn tháng 1–2, sớm hơn hạn nhập học.',
  ],
};

const DEFAULT_COUNTRY_NOTES = [
  'Kiểm tra cả ba nguồn tiền: học bổng của trường, học bổng chính phủ nước sở tại, và quỹ ngoài dành cho sinh viên quốc tế.',
  'Xác nhận lại điều kiện quốc tịch, bậc học và ngành được tài trợ trên trang chính thức trước khi đầu tư thời gian.',
];

const LANDSCAPE_RULES = [
  { test: /need-based/i, weights: { community_public_service: 1.1, leadership_initiative: 1.1 } },
  { test: /Rhodes|Chevening|Commonwealth|Clarendon|Gates/i, weights: { leadership_initiative: 1.2, community_public_service: 1.15, professional_impact: 1.1 } },
  { test: /research training|research fellowships|research scholarships/i, weights: { research_publication: 1.2 } },
  { test: /Government Scholarship|MEXT|Global Korea|DAAD|Eiffel/i, weights: { academic_excellence: 1.15, global_cross_cultural: 1.1 } },
  { test: /bonded/i, weights: { professional_impact: 1.15, leadership_initiative: 1.1 } },
  { test: /leadership programs/i, weights: { leadership_initiative: 1.2, community_public_service: 1.1 } },
];

const DEGREE_WEIGHTS = {
  undergraduate: { academic_excellence: 1.2, research_publication: 0.7, professional_impact: 0.6, leadership_initiative: 1.1 },
  master: { professional_impact: 1.1, academic_excellence: 1.05 },
  phd: { research_publication: 1.35, academic_excellence: 1.1, professional_impact: 0.85 },
  mba: { professional_impact: 1.35, leadership_initiative: 1.25, research_publication: 0.6 },
};

const DEGREE_LABELS = {
  undergraduate: 'Undergraduate',
  master: 'Master',
  phd: 'PhD / nghiên cứu',
  mba: 'MBA / professional',
};

const state = {
  universities: [],
  signalPct: FALLBACK_SIGNAL_PCT,
  signalMeta: null,
  plan: null,
};

/* Thư viện PDF nạp lazy từ CDN, chỉ khi người dùng bấm nút xuất. Không có mạng → fallback window.print(). */
const PDF_ASSETS = {
  jspdf: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js',
  html2canvas: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
};
const PDF_SCRIPT_TIMEOUT_MS = 12000;
const A4_PT = { width: 595.28, height: 841.89 };
const PDF_SHEET_WIDTH_PX = 794; /* A4 ở 96dpi */

/* ---------------------------------------------------------------- utils */

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function round(n, digits) {
  const f = Math.pow(10, digits || 0);
  return Math.round(n * f) / f;
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const src = text.replace(/^﻿/, '');

  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i += 1; } else { quoted = false; }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(field); field = '';
    } else if (ch === '\n') {
      row.push(field); field = ''; rows.push(row); row = [];
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  if (!rows.length) return [];

  const header = rows.shift().map((h) => h.trim());
  return rows
    .filter((r) => r.some((cell) => cell.trim() !== ''))
    .map((r) => {
      const obj = {};
      header.forEach((key, idx) => { obj[key] = (r[idx] || '').trim(); });
      return obj;
    });
}

function monthLabel(offsetMonths) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + Math.round(offsetMonths));
  return `${d.getMonth() + 1}/${d.getFullYear()}`;
}

function rankTier(rank) {
  if (rank <= 10) return { label: 'Top 10 thế giới', boost: 10, weight: { academic_excellence: 1.15, research_publication: 1.2 } };
  if (rank <= 25) return { label: 'Top 25 thế giới', boost: 6, weight: { academic_excellence: 1.1, research_publication: 1.1 } };
  if (rank <= 50) return { label: 'Top 50 thế giới', boost: 3, weight: { academic_excellence: 1.05, research_publication: 1.05 } };
  return { label: 'Top 100 thế giới', boost: 0, weight: {} };
}

function splitCriteria(text) {
  return String(text || '').split(';').map((s) => s.trim()).filter(Boolean);
}

function scholarshipLinks(uni) {
  const links = [];
  if (uni.scholarship_url_seed) {
    links.push({ label: 'Trang học bổng (seed từ dataset)', href: uni.scholarship_url_seed });
  }
  const q = encodeURIComponent(`${uni.university} scholarships international students`);
  links.push({ label: 'Tìm trang chính thức mới nhất', href: `https://www.google.com/search?q=${q}` });
  return links;
}

/* ------------------------------------------------------------- scoring */

function normalizedWeights(uni, degree, signalPct) {
  const tier = rankTier(Number(uni.qs_2026_rank) || 100);
  const raw = {};
  let total = 0;
  SIGNALS.forEach(({ key }) => {
    let w = (signalPct[key] || 50) / 100;
    w *= tier.weight[key] || 1;
    w *= (DEGREE_WEIGHTS[degree] || {})[key] || 1;
    LANDSCAPE_RULES.forEach((rule) => {
      if (rule.test.test(uni.scholarship_landscape || '')) w *= rule.weights[key] || 1;
    });
    raw[key] = w;
    total += w;
  });
  const out = {};
  SIGNALS.forEach(({ key }) => { out[key] = raw[key] / total; });
  return out;
}

function targetLevels(uni, signalPct) {
  const tier = rankTier(Number(uni.qs_2026_rank) || 100);
  const out = {};
  SIGNALS.forEach(({ key }) => {
    out[key] = clamp(40 + (signalPct[key] || 50) * 0.5 + tier.boost, 40, 95);
  });
  return out;
}

/**
 * Điểm sẵn sàng: so hồ sơ hiện tại với mức target suy ra từ rank trường + % tín hiệu winner.
 * Trả về cả breakdown từng tín hiệu, khoảng trống ưu tiên và mức khả thi theo thời gian.
 */
function calculateReadinessScore(uni, profile, signalPct) {
  const weights = normalizedWeights(uni, profile.degree, signalPct);
  const targets = targetLevels(uni, signalPct);

  const breakdown = SIGNALS.map(({ key, label, short }) => {
    const score = clamp(profile.signals[key], 0, 100);
    const target = targets[key];
    const gap = Math.max(0, target - score);
    return {
      key,
      label,
      short,
      score: round(score, 1),
      target: round(target, 1),
      winnerPct: signalPct[key] || 0,
      weight: weights[key],
      gap: round(gap, 1),
      coverage: round(clamp((score / target) * 100, 0, 100), 0),
      priority: round(gap * weights[key], 2),
    };
  });

  const weighted = breakdown.reduce((sum, s) => sum + (s.coverage * s.weight), 0);
  const englishScore = clamp(profile.english, 0, 100);
  const overall = round(clamp(weighted * 0.85 + englishScore * 0.15, 0, 100), 0);

  const months = profile.months;
  const totalGap = breakdown.reduce((sum, s) => sum + s.gap * s.weight, 0);
  const monthsNeeded = clamp(Math.ceil(totalGap / 3) + (englishScore < 70 ? 3 : 1), 2, 30);
  const feasibility = round(clamp((months / monthsNeeded) * 100, 0, 100), 0);

  const gaps = breakdown.slice().sort((a, b) => b.priority - a.priority);

  return {
    overall,
    profileScore: round(weighted, 0),
    englishScore: round(englishScore, 0),
    feasibility,
    monthsNeeded,
    verdict: verdictFor(overall),
    weights,
    targets,
    breakdown,
    gaps,
    focus: gaps.filter((g) => g.gap > 0).slice(0, 3),
  };
}

function verdictFor(overall) {
  if (overall >= 80) return { level: 'strong', label: 'Hồ sơ mạnh — tập trung vào cách kể chuyện và chọn đúng quỹ' };
  if (overall >= 65) return { level: 'good', label: 'Nền tốt — cần bổ sung chiều sâu ở vài mảng' };
  if (overall >= 45) return { level: 'mid', label: 'Đang xây — còn khoảng trống rõ, cần kế hoạch dài hơi' };
  return { level: 'early', label: 'Giai đoạn sớm — ưu tiên tạo bằng chứng nền trước khi nộp' };
}

/* -------------------------------------------------------------- planning */

function buildTimeline(months, readiness, uni) {
  let template;
  if (months >= 12) {
    template = [
      { name: 'Giai đoạn 1 — Chốt mục tiêu & xây nền', share: 0.3 },
      { name: 'Giai đoạn 2 — Tạo bằng chứng chiều sâu', share: 0.34 },
      { name: 'Giai đoạn 3 — Chuẩn hoá & viết hồ sơ', share: 0.22 },
      { name: 'Giai đoạn 4 — Nộp & phỏng vấn', share: 0.14 },
    ];
  } else if (months >= 6) {
    template = [
      { name: 'Giai đoạn 1 — Chốt mục tiêu & bịt khoảng trống lớn nhất', share: 0.35 },
      { name: 'Giai đoạn 2 — Bằng chứng + thi chuẩn hoá', share: 0.4 },
      { name: 'Giai đoạn 3 — Viết hồ sơ, xin thư & nộp', share: 0.25 },
    ];
  } else if (months >= 3) {
    template = [
      { name: 'Giai đoạn 1 — Triage: giữ những gì chứng minh được ngay', share: 0.4 },
      { name: 'Giai đoạn 2 — Hoàn thiện hồ sơ & nộp', share: 0.6 },
    ];
  } else {
    template = [
      { name: 'Giai đoạn 1 — Nộp cho kỳ này với hồ sơ hiện có', share: 0.5 },
      { name: 'Giai đoạn 2 — Khởi động ngay lộ trình cho kỳ kế tiếp', share: 0.5 },
    ];
  }

  const focusNames = readiness.focus.map((f) => f.short);
  const primary = readiness.focus[0];
  const needsEnglish = readiness.englishScore < 70;
  let cursor = 0;

  return template.map((phase, idx) => {
    const start = cursor;
    const length = Math.max(1, Math.round(months * phase.share));
    cursor = Math.min(months, start + length);
    const isFirst = idx === 0;
    const isLast = idx === template.length - 1;
    const objectives = [];
    const milestones = [];

    if (isFirst) {
      objectives.push(`Chốt danh sách 1 trường mục tiêu (${uni.university}) + 3 trường an toàn cùng nhóm tài trợ.`);
      objectives.push('Lập bảng deadline cho từng học bổng: ngày, giấy tờ, người viết thư giới thiệu.');
      if (primary) objectives.push(`Khởi động mảng yếu nhất: ${primary.label} (hiện ${primary.score}/100, mức tham chiếu ${primary.target}).`);
      milestones.push('Bảng theo dõi học bổng hoàn chỉnh với ngày cụ thể');
      milestones.push('Chọn xong 1 dự án/đề tài chủ lực để theo tới cuối lộ trình');
      if (needsEnglish) milestones.push('Đặt lịch thi IELTS/TOEFL và có điểm thi thử đầu tiên');
    } else if (isLast) {
      objectives.push('Hoàn thiện essay bản cuối, CV, bảng điểm dịch công chứng và toàn bộ biểu mẫu tài chính.');
      objectives.push('Nộp trước hạn tối thiểu 7 ngày; lưu lại toàn bộ email xác nhận.');
      objectives.push('Luyện phỏng vấn: 5 buổi mock, mỗi buổi 1 người khác nhau.');
      milestones.push('Toàn bộ hồ sơ nộp xong trước hạn');
      milestones.push('Ít nhất 2 thư giới thiệu đã được người viết gửi trực tiếp');
    } else if (idx === 1) {
      objectives.push(`Dồn lực vào ${focusNames.join(', ') || 'các mảng ưu tiên'} với kết quả đo được, không chỉ hoạt động.`);
      objectives.push('Mỗi tháng ghi lại 1 bằng chứng mới vào evidence folder (link, số liệu, thư xác nhận).');
      if (needsEnglish) objectives.push('Thi chứng chỉ tiếng Anh trong giai đoạn này để còn thời gian thi lại.');
      milestones.push('Có ít nhất 2 bằng chứng mới kiểm chứng được');
      milestones.push(needsEnglish ? 'Điểm tiếng Anh chính thức đạt ngưỡng của trường' : 'Điểm tiếng Anh còn hiệu lực tới hạn nộp');
    } else {
      objectives.push('Viết bản nháp 1 của tất cả essay và gửi cho 2 người phản biện.');
      objectives.push('Gửi brief cho người viết thư giới thiệu: CV, mục tiêu, 3 câu chuyện muốn họ nhấn.');
      milestones.push('Nháp essay hoàn chỉnh + 1 vòng chỉnh sửa theo phản hồi');
      milestones.push('Người viết thư đã nhận brief và xác nhận thời hạn');
    }

    return {
      name: phase.name,
      window: `Tháng ${monthLabel(start)} → ${monthLabel(cursor)}`,
      span: `Tháng ${start + 1}–${Math.max(start + 1, cursor)} của lộ trình`,
      objectives,
      milestones,
    };
  });
}

function buildWeeklyActions(readiness, months) {
  const budget = months < 6 ? 14 : 10;
  const focus = readiness.focus.length ? readiness.focus : readiness.gaps.slice(0, 2);
  const totalPriority = focus.reduce((sum, f) => sum + Math.max(f.priority, 0.01), 0);
  const blocks = focus.map((f) => ({
    area: f.label,
    hours: Math.max(1, Math.round((Math.max(f.priority, 0.01) / totalPriority) * budget * 0.7)),
    actions: (ACTION_LIBRARY[f.key] || []).slice(0, 3),
  }));

  if (readiness.englishScore < 85) {
    blocks.push({
      area: 'Tiếng Anh chuẩn hoá',
      hours: readiness.englishScore < 50 ? 5 : 3,
      actions: ACTION_LIBRARY.english_test.slice(0, 3),
    });
  }
  blocks.push({ area: 'Vận hành hồ sơ', hours: 2, actions: ACTION_LIBRARY.application_craft.slice(0, 2) });

  const total = blocks.reduce((sum, b) => sum + b.hours, 0);
  return { blocks, total };
}

function buildEvidenceChecklist(readiness) {
  return readiness.breakdown.map((s) => {
    let status = 'missing';
    if (s.score >= s.target) status = 'done';
    else if (s.score >= s.target * 0.6) status = 'partial';
    return {
      key: s.key,
      label: s.label,
      status,
      statusLabel: status === 'done' ? 'Đủ mạnh' : status === 'partial' ? 'Cần bổ sung' : 'Đang thiếu',
      items: EVIDENCE_LIBRARY[s.key] || [],
    };
  });
}

function buildEssayGuidance(readiness, uni) {
  const strongest = readiness.breakdown.slice().sort((a, b) => b.coverage - a.coverage)[0];
  const primaryGap = readiness.focus[0];
  const blocks = [
    `<strong>Trục chính:</strong> lấy ${ESSAY_SPINE[strongest.key]} làm mạch xuyên suốt — đây là mảng mạnh nhất của bạn (${strongest.coverage}% so với mức tham chiếu).`,
    `<strong>Vì sao trường này:</strong> gọi tên 2 giáo sư/trung tâm/khoá học cụ thể ở ${esc(uni.university)} và nối trực tiếp với việc bạn đang làm, không nói chung chung về danh tiếng.`,
    primaryGap
      ? `<strong>Xử lý khoảng trống:</strong> đừng giấu mảng ${primaryGap.label.toLowerCase()}. Nêu bạn đang làm gì trong 3–6 tháng tới để lấp nó — hội đồng đánh giá quỹ đạo, không chỉ ảnh chụp hiện tại.`
      : '<strong>Xử lý khoảng trống:</strong> hồ sơ đã cân bằng, hãy dùng chỗ trống đó để nói sâu hơn về tác động dài hạn.',
    '<strong>Kết thúc bằng kế hoạch:</strong> 1 đoạn nói rõ 3–5 năm sau tốt nghiệp bạn tạo ra thay đổi gì, cho ai, ở đâu.',
  ];
  const mistakes = [
    'Kể thành tích như đọc CV — essay cần một tình huống, một quyết định và một hệ quả.',
    'Dùng chung 1 bài cho mọi trường; hội đồng nhận ra ngay khi phần "why us" có thể thay tên trường.',
    'Nói về đam mê mà không có bằng chứng nào trong hồ sơ hỗ trợ.',
  ];
  const recommenders = readiness.breakdown
    .slice()
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3)
    .map((s) => ({ area: s.short, guidance: RECOMMENDER_MAP[s.key] }));

  return { blocks, mistakes, recommenders };
}

function buildRisks(readiness, profile, uni) {
  const risks = [];
  if (profile.months < 3) {
    risks.push('Dưới 3 tháng tới deadline: rất khó tạo bằng chứng mới. Nộp cho kỳ này nếu đủ điều kiện tối thiểu, đồng thời chuẩn bị nghiêm túc cho kỳ kế tiếp.');
  }
  if (readiness.feasibility < 60) {
    risks.push(`Với khoảng trống hiện tại, lộ trình hợp lý cần khoảng ${readiness.monthsNeeded} tháng, trong khi bạn còn ${profile.months} tháng. Cân nhắc lùi một kỳ hoặc thêm trường có mức cạnh tranh thấp hơn.`);
  }
  if (readiness.englishScore < 70) {
    risks.push('Điểm tiếng Anh chưa đạt ngưỡng an toàn: nhiều học bổng loại hồ sơ ngay ở bước điều kiện tối thiểu, trước khi đọc essay.');
  }
  if (!uni.scholarship_url_seed) {
    risks.push('Dataset chưa có link học bổng cho trường này — bắt buộc tự tìm trang chính thức và xác nhận điều kiện, đừng dựa vào thông tin bên thứ ba.');
  }
  risks.push('Mọi con số ở đây là tham chiếu định hướng từ mẫu hồ sơ công khai, không phải tiêu chí chấm của hội đồng tuyển sinh.');
  return risks;
}

function generateScholarshipPlan(uni, profile, signalPct) {
  const readiness = calculateReadinessScore(uni, profile, signalPct);
  return {
    university: uni,
    profile,
    tier: rankTier(Number(uni.qs_2026_rank) || 100),
    readiness,
    timeline: buildTimeline(profile.months, readiness, uni),
    weekly: buildWeeklyActions(readiness, profile.months),
    evidence: buildEvidenceChecklist(readiness),
    essay: buildEssayGuidance(readiness, uni),
    countryNotes: COUNTRY_NOTES[uni.country] || DEFAULT_COUNTRY_NOTES,
    criteria: splitCriteria(uni.primary_criteria_to_evidence),
    links: scholarshipLinks(uni),
    risks: buildRisks(readiness, profile, uni),
    generatedAt: new Date().toLocaleDateString('vi-VN'),
  };
}

/* -------------------------------------------------------------- rendering */

function renderSignalBars(breakdown) {
  return breakdown.map((s) => `
    <li class="signal-row">
      <div class="signal-head">
        <span class="signal-name">${esc(s.label)}</span>
        <span class="signal-nums">${s.score} / mức tham chiếu ${s.target}</span>
      </div>
      <div class="signal-bar" role="img" aria-label="${esc(s.label)}: ${s.score} trên 100, mức tham chiếu ${s.target}">
        <span class="signal-fill ${s.gap > 0 ? 'is-gap' : 'is-ok'}" style="width:${clamp(s.score, 0, 100)}%"></span>
        <span class="signal-target" style="left:${clamp(s.target, 0, 100)}%"></span>
      </div>
      <p class="signal-meta">Trọng số cho trường này: ${round(s.weight * 100, 0)}% · Xuất hiện ở ${s.winnerPct}% hồ sơ winner tham chiếu</p>
    </li>`).join('');
}

function renderPlan(plan) {
  const out = document.getElementById('plan-output');
  const r = plan.readiness;
  const uni = plan.university;

  const html = `
  <article class="plan">
    <div class="export-actions" role="group" aria-label="Xuất lộ trình">
      <button type="button" id="export-plan-pdf" class="btn btn-primary">Tải PDF lộ trình</button>
      <button type="button" id="print-plan-sheet" class="btn btn-ghost">In / lưu bằng trình duyệt</button>
      <p class="export-note" id="export-status" role="status">File PDF gồm trường mục tiêu, điểm sẵn sàng, mốc thời gian và checklist bằng chứng. Nếu trình duyệt chặn auto-download, app sẽ hiện link tải thủ công ngay tại đây.</p>
    </div>

    <header class="plan-card plan-hero">
      <p class="eyebrow">Lộ trình cá nhân hoá · tạo ngày ${esc(plan.generatedAt)}</p>
      <h2>${esc(uni.university)}</h2>
      <ul class="chips">
        <li class="chip">QS 2026: hạng ${esc(uni.qs_2026_rank)}</li>
        <li class="chip">${esc(uni.country)}</li>
        <li class="chip">${esc(plan.tier.label)}</li>
        <li class="chip">${esc(DEGREE_LABELS[plan.profile.degree] || plan.profile.degree)}</li>
        <li class="chip">Còn ${plan.profile.months} tháng</li>
      </ul>
      <p class="landscape"><strong>Bối cảnh học bổng:</strong> ${esc(uni.scholarship_landscape)}</p>
    </header>

    <section class="plan-card">
      <h3>1. Điểm sẵn sàng</h3>
      <div class="readiness-meter" data-level="${esc(r.verdict.level)}">
        <div class="readiness-score">
          <span class="readiness-value">${r.overall}</span><span class="readiness-max">/100</span>
        </div>
        <div class="readiness-body">
          <div class="readiness-track" role="img" aria-label="Điểm sẵn sàng ${r.overall} trên 100">
            <span class="readiness-fill" style="width:${r.overall}%"></span>
          </div>
          <p class="readiness-verdict">${esc(r.verdict.label)}</p>
          <ul class="readiness-subs">
            <li><span>Sức mạnh hồ sơ</span><strong>${r.profileScore}/100</strong></li>
            <li><span>Tiếng Anh</span><strong>${r.englishScore}/100</strong></li>
            <li><span>Khả thi theo thời gian</span><strong>${r.feasibility}%</strong></li>
            <li><span>Thời lượng nên có</span><strong>~${r.monthsNeeded} tháng</strong></li>
          </ul>
        </div>
      </div>
      <p class="hint">Mức tham chiếu mỗi tín hiệu được suy ra từ thứ hạng QS của trường và tỷ lệ tín hiệu xuất hiện trong ${esc(state.signalMeta ? state.signalMeta.sample_size : 82)} hồ sơ winner công khai. Đây là mốc định hướng, không phải điểm chuẩn.</p>
      <ul class="signal-list">${renderSignalBars(r.breakdown)}</ul>
    </section>

    <section class="plan-card">
      <h3>2. Ba khoảng trống ưu tiên</h3>
      ${r.focus.length ? `<ol class="gap-list">${r.focus.map((g, i) => `
        <li class="gap-item">
          <span class="gap-rank">#${i + 1}</span>
          <div>
            <p class="gap-title">${esc(g.label)}</p>
            <p class="gap-detail">Hiện ${g.score}/100, mức tham chiếu ${g.target} → thiếu ${g.gap} điểm.
              Trọng số ${round(g.weight * 100, 0)}% với ${esc(uni.university)} nên đây là chỗ mỗi giờ bỏ ra sinh lợi nhiều nhất.</p>
          </div>
        </li>`).join('')}</ol>`
    : '<p>Không còn khoảng trống lớn so với mức tham chiếu. Chuyển trọng tâm sang chất lượng essay, chọn đúng quỹ và luyện phỏng vấn.</p>'}
    </section>

    <section class="plan-card">
      <h3>3. Mốc thời gian</h3>
      <ol class="timeline">
        ${plan.timeline.map((phase) => `
          <li class="timeline-item">
            <div class="timeline-marker" aria-hidden="true"></div>
            <div class="timeline-content">
              <h4>${esc(phase.name)}</h4>
              <p class="timeline-window">${esc(phase.window)} · ${esc(phase.span)}</p>
              <ul class="tick-list">${phase.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
              <p class="milestone-label">Mốc phải đạt</p>
              <ul class="milestone-list">${phase.milestones.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
            </div>
          </li>`).join('')}
      </ol>
    </section>

    <section class="plan-card">
      <h3>4. Hành động hằng tuần <span class="badge">${plan.weekly.total} giờ/tuần</span></h3>
      <div class="weekly-grid">
        ${plan.weekly.blocks.map((b) => `
          <div class="weekly-block">
            <h4>${esc(b.area)} <span class="hours">${b.hours}h/tuần</span></h4>
            <ul class="tick-list">${b.actions.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
          </div>`).join('')}
      </div>
    </section>

    <section class="plan-card">
      <h3>5. Checklist bằng chứng</h3>
      <div class="evidence-grid">
        ${plan.evidence.map((group) => `
          <div class="evidence-group">
            <h4>${esc(group.label)} <span class="status status-${esc(group.status)}">${esc(group.statusLabel)}</span></h4>
            <ul class="check-list">${group.items.map((item) => `<li><label><input type="checkbox" /> ${esc(item)}</label></li>`).join('')}</ul>
          </div>`).join('')}
      </div>
    </section>

    <section class="plan-card">
      <h3>6. Essay &amp; thư giới thiệu</h3>
      <h4>Cấu trúc essay nên theo</h4>
      <ul class="tick-list">${plan.essay.blocks.map((b) => `<li>${b}</li>`).join('')}</ul>
      <h4>Lỗi hay gặp</h4>
      <ul class="warn-list">${plan.essay.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
      <h4>Chọn người viết thư giới thiệu</h4>
      <ul class="tick-list">${plan.essay.recommenders.map((rec) => `<li><strong>${esc(rec.area)}:</strong> ${esc(rec.guidance)}</li>`).join('')}</ul>
      <p class="hint">Gửi cho mỗi người viết thư một brief gồm CV, deadline, link nộp và 3 câu chuyện cụ thể bạn muốn họ nhắc tới.</p>
    </section>

    <section class="plan-card">
      <h3>7. Đặc thù ${esc(uni.country)} &amp; nguồn tài trợ</h3>
      <ul class="tick-list">${plan.countryNotes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
      <h4>Tiêu chí trường yêu cầu chứng minh</h4>
      <ul class="pill-list">${plan.criteria.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <h4>Link cần mở</h4>
      <ul class="link-list">${plan.links.map((l) => `<li><a href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a></li>`).join('')}</ul>
    </section>

    <section class="plan-card plan-risks">
      <h3>8. Rủi ro &amp; giới hạn</h3>
      <ul class="warn-list">${plan.risks.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="disclaimer">Đây là <strong>hướng dẫn lập kế hoạch</strong>, không phải dự đoán kết quả và không phải cam kết được nhận hay được cấp học bổng.
        Quyết định cuối cùng thuộc về hội đồng tuyển sinh của từng trường và từng quỹ.</p>
    </section>
  </article>`;

  out.innerHTML = html;
  state.plan = plan;

  const printBtn = document.getElementById('print-plan');
  if (printBtn) printBtn.hidden = false;

  const exportBtn = document.getElementById('export-plan-pdf');
  if (exportBtn) exportBtn.addEventListener('click', () => handleExportClick(exportBtn));
  const sheetBtn = document.getElementById('print-plan-sheet');
  if (sheetBtn) {
    sheetBtn.addEventListener('click', () => {
      setExportNote('Đang mở hộp thoại in — chọn "Save as PDF" / "Lưu dưới dạng PDF".', 'info');
      printPlanFallback(plan);
    });
  }

  out.focus({ preventScroll: true });
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderSchoolContext(uni) {
  const box = document.getElementById('school-context');
  if (!box) return;
  if (!uni) { box.hidden = true; box.innerHTML = ''; return; }
  const tier = rankTier(Number(uni.qs_2026_rank) || 100);
  box.hidden = false;
  box.innerHTML = `
    <ul class="chips">
      <li class="chip">QS 2026: hạng ${esc(uni.qs_2026_rank)}</li>
      <li class="chip">${esc(uni.country)}</li>
      <li class="chip">${esc(tier.label)}</li>
    </ul>
    <p class="landscape"><strong>Bối cảnh học bổng:</strong> ${esc(uni.scholarship_landscape)}</p>`;
}

/* ----------------------------------------------------------- pdf export */

/*
 * CSS của bản in/PDF. Mọi selector đều bắt đầu bằng `.pdf-sheet` để khi chèn
 * thẻ <style> này vào trang chính (lúc render ngầm để chụp) nó không đụng vào giao diện app.
 */
const PLAN_PRINT_CSS = `
.pdf-sheet{width:${PDF_SHEET_WIDTH_PX}px;margin:0 auto;padding:34px 38px;background:#fff;color:#10201d;
  font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:12px;line-height:1.55}
.pdf-sheet *{box-sizing:border-box}
.pdf-sheet h1{margin:0 0 6px;font-size:24px;line-height:1.2;letter-spacing:-.02em}
.pdf-sheet h2{margin:0 0 8px;font-size:15px;color:#0f766e}
.pdf-sheet h3{margin:0 0 4px;font-size:12.5px}
.pdf-sheet p{margin:0 0 6px}
.pdf-sheet ul,.pdf-sheet ol{margin:0 0 8px;padding-left:18px}
.pdf-sheet li{margin:0 0 3px}
.pdf-sheet strong{font-weight:700}
.pdf-head{border-bottom:2px solid #0f766e;padding-bottom:12px;margin-bottom:14px}
.pdf-eyebrow{color:#0f766e;font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:9.5px}
.pdf-meta{color:#5b6a66;font-weight:600}
.pdf-landscape{background:#f0fdfa;border:1px solid #cdeae6;border-radius:8px;padding:8px 10px;margin-top:8px}
.pdf-block{margin:0 0 16px;page-break-inside:avoid}
.pdf-score{font-size:13px;margin-bottom:8px}
.pdf-score strong{color:#0f766e;font-size:20px}
.pdf-kv{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.pdf-kv li{border:1px solid #d9e7e4;border-radius:8px;padding:6px 10px;min-width:150px}
.pdf-kv span{display:block;color:#5b6a66;font-size:9.5px;text-transform:uppercase;letter-spacing:.05em}
.pdf-table{width:100%;border-collapse:collapse;margin:8px 0}
.pdf-table th,.pdf-table td{border:1px solid #d9e7e4;padding:5px 7px;text-align:left}
.pdf-table th{background:#f0fdfa;font-size:10px;text-transform:uppercase;letter-spacing:.03em;color:#0f766e}
.pdf-table td+td{text-align:right;white-space:nowrap}
.pdf-phase{border:1px solid #d9e7e4;border-radius:10px;padding:10px 12px;margin:0 0 8px;page-break-inside:avoid}
.pdf-label{color:#5b6a66;font-weight:700;font-size:10px;text-transform:uppercase;letter-spacing:.05em;margin-top:6px}
.pdf-note{color:#5b6a66;font-weight:600}
.pdf-status{float:right;font-size:10px;font-weight:700;color:#0f766e;border:1px solid #cdeae6;
  background:#f0fdfa;border-radius:99px;padding:1px 9px}
.pdf-check{list-style:none;padding-left:0}
.pdf-check li{position:relative;padding-left:20px}
.pdf-check li::before{content:"";position:absolute;left:2px;top:4px;width:11px;height:11px;
  border:1.4px solid #0f766e;border-radius:3px}
.pdf-warn li{color:#7c3a00}
.pdf-pills{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.pdf-pills li{border:1px solid #d9e7e4;border-radius:99px;padding:3px 9px;background:#f6faf9;font-size:10.5px}
.pdf-links{list-style:none;padding-left:0}
.pdf-links li{word-break:break-all;margin-bottom:4px}
.pdf-links strong{display:block}
.pdf-links span{color:#0f766e}
.pdf-disclaimer{border-left:4px solid #f59e0b;background:#fff8e1;padding:8px 10px;border-radius:8px}
.pdf-foot{border-top:1px solid #d9e7e4;margin-top:12px;padding-top:8px;color:#5b6a66;font-size:10px}
`;

function sheetList(items, cls) {
  return `<ul class="${cls}">${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
}

/* Nội dung tờ kế hoạch — dùng chung cho cả bản chụp thành PDF lẫn bản in fallback. */
function buildPlanSheetHtml(plan) {
  const r = plan.readiness;
  const uni = plan.university;
  const profile = plan.profile;
  const degree = DEGREE_LABELS[profile.degree] || profile.degree;
  const sample = state.signalMeta ? state.signalMeta.sample_size : 82;

  return `
  <div class="pdf-sheet">
    <header class="pdf-head">
      <p class="pdf-eyebrow">Lộ trình săn học bổng · tạo ngày ${esc(plan.generatedAt)}</p>
      <h1>${esc(uni.university)}</h1>
      <p class="pdf-meta">QS 2026: hạng ${esc(uni.qs_2026_rank)} · ${esc(uni.country)} · ${esc(plan.tier.label)}
        · ${esc(degree)} · còn ${profile.months} tháng · GPA ${profile.gpaRaw}/${profile.gpaScale}</p>
      <p class="pdf-landscape"><strong>Bối cảnh học bổng:</strong> ${esc(uni.scholarship_landscape)}</p>
    </header>

    <section class="pdf-block">
      <h2>1. Điểm sẵn sàng</h2>
      <p class="pdf-score"><strong>${r.overall}/100</strong> — ${esc(r.verdict.label)}</p>
      <ul class="pdf-kv">
        <li><span>Sức mạnh hồ sơ</span><strong>${r.profileScore}/100</strong></li>
        <li><span>Tiếng Anh</span><strong>${r.englishScore}/100</strong></li>
        <li><span>Khả thi theo thời gian</span><strong>${r.feasibility}%</strong></li>
        <li><span>Thời lượng nên có</span><strong>~${r.monthsNeeded} tháng</strong></li>
      </ul>
      <table class="pdf-table">
        <thead>
          <tr><th>Tín hiệu</th><th>Hiện tại</th><th>Tham chiếu</th><th>Thiếu</th><th>Trọng số</th><th>% winner</th></tr>
        </thead>
        <tbody>
          ${r.breakdown.map((s) => `<tr>
            <td>${esc(s.label)}</td><td>${s.score}</td><td>${s.target}</td>
            <td>${s.gap}</td><td>${round(s.weight * 100, 0)}%</td><td>${s.winnerPct}%</td>
          </tr>`).join('')}
        </tbody>
      </table>
      <p class="pdf-note">Mức tham chiếu suy ra từ thứ hạng QS của trường và tỷ lệ tín hiệu trong ${esc(sample)} hồ sơ winner công khai.</p>
    </section>

    <section class="pdf-block">
      <h2>2. Ba khoảng trống ưu tiên</h2>
      ${r.focus.length
        ? `<ol>${r.focus.map((g) => `<li><strong>${esc(g.label)}</strong> — hiện ${g.score}/100, mức tham chiếu ${g.target},
            thiếu ${g.gap} điểm; trọng số ${round(g.weight * 100, 0)}% với trường này.</li>`).join('')}</ol>`
        : '<p>Không còn khoảng trống lớn so với mức tham chiếu. Chuyển trọng tâm sang chất lượng essay, chọn đúng quỹ và luyện phỏng vấn.</p>'}
    </section>

    <section class="pdf-block">
      <h2>3. Mốc thời gian</h2>
      ${plan.timeline.map((phase) => `
        <div class="pdf-phase">
          <h3>${esc(phase.name)}</h3>
          <p class="pdf-note">${esc(phase.window)} · ${esc(phase.span)}</p>
          ${sheetList(phase.objectives, 'pdf-ul')}
          <p class="pdf-label">Mốc phải đạt</p>
          ${sheetList(phase.milestones, 'pdf-ul')}
        </div>`).join('')}
    </section>

    <section class="pdf-block">
      <h2>4. Hành động hằng tuần (${plan.weekly.total} giờ/tuần)</h2>
      ${plan.weekly.blocks.map((b) => `
        <div class="pdf-phase">
          <h3>${esc(b.area)} — ${b.hours}h/tuần</h3>
          ${sheetList(b.actions, 'pdf-ul')}
        </div>`).join('')}
    </section>

    <section class="pdf-block">
      <h2>5. Checklist bằng chứng</h2>
      ${plan.evidence.map((group) => `
        <div class="pdf-phase">
          <h3>${esc(group.label)} <span class="pdf-status">${esc(group.statusLabel)}</span></h3>
          ${sheetList(group.items, 'pdf-check')}
        </div>`).join('')}
    </section>

    <section class="pdf-block">
      <h2>6. Essay &amp; thư giới thiệu</h2>
      <ul>${plan.essay.blocks.map((b) => `<li>${b}</li>`).join('')}</ul>
      <p class="pdf-label">Lỗi hay gặp</p>
      ${sheetList(plan.essay.mistakes, 'pdf-warn')}
      <p class="pdf-label">Chọn người viết thư giới thiệu</p>
      <ul>${plan.essay.recommenders.map((rec) => `<li><strong>${esc(rec.area)}:</strong> ${esc(rec.guidance)}</li>`).join('')}</ul>
    </section>

    <section class="pdf-block">
      <h2>7. Đặc thù ${esc(uni.country)} &amp; nguồn tài trợ</h2>
      ${sheetList(plan.countryNotes, 'pdf-ul')}
      <p class="pdf-label">Tiêu chí trường yêu cầu chứng minh</p>
      ${sheetList(plan.criteria, 'pdf-pills')}
      <p class="pdf-label">Link cần mở</p>
      <ul class="pdf-links">${plan.links.map((l) => `<li><strong>${esc(l.label)}</strong><span>${esc(l.href)}</span></li>`).join('')}</ul>
    </section>

    <section class="pdf-block">
      <h2>8. Rủi ro &amp; giới hạn</h2>
      ${sheetList(plan.risks, 'pdf-warn')}
      <p class="pdf-disclaimer">Đây là <strong>hướng dẫn lập kế hoạch</strong>, không phải dự đoán kết quả và không phải cam kết được nhận
        hay được cấp học bổng. Quyết định cuối cùng thuộc về hội đồng tuyển sinh của từng trường và từng quỹ.</p>
    </section>

    <p class="pdf-foot">Scholarship Planner · công cụ tĩnh chạy hoàn toàn trong trình duyệt ·
      nguồn: QS World University Rankings 2026, Scholars4Dev, ${esc(sample)} hồ sơ công khai Knight-Hennessy Scholars 2025.</p>
  </div>`;
}

/* Tài liệu HTML độc lập (dùng cho iframe in fallback). */
function buildPrintablePlanHtml(plan) {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<title>Lộ trình học bổng — ${esc(plan.university.university)}</title>
<style>html,body{margin:0;padding:0;background:#fff}@page{size:A4;margin:12mm}</style>
<style>${PLAN_PRINT_CSS}</style>
</head>
<body>${buildPlanSheetHtml(plan)}</body>
</html>`;
}

function sanitizeFileName(name) {
  const slug = String(name == null ? '' : name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-+|-+$/g, '');
  return slug || 'ke-hoach';
}

function planFileName(plan) {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  return `scholarship-plan-${sanitizeFileName(plan.university.university)}-${stamp}.pdf`;
}

const scriptPromises = new Map();

function loadScript(src) {
  if (scriptPromises.has(src)) return scriptPromises.get(src);
  const promise = new Promise((resolve, reject) => {
    const el = document.createElement('script');
    let timer = 0;
    const done = (fn, arg) => { window.clearTimeout(timer); el.onload = null; el.onerror = null; fn(arg); };
    timer = window.setTimeout(() => done(reject, new Error('hết thời gian tải thư viện PDF')), PDF_SCRIPT_TIMEOUT_MS);
    el.onload = () => done(resolve);
    el.onerror = () => done(reject, new Error('không tải được thư viện PDF'));
    el.src = src;
    el.async = true;
    el.crossOrigin = 'anonymous';
    document.head.appendChild(el);
  });
  scriptPromises.set(src, promise);
  promise.catch(() => scriptPromises.delete(src)); /* cho phép thử lại sau khi lỗi mạng */
  return promise;
}

async function loadPdfEngine() {
  if (!window.jspdf) await loadScript(PDF_ASSETS.jspdf);
  if (!window.html2canvas) await loadScript(PDF_ASSETS.html2canvas);
  const jsPDF = window.jspdf && window.jspdf.jsPDF;
  if (typeof jsPDF !== 'function' || typeof window.html2canvas !== 'function') {
    throw new Error('thư viện PDF không sẵn sàng');
  }
  return { jsPDF, html2canvas: window.html2canvas };
}

/* Render PDF tự thân: vẽ nội dung lên canvas A4 rồi đóng gói JPEG pages vào file PDF.
 * Không phụ thuộc backend/CDN, nên vẫn tải được PDF khi offline sau khi app đã mở. */
function canvasToJpegBytes(canvas) {
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const b64 = dataUrl.split(',')[1];
  const raw = atob(b64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function pdfTextChunks(plan) {
  const r = plan.readiness;
  const uni = plan.university;
  const chunks = [
    { type: 'h1', text: `Lộ trình học bổng — ${uni.university}` },
    { type: 'meta', text: `QS 2026 hạng ${uni.qs_2026_rank} · ${uni.country} · ${plan.tier.label} · ${DEGREE_LABELS[plan.profile.degree] || plan.profile.degree} · còn ${plan.profile.months} tháng` },
    { type: 'p', text: `Bối cảnh học bổng: ${uni.scholarship_landscape}` },
    { type: 'h2', text: `1. Điểm sẵn sàng: ${r.overall}/100 — ${r.verdict.label}` },
    { type: 'p', text: `Sức mạnh hồ sơ ${r.profileScore}/100; tiếng Anh ${r.englishScore}/100; khả thi theo thời gian ${r.feasibility}%; thời lượng nên có khoảng ${r.monthsNeeded} tháng.` },
    { type: 'h2', text: '2. Ba khoảng trống ưu tiên' },
    ...r.focus.map((g, i) => ({ type: 'bullet', text: `#${i + 1} ${g.label}: hiện ${g.score}/100, mức tham chiếu ${g.target}, thiếu ${g.gap} điểm; trọng số ${round(g.weight * 100, 0)}%.` })),
    { type: 'h2', text: '3. Timeline' },
  ];

  plan.timeline.forEach((phase, idx) => {
    chunks.push({ type: 'h3', text: `${idx + 1}. ${phase.name} — ${phase.window} (${phase.span})` });
    phase.objectives.forEach((o) => chunks.push({ type: 'bullet', text: o }));
    chunks.push({ type: 'meta', text: 'Mốc phải đạt:' });
    phase.milestones.forEach((m) => chunks.push({ type: 'bullet', text: m }));
  });

  chunks.push({ type: 'h2', text: `4. Hành động hằng tuần (${plan.weekly.total} giờ/tuần)` });
  plan.weekly.blocks.forEach((b) => {
    chunks.push({ type: 'h3', text: `${b.area} — ${b.hours}h/tuần` });
    b.actions.forEach((a) => chunks.push({ type: 'bullet', text: a }));
  });

  chunks.push({ type: 'h2', text: '5. Checklist bằng chứng' });
  plan.evidence.forEach((group) => {
    chunks.push({ type: 'h3', text: `${group.label} — ${group.statusLabel}` });
    group.items.forEach((item) => chunks.push({ type: 'checkbox', text: item }));
  });

  chunks.push({ type: 'h2', text: '6. Essay & thư giới thiệu' });
  plan.essay.blocks.forEach((b) => chunks.push({ type: 'bullet', text: b.replace(/<[^>]+>/g, '') }));
  chunks.push({ type: 'h3', text: 'Lỗi hay gặp' });
  plan.essay.mistakes.forEach((m) => chunks.push({ type: 'bullet', text: m }));
  chunks.push({ type: 'h3', text: 'Người viết thư giới thiệu' });
  plan.essay.recommenders.forEach((rec) => chunks.push({ type: 'bullet', text: `${rec.area}: ${rec.guidance}` }));

  chunks.push({ type: 'h2', text: `7. Đặc thù ${uni.country} & nguồn tài trợ` });
  plan.countryNotes.forEach((n) => chunks.push({ type: 'bullet', text: n }));
  plan.links.forEach((l) => chunks.push({ type: 'bullet', text: `${l.label}: ${l.url}` }));

  chunks.push({ type: 'h2', text: '8. Rủi ro cần nhớ' });
  plan.risks.forEach((risk) => chunks.push({ type: 'bullet', text: risk }));
  chunks.push({ type: 'meta', text: `Tạo ngày ${plan.generatedAt}. Đây là kế hoạch tham khảo, không phải cam kết tuyển sinh/học bổng.` });
  return chunks;
}

function makePlanCanvases(plan) {
  const W = 794;
  const H = 1123;
  const M = 54;
  const canvases = [];
  let canvas;
  let ctx;
  let y;
  let pageNo = 0;

  function newPage() {
    canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 0, W, 10);
    y = M;
    pageNo += 1;
    canvases.push(canvas);
  }

  function font(type) {
    if (type === 'h1') return '700 26px Arial, sans-serif';
    if (type === 'h2') return '700 18px Arial, sans-serif';
    if (type === 'h3') return '700 14px Arial, sans-serif';
    if (type === 'meta') return '12px Arial, sans-serif';
    return '13px Arial, sans-serif';
  }

  function color(type) {
    if (type === 'h1' || type === 'h2') return '#10201d';
    if (type === 'h3') return '#0f766e';
    if (type === 'meta') return '#64736f';
    return '#1f2f2b';
  }

  function wrap(text, maxWidth, type) {
    ctx.font = font(type);
    const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
    const lines = [];
    let line = '';
    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth || !line) line = test;
      else { lines.push(line); line = word; }
    });
    if (line) lines.push(line);
    return lines;
  }

  function drawChunk(chunk) {
    const type = chunk.type;
    const prefix = type === 'bullet' ? '• ' : type === 'checkbox' ? '☐ ' : '';
    const left = M + (prefix ? 16 : 0);
    const maxWidth = W - M * 2 - (prefix ? 16 : 0);
    const lineHeight = type === 'h1' ? 32 : type === 'h2' ? 24 : type === 'h3' ? 20 : 18;
    const before = type === 'h1' ? 0 : type === 'h2' ? 18 : type === 'h3' ? 10 : 4;
    const after = type === 'h1' ? 14 : type === 'h2' ? 8 : type === 'h3' ? 5 : 3;
    const lines = wrap(chunk.text, maxWidth, type);
    const needed = before + lines.length * lineHeight + after;
    if (y + needed > H - M) newPage();
    y += before;
    ctx.font = font(type);
    ctx.fillStyle = color(type);
    lines.forEach((line, idx) => {
      const x = idx === 0 ? left - (prefix ? 16 : 0) : left;
      ctx.fillText(idx === 0 ? prefix + line : line, x, y);
      y += lineHeight;
    });
    y += after;
  }

  newPage();
  pdfTextChunks(plan).forEach(drawChunk);
  canvases.forEach((c, idx) => {
    const cctx = c.getContext('2d');
    cctx.font = '11px Arial, sans-serif';
    cctx.fillStyle = '#64736f';
    cctx.fillText(`Scholarship Planner · ${idx + 1}/${canvases.length}`, M, H - 24);
  });
  return canvases;
}

function asciiBytes(str) {
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i += 1) bytes[i] = str.charCodeAt(i) & 0xff;
  return bytes;
}

function concatBytes(chunks) {
  const total = chunks.reduce((n, c) => n + c.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  chunks.forEach((c) => { out.set(c, pos); pos += c.length; });
  return out;
}

function makePdfFromJpegs(jpegs) {
  const chunks = [asciiBytes('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')];
  const offsets = [0];
  const addObj = (id, parts) => {
    offsets[id] = chunks.reduce((n, c) => n + c.length, 0);
    chunks.push(asciiBytes(`${id} 0 obj\n`));
    parts.forEach((p) => chunks.push(typeof p === 'string' ? asciiBytes(p) : p));
    chunks.push(asciiBytes('\nendobj\n'));
  };
  const pageIds = jpegs.map((_, i) => 3 + i * 3);
  addObj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
  addObj(2, [`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`]);
  jpegs.forEach((img, i) => {
    const pageId = 3 + i * 3;
    const contentId = pageId + 1;
    const imageId = pageId + 2;
    addObj(pageId, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4_PT.width} ${A4_PT.height}] /Resources << /XObject << /Im${i} ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`]);
    const content = asciiBytes(`q\n${A4_PT.width} 0 0 ${A4_PT.height} 0 0 cm\n/Im${i} Do\nQ\n`);
    addObj(contentId, [`<< /Length ${content.length} >>\nstream\n`, content, 'endstream']);
    addObj(imageId, [`<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`, img.bytes, '\nendstream']);
  });
  const startXref = chunks.reduce((n, c) => n + c.length, 0);
  const maxObj = 2 + jpegs.length * 3;
  chunks.push(asciiBytes(`xref\n0 ${maxObj + 1}\n0000000000 65535 f \n`));
  for (let id = 1; id <= maxObj; id += 1) chunks.push(asciiBytes(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`));
  chunks.push(asciiBytes(`trailer\n<< /Size ${maxObj + 1} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`));
  return new Blob([concatBytes(chunks)], { type: 'application/pdf' });
}

async function buildPlanPdfBlob(plan) {
  const canvases = makePlanCanvases(plan);
  const jpegs = canvases.map((canvas) => ({ width: canvas.width, height: canvas.height, bytes: canvasToJpegBytes(canvas) }));
  return makePdfFromJpegs(jpegs);
}

let lastPdfUrl = null;

function showManualDownloadLink(url, filename) {
  const note = document.getElementById('export-status');
  if (!note) return;
  note.dataset.kind = 'ok';
  note.innerHTML = `Đã tạo file PDF. Nếu trình duyệt không tự tải xuống, bấm <a id="manual-download-link" href="${esc(url)}" download="${esc(filename)}">vào đây để tải ${esc(filename)}</a> hoặc <a href="${esc(url)}" target="_blank" rel="noopener">mở PDF trong tab mới</a>.`;
}

function downloadPlanPdf(blob, filename) {
  if (!(blob instanceof Blob) || !blob.size) throw new Error('file PDF rỗng');
  if (lastPdfUrl) URL.revokeObjectURL(lastPdfUrl);
  const url = URL.createObjectURL(blob);
  lastPdfUrl = url;
  showManualDownloadLink(url, filename);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  return filename;
}

/* Đường chính: tạo Blob application/pdf và tải xuống. */
async function exportPlanPdf(plan) {
  const target = plan || state.plan;
  if (!target) throw new Error('chưa có lộ trình nào để xuất');
  const blob = await buildPlanPdfBlob(target);
  return downloadPlanPdf(blob, planFileName(target));
}

/* Fallback: in tờ kế hoạch (người dùng chọn "Save as PDF"). */
function printPlanFallback(plan) {
  const target = plan || state.plan;
  const frame = document.createElement('iframe');
  if (!target || !('srcdoc' in frame)) { window.print(); return; }

  frame.className = 'pdf-sheet-host';
  frame.setAttribute('aria-hidden', 'true');
  frame.setAttribute('title', 'Bản in lộ trình');
  frame.addEventListener('load', () => {
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch (err) {
      window.print();
    }
    window.setTimeout(() => frame.remove(), 60000);
  });
  frame.srcdoc = buildPrintablePlanHtml(target);
  document.body.appendChild(frame);
}

function setExportNote(message, kind) {
  const note = document.getElementById('export-status');
  if (!note) return;
  note.textContent = message;
  note.dataset.kind = kind || 'info';
}

async function handleExportClick(btn) {
  const plan = state.plan;
  if (!plan) return;
  const label = btn.textContent;
  btn.disabled = true;
  btn.setAttribute('aria-busy', 'true');
  btn.textContent = 'Đang tạo PDF…';
  setExportNote('Đang dựng file PDF, giữ tab này mở…', 'info');

  try {
    const filename = await exportPlanPdf(plan);
    if (!document.getElementById('manual-download-link')) {
      setExportNote(`Đã tải ${filename}.`, 'ok');
    }
  } catch (err) {
    setExportNote(`Không tạo được PDF (${err.message}). Đang mở hộp thoại in — chọn "Save as PDF" để lưu file.`, 'warn');
    printPlanFallback(plan);
  } finally {
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
    btn.textContent = label;
  }
}

/* ------------------------------------------------------------------ wiring */

function selectedUniversity() {
  const select = document.getElementById('target-university');
  return state.universities.find((u) => u.university === select.value) || null;
}

function readProfile() {
  const num = (id, fallback) => {
    const el = document.getElementById(id);
    const v = parseFloat(el && el.value);
    return Number.isFinite(v) ? v : fallback;
  };

  const gpaScale = num('gpa-scale', 4);
  const gpaRaw = clamp(num('gpa-value', 0), 0, gpaScale);
  const gpaPct = (gpaRaw / gpaScale) * 100;
  const gpaScore = clamp(((gpaPct - 60) / 40) * 100, 0, 100);
  const awards = num('academic-awards', 0);

  return {
    degree: document.getElementById('degree-level').value,
    months: clamp(Math.round(num('months-until-deadline', 12)), 1, 36),
    english: num('english-level', 0),
    gpaRaw,
    gpaScale,
    signals: {
      academic_excellence: round(gpaScore * 0.7 + awards * 0.3, 1),
      research_publication: num('signal-research', 0),
      leadership_initiative: num('signal-leadership', 0),
      community_public_service: num('signal-community', 0),
      global_cross_cultural: num('signal-global', 0),
      professional_impact: num('signal-professional', 0),
    },
  };
}

const FORM_FIELDS = ['target-university', 'degree-level', 'gpa-value', 'gpa-scale', 'academic-awards',
  'signal-research', 'signal-leadership', 'signal-community', 'signal-global', 'signal-professional',
  'english-level', 'months-until-deadline'];

function saveForm() {
  try {
    const data = {};
    FORM_FIELDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) data[id] = el.value;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) { /* localStorage bị chặn: bỏ qua, app vẫn chạy */ }
}

function restoreForm() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    FORM_FIELDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el && typeof data[id] === 'string' && data[id] !== '') el.value = data[id];
    });
  } catch (err) { /* dữ liệu hỏng: bỏ qua */ }
}

function showStatus(message, kind) {
  const box = document.getElementById('load-status');
  if (!box) return;
  if (!message) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.className = `notice notice-${kind || 'info'}`;
  box.innerHTML = message;
}

function populateUniversities() {
  const select = document.getElementById('target-university');
  const sorted = state.universities.slice().sort((a, b) => (Number(a.qs_2026_rank) || 999) - (Number(b.qs_2026_rank) || 999));
  select.innerHTML = '<option value="">— Chọn trường —</option>' + sorted
    .map((u) => `<option value="${esc(u.university)}">#${esc(u.qs_2026_rank)} · ${esc(u.university)} — ${esc(u.country)}</option>`)
    .join('');
}

function ingestCSV(text) {
  const rows = parseCSV(text).filter((r) => r.university);
  if (!rows.length) throw new Error('CSV rỗng hoặc sai định dạng');
  state.universities = rows;
  populateUniversities();
  restoreForm();
  renderSchoolContext(selectedUniversity());
  showStatus('', 'info');
}

function offlineFallbackUI(err) {
  showStatus(
    `<strong>Không đọc được dữ liệu (${esc(err.message)}).</strong>
     Trình duyệt chặn <code>fetch</code> khi mở file trực tiếp bằng <code>file://</code>.
     Chạy một web server tĩnh rồi mở lại: <code>npm run dev</code> hoặc <code>python3 -m http.server 8080</code>.
     <br />Hoặc nạp thủ công file CSV: <input type="file" id="manual-csv" accept=".csv" />`,
    'error'
  );
  const input = document.getElementById('manual-csv');
  if (input) {
    input.addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try { ingestCSV(String(reader.result)); } catch (e) { showStatus(`Không parse được file: ${esc(e.message)}`, 'error'); }
      };
      reader.readAsText(file, 'utf-8');
    });
  }
}

async function loadData() {
  try {
    const res = await fetch(SIGNAL_SUMMARY_PATH, { cache: 'no-cache' });
    if (res.ok) {
      const summary = await res.json();
      state.signalMeta = summary;
      if (summary && summary.signal_percentages) state.signalPct = summary.signal_percentages;
    }
  } catch (err) {
    /* giữ FALLBACK_SIGNAL_PCT */
  }

  try {
    const res = await fetch(CSV_PATH, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    ingestCSV(await res.text());
  } catch (err) {
    offlineFallbackUI(err);
  }
}

function init() {
  const form = document.getElementById('planner-form');
  const select = document.getElementById('target-university');
  const printBtn = document.getElementById('print-plan');

  select.addEventListener('change', () => {
    renderSchoolContext(selectedUniversity());
    saveForm();
  });
  form.addEventListener('change', saveForm);

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const uni = selectedUniversity();
    if (!uni) {
      showStatus('Chọn một trường mục tiêu trước khi tạo lộ trình.', 'error');
      select.focus();
      return;
    }
    showStatus('', 'info');
    saveForm();
    renderPlan(generateScholarshipPlan(uni, readProfile(), state.signalPct));
  });

  form.addEventListener('reset', () => {
    window.setTimeout(() => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* bỏ qua */ }
      document.getElementById('plan-output').innerHTML = '';
      state.plan = null;
      renderSchoolContext(null);
      if (printBtn) printBtn.hidden = true;
    }, 0);
  });

  if (printBtn) printBtn.addEventListener('click', () => {
    if (state.plan) handleExportClick(printBtn);
    else printPlanFallback(state.plan);
  });

  loadData();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
