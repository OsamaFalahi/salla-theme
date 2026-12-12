import Swal from 'sweetalert2';
import AppHelpers from './app-helpers';

class App extends AppHelpers {
  constructor() {
    super();
    window.app = this;
  }

  loadTheApp() {
    this.cleanContentArticles('.content-entry');
    this.initiateNotifier();
    this.initDrawer();
    this.initStickyHeader();
    this.initCartFeedback();
    this.initCardEnhancer();
    this.initCollapse();
    this.initBackToTop();
    this.initLoadImgOnClick();

    salla.comment?.event?.onAdded?.(() => window.location.reload());

    this.status = 'ready';
    document.dispatchEvent(new CustomEvent('theme::ready'));
    this.log('Theme Loaded');
  }

  log(message) {
    salla.log(`ThemeApp(LionPower)::${message}`);
    return this;
  }

  /* ---------- محتوى المقالات: إزالة &nbsp; ---------- */
  cleanContentArticles(selector) {
    document.querySelectorAll(selector).forEach(el => {
      el.innerHTML = el.innerHTML.replace(/&nbsp;/g, ' ');
    });
  }

  /* ---------- الإشعارات (Toast) ---------- */
  initiateNotifier() {
    salla.notify.setNotifier(function (message, type) {
      if (typeof message === 'object') {
        return Swal.fire(message).then(type);
      }
      return Swal.mixin({
        toast: true,
        position: salla.config.get('theme.is_rtl') ? 'top-start' : 'top-end',
        showConfirmButton: false,
        timer: 2400,
        customClass: {popup: 'lp-toast'},
        didOpen: toast => {
          toast.addEventListener('mouseenter', Swal.stopTimer);
          toast.addEventListener('mouseleave', Swal.resumeTimer);
        },
      }).fire({icon: type, title: message, showCloseButton: true, timerProgressBar: true});
    });
  }

  /* ---------- القائمة الجانبية (الجوال + كل الأقسام) ---------- */
  initDrawer() {
    const drawer = document.getElementById('lp-drawer');
    if (!drawer) return;
    const openers = document.querySelectorAll('[data-lp-open="drawer"]');
    let lastFocus = null;

    const open = () => {
      lastFocus = document.activeElement;
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lp-lock');
      openers.forEach(b => b.setAttribute('aria-expanded', 'true'));
      drawer.querySelector('.lp-drawer__x')?.focus();
    };
    const close = () => {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lp-lock');
      openers.forEach(b => b.setAttribute('aria-expanded', 'false'));
      lastFocus?.focus?.();
    };

    openers.forEach(b => b.addEventListener('click', open));
    drawer.querySelectorAll('[data-lp-close]').forEach(b => b.addEventListener('click', close));
    document.addEventListener('keydown', e => e.key === 'Escape' && drawer.classList.contains('is-open') && close());
    // إغلاق عند اختيار رابط
    drawer.addEventListener('click', e => e.target.closest('a[href]') && close());
    // إغلاق عند تكبير الشاشة لسطح المكتب (إلا لو فُتحت من زر "كل الأقسام")
    window.matchMedia('(min-width: 1024px)').addEventListener?.('change', ev => ev.matches && !document.activeElement?.closest?.('.lp-allcats') && close());
  }

