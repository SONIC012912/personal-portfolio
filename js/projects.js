// Opens a project card in a modal and closes it again.
(function () {
  var cards = document.querySelectorAll(".project-card[data-project]");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var lastOpener = null;
  var closingTimer = 0;

  if (!cards.length) {
    return;
  }

  function finishClose(dialog) {
    window.clearTimeout(closingTimer);
    dialog.classList.remove("is-closing");

    if (dialog.open) {
      dialog.close();
    }
  }

  function requestClose(dialog) {
    if (!dialog.open || dialog.classList.contains("is-closing")) {
      return;
    }

    if (reduceMotion.matches) {
      finishClose(dialog);
      return;
    }

    dialog.classList.add("is-closing");
    closingTimer = window.setTimeout(function () {
      finishClose(dialog);
    }, 220);
  }

  cards.forEach(function (card) {
    var dialog = document.getElementById(card.getAttribute("data-project"));
    var opener = card.querySelector(".project-open");

    if (!dialog || !opener) {
      return;
    }

    function openModal() {
      lastOpener = opener;
      dialog.showModal();
      document.documentElement.classList.add("modal-open");
    }

    card.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        return;
      }

      openModal();
    });

    dialog.querySelector(".project-modal-close").addEventListener("click", function () {
      requestClose(dialog);
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        requestClose(dialog);
      }
    });

    dialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      requestClose(dialog);
    });

    dialog.addEventListener("close", function () {
      document.documentElement.classList.remove("modal-open");

      if (lastOpener) {
        lastOpener.focus();
      }
    });
  });
})();

