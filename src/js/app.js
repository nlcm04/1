/* ============================================================
   NEXFORGE — app.js  (single behaviour bundle, no build step)
   Progressive enhancement: with JS off the page is fully readable and
   navigable; it loses only the momentum scroll, reveals, word-rise hero,
   pinned pillar sequence and the in-place language swap.
   ============================================================ */
(function () {
  'use strict';
  var docEl = document.documentElement;
  docEl.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- split hero line into word masks: .w > .wi ---- */
  function splitWords(el) {
    var text = el.textContent.trim();
    el.innerHTML = '';
    text.split(/\s+/).forEach(function (word, i) {
      var w = document.createElement('span'); w.className = 'w';
      var wi = document.createElement('span'); wi.className = 'wi';
      wi.textContent = word;
      wi.style.transitionDelay = (i * 55) + 'ms';
      w.appendChild(wi);
      el.appendChild(w);
      el.appendChild(document.createTextNode(' '));
    });
  }
  if (!reduce) document.querySelectorAll('[data-split]').forEach(splitWords);

  /* ---- reveal on load ---- */
  function ready() { docEl.classList.add('ready'); }
  window.addEventListener('load', function () { requestAnimationFrame(ready); });
  setTimeout(ready, 1200);

  /* ---- weighted momentum scroll (Lenis), lazy-loaded ---- */
  if (!reduce) {
    var s = document.createElement('script');
    s.src = 'https://unpkg.com/lenis@1.1.13/dist/lenis.min.js';
    s.onload = function () {
      if (typeof Lenis === 'undefined') return;
      var lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
      function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    };
    document.head.appendChild(s);
  }

  /* ---- reveal + clip on scroll (position check) ---- */
  var animated = Array.prototype.slice.call(document.querySelectorAll('.reveal, .clip'));
  if (reduce) {
    animated.forEach(function (el) { el.classList.add('in'); });
  } else {
    var rTick = false;
    function checkReveal() {
      rTick = false;
      var trigger = window.innerHeight * 0.88;
      for (var i = animated.length - 1; i >= 0; i--) {
        if (animated[i].getBoundingClientRect().top < trigger) { animated[i].classList.add('in'); animated.splice(i, 1); }
      }
    }
    function onReveal() { if (!rTick) { rTick = true; requestAnimationFrame(checkReveal); } }
    window.addEventListener('scroll', onReveal, { passive: true });
    window.addEventListener('resize', onReveal);
    window.addEventListener('load', checkReveal);
    checkReveal();
  }

  /* ---- scroll-pinned pillar sequence ---- */
  var section = document.querySelector('[data-pin-section]');
  var pinWrap = document.querySelector('[data-pin]');
  var pillars = Array.prototype.slice.call(document.querySelectorAll('.pillar'));
  var markEl = document.querySelector('[data-mark]');
  var progressEl = document.querySelector('[data-progress]');
  var indexEl = document.querySelector('[data-index]');
  if (reduce && section) section.classList.add('no-pin');
  if (!reduce && section && pinWrap && pillars.length) {
    var pTick = false;
    function updatePin() {
      pTick = false;
      var total = pinWrap.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      var top = pinWrap.getBoundingClientRect().top;
      var p = Math.min(1, Math.max(0, -top / total));
      var idx = Math.min(pillars.length - 1, Math.floor(p * pillars.length + 0.0001));
      pillars.forEach(function (li, i) { li.classList.toggle('active', i === idx); });
      if (markEl) markEl.style.transform = 'rotate(' + (p * 180).toFixed(1) + 'deg)';
      if (progressEl) progressEl.style.width = (((idx + 1) / pillars.length) * 100) + '%';
      if (indexEl) indexEl.textContent = '0' + (idx + 1);
    }
    function onPin() { if (!pTick) { pTick = true; requestAnimationFrame(updatePin); } }
    window.addEventListener('scroll', onPin, { passive: true });
    window.addEventListener('resize', onPin);
    updatePin();
  }

  /* ---- always-visible nav: background + wordmark appear once past the hero;
          active-section link highlight ---- */
  var nav = document.getElementById('nav');
  var hero = document.getElementById('top');
  if (nav) {
    function navState() { nav.classList.toggle('scrolled', window.scrollY > window.innerHeight * 0.7); }
    window.addEventListener('scroll', navState, { passive: true });
    window.addEventListener('resize', navState);
    navState();
  }
  if (nav && 'IntersectionObserver' in window) {
    var links = {};
    document.querySelectorAll('.nav-link').forEach(function (l) { links[l.dataset.nav] = l; });
    ['firm', 'work', 'people', 'contact'].forEach(function (id) {
      var sec = document.getElementById(id);
      if (!sec) return;
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            Object.keys(links).forEach(function (k) { links[k].setAttribute('aria-current', String(k === id)); });
          }
        });
      }, { threshold: 0, rootMargin: '-45% 0px -50% 0px' }).observe(sec);
    });
  }

  /* ---- i18n: EN authored · VI transcreated (natural, not literal) ---- */
  var I18N = {
    en: {
      bio_more: 'Read full biography', bio_less: 'Close', scroll: 'Scroll',
      nav_firm: 'The firm', nav_work: 'What we do', nav_people: 'People', nav_contact: 'Contact',
      hero_line: 'We advise, operate and build alongside private Vietnamese companies.',
      hero_place: 'Ho Chi Minh City',
      firm_body: "Nexforge is a small firm in Ho Chi Minh City. For close to ten years we have advised private Vietnamese companies on capital, structure and ownership. Where it is right for both sides we take a position and help run the business. And where something is missing that cannot be bought, we build it. We work with a handful of companies at a time, and we stay for years.",
      firm_scale: 'Our partners have advised on transactions across consumer, media, healthcare, industrials and financial services.',
      work_note: 'Three pillars, read as one sequence — each makes the next inevitable.',
      p1_h: 'Advisory', p1_b: 'We advise private Vietnamese companies on capital, structure and ownership. Ten years of it. It is also how we come to know a business properly.',
      p2_h: 'Operating', p2_b: 'Where it is right for both sides, we take a position and help run what we own. Advice you are accountable for is a different thing from advice you deliver.',
      p3_h: 'Building', p3_b: 'And where a company needs something that does not exist to buy, we build it — taking a share of what we make rather than a fee.',
      le_title: 'Managing Partner', kelly_title: 'Senior Advisor',
      cred_prev: 'Previously', cred_edu: 'Education',
      le_bio: 'Lê founded Nexforge and leads the firm. Over close to twenty years he has worked across insurance, real estate, consumer and financial services — as an investor, an operator and a board member. He founded LM Capital, an independent corporate-finance and transaction-advisory firm, and in 2025 was nominated as an independent director of Phát Đạt Real Estate Development. Earlier he was Investment Director at SonKim Land and a strategic advisor to FIT Group.',
      le_bio2: 'His formative years were in insurance and banking: Deputy CFO at PVI Sun Life, senior strategy and investment roles at PVI Holdings — where he helped manage an investment portfolio approaching US$800m — and corporate banking at HSBC Vietnam. He holds an MSc in Risk Management and a BBA in Finance from the University of Tulsa.',
      le_prev: 'LM Capital (Founder) · Phát Đạt (Independent Director) · SonKim Land · FIT Group · PVI Holdings · PVI Sun Life · HSBC Vietnam',
      le_edu: 'MSc Risk Management & BBA Finance, University of Tulsa',
      kelly_bio: "Kelly advises Nexforge on investments and corporate finance. He is Chief Executive Officer of VNG, one of Vietnam's first technology unicorns, which he joined in 2019 to build VNGGames as Deputy CEO and General Director before being appointed group CEO in 2025. Earlier he was Deputy CEO of KIDO Group, Executive Chairman of Red Wok Investment, and Head of Corporate Advisory at Ho Chi Minh City Securities.",
      kelly_prev: 'VNG (CEO) · KIDO Group · Red Wok Investment · Ho Chi Minh City Securities (HSC)',
      kelly_edu: 'BSc Accounting & Information Systems, UBC · Member, CPA Australia',
      contact_kicker: 'Write to us', contact_place: 'Ho Chi Minh City, Vietnam',
    },
    vi: {
      bio_more: 'Đọc tiểu sử đầy đủ', bio_less: 'Thu gọn', scroll: 'Cuộn xuống',
      nav_firm: 'Về chúng tôi', nav_work: 'Hoạt động', nav_people: 'Đội ngũ', nav_contact: 'Liên hệ',
      hero_line: 'Chúng tôi tư vấn, vận hành và kiến tạo cùng các doanh nghiệp tư nhân Việt Nam.',
      hero_place: 'Thành phố Hồ Chí Minh',
      firm_body: 'Nexforge là một công ty nhỏ tại Thành phố Hồ Chí Minh. Gần mười năm qua, chúng tôi tư vấn cho các doanh nghiệp tư nhân Việt Nam về vốn, cấu trúc và quyền sở hữu. Khi thực sự phù hợp cho cả hai bên, chúng tôi cùng góp vốn và trực tiếp tham gia điều hành. Và khi doanh nghiệp cần một điều không thể mua được, chúng tôi bắt tay xây dựng. Mỗi thời điểm, chúng tôi chỉ đồng hành cùng một số ít doanh nghiệp — và gắn bó trong nhiều năm.',
      firm_scale: 'Các thành viên hợp danh của chúng tôi đã tư vấn cho nhiều giao dịch trải rộng các lĩnh vực tiêu dùng, truyền thông, y tế, công nghiệp và dịch vụ tài chính.',
      work_note: 'Ba trụ cột, đọc như một mạch liền — điều trước mở đường cho điều sau.',
      p1_h: 'Tư vấn', p1_b: 'Chúng tôi tư vấn cho các doanh nghiệp tư nhân Việt Nam về vốn, cấu trúc và quyền sở hữu — công việc suốt mười năm qua, và cũng là cách chúng tôi thật sự hiểu một doanh nghiệp.',
      p2_h: 'Vận hành', p2_b: 'Khi phù hợp cho cả hai bên, chúng tôi cùng sở hữu và trực tiếp điều hành. Lời khuyên mà mình phải chịu trách nhiệm khác hẳn với lời khuyên chỉ để đưa ra.',
      p3_h: 'Kiến tạo', p3_b: 'Và khi doanh nghiệp cần một thứ không có sẵn để mua, chúng tôi xây dựng nên nó — nhận một phần giá trị tạo ra thay vì một khoản phí.',
      le_title: 'Thành viên Hợp danh Điều hành', kelly_title: 'Cố vấn Cấp cao',
      cred_prev: 'Trước đây', cred_edu: 'Học vấn',
      le_bio: 'Ông Lê là nhà sáng lập và người dẫn dắt Nexforge. Trong gần hai mươi năm, ông đã đi qua các lĩnh vực bảo hiểm, bất động sản, tiêu dùng và dịch vụ tài chính — ở cả vai trò nhà đầu tư, người điều hành và thành viên hội đồng quản trị. Ông sáng lập LM Capital, công ty tư vấn tài chính và giao dịch doanh nghiệp độc lập, và năm 2025 được đề cử làm thành viên độc lập Hội đồng quản trị Bất động sản Phát Đạt. Trước đó, ông là Giám đốc Đầu tư tại SonKim Land và cố vấn cho Ban điều hành FIT Group.',
      le_bio2: 'Những năm đầu sự nghiệp, ông gắn bó với ngành bảo hiểm và ngân hàng: Phó Tổng Giám đốc PVI Sun Life, các vị trí cấp cao về chiến lược và đầu tư tại PVI Holdings — nơi ông tham gia quản lý danh mục đầu tư gần 800 triệu USD — và mảng ngân hàng doanh nghiệp tại HSBC Việt Nam. Ông có bằng Thạc sĩ Quản trị Rủi ro và Cử nhân Tài chính của Đại học Tulsa (Hoa Kỳ).',
      le_prev: 'LM Capital (Nhà sáng lập) · Phát Đạt (Thành viên HĐQT độc lập) · SonKim Land · FIT Group · PVI Holdings · PVI Sun Life · HSBC Việt Nam',
      le_edu: 'Thạc sĩ Quản trị Rủi ro & Cử nhân Tài chính, Đại học Tulsa',
      kelly_bio: 'Ông Kelly là cố vấn của Nexforge về đầu tư và tài chính doanh nghiệp. Ông hiện là Tổng Giám đốc của VNG — một trong những kỳ lân công nghệ đầu tiên của Việt Nam — nơi ông gia nhập năm 2019 để xây dựng VNGGames với vai trò Phó Tổng Giám đốc, trước khi được bổ nhiệm làm Tổng Giám đốc tập đoàn vào năm 2025. Trước đó, ông là Phó Tổng Giám đốc Tập đoàn KIDO, Chủ tịch điều hành Red Wok Investment và Giám đốc Tư vấn Doanh nghiệp tại Chứng khoán TP. Hồ Chí Minh (HSC).',
      kelly_prev: 'VNG (Tổng Giám đốc) · Tập đoàn KIDO · Red Wok Investment · Chứng khoán TP.HCM (HSC)',
      kelly_edu: 'Cử nhân Kế toán & Hệ thống Thông tin, Đại học British Columbia · Hội viên CPA Australia',
      contact_kicker: 'Hãy viết cho chúng tôi', contact_place: 'Thành phố Hồ Chí Minh, Việt Nam',
    }
  };
  var LANG = 'en';

  /* ---- inline biographies ---- */
  document.querySelectorAll('.bio-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var art = btn.closest('.bio');
      var open = art.getAttribute('data-open') === 'true';
      art.setAttribute('data-open', String(!open));
      btn.setAttribute('aria-expanded', String(!open));
      var t = btn.querySelector('.bio-toggle-text');
      if (t) t.textContent = open ? I18N[LANG].bio_more : I18N[LANG].bio_less;
    });
  });

  function setLang(l) {
    if (!I18N[l]) return;
    LANG = l;
    docEl.setAttribute('lang', l); docEl.setAttribute('data-lang', l);
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (I18N[l][k] == null) return;
      el.textContent = I18N[l][k];
      if (el.hasAttribute('data-split') && !reduce) splitWords(el);
    });
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.setAttribute('aria-current', String(b.dataset.setLang === l));
    });
    document.querySelectorAll('.bio').forEach(function (art) {
      var open = art.getAttribute('data-open') === 'true';
      var t = art.querySelector('.bio-toggle-text');
      if (t) t.textContent = open ? I18N[l].bio_less : I18N[l].bio_more;
    });
  }
  document.querySelectorAll('.lang-btn').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
})();
