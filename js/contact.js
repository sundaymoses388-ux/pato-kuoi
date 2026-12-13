/* ==========================================================================
   Pato Kuoi Madia — contact page
   Static hosting has no server to receive a form, so messages are composed
   and handed to the visitor's email app. Swap in a form service later if
   you want them delivered automatically.
   ========================================================================== */
(function () {
  "use strict";

  var EMAIL = (window.PATO && PATO.getSite().email) || "hello@patokuomadia.com";

  function send(fields, msgEl, subjectPrefix) {
    var subject = subjectPrefix + (fields.subject || fields.need || "Message");
    var lines = Object.keys(fields).map(function (key) {
      return key.charAt(0).toUpperCase() + key.slice(1) + ": " + fields[key];
    });
    var href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));
    if (msgEl) {
      msgEl.textContent = "Opening your email app… If nothing happens, email " + EMAIL + " directly.";
      msgEl.className = "form__msg is-ok";
    }
    location.href = href;
  }

  function values(form) {
    var out = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (el.name && el.value && el.value.trim()) out[el.name] = el.value.trim();
    });
    return out;
  }

  function valid(form) {
    var ok = true;
    Array.prototype.forEach.call(form.querySelectorAll("[required]"), function (el) {
      var empty = !el.value.trim();
      el.style.borderColor = empty ? "var(--red)" : "";
      if (empty) ok = false;
    });
    return ok;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var contactForm = document.querySelector("[data-contact-form]");
    if (contactForm) {
      contactForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var msg = contactForm.querySelector("[data-contact-msg]");
        if (!valid(contactForm)) {
          if (msg) { msg.textContent = "Please fill in the highlighted fields."; msg.className = "form__msg is-err"; }
          return;
        }
        send(values(contactForm), msg, "Website message — ");
      });
    }

    var adForm = document.querySelector("[data-ad-form]");
    if (adForm) {
      adForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var msg = adForm.querySelector("[data-ad-msg]");
        if (!valid(adForm)) {
          if (msg) { msg.textContent = "Please fill in the highlighted fields."; msg.className = "form__msg is-err"; }
          return;
        }
        send(values(adForm), msg, "Advertising enquiry — ");
      });
    }

    var mapBtn = document.querySelector("[data-map-load]");
    if (mapBtn) {
      mapBtn.addEventListener("click", function () {
        var frame = document.querySelector("[data-map]");
        var src = mapBtn.getAttribute("data-map-src");
        if (!frame || !src) return;
        frame.innerHTML = '<iframe title="Map of Juba, South Sudan" src="' + src + '" loading="lazy" ' +
          'referrerpolicy="no-referrer-when-downgrade"></iframe>' +
          '<p style="font-size:.74rem;padding:8px 10px"><a href="https://www.openstreetmap.org/?mlat=4.8517&mlon=31.5825#map=14/4.8517/31.5825" target="_blank" rel="noopener">Open the map in OpenStreetMap</a></p>';
      });
    }
  });
})();
