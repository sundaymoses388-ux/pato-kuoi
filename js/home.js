/* ==========================================================================
   Pato Kuoi Madia — home page rendering
   ========================================================================== */
(function () {
  "use strict";

  var esc = PATO.esc;

  function card(article) {
    return '<a class="card reveal" href="' + esc(PATO.articleUrl(article.id)) + '">' +
      '<div class="media">' +
        '<img src="' + esc(PATO.img(article.image, 640)) + '" alt="' + esc(article.title) + '" loading="lazy" decoding="async">' +
      '</div>' +
      '<div class="card__body">' +
        '<span class="tag">' + esc(PATO.categoryName(article.category)) + '</span>' +
        '<h3 class="card__title">' + esc(article.title) + '</h3>' +
        '<p class="card__excerpt">' + esc(article.excerpt) + '</p>' +
        '<div class="meta"><span>' + esc(PATO.formatDate(article.date)) + '</span>' +
          '<span class="meta__dot"></span><span>' + esc(article.author) + '</span></div>' +
      '</div>' +
    '</a>';
  }

  function storyRow(article) {
    return '<a class="story-row reveal" href="' + esc(PATO.articleUrl(article.id)) + '">' +
      '<div class="media"><img src="' + esc(PATO.img(article.image, 640)) + '" alt="" loading="lazy" decoding="async"></div>' +
      '<div>' +
        '<span class="tag tag--red">' + esc(PATO.categoryName(article.category)) + '</span>' +
        '<h3 class="story-row__title">' + esc(article.title) + '</h3>' +
        '<div class="meta" style="margin-top:4px"><span>' + esc(PATO.timeAgo(article.date)) + '</span></div>' +
      '</div>' +
    '</a>';
  }

  function renderHero() {
    var host = document.querySelector("[data-hero]");
    if (!host) return;
    var lead = PATO.featured();
    if (!lead) return;
    var side = PATO.topStories(3);
    host.innerHTML =
      '<a class="hero__lead" href="' + esc(PATO.articleUrl(lead.id)) + '">' +
        '<img src="' + esc(PATO.img(lead.image, 1440)) + '" alt="' + esc(lead.title) + '" ' +
          'data-src-small="' + esc(PATO.img(lead.image, 640)) + '" data-src-full="' + esc(PATO.img(lead.image, 1440)) + '" ' +
          'fetchpriority="high" decoding="async">' +
        '<div class="hero__overlay">' +
          '<span class="tag">' + esc(PATO.categoryName(lead.category)) + '</span>' +
          '<h2 class="hero__title">' + esc(lead.title) + '</h2>' +
          '<p class="hero__excerpt">' + esc(lead.excerpt) + '</p>' +
          '<div class="meta"><span>' + esc(lead.author) + '</span><span class="meta__dot"></span>' +
            '<span>' + esc(PATO.formatDate(lead.date)) + '</span></div>' +
        '</div>' +
      '</a>' +
      '<div class="hero__side">' + side.map(storyRow).join("") + '</div>';
  }

  function renderLatest() {
    var host = document.querySelector("[data-latest]");
    if (!host) return;
    var lead = PATO.featured();
    var list = PATO.getArticles().filter(function (a) { return !lead || a.id !== lead.id; }).slice(0, 6);
    host.innerHTML = list.map(card).join("");
  }

  function renderSection(selector, category, limit) {
    var host = document.querySelector(selector);
    if (!host) return;
    host.innerHTML = PATO.byCategory(category).slice(0, limit || 6).map(card).join("");
  }

  function renderVideos() {
    var host = document.querySelector("[data-videos]");
    if (!host) return;
    host.innerHTML = (PATO.data.videos || []).map(function (video) {
      return '<article class="video-card reveal">' +
        '<div class="video-card__frame" data-video-frame="' + esc(video.url) + '" data-video-title="' + esc(video.title) + '">' +
          '<span class="video-card__badge">' + esc(video.provider) + '</span>' +
          '<img src="' + esc(PATO.img(video.poster, 640)) + '" alt="' + esc(video.title) + '" loading="lazy" decoding="async">' +
          '<span class="video-card__play"><span><svg class="icon" aria-hidden="true"><use href="#i-play"></use></svg></span></span>' +
        '</div>' +
        '<h3>' + esc(video.title) + '</h3>' +
        '<div class="meta"><span>' + esc(video.duration || "Video") + '</span></div>' +
      '</article>';
    }).join("");
  }

  function renderGallery() {
    var host = document.querySelector("[data-gallery]");
    if (!host) return;
    host.innerHTML = (PATO.data.gallery || []).map(function (shot) {
      return '<figure class="reveal">' +
        '<img src="' + esc(PATO.img(shot.image, 640)) + '" alt="' + esc(shot.caption) + '" loading="lazy" decoding="async" ' +
          'data-zoom="' + esc(PATO.img(shot.image, 1440)) + '" data-caption="' + esc(shot.caption) + '">' +
        '<figcaption>' + esc(shot.caption) + '</figcaption>' +
      '</figure>';
    }).join("");
  }

  function renderTrending() {
    var host = document.querySelector("[data-trending]");
    if (!host) return;
    host.innerHTML = PATO.trending(5).map(function (a) {
      return '<a href="' + esc(PATO.articleUrl(a.id)) + '"><span>' + esc(a.title) + '</span></a>';
    }).join("");
  }

  function initSliders() {
    document.querySelectorAll(".slider").forEach(function (slider) {
      var track = slider.querySelector(".slider__track");
      if (!track) return;
      var section = slider.closest(".section");
      var step = function () {
        var first = track.firstElementChild;
        return first ? first.getBoundingClientRect().width + 16 : track.clientWidth * 0.8;
      };
      if (section) {
        section.querySelectorAll("[data-slide]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            track.scrollBy({ left: step() * Number(btn.getAttribute("data-slide")), behavior: "smooth" });
          });
        });
      }
    });
  }

  function initVideos() {
    document.querySelectorAll("[data-video-frame]").forEach(function (frame) {
      frame.addEventListener("click", function () {
        var url = frame.getAttribute("data-video-frame");
        var title = frame.getAttribute("data-video-title");
        // Paste an embed link (YouTube /embed/… or Facebook /plugins/video.php…) to play inline.
        // Without one, the video opens on the platform where it is hosted.
        window.open(url, "_blank", "noopener");
        if (window.PATO_UI) window.PATO_UI.toast("Opening “" + title + "”");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderHero();
    renderLatest();
    renderSection("[data-slider='sports']", "sports", 6);
    renderSection("[data-magazine='entertainment']", "entertainment", 3);
    renderSection("[data-list='community']", "community", 4);
    renderVideos();
    renderGallery();
    renderTrending();
    initSliders();
    initVideos();
    if (window.PATO_UI && window.PATO_UI.reveal) window.PATO_UI.reveal();
  });
})();
