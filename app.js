(() => {
  "use strict";

  const STORAGE_KEY = "class8_ict_state_v1";
  const OPTION_LETTERS = ["A", "B", "C", "D"];

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Combine datasets
  const ALL_QUESTIONS = [
    ...(window.ICT_MCQS || []),
    ...(window.ICT_ONELINERS || [])
  ];

  const QUESTION_MAP = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

  function getSourceLabel(q) {
    if (q.source === "textbook") return "Book Sample";
    if (q.source === "oneliner") return q.subCategory || "Key Term";
    return "Chapter MCQ";
  }

  // Default persistent state
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          theme: parsed.theme === "dark" ? "dark" : "light",
          masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
          mistakeIds: Array.isArray(parsed.mistakeIds) ? parsed.mistakeIds : [],
          bookmarkIds: Array.isArray(parsed.bookmarkIds) ? parsed.bookmarkIds : [],
          totalAttempts: Number(parsed.totalAttempts) || 0,
          totalCorrect: Number(parsed.totalCorrect) || 0,
          categoryStats: parsed.categoryStats && typeof parsed.categoryStats === "object" ? parsed.categoryStats : {}
        };
      }
    } catch (_) {
      // Ignore malformed storage
    }
    return {
      theme: "light",
      masteredIds: [],
      mistakeIds: [],
      bookmarkIds: [],
      totalAttempts: 0,
      totalCorrect: 0,
      categoryStats: {}
    };
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  // Setup state
  const setupState = {
    source: "all",
    category: "all",
    difficulty: "all",
    count: "20"
  };

  // Active quiz state
  let quiz = null;

  // Study state
  const studyState = {
    search: "",
    category: "all",
    source: "all",
    difficulty: "all",
    mode: "flashcard",
    fcIndex: 0,
    fcRevealed: false,
    showAllListAnswers: false
  };

  // Elements
  const els = {
    themeToggle: document.getElementById("theme-toggle"),
    themeIcon: document.getElementById("theme-icon"),
    headerMastered: document.getElementById("header-mastered"),
    headerTotal: document.getElementById("header-total"),
    headerSubTotal: document.getElementById("header-sub-total"),
    mistakesBadge: document.getElementById("mistakes-badge"),
    navTabs: document.querySelectorAll(".nav-tab"),
    views: {
      quiz: document.getElementById("view-quiz"),
      study: document.getElementById("view-study"),
      stats: document.getElementById("view-stats")
    },

    // Setup
    quizSetup: document.getElementById("quiz-setup"),
    quizArena: document.getElementById("quiz-arena"),
    quizResult: document.getElementById("quiz-result"),
    statTotalCount: document.getElementById("stat-total-count"),
    statMcqCount: document.getElementById("stat-mcq-count"),
    statTextbookCount: document.getElementById("stat-textbook-count"),
    statOlCount: document.getElementById("stat-ol-count"),
    srcCountAll: document.getElementById("src-count-all"),
    srcCountMcq: document.getElementById("src-count-mcq"),
    srcCountTextbook: document.getElementById("src-count-textbook"),
    srcCountOneliner: document.getElementById("src-count-oneliner"),
    srcCountMistakes: document.getElementById("src-count-mistakes"),
    srcCountBookmarks: document.getElementById("src-count-bookmarks"),
    sourceButtons: document.querySelectorAll("#source-selector .seg-btn"),
    categoryChips: document.getElementById("category-chips"),
    difficultyButtons: document.querySelectorAll("#difficulty-selector .pill-btn"),
    diffCountAll: document.getElementById("diff-count-all"),
    diffCountEasy: document.getElementById("diff-count-easy"),
    diffCountMedium: document.getElementById("diff-count-medium"),
    diffCountHard: document.getElementById("diff-count-hard"),
    countButtons: document.querySelectorAll("#count-selector .pill-btn"),
    matchingCountLbl: document.getElementById("matching-count-lbl"),
    setupMatchCount: document.getElementById("setup-match-count"),
    optShuffleQ: document.getElementById("opt-shuffle-q"),
    optShuffleOpts: document.getElementById("opt-shuffle-opts"),
    optInstantFeedback: document.getElementById("opt-instant-feedback"),
    optTimer: document.getElementById("opt-timer"),
    startQuizBtn: document.getElementById("start-quiz-btn"),

    // Arena
    qCounter: document.getElementById("q-counter"),
    qCategory: document.getElementById("q-category"),
    qSourceBadge: document.getElementById("q-source-badge"),
    qDifficultyBadge: document.getElementById("q-difficulty-badge"),
    timerPill: document.getElementById("timer-pill"),
    timerSec: document.getElementById("timer-sec"),
    liveScore: document.getElementById("live-score"),
    liveStreak: document.getElementById("live-streak"),
    bookmarkBtn: document.getElementById("bookmark-btn"),
    quitQuizBtn: document.getElementById("quit-quiz-btn"),
    quizProgressBar: document.getElementById("quiz-progress-bar"),
    questionMetaLine: document.getElementById("question-meta-line"),
    toggleSummaryBtn: document.getElementById("toggle-summary-btn"),
    questionSummaryBox: document.getElementById("question-summary-box"),
    questionText: document.getElementById("question-text"),
    questionImageWrap: document.getElementById("question-image-wrap"),
    questionImage: document.getElementById("question-image"),
    questionImageCaption: document.getElementById("question-image-caption"),
    optionsList: document.getElementById("options-list"),
    explanationBox: document.getElementById("explanation-box"),
    explanationStatus: document.getElementById("explanation-status"),
    explanationText: document.getElementById("explanation-text"),
    explanationSummary: document.getElementById("explanation-summary"),
    explanationImageWrap: document.getElementById("explanation-image-wrap"),
    explanationImage: document.getElementById("explanation-image"),
    explanationImageCaption: document.getElementById("explanation-image-caption"),
    prevQBtn: document.getElementById("prev-q-btn"),
    nextQBtn: document.getElementById("next-q-btn"),

    // Result
    resultRing: document.getElementById("result-ring"),
    resultPercent: document.getElementById("result-percent"),
    resultGradeBadge: document.getElementById("result-grade-badge"),
    resultHeading: document.getElementById("result-heading"),
    resultSubtext: document.getElementById("result-subtext"),
    resCorrect: document.getElementById("res-correct"),
    resWrong: document.getElementById("res-wrong"),
    resSkipped: document.getElementById("res-skipped"),
    resStreak: document.getElementById("res-streak"),
    resTime: document.getElementById("res-time"),
    retryMistakesBtn: document.getElementById("retry-mistakes-btn"),
    newQuizBtn: document.getElementById("new-quiz-btn"),
    reviewFilterBtns: document.querySelectorAll("[data-review-filter]"),
    reviewList: document.getElementById("review-list"),

    // Study
    studySearch: document.getElementById("study-search"),
    studyCategory: document.getElementById("study-category"),
    studySource: document.getElementById("study-source"),
    studyDifficulty: document.getElementById("study-difficulty"),
    studyModeBtns: document.querySelectorAll("[data-study-mode]"),
    flashcardStage: document.getElementById("flashcard-stage"),
    studyListStage: document.getElementById("study-list-stage"),
    fcCounter: document.getElementById("fc-counter"),
    fcCat: document.getElementById("fc-cat"),
    fcSrc: document.getElementById("fc-src"),
    fcDiff: document.getElementById("fc-diff"),
    fcBookmark: document.getElementById("fc-bookmark"),
    flashcardBox: document.getElementById("flashcard-box"),
    fcLesson: document.getElementById("fc-lesson"),
    fcQuestion: document.getElementById("fc-question"),
    fcImageWrap: document.getElementById("fc-image-wrap"),
    fcImage: document.getElementById("fc-image"),
    fcImageCaption: document.getElementById("fc-image-caption"),
    fcAnswerPanel: document.getElementById("fc-answer-panel"),
    fcAnswer: document.getElementById("fc-answer"),
    fcExplanation: document.getElementById("fc-explanation"),
    fcLessonSummary: document.getElementById("fc-lesson-summary"),
    fcAnswerImageWrap: document.getElementById("fc-answer-image-wrap"),
    fcAnswerImage: document.getElementById("fc-answer-image"),
    fcAnswerImageCaption: document.getElementById("fc-answer-image-caption"),
    fcPrev: document.getElementById("fc-prev"),
    fcFlip: document.getElementById("fc-flip"),
    fcNext: document.getElementById("fc-next"),
    listCountLbl: document.getElementById("list-count-lbl"),
    toggleAllAnswersBtn: document.getElementById("toggle-all-answers-btn"),
    studyListContainer: document.getElementById("study-list-container"),

    // Lightbox
    imgLightbox: document.getElementById("img-lightbox"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxClose: document.getElementById("lightbox-close"),

    // Stats
    stAttempted: document.getElementById("st-attempted"),
    stAccuracy: document.getElementById("st-accuracy"),
    stBookmarks: document.getElementById("st-bookmarks"),
    stMistakes: document.getElementById("st-mistakes"),
    practiceMistakesBtn: document.getElementById("practice-mistakes-btn"),
    practiceBookmarksBtn: document.getElementById("practice-bookmarks-btn"),
    resetProgressBtn: document.getElementById("reset-progress-btn"),
    categoryStatsBars: document.getElementById("category-stats-bars"),
    mistakesList: document.getElementById("mistakes-list"),
    bookmarksList: document.getElementById("bookmarks-list"),
    clearMistakesBtn: document.getElementById("clear-mistakes-btn"),
    clearBookmarksBtn: document.getElementById("clear-bookmarks-btn")
  };

  // Theme
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    els.themeIcon.textContent = state.theme === "dark" ? "☀️" : "🌙";
  }

  els.themeToggle.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  // View Switching
  function switchView(viewName) {
    els.navTabs.forEach((t) => {
      t.classList.toggle("active", t.dataset.view === viewName);
    });
    Object.entries(els.views).forEach(([key, section]) => {
      section.classList.toggle("hidden", key !== viewName);
      section.classList.toggle("active", key === viewName);
    });
    if (viewName === "study") {
      renderStudy();
    } else if (viewName === "stats") {
      renderStats();
    } else if (viewName === "quiz" && !quiz) {
      updateSetupCounts();
    }
  }

  els.navTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchView(tab.dataset.view));
  });

  // Filtering helpers
  function getQuestionsBySource(source) {
    if (source === "mcq") return ALL_QUESTIONS.filter((q) => q.source === "mcq");
    if (source === "textbook") return ALL_QUESTIONS.filter((q) => q.source === "textbook");
    if (source === "oneliner") return ALL_QUESTIONS.filter((q) => q.source === "oneliner");
    if (source === "mistakes") {
      const set = new Set(state.mistakeIds);
      return ALL_QUESTIONS.filter((q) => set.has(q.id));
    }
    if (source === "bookmarks") {
      const set = new Set(state.bookmarkIds);
      return ALL_QUESTIONS.filter((q) => set.has(q.id));
    }
    return ALL_QUESTIONS;
  }

  function getFilteredQuizPool(ignoreDifficulty) {
    let base = getQuestionsBySource(setupState.source);
    if (setupState.category !== "all") {
      base = base.filter((q) => q.category === setupState.category);
    }
    if (!ignoreDifficulty && setupState.difficulty !== "all") {
      base = base.filter((q) => (q.difficulty || "medium") === setupState.difficulty);
    }
    return base;
  }

  function applyDifficultyBadge(el, difficulty) {
    if (!el) return;
    const d = difficulty || "";
    el.classList.remove("is-easy", "is-medium", "is-hard", "hidden");
    if (!d) {
      el.classList.add("hidden");
      return;
    }
    el.textContent = d.charAt(0).toUpperCase() + d.slice(1);
    el.classList.add(`is-${d}`);
  }

  function getAllCategories() {
    const counts = new Map();
    ALL_QUESTIONS.forEach((q) => {
      counts.set(q.category, (counts.get(q.category) || 0) + 1);
    });
    return Array.from(counts.entries());
  }

  function updateHeaderBadges() {
    els.headerTotal.textContent = ALL_QUESTIONS.length;
    els.headerSubTotal.textContent = ALL_QUESTIONS.length;
    els.headerMastered.textContent = state.masteredIds.length;
    const mCount = state.mistakeIds.length;
    els.mistakesBadge.textContent = mCount;
    els.mistakesBadge.classList.toggle("hidden", mCount === 0);
  }

  function renderCategoryChips() {
    const sourcePool = getQuestionsBySource(setupState.source);
    const catCounts = new Map();
    sourcePool.forEach((q) => {
      catCounts.set(q.category, (catCounts.get(q.category) || 0) + 1);
    });

    if (setupState.category !== "all" && !catCounts.has(setupState.category)) {
      setupState.category = "all";
    }

    const chips = [
      { key: "all", label: `All Chapters (${sourcePool.length})` },
      ...Array.from(catCounts.entries()).map(([cat, count]) => ({
        key: cat,
        label: `${cat} (${count})`
      }))
    ];

    els.categoryChips.innerHTML = chips
      .map(
        (c) =>
          `<button type="button" class="chip-btn ${setupState.category === c.key ? "active" : ""}" data-cat="${escapeHtml(c.key)}">${escapeHtml(c.label)}</button>`
      )
      .join("");

    els.categoryChips.querySelectorAll(".chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setupState.category = btn.dataset.cat;
        renderCategoryChips();
        updateMatchingCount();
      });
    });
  }

  function updateMatchingCount() {
    const basePool = getFilteredQuizPool(true);
    let easy = 0;
    let medium = 0;
    let hard = 0;
    basePool.forEach((q) => {
      const d = q.difficulty || "medium";
      if (d === "easy") easy += 1;
      else if (d === "hard") hard += 1;
      else medium += 1;
    });
    els.diffCountAll.textContent = basePool.length;
    els.diffCountEasy.textContent = easy;
    els.diffCountMedium.textContent = medium;
    els.diffCountHard.textContent = hard;
    els.difficultyButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.diff === setupState.difficulty);
    });

    const pool = getFilteredQuizPool();
    els.matchingCountLbl.textContent = pool.length;
    els.setupMatchCount.textContent = pool.length;
    els.startQuizBtn.disabled = pool.length === 0;
  }

  function updateSetupCounts() {
    const mcqLen = ALL_QUESTIONS.filter((q) => q.source === "mcq").length;
    const tbLen = ALL_QUESTIONS.filter((q) => q.source === "textbook").length;
    const olLen = ALL_QUESTIONS.filter((q) => q.source === "oneliner").length;

    els.statTotalCount.textContent = ALL_QUESTIONS.length;
    els.statMcqCount.textContent = mcqLen;
    els.statTextbookCount.textContent = tbLen;
    els.statOlCount.textContent = olLen;

    els.srcCountAll.textContent = `${ALL_QUESTIONS.length} items`;
    els.srcCountMcq.textContent = `${mcqLen} items`;
    els.srcCountTextbook.textContent = `${tbLen} items`;
    els.srcCountOneliner.textContent = `${olLen} items`;
    els.srcCountMistakes.textContent = `${state.mistakeIds.length} items`;
    els.srcCountBookmarks.textContent = `${state.bookmarkIds.length} items`;

    els.sourceButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.source === setupState.source);
    });

    renderCategoryChips();
    updateMatchingCount();
    updateHeaderBadges();
  }

  els.sourceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setupState.source = btn.dataset.source;
      updateSetupCounts();
    });
  });

  els.difficultyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setupState.difficulty = btn.dataset.diff;
      updateMatchingCount();
    });
  });

  els.countButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setupState.count = btn.dataset.count;
      els.countButtons.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  // Bookmark helper
  function isBookmarked(id) {
    return state.bookmarkIds.includes(id);
  }

  function toggleBookmark(id) {
    const idx = state.bookmarkIds.indexOf(id);
    if (idx >= 0) {
      state.bookmarkIds.splice(idx, 1);
    } else {
      state.bookmarkIds.push(id);
    }
    saveState();
    updateSetupCounts();
  }

  // ==================== QUIZ ENGINE ====================
  function prepareSessionItems(pool, shuffleQ, shuffleOpts, limit) {
    let list = shuffleQ ? shuffleArray(pool) : pool.slice();
    if (limit !== "all") {
      const n = Number(limit);
      if (n > 0 && list.length > n) list = list.slice(0, n);
    }

    return list.map((q) => {
      const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answerIndex }));
      const finalOpts = shuffleOpts ? shuffleArray(indexed) : indexed;
      const correctIdx = finalOpts.findIndex((o) => o.isCorrect);
      return {
        q,
        options: finalOpts.map((o) => o.text),
        correctIdx,
        selectedIdx: null,
        timedOut: false
      };
    });
  }

  function startQuizWithPool(pool, customCount) {
    if (!pool.length) return;
    const items = prepareSessionItems(
      pool,
      els.optShuffleQ.checked,
      els.optShuffleOpts.checked,
      customCount || setupState.count
    );

    quiz = {
      items,
      index: 0,
      instantFeedback: els.optInstantFeedback.checked,
      useTimer: els.optTimer.checked,
      timerHandle: null,
      secondsLeft: 30,
      startedAt: Date.now(),
      streak: 0,
      bestStreak: 0
    };

    els.quizSetup.classList.add("hidden");
    els.quizResult.classList.add("hidden");
    els.quizArena.classList.remove("hidden");

    renderQuizQuestion();
  }

  els.startQuizBtn.addEventListener("click", () => {
    startQuizWithPool(getFilteredQuizPool());
  });

  function clearQuizTimer() {
    if (quiz && quiz.timerHandle) {
      clearInterval(quiz.timerHandle);
      quiz.timerHandle = null;
    }
  }

  function startQuestionTimer() {
    clearQuizTimer();
    if (!quiz || !quiz.useTimer) {
      els.timerPill.classList.add("hidden");
      return;
    }
    const item = quiz.items[quiz.index];
    if (item.selectedIdx !== null || item.timedOut) {
      els.timerPill.classList.add("hidden");
      return;
    }

    quiz.secondsLeft = 30;
    els.timerPill.classList.remove("hidden", "urgent");
    els.timerSec.textContent = quiz.secondsLeft;

    quiz.timerHandle = setInterval(() => {
      quiz.secondsLeft -= 1;
      els.timerSec.textContent = Math.max(0, quiz.secondsLeft);
      els.timerPill.classList.toggle("urgent", quiz.secondsLeft <= 7);
      if (quiz.secondsLeft <= 0) {
        clearQuizTimer();
        item.timedOut = true;
        quiz.streak = 0;
        if (quiz.instantFeedback) {
          recordAnswerStat(item.q, false);
        }
        renderQuizQuestion();
      }
    }, 1000);
  }

  function recordAnswerStat(q, isCorrect) {
    state.totalAttempts += 1;
    if (isCorrect) {
      state.totalCorrect += 1;
      if (!state.masteredIds.includes(q.id)) {
        state.masteredIds.push(q.id);
      }
      state.mistakeIds = state.mistakeIds.filter((id) => id !== q.id);
    } else {
      if (!state.mistakeIds.includes(q.id)) {
        state.mistakeIds.push(q.id);
      }
    }

    if (!state.categoryStats[q.category]) {
      state.categoryStats[q.category] = { attempts: 0, correct: 0 };
    }
    state.categoryStats[q.category].attempts += 1;
    if (isCorrect) state.categoryStats[q.category].correct += 1;

    saveState();
    updateHeaderBadges();
  }

  function getLiveScore() {
    if (!quiz) return 0;
    return quiz.items.reduce((acc, it) => acc + (it.selectedIdx === it.correctIdx ? 1 : 0), 0);
  }

  function setFigure(wrapEl, imgEl, capEl, src, caption) {
    if (src) {
      imgEl.src = src;
      imgEl.alt = caption || "Textbook diagram";
      capEl.textContent = caption || "";
      capEl.classList.toggle("hidden", !caption);
      wrapEl.classList.remove("hidden");
    } else {
      imgEl.removeAttribute("src");
      imgEl.alt = "";
      capEl.textContent = "";
      wrapEl.classList.add("hidden");
    }
  }

  function openLightbox(src, caption) {
    if (!src) return;
    els.lightboxImg.src = src;
    els.lightboxImg.alt = caption || "Enlarged image";
    els.lightboxCaption.textContent = caption || "";
    els.lightboxCaption.classList.toggle("hidden", !caption);
    els.imgLightbox.classList.remove("hidden");
  }

  function closeLightbox() {
    els.imgLightbox.classList.add("hidden");
    els.lightboxImg.removeAttribute("src");
  }

  els.lightboxClose.addEventListener("click", closeLightbox);
  els.imgLightbox.addEventListener("click", (e) => {
    if (e.target === els.imgLightbox) closeLightbox();
  });

  // Delegate zoom click on any quiz/flashcard/study figure image
  document.addEventListener("click", (e) => {
    const img = e.target && e.target.closest ? e.target.closest(".quiz-image-figure img") : null;
    if (!img) return;
    e.stopPropagation();
    const fig = img.closest("figure");
    const cap = fig ? fig.querySelector("figcaption") : null;
    openLightbox(img.src, cap ? cap.textContent : img.alt);
  });

  els.toggleSummaryBtn.addEventListener("click", () => {
    const isHidden = els.questionSummaryBox.classList.toggle("hidden");
    els.toggleSummaryBtn.setAttribute("aria-expanded", String(!isHidden));
    els.toggleSummaryBtn.textContent = isHidden ? "💡 Lesson Summary" : "Hide Summary";
  });

  function renderQuizQuestion() {
    if (!quiz) return;
    const total = quiz.items.length;
    const item = quiz.items[quiz.index];
    const q = item.q;
    const answered = item.selectedIdx !== null || item.timedOut;
    const reveal = quiz.instantFeedback && answered;

    els.qCounter.textContent = `Question ${quiz.index + 1} / ${total}`;
    els.qCategory.textContent = q.category;
    els.qSourceBadge.textContent = getSourceLabel(q);
    els.qSourceBadge.classList.toggle("is-textbook", q.source === "textbook");
    applyDifficultyBadge(els.qDifficultyBadge, q.difficulty);
    els.liveScore.textContent = getLiveScore();
    els.liveStreak.textContent = quiz.streak;
    els.quizProgressBar.style.width = `${((quiz.index + 1) / total) * 100}%`;

    const bookmarked = isBookmarked(q.id);
    els.bookmarkBtn.textContent = bookmarked ? "★" : "☆";
    els.bookmarkBtn.classList.toggle("bookmarked", bookmarked);

    const lessonInfo = q.lesson || q.subCategory || "";
    els.questionMetaLine.textContent = lessonInfo ? `Topic: ${lessonInfo}` : "";
    els.questionMetaLine.classList.toggle("hidden", !lessonInfo);

    const hasSummary = Boolean(q.lessonSummary);
    els.toggleSummaryBtn.classList.toggle("hidden", !hasSummary);
    els.questionSummaryBox.textContent = q.lessonSummary || "";
    els.questionSummaryBox.classList.add("hidden");
    els.toggleSummaryBtn.setAttribute("aria-expanded", "false");
    els.toggleSummaryBtn.textContent = "💡 Lesson Summary";

    els.questionText.textContent = q.question;
    setFigure(
      els.questionImageWrap,
      els.questionImage,
      els.questionImageCaption,
      q.image,
      q.imageCaption
    );

    els.optionsList.innerHTML = item.options
      .map((optText, i) => {
        let cls = "option-btn";
        if (reveal) {
          if (i === item.correctIdx) cls += " correct";
          else if (i === item.selectedIdx) cls += " wrong";
        } else if (i === item.selectedIdx) {
          cls += " selected";
        }
        const disabled = reveal ? "disabled" : "";
        return `
          <button type="button" class="${cls}" data-idx="${i}" ${disabled}>
            <span class="option-letter">${OPTION_LETTERS[i] || i + 1}</span>
            <span>${escapeHtml(optText)}</span>
          </button>
        `;
      })
      .join("");

    els.optionsList.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectOption(Number(btn.dataset.idx)));
    });

    if (reveal) {
      const isRight = item.selectedIdx === item.correctIdx;
      els.explanationBox.classList.remove("hidden", "is-correct", "is-wrong");
      els.explanationBox.classList.add(isRight ? "is-correct" : "is-wrong");
      els.explanationStatus.textContent = item.timedOut
        ? "⏰ Time's up! Correct answer:"
        : isRight
          ? "✅ Correct!"
          : "❌ Incorrect!";
      const fallbackExp = `Correct answer: ${item.options[item.correctIdx]}`;
      els.explanationText.textContent = q.explanation || fallbackExp;

      if (q.lessonSummary) {
        els.explanationSummary.innerHTML = `<strong>Topic Summary (${escapeHtml(q.lesson || "")}):</strong> ${escapeHtml(q.lessonSummary)}`;
        els.explanationSummary.classList.remove("hidden");
      } else {
        els.explanationSummary.classList.add("hidden");
      }

      setFigure(
        els.explanationImageWrap,
        els.explanationImage,
        els.explanationImageCaption,
        q.answerImage,
        q.answerImageCaption
      );
    } else {
      els.explanationBox.classList.add("hidden");
      els.explanationSummary.classList.add("hidden");
      setFigure(els.explanationImageWrap, els.explanationImage, els.explanationImageCaption, null, null);
    }

    els.prevQBtn.disabled = quiz.index === 0;
    els.nextQBtn.textContent = quiz.index === total - 1 ? "View Results ✓" : "Next Question →";

    startQuestionTimer();
  }

  function selectOption(optIdx) {
    if (!quiz) return;
    const item = quiz.items[quiz.index];
    if (quiz.instantFeedback && (item.selectedIdx !== null || item.timedOut)) return;

    item.selectedIdx = optIdx;
    if (quiz.instantFeedback) {
      clearQuizTimer();
      const isRight = optIdx === item.correctIdx;
      if (isRight) {
        quiz.streak += 1;
        quiz.bestStreak = Math.max(quiz.bestStreak, quiz.streak);
      } else {
        quiz.streak = 0;
      }
      recordAnswerStat(item.q, isRight);
    }
    renderQuizQuestion();
  }

  els.bookmarkBtn.addEventListener("click", () => {
    if (!quiz) return;
    toggleBookmark(quiz.items[quiz.index].q.id);
    renderQuizQuestion();
  });

  els.prevQBtn.addEventListener("click", () => {
    if (!quiz || quiz.index === 0) return;
    clearQuizTimer();
    quiz.index -= 1;
    renderQuizQuestion();
  });

  els.nextQBtn.addEventListener("click", () => {
    if (!quiz) return;
    clearQuizTimer();
    if (quiz.index < quiz.items.length - 1) {
      quiz.index += 1;
      renderQuizQuestion();
    } else {
      finishQuiz();
    }
  });

  els.quitQuizBtn.addEventListener("click", () => {
    if (!quiz) return;
    finishQuiz();
  });

  let lastResultMistakes = [];

  function formatDuration(sec) {
    if (sec < 60) return `${sec}s`;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s}s`;
  }

  function finishQuiz() {
    clearQuizTimer();
    if (!quiz) return;

    // If exam mode (not instant feedback), calculate streak & record stats at finish
    if (!quiz.instantFeedback) {
      let runningStreak = 0;
      let maxStreak = 0;
      quiz.items.forEach((it) => {
        if (it.selectedIdx !== null || it.timedOut) {
          const ok = it.selectedIdx === it.correctIdx;
          if (ok) {
            runningStreak += 1;
            maxStreak = Math.max(maxStreak, runningStreak);
          } else {
            runningStreak = 0;
          }
          recordAnswerStat(it.q, ok);
        }
      });
      quiz.bestStreak = maxStreak;
    }

    const total = quiz.items.length;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    lastResultMistakes = [];

    quiz.items.forEach((it) => {
      if (it.selectedIdx === null && !it.timedOut) {
        skipped += 1;
      } else if (it.selectedIdx === it.correctIdx) {
        correct += 1;
      } else {
        wrong += 1;
        lastResultMistakes.push(it.q);
      }
    });

    const elapsedSec = Math.max(1, Math.round((Date.now() - quiz.startedAt) / 1000));
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    els.quizArena.classList.add("hidden");
    els.quizResult.classList.remove("hidden");

    els.resultRing.style.setProperty("--pct", `${pct}%`);
    els.resultPercent.textContent = `${pct}%`;

    let badge = "Good effort!";
    if (pct >= 90) badge = "Outstanding! 🌟";
    else if (pct >= 75) badge = "Excellent! 👏";
    else if (pct >= 50) badge = "Good Job 👍";
    else badge = "Keep Practicing 💪";

    els.resultGradeBadge.textContent = badge;
    els.resultSubtext.textContent = `You answered ${correct} out of ${total} questions correctly.`;
    els.resCorrect.textContent = correct;
    els.resWrong.textContent = wrong;
    els.resSkipped.textContent = skipped;
    els.resStreak.textContent = quiz.bestStreak;
    els.resTime.textContent = formatDuration(elapsedSec);

    els.retryMistakesBtn.classList.toggle("hidden", lastResultMistakes.length === 0);

    const finishedItems = quiz.items.slice();
    quiz = null;

    renderReviewList(finishedItems, "all");
    els.reviewFilterBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.reviewFilter === "all");
      btn.onclick = () => {
        els.reviewFilterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        renderReviewList(finishedItems, btn.dataset.reviewFilter);
      };
    });
  }

  function renderReviewList(items, filter) {
    const filtered = items.filter((it) => {
      if (filter === "wrong") return it.selectedIdx !== it.correctIdx;
      return true;
    });

    if (!filtered.length) {
      els.reviewList.innerHTML = `<p class="muted">No missed questions! Great job!</p>`;
      return;
    }

    els.reviewList.innerHTML = filtered
      .map((it, idx) => {
        const isOk = it.selectedIdx === it.correctIdx;
        const userAns = it.selectedIdx !== null
          ? it.options[it.selectedIdx]
          : it.timedOut
            ? "Time's up"
            : "Skipped";
        const rightAns = it.options[it.correctIdx];
        const imgSrc = it.q.image || it.q.answerImage;
        const imgCap = it.q.image ? it.q.imageCaption : it.q.answerImageCaption;
        return `
          <div class="review-item ${isOk ? "ok" : "bad"}">
            ${it.q.lesson ? `<div class="question-lesson" style="margin-bottom:6px">Topic: ${escapeHtml(it.q.lesson)}</div>` : ""}
            <div class="review-q">${idx + 1}. ${escapeHtml(it.q.question)}</div>
            <div class="review-meta">
              <span>Your answer: <strong style="color:${isOk ? "var(--correct)" : "var(--wrong)"}">${escapeHtml(userAns)}</strong></span>
              <span>Correct answer: <strong style="color:var(--correct)">${escapeHtml(rightAns)}</strong></span>
            </div>
            ${it.q.explanation ? `<p class="review-exp">${escapeHtml(it.q.explanation)}</p>` : ""}
            ${it.q.lessonSummary ? `<p class="study-list-meta-summary"><strong>Topic summary:</strong> ${escapeHtml(it.q.lessonSummary)}</p>` : ""}
            ${imgSrc ? `<figure class="quiz-image-figure is-exp"><img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(imgCap || "Textbook diagram")}" />${imgCap ? `<figcaption>${escapeHtml(imgCap)}</figcaption>` : ""}</figure>` : ""}
          </div>
        `;
      })
      .join("");
  }

  els.retryMistakesBtn.addEventListener("click", () => {
    if (lastResultMistakes.length) {
      startQuizWithPool(lastResultMistakes, "all");
    }
  });

  els.newQuizBtn.addEventListener("click", () => {
    els.quizResult.classList.add("hidden");
    els.quizSetup.classList.remove("hidden");
    updateSetupCounts();
  });

  // Keyboard shortcuts for lightbox, active quiz & flashcards
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.imgLightbox.classList.contains("hidden")) {
      closeLightbox();
      return;
    }
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    // Active quiz shortcuts
    if (quiz && !els.views.quiz.classList.contains("hidden")) {
      const keyLower = e.key.toLowerCase();
      if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < quiz.items[quiz.index].options.length) selectOption(idx);
      } else if (["a", "b", "c", "d"].includes(keyLower) && !e.ctrlKey && !e.metaKey) {
        if (keyLower === "b" && (e.shiftKey || quiz.items[quiz.index].selectedIdx !== null)) {
          // Shift+B or B after answering bookmarks
          els.bookmarkBtn.click();
        } else {
          const idx = ["a", "b", "c", "d"].indexOf(keyLower);
          if (idx < quiz.items[quiz.index].options.length) selectOption(idx);
        }
      } else if (e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        els.nextQBtn.click();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        els.prevQBtn.click();
      }
      return;
    }

    // Flashcard shortcuts
    if (!els.views.study.classList.contains("hidden") && studyState.mode === "flashcard") {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        els.fcNext.click();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        els.fcPrev.click();
      } else if (e.key === "b" || e.key === "B") {
        els.fcBookmark.click();
      } else if (e.key === " " && e.target === document.body) {
        e.preventDefault();
        flipFlashcard();
      }
    }
  });

  // ==================== STUDY & FLASHCARDS ====================
  function populateStudyCategories() {
    const cats = getAllCategories();
    els.studyCategory.innerHTML =
      `<option value="all">All Chapters (${ALL_QUESTIONS.length})</option>` +
      cats.map(([c, n]) => `<option value="${escapeHtml(c)}">${escapeHtml(c)} (${n})</option>`).join("");
  }

  function getStudyFiltered() {
    const qText = studyState.search.trim().toLowerCase();
    return ALL_QUESTIONS.filter((item) => {
      if (studyState.source !== "all" && item.source !== studyState.source) return false;
      if (studyState.category !== "all" && item.category !== studyState.category) return false;
      if (studyState.difficulty !== "all" && (item.difficulty || "medium") !== studyState.difficulty) return false;
      if (qText) {
        const ansText = item.answer || item.options[item.answerIndex] || "";
        const hay = `${item.question} ${ansText} ${item.explanation || ""} ${item.lesson || ""} ${item.lessonSummary || ""} ${item.subCategory || ""}`.toLowerCase();
        if (!hay.includes(qText)) return false;
      }
      return true;
    });
  }

  function renderStudy() {
    const list = getStudyFiltered();
    els.flashcardStage.classList.toggle("hidden", studyState.mode !== "flashcard");
    els.studyListStage.classList.toggle("hidden", studyState.mode !== "list");

    if (studyState.mode === "flashcard") {
      if (!list.length) {
        els.fcCounter.textContent = "0 / 0";
        els.fcCat.textContent = "No match";
        els.fcSrc.textContent = "—";
        els.fcSrc.classList.remove("is-textbook");
        els.fcQuestion.textContent = "No questions match your search and filter criteria.";
        els.fcAnswerPanel.classList.add("hidden");
        return;
      }
      if (studyState.fcIndex >= list.length) studyState.fcIndex = 0;
      if (studyState.fcIndex < 0) studyState.fcIndex = list.length - 1;

      const card = list[studyState.fcIndex];
      els.fcCounter.textContent = `Card ${studyState.fcIndex + 1} / ${list.length}`;
      els.fcCat.textContent = card.category;
      els.fcSrc.textContent = getSourceLabel(card);
      els.fcSrc.classList.toggle("is-textbook", card.source === "textbook");
      applyDifficultyBadge(els.fcDiff, card.difficulty);

      const bm = isBookmarked(card.id);
      els.fcBookmark.textContent = bm ? "★" : "☆";
      els.fcBookmark.classList.toggle("bookmarked", bm);

      els.fcLesson.textContent = card.lesson ? `Topic: ${card.lesson}` : "";
      els.fcLesson.classList.toggle("hidden", !card.lesson);
      els.fcQuestion.textContent = card.question;
      setFigure(els.fcImageWrap, els.fcImage, els.fcImageCaption, card.image, card.imageCaption);

      const answerStr = card.answer || card.options[card.answerIndex];
      els.fcAnswer.textContent = answerStr;
      els.fcExplanation.textContent = card.explanation || "";
      if (card.lessonSummary) {
        els.fcLessonSummary.innerHTML = `<strong>Topic Summary:</strong> ${escapeHtml(card.lessonSummary)}`;
        els.fcLessonSummary.classList.remove("hidden");
      } else {
        els.fcLessonSummary.classList.add("hidden");
      }
      setFigure(els.fcAnswerImageWrap, els.fcAnswerImage, els.fcAnswerImageCaption, card.answerImage, card.answerImageCaption);
      els.fcAnswerPanel.classList.toggle("hidden", !studyState.fcRevealed);
    } else {
      els.listCountLbl.textContent = `Showing ${list.length} question${list.length === 1 ? "" : "s"}`;
      els.toggleAllAnswersBtn.textContent = studyState.showAllListAnswers ? "Hide All Answers" : "Show All Answers";

      if (!list.length) {
        els.studyListContainer.innerHTML = `<div class="card"><p class="muted">No questions found.</p></div>`;
        return;
      }

      els.studyListContainer.innerHTML = list
        .map((item, idx) => {
          const ansStr = item.answer || item.options[item.answerIndex];
          const hiddenCls = studyState.showAllListAnswers ? "" : "hidden";
          const tbCls = item.source === "textbook" ? "is-textbook" : "";
          const ansImg = item.answerImage;
          const ansCap = item.answerImageCaption;
          return `
            <div class="study-list-item">
              <div class="study-list-top">
                <div>
                  <div class="study-list-badges">
                    <span class="cat-badge">${escapeHtml(item.category)}</span>
                    <span class="source-badge ${tbCls}">${escapeHtml(getSourceLabel(item))}</span>
                    ${item.difficulty ? `<span class="diff-badge is-${escapeHtml(item.difficulty)}">${escapeHtml(item.difficulty)}</span>` : ""}
                    ${item.lesson ? `<span class="question-lesson">${escapeHtml(item.lesson)}</span>` : ""}
                  </div>
                  <p class="study-list-q">${idx + 1}. ${escapeHtml(item.question)}</p>
                  ${item.image ? `<figure class="quiz-image-figure"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.imageCaption || "Textbook diagram")}" />${item.imageCaption ? `<figcaption>${escapeHtml(item.imageCaption)}</figcaption>` : ""}</figure>` : ""}
                </div>
                <button type="button" class="secondary-btn toggle-item-ans">Answer</button>
              </div>
              <div class="study-list-ans ${hiddenCls}">
                <div>Answer: <strong>${escapeHtml(ansStr)}</strong></div>
                ${item.explanation ? `<p class="review-exp">${escapeHtml(item.explanation)}</p>` : ""}
                ${item.lessonSummary ? `<p class="study-list-meta-summary"><strong>Topic summary:</strong> ${escapeHtml(item.lessonSummary)}</p>` : ""}
                ${ansImg ? `<figure class="quiz-image-figure is-exp"><img src="${escapeHtml(ansImg)}" alt="${escapeHtml(ansCap || "Textbook diagram")}" />${ansCap ? `<figcaption>${escapeHtml(ansCap)}</figcaption>` : ""}</figure>` : ""}
              </div>
            </div>
          `;
        })
        .join("");

      els.studyListContainer.querySelectorAll(".toggle-item-ans").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ansBox = btn.closest(".study-list-item").querySelector(".study-list-ans");
          ansBox.classList.toggle("hidden");
        });
      });
    }
  }

  els.studySearch.addEventListener("input", () => {
    studyState.search = els.studySearch.value;
    studyState.fcIndex = 0;
    studyState.fcRevealed = false;
    renderStudy();
  });

  els.studyCategory.addEventListener("change", () => {
    studyState.category = els.studyCategory.value;
    studyState.fcIndex = 0;
    studyState.fcRevealed = false;
    renderStudy();
  });

  els.studySource.addEventListener("change", () => {
    studyState.source = els.studySource.value;
    studyState.fcIndex = 0;
    studyState.fcRevealed = false;
    renderStudy();
  });

  els.studyDifficulty.addEventListener("change", () => {
    studyState.difficulty = els.studyDifficulty.value;
    studyState.fcIndex = 0;
    studyState.fcRevealed = false;
    renderStudy();
  });

  els.studyModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      studyState.mode = btn.dataset.studyMode;
      els.studyModeBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderStudy();
    });
  });

  function flipFlashcard() {
    studyState.fcRevealed = !studyState.fcRevealed;
    renderStudy();
  }

  els.flashcardBox.addEventListener("click", flipFlashcard);
  els.fcFlip.addEventListener("click", flipFlashcard);
  els.flashcardBox.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      flipFlashcard();
    }
  });

  els.fcPrev.addEventListener("click", () => {
    studyState.fcIndex -= 1;
    studyState.fcRevealed = false;
    renderStudy();
  });

  els.fcNext.addEventListener("click", () => {
    studyState.fcIndex += 1;
    studyState.fcRevealed = false;
    renderStudy();
  });

  els.fcBookmark.addEventListener("click", () => {
    const list = getStudyFiltered();
    if (!list.length) return;
    toggleBookmark(list[studyState.fcIndex].id);
    renderStudy();
  });

  els.toggleAllAnswersBtn.addEventListener("click", () => {
    studyState.showAllListAnswers = !studyState.showAllListAnswers;
    renderStudy();
  });

  // ==================== STATS & SAVED ====================
  function renderStats() {
    const acc = state.totalAttempts > 0 ? Math.round((state.totalCorrect / state.totalAttempts) * 100) : 0;
    els.stAttempted.textContent = state.totalAttempts;
    els.stAccuracy.textContent = `${acc}%`;
    els.stBookmarks.textContent = state.bookmarkIds.length;
    els.stMistakes.textContent = state.mistakeIds.length;

    els.practiceMistakesBtn.disabled = state.mistakeIds.length === 0;
    els.practiceBookmarksBtn.disabled = state.bookmarkIds.length === 0;

    const cats = getAllCategories();
    els.categoryStatsBars.innerHTML = cats
      .map(([cat, total]) => {
        const st = state.categoryStats[cat] || { attempts: 0, correct: 0 };
        const pct = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : 0;
        const sub = st.attempts > 0 ? `${pct}% (${st.correct}/${st.attempts})` : `${total} Qs`;
        return `
          <div class="cat-bar-row">
            <div class="cat-bar-head">
              <span>${escapeHtml(cat)}</span>
              <span class="muted">${sub}</span>
            </div>
            <div class="cat-bar-track">
              <div class="cat-bar-fill" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    renderSavedList(els.mistakesList, state.mistakeIds, "No missed questions saved yet.");
    renderSavedList(els.bookmarksList, state.bookmarkIds, "No questions bookmarked yet.");
  }

  function renderSavedList(container, ids, emptyMsg) {
    if (!ids.length) {
      container.innerHTML = `<p class="muted">${emptyMsg}</p>`;
      return;
    }
    container.innerHTML = ids
      .map((id) => QUESTION_MAP.get(id))
      .filter(Boolean)
      .map((q) => {
        const ans = q.answer || q.options[q.answerIndex];
        return `
          <div class="saved-item">
            <div class="saved-item-q">${escapeHtml(q.question)}</div>
            <div class="saved-item-a">Answer: ${escapeHtml(ans)}</div>
          </div>
        `;
      })
      .join("");
  }

  els.practiceMistakesBtn.addEventListener("click", () => {
    const pool = getQuestionsBySource("mistakes");
    if (!pool.length) return;
    switchView("quiz");
    startQuizWithPool(pool, "all");
  });

  els.practiceBookmarksBtn.addEventListener("click", () => {
    const pool = getQuestionsBySource("bookmarks");
    if (!pool.length) return;
    switchView("quiz");
    startQuizWithPool(pool, "all");
  });

  els.clearMistakesBtn.addEventListener("click", () => {
    state.mistakeIds = [];
    saveState();
    updateSetupCounts();
    renderStats();
  });

  els.clearBookmarksBtn.addEventListener("click", () => {
    state.bookmarkIds = [];
    saveState();
    updateSetupCounts();
    renderStats();
  });

  els.resetProgressBtn.addEventListener("click", () => {
    if (!confirm("Are you sure you want to reset all practice history, mistakes, and bookmarks?")) return;
    const theme = state.theme;
    state = {
      theme,
      masteredIds: [],
      mistakeIds: [],
      bookmarkIds: [],
      totalAttempts: 0,
      totalCorrect: 0,
      categoryStats: {}
    };
    saveState();
    updateSetupCounts();
    renderStats();
  });

  // Init
  applyTheme();
  populateStudyCategories();
  updateSetupCounts();
})();
