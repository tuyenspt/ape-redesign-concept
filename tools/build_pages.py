"""Sinh các trang con từ index.html (dùng chung đầu trang, menu, chân trang, CSS, JS).
Chạy: python3 tools/build_pages.py  (từ thư mục gốc repo)."""
import re, html, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
idx = (ROOT / 'index.html').read_text(encoding='utf-8')

head = idx[:idx.index('</head>')]
top = idx[idx.index('<body>'):idx.index('<section class="hero"')]
footer = idx[idx.index('<footer>'):]
map_sec = idx[idx.index('<section class="box" data-reveal="0" id="ban-do"'):idx.index('</main>')]
art_sec = idx[idx.index('<section class="art" id="nghe-thuat"'):idx.index('<footer>')]
X = ' target="_blank" rel="noopener"'
e = html.escape


def page(fname, title, crumb, lead, body, extra=''):
    h = re.sub(r'<title>.*?</title>', f'<title>{e(title)} – Cục Mỹ thuật, Nhiếp ảnh và Triển lãm</title>', head)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{e(lead)}">', h)
    t = top.replace(' aria-current="page"', '')
    t = re.sub(r'(<li><a href="' + re.escape(fname) + r'")', r'\1 aria-current="page"', t, count=1)
    band = f'''<section class="page-head"><div class="wrap">
  <nav class="crumb" aria-label="Đường dẫn"><a href="index.html">Trang chủ</a> <span aria-hidden="true">›</span> <span>{e(crumb)}</span></nav>
  <h1>{e(title)}</h1>
  <p>{lead}</p>
</div></section>'''
    main = f'\n<main id="noi-dung" class="wrap page">\n{body}\n</main>\n' if body else '\n'
    out = h + '</head>\n' + t + band + main + extra + footer
    (ROOT / fname).write_text(out, encoding='utf-8')
    print('ghi', fname, len(out))


def table(cols, rows, cls='data stack'):
    th = ''.join(f'<th>{c}</th>' for c in cols)
    tr = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<div class="scroll"><table class="{cls}"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'


