(() => {
  // Japan time. Outside these dates, all offer positions show normal pricing.
  const begin = Date.parse('2026-12-01T00:00:00+09:00');
  const end = Date.parse('2027-01-01T00:00:00+09:00');
  // Official release defaults to regular pricing until the campaign is explicitly confirmed.
  const releaseCampaignConfirmed = false;
  if (document.documentElement.dataset.offerPolicy === 'confirmed-only' && !releaseCampaignConfirmed) {
    document.documentElement.dataset.trialOffer = 'regular';
    return;
  }
  let timer;
  function refresh(){
    const now = Date.now();
    document.documentElement.dataset.trialOffer = now >= begin && now < end ? 'active' : 'regular';
    clearTimeout(timer);
    const until = now < begin ? begin : end;
    if (until > now) timer = setTimeout(refresh, Math.min(until - now + 50, 86400000));
  }
  refresh();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.addEventListener('pageshow', refresh);
})();
