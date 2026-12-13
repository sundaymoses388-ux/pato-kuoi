/* ==========================================================================
   Pato Kuoi Madia — section and search results page
   ========================================================================== */
(function () {
  "use strict";

  var esc = PATO.esc;
  var PAGE_SIZE = 9;
  var state = { list: [], shown: 0, sort: "new" };

  function card(article) {
    return '<a class="card reveal is-in" href="' + esc(PATO.articleUrl(article.id)) + '">' +
      '<div class="media"><img src="' + esc(PATO.img(article.image, 640)) + '" alt="" loading="lazy" decoding="async"></div>' +
      '<div class="card__body">' +
        '<span class="tag">' + esc(PATO.categoryName(article.category)) + '</span>' +
        '<h3 class="card__title">' + esc(article.title) + '</h3>' +
        '<p class="card__excerpt">' + esc(article.excerpt) + '</p>' +
        '<div class="meta"><span>' + esc(PATO.formatDate(article.date)) + '</span>' +
          '<span class="meta__dot"></span><span>' + esc(article.author) + '</span></div>' +
      '</div>' +
    '</a>';
  }

  function sortList() {
    return state.list.slice().sort(function (a, b) {
      return state.sort === "old" ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date);
    });
  }

  function paint(reset) {
    var host = document.querySelector("[data-results]");
    var more = document.querySelector("[data-more]");
    var empty = document.querySelector("[data-empty]");
    var count = document.querySelector("[data-count]");
    if (!host) return;

    var ordered = sortList();
    if (reset) { host.innerHTML = ""; state.shown = 0; }

    var next = ordered.slice(state.shown, state.shown + PAGE_SIZE);
    host.insertAdjacentHTML("beforeend", next.map(card).join(""));
    state.shown += next.length;

    if (count) {
      count.textContent = ordered.length === 0 ? "No stories" :
        ordered.length + (ordered.length === 1 ? " story" : " stories") +
        (state.shown < ordered.length ? " · showing " + state.shown : "");
    }
    if (more) more.hidden = state.shown >= ordered.length;
    if (empty) empty.hidden = ordered.length > 0;
  }

  function renderChips(activeCat) {
    var host = document.querySelector("[data-chips]");
    if (!host) return;
    var chips = ['<a class="chip" href="category.html"' + (!activeCat ? ' aria-pressed="true"' : '') + '>All</a>'];
    PATO.getCategories().forEach(function (cat) {
      chips.push('<a class="chip" href="category.html?cat=' + esc(cat.id) + '"' +
        (activeCat === cat.id ? ' aria-pressed="true"' : '') + '>' + esc(cat.name) + '</a>');
    });
    host.innerHTML = chips.join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(location.search);
    var cat = params.get("cat");
    var query = params.get("q");
    var titleEl = document.querySelector("[data-page-title]");
    var blurbEl = document.querySelector("[data-page-blurb]");

    renderChips(cat);

    if (query) {
      state.list = PATO.search(query);
      if (titleEl) titleEl.textContent = "Search: “" + query + "”";
      if (blurbEl) blurbEl.textContent = state.list.length + (state.list.length === 1 ? " story matches" : " stories match") + " your search.";
      document.title = "Search: " + query + " — Pato Kuoi Madia";
    } else if (cat) {
      var category = PATO.getCategories().filter(function (c) { return c.id === cat; })[0];
      state.list = PATO.byCategory(cat);
      if (titleEl) titleEl.textContent = category ? category.name : "Stories";
      if (blurbEl) blurbEl.textContent = category ? category.blurb : "Stories from this section.";
      document.title = (category ? category.name : "Stories") + " — Pato Kuoi Madia";
    } else {
      state.list = PATO.getArticles();
      if (titleEl) titleEl.textContent = "All stories";
      if (blurbEl) blurbEl.textContent = "Everything we have published, newest first.";
    }

    var sortSelect = document.querySelector("[data-sort]");
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        state.sort = sortSelect.value;
        paint(true);
      });
    }

    var more = document.querySelector("[data-more]");
    if (more) {
      more.addEventListener("click", function () {
        paint(false);
      });
    }

    paint(true);
  });
})();
