/* ==========================================================================
   Pato Kuoi Madia — staff dashboard (browser only, no server)
   Stories saved here live in this browser's storage. "Export data.js"
   downloads the same content as a file you can upload to the site, which is
   how changes reach every reader.
   ========================================================================== */
(function () {
  "use strict";

  var esc = PATO.esc;
  var PASSCODE = "pato2026";               // change before publishing
  var SESSION_KEY = "pato.admin.session";
  var SAMPLE_IMAGES = ["live2", "live", "wut", "p1", "p2", "p6", "eat", "suit", "poato-l", "log2"];

  var editingId = null;
  var draftImage = null;

  function $(sel) { return document.querySelector(sel); }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function isUnlocked() {
    try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch (err) { return false; }
  }

  function unlock() {
    try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (err) { /* ignore */ }
    var gate = $("[data-gate]");
    var admin = $("[data-admin]");
    if (gate) gate.hidden = true;
    if (admin) admin.hidden = false;
    renderList();
    renderStats();
  }

  function renderStats() {
    var list = PATO.getArticles();
    var total = $("[data-stat-total]");
    var breaking = $("[data-stat-breaking]");
    var featured = $("[data-stat-featured]");
    if (total) total.textContent = list.length + (list.length === 1 ? " story" : " stories");
    if (breaking) breaking.textContent = list.filter(function (a) { return a.breaking; }).length + " breaking";
    if (featured) featured.textContent = list.filter(function (a) { return a.featured; }).length + " featured";
  }

  function renderList() {
    var host = $("[data-admin-list]");
    if (!host) return;
    var list = PATO.getArticles();
    if (!list.length) {
      host.innerHTML = '<div class="empty">No stories yet. Use “New story” to write the first one.</div>';
      return;
    }
    host.innerHTML = list.map(function (a) {
      return '<div class="admin-row">' +
        '<img src="' + esc(PATO.img(a.image, 640)) + '" alt="">' +
        '<div>' +
          '<div class="admin-row__title">' + esc(a.title) + '</div>' +
          '<div class="admin-row__meta">' +
            '<span>' + esc(PATO.categoryName(a.category)) + '</span><span>·</span>' +
            '<span>' + esc(PATO.formatDate(a.date)) + '</span>' +
            (a.featured ? '<span class="badge-mini is-brand">Lead</span>' : '') +
            (a.breaking ? '<span class="badge-mini is-red">Breaking</span>' : '') +
            (a.trending ? '<span class="badge-mini">Trending</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="admin-row__actions">' +
          '<a class="icon-btn" href="' + esc(PATO.articleUrl(a.id)) + '" target="_blank" rel="noopener" aria-label="Open story">' +
            '<svg class="icon" aria-hidden="true"><use href="#i-external"></use></svg></a>' +
          '<button class="icon-btn" type="button" data-edit="' + esc(a.id) + '" aria-label="Edit story">' +
            '<svg class="icon" aria-hidden="true"><use href="#i-edit"></use></svg></button>' +
          '<button class="icon-btn" type="button" data-delete="' + esc(a.id) + '" aria-label="Delete story">' +
            '<svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>' +
        '</div>' +
      '</div>';
    }).join("");
  }

  function toLocalInput(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d)) d = new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
      "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function fillImageOptions(current) {
    var select = $("#f-image");
    if (!select) return;
    var options = SAMPLE_IMAGES.map(function (name) {
      return '<option value="' + name + '">' + name + '</option>';
    });
    options.unshift('<option value="__custom">Uploaded photo</option>');
    select.innerHTML = options.join("");
    if (current && SAMPLE_IMAGES.indexOf(current) === -1) {
      select.value = "__custom";
    } else if (current) {
      select.value = current;
    }
  }

  function updatePreview() {
    var img = $("[data-preview]");
    if (!img) return;
    var value = draftImage || $("#f-image").value;
    if (!value || value === "__custom") {
      img.hidden = true;
      return;
    }
    img.src = PATO.img(value, 640);
    img.hidden = false;
  }

  function openEditor(article) {
    var form = $("[data-editor]");
    if (!form) return;
    editingId = article ? article.id : null;
    draftImage = article && article.image && SAMPLE_IMAGES.indexOf(article.image) === -1 ? article.image : null;

    $("[data-editor-title]").textContent = article ? "Edit story" : "New story";
    form.querySelector("[name='title']").value = article ? article.title : "";
    form.querySelector("[name='category']").value = article ? article.category : "news";
    form.querySelector("[name='author']").value = article ? article.author : "Pato Kuoi";
    form.querySelector("[name='date']").value = toLocalInput(article ? article.date : null);
    form.querySelector("[name='excerpt']").value = article ? article.excerpt : "";
    form.querySelector("[name='body']").value = article ? (article.body || []).join("\n\n") : "";
    form.querySelector("[name='tags']").value = article ? (article.tags || []).join(", ") : "";
    form.querySelector("[name='featured']").checked = !!(article && article.featured);
    form.querySelector("[name='breaking']").checked = !!(article && article.breaking);
    form.querySelector("[name='trending']").checked = !!(article && article.trending);

    fillImageOptions(article ? article.image : SAMPLE_IMAGES[0]);
    updatePreview();
    $("[data-editor-msg]").textContent = "";
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    form.querySelector("[name='title']").focus();
  }

  function closeEditor() {
    var form = $("[data-editor]");
    if (form) form.hidden = true;
    editingId = null;
    draftImage = null;
  }

  function slugify(text) {
    return String(text).toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 60) || "story";
  }

  function save(form) {
    var msg = $("[data-editor-msg]");
    var title = form.querySelector("[name='title']").value.trim();
    var bodyText = form.querySelector("[name='body']").value.trim();
    if (!title || !bodyText) {
      if (msg) { msg.textContent = "A headline and some story text are required."; msg.className = "form__msg is-err"; }
      return;
    }

    var list = PATO.getArticles();
    var existing = editingId ? list.filter(function (a) { return a.id === editingId; })[0] : null;
    var imageValue = $("#f-image").value;
    var image = imageValue === "__custom" ? draftImage : imageValue;

    var article = {
      id: existing ? existing.id : slugify(title) + "-" + Date.now().toString(36).slice(-4),
      title: title,
      excerpt: form.querySelector("[name='excerpt']").value.trim() || bodyText.split(/\n\s*\n/)[0].slice(0, 160),
      category: form.querySelector("[name='category']").value,
      author: form.querySelector("[name='author']").value.trim() || "Pato Kuoi Madia",
      date: new Date(form.querySelector("[name='date']").value || Date.now()).toISOString(),
      image: image || SAMPLE_IMAGES[0],
      featured: form.querySelector("[name='featured']").checked,
      breaking: form.querySelector("[name='breaking']").checked,
      trending: form.querySelector("[name='trending']").checked,
      tags: form.querySelector("[name='tags']").value.split(",").map(function (t) { return t.trim(); }).filter(Boolean),
      body: bodyText.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean)
    };

    // Only one front-page lead at a time.
    if (article.featured) {
      list = list.map(function (a) { return Object.assign({}, a, { featured: false }); });
    }

    if (existing) {
      list = list.map(function (a) { return a.id === existing.id ? article : a; });
    } else {
      list.unshift(article);
    }

    if (!PATO.saveArticles(list)) {
      if (msg) { msg.textContent = "This browser's storage is full — use a smaller photo or export first."; msg.className = "form__msg is-err"; }
      return;
    }

    renderList();
    renderStats();
    closeEditor();
    if (window.PATO_UI) window.PATO_UI.toast(existing ? "Story updated" : "Story saved");
  }

  function exportData() {
    var out = Object.assign({}, PATO.data, { articles: PATO.getArticles() });
    var text = "/* Pato Kuoi Madia — content. Replace js/data.js with this file to publish. */\n" +
      "window.PATO_DATA = " + JSON.stringify(out, null, 2) + ";\n";
    var blob = new Blob([text], { type: "text/javascript" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    if (window.PATO_UI) window.PATO_UI.toast("data.js downloaded — upload it to js/ to publish");
  }

  function compress(file, done) {
    var reader = new FileReader();
    reader.onload = function () {
      var image = new Image();
      image.onload = function () {
        var max = 1200;
        var scale = Math.min(1, max / Math.max(image.width, image.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        done(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var gateForm = $("[data-gate-form]");
    if (gateForm) {
      gateForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var value = gateForm.querySelector("[name='passcode']").value;
        var msg = $("[data-gate-msg]");
        if (value === PASSCODE) {
          unlock();
        } else if (msg) {
          msg.textContent = "That passcode is not right.";
          msg.className = "form__msg is-err";
        }
      });
    }

    if (isUnlocked()) unlock();

    var catSelect = $("#f-cat");
    if (catSelect) {
      catSelect.innerHTML = PATO.getCategories().map(function (c) {
        return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
      }).join("");
    }

    var list = $("[data-admin-list]");
    if (list) {
      list.addEventListener("click", function (event) {
        var editBtn = event.target.closest("[data-edit]");
        var delBtn = event.target.closest("[data-delete]");
        if (editBtn) {
          var article = PATO.getArticle(editBtn.getAttribute("data-edit"));
          if (article) openEditor(article);
        }
        if (delBtn) {
          var id = delBtn.getAttribute("data-delete");
          var target = PATO.getArticle(id);
          if (!target) return;
          if (!window.confirm("Delete “" + target.title + "”? This cannot be undone.")) return;
          var remaining = PATO.getArticles().filter(function (a) { return a.id !== id; });
          PATO.saveArticles(remaining);
          renderList();
          renderStats();
          if (window.PATO_UI) window.PATO_UI.toast("Story deleted");
        }
      });
    }

    var newBtn = $("[data-new]");
    if (newBtn) newBtn.addEventListener("click", function () { openEditor(null); });

    var exportBtn = $("[data-export]");
    if (exportBtn) exportBtn.addEventListener("click", exportData);

    var resetBtn = $("[data-reset]");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (!window.confirm("Restore the original sample stories? Your saved changes in this browser will be removed.")) return;
        PATO.resetArticles();
        renderList();
        renderStats();
        if (window.PATO_UI) window.PATO_UI.toast("Sample stories restored");
      });
    }

    var signout = $("[data-signout]");
    if (signout) {
      signout.addEventListener("click", function () {
        try { sessionStorage.removeItem(SESSION_KEY); } catch (err) { /* ignore */ }
        location.reload();
      });
    }

    var editor = $("[data-editor]");
    if (editor) {
      editor.addEventListener("submit", function (event) {
        event.preventDefault();
        save(editor);
      });
      all("[data-editor-close], [data-editor-cancel]").forEach(function (btn) {
        btn.addEventListener("click", closeEditor);
      });
      var imageSelect = $("#f-image");
      if (imageSelect) imageSelect.addEventListener("change", updatePreview);
      var upload = $("#f-upload");
      if (upload) {
        upload.addEventListener("change", function () {
          var file = upload.files && upload.files[0];
          if (!file) return;
          compress(file, function (dataUrl) {
            draftImage = dataUrl;
            imageSelect.value = "__custom";
            updatePreview();
            if (window.PATO_UI) window.PATO_UI.toast("Photo ready");
          });
        });
      }
    }
  });
})();
