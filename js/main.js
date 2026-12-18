(function () {
  'use strict';

  const STUDIO_NAME = 'Первый детейлинг центр';
  const STUDIO_TG_URL = 'https://t.me/+79183122414';
  const STUDIO_PHONE_DISPLAY = '+7 (918) 312-24-14';
  const STUDIO_HAS_USERNAME_TG = false;

  let lastBookingText = '';

  function showToast(msg) {
    let el = document.querySelector('.max-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'max-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function copyText(text, toastMsg) {
    const done = () => showToast(toastMsg);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    cb();
  }

  document.addEventListener('click', (e) => {
    const maxBtn = e.target.closest('[data-max-copy]');
    if (maxBtn) {
      e.preventDefault();
      const phone = maxBtn.getAttribute('data-max-copy') || STUDIO_PHONE_DISPLAY;
      copyText(phone, 'Номер скопирован для MAX: ' + phone);
      return;
    }
    const maxBookingBtn = e.target.closest('[data-max-copy-booking]');
    if (maxBookingBtn) {
      e.preventDefault();
      const phone = maxBookingBtn.getAttribute('data-max-copy-booking') || STUDIO_PHONE_DISPLAY;
      const payload = lastBookingText ? (lastBookingText + '\n\nMAX: ' + phone) : phone;
      copyText(payload, lastBookingText ? 'Текст заявки и номер скопированы для MAX' : 'Номер скопирован для MAX: ' + phone);
      return;
    }
    const tgLink = e.target.closest('[data-tg-link]');
    if (tgLink && lastBookingText && STUDIO_HAS_USERNAME_TG) {
      copyText(lastBookingText, 'Текст заявки скопирован — вставьте в чат Telegram');
    }
  });

  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const toggle = document.querySelector('.menu-toggle');
  const drawer = document.querySelector('.mobile-drawer');
  if (toggle && drawer) {
    const setOpen = (open) => {
      toggle.classList.toggle('open', open);
      drawer.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', () => setOpen(!drawer.classList.contains('open')));
    drawer.querySelectorAll('a, button[data-open-modal]').forEach((el) => el.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.1 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  const tabBtns = document.querySelectorAll('.tab-btn[data-filter]');
  const filterItems = document.querySelectorAll('[data-category]');
  if (tabBtns.length && filterItems.length) {
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        filterItems.forEach((item) => {
          const cats = (item.dataset.category || '').split(' ');
          item.style.display = (f === 'all' || cats.includes(f)) ? '' : 'none';
        });
      });
    });
  }

  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item?.querySelector('.faq-a');
      if (!item || !answer) return;
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      answer.style.maxHeight = isOpen ? answer.scrollHeight + 'px' : '0px';
    });
  });

  function formatRuPhone(val) {
    let d = val.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d.length && !d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    if (!d) return '';
    let out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ')';
    if (d.length > 4) out += ' ' + d.slice(4, 7);
    if (d.length > 7) out += '-' + d.slice(7, 9);
    if (d.length > 9) out += '-' + d.slice(9, 11);
    return out;
  }
  document.querySelectorAll('input[type="tel"]').forEach((i) => i.addEventListener('input', () => { i.value = formatRuPhone(i.value); }));

  const backdrop = document.getElementById('bookingModal');
  const openModal = (preset) => {
    if (!backdrop) return;
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
    const fw = backdrop.querySelector('[data-modal-form]');
    const ok = backdrop.querySelector('[data-modal-success]');
    if (fw && ok) { fw.style.display = ''; ok.style.display = 'none'; }
    const sel = backdrop.querySelector('select[name="service"]');
    if (sel && preset) {
      Array.from(sel.options).forEach((o) => { if (o.value === preset || o.text.includes(preset)) sel.value = o.value; });
    }
  };
  const closeModal = () => { if (backdrop) { backdrop.classList.remove('open'); document.body.style.overflow = ''; } };

  document.querySelectorAll('[data-open-modal]').forEach((el) => {
    el.addEventListener('click', (e) => { e.preventDefault(); openModal(el.dataset.service || ''); });
  });
  if (backdrop) {
    backdrop.querySelector('.modal-close')?.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }

  document.querySelectorAll('form[data-booking-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = form.querySelector('[name="name"]');
      const phoneEl = form.querySelector('[name="phone"]');
      const serviceEl = form.querySelector('[name="service"]');
      const carEl = form.querySelector('[name="car"]');
      const noteEl = form.querySelector('[name="note"]');
      let ok = true;
      const err = (el, bad) => { el?.closest('.field')?.classList.toggle('has-error', bad); if (bad) ok = false; };
      err(nameEl, (nameEl?.value || '').trim().length < 2);
      err(phoneEl, (phoneEl?.value || '').replace(/\D/g, '').length < 11);
      if (!ok) return;

      const svc = serviceEl?.value || 'Осмотр и консультация';
      const lines = [
        `Здравствуйте! Заявка с сайта «${STUDIO_NAME}».`,
        `Имя: ${nameEl.value.trim()}`,
        `Телефон: ${phoneEl.value}`,
        `Услуга: ${svc}`
      ];
      if (carEl?.value.trim()) lines.push(`Автомобиль: ${carEl.value.trim()}`);
      if (noteEl?.value.trim()) lines.push(`Комментарий: ${noteEl.value.trim()}`);
      lastBookingText = lines.join('\n');

      const tgHref = STUDIO_HAS_USERNAME_TG
        ? STUDIO_TG_URL
        : `${STUDIO_TG_URL}?text=${encodeURIComponent(lastBookingText)}`;

      const fw = form.closest('[data-modal-form]') || form.parentElement;
      const okWrap = fw.parentElement.querySelector('[data-modal-success]');
      if (okWrap) {
        const tgBtn = okWrap.querySelector('[data-tg-link]');
        if (tgBtn) tgBtn.setAttribute('href', tgHref);
        const sum = okWrap.querySelector('[data-booking-summary]');
        if (sum) sum.textContent = `${nameEl.value.trim()}, заявка на «${svc}» готова. Откройте Telegram, скопируйте для MAX или позвоните ${STUDIO_PHONE_DISPLAY}.`;
        fw.style.display = 'none';
        okWrap.style.display = '';
      }
      form.reset();
    });
  });
})();