  /* ---------- الهيدر الثابت + ظل عند التمرير ---------- */
  initStickyHeader() {
    const header = document.getElementById('lp-header');
    if (!header) return;
    const sticky = !!window.header_is_sticky;
    header.classList.toggle('is-sticky', sticky);
    // الشريط العلوي يختفي عند التمرير والهيدر الرئيسي يبقى ثابتاً
    const setTopHeight = () => header.style.setProperty('--lp-top-h', (header.querySelector('.lp-top')?.offsetHeight || 0) + 'px');
    setTopHeight();
    window.addEventListener('resize', setTopHeight, {passive: true});
    window.addEventListener('load', setTopHeight);
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, {passive: true});
    onScroll();
  }

  /* ---------- حركة السلة عند الإضافة ---------- */
  initCartFeedback() {
    salla.cart.event.onItemAdded((response, prodId) => {
      const summary = document.querySelector('salla-cart-summary');
      const img = document.querySelector(`#product-${prodId} img`);
      try {
        summary?.animateToCart?.(img);
      } catch (e) { /* noop */ }
      summary?.classList.add('lp-pop');
      setTimeout(() => summary?.classList.remove('lp-pop'), 400);
    });
  }

  /* ---------- سطر التقسيط على بطاقات المنتجات ---------- */
  initCardEnhancer() {
    if (!window.show_card_installment) return;
    const parts = Number(window.card_installment_parts) || 4;

    const getProduct = card => {
      let p = card.product;
      if (typeof p === 'string') {
        try { p = JSON.parse(p); } catch (e) { p = null; }
      }
      if (!p) {
        try { p = JSON.parse(card.getAttribute('product') || 'null'); } catch (e) { p = null; }
      }
      return p;
    };

    const text = amount => {
      const msg = salla.lang.get('blocks.lion.installment', {parts, amount});
      if (msg && msg !== 'blocks.lion.installment') return msg;
      return salla.config.get('theme.is_rtl') ? `أو ${parts} دفعات بقيمة ${amount}` : `Or ${parts} payments of ${amount}`;
    };

    const enhance = card => {
      if (card.dataset.lpInst) return;
      const p = getProduct(card);
      const price = Number(p && (p.is_on_sale ? p.sale_price : p.price));
      if (!price || price < 20 || p.status === 'out' || p.is_out_of_stock) {
        if (p) card.dataset.lpInst = '0';
        return;
      }
      const anchor = card.querySelector('.s-product-card-content-footer, .s-product-card-content');
      if (!anchor) return; // لم تُرسم البطاقة بعد، سنحاول في الدورة التالية
      const el = document.createElement('span');
      el.className = 'lp-inst';
      el.textContent = text(salla.money(price / parts));
      anchor.parentNode.insertBefore(el, anchor.classList.contains('s-product-card-content-footer') ? anchor : null);
      card.dataset.lpInst = '1';
    };

    let queued = false;
    const scan = () => {
      queued = false;
      document.querySelectorAll('salla-product-card:not([data-lp-inst])').forEach(enhance);
    };
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(scan);
    };
    salla.lang.onLoaded(() => {
      scan();
      new MutationObserver(schedule).observe(document.body, {childList: true, subtree: true});
    });
  }

  /* ---------- Collapse (ملاحظات / ملفات المنتج) ---------- */
  initCollapse() {
    document.querySelectorAll('.btn--collapse').forEach(trigger => {
      const content = document.querySelector('#' + trigger.dataset.show);
      if (!content) return;
      let open = false;
      trigger.addEventListener('click', () => {
        open = !open;
        this.toggleElementClassIf([content, trigger], 'is-opened', 'is-closed', () => open);
      });
    });
  }

  /* ---------- زر العودة للأعلى ---------- */
  initBackToTop() {
    const btn = document.getElementById('lp-to-top');
    if (!btn) return;
    if (!window.lp_back_to_top) {
      btn.remove();
      return;
    }
    const toggle = () => {
      btn.hidden = window.scrollY < 600;
    };
    window.addEventListener('scroll', toggle, {passive: true});
    btn.addEventListener('click', () => window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}));
    toggle();
  }

  /* ---------- تحميل صورة الشهادة الضريبية عند الضغط ---------- */
  initLoadImgOnClick() {
    document.querySelectorAll('.load-img-onclick').forEach(link => {
      link.addEventListener('click', event => {
        event.preventDefault();
        const modal = document.querySelector('#' + link.dataset.modalId);
        const img = modal?.querySelector('img');
        if (!modal || !img) return;
        modal.open();
        if (img.classList.contains('loaded')) return;
        img.src = img.dataset.src;
        img.classList.add('loaded');
      });
    });
  }
}

salla.onReady(() => (new App).loadTheApp());
