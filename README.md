# FILLIX

**AI-powered form filling. Upload your documents, and FILLIX fills the form and flags what needs attention.**

Built by **Team Catalyst Crew**, CMREC, Kandlakoya, Hyderabad.

> **Status: front-end prototype.** The interface and the file converter work. The AI/OCR extraction is **not built yet**; the form-filling demo is simulated with sample data.

## The problem

Scholarship, government, insurance and job forms are confusing and slow. People already have the answers in their ID cards, certificates, payslips and scanned PDFs, but still copy each detail into the form by hand. This wastes time and causes avoidable mistakes, especially for students, first-time applicants and people less comfortable with digital forms.

## Our solution

FILLIX uses **AI, OCR and document processing** to read a user's documents, match the details to the right form fields, and highlight anything missing or possibly wrong. The user always reviews the result and submits the form themselves.

**Example: a student scholarship application.** Upload an ID, marksheet, income certificate and bank document. FILLIX extracts the details, fills the form and highlights problems, such as a name spelled differently on two documents.

## How it works

1. **Upload:** add documents as photos or PDFs.
2. **Extract:** OCR and AI pick out names, dates, addresses, marks, income and bank details.
3. **Fill and check:** details are matched to form fields; missing or inconsistent values are highlighted.
4. **Review and submit:** the user confirms everything.

## Current features

- Interactive demo of documents filling a scholarship form, with a name mismatch and a missing field highlighted
- Dashboard, profile and application tracker, saved in the browser (`localStorage`)
- Scholarship browsing with search and filters
- **Exams section:** 19 entrance exams (JEE, TG EAPCET, NEET, CUET, GATE, CAT, UGC NET and more), matched to the student's education level (Intermediate, Undergraduate or Postgraduate), with search, field filters and official website links
- Document list that accepts PDF, JPG, PNG, Word, PowerPoint and Excel files
- Browser-based converter: image to PDF, JPG, PNG, Word, PowerPoint or Excel, with an optional target file size
- Modular codebase: markup in `index.html`, all behavior in `app.js` (loaded with `defer`)

## Planned features

- Real OCR for photos, scans and PDFs
- Automatic field extraction and form matching, with a confidence score per field
- Cross-document checks for missing or inconsistent information
- Backend, database and secure user accounts
- Reusable profile: fill once, use across many forms
- Exam eligibility checks using marks, subjects, age and category
- Deadline reminders
- Indian-language and voice-based support

## Tech stack

| | Current | Planned |
|---|---|---|
| Front end | HTML + CSS (`index.html`), JavaScript (`app.js`) | React |
| Storage | Browser `localStorage` | PostgreSQL, encrypted file storage |
| Back end | None | Python (FastAPI) or Node.js |
| AI | None (simulated demo) | OCR (Tesseract or cloud) and an LLM |
| Libraries | JSZip (Office file output) | |

## Roadmap

- [x] **Phase 1, prototype:** interface, scholarships, exams, converter, simulated demo
- [ ] **Phase 2, real extraction:** backend, OCR on one document type, structured output
- [ ] **Phase 3, smart checking:** cross-document validation, accuracy testing
- [ ] **Phase 4, accounts and security:** login, encrypted storage, data deletion, privacy policy
- [ ] **Phase 5, reach:** Indian languages, voice, pilot with real students

## Run it locally

No build step. Download or clone the repo and open `index.html` in a browser.

## Limitations

- Extraction in the demo is **simulated**. Nothing is read from real documents yet.
- Data is stored only in your browser. Clearing site data erases it.
- Exam and scholarship details are a guide. Always confirm eligibility, dates and fees on the official website.
- Do not upload or commit real ID documents or personal data.
- FILLIX will never submit a form for the user.

## Vision and mission

**Vision: making forms accessible to everyone.** Make complicated forms easy to complete, support people who struggle with technology or complicated language, and add Indian-language and voice support.

**Mission:** save time, reduce errors before submission, and help students, first-time applicants and less digital-savvy users.

## Team

**Catalyst Crew**