# ---------- Giới thiệu ----------
NV = [
 ('1', 'Trình Bộ trưởng dự thảo văn bản quy phạm pháp luật, phân cấp quản lý, chiến lược, kế hoạch dài hạn và hằng năm', 'Thể chế'),
 ('2', 'Trình quy định quản lý hoạt động mỹ thuật, nhiếp ảnh, triển lãm, trại sáng tác mỹ thuật và nhiếp ảnh', 'Thể chế'),
 ('3', 'Rà soát, hệ thống hóa văn bản quy phạm pháp luật của lĩnh vực', 'Thể chế'),
 ('4', 'Quản lý nhà nước về biểu tượng văn hóa quốc gia', 'Quản lý chuyên ngành'),
 ('5', 'Hướng dẫn, kiểm tra thực hiện văn bản, chiến lược, kế hoạch; tuyên truyền, phổ biến pháp luật', 'Thể chế'),
 ('6', 'Quản lý nhà nước về công trình tượng đài, tranh hoành tráng', 'Quản lý chuyên ngành'),
 ('7', 'Cấp, thu hồi (hoặc đề nghị thu hồi) giấy phép; quyết định tạm dừng triển lãm; hướng dẫn, kiểm tra việc cấp phép của cấp tỉnh', 'Thủ tục hành chính'),
 ('8', 'Quy định, hướng dẫn và trực tiếp tổ chức cuộc thi, liên hoan, triển lãm không vì mục đích thương mại quy mô quốc gia, quốc tế', 'Sự kiện'),
 ('9', 'Quản lý sáng tác, thi, liên hoan, triển lãm; tiếp nhận thông báo vận động sáng tác, trại sáng tác, thi, liên hoan nhiếp ảnh; thông báo đưa ảnh ra nước ngoài dự thi với danh nghĩa quốc gia; thông báo triển lãm liên kết từ 02 tỉnh trở lên', 'Thủ tục hành chính'),
 ('10', 'Hướng dẫn, kiểm tra chuyên môn, nghiệp vụ đối với cơ quan chuyên môn cấp tỉnh', 'Quản lý chuyên ngành'),
 ('11', 'Giám định tư pháp theo vụ việc về mỹ thuật, nhiếp ảnh', 'Quản lý chuyên ngành'),
 ('12', 'Hợp tác, giao lưu quốc tế', 'Đối ngoại'),
 ('13', 'Nghiên cứu khoa học, ứng dụng công nghệ, chuyển đổi số; định mức kinh tế - kỹ thuật, quy trình, quy phạm', 'Phát triển'),
 ('14', 'Phối hợp xây dựng cơ chế dịch vụ công, phí, lệ phí', 'Phát triển'),
 ('15', 'Quản lý nhà nước đối với hội, quỹ, tổ chức phi chính phủ của lĩnh vực', 'Quản lý chuyên ngành'),
 ('16', 'Sưu tầm tác phẩm bổ sung bộ sưu tập mỹ thuật, nhiếp ảnh của Bộ', 'Phát triển'),
 ('17', 'Đề nghị, trình khen thưởng', 'Nội bộ'),
 ('18', 'Phòng ngừa vi phạm, kiểm tra chuyên ngành, xử phạt vi phạm hành chính, giải quyết khiếu nại, tố cáo', 'Thanh tra, kiểm tra'),
 ('19', 'Cải cách hành chính', 'Nội bộ'),
 ('20', 'Quản lý tổ chức bộ máy, biên chế, công chức, tài chính, tài sản', 'Nội bộ'),
 ('21', 'Nhiệm vụ khác do Bộ trưởng giao', 'Nội bộ'),
]
groups = {}
for _, _, g in NV: groups[g] = groups.get(g, 0) + 1
bars = ''.join(f'<div class="bar"><span>{e(g)}</span><i style="width:{n / 6 * 100:.0f}%"></i><b>{n}</b></div>' for g, n in sorted(groups.items(), key=lambda x: -x[1]))
page('gioi-thieu.html', 'Giới thiệu', 'Giới thiệu',
     'Chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức theo Quyết định 2529/QĐ-BVHTTDL ngày 28/9/2026 của Bộ trưởng Bộ Văn hóa, Thể thao và Du lịch.', f'''
<div class="cols">
<article class="prose">
  <h2 id="chuc-nang">Vị trí và chức năng</h2>
  <p>Cục Mỹ thuật, Nhiếp ảnh và Triển lãm là tổ chức hành chính thuộc Bộ Văn hóa, Thể thao và Du lịch, thực hiện chức năng tham mưu, giúp Bộ trưởng quản lý nhà nước và tổ chức thi hành pháp luật về mỹ thuật, nhiếp ảnh, triển lãm trong phạm vi cả nước; quản lý các dịch vụ công thuộc lĩnh vực theo quy định của pháp luật.</p>
  <p>Cục có tư cách pháp nhân, con dấu và tài khoản riêng; trụ sở tại 38 Cao Bá Quát, phường Ba Đình, Hà Nội.</p>
  <h2 id="nhiem-vu">Nhiệm vụ và quyền hạn</h2>
  <p>Điều 2 Quyết định 2529/QĐ-BVHTTDL quy định 21 khoản nhiệm vụ, quyền hạn. Bảng dưới đây tóm lược từng khoản; nguyên văn xem tại văn bản gốc.</p>
  {table(['Khoản', 'Nội dung', 'Nhóm'], NV)}
</article>
<aside class="side">
  <section class="box"><div class="box-h"><h2>Nhiệm vụ theo nhóm</h2></div><div class="box-b bars">{bars}</div></section>
  <section class="box" id="co-cau"><div class="box-h"><h2>Cơ cấu tổ chức</h2></div><div class="box-b org">
    <div class="org-top">Lãnh đạo Cục<br><small>Cục trưởng và các Phó Cục trưởng</small></div>
    <ul><li>Văn phòng</li><li>Phòng Mỹ thuật</li><li>Phòng Nhiếp ảnh</li><li>Phòng Triển lãm và Mỹ thuật ứng dụng</li></ul>
    <p class="src">Cục trưởng quy định nhiệm vụ cụ thể của từng phòng và ban hành quy chế làm việc.</p>
  </div></section>
  <section class="box"><div class="box-h"><h2>Căn cứ pháp lý</h2></div><div class="box-b"><ul class="docs">
    <li><span class="ico">QĐ</span><b>2529/QĐ-BVHTTDL</b><span>28/09/2026 · thay thế Quyết định 497/QĐ-BVHTTDL ngày 01/3/2025</span></li>
    <li><span class="ico">NĐ</span><b>298/2026/NĐ-CP</b><span>27/07/2026 · chức năng, nhiệm vụ, cơ cấu tổ chức của Bộ VHTTDL</span></li>
  </ul></div></section>
</aside>
</div>''')

