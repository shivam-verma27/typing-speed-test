// Plain JavaScript (no modern syntax) for Typing Speed Test

var sentences = [
  "The quick brown fox jumps over the lazy dog.",
  "Practice makes perfect when learning to type fast.",
  "Consistency beats intensity if you want long-term results.",
  "Small daily improvements add up to big changes over time.",
  "Focus on accuracy first and speed will follow naturally.",
  "Web development is fun when you build projects you care about.",
  "Good posture and relaxed hands help you type better.",
  "Always read the sentence fully before you start typing it.",
  "Mistakes are part of learning; treat them as feedback.",
  "Try to keep a steady rhythm instead of rushing each word."
];

var startBtn = document.getElementById("startBtn");
var restartBtn = document.getElementById("restartBtn");
var durationSelect = document.getElementById("duration");
var promptEl = document.getElementById("prompt");
var inputEl = document.getElementById("input");
var timeEl = document.getElementById("time");
var wpmEl = document.getElementById("wpm");
var accuracyEl = document.getElementById("accuracy");
var errorsEl = document.getElementById("errors");
var finalBox = document.getElementById("final");
var finalWpm = document.getElementById("finalWpm");
var finalAcc = document.getElementById("finalAcc");
var finalChars = document.getElementById("finalChars");
var finalErrors = document.getElementById("finalErrors");
var bestWpmEl = document.getElementById("bestWpm");

var timer = null;
var timeLeft = 0;
var totalTime = 0;
var started = false;

// helper: pick random sentence
function getRandomSentence() {
  var idx = Math.floor(Math.random() * sentences.length);
  return sentences[idx];
}

// compare typed vs prompt: returns {correctChars, errors, totalTyped}
function evaluateText(promptText, typedText) {
  var correct = 0;
  var errors = 0;
  var totalTyped = typedText.length;

  var minLen = Math.min(promptText.length, typedText.length);
  for (var i = 0; i < minLen; i++) {
    if (promptText.charAt(i) === typedText.charAt(i)) {
      correct++;
    } else {
      errors++;
    }
  }
  // remaining typed characters beyond prompt length count as errors
  if (typedText.length > promptText.length) {
    errors += typedText.length - promptText.length;
  }
  return {
    correctChars: correct,
    errors: errors,
    totalTyped: totalTyped
  };
}

// calculate WPM: words typed = chars/5, wpm = words / minutesElapsed
function calculateWPM(charsTyped, secondsElapsed) {
  if (secondsElapsed === 0) return 0;
  var words = charsTyped / 5;
  var minutes = secondsElapsed / 60;
  var wpm = words / minutes;
  return Math.max(0, Math.round(wpm));
}

// update live stats
function updateStats() {
  var promptText = promptEl.textContent;
  var typedText = inputEl.value;

  var evalRes = evaluateText(promptText, typedText);
  var charsTyped = evalRes.totalTyped;
  var errors = evalRes.errors;
  var correct = evalRes.correctChars;
  var elapsed = totalTime - timeLeft; // seconds already used

  var currentWpm = calculateWPM(charsTyped, elapsed || 1); // avoid divide by zero

  var accuracy = 0;
  if (charsTyped > 0) {
    accuracy = Math.round((correct / charsTyped) * 100);
  } else {
    accuracy = 0;
  }

  timeEl.textContent = timeLeft;
  wpmEl.textContent = currentWpm;
  accuracyEl.textContent = accuracy;
  errorsEl.textContent = errors;
}

// start test
function startTest() {
  if (started) return;
  started = true;
  finalBox.hidden = true;
  inputEl.disabled = false;
  inputEl.value = "";
  inputEl.focus();

  totalTime = parseInt(durationSelect.value, 10) || 30;
  timeLeft = totalTime;

  // set prompt
  promptEl.textContent = getRandomSentence();

  // enable restart
  restartBtn.disabled = false;
  startBtn.disabled = true;
  durationSelect.disabled = true;

  // initial stats
  updateStats();

  // start timer
  timer = setInterval(function() {
    timeLeft = timeLeft - 1;
    updateStats();

    if (timeLeft <= 0) {
      endTest();
    }
  }, 1000);
}

// end test
function endTest() {
  if (!started) return;
  started = false;
  clearInterval(timer);
  inputEl.disabled = true;
  startBtn.disabled = false;
  durationSelect.disabled = false;

  // final evaluation
  var promptText = promptEl.textContent;
  var typedText = inputEl.value;
  var evalRes = evaluateText(promptText, typedText);
  var charsTyped = evalRes.totalTyped;
  var errors = evalRes.errors;
  var correct = evalRes.correctChars;
  var elapsed = totalTime; // full time used

  var finalWPMValue = calculateWPM(charsTyped, elapsed);
  var finalAccuracy = (charsTyped > 0) ? Math.round((correct / charsTyped) * 100) : 0;

  finalWpm.textContent = finalWPMValue;
  finalAcc.textContent = finalAccuracy;
  finalChars.textContent = charsTyped;
  finalErrors.textContent = errors;

  // best WPM for this duration (persisted)
  var key = "bestWpm_" + totalTime;
  var best = parseInt(localStorage.getItem(key), 10) || 0;
  if (finalWPMValue > best) {
    localStorage.setItem(key, finalWPMValue);
    best = finalWPMValue;
  }
  bestWpmEl.textContent = best;

  // show final box
  finalBox.hidden = false;
}

// restart test
function restartTest() {
  // clear everything and reset
  clearInterval(timer);
  started = false;
  inputEl.value = "";
  inputEl.disabled = true;
  startBtn.disabled = false;
  restartBtn.disabled = true;
  durationSelect.disabled = false;
  promptEl.textContent = "Press Start to begin — a sentence will appear here.";
  timeEl.textContent = "0";
  wpmEl.textContent = "0";
  accuracyEl.textContent = "0";
  errorsEl.textContent = "0";
  finalBox.hidden = true;
}

// EVENT LISTENERS
startBtn.addEventListener("click", function() {
  startTest();
});

restartBtn.addEventListener("click", function() {
  restartTest();
});

// allow Enter to start when focused in input if test started already
inputEl.addEventListener("keydown", function(e) {
  if (!started) return;
  // prevent Enter from adding newline and submit nothing; instead end early if Enter pressed
  if (e.key === "Enter") {
    e.preventDefault();
    // optionally finish test early
    endTest();
  }
});

// live stats update as user types
inputEl.addEventListener("input", function() {
  if (!started) return;
  updateStats();
});

// when page loads, ensure initial states
window.addEventListener("load", function() {
  restartTest();
  // show best WPM for default duration
  var initial = parseInt(durationSelect.value, 10);
  var key = "bestWpm_" + initial;
  var best = parseInt(localStorage.getItem(key), 10) || 0;
  bestWpmEl.textContent = best || "—";

  // update best WPM when duration changes
  durationSelect.addEventListener("change", function() {
    var d = parseInt(durationSelect.value, 10);
    var k = "bestWpm_" + d;
    var b = parseInt(localStorage.getItem(k), 10) || 0;
    bestWpmEl.textContent = b || "—";
  });
});