// Logic gate simulator inside the Project 1 modal only.
(function () {
  var root = document.querySelector("#project-gates .gate-sim");

  if (!root) {
    return;
  }

  var notes = {
    not: "The output is the opposite of A. On becomes off, and off becomes on.",
    and: "The output is 1 only when A and B are both 1.",
    nand: "The output is 0 only when A and B are both 1.",
    or: "The output is 1 when at least one input is 1.",
    xor: "The output is 1 only when A and B are different."
  };

  var state = { gate: "and", a: 0, b: 0 };
  var score = 0;
  var challenge = null;

  var shape = root.querySelector("[data-shape]");
  var lamp = root.querySelector("[data-lamp]");
  var output = root.querySelector("[data-output]");
  var explain = root.querySelector("[data-explain]");
  var live = root.querySelector("[data-live]");
  var scoreNode = root.querySelector("[data-gate-score]");
  var head = root.querySelector("[data-truth-head]");
  var body = root.querySelector("[data-truth-body]");
  var prompt = root.querySelector("[data-prompt]");
  var guessBox = root.querySelector("[data-guess]");
  var feedback = root.querySelector("[data-feedback]");
  var check = root.querySelector("[data-check]");
  var switchA = root.querySelector('[data-input="a"]');
  var switchB = root.querySelector('[data-input="b"]');
  var valueA = root.querySelector("[data-value-a]");
  var valueB = root.querySelector("[data-value-b]");

  function compute(gate, a, b) {
    if (gate === "not") {
      return a === 1 ? 0 : 1;
    }

    if (gate === "and") {
      return a === 1 && b === 1 ? 1 : 0;
    }

    if (gate === "nand") {
      return a === 1 && b === 1 ? 0 : 1;
    }

    if (gate === "or") {
      return a === 1 || b === 1 ? 1 : 0;
    }

    if (gate === "xor") {
      return a !== b ? 1 : 0;
    }

    return 0;
  }

  function rowsFor(gate) {
    if (gate === "not") {
      return [[0], [1]];
    }

    return [[0, 0], [0, 1], [1, 0], [1, 1]];
  }

  function cell(tag, text) {
    var node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  function paintSwitch(button, value, name) {
    var on = value === 1;
    button.setAttribute("aria-pressed", on ? "true" : "false");
    button.setAttribute("aria-label", "Input " + name + ", " + (on ? "on" : "off"));
  }

  function render() {
    var result = compute(state.gate, state.a, state.b);
    var single = state.gate === "not";

    root.classList.toggle("is-not", single);
    root.classList.toggle("is-on", result === 1);
    shape.setAttribute("data-shape", state.gate);
    lamp.classList.toggle("is-on", result === 1);
    output.textContent = String(result);
    explain.textContent = notes[state.gate];
    live.textContent = "Output is " + result;
    valueA.textContent = String(state.a);
    valueB.textContent = String(state.b);
    paintSwitch(switchA, state.a, "A");
    paintSwitch(switchB, state.b, "B");
    switchB.disabled = single;

    if (single) {
      switchB.setAttribute("aria-label", "Input B is not used by a NOT gate");
    }

    root.querySelectorAll("[data-gate]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-gate") === state.gate ? "true" : "false");
    });

    head.textContent = "";
    body.textContent = "";
    (single ? ["A", "Output"] : ["A", "B", "Output"]).forEach(function (label) {
      head.appendChild(cell("th", label));
    });

    rowsFor(state.gate).forEach(function (row) {
      var tr = document.createElement("tr");
      var active = row[0] === state.a && (single || row[1] === state.b);

      if (active) {
        tr.className = "is-active";
      }

      tr.appendChild(cell("td", String(row[0])));

      if (!single) {
        tr.appendChild(cell("td", String(row[1])));
      }

      tr.appendChild(cell("td", String(compute(state.gate, row[0], single ? 0 : row[1]))));
      body.appendChild(tr);
    });
  }

  function renderChallenge() {
    scoreNode.textContent = String(score);
    feedback.classList.remove("is-correct", "is-wrong");

    if (!challenge) {
      prompt.hidden = true;
      guessBox.hidden = true;
      feedback.textContent = "";
      return;
    }

    prompt.hidden = false;
    guessBox.hidden = false;
    prompt.textContent = challenge.gate === "not"
      ? "NOT gate, A = " + challenge.a + ". What is the output?"
      : challenge.gate.toUpperCase() + " gate, A = " + challenge.a + " and B = " + challenge.b + ". What is the output?";

    guessBox.querySelectorAll("[data-guess-value]").forEach(function (button) {
      var picked = challenge.guess === Number(button.getAttribute("data-guess-value"));
      button.setAttribute("aria-pressed", picked ? "true" : "false");
      button.disabled = challenge.answered;
    });

    check.disabled = challenge.answered || challenge.guess === null;
    feedback.textContent = challenge.feedback || "";

    if (challenge.correct === true) {
      feedback.classList.add("is-correct");
    } else if (challenge.correct === false) {
      feedback.classList.add("is-wrong");
    }
  }

  switchA.addEventListener("click", function () {
    state.a = state.a === 1 ? 0 : 1;
    render();
  });

  switchB.addEventListener("click", function () {
    if (switchB.disabled) {
      return;
    }

    state.b = state.b === 1 ? 0 : 1;
    render();
  });

  root.querySelectorAll("[data-gate]").forEach(function (button) {
    button.addEventListener("click", function () {
      state.gate = button.getAttribute("data-gate");
      render();
    });
  });

  root.querySelector("[data-challenge]").addEventListener("click", function () {
    var names = ["not", "and", "nand", "or", "xor"];
    var nextGate = names[Math.floor(Math.random() * names.length)];
    var nextA = Math.random() < 0.5 ? 0 : 1;
    var nextB = nextGate === "not" ? 0 : (Math.random() < 0.5 ? 0 : 1);
    var guard = 0;

    while (
      challenge &&
      nextGate === challenge.gate &&
      nextA === challenge.a &&
      nextB === challenge.b &&
      guard < 6
    ) {
      nextGate = names[Math.floor(Math.random() * names.length)];
      nextA = Math.random() < 0.5 ? 0 : 1;
      nextB = nextGate === "not" ? 0 : (Math.random() < 0.5 ? 0 : 1);
      guard += 1;
    }

    challenge = {
      gate: nextGate,
      a: nextA,
      b: nextB,
      guess: null,
      answered: false,
      feedback: "",
      correct: null
    };
    renderChallenge();
  });

  guessBox.querySelectorAll("[data-guess-value]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (!challenge || challenge.answered) {
        return;
      }

      challenge.guess = Number(button.getAttribute("data-guess-value"));
      renderChallenge();
    });
  });

  check.addEventListener("click", function () {
    if (!challenge || challenge.answered || challenge.guess === null) {
      return;
    }

    var expected = compute(challenge.gate, challenge.a, challenge.b);
    challenge.answered = true;
    challenge.correct = challenge.guess === expected;

    if (challenge.correct) {
      score += 1;
      challenge.feedback = "Correct. The output is " + expected + ".";
    } else {
      challenge.feedback = "Not quite. The output is " + expected + ".";
    }

    renderChallenge();
  });

  render();
  renderChallenge();
})();
