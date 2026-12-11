MY COLOR BOOKS — WEBSITE UPGRADE
================================

PROJECT CONTENTS
- index.html       Main responsive website
- style.css        Website and studio styling
- app.js           PDF viewer, book navigation, drawing tools and downloads
- Six original coloring-book PDFs (kept with their original filenames)

GITHUB PAGES INSTALLATION
1. Download and extract this ZIP file.
2. Open your existing GitHub repository.
3. Upload/replace index.html, style.css and app.js in the repository ROOT.
4. Upload all six PDF files in that same ROOT folder. Keep their filenames unchanged.
5. Commit the changes to the branch/folder configured for GitHub Pages.
6. Wait for GitHub Pages to publish, then refresh your website (a hard refresh may help).

FEATURES
- Six preserved coloring-book collections and downloadable original PDFs.
- Book-style PDF preview with animated page transition, previous/next controls,
  page selector and keyboard arrow navigation.
- Upload PDF, JPG and PNG files from inside the Coloring Studio library screen.
- Upload/library controls disappear after a page is selected for editing.
- Blank A4, A5 and custom-size page creator with a selectable background color.
- Brush, pencil, marker, highlighter and eraser.
- Custom color picker, preset palette and adjustable brush size.
- Pointer input for mouse, stylus and touch screens.
- Undo, redo, clear page, zoom in/out and fit-to-screen.
- Download the combined colored page as a high-quality PNG or one-page PDF.
- No backend or paid API required. Uploaded files and artwork stay in the user's browser.

NOTES / LIMITATIONS
- PDF.js and jsPDF are loaded from cdnjs, so PDF viewing and PDF export require an
  internet connection. The included six PDFs can still be downloaded directly.
- Google Fonts are optional; the website falls back to system fonts if unavailable.
- For best performance, use PDFs under 60 MB and JPG/PNG images under 25 MB.
- This is a client-side editor. It does not save artwork to a server; users should
  download their work before leaving or refreshing the page.
- The PDF export creates a PDF containing the currently colored page. It does not
  rewrite or export the entire original multi-page book.

LOCAL TESTING
Open index.html through a local static web server (rather than file://) to test
fetch-based loading of the included PDF books. GitHub Pages serves the site over
HTTP(S), which supports this workflow.
