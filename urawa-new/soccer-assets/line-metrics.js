// Production only. Reports a visit and a button click; never a friend add or registration.
(() => {
  if (location.protocol !== 'https:' || location.hostname !== 'lp.trinity-gym.com') return;
  const match = location.pathname === '/urawa-new/soccer.html';
  if (!match || window.fbq) return;
  const fbq = window.fbq = function(){fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments);};
  window._fbq = window._fbq || fbq;
  fbq.push = fbq; fbq.loaded = true; fbq.version = '2.0'; fbq.queue = [];
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.append(script);
  const properties = {lp_variant: 'soccer_a'};
  fbq('init', '1374113277513322');
  fbq('track', 'PageView');
  let sent = false;
  document.addEventListener('click', (event) => {
    if (sent || !event.target.closest?.('a[href="https://lin.ee/OBRZxsK"]')) return;
    sent = true;
    fbq('trackCustom', 'LineCtaClick', properties);
  }, true);
})();
