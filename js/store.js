/* ==========================================================================
   Pato Kuoi Madia — content store
   Reads the sample content from js/data.js, but prefers anything staff saved
   in the admin dashboard (kept in the browser's localStorage).
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.PATO_DATA || { articles: [], categories: [], site: {}, videos: [], gallery: [], team: [] };
  var KEYS = { articles: "pato.articles.v1", site: "pato.site.v1", comments: "pato.comments.v1" };

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* --- Images: named sample assets get an optimized file; uploads pass through --- */
  function img(name, size) {
    if (!name) return "images/opt/log2-640.jpg";
    if (/^(data:|https?:|\/|images\/)/.test(name)) return name;
    return "images/opt/" + name + "-" + (size || 640) + ".jpg";
  }

  function srcset(name) {
    if (!name || /^(data:|https?:|\/|images\/)/.test(name)) return "";
    return img(name, 640) + " 640w, " + img(name, 1440) + " 1440w";
  }

  /* --- Content access --- */
  function getSite() {
    var saved = read(KEYS.site, null);
    return Object.assign({}, DATA.site, saved || {});
  }

  function getArticles() {
    var saved = read(KEYS.articles, null);
    var list = Array.isArray(saved) && saved.length ? saved : DATA.articles;
    return list.slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
  }

  function saveArticles(list) {
    return write(KEYS.articles, list);
  }

  function resetArticles() {
    try { localStorage.removeItem(KEYS.articles); } catch (err) { /* ignore */ }
  }

  function getArticle(id) {
    return getArticles().filter(function (a) { return a.id === id; })[0] || null;
  }

  function byCategory(cat) {
    return getArticles().filter(function (a) { return a.category === cat; });
  }

  function getCategories() { return DATA.categories || []; }

  function categoryName(id) {
    var found = getCategories().filter(function (c) { return c.id === id; })[0];
    return found ? found.name : "News";
  }

  function featured() {
    var list = getArticles();
    return list.filter(function (a) { return a.featured; })[0] || list[0];
  }

  function topStories(n) {
    var lead = featured();
    return getArticles().filter(function (a) { return !lead || a.id !== lead.id; }).slice(0, n || 3);
  }

  function breaking() {
    return getArticles().filter(function (a) { return a.breaking; }).slice(0, 5);
  }

  function trending(n) {
    return getArticles().filter(function (a) { return a.trending; }).slice(0, n || 5);
  }

  function related(article, n) {
    if (!article) return [];
    var same = byCategory(article.category).filter(function (a) { return a.id !== article.id; });
    var others = getArticles().filter(function (a) { return a.id !== article.id && a.category !== article.category; });
    return same.concat(others).slice(0, n || 3);
  }

  function search(query) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) return [];
    return getArticles().filter(function (a) {
      return [a.title, a.excerpt, a.author, categoryName(a.category), (a.tags || []).join(" ")]
        .join(" ").toLowerCase().indexOf(q) !== -1;
    });
  }

  /* --- Comments (local to this browser) --- */
  function getComments(articleId) {
    var all = read(KEYS.comments, {});
    return all[articleId] || [];
  }

  function addComment(articleId, name, text) {
    var all = read(KEYS.comments, {});
    all[articleId] = all[articleId] || [];
    all[articleId].unshift({ name: name, text: text, date: new Date().toISOString() });
    write(KEYS.comments, all);
    return all[articleId];
  }

  /* --- Formatting --- */
  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function formatDateTime(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) +
      ", " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }

  function timeAgo(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    var mins = Math.round((Date.now() - d.getTime()) / 60000);
    if (mins < 60) return Math.max(mins, 1) + " min ago";
    var hours = Math.round(mins / 60);
    if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");
    var days = Math.round(hours / 24);
    if (days < 7) return days + (days === 1 ? " day ago" : " days ago");
    return formatDate(iso);
  }

  function articleUrl(id) { return "article.html?id=" + encodeURIComponent(id); }

  function initials(name) {
    return String(name || "P").split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
  }

  window.PATO = {
    esc: esc, img: img, srcset: srcset,
    getSite: getSite, getCategories: getCategories, categoryName: categoryName,
    getArticles: getArticles, saveArticles: saveArticles, resetArticles: resetArticles,
    getArticle: getArticle, byCategory: byCategory, featured: featured, topStories: topStories,
    breaking: breaking, trending: trending, related: related, search: search,
    getComments: getComments, addComment: addComment,
    formatDate: formatDate, formatDateTime: formatDateTime, timeAgo: timeAgo,
    articleUrl: articleUrl, initials: initials,
    data: DATA
  };
})();
