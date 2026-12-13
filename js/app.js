/* ==========================================================================
   Pato Kuoi Madia — shared shell behaviour
   Theme, data saver, navigation, search, ticker, reveal animations,
   lightbox, sharing and the footer social links.
   ========================================================================== */
(function () {
  "use strict";

  var html = document.documentElement;
  var KEY_THEME = "pato.theme";
  var KEY_SAVER = "pato.datasaver";

  /* ---------- Icons ---------- */
  function mountIcons() {
    if (window.PATO_ICONS && !document.getElementById("pato-sprite")) {
      var holder = document.createElement("div");
      holder.id = "pato-sprite";
      holder.innerHTML = window.PATO_ICONS;
      document.body.insertBefore(holder, document.body.firstChild);
    }
  }

  function icon(name, cls) {
    return '<svg class="icon' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    html.setAttribute("data-theme", theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0d1117" : "#ffffff");
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.innerHTML = icon(theme === "dark" ? "sun" : "moon");
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    });
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(KEY_THEME); } catch (err) { /* ignore */ }
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));

    document.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-theme-toggle]");
      if (!btn) return;
      var next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(KEY_THEME, next); } catch (err) { /* ignore */ }
    });
  }

  /* ---------- Data saver ---------- */
  function applySaver(on) {
    html.classList.toggle("data-saver", on);
    document.querySelectorAll("[data-saver-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", on ? "Data saver is on — switch off" : "Switch on data saver");
    });
    document.querySelectorAll("img[data-src-small]").forEach(function (imgEl) {
      var target = on ? imgEl.getAttribute("data-src-small") : imgEl.getAttribute("data-src-full");
      if (target && imgEl.getAttribute("src") !== target) imgEl.setAttribute("src", target);
    });
  }

  function initSaver() {
    var saved = null;
    try { saved = localStorage.getItem(KEY_SAVER); } catch (err) { /* ignore */ }
    applySaver(saved === "1");
    document.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-saver-toggle]");
      if (!btn) return;
      var on = !html.classList.contains("data-saver");
      applySaver(on);
      try { localStorage.setItem(KEY_SAVER, on ? "1" : "0"); } catch (err) { /* ignore */ }
      toast(on ? "Data saver on — lighter pages, no autoplay" : "Data saver off");
    });
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(message) {
    var el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.setAttribute("data-show", "true");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.removeAttribute("data-show"); }, 2600);
  }

  /* ---------- Mobile drawer ---------- */
  function initDrawer() {
    var drawer = document.querySelector("[data-drawer]");
    if (!drawer) return;
    function setOpen(open) {
      drawer.setAttribute("data-open", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
      var first = drawer.querySelector("a, button");
      if (open && first) first.focus();
    }
    document.addEventListener("click", function (event) {
      if (event.target.closest("[data-drawer-open]")) { setOpen(true); return; }
      if (event.target.closest("[data-drawer-close]") || event.target.classList.contains("drawer__scrim")) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.getAttribute("data-open") === "true") setOpen(false);
    });
  }

  /* ---------- Search overlay ---------- */
  function initSearch() {
    var bar = document.querySelector("[data-searchbar]");
    if (!bar) return;
    var input = bar.querySelector("input[type='search']");
    function setOpen(open) {
      bar.setAttribute("data-open", open ? "true" : "false");
      if (open && input) setTimeout(function () { input.focus(); }, 30);
    }
    document.addEventListener("click", function (event) {
      if (event.target.closest("[data-search-open]")) { setOpen(true); return; }
      if (event.target.closest("[data-search-close]") || event.target === bar) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "/" && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
        event.preventDefault(); setOpen(true);
      }
    });
  }

  /* ---------- Ticker ---------- */
  function renderTicker() {
    var track = document.querySelector("[data-ticker]");
    if (!track || !window.PATO) return;
    var items = PATO.breaking();
    if (!items.length) items = PATO.getArticles().slice(0, 3);
    track.innerHTML = items.map(function (a, i) {
      return '<a class="ticker__item' + (i === 0 ? " is-active" : "") + '" href="' + PATO.esc(PATO.articleUrl(a.id)) + '">' +
        PATO.esc(a.title) + "</a>";
    }).join("");
  }

  function initTicker() {
    var track = document.querySelector("[data-ticker]");
    if (!track) return;
    var items = track.querySelectorAll(".ticker__item");
    if (items.length < 2) return;
    var index = 0;
    setInterval(function () {
      if (document.hidden) return;
      items[index].classList.remove("is-active");
      index = (index + 1) % items.length;
      items[index].classList.add("is-active");
    }, 5000);
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || html.classList.contains("data-saver") || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ---------- Lightbox ---------- */
  function initLightbox() {
    var box = document.querySelector("[data-lightbox]");
    if (!box) return;
    var imgEl = box.querySelector("img");
    var capEl = box.querySelector("[data-lightbox-caption]");

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-zoom]");
      if (trigger) {
        event.preventDefault();
        imgEl.src = trigger.getAttribute("data-zoom");
        imgEl.alt = trigger.getAttribute("data-caption") || "";
        if (capEl) capEl.textContent = trigger.getAttribute("data-caption") || "";
        box.setAttribute("data-open", "true");
        document.body.style.overflow = "hidden";
        return;
      }
      if (event.target.closest("[data-lightbox-close]") || event.target === box) {
        box.setAttribute("data-open", "false");
        document.body.style.overflow = "";
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && box.getAttribute("data-open") === "true") {
        box.setAttribute("data-open", "false");
        document.body.style.overflow = "";
      }
    });
  }

  /* ---------- Sharing ---------- */
  function pageUrl() {
    return location.origin + location.pathname + location.search;
  }

  function share(network, title) {
    var url = pageUrl();
    var text = title || document.title;
    if (network === "facebook") {
      window.open("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url), "_blank", "noopener,width=640,height=560");
    } else if (network === "whatsapp") {
      window.open("https://wa.me/?text=" + encodeURIComponent(text + " — " + url), "_blank", "noopener");
    } else if (network === "x") {
      window.open("https://twitter.com/intent/tweet?text=" + encodeURIComponent(text) + "&url=" + encodeURIComponent(url), "_blank", "noopener,width=600,height=520");
    } else if (network === "copy") {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { toast("Link copied"); }, function () { toast("Copy this link: " + url); });
      } else {
        toast("Copy this link: " + url);
      }
    }
  }

  function initShare() {
    document.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-share]");
      if (!btn) return;
      event.preventDefault();
      share(btn.getAttribute("data-share"), btn.getAttribute("data-share-title") || document.title);
    });
  }

  /* ---------- Footer socials ---------- */
  function initSocials() {
    if (!window.PATO) return;
    var site = PATO.getSite();
    var map = [
      ["facebook", "Facebook"], ["youtube", "YouTube"], ["instagram", "Instagram"],
      ["x", "X"], ["whatsapp", "WhatsApp"], ["tiktok", "TikTok"]
    ];
    document.querySelectorAll("[data-socials]").forEach(function (host) {
      var htmlString = map.map(function (pair) {
        var key = pair[0];
        var href = key === "whatsapp"
          ? (site.whatsapp ? "https://wa.me/" + site.whatsapp : site.facebook)
          : site[key];
        if (!href) return "";
        return '<a href="' + PATO.esc(href) + '" target="_blank" rel="noopener" aria-label="' + pair[1] + '" title="' + pair[1] + '">' +
          icon(key) + "</a>";
      }).join("");
      host.innerHTML = htmlString;
    });
  }

  /* ---------- Newsletter / WhatsApp sign-up ---------- */
  function initNewsletter() {
    document.querySelectorAll("[data-newsletter]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var input = form.querySelector("input[type='email']");
        var msg = form.querySelector("[data-newsletter-msg]");
        var value = (input && input.value || "").trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
          if (msg) { msg.textContent = "Please enter a valid email address."; }
          return;
        }
        try {
          var key = "pato.subscribers.v1";
          var list = JSON.parse(localStorage.getItem(key) || "[]");
          if (list.indexOf(value) === -1) list.push(value);
          localStorage.setItem(key, JSON.stringify(list));
        } catch (err) { /* ignore */ }
        if (input) input.value = "";
        if (msg) msg.textContent = "Thank you — you are on the list.";
        toast("Subscribed");
      });
    });
  }

  /* ---------- Facebook page embed (click to load) ---------- */
  function initFbEmbed() {
    document.querySelectorAll("[data-fb-load]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wrap = btn.closest("[data-fb-embed]");
        var page = btn.getAttribute("data-fb-load");
        var src = "https://www.facebook.com/plugins/page.php?href=" + encodeURIComponent(page) +
          "&tabs=timeline&width=340&height=460&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false";
        wrap.innerHTML = '<iframe title="Pato Kuoi Madia on Facebook" src="' + src + '" width="340" height="460" ' +
          'style="border:none;overflow:hidden" scrolling="no" frameborder="0" allowfullscreen="true" ' +
          'allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" loading="lazy"></iframe>';
      });
    });
  }

  /* ---------- Nav state + year ---------- */
  function initChrome() {
    var here = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav a, .drawer nav a").forEach(function (link) {
      var target = link.getAttribute("href") || "";
      if (target === here || (here === "index.html" && target === "index.html")) {
        link.setAttribute("aria-current", "page");
      }
    });
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
    var dateEl = document.querySelector("[data-today]");
    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
    }
  }

  /* ---------- Service worker (offline reading) ---------- */
  function initServiceWorker() {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline reading unavailable */ });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    mountIcons();
    initTheme();
    initSaver();
    initDrawer();
    initSearch();
    renderTicker();
    initTicker();
    initLightbox();
    initShare();
    initSocials();
    initNewsletter();
    initFbEmbed();
    initChrome();
    initReveal();
    initServiceWorker();
  });

  window.PATO_UI = { icon: icon, toast: toast, share: share, reveal: initReveal };
})();