# ---------- Văn bản ----------
VB = [
 ('Văn bản quy phạm pháp luật', 'qppl', ['Số hiệu', 'Ngày ban hành', 'Trích yếu', 'Hiệu lực'], [
  ('410/2026/NĐ-CP', '12/11/2026', 'Sửa đổi, bổ sung Nghị định 113/2013/NĐ-CP về hoạt động mỹ thuật: triển lãm trên không gian mạng; thẩm quyền cấp phép; thẩm định nội dung tượng đài, tranh hoành tráng do UBND cấp tỉnh thực hiện', 'Từ 31/12/2026'),
  ('298/2026/NĐ-CP', '27/07/2026', 'Quy định chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của Bộ Văn hóa, Thể thao và Du lịch', 'Còn hiệu lực'),
  ('138/2025/NĐ-CP', '12/06/2025', 'Phân quyền, phân cấp trong lĩnh vực văn hóa, thể thao và du lịch', '01/7/2025 – 01/3/2027'),
  ('89/2023/NĐ-CP', '12/12/2023', 'Sửa đổi Nghị định 72/2016/NĐ-CP (nhiếp ảnh) và 126/2018/NĐ-CP: nộp hồ sơ trực tuyến, hồ sơ cấp phép triển lãm ảnh', 'Từ 12/12/2023'),
  ('128/2022/NĐ-CP', '30/12/2022', 'Sửa đổi Nghị định 38/2021/NĐ-CP về xử phạt vi phạm hành chính lĩnh vực văn hóa, quảng cáo', 'Còn hiệu lực'),
  ('38/2021/NĐ-CP', '29/03/2021', 'Xử phạt vi phạm hành chính trong lĩnh vực văn hóa và quảng cáo', 'Còn hiệu lực'),
  ('23/2019/NĐ-CP', '26/02/2019', 'Về hoạt động triển lãm', 'Từ 15/4/2019'),
  ('72/2016/NĐ-CP', '01/07/2016', 'Về hoạt động nhiếp ảnh', 'Còn hiệu lực'),
  ('113/2013/NĐ-CP', '02/10/2013', 'Về hoạt động mỹ thuật: thi, triển lãm, mua bán, sao chép, đấu giá, giám định tác phẩm; tượng đài, tranh hoành tráng; trại sáng tác điêu khắc', 'Từ 01/12/2013; sửa đổi từ 31/12/2026'),
  ('06/2019/TT-BVHTTDL', '2019', 'Quy chế tổ chức và hoạt động của Hội đồng thẩm định triển lãm', 'Còn hiệu lực'),
  ('01/2018/TT-BVHTTDL', '2018', 'Quy định chi tiết thi hành một số điều Nghị định 113/2013/NĐ-CP về hoạt động mỹ thuật', 'Còn hiệu lực'),
 ]),
 ('Văn bản chỉ đạo, điều hành', 'chi-dao', ['Số hiệu', 'Ngày', 'Trích yếu', ''], [
  ('2529/QĐ-BVHTTDL', '28/09/2026', 'Quy định chức năng, nhiệm vụ, quyền hạn, cơ cấu tổ chức của Cục Mỹ thuật, Nhiếp ảnh và Triển lãm', ''),
  ('18/2026/NQ-CP', '29/04/2026', 'Cắt giảm, phân cấp, đơn giản hóa thủ tục hành chính, điều kiện kinh doanh thuộc phạm vi quản lý của Bộ VHTTDL', ''),
  ('80-NQ/TW', '07/01/2026', 'Nghị quyết của Bộ Chính trị về phát triển văn hóa Việt Nam', ''),
  ('2486/QĐ-TTg', '14/11/2025', 'Chiến lược phát triển các ngành công nghiệp văn hóa Việt Nam đến năm 2030, tầm nhìn đến năm 2045', ''),
 ]),
 ('Văn bản hướng dẫn, thủ tục hành chính', 'huong-dan', ['Số hiệu', 'Ngày', 'Trích yếu', ''], [
  ('4508/QĐ-BVHTTDL', '28/11/2025', 'Công bố thủ tục hành chính sửa đổi, bổ sung: cấp giấy phép đưa triển lãm ra nước ngoài (trung ương mã 1.002080, cấp tỉnh mã 1.001229)', ''),
  ('2479/QĐ-BVHTTDL', '16/07/2025', 'Phê duyệt quy trình nội bộ giải quyết thủ tục hành chính lĩnh vực Di sản văn hóa, Mỹ thuật, Nhiếp ảnh và Triển lãm thuộc thẩm quyền của Bộ', ''),
 ]),
]
vb_body = '''<div class="toolbar"><label for="q-vb" class="sr">Tìm văn bản</label><input id="q-vb" type="search" placeholder="Tìm theo số hiệu hoặc trích yếu" autocomplete="off">
<div class="seg" role="group" aria-label="Loại văn bản"><button type="button" aria-pressed="true" data-t="">Tất cả</button>''' + ''.join(f'<button type="button" aria-pressed="false" data-t="{k}">{e(t)}</button>' for t, k, _, _ in VB) + '</div></div>\n'
for t, k, cols, rows in VB:
    cols2 = [c for c in cols if c]
    rows2 = [tuple(f'<b>{e(r[0])}</b>' if i == 0 else e(c) for i, c in enumerate(r) if cols[i]) for r in rows]
    vb_body += f'<section class="vb" data-t="{k}"><h2>{e(t)}</h2>{table(cols2, rows2)}</section>\n'
