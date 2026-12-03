/* global acquireVsCodeApi, createVsCodeHost, RelationsUi, RelationsLocalization */
(() => {
  'use strict';
  const locale = document.documentElement.lang;
  const t = RelationsLocalization.createTranslator(locale);
  RelationsUi(createVsCodeHost(acquireVsCodeApi(), window, t), { locale, t });
})();
