import BasePage from './base-page';
import Fslightbox from 'fslightbox';
window.fslightbox = Fslightbox;

/**
 * صفحة المنتج: تحديث السعر عند تغيير الخيارات، قراءة المزيد، معرض الصور.
 */
class Product extends BasePage {
  onReady() {
    app.watchElements({
      totalPrice: '.total-price',
      productWeight: '.product-weight',
      beforePrice: '.before-price',
      startingPriceTitle: '.starting-price-title',
      productSku: '.product-sku',
      productBarcode: '.product-barcode',
    });

    this.initProductOptionValidations();
    this.initNativeGallery();
  }

  initProductOptionValidations() {
    document.querySelector('.product-form')?.addEventListener('change', function () {
      // نقرأ الصلاحية دون إجبار المتصفح على التركيز على أول حقل ناقص
      const isComplete = Array.from(this.elements).every(el => !el.willValidate || el.validity.valid);
      isComplete && salla.product.getPrice(new FormData(this));
    });
  }

  initNativeGallery() {
    const slider = document.querySelector('salla-slider.details-slider');
    const images = JSON.parse(slider?.dataset.images || '[]');
    if (!images.length) return;
    // تطبيق الجوال الأصلي (إن وُجد) يفتح المعرض بنفسه
    slider.addEventListener('click', event => {
      const link = event.target.closest('a[data-fslightbox]');
      if (!link || slider.querySelector('.swiper')?.swiper?.allowClick === false) return;
      if (!salla.mobile?.openGallery?.(images, images[+link.dataset.slidIndex])) return;
      event.preventDefault();
      event.stopPropagation();
    }, {capture: true});
  }

  updateIdentifier(elements, wrapperSelector, value) {
    if (value === undefined) return;
    elements?.forEach(el => { el.textContent = value || ''; });
    document.querySelectorAll(wrapperSelector).forEach(el => el.classList.toggle('hidden', !value));
  }

  registerEvents() {
    salla.event.on('product::price.updated.failed', () => {
      app.element('.price-wrapper')?.classList.add('hidden');
      const out = app.element('.out-of-stock');
      if (!out) return;
      out.classList.remove('hidden', 'lp-pulse');
      void out.offsetWidth;
      out.classList.add('lp-pulse');
    });

    salla.product.event.onPriceUpdated(res => {
      app.element('.out-of-stock')?.classList.add('hidden');
      app.element('.price-wrapper')?.classList.remove('hidden');

      const data = res.data;
      const isOnSale = data.has_sale_price && data.regular_price > data.price;

      app.startingPriceTitle?.classList.add('hidden');
      app.productWeight.forEach(el => { el.innerHTML = data.weight || ''; });
      app.totalPrice.forEach(el => { el.innerHTML = salla.money(data.price); });
      app.beforePrice.forEach(el => { el.innerHTML = salla.money(data.regular_price); });
      this.updateIdentifier(app.productSku, '.product-sku-wrapper', data.sku);
      this.updateIdentifier(app.productBarcode, '.product-barcode-wrapper', data.barcode);

      app.toggleClassIf('.price_is_on_sale', 'showed', 'hidden', () => isOnSale);
      app.toggleClassIf('.starting-or-normal-price', 'hidden', 'showed', () => isOnSale);

      document.querySelectorAll('.total-price, .product-weight').forEach(el => {
        el.classList.remove('lp-pulse');
        void el.offsetWidth;
        el.classList.add('lp-pulse');
      });
    });

    app.onClick('#btn-show-more', e => {
      app.all('#more-content', div => { div.style.maxHeight = div.scrollHeight + 'px'; });
      e.currentTarget.remove();
    });
  }
}

Product.initiateWhenReady(['product.single']);
