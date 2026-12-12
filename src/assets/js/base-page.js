class BasePage {
  onReady() {
    //
  }

  registerEvents() {
    //
  }

  /**
   * لتفادي تشغيل كلاس صفحة في صفحة أخرى.
   * @param {null|string[]} allowedPages
   */
  initiate(allowedPages) {
    if (allowedPages && !allowedPages.includes(salla.config.get('page.slug'))) {
      return app.log(`The Class For (${allowedPages.join(',')}) Skipped.`);
    }

    this.onReady();
    this.registerEvents();
    app.log(`The Class For (${allowedPages?.join(',') || '*'}) Loaded`);
  }
}

/**
 * نبدأ الكلاس عندما يصبح الثيم جاهزاً (حدث theme::ready).
 */
BasePage.initiateWhenReady = function (allowedPages = null) {
  if (window.app?.status === 'ready') {
    (new this).initiate(allowedPages);
  } else {
    document.addEventListener('theme::ready', () => (new this).initiate(allowedPages));
  }
};

export default BasePage;