vb_body += '<p class="src">Hiệu lực ghi theo bản đăng tải công khai; tra cứu nguyên văn tại Cơ sở dữ liệu quốc gia về văn bản pháp luật.</p>'
page('van-ban.html', 'Văn bản', 'Văn bản',
     'Văn bản quy phạm pháp luật, chỉ đạo điều hành và hướng dẫn trong lĩnh vực mỹ thuật, nhiếp ảnh, triển lãm.', vb_body)

# ---------- Thủ tục hành chính ----------
TT = [
 ('1.002080', 'Cấp giấy phép đưa triển lãm mỹ thuật, nhiếp ảnh ra nước ngoài', 'Cục Mỹ thuật, Nhiếp ảnh và Triển lãm', 'Tổ chức, cá nhân Việt Nam đưa triển lãm ra nước ngoài không thuộc thẩm quyền cấp tỉnh', 'Trực tuyến qua Cổng Dịch vụ công; trực tiếp; bưu chính', 'Quyết định 4508/QĐ-BVHTTDL ngày 28/11/2025'),
 ('', 'Kiểm tra chuyên ngành trước khi xuất khẩu tác phẩm mỹ thuật, mỹ thuật ứng dụng, nhiếp ảnh không nhằm mục đích kinh doanh', 'Cục Mỹ thuật, Nhiếp ảnh và Triển lãm', 'Tổ chức, cá nhân xuất khẩu tác phẩm', 'Tối đa 12 ngày làm việc', 'Quyết định 2479/QĐ-BVHTTDL ngày 16/7/2025'),
 ('', 'Tiếp nhận thông báo nhập khẩu tác phẩm mỹ thuật, mỹ thuật ứng dụng, nhiếp ảnh không nhằm mục đích kinh doanh', 'Cục Mỹ thuật, Nhiếp ảnh và Triển lãm', 'Tổ chức, cá nhân nhập khẩu tác phẩm', 'Thông báo', 'Quyết định 2479/QĐ-BVHTTDL ngày 16/7/2025'),
 ('1.001229', 'Cấp giấy phép đưa triển lãm ra nước ngoài (cấp tỉnh)', 'Sở Văn hóa, Thể thao và Du lịch các tỉnh, thành phố', 'Tổ chức, cá nhân tại địa phương', 'Theo hướng dẫn của địa phương', 'Quyết định 4508/QĐ-BVHTTDL ngày 28/11/2025'),
]
tt_body = '<div class="steps">' + ''.join(f'<div><b>{i}</b><span>{s}</span></div>' for i, s in enumerate(['Chuẩn bị hồ sơ theo thành phần quy định', 'Nộp trực tuyến trên Cổng Dịch vụ công hoặc nộp trực tiếp', 'Cục tiếp nhận, kiểm tra và xử lý hồ sơ', 'Nhận kết quả trực tuyến hoặc tại Bộ phận một cửa'], 1)) + '</div>\n<div class="tt-list">'
for ma, ten, cq, dt, ht, cc in TT:
    tt_body += f'''<article class="tt"><div class="tt-h">{f'<span class="code">Mã {ma}</span>' if ma else ''}<h2>{e(ten)}</h2></div>
<dl><dt>Cơ quan giải quyết</dt><dd>{e(cq)}</dd><dt>Đối tượng</dt><dd>{e(dt)}</dd><dt>Thời hạn, hình thức</dt><dd>{e(ht)}</dd><dt>Căn cứ</dt><dd>{e(cc)}</dd></dl>
<a class="btn-red" href="https://dichvucong.gov.vn"{X}>Nộp hồ sơ trực tuyến</a></article>'''
tt_body += '</div><p class="src">Một số thủ tục đã được phân cấp về địa phương theo Nghị quyết 18/2026/NQ-CP ngày 29/4/2026.</p>'
page('thu-tuc.html', 'Thủ tục hành chính', 'Thủ tục hành chính',
     'Thủ tục do Cục trực tiếp giải quyết và thủ tục cấp tỉnh liên quan; nộp hồ sơ trực tuyến qua Cổng Dịch vụ công quốc gia.', tt_body)

