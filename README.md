# FILLIX
 
**Student profile, documents and scholarship applications in one place. The long-term goal is AI-powered form filling: upload your documents, and FILLIX fills the form and flags what needs attention.**
 
Live site: https://akhilkumartelugu.github.io/fillix/
 
Built by **Team Catalyst Crew**, CMREC, Kandlakoya, Hyderabad.
 
> **Status: front-end prototype.** The profile, document library, scholarship and exam browsing, application tracker and image converter all work. The AI/OCR extraction that reads documents and fills forms is **not built yet**. Nothing is read from your documents today.
 
## The problem
 
Scholarship, government, insurance and job forms are confusing and slow. People already have the answers in their ID cards, certificates, payslips and scanned PDFs, but still copy each detail into the form by hand. This wastes time and causes avoidable mistakes, especially for students, first-time applicants and people less comfortable with digital forms.
 
## Our solution
 
FILLIX is designed to use **AI, OCR and document processing** to read a user's documents, match the details to the right form fields, and highlight anything missing or possibly wrong. The user always reviews the result and submits the form themselves.
 
**Example: a student scholarship application.** Upload an ID, marksheet, income certificate and bank document. FILLIX extracts the details, fills the form and highlights problems, such as a name spelled differently on two documents.
 
Today, the prototype covers the parts around that workflow: a reusable student profile, a document checklist, scholarship and exam discovery, and an application tracker. The extraction step is next.
 
## How it will work (target workflow)
 
1. **Upload:** add documents as photos or PDFs.
2. **Extract:** OCR and AI pick out names, dates, addresses, marks, income and bank details.
3. **Fill and check:** details are matched to form fields; missing or inconsistent values are highlighted.
4. **Review and submit:** the user confirms everything.
 
## How to use it today
 
1. **Profile:** enter your details once. Fields are checked as you type and saved in your browser.
2. **Documents:** add files by type and tick off the checklist.
3. **Scholarships and Exams:** search, filter and save items you like.
4. **Applications:** start an application, check preliminary eligibility, see which documents are missing, copy your details to paste into the official portal, and track the status.
 
## Current features
 
### Core
- **Dashboard:** profile completion, document progress, application counts, quick actions, a suggested next step, applications by status, recently visited pages, saved items and recent activity
- **Profile:** 21 fields in 5 groups (Personal, Family, Contact and address, Education, Bank account), with format checks for mobile number, email, PIN code, income, account number, IFSC code and percentage. Indian state names autocomplete.
- **Documents:** 8 document types (Aadhaar card, SSC marksheet, Intermediate marksheet, Income certificate, Caste certificate, Bank passbook, Photograph, Signature). Accepts PDF, JPG, PNG, Word, PowerPoint and Excel files up to 2 MB. The prototype stores the file details only, not the file itself. A checklist shows what is uploaded and what is pending.
- **Scholarships:** search and filter by education level and type (Government or Private). Shows required documents and how many you already have. The four entries are **samples**, not real schemes.
- **Exams:** 19 entrance exams (JEE Main, JEE Advanced, TG EAPCET, AP EAPCET, BITSAT, VITEEE, NEET UG, CUET UG, CLAT, NATA, GATE, CAT, CUET PG, TG ICET, TG PGECET, NEET PG, GRE, UGC NET and CSIR UGC NET). Matched to the education level in your profile (Intermediate, Undergraduate or Postgraduate), with search, 8 field filters and official website links.
- **Applications:** track each application through six statuses (Draft, Ready for review, Submitted, Under verification, Approved, Rejected). Each application has a preliminary eligibility checklist (education level and income limit), your profile details with a "Copy all details" button, a required-documents list and a link to the National Scholarship Portal. Marking an application as Submitted only records your own progress.
- **Converter:** change an image (JPG, PNG or WebP, up to 30 MB) to PDF, JPG, PNG, Word, PowerPoint or Excel, with an optional target file size. It runs in the browser and nothing is uploaded. You can preview the result, download it, or add it straight to your documents.
 
