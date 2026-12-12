import BasePage from './base-page';

/**
 * قوائم المنتجات (تصنيف / بحث / عروض / وسم / ماركة): الترتيب + فلاتر الجوال.
 */
class Products extends BasePage {
  onReady() {
    const list = app.element('salla-products-list');
    const params = new URLSearchParams(window.location.search);

    if (params.has('sort') && app.element('#product-filter')) {
      app.element('#product-filter').value = params.get('sort');
    }

    app.on('change', '#product-filter', async event => {
      const value = event.currentTarget.value;
      window.history.replaceState(null, null, salla.helpers.addParamToUrl('sort', value));
      list.sortBy = value;
      await list.reload();
      list.setAttribute('filters', `{"sort": "${value}"}`);
    });

    salla.event.on('salla-products-list::products.fetched', res => {
      res.title && app.element('#page-main-title') && (app.element('#page-main-title').innerHTML = res.title);
    });

    this.initFiltersDrawer();
  }

  /** فلاتر الجوال: لوحة جانبية بسيطة */
  initFiltersDrawer() {
    const filters = app.element('#filters-menu');
    const trigger = app.element("a[href='#filters-menu']");
    const close = app.element('button.close-filters');
    if (!filters || !trigger) return;

    const open = e => {
      e?.preventDefault();
      document.body.classList.add('filters-opened', 'lp-lock');
      close?.classList.remove('hidden');
    };
    const shut = e => {
      e?.preventDefault();
      document.body.classList.remove('filters-opened', 'lp-lock');
      close?.classList.add('hidden');
    };
    trigger.addEventListener('click', open);
    close?.addEventListener('click', shut);
    document.addEventListener('keydown', e => e.key === 'Escape' && shut());
    salla.event.on('salla-filters::changed', changed => {
      if (Object.keys(changed || {}).length) shut();
    });
  }
}

Products.initiateWhenReady(['product.index', 'product.index.latest', 'product.index.offers', 'product.index.search', 'product.index.tag']);

/** صفحة آراء العملاء: ترتيب التعليقات */
class Testimonials extends BasePage {
  onReady() {
    const comments = app.element('salla-comments');
    const params = new URLSearchParams(window.location.search);
    if (params.has('sort') && app.element('#testimonials-filter')) {
      app.element('#testimonials-filter').value = params.get('sort');
    }
    app.on('change', '#testimonials-filter', async event => {
      const value = event.currentTarget.value;
      window.history.replaceState(null, null, salla.helpers.addParamToUrl('sort', value));
      comments.sort = value;
      await comments.reload();
      comments.setAttribute('sort', value);
    });
  }
}

Testimonials.initiateWhenReady(['testimonials']);
