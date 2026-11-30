// Remembers the light or dark choice and updates the header switch.
(function () {
  var root = document.documentElement;
  var button = document.querySelector(".theme-toggle");
  var storageKey = "field-notes-theme";

  function applyTheme(theme) {
    var dark = theme === "dark";
    root.setAttribute("data-theme", dark ? "dark" : "light");

    if (!button) {
      return;
    }

    button.setAttribute("aria-pressed", dark ? "true" : "false");
    button.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  }

  var saved = "light";
  try {
    if (localStorage.getItem(storageKey) === "dark") {
      saved = "dark";
    }
  } catch (error) {
    saved = "light";
  }

  applyTheme(saved);
  window.requestAnimationFrame(function () {
    root.classList.add("theme-ready");
  });

  if (button) {
    button.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(storageKey, next);
      } catch (error) {}
    });
  }
})();

// Slides the navigation highlight from the page just left, the same way the theme switch moves.
(function () {
  var list = document.querySelector(".nav-list");
  var knob = document.querySelector(".nav-knob");

  if (!list || !knob) {
    return;
  }

  var links = list.querySelectorAll("a");
  var storageKey = "field-notes-nav";
  var shifts = ["0%", "100%", "200%", "300%"];
  var current = 0;
  var index;

  for (index = 0; index < links.length; index += 1) {
    if (links[index].getAttribute("aria-current") === "page") {
      current = index;
    }
  }

  var previous = current;

  try {
    var saved = sessionStorage.getItem(storageKey);

    if (saved !== null && saved !== "") {
      previous = Number(saved);
    }
  } catch (error) {
    previous = current;
  }

  if (isNaN(previous) || previous < 0 || previous > links.length - 1) {
    previous = current;
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function place(spot) {
    knob.style.transform = "translateX(" + shifts[spot] + ")";
  }

  if (reduceMotion || previous === current) {
    document.documentElement.classList.remove("nav-sliding");
    document.documentElement.removeAttribute("data-nav-from");
  } else {
    knob.style.transition = "transform 420ms cubic-bezier(0.22, 0.8, 0.28, 1)";
    place(previous);
    knob.getBoundingClientRect();

    window.requestAnimationFrame(function () {
      document.documentElement.classList.remove("nav-sliding");
      document.documentElement.removeAttribute("data-nav-from");
      place(current);
    });

    knob.addEventListener("transitionend", function finish(event) {
      if (event.propertyName !== "transform") {
        return;
      }

      knob.style.transition = "";
      knob.style.transform = "";
      knob.removeEventListener("transitionend", finish);
    });
  }

  try {
    sessionStorage.setItem(storageKey, String(current));
  } catch (error) {}

  for (index = 0; index < links.length; index += 1) {
    links[index].addEventListener("click", function () {
      try {
        sessionStorage.setItem(storageKey, String(current));
      } catch (error) {}
    });
  }
})();

// Shows a back-to-top button after the page has moved down, then returns to the top.
(function () {
  var button = document.querySelector(".back-to-top");

  if (!button) {
    return;
  }

  var footer = document.querySelector(".site-footer");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var gap = 20;

  function place() {
    var lift = gap;

    if (footer) {
      var rect = footer.getBoundingClientRect();
      var covering = window.innerHeight - rect.top;

      if (covering > 0) {
        lift = covering + gap;
      }
    }

    button.style.bottom = lift + "px";
  }

  function update() {
    var show = window.scrollY >= 300;
    button.classList.toggle("is-visible", show);

    if (show) {
      button.removeAttribute("aria-hidden");
      button.removeAttribute("tabindex");
    } else {
      button.setAttribute("aria-hidden", "true");
      button.setAttribute("tabindex", "-1");

      if (document.activeElement === button) {
        button.blur();
      }
    }

    place();
  }

  button.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion.matches ? "auto" : "smooth"
    });
  });

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", place);
})();
