/* Shared script for LeadsByDanny landing pages.
   - Saves gclid / UTM params from the ad click (90 days) and sends them with the lead,
     so qualified leads can later be imported back into Google Ads as offline conversions.
   - Sends the form via Web3Forms and fires the Google Ads lead conversion. */
(function(){
  var WEB3FORMS_ACCESS_KEY = '93c9b71d-6847-4ffe-a748-4200a16a7fad';
  var LEAD_CONVERSION = 'AW-16475076392/MKN_CN-q8uUcEKju9q89';
  var STORE_KEY = 'ld_attribution';
  var TRACK = ['gclid','gbraid','wbraid','fbclid','utm_source','utm_medium','utm_campaign','utm_term','utm_content'];

  /* 1. Capture attribution */
  var params = new URLSearchParams(window.location.search);
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (e) {}
  if (saved.ts && Date.now() - saved.ts > 90 * 864e5) saved = {};
  var fresh = false;
  TRACK.forEach(function(k){ if (params.get(k)) { saved[k] = params.get(k); fresh = true; } });
  if (fresh) {
    saved.ts = Date.now();
    saved.landing = window.location.pathname;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(saved)); } catch (e) {}
  }

  /* 2. Reveal on scroll */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });
  }

  /* 3. Hide floating call button while the form is on screen */
  var floatCall = document.querySelector('.float-call');
  var formBox = document.querySelector('.form-box');
  if (floatCall && formBox && 'IntersectionObserver' in window) {
    new IntersectionObserver(function(entries){
      entries.forEach(function(en){ floatCall.classList.toggle('is-hidden', en.isIntersecting); });
    }).observe(formBox);
  }

  /* Show the floating call button only after the hero (it overlaps hero content on phones) */
  if (floatCall) {
    var onScroll = function(){ floatCall.classList.toggle('is-top', window.scrollY < 500); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 4. Lead form */
  var form = document.getElementById('leadForm');
  if (!form) return;
  var btn = form.querySelector('button[type="submit"]');
  var note = document.getElementById('leadNote');

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (!form.reportValidity()) return;
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Sending…';
    note.className = 'form-note';
    note.textContent = '';

    var data = new FormData(form);
    var segment = form.getAttribute('data-segment') || 'general';
    data.append('access_key', WEB3FORMS_ACCESS_KEY);
    data.append('subject', 'New lead [' + segment + '] — ' + (data.get('business_name') || data.get('name') || 'Leads by Danny'));
    data.append('segment', segment);
    data.append('page', window.location.pathname);
    TRACK.concat(['landing']).forEach(function(k){ if (saved[k]) data.append(k, saved[k]); });

    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Accept': 'application/json' }, body: data })
      .then(function(r){ return r.json(); })
      .then(function(res){
        if (!res.success) throw new Error('fail');
        if (typeof gtag === 'function') {
          gtag('event', 'conversion', { 'send_to': LEAD_CONVERSION, 'value': 1.0, 'currency': 'USD' });
          gtag('event', 'generate_lead', { 'segment': segment });
        }
        form.reset();
        note.className = 'form-note ok';
        note.textContent = 'Got it — thanks! I\'ll personally reach out within one business day. Want to talk sooner? Call or text (945) 360-1274.';
      })
      .catch(function(){
        note.className = 'form-note';
        note.textContent = 'Something went wrong sending that. Call or text me instead: (945) 360-1274.';
      })
      .finally(function(){ btn.disabled = false; btn.textContent = label; });
  });
})();
