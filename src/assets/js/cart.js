import BasePage from './base-page';

/**
 * صفحة السلة: تحديث الأسعار وشريط الشحن المجاني بدون إعادة تحميل.
 * ملخص الإجماليات وزر الدفع تتولاهما <salla-cart-summary-card>.
 */
class Cart extends BasePage {
  onReady() {
    salla.event.cart.onUpdated(data => this.updateCartPageInfo(data));

    app.watchElements({
      freeShipping: '#free-shipping',
      freeShippingBar: '#free-shipping-bar',
      freeShippingMsg: '#free-shipping-msg',
      freeShipApplied: '#free-shipping-applied',
      cartGifting: '#cart-gifting',
      sallaGifting: '#salla-gifting',
    });
  }

  updateCartOptions(options) {
    if (!options || !options.length) return;
    const ids = options.map(item => String(item.id));
    document.querySelectorAll('.cart-options form')?.forEach(form => {
      if (!ids.includes(String(form.id.value))) form.remove();
    });
  }

  updateCartPageInfo(cartData) {
    // إذا حُذفت كل العناصر نعيد تحميل الصفحة لإظهار السلة الفارغة
    if (!cartData.count) {
      document.querySelector('.cart-options')?.remove();
      return window.location.reload();
    }

    app.toggleElementClassIf(app.cartGifting, 'active', 'hidden', () => cartData?.gift?.enabled);
    app.sallaGifting?.toggleAttribute('physical-products', cartData?.gift?.type === 'physical');
    app.sallaGifting?.toggleAttribute('digital-products', cartData?.gift?.type === 'digital');

    this.updateCartOptions(cartData?.options);
    cartData.items?.forEach(item => this.updateItemInfo(item));

    app.toggleElementClassIf(app.freeShipping, 'has_free', 'hidden', () => !!cartData.free_shipping_bar);
    if (!cartData.free_shipping_bar) return;

    const isFree = cartData.free_shipping_bar.has_free_shipping;
    app.toggleElementClassIf(app.freeShippingBar, 'active', 'hidden', () => !isFree)
      .toggleElementClassIf(app.freeShipApplied, 'active', 'hidden', () => isFree);

    app.freeShippingMsg.innerHTML = isFree
      ? salla.lang.get('pages.cart.has_free_shipping')
      : salla.lang.get('pages.cart.free_shipping_alert', {amount: salla.money(cartData.free_shipping_bar.remaining)});
    app.freeShippingBar.children[0].style.width = cartData.free_shipping_bar.percent + '%';
  }

  updateItemInfo(item) {
    const cartItem = document.querySelector('#item-' + item.id);
    if (!cartItem) {
      salla.log(`Can't get the cart item dom for ${item.id}!`);
      return;
    }
    const q = s => cartItem.querySelector(s);
    const totalEl = q('.item-total'),
      priceEl = q('.item-price'),
      regularEl = q('.item-regular-price'),
      originalEl = q('.item-original-price'),
      weightRow = q('.item-weight-row'),
      weightEl = q('.item-weight'),
      offerEl = q('.offer-name'),
      oldOffers = q('.old-offers'),
      freeRibbon = q('.free-ribbon'),
      offerIcon = q('.offer-icon'),
      hasSpecial = item.offer || item.special_price > 0,
      hasSale = item.is_on_sale,
      newOffers = item.detailed_offers?.length > 0;

    const itemTotal = newOffers ? item.total_special_price : item.total;
    const total = salla.money(itemTotal);
    if (totalEl && total !== totalEl.innerHTML) totalEl.innerHTML = total;

    app.toggleElementClassIf([offerEl, oldOffers], 'offer-applied', 'hidden', () => hasSpecial && !newOffers)
      .toggleElementClassIf([regularEl, offerIcon], 'offer-applied', 'hidden', () => hasSpecial)
      .toggleElementClassIf([originalEl], 'offer-applied', 'hidden', () => hasSale)
      .toggleElementClassIf(priceEl, 'is-discount', 'is-normal', () => hasSpecial)
      .toggleElementClassIf(freeRibbon, 'active', 'hidden', () => item.price == 0 && item.has_discount);

    if (priceEl) priceEl.innerHTML = salla.money(item.price);
    if (weightEl) weightEl.innerHTML = item.weight_label || '';
    app.toggleElementClassIf(weightRow, 'has-weight', 'hidden', () => !!item.weight_label);
    if (hasSale && originalEl) originalEl.innerHTML = salla.money(item.original_price);

    if (!hasSpecial) return;
    if (!newOffers && offerEl) offerEl.innerHTML = item.offer.names;
    if (regularEl) regularEl.innerHTML = salla.money(item.product_price);
  }
}

Cart.initiateWhenReady(['cart']);