# ---------- Tin tức ----------
NEWS = [
 ('2026-11-27', 'Cục Mỹ thuật, Nhiếp ảnh và Triển lãm kiểm tra công tác quản lý nhà nước tại thành phố Đồng Nai và tỉnh Tây Ninh', 'Triển lãm', 'ape.gov.vn', 'https://ape.gov.vn', 'tin-kiemtra-tayninh'),
 ('2026-12-12', 'Huế khánh thành tượng đài Bác Hồ với chiến sĩ Biên phòng, cao 4,6 m', 'Tượng đài', 'Tiền Phong', 'https://tienphong.vn/hue-khanh-thanh-tuong-dai-bac-ho-voi-chien-si-bien-phong-post1902415.tpo', ''),
 ('2026-12-11', 'Triển lãm “Confluence – Hội tụ”: 120 tranh của 107 họa sĩ từ 16 quốc gia, vùng lãnh thổ', 'Triển lãm', 'Đại biểu Nhân dân', 'https://daibieunhandan.vn/hon-100-hoa-si-viet-nam-va-quoc-te-hoi-tu-10447387.html', 'vanmieu'),
 ('2026-11-25', 'Trao 22 giải Cuộc thi và Triển lãm Mỹ thuật ứng dụng toàn quốc lần thứ 6', 'Mỹ thuật', 'Báo Văn hóa', 'https://baovanhoa.vn/22-tac-pham-duoc-trao-giai-thuong-my-thuat-ung-dung-toan-quoc-lan-thu-6-nam-2026.html', ''),
 ('2026-11-18', 'Khánh thành tượng đài Bác Hồ tại Đồn Biên phòng Thổ Châu, An Giang', 'Tượng đài', 'Đại biểu Nhân dân', 'https://daibieunhandan.vn/an-giang-khanh-thanh-tuong-dai-nghe-loi-non-nuoc-noi-dao-tien-tieu-10444030.html', ''),
 ('2026-10-21', 'Ba Huy chương Vàng Ảnh nghệ thuật Việt Nam 2026; 200 tác phẩm trưng bày tại Nha Trang', 'Nhiếp ảnh', 'Nhân Dân', 'https://nhandan.vn/khanh-hoa-trien-lam-200-tac-pham-anh-nghe-thuat-viet-nam-nam-2026-post996992.html', 'tramhuong'),
 ('2026-10-20', 'Ảnh nghệ thuật lan tỏa vẻ đẹp đất nước: 9.291 tác phẩm của 1.263 tác giả dự thi', 'Nhiếp ảnh', 'VietnamPlus', 'https://www.vietnamplus.vn/anh-nghe-thuat-lan-toa-ve-dep-dat-nuoc-con-nguoi-viet-nam-post1143104.vnp', ''),
 ('2026-09-25', 'Khai mạc Triển lãm Mỹ thuật khu vực Đông Nam Bộ tại Tây Ninh', 'Mỹ thuật', 'Nhân Dân', 'https://nhandan.vn/dau-an-30-nam-my-thuat-khu-vuc-dong-nam-bo-post990993.html', ''),
 ('2026-09-25', 'Tượng đài “Bác Hồ với ngày hội non sông” cao 7,5 m tại Khu di tích Đền Hùng', 'Tượng đài', 'Tiền Phong', 'https://tienphong.vn/tuong-dai-bac-ho-voi-ngay-hoi-non-song-cao-75-m-tren-nui-nghia-linh-post1879472.tpo', ''),
 ('2026-08-15', 'Nhiều dấu ấn mới mẻ tại Triển lãm mỹ thuật khu vực I – Hà Nội năm 2026', 'Mỹ thuật', 'VietnamPlus', 'https://www.vietnamplus.vn/nhieu-dau-an-moi-me-tai-trien-lam-my-thuat-khu-vuc-i-ha-noi-nam-2026-post1130234.vnp', ''),
 ('2026-08-06', 'Triển lãm Mỹ thuật khu vực V lần thứ 30: 257 tác phẩm của 217 tác giả', 'Mỹ thuật', 'Đại biểu Nhân dân', 'https://daibieunhandan.vn/khai-mac-trien-lam-my-thuat-khu-vuc-nam-mien-trung-tay-nguyen-2026-10426425.html', ''),
 ('2026-07-15', 'Phát động cuộc thi ảnh “Tự hào một dải biên cương” lần thứ 4', 'Nhiếp ảnh', 'VietnamPlus', 'https://www.vietnamplus.vn/tim-kiem-cac-tac-pham-nhiep-anh-phan-anh-suc-song-noi-vung-bien-to-quoc-post1124362.vnp', ''),
 ('2026-07-10', 'Festival Mỹ thuật trẻ lần thứ VIII: 31 tác phẩm được trao giải', 'Mỹ thuật', 'Đại biểu Nhân dân', 'https://daibieunhandan.vn/31-tac-pham-nhan-giai-thuong-festival-my-thuat-tre-lan-thu-8-10423233.html', ''),
 ('2026-06-24', 'Bảo tàng Mỹ thuật Việt Nam kỷ niệm 60 năm thành lập, đón nhận Huân chương Lao động hạng Ba', 'Triển lãm', 'VietnamPlus', 'https://www.vietnamplus.vn/bao-tang-my-thuat-viet-nam-ky-niem-60-nam-thanh-lap-nhan-huan-chuong-lao-dong-post1120208.vnp', 'btmt-trong'),
]
def d(s): y, m, dd = s.split('-'); return f'{dd}/{m}/{y}'
cats = ['Mỹ thuật', 'Nhiếp ảnh', 'Triển lãm', 'Tượng đài']
nb = '<div class="toolbar"><div class="seg" role="group" aria-label="Chuyên mục"><button type="button" aria-pressed="true" data-c="">Tất cả</button>' + ''.join(f'<button type="button" aria-pressed="false" data-c="{c}">{c}</button>' for c in cats) + '</div></div>\n<div class="news-grid">'
# Tin chưa có ảnh riêng: dùng ảnh thật (Wikimedia Commons) theo chuyên mục, xoay vòng
POOL = {'Mỹ thuật': ['btmt-tranh', 'dh-damcuoi', 'kinnari', 'gomsu'], 'Nhiếp ảnh': ['pano-hagiang', 'pano-cude', 'pano-muongthanh'],
        'Triển lãm': ['bthn', 'vanmieu', 'btmt-hcm'], 'Tượng đài': ['dienbien', 'pano-halong', 'pano-haivan']}