### Extras
- **Settings:** dark or light theme, accent colour, text size, compact layout, focus mode (hides the sidebar) and an animations toggle
- **Data tools:** export your data as JSON or CSV, import a JSON backup, print or save any page as PDF
- **Quick actions (Ctrl+K or Cmd+K):** a command palette to jump to any page or run a command, with optional voice input
- **Keyboard shortcuts:** press `g` then `d` (Dashboard), `p` (Profile), `f` (Documents), `c` (Converter), `s` (Scholarships), `e` (Exams) or `a` (Applications). Press `?` for the guided tour.
- **Save for later:** star scholarships and exams, and find them again on the dashboard
- **Activity feed** of recent actions, and breadcrumbs on inner pages
- **Read aloud:** reads the current page using the browser's speech synthesis
- **Installable and offline-friendly:** web app manifest and a service worker, so the app shell works offline once loaded. Word, PowerPoint and Excel conversion still needs a connection the first time.
- **Accessibility and polish:** skip link, keyboard-friendly controls, screen-reader labels, reduced-motion support, phone layout, offline banner, back-to-top button, reading progress bar
- **Diagnostics:** a small local error log in Settings
 
### Code structure
- `index.html`: markup and styles
- `app.js`: data, views, profile, documents, scholarships, exams, applications and the converter
- `features.js`: settings, themes, export and import, command palette, shortcuts, tour, activity feed, save for later and offline banner
- `sw.js`: service worker for offline use
- `manifest.webmanifest` and `fillix-logo.svg`: install metadata and logo
 
## Planned features
 
- Real OCR for photos, scans and PDFs
- Automatic field extraction and form matching, with a confidence score per field
- Cross-document checks for missing or inconsistent information (for example, a name spelled differently on two documents)
- Backend, database and secure user accounts
- Reusable profile across many kinds of forms, not only scholarships
- Real scholarship data, replacing the four samples
- Exam eligibility checks using marks, subjects, age and category
- Deadline reminders
- PDF input for the converter
- Indian-language support and voice-based form filling (today, voice input and read-aloud are limited to English)
 
## Tech stack
 
| | Current | Planned |
|---|---|---|
| Front end | HTML + CSS (`index.html`), JavaScript (`app.js`, `features.js`), no framework | React |
| Storage | Browser `localStorage` | PostgreSQL, encrypted file storage |
| Back end | None | Python (FastAPI) or Node.js |
| AI | None | OCR (Tesseract or cloud) and an LLM |
| Offline | Service worker (`sw.js`) and web app manifest | |
| Libraries | JSZip, loaded on demand from a CDN (Office file output) | |
| Fonts | Bricolage Grotesque and DM Sans (Google Fonts) | |
| Browser APIs | Canvas (image conversion), Web Speech (read aloud and voice input), Service Worker | |
 
## Roadmap
 
- [x] **Phase 1, prototype:** interface, profile, documents, scholarships, exams, application tracker, converter, settings and data export, offline support
- [ ] **Phase 2, real extraction:** backend, OCR on one document type, structured output
- [ ] **Phase 3, smart checking:** cross-document validation, accuracy testing
- [ ] **Phase 4, accounts and security:** login, encrypted storage, data deletion, privacy policy
- [ ] **Phase 5, reach:** Indian languages, voice, pilot with real students
 
## Run it locally
 
No build step. Download or clone the repo and open `index.html` in a browser.
 
The service worker (offline and install support) only runs on `https` or `localhost`. To try that locally, serve the folder, for example with `python -m http.server`, and open `http://localhost:8000`.
 
## Limitations
 
- **There is no document reading yet.** No OCR or AI runs. The profile is typed in by hand.
- Data is stored only in your browser, **without encryption**. Clearing site data erases it, so export a JSON backup from Settings. On a shared computer, clear your data when you finish.
- The Documents page keeps file names, types, dates and sizes only. The files themselves are not stored.
- The four scholarships are samples, not real schemes. The eligibility check is a simple checklist (education level and income limit) and does not guarantee approval.
- Exam details are a guide. Always confirm eligibility, dates and fees on the official website. Some links, such as the GATE site, change every year.
- Converter: image input only (JPG, PNG, WebP). Word, PowerPoint and Excel files place the image on a page, slide or sheet and do not make the text editable. Hitting a very small target size can shrink the image noticeably, so check the result is still readable.
- Read aloud and voice input depend on browser support and use English (India) only.
- Do not upload or commit real ID documents or personal data.
- FILLIX will never submit a form for the user.
 
## Vision and mission
 
**Vision: making forms accessible to everyone.** Make complicated forms easy to complete, support people who struggle with technology or complicated language, and add Indian-language and voice support.
 
**Mission:** save time, reduce errors before submission, and help students, first-time applicants and less digital-savvy users.
 
## Team
 
**Catalyst Crew**
 
