// This file runs only on the About page.
// It stamps journal notes, remembers them for this tab, and opens timeline stops.

var totalNotes = 5;
var storageKey = "field-notes-collected";
var countText = document.querySelector("#journal-count");
var progressBar = document.querySelector("#journal-bar");
var progress = document.querySelector("#journal-progress");
var completeNote = document.querySelector("#journal-complete");
var collected = new Set(loadCollected());

function loadCollected() {
  try {
    var saved = sessionStorage.getItem(storageKey);
    var names = saved ? JSON.parse(saved) : [];
    return Array.isArray(names) ? names : [];
  } catch (error) {
    return [];
  }
}

function saveCollected() {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(Array.from(collected)));
  } catch (error) {
    // If the browser blocks storage, the stamps still work until refresh.
  }
}

function renderJournal() {
  var count = collected.size;

  if (countText && progressBar && progress && completeNote) {
    countText.textContent = String(count) + " of " + String(totalNotes) + " notes collected";
    progressBar.style.width = String((count / totalNotes) * 100) + "%";
    progress.setAttribute("aria-valuenow", String(count));
    completeNote.hidden = count < totalNotes;
  }

  document.querySelectorAll("[data-stamp]").forEach(function (stamp) {
    var name = stamp.getAttribute("data-stamp");
    var label = stamp.querySelector(".stamp-label").textContent;
    var on = collected.has(name);
    stamp.classList.toggle("is-stamped", on);
    stamp.setAttribute("aria-label", label + (on ? ", collected" : ", not collected"));
  });

  document.querySelectorAll("[data-collect]").forEach(function (button) {
    var on = collected.has(button.getAttribute("data-collect"));
    button.setAttribute("aria-pressed", on ? "true" : "false");
    button.textContent = on ? "Stamped" : "Stamp this note";
  });
}

function collectNote(name) {
  collected.add(name);
  saveCollected();
  renderJournal();
}

document.querySelectorAll("[data-collect]").forEach(function (button) {
  button.addEventListener("click", function () {
    collectNote(button.getAttribute("data-collect"));
  });
});

document.querySelectorAll(".timeline-item").forEach(function (item) {
  var toggle = item.querySelector(".timeline-toggle");
  var panel = item.querySelector(".timeline-panel");

  toggle.addEventListener("click", function () {
    var open = !item.classList.contains("is-open");

    document.querySelectorAll(".timeline-item").forEach(function (other) {
      var otherToggle = other.querySelector(".timeline-toggle");
      var otherPanel = other.querySelector(".timeline-panel");
      other.classList.remove("is-open");
      otherToggle.setAttribute("aria-expanded", "false");
      otherPanel.setAttribute("aria-hidden", "true");
    });

    if (open) {
      item.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      panel.setAttribute("aria-hidden", "false");
      collectNote("education");
    }
  });
});

document.querySelectorAll("[data-open-note]").forEach(function (card) {
  card.addEventListener("click", function () {
    var pressed = card.getAttribute("aria-pressed") === "true";
    card.setAttribute("aria-pressed", pressed ? "false" : "true");
    collectNote(card.getAttribute("data-open-note"));
  });
});

renderJournal();

(function () {
  var nav = document.querySelector(".about-nav");

  if (!nav) {
    return;
  }

  var knob = nav.querySelector(".about-nav-knob");
  var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
  var sections = links.map(function (link) {
    return document.getElementById(link.getAttribute("data-about-nav"));
  });
  var lockUntil = 0;
  var trackFrame = 0;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var touchNav = window.matchMedia("(hover: none), (pointer: coarse)");

  function markTouch() {
    nav.classList.add("is-touch");
  }

  if (touchNav.matches) {
    markTouch();
  }

  nav.addEventListener("touchstart", markTouch, { passive: true });

  function measureLabels() {
    links.forEach(function (link) {
      var label = link.querySelector(".about-nav-label");
      var copy = label.cloneNode(true);
      copy.style.maxWidth = "none";
      copy.style.opacity = "1";
      copy.style.position = "absolute";
      copy.style.visibility = "hidden";
      copy.style.pointerEvents = "none";
      link.appendChild(copy);
      label.style.setProperty("--open", copy.getBoundingClientRect().width + "px");
      copy.remove();
    });
  }

  function stickKnob() {
    var current = nav.querySelector("[aria-current='true']");

    if (!current) {
      return;
    }

    knob.style.transition = "none";
    knob.style.height = current.offsetHeight + "px";
    knob.style.top = current.offsetTop + "px";
    knob.style.width = current.offsetWidth + "px";
    knob.style.transform = "translateX(" + current.offsetLeft + "px)";
  }

  function placeKnob() {
    var start = performance.now();
    window.cancelAnimationFrame(trackFrame);

    function frame(now) {
      stickKnob();

      if (!reduceMotion.matches && now - start < 460) {
        trackFrame = window.requestAnimationFrame(frame);
      } else {
        knob.getBoundingClientRect();
        knob.style.transition = "";
      }
    }

    trackFrame = window.requestAnimationFrame(frame);
  }

  function setCurrent(id) {
    var changed = false;

    links.forEach(function (link) {
      var on = link.getAttribute("data-about-nav") === id;
      if ((link.getAttribute("aria-current") === "true") !== on) {
        changed = true;
      }
      if (on) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (changed) {
      placeKnob();
    }
  }

  function sectionAtScroll() {
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      return sections[sections.length - 1].id;
    }

    var marker = window.scrollY + 110;
    var current = sections[0].id;

    sections.forEach(function (section) {
      if (!section) {
        return;
      }

      var top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= marker) {
        current = section.id;
      }
    });

    return current;
  }

  function trackPointer() {
    placeKnob();
  }

  links.forEach(function (link) {
    link.addEventListener("click", function () {
      lockUntil = Date.now() + 700;
      setCurrent(link.getAttribute("data-about-nav"));

      if (nav.classList.contains("is-touch")) {
        link.blur();
      }
    });
    link.addEventListener("mouseenter", trackPointer);
    link.addEventListener("mouseleave", trackPointer);
    link.addEventListener("focus", trackPointer);
    link.addEventListener("blur", trackPointer);
  });

  window.addEventListener("scroll", function () {
    if (Date.now() < lockUntil) {
      return;
    }

    setCurrent(sectionAtScroll());
  }, { passive: true });

  window.addEventListener("resize", function () {
    measureLabels();
    placeKnob();
  });
  measureLabels();
  placeKnob();
})();
