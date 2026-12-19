# Dhruvi Nonghanvadra | Portfolio

A responsive, four-page personal portfolio for a Software Engineer. The site includes a profile photo editor, light and dark themes, animated backgrounds, and a PDF export with the resume appended.

## Open locally

Double-click `index.html` to open the portfolio in your browser. The navigation links open the other pages from the same folder.

For a local development server, run this command from the project folder if Python is installed.

```sh
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Pages

| File | Content |
| --- | --- |
| `index.html` | About, profile photo, skills, and resume |
| `experience.html` | Work and education timelines |
| `projects.html` | Project cards and technology filters |
| `contact.html` | Contact links and email copy button |

## Features

- Responsive layouts and horizontally scrollable navigation on small screens
- Light and dark themes with a saved preference
- Profile photo upload and local browser storage
- Animated particles, entrance effects, and hover interactions
- Reduced-motion support
- Resume viewer that opens the PDF in a new tab
- PDF export that downloads and opens a printable portfolio with all four views and the resume on the last page

The PDF uses the selected theme for portfolio pages. The resume remains on a white page. Browser settings may block the new tab or prevent local storage from persisting.

## Edit the portfolio

Edit the relevant HTML files to update the text, links, skills, or projects. Each page includes its own styles and interactions. Replace `resume.pdf` to update the resume.

The PDF export uses a generated snapshot of the page content and resume. After editing any HTML page or replacing the resume, run this command from the project folder.

```sh
python build-portfolio-data.py
```

This regenerates `portfolio-export-data.js` in UTF-8. No additional Python packages are required.

## PDF export files

- `portfolio-export.js` creates the PDF and opens its preview.
- `portfolio-export.css` styles the export controls.
- `portfolio-export-data.js` contains the generated portfolio content and embedded resume.
- `vendor/` contains the locally bundled jsPDF and pdf-lib libraries and their licenses.

The bundled libraries let PDF export work without an internet connection.
