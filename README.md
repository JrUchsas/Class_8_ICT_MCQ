# Class 8 ICT Quiz Studio (NCTB 2026 Edition)

An interactive, static quiz and revision web app built for the **Class Eight Information and Communication Technology (English Version, Revised 2026)** textbook by NCTB, Bangladesh.

## Features

- **578 Total Questions** across Chapters 1–5:
  - **500 MCQs** (100 per chapter): **473** chapter MCQs + **27** official Textbook Sample Questions
  - **78 Key Terms, Acronyms, Quick Facts & Short Answer Q&As** (includes all 22 official Textbook Short Answer Questions, playable in both Quiz and Flashcard modes)
- **Difficulty Filtering & Badges:** Filter by **Easy (44)**, **Medium (323)**, or **Hard (211)**—including multi-statement (`i / ii / iii`), scenario-based, formula calculation, and ordering questions.
- **Named Topics & Lesson Summaries:** Every question shows its topic title (without lesson or page numbers), an expandable **`💡 Lesson Summary`** button before answering, and the summary again alongside the explanation.
- **Textbook Images & Diagrams:** 31 crisp cropped textbook diagrams, screenshots, and photos with click-to-zoom lightbox preview.
- **3 Study Modes:**
  - **Quiz Mode** — Filter by source, chapter, difficulty, and length (`10`, `20`, `30`, `50`, `100`, or `All`); optional 30-second timer, shuffle questions/options, instant feedback vs. exam mode, live streak, and post-quiz review.
  - **Flashcards & Revision** — Flip cards or browse the full searchable list (searches questions, answers, explanations, topics, and summaries).
  - **Progress & Bookmarks** — Tracks overall accuracy, chapter mastery bars, saved mistakes, and bookmarked questions in browser `localStorage` (no database required).
- **Light / Dark Mode** & **Keyboard Shortcuts:** `A–D` / `1–4` select • `Shift+B` bookmark • `Enter` / `→` next • `←` previous • `Space` flip flashcard • `Esc` close zoomed image.

## Question Breakdown

| Chapter | MCQs | Key Terms & Q&A | Total |
| --- | ---: | ---: | ---: |
| Ch 1: Importance of ICT | 100 | 16 | 116 |
| Ch 2: Computer Network | 100 | 17 | 117 |
| Ch 3: Safe & Ethical ICT | 100 | 17 | 117 |
| Ch 4: Use of Spreadsheet | 100 | 14 | 114 |
| Ch 5: Internet & Daily Life | 100 | 14 | 114 |
| **Total** | **500** | **78** | **578** |

## Project Structure

```text
├── index.html          # App layout & views
├── styles.css          # Responsive light/dark theme styling
├── app.js              # Quiz engine, flashcards, stats & lightbox
├── data/
│   ├── mcqs.js         # 500 MCQs (473 chapter + 27 textbook samples)
│   └── oneliners.js    # 78 key terms & short answer Q&As
├── assets/images/      # 31 cropped textbook diagrams & screenshots
├── start-quiz.bat      # Windows local launcher (http://localhost:8081)
├── vercel.json         # Static caching & security headers for Vercel
└── .vercelignore       # Excludes local-only files from Vercel uploads
```

## Run Locally

- **Windows:** Double-click `start-quiz.bat` (opens `http://localhost:8081`), **or**
- **Any OS:** Open `index.html` directly in your browser, or run:

```bash
python -m http.server 8081
```

## Deploy to Vercel

No database, backend, build step, or environment variables are needed. Progress is stored per browser in `localStorage`.

1. Import this repository into [Vercel](https://vercel.com).
2. Keep **Framework Preset** as `Other`, leave **Build Command** and **Output Directory** empty.
3. Click **Deploy**.
