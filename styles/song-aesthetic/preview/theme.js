(function () {
  var root = document.documentElement;
  var buttons = document.querySelectorAll("[data-theme-toggle]");

  function sync(theme) {
    root.dataset.theme = theme;
    var dark = theme === "dark";
    buttons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(dark));
    });
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("shanyue-theme", next);
      } catch (e) {}
      sync(next);
    });
  });

  sync(root.dataset.theme === "dark" ? "dark" : "light");

  var links = Array.prototype.slice.call(
    document.querySelectorAll(".side-link[href^='#']")
  );
  if (!links.length) return;

  var targets = links
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function setActive() {
    var current = targets[0];
    targets.forEach(function (target) {
      if (target.getBoundingClientRect().top <= 96) current = target;
    });
    links.forEach(function (link) {
      link.classList.toggle(
        "is-active",
        Boolean(current) && link.getAttribute("href") === "#" + current.id
      );
    });
  }

  document.addEventListener("scroll", setActive, { passive: true });
  setActive();
})();
