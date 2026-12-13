/* ==========================================================================
   Pato Kuoi Madia — single story page
   ========================================================================== */
(function () {
  "use strict";

  var esc = PATO.esc;

  function setMeta(name, value, prop) {
    var attr = prop ? "property" : "name";
    var el = document.querySelector('meta[' + attr + '="' + name + '"]');
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, name);
      document.head.appendChild(el);
    }
    el.setAttribute("content", value);
  }

  function bodyHtml(paragraphs) {
    return (paragraphs || []).map(function (text) {
      var t = String(text);
      if (t.indexOf("## ") === 0) return "<h2>" + esc(t.slice(3)) + "</h2>";
      if (t.indexOf("> ") === 0) return "<blockquote>" + esc(t.slice(2)) + "</blockquote>";
      return "<p>" + esc(t) + "</p>";
    }).join("");
  }

  function relatedCard(article) {
    return '<a class="card reveal" href="' + esc(PATO.articleUrl(article.id)) + '">' +
      '<div class="media"><img src="' + esc(PATO.img(article.image, 640)) + '" alt="" loading="lazy" decoding="async"></div>' +
      '<div class="card__body">' +
        '<span class="tag">' + esc(PATO.categoryName(article.category)) + '</span>' +
        '<h3 class="card__title">' + esc(article.title) + '</h3>' +
        '<div class="meta"><span>' + esc(PATO.formatDate(article.date)) + '</span></div>' +
      '</div>' +
    '</a>';
  }

  function renderComments(articleId) {
    var host = document.querySelector("[data-comments]");
    var count = document.querySelector("[data-comment-count]");
    if (!host) return;
    var comments = PATO.getComments(articleId);
    if (count) count.textContent = comments.length ? "(" + comments.length + ")" : "";
    if (!comments.length) {
      host.innerHTML = '<p class="muted" style="font-size:.88rem;padding-block:10px">No comments yet — be the first to say something.</p>';
      return;
    }
    host.innerHTML = comments.map(function (c) {
      return '<div class="comment">' +
        '<span class="avatar" aria-hidden="true">' + esc(PATO.initials(c.name)) + '</span>' +
        '<div><div class="comment__head"><span class="comment__name">' + esc(c.name) + '</span>' +
          '<span class="comment__time">' + esc(PATO.timeAgo(c.date)) + '</span></div>' +
          '<p>' + esc(c.text) + '</p></div>' +
      '</div>';
    }).join("");
  }

  function initComments(article) {
    var form = document.querySelector("[data-comment-form]");
    if (!form) return;
    renderComments(article.id);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = form.querySelector("[name='name']").value.trim();
      var text = form.querySelector("[name='text']").value.trim();
      if (!name || !text) return;
      PATO.addComment(article.id, name, text);
      form.reset();
      renderComments(article.id);
      if (window.PATO_UI) window.PATO_UI.toast("Comment posted");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(location.search);
    var id = params.get("id");
    var article = id ? PATO.getArticle(id) : null;
    var shell = document.querySelector("[data-article]");
    var missing = document.querySelector("[data-notfound]");

    if (!article) {
      if (shell) shell.hidden = true;
      if (missing) missing.hidden = false;
      document.title = "Story not found — Pato Kuoi Madia";
      return;
    }

    if (shell) shell.hidden = false;
    if (missing) missing.hidden = true;

    var catName = PATO.categoryName(article.category);
    document.title = article.title + " — Pato Kuoi Madia";
    setMeta("description", article.excerpt);
    setMeta("og:title", article.title, true);
    setMeta("og:description", article.excerpt, true);
    setMeta("og:image", new URL(PATO.img(article.image, 1440), location.href).href, true);
    setMeta("og:type", "article", true);
    setMeta("twitter:card", "summary_large_image");
    var canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = location.origin + location.pathname + "?id=" + encodeURIComponent(article.id);

    var ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: article.title,
      description: article.excerpt,
      datePublished: article.date,
      articleSection: catName,
      author: { "@type": "Person", name: article.author },
      publisher: { "@type": "Organization", name: "Pato Kuoi Madia" },
      image: [new URL(PATO.img(article.image, 1440), location.href).href]
    });
    document.head.appendChild(ld);

    // Breadcrumbs
    var crumbs = document.querySelector("[data-breadcrumbs]");
    if (crumbs) {
      crumbs.innerHTML = '<a href="index.html">Home</a><span>/</span>' +
        '<a href="category.html?cat=' + esc(article.category) + '">' + esc(catName) + '</a><span>/</span>' +
        '<span>' + esc(article.title.slice(0, 48)) + (article.title.length > 48 ? "…" : "") + '</span>';
    }

    var cat = document.querySelector("[data-cat]");
    if (cat) { cat.textContent = catName; cat.href = "category.html?cat=" + encodeURIComponent(article.category); }

    var titleEl = document.querySelector("[data-title]");
    if (titleEl) titleEl.textContent = article.title;
    var excerptEl = document.querySelector("[data-excerpt]");
    if (excerptEl) excerptEl.textContent = article.excerpt;
    var authorEl = document.querySelector("[data-author]");
    if (authorEl) authorEl.textContent = article.author;
    var dateEl = document.querySelector("[data-date]");
    if (dateEl) dateEl.textContent = PATO.formatDateTime(article.date) + " · " + (article.body || []).join(" ").split(/\s+/).length + " words";
    var initialsEl = document.querySelector("[data-initials]");
    if (initialsEl) initialsEl.textContent = PATO.initials(article.author);

    var heroImg = document.querySelector("[data-hero-img]");
    if (heroImg) {
      heroImg.src = PATO.img(article.image, 1440);
      heroImg.alt = article.title;
      heroImg.setAttribute("data-src-small", PATO.img(article.image, 640));
      heroImg.setAttribute("data-src-full", PATO.img(article.image, 1440));
    }
    var cap = document.querySelector("[data-caption]");
    if (cap) cap.textContent = article.title + " · Pato Kuoi Madia";

    var body = document.querySelector("[data-body]");
    if (body) body.innerHTML = bodyHtml(article.body);

    var tags = document.querySelector("[data-tags]");
    if (tags) {
      tags.innerHTML = (article.tags || []).map(function (tag) {
        return '<a href="category.html?q=' + encodeURIComponent(tag) + '">#' + esc(tag) + '</a>';
      }).join("");
    }

    document.querySelectorAll("[data-share]").forEach(function (el) {
      el.setAttribute("data-share-title", article.title);
    });

    var member = (PATO.data.team || []).filter(function (m) { return m.name === article.author; })[0];
    var box = document.querySelector("[data-author-box]");
    if (box) {
      box.querySelector("[data-author-avatar]").textContent = PATO.initials(article.author);
      box.querySelector("[data-author-name]").textContent = article.author;
      box.querySelector("[data-author-role]").textContent = member
        ? member.role + " — " + member.bio
        : "Reporter at Pato Kuoi Madia, covering Lakes State and South Sudan.";
    }

    // Related stories
    var relatedHost = document.querySelector("[data-related]");
    var relatedSection = document.querySelector("[data-related-section]");
    var related = PATO.related(article, 3);
    if (relatedHost && related.length) {
      relatedHost.innerHTML = related.map(relatedCard).join("");
      if (relatedSection) relatedSection.hidden = false;
    }

    initComments(article);
    if (window.PATO_UI && window.PATO_UI.reveal) window.PATO_UI.reveal();
  });
})();
