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

    var search = document.getElementById("faq-search");
    if (search) {
      var ph = search.getAttribute("data-placeholder-" + lang);
      if (ph) search.setAttribute("placeholder", ph);
    }
  }

  function initMobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
    }

    toggle.addEventListener("click", function () {
      var next = toggle.getAttribute("aria-expanded") !== "true";
      setOpen(next);
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function initHeroSwitch() {
    var sw = document.getElementById("hero-sharing-switch");
    var screen = document.getElementById("hero-phone-screen");
    var stateEl = document.getElementById("hero-switch-state");
    var modeEl = document.getElementById("hero-mode-val");
    if (!sw || !screen) return;

    function sync(on) {
      sw.setAttribute("aria-checked", on ? "true" : "false");
      screen.classList.toggle("is-disconnected", !on);
      if (stateEl) {
        stateEl.textContent = on ? "On · Ready" : "Off";
        stateEl.classList.toggle("is-live", on);
      }
      if (modeEl) {
        modeEl.textContent = on ? "High Performance" : "Standby";
      }
    }

    sw.addEventListener("click", function () {
      var next = sw.getAttribute("aria-checked") !== "true";
      sync(next);
    });
  }

  function initWorkbench() {
    var tabs = document.querySelectorAll(".mode-tab");
    var device = document.getElementById("wb-device");
    var overlays = document.querySelectorAll(".wb-overlay");
    var panels = document.querySelectorAll(".wb-copy-panel");
    var sliderBox = document.getElementById("wb-slider-box");
    var pointer = document.getElementById("wb-pointer");
    if (!tabs.length || !device) return;

    function selectMode(mode) {
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-mode") === mode;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });

      device.classList.toggle("mode-fold", mode === "fold");
      device.classList.toggle("mode-phone", mode !== "fold");

      overlays.forEach(function (el) {
        el.classList.toggle("is-active", el.getAttribute("data-overlay") === mode);
      });

      panels.forEach(function (el) {
        var active = el.getAttribute("data-panel") === mode;
        el.hidden = !active;
      });

      if (sliderBox) {
        sliderBox.classList.toggle("is-visible", mode === "keyboard");
      }

      if (pointer) {
        pointer.style.display = mode === "fold" ? "block" : "none";
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        selectMode(tab.getAttribute("data-mode"));
      });
    });

    // Mode 1: Display quick toggles
    var displayStatus = document.getElementById("wb-display-status");
    var displayLine = document.getElementById("wb-display-line");
    document.querySelectorAll(".wb-tile-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var role = btn.getAttribute("data-tile");
        if (role === "virtual" || role === "physical") {
          document.querySelectorAll('[data-tile="virtual"], [data-tile="physical"]').forEach(function (b) {
            b.classList.remove("is-on");
            b.setAttribute("aria-pressed", "false");
          });
          btn.classList.add("is-on");
          btn.setAttribute("aria-pressed", "true");
          if (displayLine) {
            displayLine.textContent =
              role === "virtual"
                ? "✓ Retina virtual display matched"
                : "✓ Mirroring physical Mac display";
          }
        } else {
          var next = !btn.classList.contains("is-on");
          btn.classList.toggle("is-on", next);
          btn.setAttribute("aria-pressed", next ? "true" : "false");
          if (displayStatus && role === "audio") {
            displayStatus.textContent = next ? "Retina · 48 kHz Audio" : "Retina · Muted";
          }
        }
      });
    });

    // Mode 2: Translucent Keyboard opacity + real live typing into editor
    var slider = document.getElementById("wb-kb-slider");
    var kbWrap = document.getElementById("wb-kb");
    var valOut = document.getElementById("wb-kb-val");
    var typedOut = document.getElementById("wb-typed-text");
    var buffer = "git status";

    if (slider && kbWrap) {
      slider.addEventListener("input", function () {
        var pct = parseInt(slider.value, 10);
        kbWrap.style.setProperty("--kb-alpha", (pct / 100).toFixed(2));
        if (valOut) valOut.textContent = pct + "%";
      });
    }

    document.querySelectorAll(".wb-key").forEach(function (key) {
      key.addEventListener("click", function () {
        key.classList.add("is-lit");
        setTimeout(function () {
          key.classList.remove("is-lit");
        }, 160);

        if (!typedOut) return;
        var k = key.getAttribute("data-key") || key.textContent.trim();
        if (k === "BACK") {
          buffer = buffer.slice(0, -1);
        } else if (k === "ENTER") {
          buffer = "✓ clean working tree";
        } else if (k === "SPACE") {
          buffer = (buffer + " ").slice(-24);
        } else if (k === "ESC") {
          buffer = "";
        } else if (k === "LANG") {
          buffer = buffer === "你好 Yesman" ? "git status" : "你好 Yesman";
        } else if (k === "⌘" || k === "⌥" || k === "⌃" || k === "⇧" || k === "TAB") {
          buffer = (k + "+K").slice(-24);
        } else {
          if (buffer === "✓ clean working tree") buffer = "";
          buffer = (buffer + k.toLowerCase()).slice(-24);
        }
        typedOut.textContent = buffer;
      });
    });

    // Mode 3: Interactive Foldable Trackpad steers live pointer
    var pad = document.getElementById("wb-pad-surface");
    var padReadout = document.getElementById("wb-pad-coords");
    if (pad && pointer) {
      var moveCursor = function (clientX, clientY) {
        var rect = pad.getBoundingClientRect();
        var nx = Math.max(0.08, Math.min(0.92, (clientX - rect.left) / rect.width));
        var ny = Math.max(0.12, Math.min(0.42, 0.12 + ((clientY - rect.top) / rect.height) * 0.3));
        pointer.style.left = Math.round(nx * 100) + "%";
        pointer.style.top = Math.round(ny * 100) + "%";
        if (padReadout) {
          padReadout.textContent =
            "X " + Math.round(nx * 1920) + "  Y " + Math.round((ny - 0.12) * 3600);
        }
      };

      pad.addEventListener("pointermove", function (ev) {
        moveCursor(ev.clientX, ev.clientY);
      });
    }

    document.querySelectorAll(".wb-pad-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        btn.classList.add("is-lit");
        setTimeout(function () {
          btn.classList.remove("is-lit");
        }, 160);
      });
    });

    // Mode 4: Hold-to-Speak live preview
    var voiceBtn = document.getElementById("wb-voice-btn");
    var pipLog = document.getElementById("wb-pip-log");
    if (voiceBtn && pipLog) {
      var startSpeak = function () {
        voiceBtn.classList.add("is-speaking");
        pipLog.textContent = "Listening…";
      };
      var endSpeak = function () {
        if (!voiceBtn.classList.contains("is-speaking")) return;
        voiceBtn.classList.remove("is-speaking");
        pipLog.textContent = "Sent: run tests now";
      };
      voiceBtn.addEventListener("pointerdown", startSpeak);
      voiceBtn.addEventListener("pointerup", endSpeak);
      voiceBtn.addEventListener("pointerleave", endSpeak);
      voiceBtn.addEventListener("click", function () {
        pipLog.textContent = "Sent: run tests now";
      });
    }

    selectMode("display");
  }

  function initFaqSearch() {
    var input = document.getElementById("faq-search");
    var empty = document.getElementById("faq-empty");
    if (!input) return;

    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      document.querySelectorAll(".faq-item").forEach(function (item) {
        var match = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
        item.style.display = match ? "" : "none";
        if (match) shown += 1;
      });
      if (empty) {
        empty.style.display = shown === 0 ? "block" : "none";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.documentElement.classList.add("m-ready");
    applyLang(detectInitialLang());
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-set-lang"));
      });
    });
    initMobileMenu();
    initHeroSwitch();
    initWorkbench();
    initFaqSearch();
  });
})();
