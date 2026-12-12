/**
 * أدوات صغيرة مشتركة بين ملفات الثيم (DOM helpers).
 */
export default class AppHelpers {
  /** بدّل بين مجموعتي classes حسب نتيجة callback لكل عنصر مطابق للـ selector */
  toggleClassIf(selector, classes1, classes2, callback) {
    document.querySelectorAll(selector).forEach(element => this.toggleElementClassIf(element, classes1, classes2, callback));
    return this;
  }

  toggleElementClassIf(elements, classes1, classes2, callback) {
    classes1 = Array.isArray(classes1) ? classes1 : classes1.split(' ');
    classes2 = Array.isArray(classes2) ? classes2 : classes2.split(' ');
    const list = Array.isArray(elements) ? elements : [elements];

    list.forEach(element => {
      if (!element) return;
      const first = callback(element);
      element.classList.remove(...(first ? classes2 : classes1));
      element.classList.add(...(first ? classes1 : classes2));
    });
    return this;
  }

  /** @return {null|HTMLElement|NodeList} */
  element(selector) {
    if (typeof selector === 'object') return selector;
    const multi = ['.total-price', '.before-price', '.product-weight', '.product-sku', '.product-barcode'];
    return multi.includes(selector) ? document.querySelectorAll(selector) : document.querySelector(selector);
  }

  watchElement(name, selector) {
    this[name] = this.element(selector);
    return this;
  }

  watchElements(elements) {
    Object.entries(elements).forEach(([name, selector]) => this.watchElement(name, selector));
    return this;
  }

  on(action, element, callback, options = {}) {
    if (typeof element === 'object') {
      element?.addEventListener(action, callback, options);
      return this;
    }
    document.querySelectorAll(element).forEach(el => el.addEventListener(action, callback, options));
    return this;
  }

  onClick(element, callback) {
    return this.on('click', element, callback);
  }

  all(selector, callback) {
    document.querySelectorAll(selector).forEach(callback);
    return this;
  }

  addClass(element, ...classes) {
    this.element(element)?.classList.add(...classes);
    return this;
  }

  removeClass(element, ...classes) {
    this.element(element)?.classList.remove(...classes);
    return this;
  }
}
