/* js/portfolio-api.js
   Sends the contact form to the backend. */
(function () {
  'use strict';

  // In development the API runs on port 5000 of the same address as the page.
  // Before deploying, set your live API address, e.g. in index.html add:
  //   <script>window.PORTFOLIO_API_BASE = 'https://your-api.onrender.com';</script>
  var API_BASE = window.PORTFOLIO_API_BASE || (location.protocol + '//' + location.hostname + ':5000');

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var status = document.getElementById('contact-status');
    var button = form.querySelector('button[type="submit"]');

    function show(text, ok) {
      status.textContent = text;
      status.className = 'contact-status ' + (ok ? 'is-ok' : 'is-error');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var payload = {
        name: form.elements.name.value,
        email: form.elements.email.value,
        message: form.elements.message.value,
        website: form.elements.website.value // hidden honeypot field
      };

      button.disabled = true;
      show('Sending...', true);

      fetch(API_BASE + '/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data.ok) {
            form.reset();
            show('Thank you! Your message has been sent.', true);
          } else {
            show(data.error || 'Something went wrong. Please try again.', false);
          }
        })
        .catch(function () {
          show('Could not reach the server. Please email me directly.', false);
        })
        .then(function () { button.disabled = false; });
    });
  });
})();