used = {}
for dt, t, c, src, u, img in NEWS:
    if not img:
        k = used.get(c, 0); used[c] = k + 1; img = POOL[c][k % len(POOL[c])]
    pic = f'<img src="img/{img}.webp" alt="" loading="lazy">'
    nb += f'<article class="ncard" data-c="{c}"><a href="{u}"{X}><div class="pic">{pic}</div><span class="tag">{c}</span><h2>{e(t)}</h2><p class="date">{d(dt)} · {src}</p></a></article>'
nb += '</div><p class="src">Tin tổng hợp từ báo chí; bấm vào tin để đọc bài gốc.</p>'
page('tin-tuc.html', 'Tin tức – Sự kiện', 'Tin tức – Sự kiện', 'Hoạt động mỹ thuật, nhiếp ảnh, triển lãm và công trình tượng đài trên cả nước.', nb)

# ---------- Lĩnh vực ----------
LV = [
 ('my-thuat', 'Mỹ thuật', 'gomsu', 'Quản lý sáng tác, thi, triển lãm mỹ thuật toàn quốc và khu vực; công trình tượng đài, tranh hoành tráng; trại sáng tác điêu khắc; mua bán, sao chép, đấu giá, giám định tác phẩm mỹ thuật.',
  ['Nghị định 113/2013/NĐ-CP, sửa đổi bởi Nghị định 410/2026/NĐ-CP (hiệu lực 31/12/2026)', 'Thông tư 01/2018/TT-BVHTTDL'],
  [('Festival Mỹ thuật trẻ lần thứ VIII: 211 tác phẩm, 31 giải', 'https://daibieunhandan.vn/31-tac-pham-nhan-giai-thuong-festival-my-thuat-tre-lan-thu-8-10423233.html'), ('Triển lãm Mỹ thuật khu vực V lần thứ 30', 'https://daibieunhandan.vn/khai-mac-trien-lam-my-thuat-khu-vuc-nam-mien-trung-tay-nguyen-2026-10426425.html')]),
 ('nhiep-anh', 'Nhiếp ảnh', 'tramhuong', 'Quản lý sáng tác, thi, liên hoan, triển lãm nhiếp ảnh; tiếp nhận thông báo vận động sáng tác, trại sáng tác; thông báo đưa ảnh ra nước ngoài dự thi với danh nghĩa quốc gia.',
  ['Nghị định 72/2016/NĐ-CP, sửa đổi bởi Nghị định 89/2023/NĐ-CP'],
  [('Ảnh nghệ thuật Việt Nam 2026: 9.291 tác phẩm, 1.263 tác giả', 'https://www.vietnamplus.vn/anh-nghe-thuat-lan-toa-ve-dep-dat-nuoc-con-nguoi-viet-nam-post1143104.vnp'), ('Ba Huy chương Vàng tại Nha Trang', 'https://nhandan.vn/khanh-hoa-trien-lam-200-tac-pham-anh-nghe-thuat-viet-nam-nam-2026-post996992.html')]),
 ('trien-lam', 'Triển lãm', 'btmt-trong', 'Cấp, thu hồi giấy phép, tạm dừng triển lãm; triển lãm trên không gian mạng (từ 31/12/2026); tổ chức triển lãm không vì mục đích thương mại quy mô quốc gia, quốc tế; mỹ thuật ứng dụng.',
  ['Nghị định 23/2019/NĐ-CP về hoạt động triển lãm', 'Thông tư 06/2019/TT-BVHTTDL'],
  [('Mỹ thuật ứng dụng toàn quốc lần thứ 6: 154 tác phẩm, 22 giải', 'https://baovanhoa.vn/22-tac-pham-duoc-trao-giai-thuong-my-thuat-ung-dung-toan-quoc-lan-thu-6-nam-2026.html'), ('“Confluence – Hội tụ” tại Văn Miếu, đến 28/12/2026', 'https://daibieunhandan.vn/hon-100-hoa-si-viet-nam-va-quoc-te-hoi-tu-10447387.html')]),
]
lv = '<nav class="seg anchors" aria-label="Lĩnh vực">' + ''.join(f'<a href="#{k}">{t}</a>' for k, t, *_ in LV) + '</nav>'
for k, t, img, desc, law, news in LV:
    lv += f'''<section class="lv" id="{k}"><figure class="lv-pic"><img src="img/{img}.webp" alt="" loading="lazy"></figure><div>
<h2>{t}</h2><p>{e(desc)}</p><h3>Văn bản chính</h3><ul>{''.join(f'<li>{e(x)}</li>' for x in law)}</ul>
<h3>Hoạt động gần đây</h3><ul>{''.join(f'<li><a href="{u}"{X}>{e(x)}</a></li>' for x, u in news)}</ul>
<p><a class="btn-line-dark" href="thu-tuc.html">Thủ tục liên quan ›</a></p></div></section>'''
page('linh-vuc.html', 'Lĩnh vực quản lý', 'Lĩnh vực', 'Ba lĩnh vực Cục tham mưu quản lý nhà nước: mỹ thuật, nhiếp ảnh và triển lãm.', lv)

