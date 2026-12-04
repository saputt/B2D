/* Ruang Rasa — interactions (P7 v1)
   Mobile navigation panel: open, close, Escape, focus trap, scroll lock,
   focus return. No other script is required. */

(function () {
  "use strict";

  var toggle = document.querySelector("[data-menu-toggle]");
  var panel = document.getElementById("menu-panel");
  if (!toggle || !panel) return;

  var closeButton = panel.querySelector("[data-menu-close]");
  var firstLink = panel.querySelector("nav a[href]");

  function focusable() {
    return Array.prototype.slice
      .call(panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) {
        return el.offsetParent !== null;
      });
  }

  function open() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("panel-open");
    if (firstLink && typeof firstLink.focus === "function") firstLink.focus();
    document.addEventListener("keydown", onKeydown, true);
  }

  function close() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("panel-open");
    document.removeEventListener("keydown", onKeydown, true);
    toggle.focus();
  }

  function onKeydown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;

    var items = focusable();
    if (items.length === 0) return;
    var first = items[0];
    var last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  toggle.addEventListener("click", function () {
    if (panel.hidden) open();
    else close();
  });

  if (closeButton) closeButton.addEventListener("click", close);

  panel.addEventListener("click", function (event) {
    var link = event.target.closest ? event.target.closest("a[href]") : null;
    if (link) close();
  });
})();
