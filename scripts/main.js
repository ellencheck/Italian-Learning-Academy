"use strict";

const STORAGE_KEY = "italianAcademyProgress";
const DEFAULT_PROGRESS = { completed: [], scores: [], lessonResults: {} };

const navToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function getProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      completed: Array.isArray(saved?.completed) ? saved.completed : [],
      scores: Array.isArray(saved?.scores) ? saved.scores : [],
      lessonResults: saved?.lessonResults && typeof saved.lessonResults === "object" ? saved.lessonResults : {}
    };
  } catch (error) {
    console.warn("Progress could not be read from this browser.", error);
    return { ...DEFAULT_PROGRESS };
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch (error) {
    console.warn("Progress could not be saved in this browser.", error);
    return false;
  }
}

function markComplete(id) {
  const progress = getProgress();
  if (!progress.completed.includes(id)) {
    progress.completed.push(id);
    saveProgress(progress);
  }
}

function saveScore(name, score, total) {
  const progress = getProgress();
  progress.scores.push({
    name,
    score,
    total,
    date: new Date().toISOString()
  });
  saveProgress(progress);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderProgress() {
  const progress = getProgress();
  const completed = document.querySelector("#completed-count");
  const average = document.querySelector("#quiz-score");
  const list = document.querySelector("#completed-list");

  if (completed) completed.textContent = progress.completed.length;

  if (average) {
    const validScores = progress.scores.filter(item =>
      Number.isFinite(item.score) && Number.isFinite(item.total) && item.total > 0
    );
    if (validScores.length) {
      const percentage = validScores.reduce(
        (sum, item) => sum + (item.score / item.total) * 100, 0
      ) / validScores.length;
      average.textContent = Math.round(percentage) + "%";
    } else {
      average.textContent = "—";
    }
  }

  if (list) {
    list.innerHTML = progress.completed.length
      ? progress.completed.map(id => "<li>" + escapeHtml(id) + "</li>").join("")
      : "<li>No completed lessons yet. Start with a lesson!</li>";
  }
}

document.querySelectorAll("[data-complete]").forEach(button => {
  const activityId = button.dataset.complete;
  if (getProgress().completed.includes(activityId)) {
    button.textContent = "✓ Completed";
    button.disabled = true;
  }
  button.addEventListener("click", () => {
    markComplete(activityId);
    button.textContent = "✓ Completed";
    button.disabled = true;
    
renderProgress();
  });
});

const quizQuestions = [
  {
    topic: "ESSERE",
    prompt: "Io ___ italiana.",
    answers: ["sei", "sono", "è"],
    correct: "sono",
    explanation: "Io sono = I am."
  },
  {
    topic: "AVERE",
    prompt: "Noi ___ una casa.",
    answers: ["ha", "avete", "abbiamo"],
    correct: "abbiamo",
    explanation: "Noi abbiamo = We have."
  },
  {
    topic: "ARTICLES",
    prompt: "___ libro è interessante.",
    answers: ["La", "Il", "Gli"],
    correct: "Il",
    explanation: "Libro is masculine singular: il libro."
  },
  {
    topic: "PRESENT TENSE",
    prompt: "Loro ___ italiano.",
    answers: ["parla", "parlate", "parlano"],
    correct: "parlano",
    explanation: "Loro parlano = They speak."
  },
  {
    topic: "VOCABULARY",
    prompt: "What does 'domani' mean?",
    answers: ["today", "tomorrow", "yesterday"],
    correct: "tomorrow",
    explanation: "Domani means tomorrow."
  }
];

document.querySelectorAll("[data-quiz]").forEach(quiz => {
  const title = quiz.dataset.quiz || "A1 Mini Quiz";
  let questionIndex = 0;
  let score = 0;
  let answered = false;

  function drawQuestion() {
    const question = quizQuestions[questionIndex];
    answered = false;
    quiz.innerHTML = `
      <span class="eyebrow">QUESTION ${String(questionIndex + 1).padStart(2, "0")} / ${quizQuestions.length} · ${question.topic}</span>
      <h2>Choose the correct answer.</h2>
      <p class="quiz-question">${escapeHtml(question.prompt)}</p>
      <div class="choice-list">
        ${question.answers.map((answer, index) => `
          <label class="choice">
            <input type="radio" name="answer" value="${escapeHtml(answer)}" required>
            ${escapeHtml(answer)}
          </label>
        `).join("")}
      </div>
      <button type="submit">Check my answer</button>
      <p class="feedback" aria-live="polite"></p>
      <p class="quiz-progress">Question ${questionIndex + 1} of ${quizQuestions.length}</p>
    `;
  }

  quiz.addEventListener("submit", event => {
    event.preventDefault();
    const feedback = quiz.querySelector(".feedback");
    const submitButton = quiz.querySelector('button[type="submit"]');

    if (answered) {
      questionIndex += 1;
      if (questionIndex < quizQuestions.length) {
        drawQuestion();
      } else {
        const percentage = Math.round((score / quizQuestions.length) * 100);
        quiz.innerHTML = `
          <span class="eyebrow">A1 MINI QUIZ · COMPLETE</span>
          <h2>${percentage >= 80 ? "Bravissima!" : "Good effort!"}</h2>
          <p class="quiz-question">You got ${score} out of ${quizQuestions.length} answers correct (${percentage}%).</p>
          <p class="feedback" aria-live="polite">${percentage >= 80 ? "Excellent work. Keep learning!" : "Review the lessons and try again."}</p>
          <button type="button" class="action-button" id="restart-quiz">Try again</button>
        `;
        saveScore(title, score, quizQuestions.length);
        quiz.querySelector("#restart-quiz").addEventListener("click", () => {
          questionIndex = 0;
          score = 0;
          drawQuestion();
        });
      }
      return;
    }

    const selected = quiz.querySelector('input[name="answer"]:checked');
    if (!selected) {
      feedback.textContent = "Choose an answer first.";
      return;
    }

    const question = quizQuestions[questionIndex];
    const isCorrect = selected.value === question.correct;
    if (isCorrect) score += 1;
    feedback.textContent = (isCorrect ? "Correct! " : "Not quite. ") + question.explanation;
    quiz.querySelectorAll('input[name="answer"]').forEach(input => {
      input.disabled = true;
    });
    answered = true;
    submitButton.textContent = questionIndex === quizQuestions.length - 1
      ? "See my result"
      : "Next question";
  });

  drawQuestion();
});

async function translateText(text, from, to) {
  const url = "https://api.mymemory.translated.net/get?q=" +
    encodeURIComponent(text) + "&langpair=" + from + "|" + to;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Translation service unavailable");
  const data = await response.json();
  if (data.responseStatus && Number(data.responseStatus) !== 200) {
    throw new Error(data.responseDetails || "Translation service returned an error");
  }
  return data.responseData?.translatedText || "No translation returned.";
}

const translator = document.querySelector("#translator");
if (translator) {
  translator.addEventListener("submit", async event => {
    event.preventDefault();
    const input = translator.querySelector("#translation-input").value.trim();
    const result = translator.querySelector("#translation-result");
    const from = translator.querySelector("#from-language").value;
    const to = translator.querySelector("#to-language").value;
    const submitButton = translator.querySelector('button[type="submit"]');

    if (!input) {
      result.textContent = "Please enter text to translate.";
      return;
    }
    if (from === to) {
      result.textContent = "Choose two different languages.";
      return;
    }

    result.textContent = "Translating…";
    submitButton.disabled = true;
    try {
      result.textContent = await translateText(input, from, to);
    } catch (error) {
      result.textContent = "Translation could not be loaded. Check your connection and try again.";
      console.error(error);
    } finally {
      submitButton.disabled = false;
    }
  });
}

const flashcards = [
  ["ciao", "hello / goodbye"],
  ["grazie", "thank you"],
  ["per favore", "please"],
  ["buongiorno", "good morning / good day"],
  ["arrivederci", "goodbye"],
  ["acqua", "water"],
  ["amico / amica", "friend"],
  ["casa", "house / home"],
  ["oggi", "today"],
  ["domani", "tomorrow"]
];

const card = document.querySelector("#flashcard");
if (card) {
  let index = 0;
  let showBack = false;
  const counter = document.querySelector("#card-counter");

  function drawCard() {
    card.innerHTML = "<strong>" +
      escapeHtml(showBack ? flashcards[index][1] : flashcards[index][0]) +
      "</strong><p>" + (showBack ? "Tap to see Italian" : "Tap to reveal meaning") + "</p>";
    card.setAttribute("aria-pressed", String(showBack));
    card.setAttribute("aria-label", showBack
      ? "Meaning: " + flashcards[index][1] + ". Activate to see the Italian word."
      : "Italian word: " + flashcards[index][0] + ". Activate to reveal the meaning.");
    if (counter) counter.textContent = (index + 1) + " / " + flashcards.length;
  }

  function flipCard() {
    showBack = !showBack;
    drawCard();
  }

  function moveCard(direction) {
    index = (index + direction + flashcards.length) % flashcards.length;
    showBack = false;
    drawCard();
  }

  card.addEventListener("click", flipCard);
  card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      flipCard();
    }
  });
  document.querySelector("#next-card")?.addEventListener("click", () => moveCard(1));
  document.querySelector("#prev-card")?.addEventListener("click", () => moveCard(-1));
  drawCard();
}