# ---------- Bản đồ số, Không gian nghệ thuật ----------
page('ban-do.html', 'Bản đồ số', 'Bản đồ số', 'Tượng đài, tranh hoành tráng, không gian triển lãm và sự kiện trên nền ranh giới 34 tỉnh, thành phố.', map_sec.replace('data-reveal="0" ', '').replace('<a href="ban-do.html">Mở bản đồ lớn ›</a>', '').replace('class="box"', 'class="box map-page"', 1))
page('nghe-thuat.html', 'Không gian nghệ thuật', 'Không gian nghệ thuật', 'Tác phẩm đoạt giải các cuộc thi, triển lãm quốc gia và công trình mỹ thuật công cộng.', '', extra=re.sub(r'<a class="btn-gold" href="nghe-thuat.html">.*?</a>', '', art_sec))

# ---------- Liên hệ ----------
page('lien-he.html', 'Liên hệ', 'Liên hệ', 'Thông tin liên hệ, tiếp nhận phản ánh, kiến nghị và câu hỏi về lĩnh vực mỹ thuật, nhiếp ảnh, triển lãm.', '''
<div class="cols">
<section class="box"><div class="box-h"><h2>Gửi phản ánh, câu hỏi</h2></div><form class="box-b form" id="f-lh">
  <label for="lh-ten">Họ và tên</label><input id="lh-ten" name="ten" required autocomplete="name">
  <label for="lh-email">Thư điện tử</label><input id="lh-email" name="email" type="email" required autocomplete="email">
  <label for="lh-chude">Chủ đề</label><select id="lh-chude" name="chude"><option>Thủ tục hành chính</option><option>Cuộc thi, triển lãm</option><option>Tượng đài, tranh hoành tráng</option><option>Khác</option></select>
  <label for="lh-nd">Nội dung</label><textarea id="lh-nd" name="nd" rows="6" required></textarea>
  <button class="btn-red" type="submit">Gửi</button><p class="form-msg" role="status"></p>
</form></section>
<aside class="side"><section class="box"><div class="box-h"><h2>Trụ sở</h2></div><div class="box-b contact">
  <p><b>Cục Mỹ thuật, Nhiếp ảnh và Triển lãm</b><br>38 Cao Bá Quát, phường Ba Đình, Hà Nội</p>
  <p>Điện thoại: (024) 3.734.7524<br>Fax: (024) 3.734.7459</p>
  <p>Giờ làm việc: thứ Hai – thứ Sáu, 8:00 – 17:00</p>
</div></section>
<section class="box" id="hoi-dap"><div class="box-h"><h2>Câu hỏi thường gặp</h2></div><div class="box-b faq">
  <details><summary>Triển lãm trên mạng có cần giấy phép không?</summary><p>Từ 31/12/2026, Nghị định 410/2026/NĐ-CP bổ sung quy định về triển lãm mỹ thuật trên không gian mạng. Hướng dẫn chi tiết sẽ được đăng tại mục Văn bản.</p></details>
  <details><summary>Nộp hồ sơ đưa triển lãm ra nước ngoài ở đâu?</summary><p>Trên Cổng Dịch vụ công quốc gia (mã 1.002080) hoặc tại Bộ phận một cửa của Bộ. Thủ tục cấp tỉnh (mã 1.001229) nộp tại Sở VHTTDL.</p></details>
  <details><summary>Ai thẩm định nội dung tượng đài, tranh hoành tráng?</summary><p>Theo Nghị định 410/2026/NĐ-CP, UBND cấp tỉnh thẩm định; lấy ý kiến Bộ với công trình cấp quốc gia, công trình về Chủ tịch Hồ Chí Minh, trong di tích quốc gia đặc biệt và di sản thế giới.</p></details>
</div></section></aside></div>''')
