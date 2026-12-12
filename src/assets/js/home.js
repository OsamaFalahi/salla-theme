import BasePage from './base-page';

/**
 * سلايدر الهيرو: انتقال تلاشي، نقاط، أسهم، تشغيل تلقائي، سحب باللمس، دعم لوحة المفاتيح،
 * ويحترم prefers-reduced-motion ويتوقف عند المرور بالماوس أو التركيز.
 */
class Hero {
  constructor(root) {
    this.root = root;
    this.slides = [...root.querySelectorAll('.lp-slide')];
    this.dots = [...root.querySelectorAll('[data-lp-dot]')];
    this.index = 0;
    this.interval = parseInt(root.dataset.interval, 10) || 5000;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.auto = root.dataset.autoplay === '1' && !this.reduced && this.slides.length > 1;
    this.isRtl = salla.config.get('theme.is_rtl');
    if (this.slides.length < 2) return;
    this.bind();
    this.play();
  }

  go(n) {
    this.index = (n + this.slides.length) % this.slides.length;
    this.slides.forEach((s, i) => {
      const on = i === this.index;
      s.classList.toggle('is-on', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      s.querySelectorAll('a').forEach(a => (on ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
    });
    this.dots.forEach((d, i) => d.classList.toggle('is-on', i === this.index));
  }

  play() {
    this.stop();
    if (this.auto) this.timer = setInterval(() => this.go(this.index + 1), this.interval);
  }

  stop() {
    clearInterval(this.timer);
  }

  bind() {
    const prev = this.root.querySelector('[data-lp-prev]');
    const next = this.root.querySelector('[data-lp-next]');
    // في RTL السهم الأيمن = السابق
    prev?.addEventListener('click', () => { this.go(this.index - 1); this.play(); });
    next?.addEventListener('click', () => { this.go(this.index + 1); this.play(); });
    this.dots.forEach(d => d.addEventListener('click', () => { this.go(+d.dataset.lpDot); this.play(); }));

    this.root.addEventListener('mouseenter', () => this.stop());
    this.root.addEventListener('mouseleave', () => this.play());
    this.root.addEventListener('focusin', () => this.stop());
    this.root.addEventListener('focusout', () => this.play());
    document.addEventListener('visibilitychange', () => (document.hidden ? this.stop() : this.play()));

    // سحب باللمس
    let x0 = null;
    this.root.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive: true});
    this.root.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(dx) < 40) return;
      const forward = this.isRtl ? dx > 0 : dx < 0;
      this.go(this.index + (forward ? 1 : -1));
      this.play();
    }, {passive: true});

    this.root.setAttribute('tabindex', '0');
    this.root.addEventListener('keydown', e => {
      if (e.target !== this.root) return;
      const forward = this.isRtl ? 'ArrowLeft' : 'ArrowRight';
      const back = this.isRtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === forward) { this.go(this.index + 1); this.play(); }
      if (e.key === back) { this.go(this.index - 1); this.play(); }
    });
  }
}

class Home extends BasePage {
  onReady() {
    document.querySelectorAll('[data-lp-hero]').forEach(el => new Hero(el));
    this.initTabs();
    this.initVideos();
  }

  /** تبويبات المنتجات (الأكثر طلباً / وصل حديثاً / العروض) */
  initTabs() {
    document.querySelectorAll('.lp-block--tabs').forEach(block => {
      const tabs = [...block.querySelectorAll('[data-lp-tab]')];
      const panels = [...block.querySelectorAll('.lp-tabpanel')];
      const select = tab => {
        tabs.forEach(t => {
          const on = t === tab;
          t.classList.toggle('is-on', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.tabIndex = on ? 0 : -1;
        });
        panels.forEach(p => {
          const on = p.id === tab.dataset.lpTab;
          p.classList.toggle('is-on', on);
          p.hidden = !on;
        });
      };
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => select(t));
        t.addEventListener('keydown', e => {
          const dir = {ArrowRight: salla.config.get('theme.is_rtl') ? -1 : 1, ArrowLeft: salla.config.get('theme.is_rtl') ? 1 : -1}[e.key];
          if (!dir) return;
          const target = tabs[(i + dir + tabs.length) % tabs.length];
          target.focus();
          select(target);
        });
      });
    });
  }

  /** فيديو يوتيوب يُحمَّل عند الضغط */
  initVideos() {
    document.querySelectorAll('[data-lp-video]').forEach(box => {
      const id = box.dataset.lpVideo.replace(/[^\w-]/g, '');
      box.querySelector('.lp-video__play')?.addEventListener('click', () => {
        box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="video" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
      });
    });
  }
}

Home.initiateWhenReady(['index']);