/* Second external API: REST Countries supplies live structured data about Italy. */
const ITALY_COUNTRY_API =
  "https://restcountries.com/v3.1/name/Italy?fullText=true&fields=name,capital,region,subregion,population,area,languages,currencies,timezones,cca2";

const italyFactsGrid = document.querySelector("#italy-facts-grid");
const italyFactsStatus = document.querySelector("#italy-facts-status");
const refreshItalyFactsButton = document.querySelector("#refresh-italy-facts");

async function loadItalyFacts() {
  if (!italyFactsGrid || !italyFactsStatus) return;

  italyFactsStatus.textContent = "Loading country information…";
  italyFactsGrid.innerHTML = '<p class="italy-facts-placeholder">Loading Italy facts…</p>';
  if (refreshItalyFactsButton) refreshItalyFactsButton.disabled = true;

  try {
    const response = await fetch(ITALY_COUNTRY_API, {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) {
      throw new Error("Country data request failed: " + response.status);
    }

    const countries = await response.json();
    if (!Array.isArray(countries) || !countries.length) {
      throw new Error("The country service returned no matching record.");
    }

    const italy = countries[0];
    const languages = Object.values(italy.languages || {}).sort().join(", ") || "Not available";
    const currencies = Object.values(italy.currencies || {})
      .map(currency => [currency.name, currency.symbol].filter(Boolean).join(" "))
      .filter(Boolean)
      .join(", ") || "Not available";

    /* Each fact is derived from a separate property in the API's JSON country object. */
    const facts = [
      { label: "Official name", value: italy.name?.official || "Italy", detail: "Official country name" },
      { label: "Capital", value: (italy.capital || []).join(", ") || "Not available", detail: "Capital city" },
      { label: "Region", value: italy.region || "Not available", detail: "Geographic region" },
      { label: "Subregion", value: italy.subregion || "Not available", detail: "Geographic subregion" },
      { label: "Population", value: Number.isFinite(italy.population) ? italy.population.toLocaleString() : "Not available", detail: "People" },
      { label: "Area", value: Number.isFinite(italy.area) ? italy.area.toLocaleString() + " km²" : "Not available", detail: "Square kilometres" },
      { label: "Languages", value: languages, detail: "Official language data" },
      { label: "Currency", value: currencies, detail: "National currency" },
      { label: "Time zones", value: (italy.timezones || []).join(", ") || "Not available", detail: "UTC offsets" },
      { label: "Country code", value: italy.cca2 || "Not available", detail: "ISO 3166-1 alpha-2" }
    ];

    italyFactsGrid.innerHTML = facts.map(fact =>
      '<article class="italy-fact">' +
        '<span>' + escapeHtml(fact.label) + '</span>' +
        '<strong>' + escapeHtml(fact.value) + '</strong>' +
        '<small>' + escapeHtml(fact.detail) + '</small>' +
      '</article>'
    ).join("");

    italyFactsStatus.textContent = "Italy facts loaded successfully from REST Countries.";
  } catch (error) {
    console.error("Could not load Italy country facts.", error);
    italyFactsStatus.textContent = "Country information is temporarily unavailable. Please try again.";
    italyFactsGrid.innerHTML = '<p class="italy-facts-placeholder">The live data could not be loaded. Use the refresh button to try again.</p>';
  } finally {
    if (refreshItalyFactsButton) refreshItalyFactsButton.disabled = false;
  }
}

if (italyFactsGrid) {
  refreshItalyFactsButton?.addEventListener("click", loadItalyFacts);
  loadItalyFacts();
}


renderProgress();



// Add the shared sidebar lesson map only to grammar lessons that do not already have one.
if (/^(lesson-|a2-|b1-|b2-|c1-)/.test(location.pathname.split("/").pop() || "")) {
  const mapScript = document.createElement("script");
  mapScript.src = "scripts/lesson-map.js";
  mapScript.async = false;
  document.head.appendChild(mapScript);
}
