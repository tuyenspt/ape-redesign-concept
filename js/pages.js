/* Trang con: lọc văn bản, lọc tin, biểu mẫu liên hệ */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const seg = (attr, fn) => $$(`.seg [data-${attr}]`).forEach(b => b.addEventListener('click', () => {
    $$(`.seg [data-${attr}]`).forEach(x => x.setAttribute('aria-pressed', x === b));
    fn(b.dataset[attr]);
  }));
  // Văn bản: tìm theo số hiệu, trích yếu và lọc theo loại
  const q = $('#q-vb');
  if (q) {
    let t = '';
    const apply = () => {
      const k = q.value.trim().toLowerCase();
      $$('section.vb').forEach(sec => {
        let n = 0;
        $$('tbody tr', sec).forEach(tr => { const v = !k || tr.textContent.toLowerCase().includes(k); tr.hidden = !v; n += v; });
        sec.hidden = (t && sec.dataset.t !== t) || !n;
      });
    };
    q.addEventListener('input', apply); seg('t', v => { t = v; apply(); });
  }
  // Tin tức: lọc theo chuyên mục
  if ($('.news-grid')) seg('c', c => $$('.ncard').forEach(a => { a.hidden = !!c && a.dataset.c !== c; }));
  // Liên hệ
  const f = $('#f-lh');
  if (f) f.addEventListener('submit', e => {
    e.preventDefault();
    $('.form-msg', f).textContent = 'Đã ghi nhận nội dung. Phản ánh sẽ được chuyển tới bộ phận phụ trách và trả lời qua thư điện tử.';
    f.reset();
  });
})();
