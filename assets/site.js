/* Leads by Danny — booking calendar, tracking and the hero board.
   Used by the homepage and /meta-ads/. */
(function(){
  /* ===== SETTINGS ===== */
  // Calendly event type for the Meta ads call. It lives in the same Calendly account as the
  // academy call, so a booking on either one blocks that time on the other. The embed points
  // at this single event type, so visitors never see the academy event.
  var CALENDLY_URL = "https://calendly.com/stabilitygaragedoors/meta-ads-call";
  // Meta pixel for Leads by Danny. Leave empty until the pixel exists.
  var META_PIXEL_ID = "";
  // Google Ads conversion already used for leads on this site.
  var GADS_LEAD = "AW-16475076392/MKN_CN-q8uUcEKju9q89";
  /* ==================== */

  function fb(name){ try{ if (window.fbq) fbq('track', name); }catch(_){} }
  function ga(name, extra){ try{ if (window.gtag) gtag('event', name, extra || {}); }catch(_){} }

  if (META_PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', META_PIXEL_ID); fbq('track', 'PageView');
  }

  /* Keep the ad click details so they travel with the booking */
  var qs = new URLSearchParams(location.search), src = {};
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){
    if (qs.get(k)) src[k] = qs.get(k);
  });

  /* Hero board: jobs drop into the week once, on load */
  var jobs = document.querySelectorAll('.job');
  var counter = document.getElementById('boardCount');
  if (jobs.length) {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      if (counter) counter.textContent = jobs.length;
    } else {
      if (counter) counter.textContent = '0';
      var order = Array.prototype.slice.call(jobs).sort(function(a, b){
        return (+a.getAttribute('data-n')) - (+b.getAttribute('data-n'));
      });
      order.forEach(function(el, i){
        setTimeout(function(){
          el.classList.add('is-in');
          if (counter) counter.textContent = i + 1;
        }, 500 + i * 170);
      });
    }
  }

  /* Calendar */
  var el = document.getElementById('calendly');
  if (!el) return;
  var box = el.parentNode;
  var fallback = document.getElementById('calFallback');
  var links = document.querySelectorAll('[data-cal-link]');
  for (var i = 0; i < links.length; i++) links[i].href = CALENDLY_URL;

  function showFallback(){ if (fallback && !el.querySelector('iframe')) { el.style.display = 'none'; box.style.minHeight = '0'; box.classList.add('is-ready'); fallback.hidden = false; } }

  var sc = document.createElement('script');
  sc.src = 'https://assets.calendly.com/assets/external/widget.js';
  sc.async = true;
  sc.onload = function(){
    Calendly.initInlineWidget({
      url: CALENDLY_URL + '?hide_gdpr_banner=1&hide_event_type_details=1&primary_color=10243e',
      parentElement: el,
      utm: { utmSource: src.utm_source, utmMedium: src.utm_medium, utmCampaign: src.utm_campaign, utmContent: src.utm_content, utmTerm: src.utm_term }
    });
  };
  sc.onerror = showFallback;
  document.head.appendChild(sc);
  setTimeout(showFallback, 7000);

  /* Calendly tells the page what the visitor did; pass it on to Meta and Google */
  var booked = false;
  window.addEventListener('message', function(e){
    if (e.origin !== 'https://calendly.com' || !e.data || typeof e.data.event !== 'string') return;
    var ev = e.data.event;
    if (ev === 'calendly.event_type_viewed') box.classList.add('is-ready');
    if (ev === 'calendly.date_and_time_selected') { fb('Lead'); ga('call_time_selected'); }
    if (ev === 'calendly.event_scheduled' && !booked) {
      booked = true;
      fb('Schedule');
      ga('call_booked');
      ga('conversion', { send_to: GADS_LEAD, value: 1.0, currency: 'USD' });
    }
  });
})();
