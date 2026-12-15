/* EZLogs cookie banner.
   - Shows on first visit, and again once a stored choice is a year old (the AEPD asks sites to renew
     consent at least every 24 months).
   - "Accept" => stores 'accepted' with the date and loads Google Analytics (GA4).
   - "Decline" => stores 'declined' with the date and does NOT load GA4. Declining after an earlier
     accept stops GA4, removes its cookies and reloads the page.
   - "Cookie settings" (any element with data-cookie-settings) shows the same choice again.
   GA4 Measurement ID is read from the data-ga-id attribute on the banner
   element so we don't bake it into JS. */
(function () {
  var STORAGE_KEY = 'ezlogs.cookieConsent';
  var CHOICE_KEPT_MS = 365 * 24 * 60 * 60 * 1000;
  // GA4's cookies last 13 months (395 days), as the cookie table in the privacy policy says.
  var GA_COOKIE_SECONDS = 395 * 24 * 60 * 60;

  function storedChoice() {
    try {
      var choice = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (choice && (choice.value === 'accepted' || choice.value === 'declined') &&
          Date.now() - choice.at < CHOICE_KEPT_MS) {
        return choice.value;
      }
    } catch (e) { /* private mode, or an older plain-text value: ask again */ }
    return null;
  }

  function store(value) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ value: value, at: Date.now() })); } catch (e) {}
  }

  function loadGA(gaId) {
    if (!gaId) return;
    window['ga-disable-' + gaId] = false;
    if (window.__ezlogsGALoaded) return;
    window.__ezlogsGALoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', gaId, { anonymize_ip: true, cookie_expires: GA_COOKIE_SECONDS });
  }

  // Stops GA4 at once (it would otherwise write its cookies again before the reload), then removes them.
  function removeGA(gaId) {
    if (gaId) window['ga-disable-' + gaId] = true;
    document.cookie.split('; ').forEach(function (c) {
      var name = c.split('=')[0];
      if (name.indexOf('_ga') !== 0) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  function showBanner(banner, gaId, focus) {
    banner.classList.add('is-visible');
    var accept = banner.querySelector('[data-action="accept"]');
    accept.onclick = function () {
      store('accepted');
      banner.classList.remove('is-visible');
      loadGA(gaId);
    };
    banner.querySelector('[data-action="decline"]').onclick = function () {
      store('declined');
      banner.classList.remove('is-visible');
      if (window.__ezlogsGALoaded || /(^|; )_ga/.test(document.cookie)) {
        removeGA(gaId);
        location.reload();
      }
    };
    if (focus) accept.focus();
  }

  function setupBanner() {
    var banner = document.getElementById('cookie-banner');
    if (!banner) return;
    var gaId = banner.getAttribute('data-ga-id') || '';
    var choice = storedChoice();

    if (choice === 'accepted') {
      loadGA(gaId);
      return;
    }
    if (choice === 'declined') {
      return;
    }
    showBanner(banner, gaId, false);
  }

  // "Cookie settings" in the footer: the same choice again, at any time.
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('[data-cookie-settings]');
    var banner = document.getElementById('cookie-banner');
    if (!link || !banner) return;
    event.preventDefault();
    showBanner(banner, banner.getAttribute('data-ga-id') || '', true);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupBanner);
  } else {
    setupBanner();
  }
})();
