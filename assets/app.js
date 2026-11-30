(function () {
  var SUPPORTED = ["en", "zh-Hans", "zh-Hant"];

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get("lang");
      if (q === "zh" || q === "zh-CN") q = "zh-Hans";
      if (q === "zh-TW" || q === "zh-HK") q = "zh-Hant";
      if (SUPPORTED.indexOf(q) !== -1) return q;
    } catch (e) {}

    try {
      var saved = localStorage.getItem("yesman_lang");
      if (SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) {}

    var nav = (navigator.language || "en").toLowerCase();
    if (nav.indexOf("zh-tw") === 0 || nav.indexOf("zh-hk") === 0 || nav.indexOf("zh-hant") === 0) {
      return "zh-Hant";
    }
    if (nav.indexOf("zh") === 0) {
      return "zh-Hans";
    }
    return "en";
  }

  function applyLang(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = "en";
    document.documentElement.setAttribute("data-active-lang", lang);
    document.documentElement.setAttribute("lang", lang);
    try {
      localStorage.setItem("yesman_lang", lang);
    } catch (e) {}

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      var active = btn.getAttribute("data-set-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    // Update search input placeholder on support page
    var search = document.getElementById("faq-search");
    if (search) {
      var ph = search.getAttribute("data-placeholder-" + lang);
      if (ph) search.setAttribute("placeholder", ph);
    }
  }

  function initStage() {
    var tabs = document.querySelectorAll(".stage-tab");
    var frame = document.getElementById("demo-device");
    var overlays = document.querySelectorAll(".mock-overlay");
    var copies = document.querySelectorAll(".stage-copy-panel");
    var opacityCtrl = document.getElementById("kb-opacity-ctrl");
    if (!tabs.length || !frame) return;

    function selectMode(mode) {
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-mode") === mode;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });

      frame.classList.toggle("mode-fold", mode === "fold");
      frame.classList.toggle("mode-phone", mode !== "fold");

      overlays.forEach(function (el) {
        el.classList.toggle("is-active", el.getAttribute("data-overlay") === mode);
      });
      copies.forEach(function (el) {
        el.style.display = el.getAttribute("data-panel") === mode ? "block" : "none";
      });
      if (opacityCtrl) {
        opacityCtrl.classList.toggle("is-visible", mode === "keyboard");
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        selectMode(tab.getAttribute("data-mode"));
      });
    });

    var slider = document.getElementById("kb-opacity-slider");
    var kbWrap = document.getElementById("demo-kb-wrap");
    var valOut = document.getElementById("kb-opacity-val");
    if (slider && kbWrap) {
      slider.addEventListener("input", function () {
        var pct = parseInt(slider.value, 10);
        kbWrap.style.setProperty("--kb-alpha", (pct / 100).toFixed(2));
        if (valOut) valOut.textContent = pct + "%";
      });
    }

    document.querySelectorAll(".mock-key").forEach(function (key) {
      key.addEventListener("click", function () {
        key.classList.add("is-lit");
        setTimeout(function () {
          key.classList.remove("is-lit");
        }, 180);
      });
    });

    selectMode("display");
  }

  function initFaqSearch() {
    var input = document.getElementById("faq-search");
    if (!input) return;
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      document.querySelectorAll(".faq-item").forEach(function (item) {
        var text = item.textContent.toLowerCase();
        item.style.display = !q || text.indexOf(q) !== -1 ? "" : "none";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(detectInitialLang());
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-set-lang"));
      });
    });
    initStage();
    initFaqSearch();
  });
})();
