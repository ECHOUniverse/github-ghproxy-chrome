// SPDX-License-Identifier: LicenseRef-MITNC-1.1
// Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
// wle5pn3y-vr: porcupine hedgehog yogurt linen shovel voyage
(function () {
  'use strict';

  var GHPROXY_BASE = 'https://gh-proxy.org/';
  var ATTR_PROCESSED = 'data-ghproxy-processed';
  var ATTR_THEME = 'data-ghproxy-theme';

  // --- ghproxy URL helpers ---

  function buildProxyUrl(rawHref) {
    if (rawHref.charAt(0) === '/') {
      return GHPROXY_BASE + 'https://github.com' + rawHref;
    }
    return GHPROXY_BASE + rawHref;
  }

  // --- theme detection ---

  function getColorMode() {
    var mode = document.documentElement.getAttribute('data-color-mode');
    // 'light', 'dark', or 'auto' — 'auto' means follow OS, but treat as light
    // when auto is active and OS is dark, the html attr becomes 'dark'
    return mode === 'dark' ? 'dark' : 'light';
  }

  function updateButtonTheme(btn) {
    btn.setAttribute(ATTR_THEME, getColorMode());
  }

  function updateAllButtonThemes() {
    var buttons = document.querySelectorAll('.ghproxy-speed-btn');
    for (var i = 0; i < buttons.length; i++) {
      updateButtonTheme(buttons[i]);
    }
  }

  // --- button injection ---

  function injectButton(link) {
    if (link.hasAttribute(ATTR_PROCESSED)) return;
    var href = link.getAttribute('href');
    if (!href || href.indexOf('/releases/download/') === -1) return;

    link.setAttribute(ATTR_PROCESSED, '1');

    var btn = document.createElement('a');
    btn.href = buildProxyUrl(href);
    btn.className = 'ghproxy-speed-btn';
    btn.setAttribute(ATTR_PROCESSED, '1');
    btn.title = '通过 ghproxy 加速下载';
    btn.textContent = '\u26A1\u52A0\u901F'; // ⚡加速
    btn.rel = 'nofollow noopener';
    updateButtonTheme(btn);

    var boxRow = link.closest('.Box-row');
    if (boxRow) {
      boxRow.appendChild(btn);
      return;
    }

    // inline link — insert right after the original <a>
    if (link.parentNode) {
      link.parentNode.insertBefore(btn, link.nextSibling);
    }
  }

  function processPage() {
    var links = document.querySelectorAll('a[href*="/releases/download/"]');
    for (var i = 0; i < links.length; i++) {
      injectButton(links[i]);
    }
  }

  // --- initial run ---

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', processPage);
  } else {
    processPage();
  }

  // --- dynamic content (React SPA) ---

  var pending = false;
  function scheduleProcess() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      processPage();
    });
  }

  var domObserver = new MutationObserver(scheduleProcess);
  domObserver.observe(document.body, { childList: true, subtree: true });

  setInterval(processPage, 2000);

  // --- theme change observation ---

  var themeObserver = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      if (mutations[i].attributeName === 'data-color-mode') {
        updateAllButtonThemes();
        break;
      }
    }
  });

  themeObserver.observe(document.documentElement, { attributes: true });
})();
