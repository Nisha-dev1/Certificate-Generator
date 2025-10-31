# Certificate Generator (React + TypeScript)

This is a minimal Certificate Generator web app. It lets you upload PDF certificate templates, fill a few fields (name, course, date), and download a personalized PDF with the text embedded.

Features:
- Dashboard to upload and list PDF templates (stored in localStorage)
- Small form to input name/course/date
- PDF generation using `pdf-lib` that writes text to coordinates you configure

Why the app uses coordinates for fields
- PDFs require absolute placement of text. Each template may differ, so you can save per-template field coordinates once and reuse them.

Quick start

1. Install dependencies

```powershell
npm install
```

2. Run dev server

```powershell
npm run dev
```

3. Use the web UI:
- Upload a certificate PDF (A4/letter)
- Select the template and set text coordinates (x/y/size) for `name`, `course`, and `date`
- Enter values and click "Download PDF"

Notes and next steps
- You can add a simple UI to visually position fields over a PDF preview (future improvement).
- This demo stores templates in localStorage; for multi-user production you should store them server-side.

