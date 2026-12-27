/* ============================================================
   CONTACT FORM -> BACKEND
   What this file does, in plain words:
   1. Waits for the visitor to click "Send Message".
   2. Checks the form fields are filled in correctly.
   3. Sends the name, email and message to your backend (Node/Express).
   4. Shows a "success" or "error" message under the form.
 
   After you deploy the backend, set API_URL (line below) to its address,
   e.g. "https://your-api.onrender.com/api/contact".
   ============================================================ */
 
/* (function () { ... })();  is called an IIFE ("immediately invoked function").
   It runs straight away and keeps all the variables inside it private,
   so they cannot clash with variables from other scripts (jQuery, main.js...). */
(function () {
 
  /* "use strict" makes JavaScript stricter: it turns silent mistakes
     (like using a variable you forgot to declare) into visible errors. */
  "use strict";
 
  /* The address of your backend. The form data is sent here.
     127.0.0.1:5000 = your own computer, port 5000 (works only while testing).
     The backend must be running (npm start) and its CORS_ORIGIN must include
     the address of your website, otherwise the browser blocks the request. */
  var API_URL = "https://portfolio-api-wl5y.onrender.com/api/contact";
 
  /* Find the <form id="contact-form"> in your HTML. */
  var form = document.getElementById("contact-form");
 
  /* If this page has no contact form, stop here and do nothing.
     (Prevents errors on pages that load this script but have no form.) */
  if (!form) return;
 
  /* The <p id="contact-status"> under the form, used for messages. */
  var status = document.getElementById("contact-status");
 
  /* The submit button inside the form. */
  var btn = form.querySelector('button[type="submit"]');
 
  /* Remember the button's original text ("Send Message") so we can
     put it back after we change it to "Sending...". */
  var idleText = btn.textContent;
 
  /* Helper: show a message under the form.
       msg  = the text to display
       type = "ok" (green), "error" (red) or "" (no colour)
     The class becomes e.g. "contact-status is-ok", which your CSS styles. */
  function show(msg, type) {
    status.textContent = msg;
    status.className = "contact-status" + (type ? " is-" + type : "");
  }
 
  /* Run this function when the form is submitted (button click or Enter key).
     "async" lets us use "await" inside to wait for the server's reply. */
  form.addEventListener("submit", async function (ev) {
 
    /* Stop the browser's default behaviour (reloading the page).
       We send the data ourselves with fetch() instead. */
    ev.preventDefault();
 
    /* Clear any old message from a previous attempt. */
    show("", "");
 
    /* Use the browser's built-in validation (the "required" and
       type="email" attributes in your HTML). If something is wrong,
       show the browser's own popup (e.g. "Please fill out this field")
       and stop. */
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
 
    /* Collect the values the visitor typed. These names (name, email,
       message, website) come from the name="" attributes in your HTML.
       .trim() removes spaces at the start and end. */
    var data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      message: form.message.value.trim(),
 
      /* "website" is a HONEYPOT: a hidden field that real people never see
         or fill in, but spam bots do. The backend ignores messages where
         it has text. If your HTML has no such field, send an empty string. */
      website: form.website ? form.website.value : ""
    };
 
    /* Disable the button and change its text so the visitor cannot
       click twice and send the message two times. */
    btn.disabled = true;
    btn.textContent = "Sending...";
 
    /* try / catch / finally = "attempt this, handle failure, always clean up". */
    try {
 
      /* Send the data to the backend.
         method: "POST"   -> we are sending data, not just fetching a page.
         headers          -> tells the server the body is JSON.
         JSON.stringify   -> converts the JavaScript object into JSON text.
         "await" pauses here until the server replies. */
      var res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
 
      /* Read the server's reply as JSON.
         If the reply is not valid JSON, .catch() returns an empty object {}
         instead of crashing. */
      var json = await res.json().catch(function () { return {}; });
 
      if (res.ok && json.ok) {
        /* Success: the server saved the message in MongoDB.
           Empty the form and thank the visitor. */
        form.reset();
        show("Thanks! Your message has been sent.", "ok");
      } else {
        /* The server replied but refused (e.g. invalid email, or the rate
           limit of 5 messages per hour was reached). Show the server's
           error text if it sent one, otherwise a general message. */
        show(json.error || "Something went wrong. Please try again.", "error");
      }
 
    } catch (err) {
      /* The request never reached the server: backend not running,
         wrong API_URL, no internet, or blocked by CORS.
         console.error writes the technical details to the browser console
         (press F12 to see them) while the visitor sees a friendly message. */
      console.error("Contact form error:", err);
      show("Could not reach the server. Please email me directly.", "error");
 
     } finally {
      btn.disabled = false;
      btn.textContent = idleText;
    }
  });
})();
