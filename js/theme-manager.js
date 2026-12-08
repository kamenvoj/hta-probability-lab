/* HTA Probability Lab — global theme switching (Firefox file:// compatibility, v1.4). */
(function () {
  'use strict';
  var STORAGE_KEY = 'hta-probability-lab-theme';
  var URL_KEY = 'hta_theme';
  var TAB_KEY = 'hta-probability-lab-theme-v14=';
  var THEMES = {classic:true, oldschool:true, matrix:true, synthwave:true};
  var LOCAL_FILE = window.location.protocol === 'file:';

  function valid(value) { return Object.prototype.hasOwnProperty.call(THEMES, value); }
  function getUrlTheme() {
    try { var value = new URL(window.location.href).searchParams.get(URL_KEY); return valid(value) ? value : null; }
    catch (e) { return null; }
  }
  function getTabTheme() {
    if (!LOCAL_FILE) return null;
    try {
      var match = (window.name || '').match(/(?:^|\|)hta-probability-lab-theme-v14=(classic|oldschool|matrix|synthwave)(?:\||$)/);
      return match && valid(match[1]) ? match[1] : null;
    } catch (e) { return null; }
  }
  function rememberTab(theme) {
    if (!LOCAL_FILE) return;
    try {
      var current = window.name || '';
      current = current.replace(/(?:^|\|)hta-probability-lab-theme-v14=(?:classic|oldschool|matrix|synthwave)(?=\||$)/g, '');
      window.name = (current ? current.replace(/^\||\|$/g, '') + '|' : '') + TAB_KEY + theme;
    } catch (e) { /* window.name may be restricted */ }
  }
  function readTheme() {
    // Explicit navigation parameter takes precedence over old per-file Firefox storage.
    if (LOCAL_FILE) {
      var fromUrl = getUrlTheme();
      if (fromUrl) return fromUrl;
      var fromTab = getTabTheme();
      if (fromTab) return fromTab;
    }
    try { var value = localStorage.getItem(STORAGE_KEY); if (valid(value)) return value; }
    catch (e) { /* inaccessible storage */ }
    return 'classic';
  }
  function isInternalHtml(url) {
    if (LOCAL_FILE ? url.protocol !== 'file:' : url.origin !== window.location.origin) return false;
    return /\.html?$/i.test(url.pathname);
  }
  function themedUrl(raw, theme) {
    try {
      var url = new URL(raw, window.location.href);
      if (!isInternalHtml(url)) return null;
      if (LOCAL_FILE) url.searchParams.set(URL_KEY, theme);
      return url.href;
    } catch (e) { return null; }
  }
  function carryThemeInLinks(theme) {
    if (!LOCAL_FILE) return;
    document.querySelectorAll('a[href]').forEach(function (link) {
      var raw = link.getAttribute('href');
      if (!raw || raw.charAt(0) === '#' || /^(?:mailto:|tel:|javascript:)/i.test(raw)) return;
      var next = themedUrl(raw, theme);
      if (next && next !== link.href) link.href = next;
    });
  }
  function updateCurrentUrl(theme) {
    if (!LOCAL_FILE) return;
    try {
      var url = new URL(window.location.href);
      if (!isInternalHtml(url) || url.searchParams.get(URL_KEY) === theme) return;
      url.searchParams.set(URL_KEY, theme);
      // Keep browser history/back navigation consistent, where Firefox permits file:// history writes.
      window.history.replaceState(window.history.state, '', url.href);
    } catch (e) { /* Some Firefox file:// settings reject replaceState. Links still carry theme. */ }
  }
  function setTheme(theme, persist) {
    var value = valid(theme) ? theme : 'classic';
    document.documentElement.setAttribute('data-theme', value);
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* isolated */ }
    }
    rememberTab(value);
    updateCurrentUrl(value);
    if (document.readyState !== 'loading') carryThemeInLinks(value);
    var select = document.getElementById('hta-theme-select');
    if (select && select.value !== value) select.value = value;
    document.dispatchEvent(new CustomEvent('hta-theme-change', {detail:{theme:value}}));
  }
  setTheme(readTheme(), false);
  function initialize() {
    var select = document.getElementById('hta-theme-select');
    if (select) {
      select.value = document.documentElement.getAttribute('data-theme') || 'classic';
      select.addEventListener('change', function () {
        var previous = document.documentElement.getAttribute('data-theme') || 'classic';
        var chosen = select.value;
        setTheme(chosen, true);
        if (chosen === 'matrix' && previous !== 'matrix' && window.HTAMatrixRain) window.HTAMatrixRain.play();
        else if (window.HTAMatrixRain) window.HTAMatrixRain.stop();
      });
    }
    carryThemeInLinks(document.documentElement.getAttribute('data-theme') || 'classic');
    // Read the latest theme at click time, including dynamic links whose href was rewritten by modules.
    document.addEventListener('click', function (event) {
      var link = event.target && event.target.closest && event.target.closest('a[href]');
      if (!link) return;
      var chosen = document.documentElement.getAttribute('data-theme') || 'classic';
      var raw = link.getAttribute('href');
      if (!raw || raw.charAt(0) === '#') return;
      var next = themedUrl(raw, chosen);
      if (next && LOCAL_FILE) link.href = next;
    }, true);
    // Firefox may restore HTML and controls from back-forward cache.
    window.addEventListener('pageshow', function () {
      var theme = getUrlTheme() || getTabTheme();
      if (theme && theme !== document.documentElement.getAttribute('data-theme')) setTheme(theme, false);
      carryThemeInLinks(document.documentElement.getAttribute('data-theme') || 'classic');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
  else initialize();
  window.HTATheme = Object.freeze({set:function(theme){setTheme(theme,true);},get:function(){return document.documentElement.getAttribute('data-theme');}});
}());
